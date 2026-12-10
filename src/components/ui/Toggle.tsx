'use client';

import { forwardRef, InputHTMLAttributes } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ToggleProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Toggle = forwardRef<HTMLInputElement, ToggleProps>(
  ({ className, label, description, size = 'md', id, ...props }, ref) => {
    const toggleId = id || `toggle-${Math.random().toString(36).slice(2, 9)}`;

    const sizes = {
      sm: { track: 'w-8 h-4', thumb: 'w-3 h-3', label: 'text-sm' },
      md: { track: 'w-11 h-6', thumb: 'w-4 h-4', label: 'text-base' },
      lg: { track: 'w-14 h-7', thumb: 'w-5 h-5', label: 'text-lg' },
    };

    const s = sizes[size];

    return (
      <label className={cn('flex items-start gap-3 cursor-pointer', className)}>
        <div className="relative flex-shrink-0 mt-1">
          <input
            ref={ref}
            type="checkbox"
            id={toggleId}
            className="sr-only focus-ring"
            {...props}
          />
          <div
            className={cn(
              s.track,
              'rounded-full transition-all duration-300',
              'bg-white/10',
              'peer-checked:bg-gradient-to-r peer-checked:from-aurora-violet peer-checked:to-lucid-cyan'
            )}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={props.checked ? 'on' : 'off'}
                className={cn(
                  s.thumb,
                  'rounded-full bg-text-primary shadow-lg transition-transform duration-300'
                )}
                animate={{ x: props.checked ? `calc(100% - ${parseInt(s.thumb) - 2}px)` : '2px' }}
                initial={{ x: props.checked ? `calc(100% - ${parseInt(s.thumb) - 2}px)` : '2px' }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              />
            </AnimatePresence>
          </div>
        </div>
        {(label || description) && (
          <div className="min-w-0">
            {label && (
              <span className={cn('block font-medium text-text-primary', s.label)}>
                {label}
              </span>
            )}
            {description && (
              <span className="block text-text-muted text-sm mt-0.5">{description}</span>
            )}
          </div>
        )}
      </label>
    );
  }
);

Toggle.displayName = 'Toggle';