'use client';

import { cn } from '@/lib/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
}

export const Badge = ({
  className,
  variant = 'default',
  size = 'md',
  dot,
  children,
  ...props
}: BadgeProps) => {
  const variants = {
    default: 'bg-white/10 text-text-muted border border-white/10',
    success: 'bg-lucid-cyan/20 text-lucid-cyan-glow border border-lucid-cyan/30',
    warning: 'bg-aurora-violet/20 text-aurora-violet-glow border border-aurora-violet/30',
    danger: 'bg-velvet-rose/20 text-velvet-rose-glow border border-velvet-rose/30',
    info: 'bg-lucid-cyan/20 text-lucid-cyan-glow border border-lucid-cyan/30',
    outline: 'bg-transparent text-text-primary border border-white/20',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-medium rounded-full',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn(
            'rounded-full',
            variant === 'success' && 'bg-lucid-cyan',
            variant === 'warning' && 'bg-aurora-violet',
            variant === 'danger' && 'bg-velvet-rose',
            variant === 'info' && 'bg-lucid-cyan',
            variant === 'default' && 'bg-text-muted',
            variant === 'outline' && 'bg-text-primary',
            size === 'sm' && 'w-1.5 h-1.5',
            size === 'md' && 'w-2 h-2',
            size === 'lg' && 'w-2.5 h-2.5'
          )}
        />
      )}
      {children}
    </span>
  );
};