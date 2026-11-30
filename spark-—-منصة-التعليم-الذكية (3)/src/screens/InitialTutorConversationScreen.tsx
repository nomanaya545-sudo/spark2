import { useState, useRef, useEffect, type FormEvent } from 'react';
import type { MascotMood, StudentMemoryContext } from '@/src/types/spark';
import { buildDailyPlanningSteps } from '@/src/data/demoOnboarding';
import { SparkLogo } from '@/src/components/common/SparkLogo';
import { SparkMascot } from '@/src/components/mascot/SparkMascot';
import { CheckCircle2, Mic, Send, Sparkles } from 'lucide-react';

interface InitialTutorConversationScreenProps {
  context: StudentMemoryContext;
  onCompletePlanning: (answers: Record<string, string>) => void;
}

interface ChatEntry {
  id: string;
  sender: 'tutor' | 'student';
  text: string;
}

export function InitialTutorConversationScreen({
  context,
  onCompletePlanning,
}: InitialTutorConversationScreenProps) {
  const steps = buildDailyPlanningSteps(context);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [inputValue, setInputValue] = useState('');
  const [mood, setMood] = useState<MascotMood>('waving');
  const [isTyping, setIsTyping] = useState(false);
  const [micActivePreview, setMicActivePreview] = useState(false);
  const [finished, setFinished] = useState(false);

  const firstName = context.profile.name.split(' ')[0] || 'صديقي';
  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      id: 'daily-step-0',
      sender: 'tutor',
      text: steps[0].tutorPrompt,
    },
  ]);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const currentStep = steps[stepIndex];

  const submitAnswer = (answerText: string) => {
    const trimmed = answerText.trim();
    if (!trimmed || isTyping || finished || !currentStep) return;

    const updatedAnswers = { ...answers, [currentStep.key]: trimmed };
    setAnswers(updatedAnswers);
    setInputValue('');
    setMicActivePreview(false);
    setMessages((prev) => [
      ...prev,
      { id: `ans-${stepIndex}`, sender: 'student', text: trimmed },
    ]);

    setMood('thinking');
    setIsTyping(true);

    setTimeout(() => {
      const nextIdx = stepIndex + 1;
      if (nextIdx < steps.length) {
        setStepIndex(nextIdx);
        setMessages((prev) => [
          ...prev,
          {
            id: `daily-step-${nextIdx}`,
            sender: 'tutor',
            text: steps[nextIdx].tutorPrompt,
          },
        ]);
        setMood('explaining');
      } else {
        setFinished(true);
        setMood('celebrating');
        setMessages((prev) => [
          ...prev,
          {
            id: 'daily-done',
            sender: 'tutor',
            text: `رائع يا ${firstName}! أعدّتُ لك جدولك الدراسي لهذا اليوم فقط مع مراعاة اختباراتك القادمة والدروس التي تحتاج تركيزاً إضافياً. لنلقِ نظرة على جدول اليوم.`,
          },
        ]);
      }
      setIsTyping(false);
    }, 450);
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitAnswer(inputValue);
  };

  return (
    <div className="min-h-screen bg-[#FCFBF8] text-[#2C3C4B] flex flex-col">
      <header className="w-full max-w-[1000px] mx-auto px-4 sm:px-6 h-20 flex items-center justify-between border-b border-[#2C3C4B]/10">
        <SparkLogo size="sm" />
        <span className="text-xs font-bold text-[#2C3C4B]/70">
          جلسة التخطيط اليومي · مرة واحدة يومياً
        </span>
      </header>

      <main className="flex-1 w-full max-w-[960px] mx-auto px-4 sm:px-6 py-6 flex flex-col">
        {/* ChatGPT-style Clean Conversational Shell */}
        <section className="flex-1 rounded-3xl bg-white border border-[#2C3C4B]/10 flex flex-col min-h-[600px] max-h-[760px] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#2C3C4B]/10 bg-[#F7EBD5]/55 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <SparkMascot mood={mood} size="sm" />
              <div>
                <h1 className="text-base sm:text-lg font-extrabold text-[#2C3C4B]">
                  التخطيط الذكي ليومك الدراسي
                </h1>
                <p className="text-xs text-[#2C3C4B]/70">
                  محادثة تمهيدية يومية بالكتابة أو الصوت (المايكروفون واجهة معاينة أولية)
                </p>
              </div>
            </div>
            {finished && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 shrink-0">
                <CheckCircle2 className="w-4 h-4" />
                <span>جاهز للجدول</span>
              </span>
            )}
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'student' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    m.sender === 'student'
                      ? 'bg-[#2C3C4B] text-white rounded-bl-sm'
                      : 'bg-[#F7EBD5]/70 text-[#2C3C4B] border border-[#2C3C4B]/10 rounded-br-sm'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="rounded-2xl px-4 py-3 bg-[#F7EBD5]/45 text-xs font-semibold text-[#2C3C4B]/70">
                  يرتّب SPARK خطوتك التالية...
                </div>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Bottom Conversational Composer with Text Input, Mic Button & Send Button */}
          <div className="p-4 sm:p-5 border-t border-[#2C3C4B]/10 bg-[#FCFBF8] space-y-3">
            {!finished && currentStep ? (
              <>
                <div className="flex flex-wrap gap-2">
                  {currentStep.quickOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={isTyping}
                      onClick={() => submitAnswer(opt)}
                      className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#A2BAD6]/25 border border-[#2C3C4B]/15 text-xs sm:text-sm font-semibold text-[#2C3C4B] transition-colors text-right"
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                {micActivePreview && (
                  <p className="text-xs font-semibold text-[#2C3C4B]/75 bg-[#A2BAD6]/25 rounded-xl px-3.5 py-2">
                    معاينة زر الصوت: سيتم دعم الإدخال الصوتي الفعلي عند ربط وكيل الصوت مستقبلاً.
                  </p>
                )}

                <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMicActivePreview((v) => !v);
                      setMood((m) => (m === 'listening' ? 'explaining' : 'listening'));
                    }}
                    title="تفاعل صوتي (نموذج أولي)"
                    aria-label="الميكروفون"
                    className={`p-3 rounded-xl border transition-colors shrink-0 ${
                      micActivePreview
                        ? 'bg-[#A2BAD6] text-[#2C3C4B] border-[#2C3C4B]'
                        : 'bg-white text-[#2C3C4B] border-[#2C3C4B]/20 hover:bg-[#F7EBD5]'
                    }`}
                  >
                    <Mic className="w-5 h-5" />
                  </button>

                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={currentStep.inputPlaceholder}
                    className="flex-1 px-4 py-3 rounded-xl border border-[#2C3C4B]/20 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#A2BAD6]"
                  />

                  <button
                    type="submit"
                    disabled={!inputValue.trim() || isTyping}
                    className="px-5 py-3 rounded-xl bg-[#2C3C4B] disabled:opacity-40 text-white hover:bg-[#22303D] transition-colors inline-flex items-center gap-2 text-sm font-bold shrink-0"
                  >
                    <span>إرسال</span>
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#F7EBD5]/70 rounded-2xl p-4 border border-[#2C3C4B]/10">
                <p className="text-sm font-bold text-[#2C3C4B]">
                  جدولك اليومي جاهز للمراجعة والتعديل قبل بدء يومك!
                </p>
                <button
                  type="button"
                  onClick={() => onCompletePlanning(answers)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2C3C4B] hover:bg-[#22303D] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-4 h-4 text-[#F7EBD5]" />
                  <span>عرض جدول اليوم</span>
                </button>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
