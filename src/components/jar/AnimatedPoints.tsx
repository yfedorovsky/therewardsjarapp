import { useEffect } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';

interface AnimatedPointsProps {
  value: number;
}

/** Star count that rolls to its new value and pops when it changes (flashing red when it drops). */
export default function AnimatedPoints({ value }: AnimatedPointsProps) {
  // Motion values update the DOM directly — no React re-render per frame.
  const count = useMotionValue(value);
  const scale = useMotionValue(1);
  const color = useMotionValue('#FFFFFF');
  const text = useTransform(count, (v) => Math.round(v).toString());

  useEffect(() => {
    if (count.get() === value) return;
    const falling = value < count.get();
    const roll = animate(count, value, { duration: 0.35, ease: 'easeOut' });
    const pop = animate(scale, [1, 1.25, 1], { duration: 0.3, ease: 'easeOut' });
    // Losing stars flashes the number red on its way down.
    const flash = animate(color, falling ? ['#FFFFFF', '#FF8FA0', '#FFFFFF'] : '#FFFFFF', { duration: 0.7 });
    return () => {
      roll.stop();
      pop.stop();
      flash.stop();
    };
  }, [value, count, scale, color]);

  return (
    <motion.span
      aria-hidden="true"
      style={{ scale, color, textShadow: '0 1px 3px rgba(0,0,0,0.2)' }}
      className="inline-block text-lg font-extrabold tabular-nums"
    >
      {text}
    </motion.span>
  );
}
