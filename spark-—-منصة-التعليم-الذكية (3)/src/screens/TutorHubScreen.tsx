import { useState, useRef, useEffect, type FormEvent } from 'react';
import type { MascotMood, StudentMemoryContext } from '@/src/types/spark';
import type {
  TutorChatMessage,
  VoiceSessionStatus,
  VoiceTranscriptEntry,
} from '@/src/services/ai/types';
import { sparkOrchestrator } from '@/src/services/ai/orchestrator';
import { SparkMascot } from '@/src/components/mascot/SparkMascot';
import {
  Hand,
  MessageSquare,
  Mic,
  MicOff,
  PhoneOff,
  Send,
  Volume2,
} from 'lucide-react';

interface TutorHubScreenProps {
  context: StudentMemoryContext;
}

export function TutorHubScreen({ context }: TutorHubScreenProps) {
  const [mode, setMode] = useState<'text' | 'voice'>('text');
  const firstName = context.profile.name.split(' ')[0] || 'صديقي';

  // Text Chat State
  const [chatMessages, setChatMessages] = useState<TutorChatMessage[]>([
    {
      id: 't-welcome',
      sender: 'tutor',
      text: `مرحباً يا ${firstName}! أنا معلمك الذكي في SPARK. كيف أساعدك اليوم في دروسك أو خطة مذاكرتك؟`,
      timestamp: 'الآن',
      isPrototypeDemo: true,
      suggestedFollowUps: [
        'ما هي خطتي لليوم؟',
        'كيف أستعد للاختبار القادم؟',
        'اشرح لي درس المعادلات الخطية باختصار',
      ],
    },
  ]);
  const [textInput, setTextInput] = useState('');
  const [textMood, setTextMood] = useState<MascotMood>('explaining');
  const [isSendingText, setIsSendingText] = useState(false);

  // Voice Prototype State Machine
  const [voiceStatus, setVoiceStatus] = useState<VoiceSessionStatus>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [voicePromptInput, setVoicePromptInput] = useState('اشرح لي فكرة المعادلات الخطية');
  const [transcript, setTranscript] = useState<VoiceTranscriptEntry[]>([
    {
      id: 'v-init',
      speaker: 'tutor',
      text: `أهلاً يا ${firstName}. هذه واجهة نموذجية للمحادثة الصوتية الثنائية؛ اضغط على زر الميكروفون لاختبار حالات الاستماع والتفكير والتحدث والمقاطعة.`,
      timestamp: 'بداية الجلسة',
    },
  ]);
  const voiceTimersRef = useRef<number[]>([]);

  const clearVoiceTimers = () => {
    voiceTimersRef.current.forEach((id) => window.clearTimeout(id));
    voiceTimersRef.current = [];
  };

  useEffect(() => {
    return () => clearVoiceTimers();
  }, []);

  const sendTextMessage = async (msgText: string) => {
    const q = msgText.trim();
    if (!q || isSendingText) return;
    setTextInput('');
    setChatMessages((prev) => [
      ...prev,
      {
        id: `stu-${Date.now()}`,
        sender: 'student',
        text: q,
        timestamp: 'الآن',
      },
    ]);
    setTextMood('thinking');
    setIsSendingText(true);

    const response = await sparkOrchestrator.getExplanationAgent().answerStudentQuestion({
      question: q,
      context,
    });

    setChatMessages((prev) => [
      ...prev,
      {
        id: `tut-${Date.now()}`,
        sender: 'tutor',
        text: response.replyText,
        timestamp: 'الآن',
        isPrototypeDemo: response.meta.isPrototypeDemo,
        suggestedFollowUps: response.followUpSuggestions,
      },
    ]);
    setIsSendingText(false);
    setTextMood('explaining');
  };

  const handleTextFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendTextMessage(textInput);
  };

  // Voice State Transitions (Prototype Only — no real audio capture)
  const startListeningCycle = () => {
    clearVoiceTimers();
    if (isMuted) return;

    setVoiceStatus('listening');

    const t1 = window.setTimeout(async () => {
      setVoiceStatus('thinking');
      const preview = await sparkOrchestrator.getVoiceAgent().simulateTurnPreview({
        samplePrompt: voicePromptInput,
        context,
      });

      const t2 = window.setTimeout(() => {
        setTranscript((prev) => [
          ...prev,
          {
            id: `vs-${Date.now()}`,
            speaker: 'student',
            text: preview.studentText,
            timestamp: 'نموذج نصي',
          },
          {
            id: `vt-${Date.now() + 1}`,
            speaker: 'tutor',
            text: preview.tutorText,
            timestamp: 'رد المعلم',
          },
        ]);
        setVoiceStatus('speaking');

        const t3 = window.setTimeout(() => {
          setVoiceStatus('idle');
        }, 5500);
        voiceTimersRef.current.push(t3);
      }, 900);
      voiceTimersRef.current.push(t2);
    }, 1500);

    voiceTimersRef.current.push(t1);
  };

  const handleInterruptTutor = () => {
    clearVoiceTimers();
    setTranscript((prev) => [
      ...prev,
      {
        id: `v-int-${Date.now()}`,
        speaker: 'student',
        text: 'لحظة يا معلم، أريد مقاطعتك وطرح سؤال سريع!',
        timestamp: 'مقاطعة فورية',
        interrupted: true,
      },
    ]);
    setVoiceStatus(isMuted ? 'idle' : 'listening');
  };

  const handleEndVoiceSession = () => {
    clearVoiceTimers();
    setVoiceStatus('idle');
  };

  const voiceMascotMood: MascotMood =
    voiceStatus === 'listening'
      ? 'listening'
      : voiceStatus === 'thinking'
      ? 'thinking'
      : voiceStatus === 'speaking'
      ? 'explaining'
      : 'waving';

  const voiceStatusLabel: Record<VoiceSessionStatus, string> = {
    idle: 'جاهز لبدء الحديث',
    listening: 'جاري الاستماع للطالب...',
    thinking: 'يفكر المعلم في الإجابة...',
    speaking: 'المعلم يتحدث الآن (يمكنك مقاطعته)',
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher Header */}
      <section className="rounded-3xl bg-[#F7EBD5]/65 border border-[#2C3C4B]/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#2C3C4B]">المعلم الافتراضي SPARK</h2>
          <p className="text-sm text-[#2C3C4B]/75 mt-1">
            تنقّل بين المحادثة النصية وواجهة المحادثة الصوتية المصممة للربط المستقبلي.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white rounded-xl border border-[#2C3C4B]/10 shrink-0">
          <button
            type="button"
            onClick={() => setMode('text')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
              mode === 'text' ? 'bg-[#2C3C4B] text-white' : 'text-[#2C3C4B]/75 hover:text-[#2C3C4B]'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>المحادثة النصية</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('voice')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
              mode === 'voice' ? 'bg-[#2C3C4B] text-white' : 'text-[#2C3C4B]/75 hover:text-[#2C3C4B]'
            }`}
          >
            <Mic className="w-4 h-4" />
            <span>المحادثة الصوتية</span>
          </button>
        </div>
      </section>

      {mode === 'text' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-4 rounded-2xl bg-white border border-[#2C3C4B]/10 p-6 flex flex-col items-center text-center space-y-4">
            <SparkMascot mood={textMood} size="lg" />
            <div>
              <h3 className="text-base font-bold text-[#2C3C4B]">وكيل الشرح والتفاعل</h3>
              <p className="text-xs text-[#2C3C4B]/70 mt-1 leading-relaxed">
                متصل حالياً بمحول تجريبي محلي. في الإصدار الكامل سيتصل مباشرة بنموذج Gemini
                والذاكرة التعليمية للطالب.
              </p>
            </div>
            <div className="w-full pt-3 border-t border-[#2C3C4B]/10 text-right space-y-1.5 text-xs">
              <p className="font-bold text-[#2C3C4B]">ذاكرة السياق النشطة:</p>
              <p className="text-[#2C3C4B]/70">• الصف الدراسي: الصف {context.profile.grade}</p>
              <p className="text-[#2C3C4B]/70">
                • الدروس المنجزة: {context.completedLessonIds.length}
              </p>
              <p className="text-[#2C3C4B]/70">
                • الاختبار القادم: {context.upcomingExams[0]?.subjectName ?? 'لا يوجد'}
              </p>
            </div>
          </aside>

          <section className="lg:col-span-8 rounded-2xl bg-white border border-[#2C3C4B]/10 flex flex-col h-[560px] overflow-hidden">
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {chatMessages.map((m) => (
                <div key={m.id} className="space-y-2">
                  <div className={`flex ${m.sender === 'student' ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                        m.sender === 'student'
                          ? 'bg-[#2C3C4B] text-white rounded-bl-sm'
                          : 'bg-[#F7EBD5]/65 text-[#2C3C4B] border border-[#2C3C4B]/10 rounded-br-sm'
                      }`}
                    >
                      {m.text}
                      {m.isPrototypeDemo && (
                        <p className="text-[10px] text-[#2C3C4B]/55 mt-2 pt-1.5 border-t border-[#2C3C4B]/10">
                          رد توضيحي محلي (النموذج الأولي)
                        </p>
                      )}
                    </div>
                  </div>
                  {m.sender === 'tutor' && m.suggestedFollowUps && (
                    <div className="flex flex-wrap gap-1.5">
                      {m.suggestedFollowUps.map((sug) => (
                        <button
                          key={sug}
                          type="button"
                          onClick={() => sendTextMessage(sug)}
                          className="px-3 py-1.5 rounded-lg bg-[#FCFBF8] hover:bg-[#A2BAD6]/30 border border-[#2C3C4B]/15 text-xs font-semibold text-[#2C3C4B] transition-colors"
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {isSendingText && (
                <p className="text-xs font-semibold text-[#2C3C4B]/60">يكتب SPARK الإجابة...</p>
              )}
            </div>

            <form
              onSubmit={handleTextFormSubmit}
              className="p-4 border-t border-[#2C3C4B]/10 bg-[#FCFBF8] flex items-center gap-2"
            >
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="اكتب سؤالك عن أي درس أو اطلب تنظيماً لمذاكرتك..."
                className="flex-1 px-4 py-3 rounded-xl border border-[#2C3C4B]/20 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#A2BAD6]"
              />
              <button
                type="submit"
                disabled={!textInput.trim() || isSendingText}
                className="px-5 py-3 rounded-xl bg-[#2C3C4B] disabled:opacity-40 text-white text-sm font-bold inline-flex items-center gap-2 shrink-0"
              >
                <span>إرسال</span>
                <Send className="w-4 h-4" />
              </button>
            </form>
          </section>
        </div>
      ) : (
        /* Dedicated Voice Conversation Interface Prototype */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Voice Stage */}
          <section className="lg:col-span-6 rounded-3xl bg-[#2C3C4B] text-white p-6 sm:p-8 flex flex-col items-center justify-between gap-6">
            <div className="w-full flex items-center justify-between text-xs text-[#F7EBD5]/85">
              <span>واجهة المحادثة الصوتية · نموذج تفاعلي أولي</span>
              <span className="font-bold">
                {isMuted ? 'الميكروفون مكتوم' : voiceStatusLabel[voiceStatus]}
              </span>
            </div>

            <div className="flex flex-col items-center gap-4 py-4">
              <div className="rounded-full bg-white/10 p-5 border border-white/15">
                <SparkMascot mood={voiceMascotMood} size="xl" />
              </div>

              {/* Speaking / Listening Wave Indicator */}
              <div className="flex items-center gap-1.5 h-8" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((bar) => (
                  <span
                    key={bar}
                    className={`w-1.5 rounded-full transition-all duration-300 ${
                      voiceStatus === 'listening' || voiceStatus === 'speaking'
                        ? 'bg-[#A2BAD6] h-7'
                        : voiceStatus === 'thinking'
                        ? 'bg-[#F7EBD5] h-4'
                        : 'bg-white/25 h-2'
                    }`}
                  />
                ))}
              </div>

              <p className="text-base font-bold text-[#F7EBD5] text-center">
                {voiceStatusLabel[voiceStatus]}
              </p>
              <p className="text-xs text-white/70 text-center max-w-sm leading-relaxed">
                تنبيه: معالجة الصوت الحقيقية غير مربوطة في هذه المرحلة؛ توضح هذه الشاشة انتقالات
                الحالة وزر مقاطعة المعلم للربط المستقبلي.
              </p>
            </div>

            {/* Simulated Question Prompt for Demo Turn */}
            <div className="w-full space-y-2">
              <label htmlFor="voice-demo-topic" className="block text-xs text-white/75">
                جملة استرشادية لتجربة انتقال الحالة الصوتية:
              </label>
              <input
                id="voice-demo-topic"
                type="text"
                value={voicePromptInput}
                onChange={(e) => setVoicePromptInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-[#A2BAD6]"
              />
            </div>

            {/* Voice Controls */}
            <div className="w-full flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={startListeningCycle}
                disabled={isMuted || voiceStatus === 'listening' || voiceStatus === 'thinking'}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#A2BAD6] hover:bg-[#B4C8DF] disabled:opacity-45 text-[#2C3C4B] font-extrabold text-sm transition-colors"
              >
                <Mic className="w-4 h-4" />
                <span>تحدث مع المعلم</span>
              </button>

              {voiceStatus === 'speaking' && (
                <button
                  type="button"
                  onClick={handleInterruptTutor}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#F7EBD5] hover:bg-[#EFE0C3] text-[#2C3C4B] font-extrabold text-sm transition-colors"
                >
                  <Hand className="w-4 h-4" />
                  <span>مقاطعة المعلم</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-bold transition-colors"
              >
                {isMuted ? <MicOff className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{isMuted ? 'إلغاء الكتم' : 'كتم الصوت'}</span>
              </button>

              <button
                type="button"
                onClick={handleEndVoiceSession}
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl bg-red-500/85 hover:bg-red-500 text-white text-sm font-bold transition-colors"
              >
                <PhoneOff className="w-4 h-4" />
                <span>إنهاء</span>
              </button>
            </div>
          </section>

          {/* Live Transcript Panel */}
          <section className="lg:col-span-6 rounded-3xl bg-white border border-[#2C3C4B]/10 p-6 flex flex-col h-[540px]">
            <div className="pb-4 border-b border-[#2C3C4B]/10 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#2C3C4B]">النص التفاعلي للمحادثة الصوتية</h3>
                <p className="text-xs text-[#2C3C4B]/65">
                  سجل فوري للحوار الصوتي مع إظهار حالات المقاطعة
                </p>
              </div>
              {voiceStatus === 'speaking' && (
                <button
                  type="button"
                  onClick={handleInterruptTutor}
                  className="px-3 py-1.5 rounded-lg bg-[#F7EBD5] text-xs font-bold text-[#2C3C4B]"
                >
                  مقاطعة سريعة
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {transcript.map((entry) => (
                <div
                  key={entry.id}
                  className={`rounded-2xl p-4 border text-sm leading-relaxed ${
                    entry.speaker === 'student'
                      ? 'bg-[#FCFBF8] border-[#2C3C4B]/15'
                      : 'bg-[#F7EBD5]/55 border-[#2C3C4B]/10'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-[#2C3C4B]/65 mb-1">
                    <span>
                      {entry.speaker === 'student' ? 'الطالب' : 'المعلم SPARK'}
                      {entry.interrupted ? ' · مقاطعة أثناء التحدث' : ''}
                    </span>
                    <span>{entry.timestamp}</span>
                  </div>
                  <p className="text-[#2C3C4B]">{entry.text}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
