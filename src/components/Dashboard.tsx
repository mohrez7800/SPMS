import { useState } from 'react';
import { 
  Project, 
  Task, 
  ActivityLog, 
  Teammate 
} from '../types';
import { 
  Briefcase, 
  CheckSquare, 
  Users, 
  Clock, 
  CheckCircle2, 
  TrendingUp, 
  AlertCircle,
  Activity
} from 'lucide-react';

interface DashboardProps {
  projects: Project[];
  tasks: Task[];
  teammates: Teammate[];
  activityLogs: ActivityLog[];
  onNavigateToTab: (tab: string) => void;
  onSelectProject: (projectId: string) => void;
}

export default function Dashboard({ 
  projects, 
  tasks, 
  teammates, 
  activityLogs,
  onNavigateToTab,
  onSelectProject
}: DashboardProps) {
  
  // Calculate stats
  const totalProjects = projects.length;
  const activeProjects = projects.filter(p => p.status === 'in_progress').length;
  const completedProjects = projects.filter(p => p.status === 'completed').length;
  
  const totalTasks = tasks.length;
  const activeTasks = tasks.filter(t => t.status === 'in_progress').length;
  const doneTasks = tasks.filter(t => t.status === 'done').length;
  const todoTasks = tasks.filter(t => t.status === 'todo').length;
  const reviewTasks = tasks.filter(t => t.status === 'review').length;
  
  const completionPercentage = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
  const totalTeammates = teammates.length;

  // Render recent logs
  const displayLogs = activityLogs.slice(0, 5);

  return (
    <div className="space-y-8 animate-fade-in text-slate-800">
      {/* Header section */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between bg-white border border-slate-200 p-6 rounded-xl shadow-xs">
        <div>
          <h1 className="text-xl font-black text-slate-800 tracking-tight" id="dash-title">پیشخوان مدیریت رادین</h1>
          <p className="text-xs text-slate-400 mt-1">خلاصه‌ای از وضعیت پروژه‌ها، تعهدات فعال و فعالیت‌های اخیر تیم توسعه نرم‌افزار</p>
        </div>
        
        <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-lg px-4 py-3 text-blue-800 text-xs font-bold shrink-0">
          <TrendingUp className="h-4 w-4 shrink-0 text-blue-600" />
          <span>میزان پیشرفت کلی تسک‌ها: <strong className="font-mono">{completionPercentage}%</strong></span>
        </div>
      </div>

      {/* Grid statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Projects */}
        <div 
          onClick={() => onNavigateToTab('projects')}
          className="bg-white rounded-xl p-6 border border-slate-200 hover:border-slate-350 shadow-xs hover:shadow-sm transition-all cursor-pointer group"
          id="stat-card-projects"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-bold">پروژه‌های تحت نظارت</p>
              <h3 className="text-2xl font-black text-slate-800 mt-2 font-mono">{totalProjects}</h3>
            </div>
            <div className="p-3 rounded-lg bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-100 shrink-0">
              <Briefcase className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center gap-2 mt-4 text-xs text-slate-400">
            <span className="text-emerald-600 font-bold">{activeProjects} فعال</span>
            <span>•</span>
            <span>{completedProjects} اتمام‌یافته</span>
          </div>
        </div>

        {/* Card 2: Tasks */}
        <div 
          onClick={() => onNavigateToTab('tasks')}
          className="bg-white rounded-xl p-6 border border-slate-200 hover:border-slate-350 shadow-xs hover:shadow-sm transition-all cursor-pointer group"
          id="stat-card-tasks"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-bold">کل وظایف تعریف شده</p>
              <h3 className="text-2xl font-black text-slate-800 mt-2 font-mono">{totalTasks}</h3>
            </div>
            <div className="p-3 rounded-lg bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-100 shrink-0">
              <CheckSquare className="h-5 w-5" />
            </div>
          </div>
          <div className="flex gap-2 mt-4 text-xs text-slate-400">
            <span className="text-blue-600 font-bold">{activeTasks} در حال اجرا</span>
            <span>•</span>
            <span className="text-amber-600 font-bold">{todoTasks} باقی‌مانده</span>
          </div>
        </div>

        {/* Card 3: Completion Efficiency */}
        <div 
          onClick={() => onNavigateToTab('tasks')}
          className="bg-white rounded-xl p-6 border border-slate-200 hover:border-slate-350 shadow-xs hover:shadow-sm transition-all cursor-pointer group"
          id="stat-card-completion"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-bold">پیمانه اتمام کارها</p>
              <h3 className="text-2xl font-black text-slate-800 mt-2 font-mono">{completionPercentage}%</h3>
            </div>
            <div className="p-3 rounded-lg bg-emerald-50 text-emerald-600 transition-colors group-hover:bg-emerald-100 shrink-0">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-5 overflow-hidden">
            <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${completionPercentage}%` }}></div>
          </div>
        </div>

        {/* Card 4: Team Members */}
        <div 
          onClick={() => onNavigateToTab('team')}
          className="bg-white rounded-xl p-6 border border-slate-200 hover:border-slate-350 shadow-xs hover:shadow-sm transition-all cursor-pointer group"
          id="stat-card-team"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-bold">اعضای متخصص تیم</p>
              <h3 className="text-2xl font-black text-slate-800 mt-2 font-mono">{totalTeammates} نفر</h3>
            </div>
            <div className="p-3 rounded-lg bg-pink-50 text-pink-600 transition-colors group-hover:bg-pink-100 shrink-0">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center gap-1 mt-4 text-xs text-slate-400">
            <span className="text-slate-500 font-bold">تیم هماهنگ و چندتخصصی رادین</span>
          </div>
        </div>
      </div>

      {/* Main dashboard content - split grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 cols: Project overview & Tasks stats */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Projects Status & Progress Board */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-black text-slate-800">پیشرفت پروژه‌های در حال اجرا</h2>
                <p className="text-xs text-slate-450 mt-0.5">نمایش تصویری درصد تکمیل پروژه‌ها بر اساس وظایف واگذار شده</p>
              </div>
              <button 
                onClick={() => onNavigateToTab('projects')}
                className="text-xs text-blue-600 font-bold hover:text-blue-800 transition-colors"
                id="btn-all-projects"
              >
                مشاهده همه پروژه‌ها ←
              </button>
            </div>

            <div className="space-y-4">
              {projects.length === 0 ? (
                <div className="text-center py-8 text-sm text-slate-400">پروژه‌ای تعریف نشده است.</div>
              ) : (
                projects.map((p) => {
                  let statusLabel = 'ثبت شده';
                  let statusColor = 'bg-amber-100 text-amber-800';
                  if (p.status === 'in_progress') {
                    statusLabel = 'در حال اجرا';
                    statusColor = 'bg-blue-100 text-blue-800';
                  } else if (p.status === 'completed') {
                    statusLabel = 'تکمیل شده';
                    statusColor = 'bg-emerald-100 text-emerald-800';
                  } else if (p.status === 'on_hold') {
                    statusLabel = 'متوقف شده';
                    statusColor = 'bg-slate-100 text-slate-700';
                  }

                  return (
                    <div 
                      key={p.id} 
                      onClick={() => {
                        onSelectProject(p.id);
                        onNavigateToTab('tasks');
                      }}
                      className="group/item border border-slate-100 hover:border-slate-200 p-4 rounded-lg hover:bg-slate-50/50 transition-all cursor-pointer"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${statusColor}`}>
                            {statusLabel}
                          </span>
                          <h4 className="font-extrabold text-slate-755 group-hover/item:text-blue-600 transition-colors text-xs">
                            {p.name}
                          </h4>
                        </div>
                        <span className="text-xs text-blue-600 font-bold bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-md font-mono">
                          {p.progress}%
                        </span>
                      </div>

                      {/* Progress bar */}
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-300 ${
                            p.status === 'completed' ? 'bg-emerald-500' : 'bg-blue-600'
                          }`}
                          style={{ width: `${p.progress}%` }}
                        ></div>
                      </div>

                      <div className="flex justify-between items-center mt-3 text-[11px] text-slate-400">
                        <span>تاریخ پایان: {p.endDate}</span>
                        <span className="text-slate-500 font-bold">مدیر فنی: {
                          teammates.find(t => t.id === p.managerId)?.name || 'نامشخص'
                        }</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Graphical custom task breakdown using standard styling */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6">
            <h2 className="text-sm font-black text-slate-800 mb-1">وضعیت وظایف به تفکیک مراحل چابک</h2>
            <p className="text-xs text-slate-450 mb-6">درصد تفکیکی کارهای خرد در فرایند چابک تیم توسعه</p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-center">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-slate-400 mb-2"></span>
                <p className="text-xs text-slate-450 font-bold">نیاز به اقدام</p>
                <h4 className="text-xl font-black text-slate-800 mt-1 font-mono">{todoTasks}</h4>
                <div className="text-[10px] text-slate-400 mt-1 font-bold">
                  {totalTasks > 0 ? Math.round((todoTasks / totalTasks) * 100) : 0}% از کل
                </div>
              </div>

              <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100/40 text-center">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-500 mb-2"></span>
                <p className="text-xs text-blue-700 font-bold">در حال توسعه</p>
                <h4 className="text-xl font-black text-blue-700 mt-1 font-mono">{activeTasks}</h4>
                <div className="text-[10px] text-blue-500 mt-1 font-bold">
                  {totalTasks > 0 ? Math.round((activeTasks / totalTasks) * 100) : 0}% از کل
                </div>
              </div>

              <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-100/40 text-center">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-500 mb-2"></span>
                <p className="text-xs text-amber-700 font-bold">بررسی بازبینی</p>
                <h4 className="text-xl font-black text-amber-700 mt-1 font-mono">{reviewTasks}</h4>
                <div className="text-[10px] text-amber-500 mt-1 font-bold">
                  {totalTasks > 0 ? Math.round((reviewTasks / totalTasks) * 100) : 0}% از کل
                </div>
              </div>

              <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100/40 text-center">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 mb-2"></span>
                <p className="text-xs text-emerald-700 font-bold">اتمام یافته</p>
                <h4 className="text-xl font-black text-emerald-700 mt-1 font-mono">{doneTasks}</h4>
                <div className="text-[10px] text-emerald-500 mt-1 font-bold">
                  {totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0}% از کل
                </div>
              </div>
            </div>

            {/* Custom cumulative visual row */}
            <div className="mt-6">
              <div className="w-full h-4 bg-slate-100 rounded-lg overflow-hidden flex">
                <div className="bg-slate-400 h-full" style={{ width: `${totalTasks > 0 ? (todoTasks / totalTasks) * 100 : 25}%` }} title="باقی‌مانده"></div>
                <div className="bg-blue-500 h-full" style={{ width: `${totalTasks > 0 ? (activeTasks / totalTasks) * 100 : 25}%` }} title="در حال توسعه"></div>
                <div className="bg-amber-500 h-full" style={{ width: `${totalTasks > 0 ? (reviewTasks / totalTasks) * 100 : 25}%` }} title="در حال بررسی"></div>
                <div className="bg-emerald-500 h-full" style={{ width: `${totalTasks > 0 ? (doneTasks / totalTasks) * 100 : 25}%` }} title="پایان یافته"></div>
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400 mt-2 font-bold">
                <span>جریان بصری تجمیعی توسعه چابک رادین</span>
              </div>
            </div>
          </div>

        </div>

        {/* Right 1 col: Real-time system activity logs */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 flex flex-col">
          <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-100">
            <Activity className="h-5 w-5 text-blue-600" />
            <h2 className="text-xs font-black text-slate-800">گزارش فعالیت‌های اخیر</h2>
          </div>
          <p className="text-xs text-slate-400 mb-6">آخرین بروزرسانی‌ها و تغییرات سیستمی در Firestore</p>

          <div className="flex-1 space-y-5 relative border-r border-slate-100 pr-4 mr-1">
            {displayLogs.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">هیچ فعالیتی ثبت نشده است.</div>
            ) : (
              displayLogs.map((log) => {
                let dotColor = 'bg-slate-400 ring-slate-100';
                if (log.type === 'project_create') dotColor = 'bg-blue-500 ring-blue-100';
                else if (log.type === 'task_create') dotColor = 'bg-purple-500 ring-purple-100';
                else if (log.type === 'task_status_change') dotColor = 'bg-amber-500 ring-amber-100';
                else if (log.type === 'progress_update') dotColor = 'bg-emerald-500 ring-emerald-100';

                return (
                  <div key={log.id} className="relative group/log">
                    {/* Circle bullet indicator on timeline */}
                    <span className={`absolute right-[-22px] top-1.5 w-3 h-3 rounded-full ring-4 ${dotColor}`}></span>
                    
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-slate-600 font-extrabold">{log.userName}</span>
                        <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                          <Clock className="h-3 w-3 text-slate-350" />
                          {log.timestamp.split(' ')[1] || log.timestamp}
                        </span>
                      </div>
                      <p className="text-xs text-slate-650 leading-relaxed font-semibold">
                        {log.description}
                      </p>
                      {log.projectName && (
                        <div className="text-[9px] font-bold inline-block bg-slate-100 border border-slate-200 text-slate-500 px-2 py-0.5 rounded mt-1">
                          {log.projectName}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
          
          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <p className="text-[10px] font-bold text-slate-400">
              یکپارچه شده با دیتابیس ابری زنده Google Cloud Firestore
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
