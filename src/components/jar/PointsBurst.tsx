import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface BurstState {
  id: number;
  accumulated: number;
  isNegative: boolean;
}

interface PointsBurstProps {
  /** Increment this to fire a burst */
  trigger: number;
  value: number;
  isNegative: boolean;
}

export default function PointsBurst({ trigger, value, isNegative }: PointsBurstProps) {
  const [burst, setBurst] = useState<BurstState | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevTrigger = useRef(trigger);

  const fire = useCallback((v: number, neg: boolean) => {
    if (resetTimer.current) clearTimeout(resetTimer.current);

    setBurst((prev) => {
      const prevSameMode = prev && prev.isNegative === neg;
      return {
        id: prevSameMode ? prev!.id : Date.now(),
        accumulated: prevSameMode ? prev!.accumulated + Math.abs(v) : Math.abs(v),
        isNegative: neg,
      };
    });

    // Auto-dismiss after 1.2s of inactivity
    resetTimer.current = setTimeout(() => setBurst(null), 1200);
  }, []);

  useEffect(() => {
    if (trigger === prevTrigger.current) return;
    prevTrigger.current = trigger;
    fire(value, isNegative);
  }, [trigger, value, isNegative, fire]);

  return (
    <AnimatePresence mode="wait">
      {burst && (
        <motion.div
          key={burst.id}
          initial={{ opacity: 0, y: 0, scale: 0.6 }}
          animate={{ opacity: 1, y: -8, scale: 1 }}
          exit={{ opacity: 0, y: -30, scale: 0.8 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          className="pointer-events-none select-none font-bold"
          style={{
            fontSize: '2rem',
            color: burst.isNegative ? '#FF6B6B' : '#FFD700',
            textShadow: burst.isNegative
              ? '0 2px 12px rgba(255,80,80,0.6)'
              : '0 2px 12px rgba(255,215,0,0.7)',
          }}
        >
          {burst.isNegative ? '−' : '+'}{burst.accumulated}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
