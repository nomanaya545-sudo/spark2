import type { AppRoute, CurriculumSubject, StudentMemoryContext } from '@/src/types/spark';
import { getArabicGradeLabel } from '@/src/services/curriculum/curriculumService';
import { SparkLogo } from '@/src/components/common/SparkLogo';
import { SubjectIcon } from '@/src/components/common/SubjectIcon';
import { SparkMascot } from '@/src/components/mascot/SparkMascot';
import {
  ArrowLeft,
  Award,
  Bell,
  BookOpen,
  BotMessageSquare,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Flower2,
  Map,
  Newspaper,
  UserCheck,
} from 'lucide-react';

interface DashboardScreenProps {
  context: StudentMemoryContext;
  subjects: CurriculumSubject[];
  onNavigate: (route: AppRoute) => void;
  onOpenSubject: (subjectId: string, tab?: 'tutor' | 'progress') => void;
  onOpenLesson: (subjectId: string, lessonId: string) => void;
  onToggleHomework: (homeworkId: string) => void;
}

export function DashboardScreen({
  context,
  subjects,
  onNavigate,
  onOpenSubject,
  onOpenLesson,
  onToggleHomework,
}: DashboardScreenProps) {
  const firstName = context.profile.name.split(' ')[0] || context.profile.name;

  const allLessonsCount = subjects.reduce(
    (sum, subj) => sum + subj.units.reduce((uSum, u) => uSum + u.lessons.length, 0),
    0
  );
  const completedInGrade = subjects.reduce(
    (sum, subj) =>
      sum +
      subj.units.reduce(
        (uSum, u) =>
          uSum + u.lessons.filter((l) => context.completedLessonIds.includes(l.id)).length,
        0
      ),
    0
  );
  const overallProgress =
    allLessonsCount > 0 ? Math.round((completedInGrade / allLessonsCount) * 100) : 0;

  const studyHoursFormatted = (context.studyDurationMinutesTotal / 60).toFixed(1);
  const daysLabels = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  const maxDailyHours = Math.max(...context.weeklyStudyHours, 1.5);

  const nextTask =
    context.studyPlan.find((t) => t.status !== 'completed') ?? context.studyPlan[0];
  const primarySubjectId = nextTask?.subjectId ?? subjects[0]?.id ?? 'math';
  const unreadNotifications = context.notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      {/* Hero Greeting, Official Logo & Student Basic Info */}
      <section className="rounded-3xl bg-[#F7EBD5]/75 border border-[#2C3C4B]/10 p-6 sm:p-7 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="flex items-start sm:items-center gap-4">
          <SparkMascot mood="waving" size="md" className="shrink-0" />
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-[#2C3C4B]/70">
              <SparkLogo size="sm" showWordmark={false} />
              <span>{getArabicGradeLabel(context.profile.grade)}</span>
              {context.profile.schoolName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{context.profile.schoolName}</span>
                </>
              )}
              {context.profile.hasGuardian && context.profile.guardianEmail && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>متابعة ولي الأمر مفعلة</span>
                </>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2C3C4B]">
              أهلاً بك يا {firstName}
            </h2>
            <p className="text-sm text-[#2C3C4B]/80 max-w-xl leading-relaxed">
              {nextTask
                ? `خطتك المقترحة الآن: البدء بدرس «${nextTask.lessonTitle}» في مادة ${nextTask.subjectName} لمدة ${nextTask.suggestedMinutes} دقيقة.`
                : 'ممتاز! أنجزت مهامك المجدولة لليوم، ويمكنك استكشاف مادة جديدة أو زيارة حديقتك.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {nextTask && (
            <button
              type="button"
              onClick={() => onOpenLesson(nextTask.subjectId, nextTask.lessonId)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2C3C4B] hover:bg-[#22303D] text-white text-sm font-bold transition-colors whitespace-nowrap"
            >
              <span>تابع درس اليوم</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('tutor')}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white hover:bg-[#A2BAD6]/25 border border-[#2C3C4B]/15 text-[#2C3C4B] text-sm font-bold transition-colors whitespace-nowrap"
          >
            <BotMessageSquare className="w-4 h-4" />
            <span>المعلم الذكي</span>
          </button>
        </div>
      </section>

      {/* Top 4 KPI Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#2C3C4B]/65">
            <span>التقدم العام</span>
            <Award className="w-4 h-4 text-[#2C3C4B]/55" />
          </div>
          <p className="text-2xl font-extrabold text-[#2C3C4B] tabular-nums">{overallProgress}%</p>
          <p className="text-xs text-[#2C3C4B]/65 tabular-nums">
            {completedInGrade} من {allLessonsCount} درساً
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#2C3C4B]/65">
            <span>ساعات المذاكرة</span>
            <Clock className="w-4 h-4 text-[#2C3C4B]/55" />
          </div>
          <p className="text-2xl font-extrabold text-[#2C3C4B] tabular-nums">
            {studyHoursFormatted} س
          </p>
          <p className="text-xs text-[#2C3C4B]/65 tabular-nums">
            استمرارية {context.streakDays} أيام
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#2C3C4B]/65">
            <span>نقاط التعلم</span>
            <CheckCircle2 className="w-4 h-4 text-[#2C3C4B]/55" />
          </div>
          <p className="text-2xl font-extrabold text-[#2C3C4B] tabular-nums">{context.points}</p>
          <p className="text-xs text-[#2C3C4B]/65 tabular-nums">
            {context.assessmentResults.length} تقييمات مكتملة
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#2C3C4B]/65">
            <span>حديقة الإنجاز</span>
            <Flower2 className="w-4 h-4 text-[#2C3C4B]/55" />
          </div>
          <p className="text-2xl font-extrabold text-[#2C3C4B] tabular-nums">
            {context.garden.plants.length} نباتات
          </p>
          <p className="text-xs text-[#2C3C4B]/65 tabular-nums">
            بانتظار الزراعة: {context.garden.unplantedSeeds.length}
          </p>
        </div>
      </section>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Quick Access Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('daily-schedule')}
              className="rounded-2xl bg-white hover:bg-[#F7EBD5]/55 border border-[#2C3C4B]/10 p-4 text-right transition-colors flex flex-col gap-2"
            >
              <div className="w-9 h-9 rounded-xl bg-[#A2BAD6]/35 text-[#2C3C4B] flex items-center justify-center">
                <CalendarCheck2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#2C3C4B]">الجدول اليومي</p>
                <p className="text-xs text-[#2C3C4B]/65">تعديل ومهام اليوم</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('subjects')}
              className="rounded-2xl bg-white hover:bg-[#F7EBD5]/55 border border-[#2C3C4B]/10 p-4 text-right transition-colors flex flex-col gap-2"
            >
              <div className="w-9 h-9 rounded-xl bg-[#A2BAD6]/35 text-[#2C3C4B] flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#2C3C4B]">المواد والكتب</p>
                <p className="text-xs text-[#2C3C4B]/65">شرح وأنشطة وتقييم</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onOpenSubject(primarySubjectId, 'progress')}
              className="rounded-2xl bg-white hover:bg-[#F7EBD5]/55 border border-[#2C3C4B]/10 p-4 text-right transition-colors flex flex-col gap-2"
            >
              <div className="w-9 h-9 rounded-xl bg-[#A2BAD6]/35 text-[#2C3C4B] flex items-center justify-center">
                <Map className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#2C3C4B]">مسار التعلم</p>
                <p className="text-xs text-[#2C3C4B]/65">الخريطة المرئية</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('garden')}
              className="rounded-2xl bg-white hover:bg-[#F7EBD5]/55 border border-[#2C3C4B]/10 p-4 text-right transition-colors flex flex-col gap-2"
            >
              <div className="w-9 h-9 rounded-xl bg-[#A2BAD6]/35 text-[#2C3C4B] flex items-center justify-center">
                <Flower2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#2C3C4B]">حديقتي</p>
                <p className="text-xs text-[#2C3C4B]/65">بذور ومكافآت</p>
              </div>
            </button>
          </div>

          {/* Subject Progress Cards */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#2C3C4B]">التقدم في مواد صفك الدراسي</h3>
              <button
                type="button"
                onClick={() => onNavigate('subjects')}
                className="text-xs font-bold text-[#2C3C4B]/75 hover:text-[#2C3C4B] underline underline-offset-4"
              >
                عرض جميع المواد
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {subjects.slice(0, 4).map((subj) => {
                const lessons = subj.units.flatMap((u) => u.lessons);
                const done = lessons.filter((l) => context.completedLessonIds.includes(l.id)).length;
                const pct = lessons.length > 0 ? Math.round((done / lessons.length) * 100) : 0;
                return (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => onOpenSubject(subj.id, 'tutor')}
                    className="rounded-2xl bg-white hover:border-[#2C3C4B]/30 border border-[#2C3C4B]/10 p-5 text-right transition-colors space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-[#2C3C4B] shrink-0"
                          style={{ backgroundColor: `${subj.accentTint}45` }}
                        >
                          <SubjectIcon iconKey={subj.iconKey} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-base font-bold text-[#2C3C4B] truncate">
                            {subj.name}
                          </h4>
                          <p className="text-xs text-[#2C3C4B]/65 tabular-nums">
                            {subj.units.length} وحدات · {lessons.length} دروس
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-extrabold text-[#2C3C4B] tabular-nums">
                        {pct}%
                      </span>
                    </div>

                    <div className="w-full h-2 rounded-full bg-[#F7EBD5] overflow-hidden">
                      <div
                        className="h-full bg-[#2C3C4B] transition-all duration-300"
                        style={{ width: `${Math.max(6, pct)}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Weekly Study Chart */}
          <section className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#2C3C4B]">ساعات التعلم خلال الأسبوع</h3>
                <p className="text-xs text-[#2C3C4B]/65">توزيع وقت المذاكرة اليومي</p>
              </div>
              <span className="text-xs font-bold text-[#2C3C4B] tabular-nums">
                الإجمالي: {context.weeklyStudyHours.reduce((a, b) => a + b, 0).toFixed(1)} ساعة
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2 items-end h-32 pt-4">
              {context.weeklyStudyHours.map((val, idx) => {
                const barHeight = Math.max(12, Math.round((val / maxDailyHours) * 100));
                return (
                  <div
                    key={daysLabels[idx]}
                    className="flex flex-col items-center gap-1.5 h-full justify-end"
                  >
                    <span className="text-[11px] font-semibold text-[#2C3C4B]/70 tabular-nums">
                      {val}س
                    </span>
                    <div className="w-full max-w-[36px] flex-1 flex items-end">
                      <div
                        className="w-full rounded-t-lg bg-[#A2BAD6] hover:bg-[#2C3C4B] transition-colors"
                        style={{ height: `${barHeight}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-[#2C3C4B]/70">{daysLabels[idx]}</span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Left/Side 4 cols: Daily Schedule Summary, Exams/Homework, Notifications & Garden */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Today's Daily Schedule */}
          <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#2C3C4B]">جدول اليوم الدراسي</h3>
              <button
                type="button"
                onClick={() => onNavigate('daily-schedule')}
                className="text-xs font-semibold text-[#2C3C4B]/70 hover:text-[#2C3C4B] underline"
              >
                فتح الجدول
              </button>
            </div>
            <div className="space-y-2.5">
              {context.studyPlan.slice(0, 3).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onOpenLesson(t.subjectId, t.lessonId)}
                  className="w-full rounded-xl bg-[#FCFBF8] hover:bg-[#F7EBD5]/55 border border-[#2C3C4B]/10 p-3 text-right transition-colors"
                >
                  <div className="flex items-center justify-between text-xs text-[#2C3C4B]/65">
                    <span className="font-bold text-[#2C3C4B]">{t.subjectName}</span>
                    <span className="tabular-nums">{t.scheduledSlot}</span>
                  </div>
                  <p className="text-sm font-semibold text-[#2C3C4B] mt-1 truncate">
                    {t.lessonTitle}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Upcoming Exams & Homework */}
          <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-[#2C3C4B]" />
              <h3 className="text-base font-bold text-[#2C3C4B]">الاختبارات والواجبات</h3>
            </div>
            <div className="space-y-2">
              {context.upcomingExams.map((exam) => (
                <div
                  key={exam.id}
                  className="rounded-xl bg-[#F7EBD5]/60 border border-[#2C3C4B]/10 p-3 text-xs"
                >
                  <p className="font-bold text-[#2C3C4B]">
                    اختبار {exam.subjectName} · {exam.dateLabel}
                  </p>
                  <p className="text-[#2C3C4B]/75 mt-0.5">{exam.title}</p>
                </div>
              ))}

              {context.homework.map((hw) => (
                <button
                  key={hw.id}
                  type="button"
                  onClick={() => onToggleHomework(hw.id)}
                  className="w-full rounded-xl bg-[#FCFBF8] hover:bg-[#F7EBD5]/40 border border-[#2C3C4B]/10 p-3 text-right flex items-center justify-between gap-2 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#2C3C4B]/65">
                      واجب {hw.subjectName} · {hw.dueLabel}
                    </p>
                    <p
                      className={`text-xs font-bold mt-0.5 truncate ${
                        hw.completed ? 'line-through text-[#2C3C4B]/50' : 'text-[#2C3C4B]'
                      }`}
                    >
                      {hw.title}
                    </p>
                  </div>
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      hw.completed ? 'text-emerald-700' : 'text-[#2C3C4B]/25'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Notifications Quick Card */}
          <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#2C3C4B]" />
                <h3 className="text-base font-bold text-[#2C3C4B]">الإشعارات</h3>
              </div>
              <span className="text-xs font-bold text-[#2C3C4B]/70 tabular-nums">
                {unreadNotifications} غير مقروءة
              </span>
            </div>
            <p className="text-xs text-[#2C3C4B]/75">
              تذكيرات مجدولة تلقائياً من خطتك اليومية ومواعيد اختباراتك.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              className="w-full py-2 rounded-xl bg-[#F7EBD5]/75 hover:bg-[#F7EBD5] text-[#2C3C4B] text-xs font-bold transition-colors"
            >
              عرض مركز الإشعارات
            </button>
          </div>
        </aside>
      </div>

      {/* Lower Section: Parent Dashboard Access + Independent Platform News & Updates */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {/* Parent Dashboard Access */}
        <div className="rounded-2xl bg-[#2C3C4B] text-white p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#A2BAD6]">
              <UserCheck className="w-4 h-4" />
              <span>للقراءة فقط داخل حساب الطالب</span>
            </div>
            <h3 className="text-lg font-extrabold">لوحة متابعة ولي الأمر</h3>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              تتبع التقدم الأكاديمي، الدروس المكتملة والمتبقية، أوقات المذاكرة، والمواضيع التي تحتاج
              إلى دعم وتحسين.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('parent')}
            className="self-start px-5 py-2.5 rounded-xl bg-[#F7EBD5] hover:bg-[#EDE0C3] text-[#2C3C4B] text-xs sm:text-sm font-extrabold transition-colors"
          >
            فتح لوحة ولي الأمر
          </button>
        </div>

        {/* Independent Platform News & Updates Section */}
        <div className="rounded-2xl bg-white border border-[#2C3C4B]/12 p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#2C3C4B]/65">
              <Newspaper className="w-4 h-4" />
              <span>قسم مستقل · إعلانات SPARK</span>
            </div>
            <h3 className="text-lg font-extrabold text-[#2C3C4B]">جديد المنصة والأخبار</h3>
            <p className="text-xs sm:text-sm text-[#2C3C4B]/75 leading-relaxed">
              مساحة مخصصة لنشر التحديثات التعليمية وإعلانات المنصة للطلبة وأولياء الأمور فور
              توفرها. لا توجد إعلانات جديدة حالياً.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('news')}
            className="self-start px-5 py-2.5 rounded-xl bg-[#A2BAD6]/40 hover:bg-[#A2BAD6]/65 text-[#2C3C4B] text-xs sm:text-sm font-extrabold transition-colors"
          >
            الانتقال إلى جديد المنصة
          </button>
        </div>
      </section>
    </div>
  );
}
