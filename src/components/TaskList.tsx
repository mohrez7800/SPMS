import React, { useState } from 'react';
import { Task, Project, Teammate } from '../types';
import { 
  CheckSquare, 
  Plus, 
  Calendar, 
  User, 
  Trash2, 
  Filter, 
  Search,
  KanbanSquare,
  List,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  PlusCircle,
  Clock,
  TrendingUp
} from 'lucide-react';

interface TaskListProps {
  tasks: Task[];
  projects: Project[];
  teammates: Teammate[];
  currentUser: Teammate;
  selectedProjectId: string;
  onSelectProject: (projectId: string) => void;
  onAddTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
}

export default function TaskList({
  tasks,
  projects,
  teammates,
  currentUser,
  selectedProjectId,
  onSelectProject,
  onAddTask,
  onUpdateTask,
  onDeleteTask
}: TaskListProps) {
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterAssignee, setFilterAssignee] = useState<string>('all');

  // New Task Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetProjectId, setTargetProjectId] = useState(selectedProjectId || (projects[0]?.id || ''));
  const [assignee, setAssignee] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [taskStatus, setTaskStatus] = useState<Task['status']>('todo');
  const [progress, setProgress] = useState(0);
  const [dueDate, setDueDate] = useState('1405/04/15');
  const [formError, setFormError] = useState('');

  const handleOpenForm = () => {
    setShowAddForm(true);
    setTargetProjectId(selectedProjectId || (projects[0]?.id || ''));
    if (teammates.length > 0) {
      setAssignee(teammates[0].name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('لطفاً عنوان وظیفه را وارد کنید.');
      return;
    }
    if (!description.trim()) {
      setFormError('لطفاً جزئیات و شرح وظیفه را بنویسید.');
      return;
    }
    if (!targetProjectId) {
      setFormError('لطفاً پروژه مربوطه را مشخص کنید.');
      return;
    }
    if (!assignee) {
      setFormError('لطفاً مسئول انجام این وظیفه را مشخص کنید.');
      return;
    }

    onAddTask({
      projectId: targetProjectId,
      title,
      description,
      assignee,
      priority,
      status: taskStatus,
      progress: Number(progress),
      dueDate
    });

    // Reset Form
    setTitle('');
    setDescription('');
    setProgress(0);
    setShowAddForm(false);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('آیا از حذف این وظیفه (تسک) از دیتابیس مطمئن هستید؟')) {
      onDeleteTask(id);
    }
  };

  // Quick Column Transitions for agile board
  const moveTaskStatus = (task: Task, direction: 'forward' | 'backward') => {
    const statuses: Task['status'][] = ['todo', 'in_progress', 'review', 'done'];
    const currentIndex = statuses.indexOf(task.status);
    let nextIndex = currentIndex;

    if (direction === 'forward' && currentIndex < statuses.length - 1) {
      nextIndex = currentIndex + 1;
    } else if (direction === 'backward' && currentIndex > 0) {
      nextIndex = currentIndex - 1;
    }

    if (nextIndex !== currentIndex) {
      const nextStatus = statuses[nextIndex];
      const updates: Partial<Task> = { status: nextStatus };
      
      // Auto-set progress to 100 on done, and at least 10 on start
      if (nextStatus === 'done') {
        updates.progress = 100;
      } else if (nextStatus === 'todo') {
        updates.progress = 0;
      } else if (nextStatus === 'in_progress' && task.progress === 0) {
        updates.progress = 10;
      }

      onUpdateTask(task.id, updates);
    }
  };

  const handleUpdateProgress = (task: Task, change: number) => {
    let newProgress = task.progress + change;
    if (newProgress < 0) newProgress = 0;
    if (newProgress > 100) newProgress = 100;

    const updates: Partial<Task> = { progress: newProgress };
    if (newProgress === 100) {
      updates.status = 'done';
    } else if (newProgress > 0 && task.status === 'todo') {
      updates.status = 'in_progress';
    } else if (newProgress === 0 && task.status === 'in_progress') {
      updates.status = 'todo';
    }

    onUpdateTask(task.id, updates);
  };

  // Filter Tasks
  const filteredTasks = tasks.filter(t => {
    // Project filter
    if (selectedProjectId !== 'all' && t.projectId !== selectedProjectId) return false;
    
    // Search matching
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchDesc = t.description.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc) return false;
    }

    // Priority filter
    if (filterPriority !== 'all' && t.priority !== filterPriority) return false;

    // Assignee filter
    if (filterAssignee !== 'all' && t.assignee !== filterAssignee) return false;

    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header bar and Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800" id="tasks-header">مدیریت و مهندسی وظایف</h1>
          <p className="text-xs text-slate-500 mt-1">امکان برنامه‌ریزی، واگذاری مسئولیت، ثبت پیشرفت و تغییر مراحل پیشروی تسک‌ها</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* View mode toggle */}
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${viewMode === 'kanban' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
              id="btn-view-kanban"
            >
              <KanbanSquare className="h-4 w-4" />
              <span>بورد چابک (کانبان)</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
              id="btn-view-list"
            >
              <List className="h-4 w-4" />
              <span>لیست وظایف</span>
            </button>
          </div>

          <button
            onClick={handleOpenForm}
            className="flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-4 py-2 text-xs font-bold shadow-xs transition-colors"
            id="btn-new-task"
          >
            <Plus className="h-4 w-4" />
            <span>تعریف وظیفه جدید</span>
          </button>
        </div>
      </div>

      {/* Filter and selector row */}
      <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          {/* Project filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1.5">فیلتر بر اساس پروژه</label>
            <select
              value={selectedProjectId}
              onChange={(e) => onSelectProject(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="all">همه پروژه‌ها (کل دیتابیس)</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          {/* Search bar */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1.5">جستجو در عنوان یا متن وظایف</label>
            <div className="relative">
              <input
                type="text"
                placeholder="کلمه کلیدی..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3 py-2 text-xs outline-none focus:border-indigo-500 transition-colors"
              />
              <Search className="absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
            </div>
          </div>

          {/* Priority filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1.5">اولویت وظیفه</label>
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none"
            >
              <option value="all">همه اولویت‌ها</option>
              <option value="high">بالا 🔥</option>
              <option value="medium">متوسط ⚡</option>
              <option value="low">پایین ☕</option>
            </select>
          </div>

          {/* Assignee filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1.5">مسئول انجام</label>
            <select
              value={filterAssignee}
              onChange={(e) => setFilterAssignee(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none"
            >
              <option value="all">همه اشخاص</option>
              {teammates.map((t) => (
                <option key={t.id} value={t.name}>{t.name} ({t.role})</option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* Add Task Modal */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl w-full max-w-lg overflow-hidden animate-slide-up">
            <div className="bg-indigo-600 px-6 py-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-sm">فرم تعریف و انتساب وظیفه جدید</h3>
              <button 
                onClick={() => setShowAddForm(false)}
                className="text-white/80 hover:text-white text-xs bg-white/10 px-2.5 py-1 rounded-md"
              >
                بستن
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="bg-rose-50 border border-rose-100 text-rose-800 px-4 py-3 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">نام یا عنوان وظیفه *</label>
                <input
                  type="text"
                  placeholder="مثال: پیاده‌سازی سرویس احراز هویت پیامکی"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-4 py-2.5 text-xs outline-none transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">شرح جزئیات وظیفه *</label>
                <textarea
                  placeholder="شرح دقیقی از سناریوی آزمایش، ورودی‌ها، خروجی‌ها و گام‌های انجام کار بنویسید..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-4 py-2.5 text-xs outline-none transition-all resize-none"
                  required
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">انتخاب پروژه مرجع *</label>
                  <select
                    value={targetProjectId}
                    onChange={(e) => setTargetProjectId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-3 py-2.5 text-xs outline-none"
                    required
                  >
                    <option value="">انتخاب پروژه...</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">مسئول انجام وظیفه (توسعه‌دهنده) *</label>
                  <select
                    value={assignee}
                    onChange={(e) => setAssignee(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-3 py-2.5 text-xs outline-none"
                    required
                  >
                    <option value="">انتخاب عضو تیم...</option>
                    {teammates.map((t) => (
                      <option key={t.id} value={t.name}>{t.name} ({t.role})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">سطح اولویت</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none"
                  >
                    <option value="low">پایین</option>
                    <option value="medium">متوسط</option>
                    <option value="high">بالا</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">مرحله شروع کار</label>
                  <select
                    value={taskStatus}
                    onChange={(e) => {
                      setTaskStatus(e.target.value as any);
                      if (e.target.value === 'done') setProgress(100);
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none"
                  >
                    <option value="todo">نیاز به اقدام (Todo)</option>
                    <option value="in_progress">در حال انجام (In Progress)</option>
                    <option value="review">بازبینی فنی (Review)</option>
                    <option value="done">اتمام یافته (Done)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">تاریخ سررسید کار</label>
                  <input
                    type="text"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none text-center"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">درصد پیشروی کار: {progress}%</label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <span className="text-xs text-slate-500 min-w-8 text-left font-bold">{progress}%</span>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl px-4 py-2.5 text-xs font-semibold"
                >
                  لغو
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-5 py-2.5 text-xs font-semibold shadow-md"
                >
                  افزودن وظیفه به دیتابیس
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Views Layout */}
      {viewMode === 'kanban' ? (
        /* KANBAN BOARD VIEW */
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
          
          {/* Column 1: Todo */}
          <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex flex-col min-h-[500px]">
            <div className="flex items-center justify-between mb-4 border-b border-slate-200/50 pb-2.5">
              <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
                نیاز به اقدام (Todo)
              </span>
              <span className="bg-slate-200/60 text-slate-700 text-[10px] font-bold rounded-full px-2 py-0.5">
                {filteredTasks.filter(t => t.status === 'todo').length}
              </span>
            </div>

            <div className="space-y-4 flex-1">
              {filteredTasks.filter(t => t.status === 'todo').map(t => (
                <TaskCard 
                  key={t.id} 
                  task={t} 
                  projects={projects}
                  teammates={teammates}
                  onMove={(dir) => moveTaskStatus(t, dir)}
                  onProgress={(val) => handleUpdateProgress(t, val)}
                  onDelete={() => onDeleteTask(t.id)}
                />
              ))}
              {filteredTasks.filter(t => t.status === 'todo').length === 0 && (
                <div className="text-center py-12 text-slate-400 text-xs font-medium border border-dashed border-slate-200 rounded-xl">کارت خالی است</div>
              )}
            </div>
          </div>

          {/* Column 2: In Progress */}
          <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex flex-col min-h-[500px]">
            <div className="flex items-center justify-between mb-4 border-b border-slate-200/50 pb-2.5">
              <span className="text-xs font-bold text-indigo-700 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
                در حال توسعه (In Progress)
              </span>
              <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold rounded-full px-2 py-0.5">
                {filteredTasks.filter(t => t.status === 'in_progress').length}
              </span>
            </div>

            <div className="space-y-4 flex-1">
              {filteredTasks.filter(t => t.status === 'in_progress').map(t => (
                <TaskCard 
                  key={t.id} 
                  task={t} 
                  projects={projects}
                  teammates={teammates}
                  onMove={(dir) => moveTaskStatus(t, dir)}
                  onProgress={(val) => handleUpdateProgress(t, val)}
                  onDelete={() => onDeleteTask(t.id)}
                />
              ))}
              {filteredTasks.filter(t => t.status === 'in_progress').length === 0 && (
                <div className="text-center py-12 text-slate-400 text-xs font-medium border border-dashed border-slate-200 rounded-xl">کارت خالی است</div>
              )}
            </div>
          </div>

          {/* Column 3: Review */}
          <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex flex-col min-h-[500px]">
            <div className="flex items-center justify-between mb-4 border-b border-slate-200/50 pb-2.5">
              <span className="text-xs font-bold text-amber-700 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                بازبینی فنی (Review)
              </span>
              <span className="bg-amber-100 text-amber-800 text-[10px] font-bold rounded-full px-2 py-0.5">
                {filteredTasks.filter(t => t.status === 'review').length}
              </span>
            </div>

            <div className="space-y-4 flex-1">
              {filteredTasks.filter(t => t.status === 'review').map(t => (
                <TaskCard 
                  key={t.id} 
                  task={t} 
                  projects={projects}
                  teammates={teammates}
                  onMove={(dir) => moveTaskStatus(t, dir)}
                  onProgress={(val) => handleUpdateProgress(t, val)}
                  onDelete={() => onDeleteTask(t.id)}
                />
              ))}
              {filteredTasks.filter(t => t.status === 'review').length === 0 && (
                <div className="text-center py-12 text-slate-400 text-xs font-medium border border-dashed border-slate-200 rounded-xl">کارت خالی است</div>
              )}
            </div>
          </div>

          {/* Column 4: Done */}
          <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex flex-col min-h-[500px]">
            <div className="flex items-center justify-between mb-4 border-b border-slate-200/50 pb-2.5">
              <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                اتمام یافته (Done)
              </span>
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full px-2 py-0.5">
                {filteredTasks.filter(t => t.status === 'done').length}
              </span>
            </div>

            <div className="space-y-4 flex-1">
              {filteredTasks.filter(t => t.status === 'done').map(t => (
                <TaskCard 
                  key={t.id} 
                  task={t} 
                  projects={projects}
                  teammates={teammates}
                  onMove={(dir) => moveTaskStatus(t, dir)}
                  onProgress={(val) => handleUpdateProgress(t, val)}
                  onDelete={() => onDeleteTask(t.id)}
                />
              ))}
              {filteredTasks.filter(t => t.status === 'done').length === 0 && (
                <div className="text-center py-12 text-slate-400 text-xs font-medium border border-dashed border-slate-200 rounded-xl">کارت خالی است</div>
              )}
            </div>
          </div>

        </div>
      ) : (
        /* TABLE/LIST VIEW WITH HIGH Polish */
        <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold">
                  <th className="p-4">عنوان فرآیند / وظیفه</th>
                  <th className="p-4">پروژه مرجع</th>
                  <th className="p-4">مسئول گام</th>
                  <th className="p-4">فوریت</th>
                  <th className="p-4">وضعیت</th>
                  <th className="p-4">درصد پیشروی (ثبت پیشرفت)</th>
                  <th className="p-4">مهلت انجام</th>
                  <th className="p-4 text-center">عملیات دیتابیس</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-400">وظیفه‌ای ثبت نشده یا یافت نگردید.</td>
                  </tr>
                ) : (
                  filteredTasks.map((t) => {
                    const associatedProjectName = projects.find(p => p.id === t.projectId)?.name || 'ناشناخته';
                    
                    let priorityBadge = 'bg-slate-100 text-slate-600';
                    if (t.priority === 'high') priorityBadge = 'bg-rose-50 text-rose-700 border border-rose-100';
                    else if (t.priority === 'medium') priorityBadge = 'bg-amber-50 text-amber-700 border border-amber-100';

                    let statusBadge = 'bg-slate-100 text-slate-600';
                    if (t.status === 'in_progress') statusBadge = 'bg-indigo-50 text-indigo-700';
                    else if (t.status === 'done') statusBadge = 'bg-emerald-50 text-emerald-700';
                    else if (t.status === 'review') statusBadge = 'bg-amber-50 text-amber-700';

                    return (
                      <tr key={t.id} className="hover:bg-slate-50/55 transition-colors">
                        <td className="p-4 font-semibold text-slate-800 max-w-xs truncate" title={t.title}>
                          {t.title}
                        </td>
                        <td className="p-4 text-slate-500 max-w-xs truncate" title={associatedProjectName}>
                          {associatedProjectName}
                        </td>
                        <td className="p-4">
                          <span className="bg-slate-50 text-slate-700 px-2.5 py-1 rounded-md font-medium border border-slate-100">
                            {t.assignee}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${priorityBadge}`}>
                            {t.priority === 'high' ? 'بالا 🔥' : t.priority === 'medium' ? 'متوسط ⚡' : 'پایین ☕'}
                          </span>
                        </td>
                        <td className="p-4 font-bold">
                          <span className={`px-2 py-1 rounded-md text-[10px] ${statusBadge}`}>
                            {t.status === 'todo' && 'اقدام'}
                            {t.status === 'in_progress' && 'در حال انجام'}
                            {t.status === 'review' && 'بررسی فنی'}
                            {t.status === 'done' && 'انجام شد'}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => handleUpdateProgress(t, -10)}
                              className="w-5 h-5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded flex items-center justify-center font-bold text-[10px]"
                            >
                              -
                            </button>
                            <span className="font-bold text-slate-800 min-w-8 text-center">{t.progress}%</span>
                            <button 
                              onClick={() => handleUpdateProgress(t, 10)}
                              className="w-5 h-5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded flex items-center justify-center font-bold text-[10px]"
                            >
                              +
                            </button>

                            {/* visual thin bar */}
                            <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden shrink-0 hidden sm:block">
                              <div className="bg-indigo-600 h-full" style={{ width: `${t.progress}%` }}></div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-slate-400 font-mono text-[11px]">
                          {t.dueDate}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-2">
                            {/* status quick toggle */}
                            <select
                              value={t.status}
                              onChange={(e) => {
                                const newStat = e.target.value as Task['status'];
                                const up: Partial<Task> = { status: newStat };
                                if (newStat === 'done') up.progress = 100;
                                else if (newStat === 'todo' && t.progress === 100) up.progress = 0;
                                onUpdateTask(t.id, up);
                              }}
                              className="bg-slate-50 border border-slate-200 text-[10px] rounded p-1 outline-none font-medium"
                            >
                              <option value="todo">کار جدید</option>
                              <option value="in_progress">اجرا</option>
                              <option value="review">بررسی</option>
                              <option value="done">پایان</option>
                            </select>

                            <button 
                              onClick={(e) => handleDelete(t.id, e)}
                              className="p-1 rounded text-rose-500 hover:bg-rose-50"
                              title="حذف وظیفه"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* INTERNAL TASK CARD SUB-COMPONENT FOR AGILE KANBAN */
interface TaskCardProps {
  key?: string;
  task: Task;
  projects: Project[];
  teammates: Teammate[];
  onMove: (direction: 'forward' | 'backward') => void;
  onProgress: (change: number) => void;
  onDelete: () => void;
}

function TaskCard({ task, projects, teammates, onMove, onProgress, onDelete }: TaskCardProps) {
  const proj = projects.find(p => p.id === task.projectId);
  const teammateObj = teammates.find(t => t.name === task.assignee);
  
  let priorityColor = 'bg-slate-400';
  if (task.priority === 'high') priorityColor = 'bg-rose-500';
  else if (task.priority === 'medium') priorityColor = 'bg-amber-500';

  return (
    <div className="bg-white rounded-xl p-4 border border-slate-100 hover:border-indigo-100 hover:shadow-md transition-all group flex flex-col gap-3 relative">
      <div>
        <div className="flex items-start justify-between gap-1.5 mb-1.5">
          <span className="text-[10px] text-slate-400 truncate max-w-[120px]" title={proj?.name || 'بدون پروژه'}>
            📁 {proj?.name || 'پروژه عمومی'}
          </span>

          <span className={`w-2 h-2 rounded-full shrink-0 ${priorityColor}`} title={`اولویت: ${task.priority}`}></span>
        </div>

        <h4 className="font-bold text-slate-800 text-xs leading-relaxed group-hover:text-indigo-600 transition-colors line-clamp-2">
          {task.title}
        </h4>

        <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed font-light">
          {task.description}
        </p>
      </div>

      {/* Progress & Quick slider */}
      <div className="space-y-1">
        <div className="flex justify-between items-center text-[10px] text-slate-500">
          <span>پیشروی:</span>
          <span className="font-bold text-indigo-600">{task.progress}%</span>
        </div>
        <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
          <div className="bg-indigo-600 h-1 transition-all" style={{ width: `${task.progress}%` }}></div>
        </div>

        {/* Change progress quick incrementors */}
        <div className="flex justify-between items-center bg-slate-50/50 rounded-lg p-0.5 text-[9px] mt-1 border border-slate-100">
          <button 
            type="button"
            onClick={() => onProgress(-10)} 
            className="px-1.5 py-0.5 hover:bg-slate-200 text-slate-500 font-bold"
            title="کاهش پیشرفت"
          >
            -۱۰٪
          </button>
          <span className="text-slate-400 text-[8px]">ثبت پیشرفت</span>
          <button 
            type="button"
            onClick={() => onProgress(10)} 
            className="px-1.5 py-0.5 hover:bg-indigo-100 text-indigo-600 font-bold"
            title="افزایش پیشرفت"
          >
            +۱۰٪
          </button>
        </div>
      </div>

      {/* Card footer details & agility moves */}
      <div className="border-t border-slate-50 pt-2.5 flex items-center justify-between mt-1 text-[10px]">
        {/* Teammate tag */}
        <div className="flex items-center gap-1">
          <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] text-white font-bold ${teammateObj?.avatarColor || 'bg-slate-500'}`}>
            {task.assignee.substring(0, 1)}
          </span>
          <span className="text-slate-500 font-medium truncate max-w-[80px]">{task.assignee}</span>
        </div>

        {/* Agility board movement controllers */}
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          {task.status !== 'todo' && (
            <button
              onClick={() => onMove('backward')}
              className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded transition-colors"
              title="برگشت به ستون قبل"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            onClick={onDelete}
            className="p-1 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
            title="حذف وظیفه"
          >
            <Trash2 className="h-3 w-3" />
          </button>

          {task.status !== 'done' && (
            <button
              onClick={() => onMove('forward')}
              className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded transition-colors"
              title="ارسال به ستون بعد"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
