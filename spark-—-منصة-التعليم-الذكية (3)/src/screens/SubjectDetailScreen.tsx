import { useEffect, useState } from 'react';
import type {
  AssessmentResultRecord,
  CurriculumSubject,
  StudentMemoryContext,
} from '@/src/types/spark';
import { getArabicGradeLabel } from '@/src/services/curriculum/curriculumService';
import { SubjectIcon } from '@/src/components/common/SubjectIcon';
import { LessonTutorTab } from '@/src/components/subject/LessonTutorTab';
import { SchoolBookTab } from '@/src/components/subject/SchoolBookTab';
import { ActivitiesTab } from '@/src/components/subject/ActivitiesTab';
import { LessonAssessmentTab } from '@/src/components/subject/LessonAssessmentTab';
import { LearningPathTab } from '@/src/components/subject/LearningPathTab';
import { ScienceLabTab } from '@/src/components/subject/ScienceLabTab';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  ClipboardCheck,
  FlaskConical,
  Gamepad2,
  Map,
} from 'lucide-react';

export type SubjectTab =
  | 'tutor'
  | 'textbook'
  | 'activities'
  | 'assessments'
  | 'progress'
  | 'lab';

interface SubjectDetailScreenProps {
  subject: CurriculumSubject;
  context: StudentMemoryContext;
  initialLessonId?: string;
  initialTab?: SubjectTab;
  onBackToSubjects: () => void;
  onSelectLesson: (subjectId: string, lessonId: string) => void;
  onEarnPoints: (pts: number) => void;
  onRecordLessonAssessment: (record: AssessmentResultRecord) => void;
  onAdvanceToNextLesson: (currentSubjectId: string, currentLessonId: string) => void;
}

