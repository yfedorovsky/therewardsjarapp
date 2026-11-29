import { motion } from 'framer-motion';

export interface FlyingCoinData {
  id: number;
  /** Viewport coordinates of the coin's centre. */
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  /** Signed share of the change this coin carries: negative for a sad coin. */
  value: number;
  color: string;
  border: string;
  /** Seconds to wait before launching, so a handful of stars leaves one by one. */
  delay: number;
  /** How far above the higher end of its path the arc peaks, in px. */
  lift: number;
  /** Total rotation over the flight, in degrees. */
  spin: number;
}

interface FlyingCoinProps {
  coins: FlyingCoinData[];
  onLanded: (id: number) => void;
}

const SIZE = 38;
const FLIGHT = { duration: 0.52, ease: [0.22, 0.68, 0.35, 1] as const };
const STAR_PATH = 'M10 1 L12.5 7.2 L19 7.8 L14 12.2 L15.5 18.6 L10 15.2 L4.5 18.6 L6 12.2 L1 7.8 L7.5 7.2 Z';

/** Star coins arcing from the tray into the jar, each with a short fading trail. */
export default function FlyingCoin({ coins, onLanded }: FlyingCoinProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-30" aria-hidden="true">
      {coins.map((coin) => {
        const x0 = coin.startX - SIZE / 2;
        const y0 = coin.startY - SIZE / 2;
        const x1 = coin.endX - SIZE / 2;
        const y1 = coin.endY - SIZE / 2;
        const path = { x: [x0, (x0 + x1) / 2, x1], y: [y0, Math.min(y0, y1) - coin.lift, y1] };

        return (
          <div key={coin.id}>
            {/* Trail: two ghosts following the same arc a beat behind */}
            {[2, 1].map((lag) => (
              <motion.div
                key={lag}
                initial={{ x: x0, y: y0, opacity: 0, scale: 0.6 }}
                animate={{ ...path, opacity: [0, 0.45, 0], scale: [0.6, 0.5, 0.2] }}
                transition={{ ...FLIGHT, delay: coin.delay + lag * 0.05 }}
                className="absolute top-0 left-0 rounded-full"
                style={{ width: SIZE, height: SIZE, background: coin.color }}
              />
            ))}

            <motion.div
              initial={{ x: x0, y: y0, scale: 1, rotate: 0 }}
              animate={{ ...path, scale: [1, 1.18, 0.6], rotate: coin.spin }}
              transition={{ ...FLIGHT, delay: coin.delay }}
              onAnimationComplete={() => onLanded(coin.id)}
              className="absolute top-0 left-0 flex items-center justify-center rounded-full text-xs font-extrabold text-white"
              style={{
                width: SIZE,
                height: SIZE,
                background: coin.color,
                border: `2px solid ${coin.border}`,
                boxShadow: `0 4px 16px ${coin.color}70`,
                textShadow: '0 1px 2px rgba(0,0,0,0.25)',
              }}
            >
              {coin.value < 0 ? (
                `−${-coin.value}`
              ) : (
                <svg viewBox="0 0 20 20" width="22" height="22">
                  <path d={STAR_PATH} fill="rgba(255,255,255,0.92)" />
                </svg>
              )}
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
