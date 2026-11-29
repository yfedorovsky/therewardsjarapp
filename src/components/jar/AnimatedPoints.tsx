import { useEffect } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';

interface AnimatedPointsProps {
  value: number;
}

/** Star count that rolls to its new value and pops when it changes. */
export default function AnimatedPoints({ value }: AnimatedPointsProps) {
  // Motion values update the DOM directly — no React re-render per frame.
  const count = useMotionValue(value);
  const scale = useMotionValue(1);
  const text = useTransform(count, (v) => Math.round(v).toString());

  useEffect(() => {
    if (count.get() === value) return;
    const roll = animate(count, value, { duration: 0.35, ease: 'easeOut' });
    const pop = animate(scale, [1, 1.25, 1], { duration: 0.3, ease: 'easeOut' });
    return () => {
      roll.stop();
      pop.stop();
    };
  }, [value, count, scale]);

  return (
    <motion.span
      aria-hidden="true"
      style={{ scale, textShadow: '0 1px 3px rgba(0,0,0,0.2)' }}
      className="inline-block text-lg font-extrabold tabular-nums text-white"
    >
      {text}
    </motion.span>
  );
}
