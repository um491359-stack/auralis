import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AppSettings } from '@/types';

interface SettingsStore extends AppSettings {
  setReducedMotion: (enabled: boolean) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setAutoStartBreaks: (enabled: boolean) => void;
  setAutoStartFocus: (enabled: boolean) => void;
  setZenMode: (enabled: boolean) => void;
  setTheme: (theme: 'midnight' | 'aurora') => void;
  setFontScale: (scale: number) => void;
  resetSettings: () => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  reducedMotion: false,
  hapticsEnabled: true,
  soundEnabled: true,
  autoStartBreaks: false,
  autoStartFocus: false,
  zenMode: false,
  theme: 'midnight',
  fontScale: 1,
};

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,

      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setAutoStartBreaks: (autoStartBreaks) => set({ autoStartBreaks }),
      setAutoStartFocus: (autoStartFocus) => set({ autoStartFocus }),
      setZenMode: (zenMode) => set({ zenMode }),
      setTheme: (theme) => set({ theme }),
      setFontScale: (fontScale) => set({ fontScale: Math.max(0.8, Math.min(1.5, fontScale)) }),

      resetSettings: () => set(DEFAULT_SETTINGS),
    }),
    {
      name: 'auralis-settings',
      storage: createJSONStorage(() => localStorage),
    }
  )
);