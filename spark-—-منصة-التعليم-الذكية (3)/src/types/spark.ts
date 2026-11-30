export type SchoolLevel = 'primary' | 'middle' | 'secondary';

export type GradeNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type StudyTimePreference = 'morning' | 'afternoon' | 'evening';

export type MascotMood =
  | 'waving'
  | 'listening'
  | 'thinking'
  | 'explaining'
  | 'celebrating';

export type AppRoute =
  | 'welcome'
  | 'auth'
  | 'daily-planning'
  | 'daily-schedule'
  | 'dashboard'
  | 'subjects'
  | 'subject-detail'
  | 'tutor'
  | 'garden'
  | 'parent'
  | 'notifications'
  | 'news';

export interface UpcomingExam {
  id: string;
  subjectId: string;
  subjectName: string;
  title: string;
  daysLeft: number;
  dateLabel: string;
  relatedLessonIds: string[];
}

export interface HomeworkItem {
  id: string;
  subjectId: string;
  subjectName: string;
  title: string;
  dueLabel: string;
  completed: boolean;
}

export type RewardTier = 'none' | 'ordinary' | 'better' | 'rare';

export interface AssessmentResultRecord {
  id: string;
  subjectId: string;
  subjectName: string;
  lessonId: string;
  lessonTitle: string;
  title: string;
  score: number;
  total: number;
  percentage: number;
  usedImprovementAttempt: boolean;
  rewardTier: RewardTier;
  rewardLabel?: string;
  dateLabel: string;
  weaknesses: string[];
  repeatedMistakes: string[];
}

export interface GardenSeedItem {
  id: string;
  name: string;
  species: 'olive' | 'sunflower' | 'palm' | 'rose' | 'pomegranate' | 'jasmine' | 'mango' | 'fig';
  tier: Exclude<RewardTier, 'none'>;
  earnedFrom: string;
  earnedAt: string;
}

export interface GardenPlant {
  id: string;
  name: string;
  species: GardenSeedItem['species'];
  tier: Exclude<RewardTier, 'none'>;
  stage: 'seedling' | 'growing' | 'blooming';
  earnedFrom: string;
  plantedAt: string;
  health: number; // 0 - 100
}

export interface GardenState {
  plants: GardenPlant[];
  unplantedSeeds: GardenSeedItem[];
  vitality: number; // 0 - 100
  inactiveDaysSimulated: number;
  waterDrops: number;
  lastCareLabel: string;
}

export type DailyTaskStatus = 'not_started' | 'in_progress' | 'completed';

export interface LearningPlanTask {
  id: string;
  subjectId: string;
  subjectName: string;
  lessonId: string;
  lessonTitle: string;
  priority: 'high' | 'medium' | 'normal';
  suggestedMinutes: number;
  scheduledSlot: string;
  reason: string;
  status: DailyTaskStatus;
  completed: boolean;
  isCustomAdded?: boolean;
}

export interface TutorMemoryHighlight {
  id: string;
  topic: string;
  summary: string;
  recordedAt: string;
}

export interface PlatformNotificationItem {
  id: string;
  type:
    | 'study_time'
    | 'remaining_tasks'
    | 'lesson_assessment'
    | 'achievement'
    | 'garden_care'
    | 'absence_reminder';
  title: string;
  body: string;
  scheduledFromPlan: string;
  read: boolean;
}

export interface StudentProfile {
  id: string;
  emailOrPhone: string;
  name: string;
  level: SchoolLevel;
  grade: GradeNumber;
  hasGuardian: boolean;
  guardianEmail?: string;
  schoolName?: string;
  preferredStudyTime: StudyTimePreference;
  dailyStudyMinutes: number;
  learningGoal?: string;
}

export interface StudentMemoryContext {
  profile: StudentProfile;
  lastPlanningDate: string | null; // YYYY-MM-DD — prevents repeating daily planning on same day
  completedLessonIds: string[];
  completedUnitIds: string[];
  currentLessonBySubject: Record<string, string>;
  difficultSubjectIds: string[];
  weaknesses: string[];
  notUnderstoodLessons: string[];
  repeatedMistakes: string[];
  upcomingExams: UpcomingExam[];
  homework: HomeworkItem[];
  studyPlan: LearningPlanTask[];
  assessmentResults: AssessmentResultRecord[];
  studyDurationMinutesTotal: number;
  weeklyStudyHours: number[]; // 7 days
  streakDays: number;
  points: number;
  garden: GardenState;
  tutorHighlights: TutorMemoryHighlight[];
  notifications: PlatformNotificationItem[];
  lastActiveAt: string;
}

export interface LessonSection {
  id: string;
  heading: string;
  body: string;
  keyTakeaway: string;
}

export interface LessonExample {
  id: string;
  prompt: string;
  solutionSteps: string[];
  finalAnswer: string;
}

export interface TextbookPageSample {
  pageNumber: number;
  heading: string;
  paragraphs: string[];
  calloutNote?: string;
}

export interface AssessmentQuestion {
  id: string;
  type: 'mcq' | 'true-false' | 'fill-blank';
  prompt: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  topicTag: string;
}

export interface LessonAssessment {
  id: string;
  lessonId: string;
  subjectId: string;
  title: string;
  durationMinutes: number;
  questions: AssessmentQuestion[];
  improvementQuestion: AssessmentQuestion; // ONE improvement attempt question
}

export interface CurriculumLesson {
  id: string;
  unitId: string;
  subjectId: string;
  order: number;
  title: string;
  durationMinutes: number;
  summary: string;
  visualDiagramNote?: string;
  sections: LessonSection[];
  examples: LessonExample[];
  simplifiedExplanation: string;
  textbookPageStart: number;
  textbookPageEnd: number;
  textbookPages: TextbookPageSample[];
  assessment: LessonAssessment;
}

export interface CurriculumUnit {
  id: string;
  subjectId: string;
  order: number;
  title: string;
  description: string;
  lessons: CurriculumLesson[];
}

export type ActivityType =
  | 'mcq'
  | 'true-false'
  | 'fill-blank'
  | 'matching'
  | 'ordering'
  | 'short-answer';

export interface ActivityItem {
  id: string;
  subjectId: string;
  lessonId?: string;
  type: ActivityType;
  title: string;
  prompt: string;
  options?: string[];
  correctAnswer?: string;
  acceptedKeywords?: string[];
  pairs?: { left: string; right: string }[];
  orderItems?: string[];
  explanation: string;
}

export interface CurriculumSubject {
  id: string;
  name: string;
  shortDesc: string;
  levels: SchoolLevel[];
  grades: GradeNumber[];
  accentTint: string;
  iconKey:
    | 'math'
    | 'science'
    | 'arabic'
    | 'english'
    | 'social'
    | 'physics'
    | 'chemistry'
    | 'biology';
  labTitle?: string; // e.g., "مختبر العلوم", "مختبر الفيزياء", "مختبر الكيمياء", "مختبر الأحياء"
  textbookTitle: string;
  textbookTotalPages: number;
  units: CurriculumUnit[];
  activities: ActivityItem[];
}
