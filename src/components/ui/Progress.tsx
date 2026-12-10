'use client';

import { cn } from '@/lib/utils';

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  variant?: 'default' | 'ring';
}

export const Progress = ({
  className,
  value,
  max = 100,
  size = 'md',
  showLabel = false,
  variant = 'default',
  ...props
}: ProgressProps) => {
  const percentage = Math.max(0, Math.min(100, (value / max) * 100));

  const sizes = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
  };

  if (variant === 'ring') {
    const strokeDasharray = 2 * Math.PI * 45;
    const strokeDashoffset = strokeDasharray * (1 - percentage / 100);

    return (
      <div className={cn('relative inline-flex items-center justify-center', className)} {...props}>
        <svg className="transform -rotate-90" width={size === 'sm' ? 48 : size === 'md' ? 64 : 80} height={size === 'sm' ? 48 : size === 'md' ? 64 : 80}>
          <circle
            className="text-white/10"
            strokeWidth={size === 'sm' ? 3 : size === 'md' ? 4 : 5}
            stroke="currentColor"
            fill="transparent"
            r={45}
            cx={size === 'sm' ? 24 : size === 'md' ? 32 : 40}
            cy={size === 'sm' ? 24 : size === 'md' ? 32 : 40}
          />
          <circle
            className="text-aurora-violet transition-all duration-500"
            strokeWidth={size === 'sm' ? 3 : size === 'md' ? 4 : 5}
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            stroke="currentColor"
            fill="transparent"
            r={45}
            cx={size === 'sm' ? 24 : size === 'md' ? 32 : 40}
            cy={size === 'sm' ? 24 : size === 'md' ? 32 : 40}
          />
        </svg>
        {showLabel && (
          <span className="absolute inset-0 flex items-center justify-center font-mono text-text-primary">
            {Math.round(percentage)}%
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={cn('w-full', className)} {...props}>
      <div
        className={cn(
          'relative overflow-hidden rounded-full bg-white/10',
          sizes[size]
        )}
      >
        <div
          className="absolute top-0 left-0 h-full bg-gradient-to-r from-aurora-violet to-lucid-cyan rounded-full transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between mt-1.5 text-xs text-text-muted">
          <span>0%</span>
          <span className="text-text-primary font-mono">{Math.round(percentage)}%</span>
          <span>100%</span>
        </div>
      )}
    </div>
  );
};