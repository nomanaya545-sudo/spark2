import type {
  GradeNumber,
  PlatformNotificationItem,
  StudentMemoryContext,
  StudentProfile,
} from '@/src/types/spark';
import { getLevelFromGrade } from '@/src/services/curriculum/curriculumService';

const CONTEXT_STORAGE_PREFIX = 'spark_student_context_v2_';

export function getTodayDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function buildScheduleNotifications(
  context: Pick<StudentMemoryContext, 'studyPlan' | 'garden' | 'profile'>
): PlatformNotificationItem[] {
  const firstTask = context.studyPlan.find((t) => t.status !== 'completed') ?? context.studyPlan[0];
  const remainingCount = context.studyPlan.filter((t) => t.status !== 'completed').length;

  return [
    {
      id: 'notif-study-time',
      type: 'study_time',
      title: 'تذكير بوقت الدراسة اليومي',
      body: firstTask
        ? `حان موعد جلسة ${firstTask.subjectName} (${firstTask.lessonTitle}) المجدولة الساعة ${firstTask.scheduledSlot}.`
        : 'موعد جلستك الدراسية اليومية وفق جدولك المعتمد.',
      scheduledFromPlan: firstTask ? firstTask.scheduledSlot : '04:00 مساءً',
      read: false,
    },
    {
      id: 'notif-remaining',
      type: 'remaining_tasks',
      title: 'تذكير بالمهام اليومية المتبقية',
      body:
        remainingCount > 0
          ? `تبقّى لديك ${remainingCount} مهام في جدول اليوم، يمكنك إنجازها بخطوات هادئة.`
          : 'أحسنت! أكملت جميع مهام جدولك لهذا اليوم.',
      scheduledFromPlan: '06:30 مساءً',
      read: false,
    },
    {
      id: 'notif-assessment',
      type: 'lesson_assessment',
      title: 'تذكير باختبار ما بعد الدرس',
      body: 'لا تنسَ الضغط على «ابدأ الاختبارات» فور إنهاء شرح الدرس لاحتساب مكافأة الحديقة.',
      scheduledFromPlan: 'بعد كل درس',
      read: false,
    },
    {
      id: 'notif-achievement',
      type: 'achievement',
      title: 'تهنئة بالإنجاز والمكافآت',
      body: `رصيدك وصل إلى ${context.garden.plants.length} نباتات مزروعة في حديقتك الخاصة.`,
      scheduledFromPlan: 'فوري عند الإنجاز',
      read: true,
    },
    {
      id: 'notif-garden',
      type: 'garden_care',
      title: 'رسالة لطيفة من مرفق الحديقة',
      body:
        context.garden.vitality < 65
          ? 'نباتاتك تفتقد حضورك اليوم، جلسة دراسة قصيرة ستعيد لها النضارة!'
          : 'حديقتك منتعشة! واصل الحفاظ على وتيرة التعلم اليومية.',
      scheduledFromPlan: '08:00 مساءً',
      read: false,
    },
    {
      id: 'notif-absence',
      type: 'absence_reminder',
      title: 'تذكير العودة بعد الانقطاع',
      body: 'نحن بانتظارك في SPARK! لنبدأ بمراجعة سريعة لمدة ١٥ دقيقة لاستعادة نشاطك.',
      scheduledFromPlan: 'عند الغياب ليوم واحد',
      read: true,
    },
  ];
}

export function createInitialStudentContext(profile: StudentProfile): StudentMemoryContext {
  const baseGarden = {
    plants: [
      {
        id: 'plant-welcome-1',
        name: 'شتلة الياسمين الأولى',
        species: 'jasmine' as const,
        tier: 'ordinary' as const,
        stage: 'seedling' as const,
        earnedFrom: 'بداية رحلتك التعليمية في SPARK',
        plantedAt: 'اليوم',
        health: 92,
      },
    ],
    unplantedSeeds: [],
    vitality: 92,
    inactiveDaysSimulated: 0,
    waterDrops: 2,
    lastCareLabel: 'اليوم',
  };

  const draft: StudentMemoryContext = {
    profile,
    lastPlanningDate: null,
    completedLessonIds: [],
    completedUnitIds: [],
    currentLessonBySubject: {
      math: 'math-l1',
      science: 'sci-l1',
      arabic: 'arb-l1',
      english: 'eng-l1',
      social: 'soc-l1',
      physics: 'phy-l1',
      chemistry: 'che-l1',
      biology: 'bio-l1',
    },
    difficultSubjectIds: [],
    weaknesses: ['المعادلات الخطية ذات الخطوتين'],
    notUnderstoodLessons: [],
    repeatedMistakes: [],
    upcomingExams: [
      {
        id: 'exam-default-1',
        subjectId: 'math',
        subjectName: 'الرياضيات',
        title: 'اختبار الوحدة الأولى: المعادلات والتناسب',
        daysLeft: 1,
        dateLabel: 'غداً',
        relatedLessonIds: ['math-l1', 'math-l2'],
      },
    ],
    homework: [
      {
        id: 'hw-default-1',
        subjectId: 'math',
        subjectName: 'الرياضيات',
        title: 'حل تمارين المعادلات الخطية (ص ١٥)',
        dueLabel: 'غداً',
        completed: false,
      },
    ],
    studyPlan: [],
    assessmentResults: [],
    studyDurationMinutesTotal: 45,
    weeklyStudyHours: [0.5, 0.8, 0.6, 1.0, 0.7, 0.4, 0.9],
    streakDays: 1,
    points: 40,
    garden: baseGarden,
    tutorHighlights: [],
    notifications: [],
    lastActiveAt: new Date().toISOString(),
  };

  draft.notifications = buildScheduleNotifications(draft);
  return draft;
}

