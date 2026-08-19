import React from 'react';
import { motion } from 'motion/react';
import { RoscoLetter, LetterStatus } from '../types';

interface RoscoCircleProps {
  letters: RoscoLetter[];
  currentIndex: number;
  onLetterClick?: (index: number) => void;
  teamColor?: 'blue' | 'orange';
  size?: number;
  centerContent?: React.ReactNode;
  interactive?: boolean;
}

export const RoscoCircle: React.FC<RoscoCircleProps> = ({
  letters,
  currentIndex,
  onLetterClick,
  teamColor = 'blue',
  size = 460,
  centerContent,
  interactive = true,
}) => {
  const total = letters.length || 27;
  const radius = size * 0.41; // distance from center to letter circle centers
  // Dynamic sizing based on number of letters so 27 letters fit with optimal spacing
  const letterNodeSize = Math.max(28, Math.min(36, Math.floor((2 * Math.PI * radius) / (total * 1.25))));

  const getStatusClasses = (status: LetterStatus, isActive: boolean) => {
    if (isActive) {
      return {
        bg: 'bg-sky-500 border-4 border-white text-white font-black shadow-2xl shadow-sky-500/50 scale-125 z-20 ring-4 ring-sky-400/30',
        border: 'border-white',
      };
    }
    switch (status) {
      case 'correct':
        return {
          bg: 'bg-emerald-500 border-2 border-white text-white font-bold shadow-lg shadow-emerald-500/20',
          border: 'border-white',
        };
      case 'incorrect':
        return {
          bg: 'bg-rose-500 border-2 border-white text-white font-bold shadow-lg shadow-rose-500/20',
          border: 'border-white',
        };
      case 'passed':
        return {
          bg: teamColor === 'orange'
            ? 'bg-amber-600 border-2 border-amber-200 text-white font-bold shadow-md shadow-amber-600/20'
            : 'bg-sky-600 border-2 border-sky-200 text-white font-bold shadow-md shadow-sky-600/20',
          border: 'border-sky-200',
        };
      case 'pending':
      default:
        return {
          bg: teamColor === 'orange'
            ? 'bg-slate-800 border border-slate-700 text-slate-300 font-bold hover:border-slate-500'
            : 'bg-slate-700 border border-slate-600 text-slate-100 font-bold hover:border-slate-500',
          border: 'border-slate-600',
        };
    }
  };

  return (
    <div
      id="rosco-wheel-container"
      className="relative flex items-center justify-center select-none"
      style={{ width: `${size}px`, height: `${size}px` }}
    >
      {/* Ambient background glow ring */}
      <div
        className={`absolute rounded-full pointer-events-none opacity-20 blur-2xl ${
          teamColor === 'orange' ? 'bg-orange-500' : 'bg-blue-600'
        }`}
        style={{
          width: `${size * 0.85}px`,
          height: `${size * 0.85}px`,
        }}
      />

      {/* Decorative Outer Guide Ring */}
      <svg
        className="absolute inset-0 pointer-events-none"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={teamColor === 'orange' ? 'rgba(249, 115, 22, 0.18)' : 'rgba(59, 130, 246, 0.18)'}
          strokeWidth="3"
          strokeDasharray="4 6"
        />
      </svg>

      {/* Letters placed in Circle */}
      {letters.map((item, index) => {
        // -PI/2 aligns the first letter (A) at 12 o'clock (top center)
        const angle = (index / total) * 2 * Math.PI - Math.PI / 2;
        const x = size / 2 + radius * Math.cos(angle) - letterNodeSize / 2;
        const y = size / 2 + radius * Math.sin(angle) - letterNodeSize / 2;

        const isActive = index === currentIndex;
        const { bg } = getStatusClasses(item.status, isActive);

        return (
          <motion.button
            key={`${item.letter}-${index}`}
            id={`rosco-letter-${item.letter}`}
            type="button"
            onClick={() => interactive && onLetterClick && onLetterClick(index)}
            disabled={!interactive}
            whileHover={interactive ? { scale: 1.15 } : undefined}
            whileTap={interactive ? { scale: 0.95 } : undefined}
            animate={isActive ? { scale: [1, 1.14, 1] } : {}}
            transition={isActive ? { repeat: Infinity, duration: 1.6 } : { duration: 0.2 }}
            className={`absolute flex items-center justify-center rounded-full transition-colors cursor-pointer ${bg}`}
            style={{
              left: `${x}px`,
              top: `${y}px`,
              width: `${letterNodeSize}px`,
              height: `${letterNodeSize}px`,
              fontSize: `${Math.max(14, Math.floor(letterNodeSize * 0.44))}px`,
            }}
            title={`${item.letter}: ${item.type === 'starts_with' ? 'Empieza por' : 'Contiene'} (${item.status})`}
          >
            {item.letter}
          </motion.button>
        );
      })}

      {/* Center Spotlight Container */}
      <div
        id="rosco-center-spotlight"
        className="absolute flex flex-col items-center justify-center text-center p-4"
        style={{
          width: `${size * 0.62}px`,
          height: `${size * 0.62}px`,
        }}
      >
        {centerContent}
      </div>
    </div>
  );
};
