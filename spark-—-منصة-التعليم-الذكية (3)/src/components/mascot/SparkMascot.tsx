import type { MascotMood } from '@/src/types/spark';
import { motion } from 'motion/react';

interface SparkMascotProps {
  mood?: MascotMood;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  caption?: string;
  className?: string;
}

const SIZE_MAP = {
  sm: 64,
  md: 96,
  lg: 136,
  xl: 180,
};

export function SparkMascot({
  mood = 'waving',
  size = 'md',
  caption,
  className = '',
}: SparkMascotProps) {
  const px = SIZE_MAP[size];

  const isListening = mood === 'listening';
  const isThinking = mood === 'thinking';
  const isExplaining = mood === 'explaining';
  const isCelebrating = mood === 'celebrating';
  const isWaving = mood === 'waving';

  return (
    <div className={`inline-flex flex-col items-center gap-2 ${className}`}>
      <motion.div
        animate={
          isCelebrating
            ? { y: [0, -6, 0] }
            : isThinking
            ? { rotate: [0, -1.5, 1.5, 0] }
            : { y: [0, -3, 0] }
        }
        transition={{
          duration: isCelebrating ? 1.4 : 3.4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{ width: px, height: px }}
        className="relative flex items-center justify-center select-none"
        aria-label="المعلم الافتراضي SPARK"
      >
        <svg
          viewBox="0 0 180 180"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-sm"
        >
          <defs>
            <linearGradient id="sparkBodyGrad" x1="40" y1="30" x2="140" y2="165" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#B8CDE4" />
              <stop offset="55%" stopColor="#A2BAD6" />
              <stop offset="100%" stopColor="#85A1C3" />
            </linearGradient>
            <linearGradient id="sparkCreamGrad" x1="60" y1="90" x2="120" y2="155" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FBF4E7" />
              <stop offset="100%" stopColor="#F7EBD5" />
            </linearGradient>
            <linearGradient id="sparkVisorGrad" x1="52" y1="38" x2="128" y2="88" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#35485A" />
              <stop offset="100%" stopColor="#212E3A" />
            </linearGradient>
            <radialGradient id="sparkGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFE8B5" stopOpacity="0.95" />
              <stop offset="65%" stopColor="#F7EBD5" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#F7EBD5" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft ground shadow */}
          <ellipse cx="90" cy="166" rx="34" ry="6" fill="#2C3C4B" fillOpacity="0.1" />

          {/* Listening aura rings */}
          {isListening && (
            <>
              <motion.circle
                cx="90"
                cy="62"
                r="46"
                stroke="#A2BAD6"
                strokeWidth="2"
                strokeDasharray="6 6"
                animate={{ scale: [1, 1.09, 1], opacity: [0.65, 0.2, 0.65] }}
                transition={{ duration: 1.8, repeat: Infinity }}
              />
              <motion.circle
                cx="90"
                cy="62"
                r="55"
                stroke="#2C3C4B"
                strokeOpacity="0.15"
                strokeWidth="1.5"
                animate={{ scale: [1, 1.12, 1], opacity: [0.4, 0.1, 0.4] }}
                transition={{ duration: 2.2, repeat: Infinity }}
              />
            </>
          )}

          {/* Top spark antenna */}
          <rect x="87" y="14" width="6" height="14" rx="3" fill="#2C3C4B" />
          <motion.circle
            cx="90"
            cy="12"
            r="6"
            fill={isThinking || isCelebrating ? '#F5C469' : '#F7EBD5'}
            stroke="#2C3C4B"
            strokeWidth="2"
            animate={
              isThinking || isCelebrating
                ? { scale: [1, 1.22, 1] }
                : { scale: [1, 1.06, 1] }
            }
            transition={{ duration: 1.4, repeat: Infinity }}
          />

          {/* Left Arm */}
          <motion.g
            style={{ transformOrigin: '52px 106px' }}
            animate={
              isWaving
                ? { rotate: [-12, 20, -10, 18, -12] }
                : isCelebrating
                ? { rotate: [28, 42, 28] }
                : isExplaining
                ? { rotate: [12, 22, 12] }
                : { rotate: 0 }
            }
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="51" cy="106" r="8" fill="#F7EBD5" stroke="#2C3C4B" strokeWidth="2.5" />
            <rect x="26" y="99" width="24" height="15" rx="7.5" fill="url(#sparkBodyGrad)" stroke="#2C3C4B" strokeWidth="2.5" />
            <circle cx="24" cy="106" r="7" fill="#F7EBD5" stroke="#2C3C4B" strokeWidth="2.5" />
          </motion.g>

          {/* Right Arm */}
          <motion.g
            style={{ transformOrigin: '128px 106px' }}
            animate={
              isCelebrating
                ? { rotate: [-28, -42, -28] }
                : isExplaining
                ? { rotate: [-14, -4, -14] }
                : { rotate: 0 }
            }
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="129" cy="106" r="8" fill="#F7EBD5" stroke="#2C3C4B" strokeWidth="2.5" />
            <rect x="130" y="99" width="24" height="15" rx="7.5" fill="url(#sparkBodyGrad)" stroke="#2C3C4B" strokeWidth="2.5" />
            <circle cx="156" cy="106" r="7" fill="#F7EBD5" stroke="#2C3C4B" strokeWidth="2.5" />
          </motion.g>

          {/* Legs */}
          <rect x="66" y="142" width="16" height="19" rx="8" fill="url(#sparkBodyGrad)" stroke="#2C3C4B" strokeWidth="2.5" />
          <rect x="98" y="142" width="16" height="19" rx="8" fill="url(#sparkBodyGrad)" stroke="#2C3C4B" strokeWidth="2.5" />
          <rect x="62" y="153" width="22" height="10" rx="5" fill="#F7EBD5" stroke="#2C3C4B" strokeWidth="2.5" />
          <rect x="96" y="153" width="22" height="10" rx="5" fill="#F7EBD5" stroke="#2C3C4B" strokeWidth="2.5" />

          {/* Streamlined Rounded Torso */}
          <rect x="52" y="94" width="76" height="54" rx="26" fill="url(#sparkBodyGrad)" stroke="#2C3C4B" strokeWidth="2.5" />
          <path
            d="M66 105C66 100.582 69.5817 97 74 97H106C110.418 97 114 100.582 114 105V125C114 134.389 106.389 142 97 142H83C73.6112 142 66 134.389 66 125V105Z"
            fill="url(#sparkCreamGrad)"
            stroke="#2C3C4B"
            strokeOpacity="0.2"
            strokeWidth="1.5"
          />

          {/* Glowing Spark Emblem on Chest */}
          <circle cx="90" cy="119" r="14" fill="url(#sparkGlow)" />
          <motion.path
            d="M90 109L93 116L100 119L93 122L90 129L87 122L80 119L87 116L90 109Z"
            fill="#F5C469"
            stroke="#2C3C4B"
            strokeWidth="1.4"
            strokeLinejoin="round"
            animate={{ scale: [1, 1.12, 1], opacity: [0.9, 1, 0.9] }}
            transition={{ duration: 2.2, repeat: Infinity }}
            style={{ transformOrigin: '90px 119px' }}
          />

          {/* Neck */}
          <rect x="80" y="86" width="20" height="10" rx="4" fill="#2C3C4B" />

          {/* Rounded Head */}
          <rect x="42" y="26" width="96" height="64" rx="28" fill="url(#sparkBodyGrad)" stroke="#2C3C4B" strokeWidth="2.5" />

          {/* Ear Speakers */}
          <rect x="35" y="47" width="9" height="22" rx="4.5" fill="#F7EBD5" stroke="#2C3C4B" strokeWidth="2.5" />
          <rect x="136" y="47" width="9" height="22" rx="4.5" fill="#F7EBD5" stroke="#2C3C4B" strokeWidth="2.5" />

          {/* Dark Navy Visor */}
          <rect x="52" y="36" width="76" height="44" rx="18" fill="url(#sparkVisorGrad)" />

          {/* Friendly Eyes based on Mood */}
          {isCelebrating ? (
            <>
              <path d="M65 59C68 53 74 53 77 59" stroke="#F7EBD5" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M103 59C106 53 112 53 115 59" stroke="#F7EBD5" strokeWidth="3.5" strokeLinecap="round" />
            </>
          ) : isThinking ? (
            <>
              <circle cx="71" cy="56" r="6" fill="#F7EBD5" />
              <circle cx="73" cy="54" r="2.2" fill="#2C3C4B" />
              <path d="M102 56H114" stroke="#F7EBD5" strokeWidth="3.5" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="71" cy="57" r="6.5" fill="#F7EBD5" />
              <circle cx="72" cy="57" r="2.6" fill="#2C3C4B" />
              <circle cx="73.5" cy="55" r="1.1" fill="#FFFFFF" />

              <circle cx="109" cy="57" r="6.5" fill="#F7EBD5" />
              <circle cx="110" cy="57" r="2.6" fill="#2C3C4B" />
              <circle cx="111.5" cy="55" r="1.1" fill="#FFFFFF" />
            </>
          )}

          {/* Expressive gentle smile */}
          {isListening ? (
            <circle cx="90" cy="69" r="3.5" fill="#A2BAD6" />
          ) : (
            <path
              d="M82 68C85.5 72 94.5 72 98 68"
              stroke="#A2BAD6"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          )}

          {/* Celebrating little spark stars */}
          {isCelebrating && (
            <>
              <path d="M26 32L28 37L33 39L28 41L26 46L24 41L19 39L24 37L26 32Z" fill="#F5C469" />
              <path d="M154 28L156 32L160 34L156 36L154 40L152 36L148 34L152 32L154 28Z" fill="#A2BAD6" />
            </>
          )}
        </svg>
      </motion.div>

      {caption && (
        <p className="text-xs font-medium text-[#2C3C4B]/75 text-center max-w-[220px]">
          {caption}
        </p>
      )}
    </div>
  );
}
