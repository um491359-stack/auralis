import { useEffect, useRef, useCallback } from 'react';
import { useReducedMotion } from './useReducedMotion';

export function useCursorSpotlight() {
  const reducedMotion = useReducedMotion();
  const elementRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (reducedMotion) return;

      const rect = elementRef.current?.getBoundingClientRect();
      if (!rect) return;

      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      elementRef.current?.style.setProperty('--mouse-x', `${x}px`);
      elementRef.current?.style.setProperty('--mouse-y', `${y}px`);
    },
    [reducedMotion]
  );

  const handleMouseLeave = useCallback(() => {
    elementRef.current?.style.setProperty('--mouse-x', '50%');
    elementRef.current?.style.setProperty('--mouse-y', '50%');
  }, []);

  return { ref: elementRef, onMouseMove: handleMouseMove, onMouseLeave: handleMouseLeave };
}

export function useGlobalCursor() {
  const reducedMotion = useReducedMotion();
  const coordsRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (reducedMotion) return;

    const handleMove = (event: MouseEvent) => {
      coordsRef.current = { x: event.clientX, y: event.clientY };
      document.documentElement.style.setProperty('--global-x', `${event.clientX}px`);
      document.documentElement.style.setProperty('--global-y', `${event.clientY}px`);
    };

    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, [reducedMotion]);

  return coordsRef;
}