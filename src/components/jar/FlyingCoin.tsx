import { motion } from 'framer-motion';
import { COIN_DENOMINATIONS } from '@/lib/constants';

export interface FlyingCoinData {
  id: number;
  /** Viewport coordinates of the coin's centre. */
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  /** Signed: negative for a sad coin taking stars away. */
  value: number;
}

interface FlyingCoinProps {
  coins: FlyingCoinData[];
  onLanded: (id: number) => void;
}

const SIZE = 40;

/** Coins arcing from the tray into the jar. */
export default function FlyingCoin({ coins, onLanded }: FlyingCoinProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-30" aria-hidden="true">
      {coins.map((coin) => {
        const x0 = coin.startX - SIZE / 2;
        const y0 = coin.startY - SIZE / 2;
        const x1 = coin.endX - SIZE / 2;
        const y1 = coin.endY - SIZE / 2;
        const apexY = Math.min(y0, y1) - 70;
        const colors =
          coin.value < 0
            ? { color: '#F4513B', border: '#B8261C' }
            : (COIN_DENOMINATIONS.find((d) => d.value === coin.value) ?? COIN_DENOMINATIONS[0]);

        return (
          <motion.div
            key={coin.id}
            initial={{ x: x0, y: y0, scale: 1 }}
            animate={{ x: [x0, (x0 + x1) / 2, x1], y: [y0, apexY, y1], scale: [1, 1.1, 0.6] }}
            transition={{ duration: 0.5, ease: [0.22, 0.68, 0.35, 1] }}
            onAnimationComplete={() => onLanded(coin.id)}
            className="absolute top-0 left-0 flex items-center justify-center rounded-full text-xs font-extrabold text-white"
            style={{
              width: SIZE,
              height: SIZE,
              background: colors.color,
              border: `2px solid ${colors.border}`,
              boxShadow: `0 4px 16px ${colors.color}60`,
              textShadow: '0 1px 2px rgba(0,0,0,0.2)',
            }}
          >
            {coin.value < 0 ? '\u2212' : '+'}
            {Math.abs(coin.value)}
          </motion.div>
        );
      })}
    </div>
  );
}
