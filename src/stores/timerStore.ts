import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { TimerState, TimerPhase, TimerPreset } from '@/types';
import { TIMER_PRESETS } from '@/types';

interface TimerStore extends TimerState {
  setPhase: (phase: TimerPhase) => void;
  setTimeRemaining: (time: number) => void;
  setIsRunning: (running: boolean) => void;
  setPreset: (preset: TimerPreset) => void;
  setCustomFocusMinutes: (minutes: number) => void;
  incrementSession: () => void;
  resetTimer: () => void;
  completeSession: () => void;
  skipPhase: () => void;
  getTotalTimeForPhase: (phase: TimerPhase) => number;
}

const INITIAL_STATE: TimerState = {
  phase: 'focus',
  timeRemaining: TIMER_PRESETS.classic.focusMinutes * 60,
  totalTime: TIMER_PRESETS.classic.focusMinutes * 60,
  isRunning: false,
  currentSession: 1,
  completedSessions: 0,
  preset: 'classic',
  customFocusMinutes: 25,
};

export const useTimerStore = create<TimerStore>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,

      setPhase: (phase) => {
        const state = get();
        const totalTime = state.getTotalTimeForPhase(phase);
        set({ phase, timeRemaining: totalTime, totalTime });
      },

      setTimeRemaining: (time) => set({ timeRemaining: time }),

      setIsRunning: (isRunning) => set({ isRunning }),

      setPreset: (preset) => {
        const config = TIMER_PRESETS[preset];
        const totalTime = config.focusMinutes * 60;
        set({
          preset,
          phase: 'focus',
          timeRemaining: totalTime,
          totalTime,
          currentSession: 1,
          completedSessions: 0,
          isRunning: false,
        });
      },

      setCustomFocusMinutes: (minutes) => {
        const clamped = Math.max(1, Math.min(180, minutes));
        const totalTime = clamped * 60;
        set({
          customFocusMinutes: clamped,
          preset: 'custom',
          phase: 'focus',
          timeRemaining: totalTime,
          totalTime,
          currentSession: 1,
          completedSessions: 0,
          isRunning: false,
        });
      },

      incrementSession: () =>
        set((state) => ({
          currentSession: state.currentSession + 1,
        })),

      resetTimer: () => {
        const state = get();
        const config = TIMER_PRESETS[state.preset];
        const totalTime = config.focusMinutes * 60;
        set({
          phase: 'focus',
          timeRemaining: totalTime,
          totalTime,
          isRunning: false,
          currentSession: 1,
        });
      },

      completeSession: () =>
        set((state) => ({
          completedSessions: state.completedSessions + 1,
          currentSession: state.currentSession + 1,
        })),

      skipPhase: () => {
        const state = get();
        const config = TIMER_PRESETS[state.preset];
        let nextPhase: TimerPhase;
        let nextTotalTime: number;

        if (state.phase === 'focus') {
          const isLongBreak = state.currentSession % config.sessionsUntilLongBreak === 0;
          nextPhase = isLongBreak ? 'longBreak' : 'shortBreak';
          nextTotalTime = isLongBreak
            ? config.longBreakMinutes * 60
            : config.shortBreakMinutes * 60;
        } else {
          nextPhase = 'focus';
          nextTotalTime = config.focusMinutes * 60;
        }

        set({
          phase: nextPhase,
          timeRemaining: nextTotalTime,
          totalTime: nextTotalTime,
          isRunning: false,
        });
      },

      getTotalTimeForPhase: (phase) => {
        const state = get();
        const config = TIMER_PRESETS[state.preset];

        switch (phase) {
          case 'focus':
            return state.preset === 'custom'
              ? state.customFocusMinutes * 60
              : config.focusMinutes * 60;
          case 'shortBreak':
            return config.shortBreakMinutes * 60;
          case 'longBreak':
            return config.longBreakMinutes * 60;
        }
      },
    }),
    {
      name: 'auralis-timer',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        preset: state.preset,
        customFocusMinutes: state.customFocusMinutes,
        completedSessions: state.completedSessions,
      }),
    }
  )
);