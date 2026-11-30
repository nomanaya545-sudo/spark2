import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { SparkLogo } from '@/src/components/common/SparkLogo';
import { SparkMascot } from '@/src/components/mascot/SparkMascot';
import {
  ArrowLeft,
  BookOpen,
  BotMessageSquare,
  CalendarCheck2,
  FlaskConical,
  Flower2,
  Gamepad2,
  Newspaper,
} from 'lucide-react';

interface WelcomeScreenProps {
  onStartNow: () => void;
  onLogin: () => void;
  onOpenNews: () => void;
}

interface InteractiveIconItem {
  id: string;
  label: string;
  shortInfo: string;
  icon: typeof BotMessageSquare;
}

const INTERACTIVE_ICONS: InteractiveIconItem[] = [
  {
    id: 'tutor',
    label: 'معلمك الذكي',
    shortInfo: 'يشرح لك الدرس بأسلوب مبسط ويجيب عن أسئلتك بالصوت والنص.',
    icon: BotMessageSquare,
  },
  {
    id: 'plan',
    label: 'جدولك اليومي',
    shortInfo: 'ينظم وقت مذاكرتك حسب اختباراتك ودروسك المتبقية.',
    icon: CalendarCheck2,
  },
  {
    id: 'book',
    label: 'الكتاب الدراسي',
    shortInfo: 'وحدات ودروس المنهج اليمني منظمة للقراءة بوضوح.',
    icon: BookOpen,
  },
  {
    id: 'games',
    label: 'ألعاب وأنشطة',
    shortInfo: 'تمارين وألغاز ممتعة داخل كل مادة لتثبيت الفهم.',
    icon: Gamepad2,
  },
  {
    id: 'lab',
    label: 'المختبر العلمي',
    shortInfo: 'استكشاف تجارب العلوم والفيزياء والكيمياء والأحياء.',
    icon: FlaskConical,
  },
  {
    id: 'garden',
    label: 'حديقتك الخاصة',
    shortInfo: 'ازرع بذور إنجازاتك وشاهد ثمار اجتهادك تنمو كل يوم.',
    icon: Flower2,
  },
];

