import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence, type PanInfo } from 'framer-motion';
import { hapticMedium } from '@/lib/haptics';
import { playCoinTap } from '@/lib/sounds';

const POSITIVE_DENOMINATIONS = [
  { value: 5,  color: '#FF6BB5', border: '#D44A94', label: '+5' },
  { value: 10, color: '#FFD700', border: '#D4AF00', label: '+10' },
  { value: 20, color: '#4F8EF7', border: '#3B6FD4', label: '+20' },
];

const NEGATIVE_DENOMINATIONS = [
  { value: -5,  emoji: '😑', color: '#E57373', border: '#C62828', label: '-5' },
  { value: -10, emoji: '😢', color: '#EF5350', border: '#B71C1C', label: '-10' },
  { value: -20, emoji: '😭', color: '#F44336', border: '#B71C1C', label: '-20' },
];

export interface CoinOrigin { x: number; y: number; value: number; }

interface QuickAddCoinsProps {
  onAdd: (points: number, origin?: CoinOrigin) => void;
  onCustom: () => void;
  onDragStateChange?: (dragging: boolean) => void;
  isNegative: boolean;
  onToggleNegative: () => void;
}

interface FloatingText { id: number; value: number; x: number; }

function CoinStack({ color, border, label }: { color: string; border: string; label: string }) {
  const stackCoins = [
    { dy: 6, dx: 2, opacity: 0.5 },
    { dy: 3, dx: 1, opacity: 0.7 },
    { dy: 0, dx: 0, opacity: 1 },
  ];
  return (
    <div className="relative" style={{ width: 56, height: 62 }}>
      {stackCoins.map((sc, i) => (
        <div
          key={i}
          className="absolute left-0 top-0 flex items-center justify-center rounded-full"
          style={{ width: 56, height: 56, transform: `translate(${sc.dx}px, ${sc.dy}px)`, background: color, border: `2px solid ${border}`, opacity: sc.opacity, zIndex: i }}
        >
          {i === stackCoins.length - 1 && (
            <>
              <svg viewBox="0 0 20 20" width="32" height="32" className="absolute" style={{ opacity: 0.2 }}>
                <path d="M10 1 L12.5 7.2 L19 7.8 L14 12.2 L15.5 18.6 L10 15.2 L4.5 18.6 L6 12.2 L1 7.8 L7.5 7.2 Z" fill="white" />
              </svg>
              <span className="relative z-10 text-sm font-extrabold text-white" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}>
                {label}
              </span>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

function SadCoinStack({ emoji, color, border }: { emoji: string; color: string; border: string; label: string }) {
  const stackCoins = [
    { dy: 6, dx: 2, opacity: 0.5 },
    { dy: 3, dx: 1, opacity: 0.7 },
    { dy: 0, dx: 0, opacity: 1 },
  ];
  return (
    <div className="relative" style={{ width: 56, height: 62 }}>
      {stackCoins.map((sc, i) => (
        <div
          key={i}
          className="absolute left-0 top-0 flex items-center justify-center rounded-full"
          style={{ width: 56, height: 56, transform: `translate(${sc.dx}px, ${sc.dy}px)`, background: color, border: `2px solid ${border}`, opacity: sc.opacity, zIndex: i }}
        >
          {i === stackCoins.length - 1 && (
            <span style={{ fontSize: '1.8rem', lineHeight: 1 }}>{emoji}</span>
          )}
        </div>
      ))}
    </div>
  );
}

export default function QuickAddCoins({ onAdd, onCustom, onDragStateChange, isNegative, onToggleNegative }: QuickAddCoinsProps) {
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const denominations = isNegative ? NEGATIVE_DENOMINATIONS : POSITIVE_DENOMINATIONS;

  const spawnFloat = useCallback((value: number, index: number) => {
    const id = Date.now() + Math.random();
    const x = index * 80;
    setFloatingTexts((prev) => [...prev, { id, value, x }]);
    setTimeout(() => setFloatingTexts((prev) => prev.filter((f) => f.id !== id)), 600);
  }, []);

  const getOrigin = (index: number, value: number): CoinOrigin | undefined => {
    const btn = buttonRefs.current[index];
    if (!btn) return undefined;
    const rect = btn.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, value };
  };

  const handleTap = (value: number, index: number) => {
    hapticMedium();
    playCoinTap();
    onAdd(value, getOrigin(index, value));
    spawnFloat(value, index);
  };

  const handleDragEnd = (value: number, index: number, _: unknown, info: PanInfo) => {
    onDragStateChange?.(false);
    if (info.offset.y < -80) {
      hapticMedium();
      playCoinTap();
      onAdd(value, getOrigin(index, value));
      spawnFloat(value, index);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Floating +N / -N texts */}
      <div className="relative h-6 w-[240px]">
        <AnimatePresence>
          {floatingTexts.map((ft) => (
            <motion.span
              key={ft.id}
              initial={{ opacity: 1, y: 0, x: ft.x + 20 }}
              animate={{ opacity: 0, y: -25 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="pointer-events-none absolute text-base font-extrabold"
              style={{ color: isNegative ? '#FF6B6B' : '#FFD700' }}
            >
              {ft.value > 0 ? '+' : ''}{ft.value}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      {/* Coin panel */}
      <div
        className="rounded-3xl px-5 pt-3 pb-4"
        style={{
          background: 'rgba(255,255,255,0.95)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
        }}
      >
        {/* +/- toggle at top */}
        <div className="flex justify-end mb-2">
          <button
            onClick={onToggleNegative}
            className="rounded-full px-3 py-1 text-xs font-bold transition-all active:scale-95"
            style={{
              backgroundColor: isNegative ? '#FFEBEE' : '#F3E8FF',
              color: isNegative ? '#C62828' : '#9B59B6',
            }}
          >
            {isNegative ? '😊 Switch to +' : '😞 Switch to −'}
          </button>
        </div>

        {/* Coin stacks */}
        <div className="flex items-end justify-center gap-5">
          {denominations.map((denom, index) => (
            <div key={denom.value} className="flex flex-col items-center gap-1">
              <motion.button
                ref={(el) => { buttonRefs.current[index] = el; }}
                whileTap={{ scaleY: 0.9, scaleX: 1.02 }}
                drag={!isNegative}
                dragSnapToOrigin
                dragElastic={0.6}
                onDragStart={() => onDragStateChange?.(true)}
                onDragEnd={(e, info) => handleDragEnd(denom.value, index, e, info)}
                onClick={() => handleTap(denom.value, index)}
                className="coin-stack-bob select-none touch-none"
                style={{
                  '--bob-dur': `${2.8 + index * 0.5}s`,
                  '--bob-delay': `${index * 0.6}s`,
                } as React.CSSProperties}
              >
                {isNegative ? (
                  <SadCoinStack
                    emoji={(denom as typeof NEGATIVE_DENOMINATIONS[0]).emoji}
                    color={denom.color}
                    border={denom.border}
                    label={denom.label}
                  />
                ) : (
                  <CoinStack color={denom.color} border={denom.border} label={denom.label} />
                )}
              </motion.button>
              <span
                className="font-bold text-sm"
                style={{ color: isNegative ? '#C62828' : '#9B59B6' }}
              >
                {denom.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Custom amount link */}
      <button
        onClick={onCustom}
        className="text-xs font-semibold text-white/50 underline underline-offset-2 decoration-white/30"
      >
        Add custom amount
      </button>
    </div>
  );
}
