'use client';

import { forwardRef, InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  min?: number;
  max?: number;
  step?: number;
  showValue?: boolean;
  valueLabel?: (value: number) => string;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(
  ({ className, min = 0, max = 100, step = 1, showValue = false, valueLabel, ...props }, ref) => {
    const percentage = ((props.value as number) - min) / (max - min) * 100;

    return (
      <div className={cn('w-full', className)}>
        <div
          className="relative h-2 bg-white/10 rounded-full overflow-hidden cursor-pointer"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const pos = (e.clientX - rect.left) / rect.width;
            const newValue = Math.round(min + pos * (max - min));
            const steppedValue = Math.round(newValue / step) * step;
            props.onChange?.({ target: { value: String(clamp(steppedValue, min, max)) } } as any);
          }}
        >
          <div
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-aurora-violet to-lucid-cyan rounded-full transition-all duration-100"
            style={{ width: `${Math.max(0, Math.min(100, percentage))}%` }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-text-primary rounded-full shadow-lg transform transition-transform duration-100"
            style={{
              left: `calc(${Math.max(0, Math.min(100, percentage))}% - 8px)`,
              opacity: props.disabled ? 0 : 1,
            }}
          />
        </div>
        {showValue && (
          <div className="flex justify-between mt-2 text-xs text-text-muted">
            <span>{valueLabel ? valueLabel(min) : min}</span>
            <span className="text-text-primary font-mono">
              {valueLabel ? valueLabel(props.value as number) : props.value}
            </span>
            <span>{valueLabel ? valueLabel(max) : max}</span>
          </div>
        )}
        <input
          ref={ref}
          type="range"
          min={min}
          max={max}
          step={step}
          className="sr-only"
          {...props}
        />
      </div>
    );
  }
);

Slider.displayName = 'Slider';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}