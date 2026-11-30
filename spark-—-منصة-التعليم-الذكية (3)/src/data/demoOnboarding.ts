import type { CurriculumSubject, LearningPlanTask, StudentMemoryContext } from '@/src/types/spark';

export interface DailyPlanningPromptStep {
  id: string;
  key:
    | 'previousStudy'
    | 'finishedAndUnfinished'
    | 'difficulties'
    | 'examsAndHomework'
    | 'availableTime';
  tutorPrompt: string;
  quickOptions: string[];
  inputPlaceholder: string;
}

export function buildDailyPlanningSteps(context: StudentMemoryContext): DailyPlanningPromptStep[] {
  const firstName = context.profile.name.split(' ')[0] || 'صديقي';
  const prevExam = context.upcomingExams[0];

  return [
    {
      id: 'daily-1',
      key: 'previousStudy',
      tutorPrompt: `صباح الخير يا ${firstName}! لنرتب جدولك لهذا اليوم معاً. ماذا درست أمس أو في آخر جلسة مذاكرة لك؟`,
      quickOptions: [
        'راجعت بداية الرياضيات واللغة العربية',
        'لم أتمكن من المذاكرة أمس',
        'أنجزت جزءاً من واجب العلوم',
      ],
      inputPlaceholder: 'أخبرني عما درسته مؤخراً...',
    },
    {
      id: 'daily-2',
      key: 'finishedAndUnfinished',
      tutorPrompt:
        'ممتاز! ما الدروس التي أنهيتها وتشعر أنك فهمتها جيداً، وما الدروس التي ما زالت متبقية عليك؟',
      quickOptions: [
        'أنهيت النحو وما زال درس المعادلات غير مكتمل',
        'توقفت عند درس الخلية النباتية',
        'لدي درسان غير مكتملين في الرياضيات والعلوم',
      ],
      inputPlaceholder: 'اذكر الدروس المكتملة والمتبقية...',
    },
    {
      id: 'daily-3',
      key: 'difficulties',
      tutorPrompt:
        'هل هناك درس أو مادة تجد فيها صعوبة اليوم وتريد أن نمنحها وقتاً واهتماماً أكبر؟',
      quickOptions: [
        'المعادلات الخطية في الرياضيات',
        'البناء الضوئي في العلوم',
        'لا توجد صعوبة محددة اليوم، أريد المراجعة العامة',
      ],
      inputPlaceholder: 'اكتب الموضوع الذي يحتاج تركيزاً أكثر...',
    },
    {
      id: 'daily-4',
      key: 'examsAndHomework',
      tutorPrompt: prevExam
        ? `أذكر أن لديك «${prevExam.title}» في ${prevExam.subjectName} (${prevExam.dateLabel}). هل استجدت لديك اختبارات أو واجبات أخرى لليوم؟`
        : 'هل لديك أي اختبارات قريبة أو واجبات مدرسية مطلوب تسليمها غداً؟',
      quickOptions: [
        'نعم، اختبار رياضيات غداً وواجب منزلي',
        'لدي واجب قراءة وتدريب في اللغة العربية',
        'لا توجد اختبارات عاجلة، أريد متابعة دروسي المعتادة',
      ],
      inputPlaceholder: 'اذكر الاختبارات أو الواجبات القريبة...',
    },
    {
      id: 'daily-5',
      key: 'availableTime',
      tutorPrompt:
        'أخيراً، كم من الوقت تستطيع تخصيصه للمذاكرة اليوم بشكل مريح دون إرهاق؟',
      quickOptions: ['45 دقيقة اليوم', '60 دقيقة اليوم', '90 دقيقة اليوم'],
      inputPlaceholder: 'مثلاً: ساعة ونصف بعد العصر...',
    },
  ];
}

