'use client';

import { motion } from 'framer-motion';
import { useTimer } from '@/hooks/useTimer';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { BreathingRing } from './BreathingRing';
import { TimerDisplay } from './TimerDisplay';
import { TimerControls } from './TimerControls';
import { ZenModeToggle } from './ZenModeToggle';
import { cn } from '@/lib/utils';

export function Hero() {
  const {
    phase,
    timeRemaining,
    totalTime,
    isRunning,
    currentSession,
    completedSessions,
    formattedTime,
    start,
    pause,
    reset,
    skipPhase,
  } = useTimer();

  const progress = totalTime > 0 ? 1 - timeRemaining / totalTime : 0;

  useKeyboardShortcuts();

  const handleStart = () => {
    if (!isRunning) start();
  };

  const handlePause = () => {
    if (isRunning) pause();
  };

  const handleReset = () => reset();

  const handleSkip = () => skipPhase();

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.2, 0, 0, 1] }}
      className={cn(
        'relative flex flex-col items-center justify-center',
        'min-h-[60vh] px-4 py-12',
        'z-[10]'
      )}
    >
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-full h-full max-w-[400px] max-h-[400px] rounded-full bg-gradient-to-r from-aurora-violet/10 via-transparent to-lucid-cyan/10 blur-[100px]" />
      </div>

      <div className="relative z-10 w-full max-w-2xl">
        <div className="flex items-center justify-between mb-8">
          <motion.h1
            className="font-serif text-3xl md:text-4xl font-semibold text-text-primary text-balance"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
          >
            Auralis
          </motion.h1>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <ZenModeToggle />
          </motion.div>
        </div>

        <BreathingRing
          progress={progress}
          phase={phase}
          isRunning={isRunning}
          size={320}
          strokeWidth={10}
        />

        <TimerDisplay
          time={formattedTime}
          phase={phase}
          isRunning={isRunning}
          size="xl"
        />

        <TimerControls
          isRunning={isRunning}
          onStart={handleStart}
          onPause={handlePause}
          onReset={handleReset}
          onSkip={handleSkip}
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="mt-12 flex items-center justify-center gap-8 text-text-muted text-sm"
        >
          <div className="flex items-center gap-2">
            <span className="font-mono text-text-primary">{currentSession}</span>
            <span>/</span>
            <span className="font-mono">{completedSessions + currentSession}</span>
            <span className="ml-1">sessions</span>
          </div>
          <div className="w-px h-6 bg-white/10" />
          <div className="flex items-center gap-2">
            <span className="font-mono text-text-primary">{completedSessions}</span>
            <span>completed</span>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}