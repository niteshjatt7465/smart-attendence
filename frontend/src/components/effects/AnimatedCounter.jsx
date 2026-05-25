import { useEffect, useRef } from 'react';
import { animateCounter } from '@/animations/gsapAnimations';

export function AnimatedCounter({ value, suffix = '', className }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) animateCounter(ref.current, value);
  }, [value]);

  return (
    <span className={className}>
      <span ref={ref}>0</span>
      {suffix}
    </span>
  );
}
