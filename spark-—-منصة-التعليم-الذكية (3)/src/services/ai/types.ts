import type {
  AssessmentQuestion,
  CurriculumLesson,
  RewardTier,
  StudentMemoryContext,
} from '@/src/types/spark';

export type CoreAgentId = 'explanation' | 'voice' | 'assessment';
export type AgentId = CoreAgentId | (string & {});

export interface AgentIntegrationSettings {
  mode: 'prototype-local' | 'gemini-direct' | 'specialized-agents';
  endpointPlaceholderUrl: string;
  modelTarget: string;
  isConnected: boolean;
}

export interface AgentCapabilityDescriptor {
  id: AgentId;
  arabicName: string;
  roleDescription: string;
  settings: AgentIntegrationSettings;
}

export interface AgentResponseMetadata {
  agentId: AgentId;
  isPrototypeDemo: boolean;
  noticeArabic: string;
  timestamp: string;
}

export interface TutorChatMessage {
  id: string;
  sender: 'student' | 'tutor';
  text: string;
  timestamp: string;
  isPrototypeDemo?: boolean;
  suggestedFollowUps?: string[];
}

export interface ExplanationResponse {
  replyText: string;
  followUpSuggestions: string[];
  meta: AgentResponseMetadata;
}

export interface IExplanationAgent {
  readonly descriptor: AgentCapabilityDescriptor;
  answerStudentQuestion(params: {
    question: string;
    lesson?: CurriculumLesson;
    context: StudentMemoryContext;
  }): Promise<ExplanationResponse>;
  simplifyLessonConcept(params: {
    lesson: CurriculumLesson;
    context: StudentMemoryContext;
  }): Promise<ExplanationResponse>;
}

export type VoiceSessionStatus = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface VoiceTranscriptEntry {
  id: string;
  speaker: 'student' | 'tutor';
  text: string;
  timestamp: string;
  interrupted?: boolean;
}

export interface IVoiceAgent {
  readonly descriptor: AgentCapabilityDescriptor;
  getSupportedFeatures(): {
    supportsBargeInInterruption: boolean;
    supportsLiveAudioStream: boolean;
    isPrototypeOnly: boolean;
  };
  simulateTurnPreview(params: {
    samplePrompt: string;
    context: StudentMemoryContext;
  }): Promise<{
    studentText: string;
    tutorText: string;
    meta: AgentResponseMetadata;
  }>;
}

export interface EvaluatedQuestionItem {
  questionId: string;
  prompt: string;
  studentAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
  topicTag: string;
}

export interface AssessmentEvaluationOutput {
  score: number;
  total: number;
  percentage: number;
  items: EvaluatedQuestionItem[];
  weaknesses: string[];
  repeatedMistakes: string[];
  feedbackSummary: string;
  rewardTier: RewardTier;
  rewardLabel?: string;
  eligibleForImprovementAttempt: boolean;
  meta: AgentResponseMetadata;
}

export interface IAssessmentAgent {
  readonly descriptor: AgentCapabilityDescriptor;
  evaluateSubmission(params: {
    questions: AssessmentQuestion[];
    answers: Record<string, string>;
    subjectName: string;
    context: StudentMemoryContext;
    improvementBonus?: number;
  }): Promise<AssessmentEvaluationOutput>;
  evaluateSingleImprovementQuestion(params: {
    question: AssessmentQuestion;
    answer: string;
  }): Promise<{
    isCorrect: boolean;
    explanation: string;
  }>;
}

export interface IOrchestrator {
  listRegisteredAgents(): AgentCapabilityDescriptor[];
  registerAgent(descriptor: AgentCapabilityDescriptor): void;
  getExplanationAgent(): IExplanationAgent;
  getVoiceAgent(): IVoiceAgent;
  getAssessmentAgent(): IAssessmentAgent;
}
