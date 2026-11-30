import type { CurriculumSubject, StudentMemoryContext } from '@/src/types/spark';
import { Check, Flag, Lock, Play, Sprout } from 'lucide-react';

interface LearningPathTabProps {
  subject: CurriculumSubject;
  context: StudentMemoryContext;
  onOpenLesson: (lessonId: string) => void;
}

export function LearningPathTab({
  subject,
  context,
  onOpenLesson,
}: LearningPathTabProps) {
  // Flatten ALL lessons across ALL units into ONE continuous winding path
  const allLessons = subject.units.flatMap((unit) =>
    unit.lessons.map((lesson) => ({
      ...lesson,
      unitTitle: unit.title,
    }))
  );

  const completedSet = new Set(context.completedLessonIds);
  const completedCount = allLessons.filter((l) => completedSet.has(l.id)).length;
  const remainingCount = Math.max(0, allLessons.length - completedCount);
  const completedUnitsCount = subject.units.filter((u) =>
    u.lessons.every((l) => completedSet.has(l.id))
  ).length;

  // Determine the single current active node
  const firstIncompleteIdx = allLessons.findIndex((l) => !completedSet.has(l.id));
  const currentIdx =
    firstIncompleteIdx !== -1 ? firstIncompleteIdx : Math.max(0, allLessons.length - 1);

  const subjectResults = context.assessmentResults.filter((r) => r.subjectId === subject.id);

  // Winding S-curve horizontal offsets (percentage offsets around center)
  const offsets = [0, 56, 82, 46, -24, -76, -54, 18];

  return (
    <div className="space-y-6">
      {/* Summary Header Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-4">
          <p className="text-xs text-[#2C3C4B]/65">الدروس المكتملة</p>
          <p className="text-2xl font-extrabold text-[#2C3C4B] tabular-nums mt-1">
            {completedCount}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-4">
          <p className="text-xs text-[#2C3C4B]/65">الدروس المتبقية</p>
          <p className="text-2xl font-extrabold text-[#2C3C4B] tabular-nums mt-1">
            {remainingCount}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-4">
          <p className="text-xs text-[#2C3C4B]/65">الوحدات المنجزة</p>
          <p className="text-2xl font-extrabold text-[#2C3C4B] tabular-nums mt-1">
            {completedUnitsCount} / {subject.units.length}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-4">
          <p className="text-xs text-[#2C3C4B]/65">تقييمات المادة</p>
          <p className="text-2xl font-extrabold text-[#2C3C4B] tabular-nums mt-1">
            {subjectResults.length}
          </p>
        </div>
      </div>

      {/* Continuous Winding Visual Learning Path (Inspired by reference screenshot using SPARK palette) */}
      <section className="rounded-3xl bg-[#2C3C4B] text-white p-6 sm:p-10 relative overflow-hidden">
        <div className="max-w-lg mx-auto">
          <div className="rounded-2xl bg-white/10 border border-white/15 px-5 py-3.5 mb-8 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#A2BAD6]">
                مسار التعلم المستمر · {subject.name}
              </p>
              <p className="text-sm sm:text-base font-extrabold text-[#F7EBD5] mt-0.5 tabular-nums">
                {completedCount} من {allLessons.length} دروس · {subject.units.length} وحدات متصلة
              </p>
            </div>
            <Flag className="w-5 h-5 text-[#F7EBD5] shrink-0" />
          </div>

          <div className="relative flex flex-col items-center space-y-10 py-4">
            {allLessons.map((lesson, idx) => {
              const isCompleted = completedSet.has(lesson.id);
              const isCurrent = idx === currentIdx && !isCompleted;
              const isLocked = !isCompleted && !isCurrent;
              const xOffset = offsets[idx % offsets.length];
              const nextOffset =
                idx < allLessons.length - 1 ? offsets[(idx + 1) % offsets.length] : xOffset;

              const matchingResult = subjectResults.find((r) => r.lessonId === lesson.id);
              const earnedFruit =
                matchingResult && matchingResult.rewardTier !== 'none'
                  ? matchingResult.rewardLabel
                  : null;

              return (
                <div
                  key={lesson.id}
                  className="relative w-full flex flex-col items-center"
                >
                  {/* Curved SVG Connector to Next Node */}
                  {idx < allLessons.length - 1 && (
                    <svg
                      viewBox="0 0 240 80"
                      className="absolute top-12 w-60 h-20 pointer-events-none"
                      aria-hidden="true"
                    >
                      <path
                        d={`M ${120 - xOffset} 4 C ${120 - xOffset} 42, ${120 - nextOffset} 38, ${
                          120 - nextOffset
                        } 76`}
                        fill="none"
                        stroke={isCompleted ? '#F7EBD5' : '#A2BAD6'}
                        strokeOpacity={isCompleted ? 0.9 : 0.38}
                        strokeWidth="4"
                        strokeDasharray={isCompleted ? 'none' : '7 7'}
                        strokeLinecap="round"
                      />
                    </svg>
                  )}

                  {/* Node & Adjacent Label */}
                  <div
                    style={{ transform: `translateX(${-xOffset}px)` }}
                    className="relative z-10 flex items-center gap-4"
                  >
                    {/* Callout Badge above Current Node ("تابع") */}
                    {isCurrent && (
                      <div className="absolute -top-9 right-1/2 translate-x-1/2 px-3.5 py-1 rounded-xl bg-[#F7EBD5] text-[#2C3C4B] text-xs font-extrabold shadow-sm whitespace-nowrap">
                        تابع
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => onOpenLesson(lesson.id)}
                      className={`w-16 h-16 rounded-full flex items-center justify-center transition-transform border-4 ${
                        isCompleted
                          ? 'bg-[#F7EBD5] text-[#2C3C4B] border-[#A2BAD6] hover:scale-105'
                          : isCurrent
                          ? 'bg-[#A2BAD6] text-[#2C3C4B] border-[#F7EBD5] shadow-[0_0_0_8px_rgba(162,186,214,0.22)] hover:scale-105'
                          : 'bg-white/10 text-white/45 border-white/20 border-dashed cursor-not-allowed'
                      }`}
                      aria-label={lesson.title}
                    >
                      {isCompleted ? (
                        <Check className="w-7 h-7 stroke-[2.8]" />
                      ) : isCurrent ? (
                        <Play className="w-6 h-6 fill-current" />
                      ) : (
                        <Lock className="w-5 h-5" />
                      )}
                    </button>

                    <div className="text-right max-w-[175px]">
                      <p className="text-[11px] text-[#A2BAD6] font-semibold truncate">
                        {lesson.unitTitle}
                      </p>
                      <p
                        className={`text-xs sm:text-sm font-bold leading-snug ${
                          isLocked ? 'text-white/55' : 'text-white'
                        }`}
                      >
                        {lesson.title}
                      </p>
                      {earnedFruit && (
                        <p className="inline-flex items-center gap-1 text-[11px] text-[#F7EBD5] mt-0.5">
                          <Sprout className="w-3.5 h-3.5" />
                          <span>{earnedFruit}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Finish Flag */}
            <div className="pt-2 flex flex-col items-center gap-1.5 text-[#F7EBD5]/80">
              <div className="w-12 h-12 rounded-full border-2 border-dashed border-[#A2BAD6]/45 flex items-center justify-center">
                <Flag className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold">إتمام جميع دروس {subject.name}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
