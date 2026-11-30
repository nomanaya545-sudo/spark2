import type {
  AgentCapabilityDescriptor,
  ExplanationResponse,
  IExplanationAgent,
} from './types';

export class PrototypeExplanationAgent implements IExplanationAgent {
  readonly descriptor: AgentCapabilityDescriptor = {
    id: 'explanation',
    arabicName: 'وكيل الشرح والتفاعل',
    roleDescription:
      'يشرح الدروس تفاعلياً، يدير محادثة التخطيط اليومية، يتكيف مع مستوى الطالب، ويدعم مرافقة الحديقة.',
    settings: {
      mode: 'prototype-local',
      endpointPlaceholderUrl: '/api/agents/explanation',
      modelTarget: 'gemini-future-adapter',
      isConnected: false,
    },
  };

  async answerStudentQuestion({
    question,
    lesson,
    context,
  }: Parameters<IExplanationAgent['answerStudentQuestion']>[0]): Promise<ExplanationResponse> {
    const q = question.trim();
    const studentName = context.profile.name.split(' ')[0] || 'يا بطل';

    let replyText = '';
    if (lesson) {
      if (q.includes('مثال') || q.includes('مسألة') || q.includes('تطبيق')) {
        const firstExample = lesson.examples[0];
        replyText = firstExample
          ? `بكل سرور يا ${studentName}! إليك مثالاً تطبيقياً في درس «${lesson.title}»:\n${firstExample.prompt}\n\nخطوات الحل:\n• ${firstExample.solutionSteps.join('\n• ')}\n\nالنتيجة: ${firstExample.finalAnswer}.`
          : `في درس «${lesson.title}»، ركز على الفكرة الأساسية: ${lesson.summary}`;
      } else if (q.includes('أعد') || q.includes('تكرار') || q.includes('نقطة')) {
        const sec = lesson.sections[0];
        replyText = sec
          ? `أكيد يا ${studentName}، دعنا نعيد هذه النقطة بهدوء:\n${sec.heading}: ${sec.body}\n\nالقاعدة الذهبية: ${sec.keyTakeaway}`
          : lesson.simplifiedExplanation;
      } else if (q.includes('صعب') || q.includes('لم أفهم') || q.includes('تبسيط') || q.includes('بسّط')) {
        replyText = `لا بأس يا ${studentName}! إليك الشرح بأبسط صورة ممكنة:\n${lesson.simplifiedExplanation}`;
      } else {
        replyText = `سؤال ممتاز يا ${studentName} حول «${lesson.title}»!\n${lesson.sections[0]?.keyTakeaway || lesson.summary}\nهل ترغب في مثال إضافي أم تشعر أنك مستعد لاختبار الدرس؟`;
      }
    } else {
      const nextTask = context.studyPlan.find((t) => !t.completed);
      if (q.includes('خطة') || q.includes('أبدأ') || q.includes('اليوم')) {
        replyText = nextTask
          ? `أهلاً يا ${studentName}! حسب جدولك اليومي، نبدأ الآن بدرس «${nextTask.lessonTitle}» في ${nextTask.subjectName} (${nextTask.suggestedMinutes} دقيقة) لأن ${nextTask.reason}.`
          : `أحسنت يا ${studentName}! أنهيت مهام جدولك اليوم، يمكنك مراجعة أي مادة أو زيارة حديقتك.`;
      } else {
        replyText = `أهلاً بك يا ${studentName}! أنا معلمك الذكي في SPARK للصف ${context.profile.grade}. اسألني عن أي فكرة أو اطلب تبسيط درس وسنشرحها خطوة بخطوة.`;
      }
    }

    return {
      replyText,
      followUpSuggestions: lesson
        ? ['بسّط لي الفكرة أكثر', 'أعد شرح النقطة الصعبة', 'أعطني مثالاً تطبيقياً']
        : ['ما هي خطتي لليوم؟', 'أريد مراجعة مادة صعبة'],
      meta: {
        agentId: 'explanation',
        isPrototypeDemo: true,
        noticeArabic: 'رد تجريبي محلي — جاهز للربط المستقبلي مع وكيل الشرح والتفاعل',
        timestamp: new Date().toISOString(),
      },
    };
  }

  async simplifyLessonConcept({
    lesson,
    context,
  }: Parameters<IExplanationAgent['simplifyLessonConcept']>[0]): Promise<ExplanationResponse> {
    const firstName = context.profile.name.split(' ')[0] || 'صديقي';
    return {
      replyText: `حسناً يا ${firstName}، لنأخذ درس «${lesson.title}» بأسلوب مبسط جداً:\n\n${lesson.simplifiedExplanation}`,
      followUpSuggestions: ['فهمت الآن، أعطني مثالاً', 'أعد الشرح ببطء أكثر'],
      meta: {
        agentId: 'explanation',
        isPrototypeDemo: true,
        noticeArabic: 'تبسيط تجريبي محلي',
        timestamp: new Date().toISOString(),
      },
    };
  }
}
