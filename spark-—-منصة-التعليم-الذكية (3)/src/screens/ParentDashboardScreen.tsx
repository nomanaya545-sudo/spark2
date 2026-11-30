import type { CurriculumSubject, StudentMemoryContext } from '@/src/types/spark';
import { getArabicGradeLabel } from '@/src/services/curriculum/curriculumService';
import {
  AlertCircle,
  Award,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileWarning,
  TrendingUp,
} from 'lucide-react';

interface ParentDashboardScreenProps {
  context: StudentMemoryContext;
  subjects: CurriculumSubject[];
}

export function ParentDashboardScreen({
  context,
  subjects,
}: ParentDashboardScreenProps) {
  const allLessons = subjects.flatMap((s) => s.units.flatMap((u) => u.lessons));
  const completedLessonsCount = allLessons.filter((l) =>
    context.completedLessonIds.includes(l.id)
  ).length;
  const incompleteLessonsCount = Math.max(0, allLessons.length - completedLessonsCount);

  const avgQuizScore =
    context.assessmentResults.length > 0
      ? Math.round(
          context.assessmentResults.reduce((s, r) => s + r.percentage, 0) /
            context.assessmentResults.length
        )
      : 0;

  const totalWeeklyHours = context.weeklyStudyHours.reduce((a, b) => a + b, 0);
  const completedTodayTasks = context.studyPlan.filter((t) => t.status === 'completed').length;
  const scheduleAdherencePct =
    context.studyPlan.length > 0
      ? Math.round((completedTodayTasks / context.studyPlan.length) * 100)
      : 0;

  const days = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

  const improvementRecommendations: string[] = [
    context.notUnderstoodLessons.length > 0
      ? `إعادة مراجعة الدروس غير المفهومة جيداً (${context.notUnderstoodLessons[0]}) باستخدام الشرح المبسط والأمثلة.`
      : 'مراجعة نقاط الضعف المرصودة قبل موعد الاختبارات القادمة.',
    context.repeatedMistakes.length > 0
      ? `التركيز على معالجة الأخطاء المتكررة: ${context.repeatedMistakes[0]}.`
      : 'حل أنشطة تدريبية إضافية لتقليل الأخطاء الحسابية أو المفاهيمية المتكررة.',
    context.upcomingExams[0]
      ? `تهيئة وقت هادئ للاستعداد المبكر لاختبار ${context.upcomingExams[0].subjectName}.`
      : 'الحفاظ على الالتزام بالجدول اليومي وعدم تأجيل المهام ذات الأولوية القصوى.',
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner — Read-Only inside student account */}
      <section className="rounded-3xl bg-[#2C3C4B] text-white p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#A2BAD6]">
            لوحة متابعة ولي الأمر (للقراءة فقط داخل حساب الطالب)
            {context.profile.hasGuardian && context.profile.guardianEmail
              ? ` · مرتبط بالمتابع: ${context.profile.guardianEmail}`
              : ''}
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold">
            متابعة الأداء والمواطن التي تحتاج دعماً: {context.profile.name}
          </h2>
          <p className="text-sm text-white/80">
            {getArabicGradeLabel(context.profile.grade)}
            {context.profile.schoolName ? ` · ${context.profile.schoolName}` : ''}
          </p>
        </div>

        <div className="rounded-2xl bg-white/10 border border-white/15 px-5 py-3.5 text-center shrink-0">
          <p className="text-xs text-[#F7EBD5]">الالتزام بالجدول اليومي</p>
          <p className="text-2xl font-extrabold tabular-nums mt-0.5">
            {scheduleAdherencePct}%
          </p>
        </div>
      </section>

      {/* Top Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#2C3C4B]/65">
            <span>الدرجات ومعدل التقييم</span>
            <Award className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-[#2C3C4B] tabular-nums">
            {context.assessmentResults.length > 0 ? `${avgQuizScore}%` : '—'}
          </p>
          <p className="text-xs text-[#2C3C4B]/65 tabular-nums">
            من {context.assessmentResults.length} تقييمات مسجلة
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#2C3C4B]/65">
            <span>الدروس المكتملة والمتبقية</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-[#2C3C4B] tabular-nums">
            {completedLessonsCount} / {allLessons.length}
          </p>
          <p className="text-xs text-[#2C3C4B]/65 tabular-nums">
            غير مكتمل: {incompleteLessonsCount} دروس
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#2C3C4B]/65">
            <span>ساعات المذاكرة</span>
            <Clock className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-[#2C3C4B] tabular-nums">
            {totalWeeklyHours.toFixed(1)} س
          </p>
          <p className="text-xs text-[#2C3C4B]/65 tabular-nums">
            الهدف اليومي {context.profile.dailyStudyMinutes} دقيقة
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#2C3C4B]/65">
            <span>الالتزام بجدول اليوم</span>
            <CalendarClock className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-[#2C3C4B] tabular-nums">
            {completedTodayTasks} / {context.studyPlan.length}
          </p>
          <p className="text-xs text-[#2C3C4B]/65 tabular-nums">
            أيام الانتظام: {context.streakDays}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Performance by Subject + Study Time */}
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-6 space-y-4">
            <h3 className="text-lg font-bold text-[#2C3C4B]">الأداء الأكاديمي حسب المادة</h3>
            <div className="space-y-4">
              {subjects.map((subj) => {
                const subjLessons = subj.units.flatMap((u) => u.lessons);
                const done = subjLessons.filter((l) =>
                  context.completedLessonIds.includes(l.id)
                ).length;
                const pct =
                  subjLessons.length > 0 ? Math.round((done / subjLessons.length) * 100) : 0;

                const quizAvg = context.assessmentResults.filter((r) => r.subjectId === subj.id);
                const scoreText =
                  quizAvg.length > 0
                    ? `معدل التقييم ${Math.round(
                        quizAvg.reduce((a, b) => a + b.percentage, 0) / quizAvg.length
                      )}%`
                    : 'لا توجد تقييمات بعد';

                return (
                  <div key={subj.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-bold text-[#2C3C4B]">{subj.name}</span>
                      <span className="text-[#2C3C4B]/70 tabular-nums">
                        مكتمل {done} · متبقٍ {subjLessons.length - done} · {scoreText}
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-[#F7EBD5] overflow-hidden">
                      <div
                        className="h-full bg-[#2C3C4B]"
                        style={{ width: `${Math.max(5, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#2C3C4B]" />
              <h3 className="text-lg font-bold text-[#2C3C4B]">سجل ساعات المذاكرة خلال الأسبوع</h3>
            </div>
            <div className="grid grid-cols-7 gap-2 items-end h-32 pt-3">
              {context.weeklyStudyHours.map((hrs, idx) => (
                <div key={days[idx]} className="flex flex-col items-center justify-end gap-1.5 h-full">
                  <span className="text-[11px] font-bold tabular-nums text-[#2C3C4B]/70">
                    {hrs}س
                  </span>
                  <div className="w-full max-w-[34px] flex-1 flex items-end">
                    <div
                      className="w-full rounded-t-lg bg-[#A2BAD6]"
                      style={{ height: `${Math.max(15, Math.round((hrs / 1.5) * 100))}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-[#2C3C4B]/70">{days[idx]}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Weaknesses, Not Understood Lessons, Repeated Mistakes & Improvement Areas (NO strengths section) */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl bg-white border border-[#2C3C4B]/15 p-5 space-y-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-[#2C3C4B]" />
              <h3 className="text-base font-extrabold text-[#2C3C4B]">
                نقاط الضعف والدروس التي تحتاج تحسيناً
              </h3>
            </div>

            <div className="rounded-xl bg-[#F7EBD5]/55 border border-[#2C3C4B]/10 p-3.5 space-y-1.5">
              <p className="text-xs font-extrabold text-[#2C3C4B]">مواطن الضعف المرصودة</p>
              {context.weaknesses.length > 0 ? (
                <ul className="text-xs text-[#2C3C4B]/85 space-y-1 list-disc pr-4">
                  {context.weaknesses.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#2C3C4B]/70">لا توجد نقاط ضعف حرجة مرصودة حالياً.</p>
              )}
            </div>

            <div className="rounded-xl bg-[#FCFBF8] border border-[#2C3C4B]/10 p-3.5 space-y-1.5">
              <p className="text-xs font-extrabold text-[#2C3C4B]">دروس لم تُفهم بعد بالقدر الكافي</p>
              {context.notUnderstoodLessons.length > 0 ? (
                <ul className="text-xs text-[#2C3C4B]/85 space-y-1 list-disc pr-4">
                  {context.notUnderstoodLessons.map((lessonNote) => (
                    <li key={lessonNote}>{lessonNote}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#2C3C4B]/70">لم تُسجل دروس غير مفهومة بعد.</p>
              )}
            </div>

            <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-950">
                <FileWarning className="w-4 h-4" />
                <span>الأخطاء المتكررة</span>
              </div>
              {context.repeatedMistakes.length > 0 ? (
                <ul className="text-xs text-amber-950/90 space-y-1 list-disc pr-4">
                  {context.repeatedMistakes.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-amber-950/75">لم يتم رصد أخطاء متكررة في التقييمات الأخيرة.</p>
              )}
            </div>

            <div className="rounded-xl bg-[#A2BAD6]/25 border border-[#2C3C4B]/10 p-3.5 space-y-1.5">
              <p className="text-xs font-extrabold text-[#2C3C4B]">مجالات التحسين المقترحة</p>
              <ul className="text-xs text-[#2C3C4B]/85 space-y-1 list-disc pr-4 leading-relaxed">
                {improvementRecommendations.map((rec) => (
                  <li key={rec}>{rec}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-5 space-y-3">
            <h3 className="text-base font-bold text-[#2C3C4B]">الاختبارات والواجبات القادمة</h3>
            {context.upcomingExams.map((e) => (
              <div
                key={e.id}
                className="rounded-xl bg-[#FCFBF8] border border-[#2C3C4B]/10 p-3 text-xs"
              >
                <p className="font-bold text-[#2C3C4B]">
                  اختبار {e.subjectName} · {e.dateLabel}
                </p>
                <p className="text-[#2C3C4B]/70 mt-0.5">{e.title}</p>
              </div>
            ))}
            {context.homework.map((hw) => (
              <div
                key={hw.id}
                className="rounded-xl bg-[#FCFBF8] border border-[#2C3C4B]/10 p-3 text-xs flex items-center justify-between"
              >
                <span>
                  واجب {hw.subjectName}: {hw.title}
                </span>
                <span className="font-bold">{hw.completed ? 'منجز' : hw.dueLabel}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
