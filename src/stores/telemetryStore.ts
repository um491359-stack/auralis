import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { TelemetryData, DailyStat } from '@/types';

interface TelemetryStore extends TelemetryData {
  recordSession: (durationMinutes: number, cognitiveLoad: 'low' | 'medium' | 'high') => void;
  updateStreak: () => void;
  getWeeklyData: () => DailyStat[];
  resetTelemetry: () => void;
}

const INITIAL_STATE: TelemetryData = {
  dailyFocusMinutes: 0,
  currentStreak: 0,
  longestStreak: 0,
  totalSessions: 0,
  completedSessions: 0,
  weeklyData: [],
  cognitiveLoad: { low: 0, medium: 0, high: 0 },
  lastActiveDate: new Date().toISOString().split('T')[0] ?? '',
};

function generateWeeklyData(): DailyStat[] {
  const today = new Date();
  const data: DailyStat[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    data.push({
      date: date.toISOString().split('T')[0] ?? '',
      focusMinutes: 0,
      sessions: 0,
      avgSessionLength: 0,
    });
  }
  return data;
}

export const useTelemetryStore = create<TelemetryStore>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,
      weeklyData: generateWeeklyData(),

      recordSession: (durationMinutes, cognitiveLoad) => {
        const today = new Date().toISOString().split('T')[0];

        set((prev) => {
          const newWeeklyData = [...prev.weeklyData];
          const todayIndex = newWeeklyData.findIndex((d) => d.date === today);

          if (todayIndex >= 0) {
            const day = newWeeklyData[todayIndex]!;
            const newSessions = day.sessions + 1;
            const newFocusMinutes = day.focusMinutes + durationMinutes;
            newWeeklyData[todayIndex] = {
              ...day,
              focusMinutes: newFocusMinutes,
              sessions: newSessions,
              avgSessionLength: newFocusMinutes / newSessions,
            };
          }

          const newCognitiveLoad = { ...prev.cognitiveLoad };
          newCognitiveLoad[cognitiveLoad] += 1;

          return {
            dailyFocusMinutes: prev.dailyFocusMinutes + durationMinutes,
            totalSessions: prev.totalSessions + 1,
            completedSessions: prev.completedSessions + 1,
            weeklyData: newWeeklyData,
            cognitiveLoad: newCognitiveLoad,
            lastActiveDate: today,
          };
        });

        get().updateStreak();
      },

      updateStreak: () => {
        const state = get();
        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

        if (state.lastActiveDate === today) return;

        set((prev) => {
          let newStreak = prev.currentStreak;
          if (prev.lastActiveDate === yesterday) {
            newStreak += 1;
          } else if (prev.lastActiveDate !== today) {
            newStreak = 1;
          }
          return {
            currentStreak: newStreak,
            longestStreak: Math.max(prev.longestStreak, newStreak),
            lastActiveDate: today,
          };
        });
      },

      getWeeklyData: () => get().weeklyData,

      resetTelemetry: () => set({ ...INITIAL_STATE, weeklyData: generateWeeklyData() }),
    }),
    {
      name: 'auralis-telemetry',
      storage: createJSONStorage(() => localStorage),
    }
  )
);