export function generateDailyScheduleFromPlanning(
  answers: Record<string, string>,
  subjects: CurriculumSubject[],
  context: StudentMemoryContext
): {
  tasks: LearningPlanTask[];
  dailyMinutes: number;
  upcomingExams: StudentMemoryContext['upcomingExams'];
  highlights: StudentMemoryContext['tutorHighlights'];
} {
  const timeText = answers.availableTime || `${context.profile.dailyStudyMinutes}`;
  const parsed = parseInt(timeText.replace(/[^\d]/g, ''), 10);
  const dailyMinutes = Number.isFinite(parsed) && parsed >= 20 ? parsed : context.profile.dailyStudyMinutes || 60;

  const examText = answers.examsAndHomework || '';
  const diffText = answers.difficulties || '';

  const mathSubj = subjects.find((s) => s.id === 'math') ?? subjects[0];
  const sciSubj =
    subjects.find((s) => s.id === 'science' || s.id === 'physics') ??
    subjects[1] ??
    subjects[0];
  const arabSubj = subjects.find((s) => s.id === 'arabic') ?? subjects[0];

  const tasks: LearningPlanTask[] = [];
  const mathUrgent = examText.includes('رياضيات') || diffText.includes('رياضيات');

  if (mathSubj && mathSubj.units[0]?.lessons[0]) {
    const lesson = mathSubj.units[0].lessons[0];
    tasks.push({
      id: `task-daily-1-${Date.now()}`,
      subjectId: mathSubj.id,
      subjectName: mathSubj.name,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      priority: 'high',
      suggestedMinutes: Math.max(20, Math.round(dailyMinutes * 0.45)),
      scheduledSlot: '04:00 مساءً',
      reason: mathUrgent
        ? 'لديك اختبار قريب في مادة الرياضيات غداً، ولذلك من المهم أن تنجز هذا الدرس اليوم حتى تكون مستعداً للاختبار.'
        : 'مهمة أساسية ومرتبطة بفهم الدروس اللاحقة في الوحدة.',
      status: 'not_started',
      completed: false,
    });
  }

  if (sciSubj && sciSubj.units[0]?.lessons[0]) {
    const lesson = sciSubj.units[0].lessons[0];
    tasks.push({
      id: `task-daily-2-${Date.now()}`,
      subjectId: sciSubj.id,
      subjectName: sciSubj.name,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      priority: diffText.includes('علوم') ? 'high' : 'medium',
      suggestedMinutes: Math.max(15, Math.round(dailyMinutes * 0.3)),
      scheduledSlot: '04:40 مساءً',
      reason: 'درس غير مكتمل ومرتبط بتكليفات الأسبوع الدراسي.',
      status: 'not_started',
      completed: false,
    });
  }

  if (arabSubj && arabSubj.units[0]?.lessons[0]) {
    const lesson = arabSubj.units[0].lessons[0];
    tasks.push({
      id: `task-daily-3-${Date.now()}`,
      subjectId: arabSubj.id,
      subjectName: arabSubj.name,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      priority: 'normal',
      suggestedMinutes: 15,
      scheduledSlot: '05:15 مساءً',
      reason: 'مراجعة سريعة لتثبيت القواعد وحل الواجب اليومي.',
      status: 'not_started',
      completed: false,
    });
  }

  const upcomingExams = [...context.upcomingExams];
  if (examText.includes('رياضيات') && !upcomingExams.some((e) => e.subjectId === 'math')) {
    upcomingExams.unshift({
      id: `exam-math-${Date.now()}`,
      subjectId: 'math',
      subjectName: 'الرياضيات',
      title: 'اختبار المعادلات الخطية',
      daysLeft: 1,
      dateLabel: 'غداً',
      relatedLessonIds: ['math-l1'],
    });
  }

  return {
    tasks,
    dailyMinutes,
    upcomingExams,
    highlights: [
      {
        id: `hl-${Date.now()}`,
        topic: 'خطة اليوم الدراسية',
        summary: `تخصيص ${dailyMinutes} دقيقة مع أولوية لـ ${mathSubj.name}.`,
        recordedAt: 'اليوم',
      },
      ...context.tutorHighlights.slice(0, 2),
    ],
  };
}
