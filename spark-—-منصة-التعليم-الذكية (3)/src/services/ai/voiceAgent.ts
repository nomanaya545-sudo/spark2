import type { AgentCapabilityDescriptor, IVoiceAgent } from './types';

export class PrototypeVoiceAgent implements IVoiceAgent {
  readonly descriptor: AgentCapabilityDescriptor = {
    id: 'voice',
    arabicName: 'وكيل المحادثة الصوتية',
    roleDescription:
      'يتولى المحادثة الصوتية الثنائية في الوقت الفعلي مع دعم مقاطعة الطالب للمعلم أثناء التحدث.',
    settings: {
      mode: 'prototype-local',
      endpointPlaceholderUrl: '/api/agents/voice-stream',
      modelTarget: 'gemini-live-voice-future-adapter',
      isConnected: false,
    },
  };

  getSupportedFeatures() {
    return {
      supportsBargeInInterruption: true,
      supportsLiveAudioStream: false,
      isPrototypeOnly: true,
    };
  }

  async simulateTurnPreview({
    samplePrompt,
    context,
  }: Parameters<IVoiceAgent['simulateTurnPreview']>[0]) {
    const firstName = context.profile.name.split(' ')[0] || 'عزيزي الطالب';
    const cleanPrompt = samplePrompt.trim() || 'اشرح لي فكرة الدرس باختصار';

    let tutorText = `أهلاً يا ${firstName}. في هذا النموذج الأولي لواجهة المحادثة الصوتية، يمكنك تجربة حالات الاستماع والتفكير والتحدث والمقاطعة الفورية. عند ربط خدمة الصوت مستقبلاً، سأستمع لصوتك مباشرة وأجيبك عن سؤالك حول «${cleanPrompt}» بتفاعل صوتي طبيعي.`;

    if (cleanPrompt.includes('رياضيات') || cleanPrompt.includes('معادلة')) {
      tutorText = `مرحباً يا ${firstName}! لفهم المعادلات بسهولة، تخيّلها كميزان بكفتين متساويتين؛ كل ما تفعله في الطرف الأيمن تفعله في الطرف الأيسر لتبقى القيمتان متوازنتين. يمكنك مقاطعتي في أي لحظة إذا أردت مثالاً عددياً.`;
    } else if (cleanPrompt.includes('علوم') || cleanPrompt.includes('خلية') || cleanPrompt.includes('بناء')) {
      tutorText = `أهلاً يا ${firstName}! النباتات تصنع غذاءها عبر عملية البناء الضوئي داخل البلاستيدات الخضراء باستخدام ضوء الشمس والماء وثاني أكسيد الكربون. هل تحب أن نكمل شرح مراحل العملية؟`;
    }

    return {
      studentText: cleanPrompt,
      tutorText,
      meta: {
        agentId: 'voice',
        isPrototypeDemo: true,
        noticeArabic: 'معاينة واجهة صوتية أولية — خدمة الصوت الفعلية غير مربوطة في هذه المرحلة',
        timestamp: new Date().toISOString(),
      },
    };
  }
}
