import { useState, type FormEvent } from 'react';
import type {
  CurriculumLesson,
  CurriculumSubject,
  CurriculumUnit,
  MascotMood,
  StudentMemoryContext,
} from '@/src/types/spark';
import type { TutorChatMessage, VoiceSessionStatus } from '@/src/services/ai/types';
import { sparkOrchestrator } from '@/src/services/ai/orchestrator';
import { SparkMascot } from '@/src/components/mascot/SparkMascot';
import {
  ClipboardCheck,
  Hand,
  Lightbulb,
  Mic,
  Send,
  Volume2,
} from 'lucide-react';

interface LessonTutorTabProps {
  subject: CurriculumSubject;
  unit: CurriculumUnit;
  lesson: CurriculumLesson;
  context: StudentMemoryContext;
  onSelectLesson: (lessonId: string) => void;
  onStartLessonAssessment: () => void;
}

export function LessonTutorTab({
  subject,
  unit,
  lesson,
  context,
  onSelectLesson,
  onStartLessonAssessment,
}: LessonTutorTabProps) {
  const firstName = context.profile.name.split(' ')[0] || 'صديقي';
  const allLessons = subject.units.flatMap((u) => u.lessons);

  const [interactionMode, setInteractionMode] = useState<'text' | 'voice'>('text');
  const [voiceState, setVoiceState] = useState<VoiceSessionStatus>('idle');
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lessonCompletedView, setLessonCompletedView] = useState(false);

  const [messages, setMessages] = useState<TutorChatMessage[]>([
    {
      id: `init-${lesson.id}`,
      sender: 'tutor',
      text: `أهلاً بك يا ${firstName} في درس «${lesson.title}»!\n${lesson.summary}\n\n${lesson.sections[0]?.body ?? ''}\n\nهل الفكرة واضحة أم تحب أن نبسطها أكثر أو نأخذ مثالاً عليها؟`,
      timestamp: 'بداية الدرس',
      isPrototypeDemo: true,
      suggestedFollowUps: [
        'بسّط لي الفكرة أكثر',
        'أعد شرح النقطة الصعبة',
        'أعطني مثالاً تطبيقياً',
      ],
    },
  ]);

  const sendPrompt = async (promptText: string) => {
    const q = promptText.trim();
    if (!q || isLoading) return;

    setInputValue('');
    setMessages((prev) => [
      ...prev,
      { id: `stu-${Date.now()}`, sender: 'student', text: q, timestamp: 'الآن' },
    ]);
    setIsLoading(true);
    if (interactionMode === 'voice') setVoiceState('thinking');

    const res = await sparkOrchestrator.getExplanationAgent().answerStudentQuestion({
      question: q,
      lesson,
      context,
    });

    setMessages((prev) => [
      ...prev,
      {
        id: `tut-${Date.now()}`,
        sender: 'tutor',
        text: res.replyText,
        timestamp: 'الآن',
        isPrototypeDemo: true,
        suggestedFollowUps: res.followUpSuggestions,
      },
    ]);
    setIsLoading(false);
    if (interactionMode === 'voice') {
      setVoiceState('speaking');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendPrompt(inputValue);
  };

  const handleVoiceMicClick = () => {
    setInteractionMode('voice');
    if (voiceState === 'listening') {
      setVoiceState('idle');
    } else {
      setVoiceState('listening');
      window.setTimeout(() => {
        sendPrompt('بسّط لي الفكرة الأساسية لهذا الدرس');
      }, 1100);
    }
  };

  const handleInterrupt = () => {
    setVoiceState('listening');
    setMessages((prev) => [
      ...prev,
      {
        id: `int-${Date.now()}`,
        sender: 'student',
        text: 'توقف لحظة يا معلم، لدي سؤال حول هذه النقطة!',
        timestamp: 'مقاطعة',
      },
    ]);
  };

  const mascotMood: MascotMood = isLoading
    ? 'thinking'
    : voiceState === 'listening'
    ? 'listening'
    : lessonCompletedView
    ? 'celebrating'
    : 'explaining';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Lesson Context & Supporting Illustration Panel */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="rounded-2xl bg-[#F7EBD5]/75 border border-[#2C3C4B]/10 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#2C3C4B]/65">{unit.title}</span>
            <SparkMascot mood={mascotMood} size="sm" />
          </div>

          <div>
            <label htmlFor="lesson-switcher" className="block text-[11px] font-bold text-[#2C3C4B]/65 mb-1">
              الدرس الحالي (وفق خطتك أو اختيارك):
            </label>
            <select
              id="lesson-switcher"
              value={lesson.id}
              onChange={(e) => {
                setLessonCompletedView(false);
                onSelectLesson(e.target.value);
              }}
              className="w-full px-3 py-2 rounded-xl border border-[#2C3C4B]/15 bg-white text-xs sm:text-sm font-bold text-[#2C3C4B]"
            >
              {allLessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
          </div>

          {lesson.visualDiagramNote && (
            <div className="rounded-xl bg-white border border-[#2C3C4B]/10 p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#2C3C4B]">
                <Lightbulb className="w-4 h-4 text-[#2C3C4B]" />
                <span>توضيح بصري مساعد</span>
              </div>
              <p className="text-xs text-[#2C3C4B]/80 leading-relaxed">
                {lesson.visualDiagramNote}
              </p>
            </div>
          )}

          {lesson.examples[0] && (
            <div className="rounded-xl bg-white border border-[#2C3C4B]/10 p-3.5 space-y-1.5">
              <p className="text-xs font-bold text-[#2C3C4B]">مثال مرجعي سريع</p>
              <p className="text-xs text-[#2C3C4B]/80">{lesson.examples[0].prompt}</p>
              <p className="text-xs font-extrabold text-[#2C3C4B]">
                الحل: {lesson.examples[0].finalAnswer}
              </p>
            </div>
          )}

          {/* Complete Lesson -> Immediately show "ابدأ الاختبارات" */}
          <div className="pt-2 border-t border-[#2C3C4B]/10 space-y-2.5">
            {!lessonCompletedView ? (
              <button
                type="button"
                onClick={() => setLessonCompletedView(true)}
                className="w-full py-2.5 px-4 rounded-xl bg-[#A2BAD6]/45 hover:bg-[#A2BAD6]/70 text-[#2C3C4B] text-xs sm:text-sm font-bold transition-colors"
              >
                أنهيت فهم الدرس، الانتقال للتقييم
              </button>
            ) : (
              <button
                type="button"
                onClick={onStartLessonAssessment}
                className="w-full py-3 px-4 rounded-xl bg-[#2C3C4B] hover:bg-[#22303D] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <ClipboardCheck className="w-4 h-4 text-[#F7EBD5]" />
                <span>ابدأ الاختبارات</span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Conversational Tutor Area (Text + Voice Visual States) */}
      <section className="lg:col-span-8 rounded-3xl bg-white border border-[#2C3C4B]/10 flex flex-col h-[580px] overflow-hidden">
        {/* Top Mode Bar */}
        <div className="px-5 py-3.5 border-b border-[#2C3C4B]/10 bg-[#FCFBF8] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-[#2C3C4B]">
              شرح تفاعلي: {lesson.title}
            </h3>
            <p className="text-[11px] text-[#2C3C4B]/65">
              يمكنك المقاطعة، طلب التبسيط، إعادة نقطة صعبة، أو التبديل بين النص والصوت
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F7EBD5]/60 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setInteractionMode('text');
                setVoiceState('idle');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                interactionMode === 'text' ? 'bg-[#2C3C4B] text-white' : 'text-[#2C3C4B]/75'
              }`}
            >
              نصي
            </button>
            <button
              type="button"
              onClick={() => setInteractionMode('voice')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                interactionMode === 'voice' ? 'bg-[#2C3C4B] text-white' : 'text-[#2C3C4B]/75'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>صوتي</span>
            </button>
          </div>
        </div>

        {/* Voice Visual Status Bar (when in voice mode) */}
        {interactionMode === 'voice' && (
          <div className="px-5 py-2.5 bg-[#2C3C4B] text-white flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold">
              {voiceState === 'listening'
                ? 'حالة الصوت: يستمع للطالب (معاينة واجهة)...'
                : voiceState === 'thinking'
                ? 'حالة الصوت: يفكر المعلم...'
                : voiceState === 'speaking'
                ? 'حالة الصوت: المعلم يشرح صوتياً (يمكنك مقاطعته)'
                : 'حالة الصوت: اضغط الميكروفون للتحدث'}
            </span>
            {voiceState === 'speaking' && (
              <button
                type="button"
                onClick={handleInterrupt}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#F7EBD5] text-[#2C3C4B] font-bold"
              >
                <Hand className="w-3.5 h-3.5" />
                <span>مقاطعة المعلم</span>
              </button>
            )}
          </div>
        )}

        {/* Chat Stream */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m) => (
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
                </div>
              </div>
              {m.sender === 'tutor' && m.suggestedFollowUps && (
                <div className="flex flex-wrap gap-1.5">
                  {m.suggestedFollowUps.map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => sendPrompt(sug)}
                      className="px-3 py-1.5 rounded-lg bg-[#FCFBF8] hover:bg-[#A2BAD6]/30 border border-[#2C3C4B]/15 text-xs font-semibold text-[#2C3C4B]"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {isLoading && (
            <p className="text-xs font-semibold text-[#2C3C4B]/65">يُعد SPARK التوضيح...</p>
          )}
        </div>

        {/* Bottom Composer */}
        <div className="p-4 border-t border-[#2C3C4B]/10 bg-[#FCFBF8] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => sendPrompt('أعطني توضيحاً إضافياً وبسّط الفكرة')}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#2C3C4B]/15 hover:bg-[#F7EBD5]/50 text-xs font-bold"
              >
                بسّط الشرح
              </button>
              <button
                type="button"
                onClick={() => sendPrompt('أعد النقطة الصعبة مرة أخرى')}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#2C3C4B]/15 hover:bg-[#F7EBD5]/50 text-xs font-bold"
              >
                أعد النقطة الصعبة
              </button>
            </div>

            <button
              type="button"
              onClick={onStartLessonAssessment}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#2C3C4B] text-white text-xs font-bold"
            >
              <ClipboardCheck className="w-3.5 h-3.5 text-[#F7EBD5]" />
              <span>ابدأ الاختبارات</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleVoiceMicClick}
              aria-label="الميكروفون"
              title="المحادثة الصوتية (نموذج واجهة)"
              className={`p-3 rounded-xl border transition-colors shrink-0 ${
                voiceState === 'listening'
                  ? 'bg-[#A2BAD6] text-[#2C3C4B] border-[#2C3C4B]'
                  : 'bg-white text-[#2C3C4B] border-[#2C3C4B]/20 hover:bg-[#F7EBD5]'
              }`}
            >
              <Mic className="w-4 h-4" />
            </button>

            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="اسأل عن أي جزء في الدرس أو اطلب مثالاً..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-[#2C3C4B]/20 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#A2BAD6]"
            />

            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="px-4 py-2.5 rounded-xl bg-[#2C3C4B] disabled:opacity-40 text-white text-sm font-bold inline-flex items-center gap-1.5 shrink-0"
            >
              <span>إرسال</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
