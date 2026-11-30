import type { CurriculumSubject, StudentMemoryContext } from '@/src/types/spark';
import { getArabicGradeLabel, getArabicLevelLabel } from '@/src/services/curriculum/curriculumService';
import { SubjectIcon } from '@/src/components/common/SubjectIcon';
import { ArrowLeft, BookOpen, FlaskConical, Map } from 'lucide-react';

interface SubjectsScreenProps {
  context: StudentMemoryContext;
  subjects: CurriculumSubject[];
  onOpenSubject: (subjectId: string, tab?: 'tutor' | 'progress') => void;
}

export function SubjectsScreen({
  context,
  subjects,
  onOpenSubject,
}: SubjectsScreenProps) {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-[#F7EBD5]/65 border border-[#2C3C4B]/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#2C3C4B]/65">
            {getArabicLevelLabel(context.profile.level)} · {getArabicGradeLabel(context.profile.grade)}
          </p>
          <h2 className="text-2xl font-extrabold text-[#2C3C4B] mt-1">
            المواد الدراسية وفق المنهج اليمني
          </h2>
          <p className="text-sm text-[#2C3C4B]/75 mt-1">
            اختر المادة للانتقال إلى شرح الدروس التفاعلي، الكتاب الدراسي، الأنشطة، التقييم، ومسار التقدم.
          </p>
        </div>
        <div className="text-xs font-semibold text-[#2C3C4B]/70 bg-white px-4 py-2.5 rounded-xl border border-[#2C3C4B]/10 tabular-nums shrink-0">
          {subjects.length} مواد متاحة لهذا الصف
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {subjects.map((subject) => {
          const allLessons = subject.units.flatMap((u) => u.lessons);
          const completed = allLessons.filter((l) =>
            context.completedLessonIds.includes(l.id)
          ).length;
          const progress =
            allLessons.length > 0 ? Math.round((completed / allLessons.length) * 100) : 0;
          const isPriority = context.difficultSubjectIds.includes(subject.id);

          return (
            <div
              key={subject.id}
              className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-[#2C3C4B]"
                    style={{ backgroundColor: `${subject.accentTint}45` }}
                  >
                    <SubjectIcon iconKey={subject.iconKey} className="w-6 h-6" />
                  </div>
                  <div className="text-left">
                    <span className="text-xs font-bold text-[#2C3C4B] tabular-nums">
                      {progress}% مكتمل
                    </span>
                    {isPriority && (
                      <p className="text-[11px] font-semibold text-[#2C3C4B]/70 mt-0.5">
                        ضمن أولويات اليوم
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#2C3C4B]">{subject.name}</h3>
                  <p className="text-sm text-[#2C3C4B]/75 mt-1 leading-relaxed">
                    {subject.shortDesc}
                  </p>
                </div>

                <div className="text-xs text-[#2C3C4B]/65 flex flex-wrap items-center gap-2 tabular-nums">
                  <span>{subject.units.length} وحدات</span>
                  <span aria-hidden="true">·</span>
                  <span>{allLessons.length} دروس</span>
                  {subject.labTitle && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#2C3C4B]">
                        <FlaskConical className="w-3.5 h-3.5" />
                        <span>{subject.labTitle}</span>
                      </span>
                    </>
                  )}
                </div>

                <div className="w-full h-2 rounded-full bg-[#F7EBD5] overflow-hidden">
                  <div
                    className="h-full bg-[#2C3C4B] transition-all duration-300"
                    style={{ width: `${Math.max(5, progress)}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenSubject(subject.id, 'tutor')}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#2C3C4B] hover:bg-[#22303D] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>فتح المادة</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSubject(subject.id, 'progress')}
                  title="مسار التقدم الدراسي"
                  aria-label={`مسار التقدم في ${subject.name}`}
                  className="p-2.5 rounded-xl bg-[#F7EBD5] hover:bg-[#EDE0C3] text-[#2C3C4B] transition-colors shrink-0"
                >
                  <Map className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
