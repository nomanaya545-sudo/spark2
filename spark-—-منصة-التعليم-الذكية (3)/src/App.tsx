import { useEffect, useState } from 'react';
import type {
  AppRoute,
  AssessmentResultRecord,
  GardenPlant,
  GardenSeedItem,
  GradeNumber,
  LearningPlanTask,
  StudentMemoryContext,
} from '@/src/types/spark';
import { authService } from '@/src/services/auth/authService';
import { curriculumService, getArabicGradeLabel } from '@/src/services/curriculum/curriculumService';
import {
  buildScheduleNotifications,
  getTodayDateKey,
  studentContextService,
} from '@/src/services/storage/studentContextService';
import { generateDailyScheduleFromPlanning } from '@/src/data/demoOnboarding';
import { AppShell } from '@/src/components/layout/AppShell';
import { WelcomeScreen } from '@/src/screens/WelcomeScreen';
import { AuthScreen } from '@/src/screens/AuthScreen';
import { InitialTutorConversationScreen } from '@/src/screens/InitialTutorConversationScreen';
import { LearningPlanScreen } from '@/src/screens/LearningPlanScreen';
import { DashboardScreen } from '@/src/screens/DashboardScreen';
import { SubjectsScreen } from '@/src/screens/SubjectsScreen';
import { SubjectDetailScreen, type SubjectTab } from '@/src/screens/SubjectDetailScreen';
import { TutorHubScreen } from '@/src/screens/TutorHubScreen';
import { VirtualGardenScreen } from '@/src/screens/VirtualGardenScreen';
import { ParentDashboardScreen } from '@/src/screens/ParentDashboardScreen';
import { NotificationsScreen } from '@/src/screens/NotificationsScreen';
import { PlatformNewsScreen } from '@/src/screens/PlatformNewsScreen';
import { Users, X } from 'lucide-react';

const SEED_CATALOG_BY_TIER: Record<
  Exclude<AssessmentResultRecord['rewardTier'], 'none'>,
  { name: string; species: GardenSeedItem['species'] }
> = {
  ordinary: { name: 'بذرة تفاح يمني', species: 'olive' },
  better: { name: 'شتلة رمان يافع', species: 'pomegranate' },
  rare: { name: 'شجرة المانجو النادرة', species: 'mango' },
};

function resolveInitialRoute(ctx: StudentMemoryContext | null): AppRoute {
  if (!ctx) return 'welcome';
  if (ctx.lastPlanningDate !== getTodayDateKey()) {
    return 'daily-planning';
  }
  return 'dashboard';
}