export function WelcomeScreen({
  onStartNow,
  onLogin,
  onOpenNews,
}: WelcomeScreenProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [activeIconId, setActiveIconId] = useState<string | null>(null);
  const iconsContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutsideTap = (e: TouchEvent | MouseEvent) => {
      if (
        iconsContainerRef.current &&
        !iconsContainerRef.current.contains(e.target as Node)
      ) {
        setActiveIconId(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideTap);
    document.addEventListener('touchstart', handleOutsideTap);
    return () => {
      document.removeEventListener('mousedown', handleOutsideTap);
      document.removeEventListener('touchstart', handleOutsideTap);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#FCFBF8] text-[#2C3C4B] flex flex-col">
      {/* Clean 3-zone Top Bar */}
      <header className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6 border-b border-[#2C3C4B]/8">
        <SparkLogo size="md" />

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenNews}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F7EBD5] hover:bg-[#EDE0C3] text-xs sm:text-sm font-bold text-[#2C3C4B] transition-colors whitespace-nowrap shrink-0"
          >
            <Newspaper className="w-4 h-4" />
            <span>جديد المنصة والأخبار</span>
          </button>

          <button
            type="button"
            onClick={onLogin}
            className="px-4 py-2 rounded-xl border border-[#2C3C4B]/20 bg-white hover:bg-[#A2BAD6]/25 text-xs sm:text-sm font-bold text-[#2C3C4B] transition-colors whitespace-nowrap shrink-0"
          >
            تسجيل الدخول
          </button>
        </div>
      </header>

      {/* Main Visual Hero — Light, concise, attractive for younger students */}
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 flex flex-col justify-center gap-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Concise Greeting + Interactive Animated Icons */}
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs sm:text-sm font-bold text-[#2C3C4B]/65">
              الصفوف ١ – ١٢ · المنهج الدراسي اليمني
            </p>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#2C3C4B] leading-[1.3] max-w-xl">
              تعلّم بذكاء ومرح مع صديقك <span dir="ltr">SPARK</span>
            </h1>

            <p className="text-base sm:text-lg text-[#2C3C4B]/80 max-w-lg">
              معلمك الافتراضي اليومي لدروسك واختباراتك وحديقة إنجازاتك.
            </p>

            {/* Primary Entry Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartNow}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#2C3C4B] hover:bg-[#22303D] text-white font-bold text-base shadow-sm transition-colors whitespace-nowrap shrink-0"
              >
                <span>ابدأ رحلتك الآن</span>
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenNews}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white border border-[#2C3C4B]/15 hover:bg-[#F7EBD5]/60 text-[#2C3C4B] font-bold text-sm sm:text-base transition-colors whitespace-nowrap shrink-0"
              >
                <Newspaper className="w-4 h-4" />
                <span>جديد المنصة والأخبار</span>
              </button>
            </div>

            {/* Interactive Animated Icons (Hover on Desktop, Tap on Mobile) */}
            <div ref={iconsContainerRef} className="pt-4 space-y-3">
              <p className="text-xs font-bold text-[#2C3C4B]/60">
                مرّر أو المس الأيقونات لاكتشاف عالم SPARK:
              </p>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {INTERACTIVE_ICONS.map((item, idx) => {
                  const IconComp = item.icon;
                  const isActive = activeIconId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="relative"
                      onMouseEnter={() => setActiveIconId(item.id)}
                      onMouseLeave={() => setActiveIconId((cur) => (cur === item.id ? null : cur))}
                    >
                      <motion.button
                        type="button"
                        onClick={() =>
                          setActiveIconId((cur) => (cur === item.id ? null : item.id))
                        }
                        animate={{ y: [0, -4, 0] }}
                        transition={{
                          duration: 2.8,
                          delay: idx * 0.2,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        whileHover={{ scale: 1.06 }}
                        whileTap={{ scale: 0.96 }}
                        className={`w-full rounded-2xl p-3.5 border flex flex-col items-center gap-2 transition-colors ${
                          isActive
                            ? 'bg-[#2C3C4B] text-white border-[#2C3C4B] shadow-sm'
                            : 'bg-white text-[#2C3C4B] border-[#2C3C4B]/12 hover:bg-[#F7EBD5]/70'
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            isActive
                              ? 'bg-[#A2BAD6] text-[#2C3C4B]'
                              : 'bg-[#F7EBD5] text-[#2C3C4B]'
                          }`}
                        >
                          <IconComp className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-bold whitespace-nowrap">
                          {item.label}
                        </span>
                      </motion.button>

                      {isActive && (
                        <div
                          role="tooltip"
                          className="absolute z-20 bottom-full mb-2 right-1/2 translate-x-1/2 w-52 rounded-2xl bg-[#2C3C4B] text-[#F7EBD5] p-3 text-xs leading-relaxed shadow-lg pointer-events-none"
                        >
                          <p className="font-bold text-white mb-0.5">{item.label}</p>
                          <p>{item.shortInfo}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3D Robot Mascot Visual Showcase */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <div className="w-full rounded-3xl bg-[#F7EBD5]/80 border border-[#2C3C4B]/10 p-6 sm:p-8 flex flex-col items-center justify-center gap-4">
              <div className="w-full aspect-square max-w-[330px] rounded-2xl overflow-hidden bg-[#F7EBD5] border border-[#2C3C4B]/10 flex items-center justify-center">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/spark_robot_hero_1795687140516.jpg"
                    alt="روبوت SPARK التعليمي"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <SparkMascot mood="waving" size="xl" />
                )}
              </div>
              <p className="text-sm font-bold text-[#2C3C4B] text-center">
                أهلاً بك! هيا نخطط يومك الدراسي معاً
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
