import { useRef } from 'react';
import { motion, type PanInfo } from 'framer-motion';
import { COIN_DENOMINATIONS } from '@/lib/constants';
import { hapticMedium } from '@/lib/haptics';
import { playCoinTap } from '@/lib/sounds';

export interface CoinOrigin {
  /** Viewport coordinates the coin should fly from. */
  x: number;
  y: number;
}

interface QuickAddCoinsProps {
  onAdd: (points: number, origin: CoinOrigin) => void;
  /** Whether a viewport point is over the jar (the drop target). */
  isOverJar: (x: number, y: number) => boolean;
  onDragStateChange: (dragging: boolean) => void;
}

const STACK = [
  { dy: 6, dx: 2, opacity: 0.5 },
  { dy: 3, dx: 1, opacity: 0.7 },
  { dy: 0, dx: 0, opacity: 1 },
];

/** Small stacked coin pile for a denomination button */
function CoinStack({ color, border, label }: { color: string; border: string; label: string }) {
  return (
    <div className="relative h-[62px] w-14">
      {STACK.map((coin, i) => (
        <div
          key={i}
          className="absolute top-0 left-0 flex h-14 w-14 items-center justify-center rounded-full"
          style={{
            transform: `translate(${coin.dx}px, ${coin.dy}px)`,
            background: color,
            border: `2px solid ${border}`,
            opacity: coin.opacity,
          }}
        >
          {i === STACK.length - 1 && (
            <>
              <svg viewBox="0 0 20 20" width="34" height="34" className="absolute opacity-25">
                <path
                  d="M10 1 L12.5 7.2 L19 7.8 L14 12.2 L15.5 18.6 L10 15.2 L4.5 18.6 L6 12.2 L1 7.8 L7.5 7.2 Z"
                  fill="white"
                />
              </svg>
              <span
                className="relative text-[15px] font-extrabold text-white"
                style={{ textShadow: '0 1px 2px rgba(0,0,0,0.35)' }}
              >
                {label}
              </span>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

/** The shelf of coins: tap one, or drag it into the jar. */
export default function QuickAddCoins({ onAdd, isOverJar, onDragStateChange }: QuickAddCoinsProps) {
  // A drag that ends over its own button still fires `click`; this tells the two apart.
  const dragged = useRef(false);

  const award = (value: number, origin: CoinOrigin) => {
    hapticMedium();
    playCoinTap();
    onAdd(value, origin);
  };

  const handleClick = (value: number, button: HTMLButtonElement) => {
    if (dragged.current) return;
    const rect = button.getBoundingClientRect();
    award(value, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  };

  const handleDragEnd = (value: number, info: PanInfo) => {
    onDragStateChange(false);
    if (isOverJar(info.point.x, info.point.y)) award(value, info.point);
  };

  return (
    <div
      className="flex items-end justify-center gap-5 rounded-3xl px-6 pt-3.5 pb-2.5"
      style={{
        background: 'rgba(255,255,255,0.14)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
      }}
    >
      {COIN_DENOMINATIONS.map((coin, index) => (
        <motion.button
          key={coin.value}
          type="button"
          aria-label={`Add ${coin.value} stars`}
          drag
          dragSnapToOrigin
          dragElastic={0.6}
          whileTap={{ scale: 0.92 }}
          whileDrag={{ scale: 1.12, zIndex: 20 }}
          onPointerDown={() => {
            dragged.current = false;
          }}
          onDragStart={() => {
            dragged.current = true;
            onDragStateChange(true);
          }}
          onDragEnd={(_, info) => handleDragEnd(coin.value, info)}
          onClick={(e) => handleClick(coin.value, e.currentTarget)}
          className="relative touch-none rounded-full select-none"
        >
          {/* The idle bob lives on a child: a CSS animation on the button itself
              would override the transform that drag applies. */}
          <div
            className="coin-stack-bob"
            style={{ '--bob-dur': `${2.8 + index * 0.5}s`, '--bob-delay': `${index * 0.6}s` } as React.CSSProperties}
          >
            <CoinStack color={coin.color} border={coin.border} label={`+${coin.value}`} />
          </div>
        </motion.button>
      ))}
    </div>
  );
}
