'use client';

import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';
import { Card, Badge } from '@/components/ui';
import { useTelemetryStore } from '@/stores/telemetryStore';
import { cn, formatDuration } from '@/lib/utils';

export function Heatmap() {
  const { weeklyData, dailyFocusMinutes, currentStreak } = useTelemetryStore();

  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay());

  const weeks = Array.from({ length: 12 }, (_, i) => {
    const weekStart = new Date(startOfWeek);
    weekStart.setDate(startOfWeek.getDate() - i * 7);
    return weekStart;
  }).reverse();

  const getDayData = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return weeklyData.find((d) => d.date === dateStr) || { focusMinutes: 0, sessions: 0 };
  };

  const getIntensity = (minutes: number) => {
    if (minutes === 0) return 0;
    if (minutes < 30) return 1;
    if (minutes < 60) return 2;
    if (minutes < 120) return 3;
    return 4;
  };

  const intensityColors = [
    'rgba(255,255,255,0.05)',
    'rgba(34, 211, 238, 0.3)',
    'rgba(34, 211, 238, 0.6)',
    'rgba(139, 92, 246, 0.7)',
    'rgba(251, 113, 133, 0.8)',
  ];

  return (
    <Card padding="lg" className="w-full max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-serif text-lg font-semibold text-text-primary">Activity Heatmap</h3>
          <p className="text-text-muted text-sm">Last 12 weeks of focus sessions</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" dot className="text-lucid-cyan border-lucid-cyan/30">
            <Activity className="w-3 h-3 mr-1" /> {currentStreak}d streak
          </Badge>
          <Badge variant="outline" dot className="text-aurora-violet border-aurora-violet/30">
            {formatDuration(dailyFocusMinutes)} today
          </Badge>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse" role="img" aria-label="Focus activity heatmap">
          <thead>
            <tr>
              <th className="text-left py-2 px-1 text-text-muted text-xs font-medium">Week</th>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                <th key={day} className="text-center py-2 px-1 text-text-muted text-xs font-medium">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((weekStart, weekIndex) => (
              <motion.tr
                key={weekIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: weekIndex * 0.03 }}
              >
                <td className="text-text-muted text-xs font-mono py-2 px-1 w-20">
                  {weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </td>
                {Array.from({ length: 7 }, (_, i) => {
                  const date = new Date(weekStart);
                  date.setDate(weekStart.getDate() + i);
                  const data = getDayData(date);
                  const intensity = getIntensity(data.focusMinutes);
                  const isToday = date.toDateString() === today.toDateString();

                  return (
                    <motion.td
                      key={i}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: weekIndex * 0.03 + i * 0.01, type: 'spring', stiffness: 260, damping: 20 }}
                    >
                      <div
                        className={cn(
                          'w-6 h-6 md:w-8 md:h-8 rounded mx-auto transition-all duration-200',
                          'hover:scale-150 hover:z-10'
                        )}
                        style={{
                          backgroundColor: intensityColors[intensity],
                          boxShadow: intensity > 0 ? `0 0 8px ${intensityColors[intensity]}` : 'none',
                        }}
                        title={`${date.toLocaleDateString()}: ${formatDuration(data.focusMinutes)} (${data.sessions} sessions)${isToday ? ' (Today)' : ''}`}
                      >
                        {isToday && intensity > 0 && (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-text-primary animate-pulse" />
                          </div>
                        )}
                      </div>
                    </motion.td>
                  );
                })}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <div className="flex items-center gap-3 text-text-muted text-xs">
          {intensityColors.slice(1).map((color, i) => (
            <div key={i} className="flex items-center gap-1">
              <div className="w-3 h-3 rounded" style={{ backgroundColor: color }} />
              <span>
                {i === 0 ? 'Light' : i === 1 ? 'Medium' : i === 2 ? 'Deep' : 'Intense'}
              </span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-1 text-text-muted text-xs">
          <span>Less</span>
          {intensityColors.slice(1).map((color, i) => (
            <div key={i} className="w-3 h-3 rounded" style={{ backgroundColor: color }} />
          ))}
          <span>More</span>
        </div>
      </div>
    </Card>
  );
}