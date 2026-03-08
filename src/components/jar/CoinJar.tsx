import { useMemo, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const COIN_ASSETS = [
  '/assets/jar/points_pink_star.png',
  '/assets/jar/points_blue_star.png',
  '/assets/jar/points_blue_star-.png',
];

const SAD_COIN_ASSETS = [
  '/assets/jar/sad_face-5.png',
  '/assets/jar/sad_face-10.png',
  '/assets/jar/sad_face-20.png',
];

const MAX_VISIBLE_COINS = 15;
const MAX_WEEKLY_SCALE = 300;

function getLid(kidColor: string): string {
  if (kidColor === '#4F8EF7') return '/assets/jar/jar_lid_blue.png';
  if (kidColor === '#FBBF24') return '/assets/jar/jar_lid_yellow.png';
  return '/assets/jar/jar_lid_pink.png';
}

interface CoinItem {
  id: number;
  src: string;
  rotation: number;
  xJitter: number;
  scale: number;
}

function buildCoinList(count: number, isNegative: boolean): CoinItem[] {
  const assets = isNegative ? SAD_COIN_ASSETS : COIN_ASSETS;
  return Array.from({ length: count }, (_, i) => {
    const s1 = ((i * 137 + 73) % 97) / 97;
    const s2 = ((i * 251 + 41) % 89) / 89;
    const s3 = ((i * 89 + 17) % 79) / 79;
    return {
      id: i,
      src: assets[i % assets.length],
      rotation: (s1 - 0.5) * 18,
      xJitter: (s2 - 0.5) * 10,
      scale: 0.88 + s3 * 0.24,
    };
  });
}

interface DroppingCoin {
  id: number;
  src: string;
}

export interface CoinJarProps {
  weeklyPoints: number;
  kidColor?: string;
  isNegative?: boolean;
  dropTrigger?: number;
  dropValue?: number;
}

export default function CoinJar({
  weeklyPoints,
  kidColor = '#F76FAB',
  isNegative = false,
  dropTrigger = 0,
  dropValue = 5,
}: CoinJarProps) {
  const coinCount = Math.min(
    Math.round((Math.max(weeklyPoints, 0) / MAX_WEEKLY_SCALE) * MAX_VISIBLE_COINS),
    MAX_VISIBLE_COINS,
  );

  const [displayCount, setDisplayCount] = useState(coinCount);
  const [droppingCoins, setDroppingCoins] = useState<DroppingCoin[]>([]);
  const prevTrigger = useRef(dropTrigger);

  useEffect(() => {
    if (displayCount === coinCount) return;
    const diff = coinCount - displayCount;
    const step = Math.sign(diff);
    const delay = Math.max(50, 300 / Math.abs(diff));
    const t = setTimeout(() => setDisplayCount((c) => c + step), delay);
    return () => clearTimeout(t);
  }, [coinCount, displayCount]);

  useEffect(() => {
    if (dropTrigger === prevTrigger.current) return;
    prevTrigger.current = dropTrigger;
    const assets = isNegative ? SAD_COIN_ASSETS : COIN_ASSETS;
    const idx = dropValue === 5 ? 0 : dropValue === 10 ? 1 : 2;
    const coin: DroppingCoin = { id: Date.now(), src: assets[Math.abs(idx) % assets.length] };
    setDroppingCoins((prev) => [...prev, coin]);
    setTimeout(() => setDroppingCoins((prev) => prev.filter((c) => c.id !== coin.id)), 700);
  }, [dropTrigger, isNegative, dropValue]);

  const coins = useMemo(() => buildCoinList(displayCount, isNegative), [displayCount, isNegative]);
  const lidSrc = getLid(kidColor);
  const outlineSrc = isNegative
    ? '/assets/jar/jar_outline_sad.png'
    : '/assets/jar/jar_outline.png';

  return (
    <div className="relative flex justify-center" style={{ width: '82vw', maxWidth: 300 }}>
      <div className="relative w-full">
        {/* Jar outline — on top so coins appear inside */}
        <img src={outlineSrc} alt="" className="relative w-full pointer-events-none select-none" style={{ zIndex: 20 }} draggable={false} />

        {/* Coin pile */}
        <div
          className="absolute flex flex-wrap-reverse justify-center items-end gap-1"
          style={{ zIndex: 10, bottom: '8%', left: '12%', right: '12%', minHeight: 60 }}
        >
          <AnimatePresence>
            {coins.map((coin) => (
              <motion.img
                key={coin.id}
                src={coin.src}
                alt=""
                draggable={false}
                initial={{ y: -30, opacity: 0, scale: 0.6 }}
                animate={{ y: 0, opacity: 1, scale: coin.scale }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                style={{ width: 54, height: 54, rotate: coin.rotation, marginLeft: coin.xJitter, objectFit: 'contain', zIndex: 10 }}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Floor shadow */}
        <img
          src="/assets/jar/jar_shadow.png"
          alt=""
          className="absolute pointer-events-none select-none"
          style={{ zIndex: 9, bottom: '9%', left: '10%', width: '80%', opacity: 0.7 }}
          draggable={false}
        />

        {/* Lid */}
        <img
          src={lidSrc}
          alt=""
          className="absolute pointer-events-none select-none"
          style={{ zIndex: 30, top: '-2%', left: '5%', width: '90%' }}
          draggable={false}
        />

        {/* Drop animation */}
        <AnimatePresence>
          {droppingCoins.map((dc) => (
            <motion.img
              key={dc.id}
              src={dc.src}
              alt=""
              draggable={false}
              className="absolute pointer-events-none select-none"
              style={{ zIndex: 25, width: 48, height: 48, left: '50%', marginLeft: -24, top: '0%' }}
              initial={{ y: 0, opacity: 1, scale: 1 }}
              animate={{ y: '55%', opacity: 0, scale: 0.7 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: [0.3, 0, 0.7, 1] }}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
