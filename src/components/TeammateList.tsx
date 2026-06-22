import React, { useState } from 'react';
import { Teammate, Task } from '../types';
import { 
  Users, 
  Plus, 
  Mail, 
  UserCheck, 
  Briefcase, 
  CheckSquare, 
  AlertCircle 
} from 'lucide-react';

interface TeammateListProps {
  teammates: Teammate[];
  tasks: Task[];
  onAddTeammate: (teammate: Omit<Teammate, 'id'>) => void;
}

export default function TeammateList({
  teammates,
  tasks,
  onAddTeammate
}: TeammateListProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('توسعه‌دهنده فرانت‌اند');
  const [formError, setFormError] = useState('');

  const randomAvatarColors = [
    'bg-indigo-500', 
    'bg-sky-500', 
    'bg-emerald-500', 
    'bg-amber-500', 
    'bg-rose-500', 
    'bg-purple-500', 
    'bg-teal-500', 
    'bg-pink-500'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim()) {
      setFormError('لطفاً نام همکار جدید را وارد کنید.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setFormError('لطفاً آدرس ایمیل معتبر ساختمانی یا سازمانی وارد کنید.');
      return;
    }

    const randomColor = randomAvatarColors[Math.floor(Math.random() * randomAvatarColors.length)];

    onAddTeammate({
      name,
      email,
      role,
      avatarColor: randomColor
    });

    // Reset Form
    setName('');
    setEmail('');
    setRole('توسعه‌دهنده فرانت‌اند');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header bar and Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800" id="teammates-title">اعضای متخصص تیم توسعه</h1>
          <p className="text-xs text-slate-500 mt-1">مدیریت تخصص‌ها، انتساب‌ها و پایش بار کاری طراحان و مهندسان نرم‌افزار</p>
        </div>

        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-4 py-2 text-xs font-bold shadow-xs transition-colors"
          id="btn-new-teammate"
        >
          <Plus className="h-4 w-4" />
          <span>افزودن عضو جدید به تیم</span>
        </button>
      </div>

      {/* Add Teammate Modal */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl w-full max-w-md overflow-hidden animate-slide-up">
            <div className="bg-indigo-600 px-6 py-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-sm">فرم ثبت اطلاعات متخصص جدید</h3>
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
                <label className="block text-xs font-bold text-slate-700 mb-1">نام و نام خانوادگی *</label>
                <input
                  type="text"
                  placeholder="مثال: نرگس فدایی"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-4 py-2.5 text-xs outline-none transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">آدرس پست الکترونیکی *</label>
                <input
                  type="email"
                  placeholder="مثال: n.fadaei@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-4 py-2.5 text-xs outline-none transition-all text-left font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">سمت و تخصص فنی *</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-3 py-2.5 text-xs outline-none"
                  required
                >
                  <option value="مدیر پروژه">مدیر پروژه (Project Manager)</option>
                  <option value="توسعه‌دهنده فرانت‌اند">توسعه‌دهنده فرانت‌اند (Frontend Developer)</option>
                  <option value="توسعه‌دهنده بک‌اند">توسعه‌دهنده بک‌اند (Backend Developer)</option>
                  <option value="طراح رابط کاربری">طراح رابط کاربری (UI/UX Designer)</option>
                  <option value="مهندس کنترل کیفیت">مهندس کنترل کیفیت (QA Engineer)</option>
                  <option value="مدیر محصول">مدیر محصول (Product Owner)</option>
                  <option value="مهندس زیرساخت">مهندس زیرساخت / دواپس (DevOps Engineer)</option>
                </select>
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
                  ثبت همکار در دیتابیس
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Teammates Cards Listing Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teammates.map((t) => {
          // Calculate task loading indicators
          const teammateTasks = tasks.filter(tk => tk.assignee === t.name);
          const tasksCount = teammateTasks.length;
          const openTasks = teammateTasks.filter(tk => tk.status !== 'done').length;
          const completedTasksCount = teammateTasks.filter(tk => tk.status === 'done').length;
          const loadRating = openTasks > 2 ? 'بالا ⚠️' : tasksCount === 0 ? 'بیکار ☕' : 'متعادل ✅';

          return (
            <div
              key={t.id}
              className="bg-white rounded-2xl p-6 border border-slate-100 hover:border-slate-250 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="flex items-start gap-4">
                {/* Visual Avatar */}
                <div className={`w-12 h-12 rounded-2xl text-white font-black text-lg flex items-center justify-center shadow-inner ${t.avatarColor}`}>
                  {t.name.substring(0, 1)}
                </div>

                <div className="space-y-1">
                  <h3 className="font-bold text-slate-800 text-sm">{t.name}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-indigo-600 font-semibold">
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>{t.role}</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-b border-slate-50 my-5 py-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">آدرس ایمیل:</span>
                  <span className="font-mono text-slate-600 text-[11px] font-medium">{t.email}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">کل تسک‌های محول شده:</span>
                  <span className="font-bold text-slate-800 bg-slate-50 border border-slate-100 rounded px-2 py-0.5">
                    {tasksCount} وظیفه
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">در سطح پروژه در دست توسعه:</span>
                  <span className="font-bold text-amber-600">
                    {openTasks} مورد باز
                  </span>
                </div>
              </div>

              {/* Progress metric bar for teammate */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[11px] text-slate-400">
                  <span>شاخص تحویل وظایف</span>
                  <span className="font-bold text-emerald-600">
                    {tasksCount > 0 ? Math.round((completedTasksCount / tasksCount) * 100) : 0}% تکمیل شده
                  </span>
                </div>
                
                <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-1 rounded-full" 
                    style={{ width: `${tasksCount > 0 ? (completedTasksCount / tasksCount) * 100 : 0}%` }}
                  ></div>
                </div>

                <div className="flex justify-between items-center text-[10px] text-slate-400 mt-2">
                  <span>وضعیت بار کاری توسعه‌دهنده:</span>
                  <span className={`font-semibold ${openTasks > 2 ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {loadRating}
                  </span>
                </div>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}
