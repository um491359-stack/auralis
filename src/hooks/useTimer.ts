import { useEffect, useRef, useCallback } from 'react';
import { useTimerStore } from '@/stores/timerStore';
import { useAudioStore } from '@/stores/audioStore';
import { useTelemetryStore } from '@/stores/telemetryStore';
import { useSettingsStore } from '@/stores/settingsStore';
import audioEngine from '@/lib/audioEngine';
import { vibrate } from '@/lib/utils';

export function useTimer() {
  const {
    phase,
    timeRemaining,
    totalTime,
    isRunning,
    currentSession,
    completedSessions,
    preset,
    customFocusMinutes,
    setPhase,
    setTimeRemaining,
    setIsRunning,
    setPreset,
    setCustomFocusMinutes,
    incrementSession,
    resetTimer,
    completeSession,
    skipPhase,
    getTotalTimeForPhase,
  } = useTimerStore();

  const { setIsPlaying: setAudioPlaying } = useAudioStore();
  const { recordSession } = useTelemetryStore();
  const { hapticsEnabled, soundEnabled, autoStartBreaks, autoStartFocus } = useSettingsStore();

  const animationFrameRef = useRef<number>();
  const startTimeRef = useRef<number>();
  const pausedTimeRef = useRef<number>(0);
  const phaseStartTimeRef = useRef<number>();

  const tick = useCallback(() => {
    if (!isRunning) return;

    const now = performance.now();
    const startTime = startTimeRef.current ?? now;
    const elapsed = (now - startTime) / 1000;
    const remaining = Math.max(0, pausedTimeRef.current - elapsed);

    setTimeRemaining(Math.ceil(remaining));

    if (remaining <= 0) {
      handlePhaseComplete();
      return;
    }

    animationFrameRef.current = requestAnimationFrame(tick);
  }, [isRunning, setTimeRemaining]);

  const handlePhaseComplete = useCallback(() => {
    cancelAnimationFrame(animationFrameRef.current!);

    if (soundEnabled) {
      audioEngine.playChime(phase === 'focus' ? 'end' : 'break');
    }

    if (hapticsEnabled) {
      vibrate([100, 50, 100]);
    }

    if (phase === 'focus') {
      completeSession();
      const sessionDuration = getTotalTimeForPhase('focus') / 60;
      recordSession(sessionDuration, 'medium');

      const config = { classic: 4, deepFlow: 3, ultradian: 2, custom: 4 }[preset];
      const isLongBreak = currentSession % config === 0;

      if (autoStartBreaks) {
        setPhase(isLongBreak ? 'longBreak' : 'shortBreak');
        const nextTotal = getTotalTimeForPhase(isLongBreak ? 'longBreak' : 'shortBreak');
        pausedTimeRef.current = nextTotal;
        startTimeRef.current = performance.now();
        setIsRunning(true);
        setAudioPlaying(false);
      } else {
        setPhase(isLongBreak ? 'longBreak' : 'shortBreak');
        setIsRunning(false);
        setAudioPlaying(false);
      }
    } else {
      if (autoStartFocus) {
        setPhase('focus');
        incrementSession();
        const nextTotal = getTotalTimeForPhase('focus');
        pausedTimeRef.current = nextTotal;
        startTimeRef.current = performance.now();
        setIsRunning(true);
        setAudioPlaying(true);
      } else {
        setPhase('focus');
        incrementSession();
        setIsRunning(false);
        setAudioPlaying(false);
      }
    }
  }, [
    phase,
    soundEnabled,
    hapticsEnabled,
    autoStartBreaks,
    autoStartFocus,
    preset,
    currentSession,
    completeSession,
    recordSession,
    incrementSession,
    setPhase,
    setIsRunning,
    setAudioPlaying,
    getTotalTimeForPhase,
  ]);

  const start = useCallback(() => {
    if (isRunning) return;

    if (!audioEngine.isInitialized) {
      audioEngine.init();
    }

    startTimeRef.current = performance.now();
    pausedTimeRef.current = timeRemaining;
    phaseStartTimeRef.current = performance.now();
    setIsRunning(true);
    setAudioPlaying(true);
  }, [isRunning, timeRemaining, setIsRunning, setAudioPlaying]);

  const pause = useCallback(() => {
    if (!isRunning) return;

    cancelAnimationFrame(animationFrameRef.current!);
    pausedTimeRef.current = timeRemaining;
    setIsRunning(false);
    setAudioPlaying(false);
  }, [isRunning, timeRemaining, setIsRunning, setAudioPlaying]);

  const reset = useCallback(() => {
    cancelAnimationFrame(animationFrameRef.current!);
    resetTimer();
    setAudioPlaying(false);
  }, [resetTimer, setAudioPlaying]);

  useEffect(() => {
    if (isRunning) {
      animationFrameRef.current = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(animationFrameRef.current!);
    }

    return () => cancelAnimationFrame(animationFrameRef.current!);
  }, [isRunning, tick]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleVisibilityChange = () => {
      if (document.hidden && isRunning) {
        pausedTimeRef.current = timeRemaining;
      } else if (!document.hidden && isRunning) {
        startTimeRef.current = performance.now();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isRunning, timeRemaining]);

  const progress = totalTime > 0 ? 1 - timeRemaining / totalTime : 0;

  return {
    phase,
    timeRemaining,
    totalTime,
    isRunning,
    currentSession,
    completedSessions,
    preset,
    customFocusMinutes,
    progress,
    start,
    pause,
    reset,
    setPreset,
    setCustomFocusMinutes,
    skipPhase,
    formattedTime: formatTime(timeRemaining),
  };
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}