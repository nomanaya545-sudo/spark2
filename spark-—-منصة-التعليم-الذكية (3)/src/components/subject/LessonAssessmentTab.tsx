import { useState } from 'react';
import type {
  AssessmentResultRecord,
  CurriculumLesson,
  CurriculumSubject,
  StudentMemoryContext,
} from '@/src/types/spark';
import type { AssessmentEvaluationOutput } from '@/src/services/ai/types';
import { sparkOrchestrator } from '@/src/services/ai/orchestrator';
import { calculateRewardTierFromPercentage } from '@/src/services/ai/assessmentAgent';
import { SparkMascot } from '@/src/components/mascot/SparkMascot';
import {
  ArrowLeft,
  CheckCircle2,
  Flower2,
  Sparkles,
  XCircle,
} from 'lucide-react';

interface LessonAssessmentTabProps {
  subject: CurriculumSubject;
  lesson: CurriculumLesson;
  context: StudentMemoryContext;
  onRecordLessonAssessment: (record: AssessmentResultRecord) => void;
  onAdvanceToNextLesson: () => void;
}

export function LessonAssessmentTab({
  subject,
  lesson,
  context,
  onRecordLessonAssessment,
  onAdvanceToNextLesson,
}: LessonAssessmentTabProps) {
  const { assessment } = lesson;

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [evaluation, setEvaluation] = useState<AssessmentEvaluationOutput | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  // ONE Improvement Attempt state
  const [improvementAnswer, setImprovementAnswer] = useState('');
  const [improvementUsed, setImprovementUsed] = useState(false);
  const [improvementFeedback, setImprovementFeedback] = useState<string | null>(null);

  const handleSubmit = async () => {
    setIsEvaluating(true);
    const out = await sparkOrchestrator.getAssessmentAgent().evaluateSubmission({
      questions: assessment.questions,
      answers,
      subjectName: subject.name,
      context,
    });
    setEvaluation(out);
    setIsEvaluating(false);

    // If >= 60% right away, record result immediately; if < 60%, wait for optional single improvement attempt OR advance
    if (!out.eligibleForImprovementAttempt) {
      onRecordLessonAssessment({
        id: `res-${lesson.id}-${Date.now()}`,
        subjectId: subject.id,
        subjectName: subject.name,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        title: assessment.title,
        score: out.score,
        total: out.total,
        percentage: out.percentage,
        usedImprovementAttempt: false,
        rewardTier: out.rewardTier,
        rewardLabel: out.rewardLabel,
        dateLabel: 'اليوم',
        weaknesses: out.weaknesses,
        repeatedMistakes: out.repeatedMistakes,
      });
    }
  };

  const handleSubmitSingleImprovement = async () => {
    if (!evaluation || improvementUsed || !improvementAnswer.trim()) return;
    setImprovementUsed(true);

    const check = await sparkOrchestrator.getAssessmentAgent().evaluateSingleImprovementQuestion({
      question: assessment.improvementQuestion,
      answer: improvementAnswer,
    });

    const boostedPct = check.isCorrect
      ? Math.max(65, Math.min(79, evaluation.percentage + 25))
      : evaluation.percentage;
    const reward = calculateRewardTierFromPercentage(boostedPct);

    const updatedEval: AssessmentEvaluationOutput = {
      ...evaluation,
      percentage: boostedPct,
      rewardTier: reward.tier,
      rewardLabel: reward.label,
      eligibleForImprovementAttempt: false,
      feedbackSummary: check.isCorrect
        ? 'أحسنت في محاولة التحسين! ارتفعت نتيجتك إلى مستوى الفاكهة العادية.'
        : 'انتهت محاولة التحسين الوحيدة. لا بأس، يمكنك الانتقال إلى الدرس التالي الآن.',
    };

    setEvaluation(updatedEval);
    setImprovementFeedback(
      check.isCorrect
        ? `إجابة صحيحة! ${check.explanation}`
        : `إجابة غير موفقة (${check.explanation}). لا تتوفر محاولات أخرى لهذا التقييم.`
    );

    onRecordLessonAssessment({
      id: `res-${lesson.id}-${Date.now()}`,
      subjectId: subject.id,
      subjectName: subject.name,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      title: assessment.title,
      score: evaluation.score + (check.isCorrect ? 1 : 0),
      total: evaluation.total,
      percentage: boostedPct,
      usedImprovementAttempt: true,
      rewardTier: reward.tier,
      rewardLabel: reward.label,
      dateLabel: 'اليوم',
      weaknesses: evaluation.weaknesses,
      repeatedMistakes: evaluation.repeatedMistakes,
    });
  };

  const handleAdvanceAfterAssessment = () => {
    // Ensure result is recorded even if student skipped improvement attempt
    if (evaluation && evaluation.eligibleForImprovementAttempt && !improvementUsed) {
      onRecordLessonAssessment({
        id: `res-${lesson.id}-${Date.now()}`,
        subjectId: subject.id,
        subjectName: subject.name,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        title: assessment.title,
        score: evaluation.score,
        total: evaluation.total,
        percentage: evaluation.percentage,
        usedImprovementAttempt: false,
        rewardTier: 'none',
        dateLabel: 'اليوم',
        weaknesses: evaluation.weaknesses,
        repeatedMistakes: evaluation.repeatedMistakes,
      });
    }
    onAdvanceToNextLesson();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#F7EBD5]/70 border border-[#2C3C4B]/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#2C3C4B]/65">
            تقييم مرتبط مباشرة بالدرس: {lesson.title}
          </p>
          <h3 className="text-xl font-extrabold text-[#2C3C4B]">{assessment.title}</h3>
        </div>
        <span className="text-xs font-bold text-[#2C3C4B]/75 tabular-nums">
          {assessment.questions.length} أسئلة · محاولة تحسين واحدة عند الحاجة
        </span>
      </div>

      {!evaluation ? (
        <div className="rounded-3xl bg-white border border-[#2C3C4B]/10 p-6 space-y-6">
          {assessment.questions.map((q, idx) => (
            <div
              key={q.id}
              className="rounded-2xl bg-[#FCFBF8] border border-[#2C3C4B]/10 p-5 space-y-3"
            >
              <p className="text-xs font-bold text-[#2C3C4B]/60 tabular-nums">
                السؤال {idx + 1} · {q.topicTag}
              </p>
              <h4 className="text-base font-bold text-[#2C3C4B]">{q.prompt}</h4>

              {q.options ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, [q.id]: opt }))}
                      className={`text-right px-4 py-3 rounded-xl border text-sm font-semibold transition-colors ${
                        answers[q.id] === opt
                          ? 'bg-[#2C3C4B] text-white border-[#2C3C4B]'
                          : 'bg-white text-[#2C3C4B] border-[#2C3C4B]/15 hover:bg-[#F7EBD5]/50'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              ) : (
                <input
                  type="text"
                  value={answers[q.id] ?? ''}
                  onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                  placeholder="اكتب إجابتك هنا..."
                  className="w-full px-4 py-3 rounded-xl border border-[#2C3C4B]/20 bg-white text-sm"
                />
              )}
            </div>
          ))}

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isEvaluating}
              onClick={handleSubmit}
              className="px-7 py-3.5 rounded-xl bg-[#2C3C4B] hover:bg-[#22303D] text-white text-sm font-bold"
            >
              {isEvaluating ? 'جاري احتساب النتيجة...' : 'تسليم التقييم'}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Result & Reward Card */}
          <div className="rounded-3xl bg-[#F7EBD5]/75 border border-[#2C3C4B]/10 p-6 sm:p-7 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <SparkMascot
                mood={evaluation.rewardTier !== 'none' ? 'celebrating' : 'explaining'}
                size="md"
              />
              <div className="space-y-1.5">
                <p className="text-2xl font-extrabold text-[#2C3C4B] tabular-nums">
                  النتيجة النهائية: {evaluation.percentage}%
                </p>
                <p className="text-sm text-[#2C3C4B]/80">{evaluation.feedbackSummary}</p>
                {evaluation.rewardTier !== 'none' ? (
                  <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-800 pt-1">
                    <Flower2 className="w-4 h-4" />
                    <span>المكافأة المكتسبة للحديقة: {evaluation.rewardLabel}</span>
                  </p>
                ) : (
                  <p className="text-xs font-bold text-[#2C3C4B]/70 pt-1">
                    المكافأة: لا توجد مكافأة (أقل من ٦٠٪)، ويمكنك الانتقال للدرس التالي دون عائق.
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleAdvanceAfterAssessment}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#2C3C4B] hover:bg-[#22303D] text-white text-sm font-extrabold shrink-0 transition-colors"
            >
              <span>الانتقال إلى الدرس الآخر</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Single Improvement Attempt Section (ONLY if < 60% and not yet used) */}
          {evaluation.eligibleForImprovementAttempt && !improvementUsed && (
            <div className="rounded-2xl bg-white border border-[#2C3C4B]/20 p-6 space-y-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#2C3C4B]">
                <Sparkles className="w-4 h-4 text-[#2C3C4B]" />
                <span>فرصة تحسين واحدة فقط (سؤال إضافي حول نقاط الخطأ)</span>
              </div>
              <p className="text-sm font-bold text-[#2C3C4B]">
                {assessment.improvementQuestion.prompt}
              </p>

              {assessment.improvementQuestion.options ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {assessment.improvementQuestion.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setImprovementAnswer(opt)}
                      className={`text-right px-4 py-2.5 rounded-xl border text-sm font-semibold ${
                        improvementAnswer === opt
                          ? 'bg-[#2C3C4B] text-white border-[#2C3C4B]'
                          : 'bg-[#FCFBF8] text-[#2C3C4B] border-[#2C3C4B]/15'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              ) : (
                <input
                  type="text"
                  value={improvementAnswer}
                  onChange={(e) => setImprovementAnswer(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#2C3C4B]/20 text-sm"
                />
              )}

              <button
                type="button"
                disabled={!improvementAnswer.trim()}
                onClick={handleSubmitSingleImprovement}
                className="px-5 py-2.5 rounded-xl bg-[#A2BAD6] hover:bg-[#93ADC9] text-[#2C3C4B] text-xs sm:text-sm font-extrabold disabled:opacity-45"
              >
                اعتماد محاولة التحسين الوحيدة
              </button>
            </div>
          )}

          {improvementFeedback && (
            <div className="rounded-2xl bg-[#FCFBF8] border border-[#2C3C4B]/15 p-4 text-xs sm:text-sm font-bold text-[#2C3C4B]">
              {improvementFeedback}
            </div>
          )}

          {/* Breakdown & Areas Needing Improvement */}
          <div className="space-y-3">
            <h4 className="text-base font-bold text-[#2C3C4B]">مراجعة الإجابات ومواطن التحسين</h4>
            {evaluation.items.map((item, idx) => (
              <div
                key={item.questionId}
                className={`rounded-2xl border p-4 space-y-1.5 ${
                  item.isCorrect
                    ? 'bg-white border-[#2C3C4B]/10'
                    : 'bg-amber-50/65 border-amber-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-bold text-[#2C3C4B]">
                    {idx + 1}. {item.prompt}
                  </p>
                  {item.isCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>صحيحة</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-900 shrink-0">
                      <XCircle className="w-4 h-4" />
                      <span>تحتاج تحسيناً</span>
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#2C3C4B]/75">
                  إجابتك: <span className="font-bold">{item.studentAnswer}</span> · الصحيحة:{' '}
                  <span className="font-bold">{item.correctAnswer}</span>
                </p>
                <p className="text-xs text-[#2C3C4B]/80">{item.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
