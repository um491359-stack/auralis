import { useEffect, useCallback } from 'react';
import { useTimerStore } from '@/stores/timerStore';
import { useAudioStore } from '@/stores/audioStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useCognitiveStore } from '@/stores/cognitiveStore';

export function useKeyboardShortcuts() {
  const { isRunning, setIsRunning, resetTimer, setPhase } = useTimerStore();
  const { togglePlayback, source, setSource } = useAudioStore();
  const { zenMode, setZenMode } = useSettingsStore();
  const { currentDeckId, getDueCards, reviewCard } = useCognitiveStore();

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (event.code) {
        case 'Space':
          event.preventDefault();
          if (isRunning) {
            setIsRunning(false);
          } else {
            setIsRunning(true);
          }
          break;

        case 'KeyR':
          event.preventDefault();
          resetTimer();
          break;

        case 'KeyZ':
          event.preventDefault();
          setZenMode(!zenMode);
          break;

        case 'KeyF':
          event.preventDefault();
          break;

        case 'ArrowRight':
          if (currentDeckId) {
            const dueCards = getDueCards(currentDeckId);
            if (dueCards.length > 0) {
              event.preventDefault();
            }
          }
          break;

        case 'ArrowLeft':
          if (currentDeckId) {
            event.preventDefault();
          }
          break;

        case 'ArrowUp':
          if (currentDeckId) {
            event.preventDefault();
          }
          break;

        case 'KeyM':
          event.preventDefault();
          togglePlayback();
          break;

        case 'KeyS':
          event.preventDefault();
          if (source === 'ambient') {
            setSource('silence');
          } else {
            setSource('ambient');
          }
          break;

        case 'Digit1':
          event.preventDefault();
          setPhase('focus');
          break;

        case 'Digit2':
          event.preventDefault();
          setPhase('shortBreak');
          break;

        case 'Digit3':
          event.preventDefault();
          setPhase('longBreak');
          break;
      }
    },
    [
      isRunning,
      setIsRunning,
      resetTimer,
      setPhase,
      togglePlayback,
      source,
      setSource,
      zenMode,
      setZenMode,
      currentDeckId,
      getDueCards,
      reviewCard,
    ]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return { handleKeyDown };
}