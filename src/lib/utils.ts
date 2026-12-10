import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

export function getProgress(remaining: number, total: number): number {
  if (total === 0) return 0;
  return Math.max(0, Math.min(1, (total - remaining) / total));
}

export function getPhaseLabel(phase: 'focus' | 'shortBreak' | 'longBreak'): string {
  switch (phase) {
    case 'focus': return 'Focus';
    case 'shortBreak': return 'Short Break';
    case 'longBreak': return 'Long Break';
  }
}

export function getPhaseColor(phase: 'focus' | 'shortBreak' | 'longBreak'): string {
  switch (phase) {
    case 'focus': return 'aurora-violet';
    case 'shortBreak': return 'lucid-cyan';
    case 'longBreak': return 'velvet-rose';
  }
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(start: number, end: number, factor: number): number {
  return start + (end - start) * factor;
}

export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  return outMin + ((value - inMin) / (inMax - inMin)) * (outMax - outMin);
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 6) return 'Burning the midnight oil?';
  if (hour < 12) return 'Good morning, ready to focus?';
  if (hour < 18) return 'Good afternoon, deep work time?';
  return 'Good evening, let\'s get things done';
}

export function getMotivationalQuote(): string {
  const quotes = [
    'The secret of getting ahead is getting started.',
    'Focus on being productive instead of busy.',
    'Deep work is a superpower in the modern economy.',
    'Small progress is still progress.',
    'Discipline equals freedom.',
    'The expert in anything was once a beginner.',
    'Your future self will thank you for this session.',
    'One pomodoro at a time.',
  ];
  return quotes[Math.floor(Math.random() * quotes.length)] ?? 'One pomodoro at a time.';
}

export function calculateStreakColor(streak: number): string {
  if (streak >= 30) return 'velvet-rose';
  if (streak >= 14) return 'aurora-violet';
  if (streak >= 7) return 'lucid-cyan';
  return 'text-muted';
}

export function getCognitiveLoadColor(load: 'low' | 'medium' | 'high'): string {
  switch (load) {
    case 'low': return 'lucid-cyan';
    case 'medium': return 'aurora-violet';
    case 'high': return 'velvet-rose';
  }
}

export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function spring(config: { mass: number; stiffness: number; damping: number }) {
  return {
    type: 'spring',
    mass: config.mass,
    stiffness: config.stiffness,
    damping: config.damping,
  };
}

export const SPRING_CONFIG = {
  mass: 0.8,
  stiffness: 260,
  damping: 20,
};

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function vibrate(pattern: number[]): void {
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    navigator.vibrate(pattern);
  }
}

export function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator === 'undefined') return Promise.resolve(false);
  return navigator.clipboard.writeText(text).then(
    () => true,
    () => false
  );
}

export function downloadFile(content: string, filename: string, type = 'text/plain'): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}