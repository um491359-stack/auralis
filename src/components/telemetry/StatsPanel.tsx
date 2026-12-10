'use client';

import { motion } from 'framer-motion';
import { Flame, Target, Clock, Brain } from 'lucide-react';
import { Card, Badge } from '@/components/ui';
import { useTelemetryStore } from '@/stores/telemetryStore';
import { useTimerStore } from '@/stores/timerStore';
import { formatDuration, getCognitiveLoadColor } from '@/lib/utils';

export function StatsPanel() {
  const {
    dailyFocusMinutes,
    currentStreak,
    longestStreak,
    totalSessions,
    completedSessions,
    cognitiveLoad,
    weeklyData,
  } = useTelemetryStore();

  const { completedSessions: timerCompleted } = useTimerStore();

  const stats = [
    {
      label: 'Today',
      value: formatDuration(dailyFocusMinutes),
      icon: Clock,
      color: 'aurora-violet',
      trend: '+12%',
    },
    {
      label: 'Streak',
      value: `${currentStreak}d`,
      icon: Flame,
      color: 'velvet-rose',
      trend: longestStreak > currentStreak ? `Best: ${longestStreak}d` : 'Personal best!',
    },
    {
      label: 'Sessions',
      value: completedSessions + timerCompleted,
      icon: Target,
      color: 'lucid-cyan',
      trend: `${totalSessions} total`,
    },
    {
      label: 'Load',
      value: 'Balanced',
      icon: Brain,
      color: getCognitiveLoadColor(
        cognitiveLoad.high > cognitiveLoad.low ? 'high' : cognitiveLoad.low > cognitiveLoad.high ? 'low' : 'medium'
      ),
      trend: `${cognitiveLoad.low}L · ${cognitiveLoad.medium}M · ${cognitiveLoad.high}H`,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1, duration: 0.4 }}
          className="group"
        >
          <Card padding="md" className="h-full">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-transparent to-current/20 flex items-center justify-center">
                <stat.icon className="w-5 h-5" style={{ color: `var(--color-${stat.color})` }} />
              </div>
              <Badge variant="outline" size="sm" className="text-xs">
                {stat.trend}
              </Badge>
            </div>
            <div>
              <p className="font-serif text-2xl md:text-3xl font-semibold text-text-primary">
                {stat.value}
              </p>
              <p className="text-text-muted text-sm mt-1">{stat.label}</p>
            </div>
          </Card>
        </motion.div>
      ))}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="lg:col-span-4"
      >
        <Card padding="lg">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-serif text-lg font-semibold text-text-primary">Weekly Focus</h3>
            <Badge variant="outline" dot className="text-lucid-cyan border-lucid-cyan/30">
              {weeklyData.reduce((sum, d) => sum + d.focusMinutes, 0)} min this week
            </Badge>
          </div>
          <div className="space-y-3">
            {weeklyData
              .slice()
              .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
              .map((day, index) => (
                <motion.div
                  key={day.date}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center gap-4"
                >
                  <span className="w-24 text-text-muted text-sm font-mono">
                    {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                  </span>
                  <div className="flex-1 h-3 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, (day.focusMinutes / 120) * 100)}%` }}
                      transition={{ delay: index * 0.05 + 0.2, duration: 0.6, ease: [0.2, 0, 0, 1] }}
                      className="h-full bg-gradient-to-r from-aurora-violet to-lucid-cyan rounded-full"
                    />
                  </div>
                  <span className="w-20 text-text-primary text-sm font-mono text-right">
                    {day.focusMinutes > 0 ? formatDuration(day.focusMinutes) : '—'}
                  </span>
                </motion.div>
              ))}
          </div>
        </Card>
      </motion.div>
    </div>
  );
}