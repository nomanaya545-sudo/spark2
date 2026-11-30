interface SparkLogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'horizontal' | 'stacked';
  surface?: 'light' | 'dark';
  showWordmark?: boolean;
}

export function SparkLogo({
  size = 'md',
  variant = 'horizontal',
  surface = 'light',
  showWordmark = true,
}: SparkLogoProps) {
  const iconDim = size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  const textHeight = size === 'sm' ? 'h-4' : size === 'lg' ? 'h-6' : 'h-5';

  const primaryLetterFill = surface === 'dark' ? '#F7EBD5' : '#2C3C4B';
  const darkLobeFill = '#2C3C4B';
  const blueLobeFill = '#A2BAD6';
  const creamStarFill = '#F7EBD5';

  return (
    <div
      className={`inline-flex ${
        variant === 'stacked' ? 'flex-col items-center gap-2' : 'items-center gap-2.5'
      } shrink-0 select-none`}
      aria-label="شعار SPARK"
    >
      {/* Official 4-lobe geometric emblem adapted to SPARK's 3 official colors (#A2BAD6, #F7EBD5, #2C3C4B) */}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconDim} shrink-0`}
        aria-hidden="true"
      >
        {/* Top-Right & Bottom-Left Lobes (Dark Navy #2C3C4B & Warm Cream #F7EBD5 highlight) */}
        <path
          d="M60 12C71 12 80 20 80 31C80 37 76 42 71 44C77 40 86 38 94 42C104 47 109 58 105 68C101 77 91 81 82 78C76 76 72 70 70 64C70 50 66 35 60 12Z"
          fill={blueLobeFill}
          stroke={darkLobeFill}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M60 108C49 108 40 100 40 89C40 83 44 78 49 76C43 80 34 82 26 78C16 73 11 62 15 52C19 43 29 39 38 42C44 44 48 50 50 56C50 70 54 85 60 108Z"
          fill={creamStarFill}
          stroke={darkLobeFill}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Top-Left & Bottom-Right Interlocking Lobes */}
        <path
          d="M60 12C49 12 40 20 40 31C40 37 44 42 49 44C43 40 34 38 26 42C16 47 11 58 15 68C19 77 29 81 38 78C44 76 48 70 50 64C50 50 54 35 60 12Z"
          fill={darkLobeFill}
          fillOpacity="0.92"
        />
        <path
          d="M60 108C71 108 80 100 80 89C80 83 76 78 71 76C77 80 86 82 94 78C104 73 109 62 105 52C101 43 91 39 82 42C76 44 72 50 70 56C70 70 66 85 60 108Z"
          fill={blueLobeFill}
          stroke={darkLobeFill}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Central Diamond Cavity */}
        <path
          d="M60 35C64 49 71 56 85 60C71 64 64 71 60 85C56 71 49 64 35 60C49 56 56 49 60 35Z"
          fill={darkLobeFill}
        />

        {/* Central 4-Pointed Spark Star */}
        <path
          d="M60 39L64.8 55.2L81 60L64.8 64.8L60 81L55.2 64.8L39 60L55.2 55.2L60 39Z"
          fill={creamStarFill}
          stroke={blueLobeFill}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>

      {/* Official Wide Geometric SPARK Wordmark with 4-point Spark inside A */}
      {showWordmark && (
        <svg
          viewBox="0 0 184 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`${textHeight} w-auto`}
          aria-hidden="true"
        >
        {/* S */}
        <path
          d="M6 27H24C27.5 27 29.5 25 29.5 22C29.5 19 27.5 17.5 24 17.5H12.5C9.5 17.5 7.5 15.8 7.5 13C7.5 10.2 9.5 8.5 12.5 8.5H29"
          stroke={primaryLetterFill}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* P */}
        <path
          d="M40 28V8.5H56.5C60.5 8.5 63 11 63 14.5C63 18 60.5 20.5 56.5 20.5H40"
          stroke={primaryLetterFill}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* A with Spark Star */}
        <path
          d="M72 28L85 8.5L98 28"
          stroke={primaryLetterFill}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M85 16.5L87.3 21.7L92.5 24L87.3 26.3L85 31.5L82.7 26.3L77.5 24L82.7 21.7L85 16.5Z"
          fill="#A2BAD6"
          stroke={darkLobeFill}
          strokeWidth="1"
        />
        {/* R */}
        <path
          d="M108 28V8.5H125C129 8.5 131.5 11 131.5 14.5C131.5 18 129 20.2 125 20.2H108M121.5 20.5L131.5 28"
          stroke={primaryLetterFill}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* K */}
        <path
          d="M144 8.5V28M165 8.5L147 18.5L166 28"
          stroke={primaryLetterFill}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        </svg>
      )}
    </div>
  );
}
