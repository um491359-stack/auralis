'use client';

import { cn } from '@/lib/utils';

interface SeparatorProps extends React.HTMLAttributes<HTMLHRElement> {
  orientation?: 'horizontal' | 'vertical';
  decorative?: boolean;
}

export const Separator = ({
  className,
  orientation = 'horizontal',
  decorative = true,
  ...props
}: SeparatorProps) => (
  <hr
    className={cn(
      'border-0 bg-gradient-to-r from-transparent via-white/10 to-transparent',
      orientation === 'horizontal' ? 'w-full h-px' : 'h-full w-px',
      className
    )}
    role={decorative ? 'none' : 'separator'}
    aria-orientation={orientation}
    {...props}
  />
);