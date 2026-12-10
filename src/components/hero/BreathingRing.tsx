'use client';

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface BreathingRingProps {
  progress: number;
  phase: 'focus' | 'shortBreak' | 'longBreak';
  isRunning: boolean;
  size?: number;
  strokeWidth?: number;
}

export function BreathingRing({
  progress,
  phase,
  isRunning,
  size = 280,
  strokeWidth = 8,
}: BreathingRingProps) {
  const reducedMotion = useReducedMotion();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const breathingScale = useMotionValue(1);
  const breathingOpacity = useMotionValue(0.6);
  const progressMotion = useMotionValue(progress);

  const scaleSpring = useSpring(breathingScale, {
    stiffness: 60,
    damping: 15,
    mass: 1,
  });

  const opacitySpring = useSpring(breathingOpacity, {
    stiffness: 60,
    damping: 15,
    mass: 1,
  });

  const phaseColors = {
    focus: { primary: '#8B5CF6', secondary: '#A78BFA', glow: 'rgba(139, 92, 246, 0.4)' },
    shortBreak: { primary: '#22D3EE', secondary: '#67E8F9', glow: 'rgba(34, 211, 238, 0.4)' },
    longBreak: { primary: '#FB7185', secondary: '#FDA4AF', glow: 'rgba(251, 113, 133, 0.4)' },
  };

  const colors = phaseColors[phase];

  if (!reducedMotion && isRunning) {
    breathingScale.set(1.02);
    breathingOpacity.set(1);
  } else {
    breathingScale.set(1);
    breathingOpacity.set(0.6);
  }

  // Update progress motion value when progress prop changes
  progressMotion.set(progress);

  const strokeDashoffset = useTransform(progressMotion, [0, 1], [circumference, 0]);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="8" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colors.primary} />
            <stop offset="100%" stopColor={colors.secondary} />
          </linearGradient>
        </defs>

        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={strokeWidth}
        />

        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#ringGradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{
            transformOrigin: 'center',
            scale: reducedMotion ? 1 : scaleSpring,
            opacity: reducedMotion ? 1 : opacitySpring,
            filter: isRunning ? 'url(#glow)' : 'none',
          }}
          transition={{ duration: reducedMotion ? 0 : 0.8, ease: [0.2, 0, 0, 1] }}
        />

        {isRunning && !reducedMotion && (
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius * 1.15}
            fill="none"
            stroke={colors.glow}
            strokeWidth={strokeWidth * 1.5}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="animate-pulse-ring"
            style={{
              animation: 'pulse-ring 2s ease-in-out infinite',
              filter: 'blur(4px)',
            }}
          />
        )}
      </svg>

      <motion.div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{
          transform: reducedMotion ? 'scale(1)' : scaleSpring,
        }}
      >
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle at center, ${colors.glow} 0%, transparent 70%)`,
            opacity: isRunning ? 0.15 : 0,
            filter: 'blur(60px)',
          }}
          animate={{ scale: isRunning ? [1, 1.1, 1] : 1 }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>
    </div>
  );
}