export default function App() {
  const [context, setContext] = useState<StudentMemoryContext | null>(() =>
    authService.getActiveStudentContext()
  );

  const [route, setRoute] = useState<AppRoute>(() =>
    resolveInitialRoute(authService.getActiveStudentContext())
  );

  const [authInitialMode, setAuthInitialMode] = useState<'register' | 'login'>('register');
  const [isPreDashboardScheduleStep, setIsPreDashboardScheduleStep] = useState(false);
  const [switchModalOpen, setSwitchModalOpen] = useState(false);

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('math');
  const [selectedLessonId, setSelectedLessonId] = useState<string | undefined>(undefined);
  const [subjectTabOverride, setSubjectTabOverride] = useState<SubjectTab>('tutor');

  useEffect(() => {
    if (context) {
      studentContextService.saveContext(context);
    }
  }, [context]);

  const updateContext = (updater: (prev: StudentMemoryContext) => StudentMemoryContext) => {
    setContext((prev) => {
      if (!prev) return prev;
      return updater(prev);
    });
  };

  const enterStudentSession = (ctx: StudentMemoryContext) => {
    setContext(ctx);
    setIsPreDashboardScheduleStep(false);
    setSwitchModalOpen(false);
    const gradeSubjs = curriculumService.getSubjectsForGrade(ctx.profile.grade);
    setSelectedSubjectId(gradeSubjs[0]?.id ?? 'math');
    setSelectedLessonId(undefined);

    // Daily planning runs ONCE per day — if already done today, go straight to dashboard
    if (ctx.lastPlanningDate !== getTodayDateKey()) {
      setRoute('daily-planning');
    } else {
      setRoute('dashboard');
    }
  };

  const handleRegister = (data: {
    name: string;
    emailOrPhone: string;
    password: string;
    grade: GradeNumber;
    hasGuardian: boolean;
    guardianEmail?: string;
    schoolName?: string;
  }): string | null => {
    const res = authService.registerStudent(data);
    if (!res.ok) return res.error;
    enterStudentSession(res.context);
    return null;
  };

  const handleLogin = (data: { emailOrPhone: string; password: string }): string | null => {
    const res = authService.loginStudent(data);
    if (!res.ok) return res.error;
    enterStudentSession(res.context);
    return null;
  };

  const handleSwitchAccount = (accountId: string) => {
    const switched = authService.switchToAccount(accountId);
    if (switched) {
      enterStudentSession(switched);
    }
  };

  const handleLogout = () => {
    authService.logout();
    setContext(null);
    setIsPreDashboardScheduleStep(false);
    setSwitchModalOpen(false);
    setRoute('welcome');
  };

  // Pre-auth Standalone Platform News Screen
  if (!context && route === 'news') {
    return (
      <PlatformNewsScreen
        isStandalonePreAuth
        onBack={() => setRoute('welcome')}
      />
    );
  }

  // Pre-auth Screens (Welcome & Auth)
  if (!context || route === 'welcome' || route === 'auth') {
    if (route === 'auth') {
      return (
        <AuthScreen
          initialMode={authInitialMode}
          deviceAccounts={authService.listDeviceAccounts()}
          onBack={() => setRoute('welcome')}
          onRegister={handleRegister}
          onLogin={handleLogin}
          onSwitchAccount={handleSwitchAccount}
        />
      );
    }

    return (
      <WelcomeScreen
        onStartNow={() => {
          setAuthInitialMode('register');
          setRoute('auth');
        }}
        onLogin={() => {
          setAuthInitialMode('login');
          setRoute('auth');
        }}
        onOpenNews={() => setRoute('news')}
      />
    );
  }

  const gradeSubjects = curriculumService.getSubjectsForGrade(context.profile.grade);

  // Once-per-day Daily Planning Conversation (automatically triggered when lastPlanningDate != today)
  const needsDailyPlanningToday = context.lastPlanningDate !== getTodayDateKey();
  if (needsDailyPlanningToday || route === 'daily-planning') {
    if (!needsDailyPlanningToday && route === 'daily-planning') {
      // Cannot manually restart daily planning on the same day
      setRoute('dashboard');
    } else {
      return (
        <InitialTutorConversationScreen
          context={context}
          onCompletePlanning={(answers) => {
            const todayKey = getTodayDateKey();
            updateContext((prev) => {
              const generated = generateDailyScheduleFromPlanning(
                answers,
                curriculumService.getSubjectsForGrade(prev.profile.grade),
                prev
              );
              const nextState: StudentMemoryContext = {
                ...prev,
                lastPlanningDate: todayKey,
                profile: {
                  ...prev.profile,
                  dailyStudyMinutes: generated.dailyMinutes,
                },
                studyPlan: generated.tasks,
                upcomingExams: generated.upcomingExams,
                tutorHighlights: generated.highlights,
              };
              nextState.notifications = buildScheduleNotifications(nextState);
              return nextState;
            });
            setIsPreDashboardScheduleStep(true);
            setRoute('daily-schedule');
          }}
        />
      );
    }
  }

  // Pre-dashboard Daily Schedule review & customization step
  if (isPreDashboardScheduleStep && route === 'daily-schedule') {
    return (
      <LearningPlanScreen
        context={context}
        subjects={gradeSubjects}
        isPreDashboardFlow
        onStartDay={() => {
          setIsPreDashboardScheduleStep(false);
          setRoute('dashboard');
        }}
        onUpdateSchedule={(tasks: LearningPlanTask[]) =>
          updateContext((prev) => {
            const next = { ...prev, studyPlan: tasks };
            return { ...next, notifications: buildScheduleNotifications(next) };
          })
        }
        onOpenLesson={(subjectId, lessonId) => {
          setIsPreDashboardScheduleStep(false);
          setSelectedSubjectId(subjectId);
          setSelectedLessonId(lessonId);
          setSubjectTabOverride('tutor');
          setRoute('subject-detail');
        }}
      />
    );
  }

  // Main Navigation Helpers
  const openSubject = (subjectId: string, tab: SubjectTab = 'tutor') => {
    setSelectedSubjectId(subjectId);
    setSelectedLessonId(undefined);
    setSubjectTabOverride(tab);
    setRoute('subject-detail');
  };

  const openLesson = (subjectId: string, lessonId: string) => {
    setSelectedSubjectId(subjectId);
    setSelectedLessonId(lessonId);
    setSubjectTabOverride('tutor');
    updateContext((prev) => ({
      ...prev,
      currentLessonBySubject: {
        ...prev.currentLessonBySubject,
        [subjectId]: lessonId,
      },
    }));
    setRoute('subject-detail');
  };

  const handleRecordLessonAssessment = (record: AssessmentResultRecord) => {
    updateContext((prev) => {
      const seedTemplate =
        record.rewardTier !== 'none' ? SEED_CATALOG_BY_TIER[record.rewardTier] : null;

      const newSeed: GardenSeedItem | null =
        seedTemplate && record.rewardTier !== 'none'
          ? {
              id: `seed-${Date.now()}`,
              name: seedTemplate.name,
              species: seedTemplate.species,
              tier: record.rewardTier,
              earnedFrom: `${record.lessonTitle} (${record.percentage}%)`,
              earnedAt: 'اليوم',
            }
          : null;

      const updatedNotUnderstood =
        record.percentage < 60
          ? Array.from(new Set([record.lessonTitle, ...prev.notUnderstoodLessons])).slice(0, 5)
          : prev.notUnderstoodLessons.filter((l) => l !== record.lessonTitle);

      const updatedWeaknesses =
        record.weaknesses.length > 0
          ? Array.from(new Set([...record.weaknesses, ...prev.weaknesses])).slice(0, 5)
          : prev.weaknesses;

      const updatedRepeated =
        record.repeatedMistakes.length > 0
          ? Array.from(new Set([...record.repeatedMistakes, ...prev.repeatedMistakes])).slice(0, 5)
          : prev.repeatedMistakes;

      const next: StudentMemoryContext = {
        ...prev,
        points: prev.points + (record.rewardTier !== 'none' ? 35 : 10),
        assessmentResults: [record, ...prev.assessmentResults],
        weaknesses: updatedWeaknesses,
        notUnderstoodLessons: updatedNotUnderstood,
        repeatedMistakes: updatedRepeated,
        garden: {
          ...prev.garden,
          unplantedSeeds: newSeed
            ? [newSeed, ...prev.garden.unplantedSeeds]
            : prev.garden.unplantedSeeds,
          vitality: Math.min(100, prev.garden.vitality + (record.rewardTier !== 'none' ? 8 : 3)),
          waterDrops: prev.garden.waterDrops + (record.rewardTier !== 'none' ? 2 : 0),
          lastCareLabel: 'اليوم',
        },
      };
      next.notifications = buildScheduleNotifications(next);
      return next;
    });
  };

  const handleAdvanceToNextLesson = (currentSubjectId: string, currentLessonId: string) => {
    // 1) Mark current lesson & task as completed
    const updatedCompleted = context.completedLessonIds.includes(currentLessonId)
      ? context.completedLessonIds
      : [...context.completedLessonIds, currentLessonId];

    const updatedPlan = context.studyPlan.map((t) =>
      t.lessonId === currentLessonId
        ? { ...t, status: 'completed' as const, completed: true }
        : t
    );

    // 2) Resolve next lesson in current subject, or next task in daily schedule, or next subject
    const adjacent = curriculumService.getAdjacentLessons(currentSubjectId, currentLessonId);
    const nextPlanTask = updatedPlan.find((t) => t.status !== 'completed');

    let targetSubjectId = currentSubjectId;
    let targetLessonId = currentLessonId;

    if (adjacent.next && !updatedCompleted.includes(adjacent.next.id)) {
      targetLessonId = adjacent.next.id;
    } else if (nextPlanTask) {
      targetSubjectId = nextPlanTask.subjectId;
      targetLessonId = nextPlanTask.lessonId;
    } else if (adjacent.next) {
      targetLessonId = adjacent.next.id;
    } else {
      const subjIdx = gradeSubjects.findIndex((s) => s.id === currentSubjectId);
      const nextSubj = gradeSubjects[(subjIdx + 1) % gradeSubjects.length];
      if (nextSubj?.units[0]?.lessons[0]) {
        targetSubjectId = nextSubj.id;
        targetLessonId = nextSubj.units[0].lessons[0].id;
      }
    }

    updateContext((prev) => {
      const next: StudentMemoryContext = {
        ...prev,
        completedLessonIds: updatedCompleted,
        studyPlan: updatedPlan,
        studyDurationMinutesTotal: prev.studyDurationMinutesTotal + 20,
        currentLessonBySubject: {
          ...prev.currentLessonBySubject,
          [targetSubjectId]: targetLessonId,
        },
      };
      next.notifications = buildScheduleNotifications(next);
      return next;
    });

    setSelectedSubjectId(targetSubjectId);
    setSelectedLessonId(targetLessonId);
    setSubjectTabOverride('tutor');
  };

  const pageTitleMap: Record<AppRoute, string> = {
    welcome: 'مرحباً بك',
    auth: 'الحساب',
    'daily-planning': 'التخطيط اليومي',
    'daily-schedule': 'الجدول الدراسي اليومي',
    dashboard: 'لوحة الطالب الرئيسية',
    subjects: 'المواد الدراسية',
    'subject-detail':
      curriculumService.getSubjectById(selectedSubjectId)?.name ?? 'تفاصيل المادة',
    tutor: 'المعلم الذكي',
    garden: 'حديقة الإنجاز الافتراضية',
    parent: 'لوحة متابعة ولي الأمر',
    notifications: 'مركز الإشعارات',
    news: 'جديد المنصة والأخبار',
  };

  const renderMainScreen = () => {
    switch (route) {
      case 'dashboard':
        return (
          <DashboardScreen
            context={context}
            subjects={gradeSubjects}
            onNavigate={(r) => setRoute(r)}
            onOpenSubject={openSubject}
            onOpenLesson={openLesson}
            onToggleHomework={(hwId) =>
              updateContext((prev) => ({
                ...prev,
                homework: prev.homework.map((h) =>
                  h.id === hwId ? { ...h, completed: !h.completed } : h
                ),
              }))
            }
          />
        );

      case 'daily-schedule':
        return (
          <LearningPlanScreen
            context={context}
            subjects={gradeSubjects}
            onUpdateSchedule={(tasks) =>
              updateContext((prev) => {
                const next = { ...prev, studyPlan: tasks };
                return { ...next, notifications: buildScheduleNotifications(next) };
              })
            }
            onOpenLesson={openLesson}
          />
        );

      case 'subjects':
        return (
          <SubjectsScreen
            context={context}
            subjects={gradeSubjects}
            onOpenSubject={openSubject}
          />
        );

      case 'subject-detail': {
        const subj =
          gradeSubjects.find((s) => s.id === selectedSubjectId) ?? gradeSubjects[0];
        if (!subj) return null;
        return (
          <SubjectDetailScreen
            subject={subj}
            context={context}
            initialLessonId={selectedLessonId}
            initialTab={subjectTabOverride}
            onBackToSubjects={() => setRoute('subjects')}
            onSelectLesson={(sId, lId) =>
              updateContext((prev) => ({
                ...prev,
                currentLessonBySubject: { ...prev.currentLessonBySubject, [sId]: lId },
              }))
            }
            onEarnPoints={(pts) =>
              updateContext((prev) => ({ ...prev, points: prev.points + pts }))
            }
            onRecordLessonAssessment={handleRecordLessonAssessment}
            onAdvanceToNextLesson={handleAdvanceToNextLesson}
          />
        );
      }

      case 'tutor':
        return <TutorHubScreen context={context} />;

      case 'garden':
        return (
          <VirtualGardenScreen
            context={context}
            onWaterGarden={() =>
              updateContext((prev) => ({
                ...prev,
                garden: {
                  ...prev.garden,
                  vitality: Math.min(100, prev.garden.vitality + 22),
                  inactiveDaysSimulated: 0,
                  waterDrops: Math.max(0, prev.garden.waterDrops - 1),
                  lastCareLabel: 'الآن',
                  plants: prev.garden.plants.map((p) => ({
                    ...p,
                    health: Math.min(100, p.health + 20),
                  })),
                },
              }))
            }
            onPlantSeed={(seedId) =>
              updateContext((prev) => {
                const seed = prev.garden.unplantedSeeds.find((s) => s.id === seedId);
                if (!seed) return prev;
                const newPlant: GardenPlant = {
                  id: `plant-${Date.now()}`,
                  name: seed.name,
                  species: seed.species,
                  tier: seed.tier,
                  stage: seed.tier === 'rare' ? 'blooming' : 'growing',
                  earnedFrom: seed.earnedFrom,
                  plantedAt: 'اليوم',
                  health: 96,
                };
                return {
                  ...prev,
                  garden: {
                    ...prev.garden,
                    plants: [newPlant, ...prev.garden.plants],
                    unplantedSeeds: prev.garden.unplantedSeeds.filter((s) => s.id !== seedId),
                    vitality: Math.min(100, prev.garden.vitality + 8),
                    lastCareLabel: 'الآن',
                  },
                };
              })
            }
            onSimulateInactivity={(days) =>
              updateContext((prev) => ({
                ...prev,
                garden: {
                  ...prev.garden,
                  vitality: Math.max(35, prev.garden.vitality - days * 9),
                  inactiveDaysSimulated: days,
                  lastCareLabel: `منذ ${days} أيام`,
                },
              }))
            }
            onGoToAssessments={() => {
              const targetSubj = gradeSubjects[0]?.id ?? 'math';
              openSubject(targetSubj, 'assessments');
            }}
          />
        );

      case 'parent':
        return <ParentDashboardScreen context={context} subjects={gradeSubjects} />;

      case 'notifications':
        return (
          <NotificationsScreen
            notifications={context.notifications}
            onMarkAllRead={() =>
              updateContext((prev) => ({
                ...prev,
                notifications: prev.notifications.map((n) => ({ ...n, read: true })),
              }))
            }
            onMarkOneRead={(id) =>
              updateContext((prev) => ({
                ...prev,
                notifications: prev.notifications.map((n) =>
                  n.id === id ? { ...n, read: true } : n
                ),
              }))
            }
          />
        );

      case 'news':
        return <PlatformNewsScreen />;

      default:
        return null;
    }
  };

  return (
    <>
      <AppShell
        currentRoute={route}
        onNavigate={(r) => setRoute(r)}
        onSwitchAccount={() => setSwitchModalOpen(true)}
        onLogout={handleLogout}
        context={context}
        pageTitle={pageTitleMap[route]}
      >
        {renderMainScreen()}
      </AppShell>

      {/* Multi-Student Device Account Switcher Modal */}
      {switchModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C3C4B]/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="تبديل حساب طالب على الجهاز"
        >
          <div className="w-full max-w-md rounded-3xl bg-white border border-[#2C3C4B]/15 p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#2C3C4B]">
                <Users className="w-5 h-5" />
                <h3 className="text-lg font-extrabold">حسابات الطلبة على هذا الجهاز</h3>
              </div>
              <button
                type="button"
                onClick={() => setSwitchModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#F7EBD5]"
                aria-label="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#2C3C4B]/70">
              لكل طالب صفه ومناهجه وجدوله وحديقته المستقلة. اختر الحساب المطلوب للانتقال إليه:
            </p>

            <div className="space-y-2">
              {authService.listDeviceAccounts().map((acc) => {
                const isCurrent = acc.id === context.profile.id;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    disabled={isCurrent}
                    onClick={() => handleSwitchAccount(acc.id)}
                    className={`w-full rounded-xl p-3.5 text-right border flex items-center justify-between transition-colors ${
                      isCurrent
                        ? 'bg-[#F7EBD5]/70 border-[#2C3C4B]/30 cursor-default'
                        : 'bg-[#FCFBF8] hover:bg-[#A2BAD6]/25 border-[#2C3C4B]/12'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-[#2C3C4B]">{acc.name}</p>
                      <p className="text-xs text-[#2C3C4B]/65">{getArabicGradeLabel(acc.grade)}</p>
                    </div>
                    <span className="text-xs font-bold text-[#2C3C4B]">
                      {isCurrent ? 'الحساب النشط' : 'تبديل ←'}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setSwitchModalOpen(false);
                setAuthInitialMode('register');
                setRoute('auth');
                setContext(null);
              }}
              className="w-full py-2.5 rounded-xl bg-[#2C3C4B] hover:bg-[#22303D] text-white text-xs sm:text-sm font-bold transition-colors"
            >
              إضافة حساب طالب جديد على الجهاز
            </button>
          </div>
        </div>
      )}
    </>
  );
}
