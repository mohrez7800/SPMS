import { useState, useEffect } from 'react';
import { Project, Task, ActivityLog, Teammate } from './types';
import { 
  seedDatabaseIfEmpty, 
  getProjects, 
  addProject, 
  updateProject, 
  deleteProject, 
  getTasks, 
  addTask, 
  updateTask, 
  deleteTask, 
  getTeammates, 
  addTeammate, 
  getActivityLogs, 
  addActivityLog 
} from './dbService';
import Dashboard from './components/Dashboard';
import ProjectList from './components/ProjectList';
import TaskList from './components/TaskList';
import TeammateList from './components/TeammateList';
import { 
  LayoutDashboard, 
  Briefcase, 
  CheckSquare, 
  Users, 
  BriefcaseIcon,
  RefreshCw,
  Zap,
  Activity
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [teammates, setTeammates] = useState<Teammate[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  
  // Active User Impersonation State
  const [activeUser, setActiveUser] = useState<Teammate | null>(null);

  // Fetch Firestore collections
  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Seed default projects/tasks/teammates if database has nothing
      await seedDatabaseIfEmpty();
      
      const fetchedProjects = await getProjects();
      const fetchedTasks = await getTasks();
      const fetchedTeammates = await getTeammates();
      const fetchedLogs = await getActivityLogs();

      setProjects(fetchedProjects);
      setTasks(fetchedTasks);
      setTeammates(fetchedTeammates);
      setActivityLogs(fetchedLogs);

      // Default the logged-in demo user to PM
      if (fetchedTeammates.length > 0 && !activeUser) {
        // Find default PM or use first teammate
        const pm = fetchedTeammates.find(t => t.id === 't1') || fetchedTeammates[0];
        setActiveUser(pm);
      }
    } catch (err) {
      console.error('Error hydrating application data from Firestore:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // System Logger Helper
  const logAction = async (projectId: string, projectName: string, type: 'project_create' | 'task_create' | 'task_status_change' | 'progress_update' | 'member_add', description: string) => {
    if (!activeUser) return;
    
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const dateStr = `1405/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getDate().toString().padStart(2, '0')}`;
    const timestamp = `${dateStr} ${timeStr}`;

    await addActivityLog({
      projectId,
      projectName,
      userName: activeUser.name,
      type,
      description,
      timestamp
    });
  };

  // --- PROJECT MANAGEMENT HANDLERS ---
  const handleAddProject = async (newProjData: Omit<Project, 'id'>) => {
    try {
      const addedProj = await addProject(newProjData);
      await logAction(
        addedProj.id, 
        addedProj.name, 
        'project_create', 
        `پروژه نرم‌افزاری جدید "${addedProj.name}" را در پایگاه داده ایجاد کرد.`
      );
      
      // refresh
      const updatedProjects = await getProjects();
      const updatedLogs = await getActivityLogs();
      setProjects(updatedProjects);
      setActivityLogs(updatedLogs);
    } catch (err) {
      console.error('Error adding project:', err);
    }
  };

  const handleUpdateProject = async (projectId: string, updates: Partial<Project>) => {
    try {
      await updateProject(projectId, updates);
      
      const originalProj = projects.find(p => p.id === projectId);
      if (originalProj && updates.status !== undefined && updates.status !== originalProj.status) {
        const statuses = { pending: 'تحلیل نیازمندی', in_progress: 'درحال توسعه', completed: 'تکمیل شده', on_hold: 'متوقف شده' };
        await logAction(
          projectId, 
          originalProj.name, 
          'progress_update', 
          `وضعیت پروژه "${originalProj.name}" را به "${statuses[updates.status]}" تغییر داد.`
        );
      }

      // refresh 
      const updatedProjects = await getProjects();
      const updatedLogs = await getActivityLogs();
      setProjects(updatedProjects);
      setActivityLogs(updatedLogs);
    } catch (err) {
      console.error('Error updating project status:', err);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    try {
      const originalProj = projects.find(p => p.id === projectId);
      await deleteProject(projectId);
      if (originalProj) {
        await logAction(
          projectId, 
          originalProj.name, 
          'progress_update', 
          `پروژه نرم‌افزاری "${originalProj.name}" را از سیستم حذف کرد.`
        );
      }

      // refresh 
      const updatedProjects = await getProjects();
      const updatedLogs = await getActivityLogs();
      setProjects(updatedProjects);
      setActivityLogs(updatedLogs);
    } catch (err) {
      console.error('Error deleting project:', err);
    }
  };

  // --- TASK MANAGEMENT HANDLERS & PROJECT PROGRESS AUTO RECALCULATION ---
  const handleAddTask = async (newTaskData: Omit<Task, 'id' | 'createdAt'>) => {
    try {
      const now = new Date();
      const birth = `1405/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getDate().toString().padStart(2, '0')}`;
      
      const createdTask = await addTask({
        ...newTaskData,
        createdAt: birth
      });

      const matchedProject = projects.find(p => p.id === createdTask.projectId);
      const projName = matchedProject?.name || '';

      await logAction(
        createdTask.projectId,
        projName,
        'task_create',
        `وظیفه جدید "${createdTask.title}" را زیرمجموعه پروژه "${projName}" تعریف و به "${createdTask.assignee}" اختصاص داد.`
      );

      // Hydrate tasks
      const updatedTasks = await getTasks();
      setTasks(updatedTasks);

      // Recalculate related Project progress average
      const projectTasks = updatedTasks.filter(t => t.projectId === createdTask.projectId);
      const totalProgress = projectTasks.reduce((sum, t) => sum + t.progress, 0);
      const avgProgress = projectTasks.length > 0 ? Math.round(totalProgress / projectTasks.length) : 0;

      await updateProject(createdTask.projectId, { progress: avgProgress });

      // Refresh final state
      const updatedProjects = await getProjects();
      const updatedLogs = await getActivityLogs();
      setProjects(updatedProjects);
      setActivityLogs(updatedLogs);
    } catch (err) {
      console.error('Error creating task:', err);
    }
  };

  const handleUpdateTask = async (taskId: string, updates: Partial<Task>) => {
    try {
      const originalTask = tasks.find(t => t.id === taskId);
      if (!originalTask) return;

      await updateTask(taskId, updates);

      const proj = projects.find(p => p.id === originalTask.projectId);
      const projName = proj?.name || '';

      let logDesc = `پوشه وظیفه "${originalTask.title}" را بروزرسانی کرد.`;
      let logType: 'task_status_change' | 'progress_update' = 'progress_update';

      if (updates.status !== undefined && updates.status !== originalTask.status) {
        const statuses = { todo: 'نیاز به اقدام', in_progress: 'در حال توسعه', review: 'بازبینی فنی', done: 'اتمام یافته' };
        logDesc = `وضعیت تسک "${originalTask.title}" مربوط به "${originalTask.assignee}" را به وضعیت "${statuses[updates.status]}" تغییر داد.`;
        logType = 'task_status_change';
      } else if (updates.progress !== undefined && updates.progress !== originalTask.progress) {
        logDesc = `میزان پیشروی تسک "${originalTask.title}" را به ${updates.progress}٪ رساند.`;
      }

      await logAction(originalTask.projectId, projName, logType, logDesc);

      // Hydrate system tasks
      const updatedTasks = await getTasks();
      setTasks(updatedTasks);

      // Recalculate associated Project Progress average
      const projectTasks = updatedTasks.filter(t => t.projectId === originalTask.projectId);
      const totalProgress = projectTasks.reduce((sum, t) => sum + t.progress, 0);
      const avgProgress = projectTasks.length > 0 ? Math.round(totalProgress / projectTasks.length) : 0;

      await updateProject(originalTask.projectId, { progress: avgProgress });

      // Refresh final states
      const updatedProjects = await getProjects();
      const updatedLogs = await getActivityLogs();
      setProjects(updatedProjects);
      setActivityLogs(updatedLogs);
    } catch (err) {
      console.error('Error modifying task properties:', err);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      const originalTask = tasks.find(t => t.id === taskId);
      if (!originalTask) return;

      await deleteTask(taskId);

      const proj = projects.find(p => p.id === originalTask.projectId);
      const projName = proj?.name || '';

      await logAction(
        originalTask.projectId,
        projName,
        'progress_update',
        `وظیفه "${originalTask.title}" را از سیستم توسعه پروژه "${projName}" حذف کرد.`
      );

      // Hydrate system tasks
      const updatedTasks = await getTasks();
      setTasks(updatedTasks);

      // Recalculate progress standard
      const projectTasks = updatedTasks.filter(t => t.projectId === originalTask.projectId);
      const totalProgress = projectTasks.reduce((sum, t) => sum + t.progress, 0);
      const avgProgress = projectTasks.length > 0 ? Math.round(totalProgress / projectTasks.length) : 0;

      await updateProject(originalTask.projectId, { progress: avgProgress });

      // Refresh projects and logs
      const updatedProjects = await getProjects();
      const updatedLogs = await getActivityLogs();
      setProjects(updatedProjects);
      setActivityLogs(updatedLogs);
    } catch (err) {
      console.error('Error removing task resource:', err);
    }
  };

  // --- TEAMMATE HANDLERS ---
  const handleAddTeammate = async (newTeammateData: Omit<Teammate, 'id'>) => {
    try {
      const addedMember = await addTeammate(newTeammateData);
      await logAction(
        'system',
        'مدیریت تیم رادین',
        'member_add',
        `همکار متخصص جدید "${addedMember.name}" را با سمت فنی "${addedMember.role}" به سیستم ملحق کرد.`
      );

      // refresh 
      const updatedTeammates = await getTeammates();
      const updatedLogs = await getActivityLogs();
      setTeammates(updatedTeammates);
      setActivityLogs(updatedLogs);
    } catch (err) {
      console.error('Error inserting teammate biography:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-800" dir="rtl">
      
      {/* Sidebar (Slate-900 Theme) */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-l border-slate-800">
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-850 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-sm tracking-tight">ر</div>
            <div>
              <span className="text-sm font-black text-white tracking-tight block">مدیریت پروژه رادین</span>
              <span className="text-[9px] opacity-65 font-bold block">سامانه موازی چابک ابری</span>
            </div>
          </div>
        </div>

        {/* Navigation Sidebar List */}
        <nav className="flex-grow p-4 space-y-1.5">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all text-xs font-semibold cursor-pointer text-right ${
              activeTab === 'dashboard' 
                ? 'bg-slate-800 text-white font-bold' 
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
            }`}
            id="tab-btn-dashboard"
          >
            <div className={`w-1.5 h-1.5 rounded-full transition-all ${activeTab === 'dashboard' ? 'bg-blue-500' : 'bg-transparent'}`}></div>
            <LayoutDashboard className="h-4 w-4 shrink-0" />
            <span>داشبورد مرکزی</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('projects');
              setSelectedProjectId('all');
            }}
            className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all text-xs font-semibold cursor-pointer text-right ${
              activeTab === 'projects' 
                ? 'bg-slate-800 text-white font-bold' 
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
            }`}
            id="tab-btn-projects"
          >
            <div className={`w-1.5 h-1.5 rounded-full transition-all ${activeTab === 'projects' ? 'bg-blue-500' : 'bg-transparent'}`}></div>
            <Briefcase className="h-4 w-4 shrink-0" />
            <span>پروژه‌های تحت نظارت</span>
            <span className="mr-auto text-[10px] bg-slate-800 px-2 py-0.5 rounded-full text-slate-400 font-bold">
              {projects.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('tasks')}
            className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all text-xs font-semibold cursor-pointer text-right ${
              activeTab === 'tasks' 
                ? 'bg-slate-800 text-white font-bold' 
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
            }`}
            id="tab-btn-tasks"
          >
            <div className={`w-1.5 h-1.5 rounded-full transition-all ${activeTab === 'tasks' ? 'bg-blue-500' : 'bg-transparent'}`}></div>
            <CheckSquare className="h-4 w-4 shrink-0" />
            <span>لیست و بورد وظایف</span>
            <span className="mr-auto text-[10px] bg-slate-800 px-2 py-0.5 rounded-full text-slate-400 font-bold">
              {tasks.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('team')}
            className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all text-xs font-semibold cursor-pointer text-right ${
              activeTab === 'team' 
                ? 'bg-slate-800 text-white font-bold' 
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
            }`}
            id="tab-btn-team"
          >
            <div className={`w-1.5 h-1.5 rounded-full transition-all ${activeTab === 'team' ? 'bg-blue-500' : 'bg-transparent'}`}></div>
            <Users className="h-4 w-4 shrink-0" />
            <span>تیم و همکاران متخصص</span>
            <span className="mr-auto text-[10px] bg-slate-800 px-2 py-0.5 rounded-full text-slate-400 font-bold">
              {teammates.length}
            </span>
          </button>

          {/* Quick Informational Widget */}
          <div className="hidden md:block bg-slate-850 p-4 rounded-xl mt-6 space-y-2 border border-slate-800">
            <h4 className="text-[11px] font-bold text-slate-200">سیستم هماهنگ رادین</h4>
            <p className="text-[10px] leading-relaxed text-slate-400">
              یکپارچگی بلادرنگ دیتابیس هوشمند Firestore به همراه معماری توزیع شده ناظر بارکاری.
            </p>
            <div className="pt-2 flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-800">
              <span>وضعیت اتصال:</span>
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="inline-block w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                همگام‌شده
              </span>
            </div>
          </div>
        </nav>

        {/* User profile with Impersonator simulation at the bottom */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/30">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3 bg-slate-850/60 p-2.5 rounded-lg border border-slate-800">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-xs text-white shrink-0">
                {activeUser ? activeUser.name.slice(0, 2) : 'ر'}
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="text-xs font-bold text-white truncate">{activeUser?.name || 'مهمان رادین'}</span>
                <span className="text-[10px] text-slate-400 truncate">{activeUser?.role || 'عضو ناظر'}</span>
              </div>
            </div>

            {/* Impersonation switcher tool inside the sidebar footer */}
            {teammates.length > 0 && (
              <div className="flex items-center justify-between text-[10px] text-slate-400 bg-slate-850 p-1.5 rounded-md">
                <span>تغییر شبیه‌ساز:</span>
                <select
                  value={activeUser?.id || ''}
                  onChange={(e) => {
                    const selected = teammates.find(t => t.id === e.target.value);
                    if (selected) setActiveUser(selected);
                  }}
                  className="bg-transparent text-white font-bold outline-none text-[10px] cursor-pointer max-w-[120px] font-sans"
                >
                  {teammates.map((t) => (
                    <option key={t.id} value={t.id} className="bg-slate-900 text-slate-200 text-xs">
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col bg-slate-50 min-w-0">
        
        {/* Modern Header */}
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 shadow-xs z-10">
          <div className="flex flex-col">
            <h1 className="text-lg font-black text-slate-800 tracking-tight">
              {activeTab === 'dashboard' && 'پیشخوان مدیریت عملیات'}
              {activeTab === 'projects' && 'سامانه مدیریت پروژه‌ها'}
              {activeTab === 'tasks' && 'بورد برنامه‌ریزی وظایف'}
              {activeTab === 'team' && 'تیم راهبری و متخصصین توسعه'}
            </h1>
            <p className="text-[10px] text-slate-400 font-bold font-mono tracking-wider">
              {activeTab === 'dashboard' && 'RADIN CENTRAL MONITORING OVERVIEW'}
              {activeTab === 'projects' && 'ENTERPRISE SYSTEM PROJECTS PORTFOLIO'}
              {activeTab === 'tasks' && 'AGILE WORKFLOW COLLABORATIVE BOARD'}
              {activeTab === 'team' && 'SPECIALIZED TECHNICAL STAFF DIRECTORY'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick sync trigger button */}
            <button 
              onClick={fetchData}
              className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-blue-600 bg-slate-100 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 px-3 py-2 rounded-lg transition-all font-semibold"
              title="همگام‌سازی لحظه‌ای داده‌ها با دیتابیس ابری"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin text-blue-600' : 'text-slate-500'}`} />
              <span className="hidden sm:inline">همگام‌سازی ابری</span>
            </button>

            {/* Quick helpful statistic indicator */}
            <div className="hidden lg:flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono font-bold text-slate-600">
              <span>TASKS STATE: {tasks.filter(t => t.status === 'done').length}/{tasks.length}</span>
            </div>
          </div>
        </header>

        {/* Dynamic Inner Workspace body */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          
          {isLoading ? (
            /* Elegant loading spinner skeleton */
            <div className="bg-white rounded-xl border border-slate-200 p-24 text-center shadow-xs flex flex-col items-center justify-center space-y-4">
              <div className="relative">
                <div className="w-12 h-12 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[9px] font-black text-blue-600">Sync</span>
                </div>
              </div>
              <h3 className="font-bold text-slate-700 text-sm">در حال دریافت و همگام‌سازی اطلاعات از دیتابیس ابری...</h3>
              <p className="text-xs text-slate-400">سیستم ناظر در کمترین زمان داده‌های شما را همگام می‌کند</p>
            </div>
          ) : (
            /* Active Routing Panel views */
            <div className="h-full">
              {activeTab === 'dashboard' && (
                <Dashboard 
                  projects={projects}
                  tasks={tasks}
                  teammates={teammates}
                  activityLogs={activityLogs}
                  onNavigateToTab={setActiveTab}
                  onSelectProject={setSelectedProjectId}
                />
              )}

              {activeTab === 'projects' && (
                <ProjectList 
                  projects={projects}
                  teammates={teammates}
                  currentUser={activeUser || teammates[0]}
                  onAddProject={handleAddProject}
                  onUpdateProject={handleUpdateProject}
                  onDeleteProject={handleDeleteProject}
                  onSelectProject={setSelectedProjectId}
                  onNavigateToTasks={() => setActiveTab('tasks')}
                />
              )}

              {activeTab === 'tasks' && (
                <TaskList 
                  tasks={tasks}
                  projects={projects}
                  teammates={teammates}
                  currentUser={activeUser || teammates[0]}
                  selectedProjectId={selectedProjectId}
                  onSelectProject={setSelectedProjectId}
                  onAddTask={handleAddTask}
                  onUpdateTask={handleUpdateTask}
                  onDeleteTask={handleDeleteTask}
                />
              )}

              {activeTab === 'team' && (
                <TeammateList 
                  teammates={teammates}
                  tasks={tasks}
                  onAddTeammate={handleAddTeammate}
                />
              )}
            </div>
          )}

        </main>

        {/* Corporate Farsi footer */}
        <footer className="bg-white border-t border-slate-200 py-4 px-6 text-slate-400 text-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-medium text-slate-500">سازمان نظارتی رادین • مانیتور بارکاری تسک‌های تیمی چابک</p>
          <div className="flex items-center gap-2">
            <span>ذخیره‌سازی اطلاعات:</span>
            <span className="bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-[10px] font-bold font-mono py-1 px-2 rounded-md transition-colors">
              @google_cloud/firestore
            </span>
          </div>
        </footer>

      </div>
    </div>
  );
}
