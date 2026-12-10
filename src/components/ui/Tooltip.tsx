'use client';

import { useState, useRef, cloneElement } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';

interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactElement;
  position?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number;
}

export function Tooltip({
  content,
  children,
  position = 'top',
  delay = 200,
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const childRef = useRef<HTMLElement>(null);

  const show = () => {
    timeoutRef.current = setTimeout(() => setIsVisible(true), delay);
  };

  const hide = () => {
    clearTimeout(timeoutRef.current);
    setIsVisible(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') hide();
  };

  const enhancedChildren = cloneElement(children, {
    ref: childRef,
    onMouseEnter: show,
    onMouseLeave: hide,
    onFocus: show,
    onBlur: hide,
    onKeyDown: handleKeyDown,
  });

  const tooltip = isVisible && childRef.current ? createPortal(
    <div
      className={cn(
        'fixed z-[50] px-3 py-1.5 text-xs font-medium text-text-primary',
        'glass-strong whitespace-nowrap pointer-events-none animate-scale-in',
        {
          'bottom-full left-1/2 -translate-x-1/2 mb-2': position === 'top',
          'top-full left-1/2 -translate-x-1/2 mt-2': position === 'bottom',
          'right-full top-1/2 -translate-y-1/2 mr-2': position === 'left',
          'left-full top-1/2 -translate-y-1/2 ml-2': position === 'right',
        }
      )}
      role="tooltip"
    >
      {content}
      <div
        className={cn(
          'absolute w-0 h-0 border-4 border-transparent',
          position === 'top' && 'bottom-[-8px] left-1/2 -translate-x-1/2 border-t-glass-border',
          position === 'bottom' && 'top-[-8px] left-1/2 -translate-x-1/2 border-b-glass-border',
          position === 'left' && 'right-[-8px] top-1/2 -translate-y-1/2 border-l-glass-border',
          position === 'right' && 'left-[-8px] top-1/2 -translate-y-1/2 border-r-glass-border'
        )}
      />
    </div>,
    document.body
  ) : null;

  return <>{enhancedChildren}{tooltip}</>;
}