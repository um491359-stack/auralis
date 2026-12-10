'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface TimerDisplayProps {
  time: string;
  phase: 'focus' | 'shortBreak' | 'longBreak';
  isRunning: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function TimerDisplay({ time, phase, isRunning, size = 'xl' }: TimerDisplayProps) {
  const sizes = {
    sm: 'text-3xl md:text-4xl',
    md: 'text-5xl md:text-6xl lg:text-7xl',
    lg: 'text-7xl md:text-8xl lg:text-9xl',
    xl: 'text-8xl md:text-9xl lg:text-[12rem]',
  };

  const phaseLabels = {
    focus: 'Focus',
    shortBreak: 'Break',
    longBreak: 'Long Break',
  };

  const phaseColors = {
    focus: 'text-aurora-violet',
    shortBreak: 'text-lucid-cyan',
    longBreak: 'text-velvet-rose',
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <motion.span
        className={cn(
          'font-mono tabular-nums font-light tracking-tight',
          'transition-colors duration-300',
          phaseColors[phase],
          sizes[size]
        )}
        animate={{ scale: isRunning ? 1.005 : 1 }}
        transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
      >
        {time}
      </motion.span>

      <motion.span
        className={cn(
          'font-serif text-lg md:text-xl font-medium',
          'text-text-muted',
          phaseColors[phase]
        )}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
      >
        {phaseLabels[phase]}
      </motion.span>
    </div>
  );
}