import type { AssessmentQuestion, RewardTier } from '@/src/types/spark';
import type {
  AgentCapabilityDescriptor,
  AssessmentEvaluationOutput,
  EvaluatedQuestionItem,
  IAssessmentAgent,
} from './types';

function normalizeArabicText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[\u064B-\u0652]/g, '')
    .replace(/\s+/g, ' ');
}

export function calculateRewardTierFromPercentage(percentage: number): {
  tier: RewardTier;
  label?: string;
} {
  if (percentage < 60) {
    return { tier: 'none' };
  }
  if (percentage < 80) {
    return { tier: 'ordinary', label: 'فاكهة عادية (بذرة إنجاز)' };
  }
  if (percentage < 90) {
    return { tier: 'better', label: 'فاكهة أفضل (شتلة متميزة)' };
  }
  return { tier: 'rare', label: 'فاكهة نادرة ومميزة' };
}

export class PrototypeAssessmentAgent implements IAssessmentAgent {
  readonly descriptor: AgentCapabilityDescriptor = {
    id: 'assessment',
    arabicName: 'وكيل التقييم والاختبارات',
    roleDescription:
      'يولّد اختبارات مخصصة لكل درس، يقيّم الإجابات، يدعم محاولة التحسين الواحدة، ويحدد مواطن الضعف.',
    settings: {
      mode: 'prototype-local',
      endpointPlaceholderUrl: '/api/agents/assessment',
      modelTarget: 'gemini-assessment-future-adapter',
      isConnected: false,
    },
  };

  async evaluateSubmission({
    questions,
    answers,
    subjectName,
    improvementBonus = 0,
  }: Parameters<IAssessmentAgent['evaluateSubmission']>[0]): Promise<AssessmentEvaluationOutput> {
    const items: EvaluatedQuestionItem[] = questions.map((q) => {
      const rawAnswer = answers[q.id] ?? '';
      const isCorrect =
        normalizeArabicText(rawAnswer) === normalizeArabicText(q.correctAnswer);

      return {
        questionId: q.id,
        prompt: q.prompt,
        studentAnswer: rawAnswer || 'لم تتم الإجابة',
        correctAnswer: q.correctAnswer,
        isCorrect,
        explanation: q.explanation,
        topicTag: q.topicTag,
      };
    });

    const baseScore = items.filter((i) => i.isCorrect).length;
    const total = items.length || 1;
    const rawPercentage = Math.round((baseScore / total) * 100);
    const percentage = Math.min(100, rawPercentage + improvementBonus);

    const weaknesses = Array.from(
      new Set(items.filter((i) => !i.isCorrect).map((i) => i.topicTag))
    );
    const repeatedMistakes = items
      .filter((i) => !i.isCorrect)
      .map((i) => `${i.topicTag}: ${i.prompt}`);

    const reward = calculateRewardTierFromPercentage(percentage);

    let feedbackSummary = '';
    if (percentage >= 90) {
      feedbackSummary = `أداء رائع ومتميز في ${subjectName}! حصلت على فاكهة نادرة ومميزة لإضافتها إلى حديقتك.`;
    } else if (percentage >= 80) {
      feedbackSummary = `أحسنت في ${subjectName}! نتيجتك أهّلتك للحصول على فاكهة أفضل في حديقتك.`;
    } else if (percentage >= 60) {
      feedbackSummary = `عمل جيد في ${subjectName}! حققت نسبة النجاح وحصلت على فاكهة عادية، ويمكنك مراجعة النقاط غير المكتملة.`;
    } else {
      feedbackSummary = `نتيجتك أقل من ٦٠٪ في ${subjectName}. لا تقلق، يمكنك استخدام محاولة التحسين الواحدة أو الانتقال للدرس التالي بعد المراجعة.`;
    }

    return {
      score: baseScore,
      total,
      percentage,
      items,
      weaknesses,
      repeatedMistakes,
      feedbackSummary,
      rewardTier: reward.tier,
      rewardLabel: reward.label,
      eligibleForImprovementAttempt: percentage < 60,
      meta: {
        agentId: 'assessment',
        isPrototypeDemo: true,
        noticeArabic: 'تقييم تجريبي محلي — مهيأ للربط المستقبلي مع وكيل التقييم',
        timestamp: new Date().toISOString(),
      },
    };
  }

  async evaluateSingleImprovementQuestion({
    question,
    answer,
  }: {
    question: AssessmentQuestion;
    answer: string;
  }) {
    const isCorrect =
      normalizeArabicText(answer) === normalizeArabicText(question.correctAnswer);
    return {
      isCorrect,
      explanation: question.explanation,
    };
  }
}