export function createDemoAccountStudent(
  id: string,
  name: string,
  grade: GradeNumber,
  alreadyPlannedToday = false
): StudentMemoryContext {
  const profile: StudentProfile = {
    id,
    emailOrPhone: `${id}@spark.demo`,
    name,
    level: getLevelFromGrade(grade),
    grade,
    hasGuardian: true,
    guardianEmail: 'parent.yemen@example.com',
    schoolName: 'مدرسة الفاروق الأساسية — صنعاء',
    preferredStudyTime: 'afternoon',
    dailyStudyMinutes: 60,
    learningGoal: 'التفوق في المواد العلمية والاستعداد للاختبارات',
  };

  const base = createInitialStudentContext(profile);
  const ctx: StudentMemoryContext = {
    ...base,
    lastPlanningDate: alreadyPlannedToday ? getTodayDateKey() : null,
    completedLessonIds: ['arb-l1'],
    difficultSubjectIds: ['math'],
    weaknesses: ['المعادلات ذات الخطوتين', 'التحويلات في الضرب التبادلي'],
    notUnderstoodLessons: ['المعادلات الخطية ذات المجهول الواحد (خطوة التحقق)'],
    repeatedMistakes: ['نسيان عكس الإشارة عند نقل الثوابت في المعادلة'],
    studyDurationMinutesTotal: 210,
    weeklyStudyHours: [0.8, 1.1, 0.9, 1.2, 1.0, 0.6, 1.3],
    streakDays: 4,
    points: 165,
    studyPlan: [
      {
        id: 'demo-t1',
        subjectId: 'math',
        subjectName: 'الرياضيات',
        lessonId: 'math-l1',
        lessonTitle: 'المعادلات الخطية ذات المجهول الواحد',
        priority: 'high',
        suggestedMinutes: 25,
        scheduledSlot: '04:00 مساءً',
        reason:
          'لديك اختبار في مادة الرياضيات غدًا، ولذلك من المهم أن تنجز هذا الدرس اليوم حتى تكون مستعدًا للاختبار.',
        status: 'in_progress',
        completed: false,
      },
      {
        id: 'demo-t2',
        subjectId: grade >= 10 ? 'physics' : 'science',
        subjectName: grade >= 10 ? 'الفيزياء' : 'العلوم',
        lessonId: grade >= 10 ? 'phy-l1' : 'sci-l1',
        lessonTitle: grade >= 10 ? 'قانون نيوتن الثاني' : 'الخلية النباتية ووظائف أجزائها',
        priority: 'medium',
        suggestedMinutes: 20,
        scheduledSlot: '04:35 مساءً',
        reason: 'درس أساسي غير مكتمل في الوحدة الأولى.',
        status: 'not_started',
        completed: false,
      },
      {
        id: 'demo-t3',
        subjectId: 'arabic',
        subjectName: 'اللغة العربية',
        lessonId: 'arb-l2',
        lessonTitle: 'كان وأخواتها',
        priority: 'normal',
        suggestedMinutes: 15,
        scheduledSlot: '05:05 مساءً',
        reason: 'مراجعة قصيرة مرتبطة بالواجب المنزلي.',
        status: 'not_started',
        completed: false,
      },
    ],
    assessmentResults: [
      {
        id: 'res-demo-arb',
        subjectId: 'arabic',
        subjectName: 'اللغة العربية',
        lessonId: 'arb-l1',
        lessonTitle: 'المبتدأ والخبر وعلامات رفعهما',
        title: 'تقييم المبتدأ والخبر',
        score: 2,
        total: 2,
        percentage: 100,
        usedImprovementAttempt: false,
        rewardTier: 'rare',
        rewardLabel: 'فاكهة نادرة ومميزة',
        dateLabel: 'أمس',
        weaknesses: [],
        repeatedMistakes: [],
      },
    ],
    garden: {
      plants: [
        {
          id: 'p-1',
          name: 'شجرة المانجو المباركة',
          species: 'mango',
          tier: 'rare',
          stage: 'blooming',
          earnedFrom: 'الحصول على ١٠٠٪ في تقييم اللغة العربية',
          plantedAt: 'أمس',
          health: 95,
        },
      ],
      unplantedSeeds: [
        {
          id: 'seed-1',
          name: 'بذرة رمان يافع',
          species: 'pomegranate',
          tier: 'better',
          earnedFrom: 'اجتياز تدريب سابق بنسبة ٨٥٪',
          earnedAt: 'أمس',
        },
      ],
      vitality: 90,
      inactiveDaysSimulated: 0,
      waterDrops: 3,
      lastCareLabel: 'اليوم',
    },
  };

  ctx.notifications = buildScheduleNotifications(ctx);
  return ctx;
}

export const studentContextService = {
  loadContext(studentId: string): StudentMemoryContext | null {
    try {
      const raw = localStorage.getItem(`${CONTEXT_STORAGE_PREFIX}${studentId}`);
      if (!raw) return null;
      return JSON.parse(raw) as StudentMemoryContext;
    } catch {
      return null;
    }
  },

  saveContext(context: StudentMemoryContext): void {
    try {
      const updated: StudentMemoryContext = {
        ...context,
        lastActiveAt: new Date().toISOString(),
      };
      localStorage.setItem(
        `${CONTEXT_STORAGE_PREFIX}${context.profile.id}`,
        JSON.stringify(updated)
      );
    } catch {
      // Ignore storage quota errors in prototype
    }
  },
};
