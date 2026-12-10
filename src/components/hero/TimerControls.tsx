'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, SkipForward, Settings } from 'lucide-react';
import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useTimerStore } from '@/stores/timerStore';
import { TIMER_PRESETS } from '@/types';

interface TimerControlsProps {
  isRunning: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onSkip: () => void;
}

export function TimerControls({
  isRunning,
  onStart,
  onPause,
  onReset,
  onSkip,
}: TimerControlsProps) {
  const { preset, setPreset, customFocusMinutes, setCustomFocusMinutes } = useTimerStore();
  const [showPresets, setShowPresets] = React.useState(false);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="lg"
          onClick={onReset}
          className="w-14 h-14 rounded-full"
          aria-label="Reset timer"
        >
          <RotateCcw className="w-6 h-6" />
        </Button>

        <motion.button
          onClick={isRunning ? onPause : onStart}
          className={cn(
            'relative w-20 h-20 md:w-24 md:h-24 rounded-full',
            'flex items-center justify-center transition-all duration-300',
            'bg-gradient-to-br from-aurora-violet to-lucid-cyan',
            'shadow-aurora-violet hover:shadow-[0_0_60px_rgba(139,92,246,0.5)]',
            'focus-ring',
            isRunning ? 'hover:scale-105 active:scale-95' : 'hover:scale-105 active:scale-95'
          )}
          whileTap={{ scale: 0.95 }}
          aria-label={isRunning ? 'Pause' : 'Start'}
        >
          <motion.div
            className="absolute inset-0 rounded-full bg-gradient-to-br from-aurora-violet to-lucid-cyan opacity-20"
            animate={{ scale: isRunning ? [1, 1.15, 1] : 1 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          />
          <span className="relative z-10">
            {isRunning ? (
              <Pause className="w-8 h-8 md:w-10 md:h-10 text-text-primary ml-1" />
            ) : (
              <Play className="w-8 h-8 md:w-10 md:h-10 text-text-primary ml-1" />
            )}
          </span>
        </motion.button>

        <Button
          variant="ghost"
          size="lg"
          onClick={onSkip}
          className="w-14 h-14 rounded-full"
          aria-label="Skip phase"
        >
          <SkipForward className="w-6 h-6" />
        </Button>
      </div>

      <div className="w-full max-w-xs">
        <div className="flex items-center justify-between mb-3">
          <span className="text-text-muted text-sm font-medium">Preset</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowPresets(!showPresets)}
            className="gap-1"
          >
            <Settings className="w-4 h-4" />
            <span className="text-sm">{TIMER_PRESETS[preset].label}</span>
          </Button>
        </div>

        <AnimatePresence>
          {showPresets && (
            <motion.div
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              className="glass p-4 rounded-xl overflow-hidden"
            >
              <div className="grid grid-cols-2 gap-2 mb-4">
                {Object.entries(TIMER_PRESETS).map(([key, config]) => (
                  <button
                    key={key}
                    onClick={() => {
                      setPreset(key as any);
                      setShowPresets(false);
                    }}
                    className={cn(
                      'py-3 px-4 rounded-lg text-left transition-all duration-200',
                      'font-medium text-text-primary',
                      preset === key
                        ? 'bg-gradient-to-br from-aurora-violet/20 to-lucid-cyan/20 border border-aurora-violet/30'
                        : 'hover:bg-white/5 border border-transparent'
                    )}
                  >
                    <div className="font-semibold">{config.label}</div>
                    <div className="text-xs text-text-muted mt-0.5">
                      {config.focusMinutes}′ focus · {config.shortBreakMinutes}′ break
                    </div>
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-text-muted text-sm mb-2">Custom Focus Time</label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={customFocusMinutes}
                    onChange={(e) => setCustomFocusMinutes(parseInt(e.target.value) || 25)}
                    className="input-field w-24 text-center font-mono text-lg"
                  />
                  <span className="text-text-muted">minutes</span>
                  <Button
                    size="sm"
                    onClick={() => {
                      setCustomFocusMinutes(customFocusMinutes);
                      setShowPresets(false);
                    }}
                  >
                    Apply
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

import React from 'react';