export function SubjectDetailScreen({
  subject,
  context,
  initialLessonId,
  initialTab = 'tutor',
  onBackToSubjects,
  onSelectLesson,
  onEarnPoints,
  onRecordLessonAssessment,
  onAdvanceToNextLesson,
}: SubjectDetailScreenProps) {
  const allLessons = subject.units.flatMap((u) => u.lessons);

  // Automatically pick active lesson from daily plan / current pointer / first incomplete — never force Unit 1 Lesson 1 unless appropriate
  const resolveDefaultLessonId = (): string => {
    if (initialLessonId && allLessons.some((l) => l.id === initialLessonId)) {
      return initialLessonId;
    }
    const planTask = context.studyPlan.find(
      (t) => t.subjectId === subject.id && t.status !== 'completed'
    );
    if (planTask && allLessons.some((l) => l.id === planTask.lessonId)) {
      return planTask.lessonId;
    }
    const savedId = context.currentLessonBySubject[subject.id];
    if (savedId && allLessons.some((l) => l.id === savedId)) {
      return savedId;
    }
    const firstIncomplete = allLessons.find((l) => !context.completedLessonIds.includes(l.id));
    return firstIncomplete?.id ?? allLessons[0]?.id ?? '';
  };

  const [activeTab, setActiveTab] = useState<SubjectTab>(initialTab);
  const [activeLessonId, setActiveLessonId] = useState<string>(resolveDefaultLessonId);

  useEffect(() => {
    setActiveLessonId(resolveDefaultLessonId());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject.id, initialLessonId]);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const activeLesson =
    allLessons.find((l) => l.id === activeLessonId) ?? allLessons[0];
  const activeUnit =
    subject.units.find((u) => u.lessons.some((l) => l.id === activeLesson?.id)) ??
    subject.units[0];

  const completedCount = allLessons.filter((l) =>
    context.completedLessonIds.includes(l.id)
  ).length;
  const progressPercent =
    allLessons.length > 0 ? Math.round((completedCount / allLessons.length) * 100) : 0;

  const handleLessonSwitch = (lessonId: string) => {
    setActiveLessonId(lessonId);
    onSelectLesson(subject.id, lessonId);
  };

  const tabs: Array<{ id: SubjectTab; label: string; icon: typeof BookOpen }> = [
    { id: 'tutor', label: 'شرح الدروس التفاعلي', icon: BookOpen },
    { id: 'textbook', label: 'الكتاب الدراسي', icon: BookMarked },
    { id: 'activities', label: 'الأنشطة والألعاب', icon: Gamepad2 },
    { id: 'assessments', label: 'الاختبارات والتقييم', icon: ClipboardCheck },
    { id: 'progress', label: 'التقدم الدراسي', icon: Map },
  ];

  if (subject.labTitle) {
    tabs.push({ id: 'lab', label: subject.labTitle, icon: FlaskConical });
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb + Subject Banner */}
      <div className="space-y-4">
        <button
          type="button"
          onClick={onBackToSubjects}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#2C3C4B]/75 hover:text-[#2C3C4B]"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة إلى المواد الدراسية</span>
        </button>

        <section className="rounded-3xl bg-[#F7EBD5]/75 border border-[#2C3C4B]/10 p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-[#2C3C4B] border border-[#2C3C4B]/10 shrink-0"
              style={{ backgroundColor: `${subject.accentTint}60` }}
            >
              <SubjectIcon iconKey={subject.iconKey} className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#2C3C4B]/65">
                {getArabicGradeLabel(context.profile.grade)} · {subject.units.length} وحدات
              </p>
              <h2 className="text-2xl font-extrabold text-[#2C3C4B]">{subject.name}</h2>
              <p className="text-sm text-[#2C3C4B]/75 mt-0.5">{subject.shortDesc}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#2C3C4B]/10 px-5 py-3.5 min-w-[190px] space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>تقدمك في المادة</span>
              <span className="tabular-nums">{progressPercent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#F7EBD5] overflow-hidden">
              <div
                className="h-full bg-[#2C3C4B] transition-all duration-300"
                style={{ width: `${Math.max(6, progressPercent)}%` }}
              />
            </div>
            <p className="text-[11px] text-[#2C3C4B]/65 tabular-nums">
              أنجزت {completedCount} من {allLessons.length} دروس
            </p>
          </div>
        </section>
      </div>

      {/* Subject Internal Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F7EBD5]/60 rounded-2xl border border-[#2C3C4B]/10">
        {tabs.map((tab) => {
          const IconComp = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#2C3C4B] text-white shadow-xs'
                  : 'text-[#2C3C4B]/75 hover:text-[#2C3C4B] hover:bg-white/60'
              }`}
            >
              <IconComp className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab Content */}
      {activeTab === 'tutor' && activeLesson && activeUnit && (
        <LessonTutorTab
          key={activeLesson.id}
          subject={subject}
          unit={activeUnit}
          lesson={activeLesson}
          context={context}
          onSelectLesson={handleLessonSwitch}
          onStartLessonAssessment={() => setActiveTab('assessments')}
        />
      )}

      {activeTab === 'textbook' && <SchoolBookTab subject={subject} />}

      {activeTab === 'activities' && (
        <ActivitiesTab subject={subject} onEarnPoints={onEarnPoints} />
      )}

      {activeTab === 'assessments' && activeLesson && (
        <LessonAssessmentTab
          key={`quiz-${activeLesson.id}`}
          subject={subject}
          lesson={activeLesson}
          context={context}
          onRecordLessonAssessment={onRecordLessonAssessment}
          onAdvanceToNextLesson={() => {
            onAdvanceToNextLesson(subject.id, activeLesson.id);
            setActiveTab('tutor');
          }}
        />
      )}

      {activeTab === 'progress' && (
        <LearningPathTab
          subject={subject}
          context={context}
          onOpenLesson={(lessonId) => {
            handleLessonSwitch(lessonId);
            setActiveTab('tutor');
          }}
        />
      )}

      {activeTab === 'lab' && subject.labTitle && <ScienceLabTab subject={subject} />}
    </div>
  );
}
