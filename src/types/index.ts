export type TimerPhase = 'focus' | 'shortBreak' | 'longBreak';
export type TimerPreset = 'classic' | 'deepFlow' | 'ultradian' | 'custom';

export interface TimerPresetConfig {
  id: TimerPreset;
  label: string;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsUntilLongBreak: number;
}

export const TIMER_PRESETS: Record<TimerPreset, TimerPresetConfig> = {
  classic: {
    id: 'classic',
    label: 'Classic 25/5',
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    sessionsUntilLongBreak: 4,
  },
  deepFlow: {
    id: 'deepFlow',
    label: 'Deep Flow 50/10',
    focusMinutes: 50,
    shortBreakMinutes: 10,
    longBreakMinutes: 20,
    sessionsUntilLongBreak: 3,
  },
  ultradian: {
    id: 'ultradian',
    label: 'Ultradian 90/20',
    focusMinutes: 90,
    shortBreakMinutes: 20,
    longBreakMinutes: 30,
    sessionsUntilLongBreak: 2,
  },
  custom: {
    id: 'custom',
    label: 'Custom',
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    sessionsUntilLongBreak: 4,
  },
};

export interface TimerState {
  phase: TimerPhase;
  timeRemaining: number;
  totalTime: number;
  isRunning: boolean;
  currentSession: number;
  completedSessions: number;
  preset: TimerPreset;
  customFocusMinutes: number;
}

export type AudioSource = 'spotify' | 'ambient' | 'silence';
export type AmbientType = 'pinkNoise' | 'rain' | 'campfire' | 'ocean' | 'whitenoise';

export interface AudioState {
  source: AudioSource;
  volume: number;
  isPlaying: boolean;
  spotifyConnected: boolean;
  spotifyDeviceId: string | null;
  currentTrack: SpotifyTrack | null;
  ambientType: AmbientType;
  ambientVolume: number;
}

export interface SpotifyTrack {
  id: string;
  name: string;
  artist: string;
  album: string;
  albumArt: string;
  duration: number;
  progress: number;
  isPlaying: boolean;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  deckId: string;
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReview: number;
  lastReviewed: number;
  createdAt: number;
}

export interface Deck {
  id: string;
  name: string;
  description: string;
  cards: Flashcard[];
  createdAt: number;
  updatedAt: number;
}

export type ConfidenceRating = 'again' | 'hard' | 'good' | 'easy';

export interface SM2Result {
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReview: number;
}

export interface FeynmanConcept {
  id: string;
  title: string;
  explanation: string;
  jargonTerms: JargonTerm[];
  createdAt: number;
  updatedAt: number;
}

export interface JargonTerm {
  term: string;
  position: number;
  length: number;
  suggestion: string;
}

export interface TelemetryData {
  dailyFocusMinutes: number;
  currentStreak: number;
  longestStreak: number;
  totalSessions: number;
  completedSessions: number;
  weeklyData: DailyStat[];
  cognitiveLoad: CognitiveLoadDistribution;
  lastActiveDate: string;
}

export interface DailyStat {
  date: string;
  focusMinutes: number;
  sessions: number;
  avgSessionLength: number;
}

export interface CognitiveLoadDistribution {
  low: number;
  medium: number;
  high: number;
}

export interface AppSettings {
  reducedMotion: boolean;
  hapticsEnabled: boolean;
  soundEnabled: boolean;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  zenMode: boolean;
  theme: 'midnight' | 'aurora';
  fontScale: number;
}

export interface KeyboardShortcuts {
  playPause: 'Space';
  reset: 'KeyR';
  zenMode: 'KeyZ';
  flashcards: 'KeyF';
  nextCard: 'ArrowRight';
  prevCard: 'ArrowLeft';
  flipCard: 'ArrowUp';
}