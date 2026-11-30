import { useState, type FormEvent } from 'react';
import type {
  CurriculumSubject,
  DailyTaskStatus,
  LearningPlanTask,
  StudentMemoryContext,
} from '@/src/types/spark';
import { SparkMascot } from '@/src/components/mascot/SparkMascot';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Clock,
  Plus,
  Trash2,
  X,
} from 'lucide-react';

interface LearningPlanScreenProps {
  context: StudentMemoryContext;
  subjects: CurriculumSubject[];
  isPreDashboardFlow?: boolean;
  onStartDay?: () => void;
  onUpdateSchedule: (tasks: LearningPlanTask[]) => void;
  onOpenLesson: (subjectId: string, lessonId: string) => void;
}

export function LearningPlanScreen({
  context,
  subjects,
  isPreDashboardFlow = false,
  onStartDay,
  onUpdateSchedule,
  onOpenLesson,
}: LearningPlanScreenProps) {
  const [blockedDeleteMessage, setBlockedDeleteMessage] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSubjectId, setNewSubjectId] = useState(subjects[0]?.id ?? 'math');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSlot, setNewTaskSlot] = useState('06:00 مساءً');
  const [newTaskMinutes, setNewTaskMinutes] = useState(20);
  const [addWarning, setAddWarning] = useState<string | null>(null);

  const tasks = context.studyPlan;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const totalScheduledMinutes = tasks.reduce((acc, t) => acc + t.suggestedMinutes, 0);

  const statusLabel: Record<DailyTaskStatus, string> = {
    not_started: 'لم تبدأ',
    in_progress: 'قيد التنفيذ',
    completed: 'مكتملة',
  };

  const priorityLabel: Record<LearningPlanTask['priority'], string> = {
    high: 'أولوية قصوى (أساسية)',
    medium: 'أولوية متوسطة',
    normal: 'مهمة مرنة',
  };

  const handleCycleStatus = (taskId: string) => {
    const order: DailyTaskStatus[] = ['not_started', 'in_progress', 'completed'];
    const updated = tasks.map((t) => {
      if (t.id !== taskId) return t;
      const nextStatus = order[(order.indexOf(t.status) + 1) % order.length];
      return {
        ...t,
        status: nextStatus,
        completed: nextStatus === 'completed',
      };
    });
    onUpdateSchedule(updated);
  };

  const handleTimeChange = (taskId: string, scheduledSlot: string) => {
    onUpdateSchedule(tasks.map((t) => (t.id === taskId ? { ...t, scheduledSlot } : t)));
  };

  const handleDurationChange = (taskId: string, minutes: number) => {
    const safeMins = Math.max(10, Math.min(90, minutes));
    onUpdateSchedule(
      tasks.map((t) => (t.id === taskId ? { ...t, suggestedMinutes: safeMins } : t))
    );
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= tasks.length) return;
    const copy = [...tasks];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onUpdateSchedule(copy);
  };

  const handleTryDelete = (task: LearningPlanTask) => {
    if (task.priority === 'high') {
      setBlockedDeleteMessage(
        `لا يُنصح بحذف هذه المهمة! ${task.reason}`
      );
      return;
    }
    onUpdateSchedule(tasks.filter((t) => t.id !== task.id));
  };

  const handleAddTask = (e: FormEvent) => {
    e.preventDefault();
    setAddWarning(null);
    const subj = subjects.find((s) => s.id === newSubjectId) ?? subjects[0];
    const title = newTaskTitle.trim();
    if (!title) {
      setAddWarning('يرجى كتابة اسم المهمة أو الدرس المطلوب إضافته.');
      return;
    }
    if (totalScheduledMinutes + newTaskMinutes > context.profile.dailyStudyMinutes + 60) {
      setAddWarning(
        'تنبيه: إضافة هذه المدة ستُثقل جدولك اليومي مقارنة بالوقت المتاح. جرّب تقليل المدة أو إنجاز الأولويات أولاً.'
      );
      return;
    }

    const fallbackLessonId = subj?.units[0]?.lessons[0]?.id ?? 'math-l1';
    const newTask: LearningPlanTask = {
      id: `custom-${Date.now()}`,
      subjectId: subj?.id ?? 'math',
      subjectName: subj?.name ?? 'الرياضيات',
      lessonId: fallbackLessonId,
      lessonTitle: title,
      priority: 'normal',
      suggestedMinutes: newTaskMinutes,
      scheduledSlot: newTaskSlot,
      reason: 'مهمة مضافة من الطالب ضمن جدول اليوم.',
      status: 'not_started',
      completed: false,
      isCustomAdded: true,
    };

    onUpdateSchedule([...tasks, newTask]);
    setNewTaskTitle('');
    setShowAddForm(false);
  };

  return (
    <div className={isPreDashboardFlow ? 'min-h-screen bg-[#FCFBF8] py-8 px-4 sm:px-6' : ''}>
      <div className={isPreDashboardFlow ? 'max-w-[1060px] mx-auto space-y-6' : 'space-y-6'}>
        {/* Header */}
        <section className="rounded-3xl bg-[#F7EBD5]/75 border border-[#2C3C4B]/10 p-6 sm:p-7 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <SparkMascot mood="explaining" size="md" className="shrink-0" />
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#2C3C4B]/65">
                جدول يومي مخصص · يتجدد كل يوم بناءً على التخطيط اليومي
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#2C3C4B]">
                جدولك الدراسي لليوم
              </h1>
              <p className="text-sm text-[#2C3C4B]/80 max-w-2xl">
                يمكنك تعديل أوقات ومدد المهام وإعادة ترتيبها أو إضافة مهام إضافية، مع حفظ المهام
                ذات الأولوية القصوى لضمان استعدادك لاختباراتك.
              </p>
            </div>
          </div>

          {isPreDashboardFlow && onStartDay && (
            <button
              type="button"
              onClick={onStartDay}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#2C3C4B] hover:bg-[#22303D] text-white font-bold text-sm sm:text-base transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              <span>ابدأ يومي الدراسي</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
        </section>

        {/* High Priority Delete Protection Alert */}
        {blockedDeleteMessage && (
          <div
            role="alert"
            className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex items-start justify-between gap-3 text-amber-950"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
              <div className="text-sm font-semibold leading-relaxed">{blockedDeleteMessage}</div>
            </div>
            <button
              type="button"
              onClick={() => setBlockedDeleteMessage(null)}
              className="p-1 rounded-lg hover:bg-amber-200/50"
              aria-label="إغلاق التنبيه"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Daily Metrics & Add Task Trigger */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-2xl border border-[#2C3C4B]/10 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm">
            <div>
              <span className="text-[#2C3C4B]/65">المهام المكتملة: </span>
              <span className="font-extrabold text-[#2C3C4B] tabular-nums">
                {completedCount} من {tasks.length}
              </span>
            </div>
            <div>
              <span className="text-[#2C3C4B]/65">إجمالي مدة الجدول: </span>
              <span className="font-extrabold text-[#2C3C4B] tabular-nums">
                {totalScheduledMinutes} دقيقة
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((s) => !s)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#A2BAD6]/40 hover:bg-[#A2BAD6]/70 text-[#2C3C4B] text-xs sm:text-sm font-bold transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة مهمة جديدة لليوم</span>
          </button>
        </div>

        {/* Add Task Inline Form */}
        {showAddForm && (
          <form
            onSubmit={handleAddTask}
            className="rounded-2xl bg-white border border-[#2C3C4B]/15 p-5 space-y-4"
          >
            <h3 className="text-base font-bold text-[#2C3C4B]">إضافة مهمة دراسية إضافية</h3>
            {addWarning && (
              <p className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
                {addWarning}
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <select
                value={newSubjectId}
                onChange={(e) => setNewSubjectId(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-[#2C3C4B]/20 bg-[#FCFBF8] text-sm font-semibold"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="اسم الدرس أو المراجعة..."
                className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-[#2C3C4B]/20 bg-[#FCFBF8] text-sm"
              />

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newTaskSlot}
                  onChange={(e) => setNewTaskSlot(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#2C3C4B]/20 bg-[#FCFBF8] text-xs font-semibold"
                  aria-label="الوقت المحدد"
                />
                <input
                  type="number"
                  min={10}
                  max={60}
                  value={newTaskMinutes}
                  onChange={(e) => setNewTaskMinutes(Number(e.target.value))}
                  className="w-16 px-2.5 py-2.5 rounded-xl border border-[#2C3C4B]/20 bg-[#FCFBF8] text-xs font-bold tabular-nums"
                  aria-label="المدة بالدقائق"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 rounded-xl border border-[#2C3C4B]/15 text-xs font-bold"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#2C3C4B] text-white text-xs font-bold"
              >
                إضافة للجدول
              </button>
            </div>
          </form>
        )}

        {/* Daily Tasks List */}
        <div className="space-y-3.5">
          {tasks.map((task, idx) => (
            <div
              key={task.id}
              className={`rounded-2xl border p-5 transition-colors space-y-3 ${
                task.status === 'completed'
                  ? 'bg-[#F7EBD5]/35 border-[#2C3C4B]/10'
                  : 'bg-white border-[#2C3C4B]/15'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#2C3C4B]/65">
                    <span className="font-bold text-[#2C3C4B]">{task.subjectName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{priorityLabel[task.priority]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold text-[#2C3C4B]">{statusLabel[task.status]}</span>
                  </div>

                  <h3
                    className={`text-base sm:text-lg font-bold ${
                      task.status === 'completed' ? 'line-through text-[#2C3C4B]/55' : 'text-[#2C3C4B]'
                    }`}
                  >
                    {task.lessonTitle}
                  </h3>
                </div>

                {/* Editable Time, Duration, Reorder, Status, Open, Delete */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <label className="inline-flex items-center gap-1.5 bg-[#FCFBF8] border border-[#2C3C4B]/15 rounded-xl px-2.5 py-1.5 text-xs">
                    <Clock className="w-3.5 h-3.5 text-[#2C3C4B]/60" />
                    <input
                      type="text"
                      value={task.scheduledSlot}
                      onChange={(e) => handleTimeChange(task.id, e.target.value)}
                      className="w-20 bg-transparent font-bold text-[#2C3C4B] focus:outline-none"
                      aria-label="تعديل الوقت"
                    />
                  </label>

                  <label className="inline-flex items-center gap-1 bg-[#FCFBF8] border border-[#2C3C4B]/15 rounded-xl px-2.5 py-1.5 text-xs">
                    <input
                      type="number"
                      min={10}
                      max={90}
                      step={5}
                      value={task.suggestedMinutes}
                      onChange={(e) => handleDurationChange(task.id, Number(e.target.value))}
                      className="w-11 bg-transparent font-bold text-[#2C3C4B] tabular-nums focus:outline-none"
                      aria-label="تعديل المدة بالدقائق"
                    />
                    <span className="text-[#2C3C4B]/65">د</span>
                  </label>

                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    className="p-2 rounded-xl border border-[#2C3C4B]/15 bg-white disabled:opacity-30 hover:bg-[#F7EBD5]/50"
                    title="تقديم للأعلى"
                    aria-label="تقديم للأعلى"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === tasks.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    className="p-2 rounded-xl border border-[#2C3C4B]/15 bg-white disabled:opacity-30 hover:bg-[#F7EBD5]/50"
                    title="تأخير للأسفل"
                    aria-label="تأخير للأسفل"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCycleStatus(task.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                      task.status === 'completed'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : task.status === 'in_progress'
                        ? 'bg-[#A2BAD6] text-[#2C3C4B] border-[#2C3C4B]/20'
                        : 'bg-[#FCFBF8] text-[#2C3C4B] border-[#2C3C4B]/15'
                    }`}
                  >
                    {statusLabel[task.status]}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenLesson(task.subjectId, task.lessonId)}
                    className="px-3.5 py-2 rounded-xl bg-[#2C3C4B] hover:bg-[#22303D] text-white text-xs font-bold"
                  >
                    ابدأ الدرس
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTryDelete(task)}
                    title={task.priority === 'high' ? 'مهمة أساسية' : 'حذف المهمة'}
                    aria-label="حذف المهمة"
                    className="p-2 rounded-xl border border-[#2C3C4B]/15 bg-white hover:bg-red-50 text-[#2C3C4B]/70 hover:text-red-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-[#2C3C4B]/75 pt-2 border-t border-[#2C3C4B]/10">
                <span className="font-bold text-[#2C3C4B]">سبب الإدراج في خطة اليوم: </span>
                {task.reason}
              </p>
            </div>
          ))}
        </div>

        {isPreDashboardFlow && onStartDay && (
          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={onStartDay}
              className="inline-flex items-center gap-2 px-9 py-4 rounded-2xl bg-[#2C3C4B] hover:bg-[#22303D] text-white font-extrabold text-base shadow-sm transition-colors"
            >
              <span>ابدأ يومي الدراسي</span>
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
