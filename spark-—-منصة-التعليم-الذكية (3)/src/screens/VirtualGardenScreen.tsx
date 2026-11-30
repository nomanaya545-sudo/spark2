import type { GardenPlant, RewardTier, StudentMemoryContext } from '@/src/types/spark';
import { Droplets, Flower2, Sparkles, Sprout, Sun } from 'lucide-react';

interface VirtualGardenScreenProps {
  context: StudentMemoryContext;
  onWaterGarden: () => void;
  onPlantSeed: (seedId: string) => void;
  onSimulateInactivity: (days: number) => void;
  onGoToAssessments: () => void;
}

const EXACT_GARDEN_QUOTE =
  'الحديقة ملكك إذا لم يعجبك ما نبت فيها، فاقتلعه من جذوره وازرع شيئًا آخر فحياتك ليست مقبرة للقرارات الخاطئة';

const TIER_LABELS: Record<Exclude<RewardTier, 'none'>, string> = {
  ordinary: 'فاكهة عادية',
  better: 'فاكهة أفضل',
  rare: 'فاكهة نادرة ومميزة',
};

/** Separate cute 3D-styled Garden Companion Character (distinct from SPARK robot mascot) */
function GardenCompanionMascot({ isWilting }: { isWilting: boolean }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className="w-20 h-20 sm:w-24 sm:h-24 shrink-0"
      aria-label="رفيق الحديقة اللطيف"
    >
      <defs>
        <radialGradient id="companionBody" cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#F7EBD5" />
          <stop offset="55%" stopColor="#A2BAD6" />
          <stop offset="100%" stopColor="#2C3C4B" />
        </radialGradient>
      </defs>
      {/* Soft Ground Shadow */}
      <ellipse cx="60" cy="106" rx="28" ry="6" fill="#2C3C4B" fillOpacity="0.14" />
      {/* Sprout Hat / Leaf Crown */}
      <path
        d="M60 28 C58 14, 42 10, 38 18 C42 25, 52 28, 60 28 Z"
        fill="#6A9E74"
        stroke="#2C3C4B"
        strokeWidth="2"
      />
      <path
        d="M60 28 C64 13, 80 12, 83 20 C78 27, 68 29, 60 28 Z"
        fill="#82B68C"
        stroke="#2C3C4B"
        strokeWidth="2"
      />
      {/* Cute 3D Rounded Seed/Sprite Body */}
      <path
        d="M60 26 C84 26, 94 52, 92 75 C90 95, 76 102, 60 102 C44 102, 30 95, 28 75 C26 52, 36 26, 60 26 Z"
        fill="url(#companionBody)"
        stroke="#2C3C4B"
        strokeWidth="2.4"
      />
      {/* Warm Cream Face Patch */}
      <ellipse cx="60" cy="64" rx="22" ry="16" fill="#FCFBF8" fillOpacity="0.92" />
      {/* Friendly Eyes */}
      <circle cx="51" cy="62" r="3.4" fill="#2C3C4B" />
      <circle cx="69" cy="62" r="3.4" fill="#2C3C4B" />
      <circle cx="52.2" cy="60.8" r="1.2" fill="#FFFFFF" />
      <circle cx="70.2" cy="60.8" r="1.2" fill="#FFFFFF" />
      {/* Gentle Smile */}
      {isWilting ? (
        <path
          d="M54 72 Q60 69 66 72"
          fill="none"
          stroke="#2C3C4B"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M53 69 Q60 76 67 69"
          fill="none"
          stroke="#2C3C4B"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}
      {/* Little Sprout Arms */}
      <path
        d="M30 68 Q20 62 22 54"
        fill="none"
        stroke="#2C3C4B"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M90 68 Q100 62 98 54"
        fill="none"
        stroke="#2C3C4B"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PlantIllustration({ plant, vitality }: { plant: GardenPlant; vitality: number }) {
  const isWilting = vitality < 55;
  const leafColor = isWilting ? '#B7A778' : '#6A9E74';
  const fruitColor =
    plant.tier === 'rare'
      ? '#E09F3E'
      : plant.tier === 'better'
      ? '#D96B52'
      : '#A2BAD6';

  return (
    <svg
      viewBox="0 0 120 120"
      className={`w-24 h-24 transition-transform duration-300 ${
        isWilting ? 'rotate-[-4deg]' : ''
      }`}
      aria-hidden="true"
    >
      <path d="M36 92H84L77 112H43L36 92Z" fill="#C79E7B" stroke="#2C3C4B" strokeWidth="2" />
      <rect x="32" y="86" width="56" height="8" rx="4" fill="#B58963" stroke="#2C3C4B" strokeWidth="2" />

      <path
        d={isWilting ? 'M60 86C60 72 68 62 65 46' : 'M60 86V44'}
        stroke="#4B7B54"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />

      <ellipse
        cx="47"
        cy="68"
        rx="12"
        ry="6"
        transform={isWilting ? 'rotate(20 47 68)' : 'rotate(-20 47 68)'}
        fill={leafColor}
        stroke="#2C3C4B"
        strokeWidth="1.5"
      />
      <ellipse
        cx="73"
        cy="62"
        rx="12"
        ry="6"
        transform={isWilting ? 'rotate(-10 73 62)' : 'rotate(20 73 62)'}
        fill={leafColor}
        stroke="#2C3C4B"
        strokeWidth="1.5"
      />

      {plant.stage !== 'seedling' && (
        <g transform={isWilting ? 'translate(5, 4)' : ''}>
          <circle cx="60" cy="36" r="10" fill={fruitColor} stroke="#2C3C4B" strokeWidth="1.5" />
          <circle cx="49" cy="41" r="7" fill={fruitColor} stroke="#2C3C4B" strokeWidth="1.5" />
          <circle cx="71" cy="41" r="7" fill={fruitColor} stroke="#2C3C4B" strokeWidth="1.5" />
          <circle cx="60" cy="38" r="4.5" fill="#F7EBD5" />
        </g>
      )}
    </svg>
  );
}

export function VirtualGardenScreen({
  context,
  onWaterGarden,
  onPlantSeed,
  onSimulateInactivity,
  onGoToAssessments,
}: VirtualGardenScreenProps) {
  const { garden } = context;
  const isWilting = garden.vitality < 55;

  return (
    <div className="space-y-6">
      {/* Header Banner with Separate Garden Companion Character */}
      <section className="rounded-3xl bg-[#F7EBD5]/75 border border-[#2C3C4B]/10 p-6 sm:p-7 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="flex items-start sm:items-center gap-4">
          <GardenCompanionMascot isWilting={isWilting} />
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#2C3C4B]/65">
              رفيق حديقتك الخاصة · المكافآت مرتبطة باجتهادك في التقييمات
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2C3C4B]">
              حديقة الإنجاز الافتراضية
            </h2>
            <p className="text-sm text-[#2C3C4B]/80 max-w-2xl leading-relaxed">
              {isWilting
                ? 'أهلاً بك! تفتقد نباتاتك حضورك اليوم، لكنها تتحسن فوراً بسقيها أو بإنجاز درس جديد — ولا تضيع أي نبتة كسبتها أبداً.'
                : garden.unplantedSeeds.length > 0
                ? `رائع! لديك ${garden.unplantedSeeds.length} بذور/ثمار مكتسبة بانتظار أن تغرسها بيديك في الحديقة.`
                : 'مرحباً بك في حديقتك! أحرز ٦٠٪ فأعلى في تقييمات دروسك لتحصل على بذور وثمار جديدة تزرعها هنا.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onWaterGarden}
            disabled={garden.waterDrops <= 0 && !isWilting}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2C3C4B] hover:bg-[#22303D] disabled:opacity-45 text-white text-sm font-bold transition-colors"
          >
            <Droplets className="w-4 h-4 text-[#A2BAD6]" />
            <span>سقي وتعافي النباتات ({garden.waterDrops})</span>
          </button>

          <button
            type="button"
            onClick={onGoToAssessments}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white border border-[#2C3C4B]/15 hover:bg-[#A2BAD6]/25 text-[#2C3C4B] text-sm font-bold"
          >
            <Flower2 className="w-4 h-4" />
            <span>خض تقييماً لربح ثمار</span>
          </button>
        </div>
      </section>

      {/* Required Inspirational Garden Quote Plaque */}
      <section className="rounded-2xl bg-[#2C3C4B] text-[#F7EBD5] px-6 py-5 border border-[#A2BAD6]/30 text-center space-y-1.5">
        <p className="text-[11px] font-bold text-[#A2BAD6]">حكمة الحديقة</p>
        <blockquote className="text-sm sm:text-base font-bold leading-relaxed">
          «{EXACT_GARDEN_QUOTE}»
        </blockquote>
      </section>

      {/* Earned Unplanted Seeds Section */}
      {garden.unplantedSeeds.length > 0 && (
        <section className="rounded-2xl bg-white border border-[#2C3C4B]/15 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#2C3C4B]" />
            <h3 className="text-lg font-extrabold text-[#2C3C4B]">
              بذور وثمار مكتسبة بانتظار الزراعة ({garden.unplantedSeeds.length})
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {garden.unplantedSeeds.map((seed) => (
              <div
                key={seed.id}
                className="rounded-2xl bg-[#F7EBD5]/55 border border-[#2C3C4B]/12 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <p className="text-xs font-extrabold text-[#2C3C4B]">
                    {TIER_LABELS[seed.tier]}
                  </p>
                  <h4 className="text-base font-bold text-[#2C3C4B]">{seed.name}</h4>
                  <p className="text-xs text-[#2C3C4B]/75">{seed.earnedFrom}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onPlantSeed(seed.id)}
                  className="w-full py-2.5 rounded-xl bg-[#2C3C4B] hover:bg-[#22303D] text-white text-xs sm:text-sm font-bold transition-colors"
                >
                  ازرع في الحديقة الآن
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Garden Status Indicators & Gentle Wilting Simulation */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#2C3C4B]/65">
            <span>حيوية الحديقة</span>
            <Sun className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-[#2C3C4B] tabular-nums">{garden.vitality}%</p>
          <div className="w-full h-2 rounded-full bg-[#F7EBD5] overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                isWilting ? 'bg-amber-600' : 'bg-emerald-700'
              }`}
              style={{ width: `${garden.vitality}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#2C3C4B]/65">
            <span>النباتات المزروعة</span>
            <Sprout className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-[#2C3C4B] tabular-nums">
            {garden.plants.length} نباتات
          </p>
          <p className="text-xs text-[#2C3C4B]/65">آخر رعاية: {garden.lastCareLabel}</p>
        </div>

        <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-5 space-y-2">
          <p className="text-xs font-bold text-[#2C3C4B]">محاكاة الذبول اللطيف والتعافي</p>
          <p className="text-xs text-[#2C3C4B]/70">
            تظهر حالة الذبول اللطيف عند الانقطاع دون حذف أي نبتة مكتسبة:
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSimulateInactivity(5)}
              className="px-3 py-1.5 rounded-lg bg-[#FCFBF8] hover:bg-amber-50 border border-[#2C3C4B]/15 text-xs font-bold text-[#2C3C4B]"
            >
              محاكاة انقطاع
            </button>
            <button
              type="button"
              onClick={onWaterGarden}
              className="px-3 py-1.5 rounded-lg bg-[#A2BAD6]/35 hover:bg-[#A2BAD6]/60 text-xs font-bold text-[#2C3C4B]"
            >
              استئناف وتنشيط
            </button>
          </div>
        </div>
      </div>

      {/* Visual Garden Showcase Grid */}
      <section className="rounded-3xl bg-gradient-to-b from-[#FCFBF8] to-[#F7EBD5]/55 border border-[#2C3C4B]/10 p-6 sm:p-8">
        <h3 className="text-lg font-bold text-[#2C3C4B] mb-5">نباتاتك وثمارك المزروعة</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {garden.plants.map((plant) => (
            <div
              key={plant.id}
              className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-5 flex flex-col items-center text-center gap-3"
            >
              <PlantIllustration plant={plant} vitality={garden.vitality} />
              <div>
                <p className="text-[11px] font-bold text-[#2C3C4B]/65">
                  {TIER_LABELS[plant.tier]}
                </p>
                <h4 className="text-base font-bold text-[#2C3C4B]">{plant.name}</h4>
                <p className="text-xs text-[#2C3C4B]/65 mt-0.5">
                  المرحلة:{' '}
                  {plant.stage === 'blooming'
                    ? 'مزهرة ومثمرة'
                    : plant.stage === 'growing'
                    ? 'في طور النمو'
                    : 'بادرة جديدة'}{' '}
                  · {plant.plantedAt}
                </p>
              </div>
              <p className="text-xs text-[#2C3C4B]/75 bg-[#FCFBF8] rounded-xl p-3 border border-[#2C3C4B]/10 w-full leading-relaxed">
                سبب الاكتساب: {plant.earnedFrom}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
