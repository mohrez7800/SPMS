import React, { useState } from 'react';
import { Project, Teammate } from '../types';
import { 
  Briefcase, 
  Plus, 
  Calendar, 
  User, 
  Trash2, 
  Users, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  FileText
} from 'lucide-react';

interface ProjectListProps {
  projects: Project[];
  teammates: Teammate[];
  currentUser: Teammate;
  onAddProject: (project: Omit<Project, 'id'>) => void;
  onUpdateProject: (id: string, updates: Partial<Project>) => void;
  onDeleteProject: (id: string) => void;
  onSelectProject: (projectId: string) => void;
  onNavigateToTasks: () => void;
}

export default function ProjectList({
  projects,
  teammates,
  currentUser,
  onAddProject,
  onUpdateProject,
  onDeleteProject,
  onSelectProject,
  onNavigateToTasks
}: ProjectListProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  
  // New Project Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [managerId, setManagerId] = useState('');
  const [startDate, setStartDate] = useState('1405/03/01');
  const [endDate, setEndDate] = useState('1405/06/30');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [formError, setFormError] = useState('');

  // Setup initial manager in state when opening
  const handleOpenForm = () => {
    setShowAddForm(true);
    if (teammates.length > 0) {
      setManagerId(teammates[0].id);
    }
  };

  const handleMemberToggle = (memberName: string) => {
    if (selectedMembers.includes(memberName)) {
      setSelectedMembers(selectedMembers.filter(m => m !== memberName));
    } else {
      setSelectedMembers([...selectedMembers, memberName]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim()) {
      setFormError('لطفاً نام پروژه را وارد کنید.');
      return;
    }
    if (!description.trim()) {
      setFormError('لطفاً توضیحات سناریو یا نیازمندی پروژه را بنویسید.');
      return;
    }
    if (!managerId) {
      setFormError('لطفاً مدیر مسئول این پروژه را مشخص کنید.');
      return;
    }

    // Call callback to add
    onAddProject({
      name,
      description,
      managerId,
      status: 'pending',
      startDate,
      endDate,
      progress: 0,
      members: selectedMembers.length > 0 ? selectedMembers : [teammates.find(t => t.id === managerId)?.name || currentUser.name]
    });

    // Reset Form
    setName('');
    setDescription('');
    setSelectedMembers([]);
    setShowAddForm(false);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('آیا از حذف این پروژه و اطلاعات وابسته آن از پایگاه داده مطمئن هستید؟')) {
      onDeleteProject(id);
    }
  };

  const handleStatusChange = (id: string, newStatus: Project['status'], e: React.ChangeEvent<HTMLSelectElement>) => {
    e.stopPropagation();
    onUpdateProject(id, { status: newStatus });
  };

  // Filter projects
  const filteredProjects = projects.filter(p => {
    if (filterStatus === 'all') return true;
    return p.status === filterStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header bar and Add Project button */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800" id="projects-title">مدیریت پروژه‌های نرم‌افزاری</h1>
          <p className="text-xs text-slate-500 mt-1">تعداد {projects.length} پروژه نرم‌افزاری در پایگاه داده ابری ثبت شده است</p>
        </div>
        
        <button
          onClick={handleOpenForm}
          className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-4 py-2 text-xs font-semibold shadow-sm transition-all hover:shadow"
          id="btn-new-project"
        >
          <Plus className="h-4 w-4" />
          <span>ایجاد پروژه جدید</span>
        </button>
      </div>

      {/* Filter tab buttons & selector */}
      <div className="flex gap-2 bg-slate-100 p-1 rounded-xl w-fit text-xs font-medium">
        <button 
          onClick={() => setFilterStatus('all')}
          className={`px-4 py-2 rounded-lg transition-all ${filterStatus === 'all' ? 'bg-white shadow text-slate-800 font-bold' : 'text-slate-500 hover:text-slate-800'}`}
        >
          همه پروژه‌ها
        </button>
        <button 
          onClick={() => setFilterStatus('in_progress')}
          className={`px-4 py-2 rounded-lg transition-all ${filterStatus === 'in_progress' ? 'bg-white shadow text-indigo-700 font-bold' : 'text-slate-500 hover:text-slate-800'}`}
        >
          در حال اجرا
        </button>
        <button 
          onClick={() => setFilterStatus('pending')}
          className={`px-4 py-2 rounded-lg transition-all ${filterStatus === 'pending' ? 'bg-white shadow text-amber-700 font-bold' : 'text-slate-500 hover:text-slate-800'}`}
        >
          شروع نشده / نیاز به تحلیل
        </button>
        <button 
          onClick={() => setFilterStatus('completed')}
          className={`px-4 py-2 rounded-lg transition-all ${filterStatus === 'completed' ? 'bg-white shadow text-emerald-700 font-bold' : 'text-slate-500 hover:text-slate-800'}`}
        >
          تکمیل شده
        </button>
      </div>

      {/* Add Project Form (Modal look) */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl w-full max-w-lg overflow-hidden animate-slide-up">
            <div className="bg-indigo-600 px-6 py-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-sm">فرم ساخت پروژه نرم‌افزاری جدید</h3>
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
                <label className="block text-xs font-bold text-slate-700 mb-1">نام پروژه *</label>
                <input
                  type="text"
                  placeholder="مثال: توسعه ماژول حسابداری هوشمند"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-4 py-2.5 text-xs outline-none transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">توضیحات و نیازمندی‌های پروژه *</label>
                <textarea
                  placeholder="هدف از اجرای این پروژه، تکنولوژی‌های مورد استفاده و محدوده کاری را بنویسید..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-4 py-2.5 text-xs outline-none transition-all resize-none"
                  required
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">تاریخ شروع کار</label>
                  <input
                    type="text"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-4 py-2.5 text-xs outline-none text-center"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">تاریخ تحویل تخمینی</label>
                  <input
                    type="text"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-4 py-2.5 text-xs outline-none text-center"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">مدیر و مسئول ارشد پروژه *</label>
                <select
                  value={managerId}
                  onChange={(e) => setManagerId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-4 py-2.5 text-xs outline-none"
                  required
                >
                  <option value="">انتخاب مدیر مسئول...</option>
                  {teammates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">انتخاب اعضای تیم توسعه</label>
                <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-100">
                  {teammates.map((t) => (
                    <label key={t.id} className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer p-1 hover:bg-slate-100 rounded">
                      <input
                        type="checkbox"
                        checked={selectedMembers.includes(t.name)}
                        onChange={() => handleMemberToggle(t.name)}
                        className="rounded text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
                      />
                      <span>{t.name} ({t.role})</span>
                    </label>
                  ))}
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
                  ایجاد پروژه در دیتابیس
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Projects List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.length === 0 ? (
          <div className="col-span-full bg-white rounded-2xl border border-slate-100 p-12 text-center">
            <Briefcase className="h-10 w-10 text-slate-300 mx-auto mb-4" />
            <h4 className="font-bold text-slate-700 text-sm">هیچ پروژه‌ای در این وضعیت پیدا نشد</h4>
            <p className="text-xs text-slate-400 mt-1">با کلیک روی دکمه بالای صفحه، پروژه نرم‌افزاری جدید بسازید.</p>
          </div>
        ) : (
          filteredProjects.map((p) => {
            const manager = teammates.find(t => t.id === p.managerId);
            
            // Map status CSS
            let statusBadge = '';
            let statusVal = p.status;
            if (statusVal === 'in_progress') {
              statusBadge = 'bg-indigo-50 text-indigo-700 border-indigo-100';
            } else if (statusVal === 'completed') {
              statusBadge = 'bg-emerald-50 text-emerald-700 border-emerald-100';
            } else if (statusVal === 'on_hold') {
              statusBadge = 'bg-slate-50 text-slate-600 border-slate-200';
            } else {
              statusBadge = 'bg-amber-50 text-amber-700 border-amber-100';
            }

            return (
              <div
                key={p.id}
                onClick={() => {
                  onSelectProject(p.id);
                  onNavigateToTasks();
                }}
                className="bg-white rounded-2xl p-5 border border-slate-100 hover:border-indigo-100 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col group relative"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-[10px] font-bold border rounded-md px-2 py-0.5 ${statusBadge}`}>
                    {statusVal === 'in_progress' && 'در حال توسعه'}
                    {statusVal === 'completed' && 'اتمام یافته'}
                    {statusVal === 'on_hold' && 'متوقف شده'}
                    {statusVal === 'pending' && 'نیاز به تحلیل'}
                  </span>
                  
                  <div className="flex items-center gap-1">
                    {/* Status Dropdown inside Card to quickly update */}
                    <select
                      value={p.status}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => handleStatusChange(p.id, e.target.value as Project['status'], e)}
                      className="text-[10px] bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded px-1.5 py-0.5 outline-none font-semibold text-slate-600 transition-colors"
                    >
                      <option value="pending">تحلیل</option>
                      <option value="in_progress">اجرا</option>
                      <option value="on_hold">توقف</option>
                      <option value="completed">اتمام</option>
                    </select>

                    <button
                      onClick={(e) => handleDelete(p.id, e)}
                      className="p-1 rounded text-rose-500 hover:bg-rose-50 transition-colors"
                      title="حذف پروژه"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <h3 className="font-bold text-slate-800 text-sm group-hover:text-indigo-600 transition-colors line-clamp-1">
                  {p.name}
                </h3>
                
                <p className="text-xs text-slate-500 mt-2 line-clamp-3 leading-relaxed flex-1">
                  {p.description}
                </p>

                {/* Progress Indicators */}
                <div className="mt-5 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">میزان پیشرفت:</span>
                    <span className="font-bold text-indigo-600">{p.progress}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${p.status === 'completed' ? 'bg-emerald-500' : 'bg-indigo-600'}`}
                      style={{ width: `${p.progress}%` }}
                    ></div>
                  </div>
                </div>

                <div className="border-t border-slate-50 mt-5 pt-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      <span>مدیر: {manager?.name || 'نامشخص'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      <span>تا: {p.endDate}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 mt-1">
                    <Users className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <div className="flex flex-wrap gap-1">
                      {p.members.map((member, idx) => (
                        <span key={idx} className="bg-slate-100 text-slate-600 text-[10px] rounded px-1.5 py-0.5">
                          {member}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="text-[10px] text-center text-indigo-500 font-bold opacity-0 group-hover:opacity-100 transition-opacity mt-4 pt-1 border-t border-indigo-50/50">
                  برای نمایش و ایجاد وظایف (تسک‌ها) کلیک کنید
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
