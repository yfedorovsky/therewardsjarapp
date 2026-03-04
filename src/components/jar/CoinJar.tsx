import { useMemo, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { hapticHeavy } from '@/lib/haptics';
import { playCoinDrop } from '@/lib/sounds';

const COIN_PALETTE = [
  { fill: '#FF6BB5', border: '#D44A94', star: 'rgba(255,255,255,0.75)' }, // pink
  { fill: '#FFD700', border: '#D4AF00', star: 'rgba(255,255,255,0.7)' },  // yellow
  { fill: '#4F8EF7', border: '#3B6FD4', star: 'rgba(255,255,255,0.7)' },  // blue
  { fill: '#4ECDC4', border: '#38A89D', star: 'rgba(255,255,255,0.7)' },  // teal
  { fill: '#9B59B6', border: '#7D3FA3', star: 'rgba(255,255,255,0.65)' }, // purple
];

const SPARKLE_COLORS = ['#FFD700', '#FF6BB5', '#4F8EF7', '#9B59B6'];

const MAX_VISUAL_CAPACITY = 500;
const MAX_VISIBLE_COINS = 45;

const JAR_BODY_PATH = 'M44 78 Q40 78 38 92 L36 218 Q36 248 66 250 L134 250 Q164 248 164 218 L162 92 Q160 78 156 78 Z';
const JAR_SHOULDER_PATH = 'M44 78 Q44 66 64 60 L136 60 Q156 66 156 78';

const COIN_BOUNDS = { left: 48, right: 152, bottom: 238, top: 85 };

interface CoinData {
  cx: number; cy: number; r: number; rotation: number; colorIndex: number;
}

function generateCoins(count: number): CoinData[] {
  if (count === 0) return [];
  const coins: CoinData[] = [];
  const coinRadius = 11;
  const usableWidth = COIN_BOUNDS.right - COIN_BOUNDS.left;

  for (let i = 0; i < count; i++) {
    const s1 = ((i * 137 + 73) % 1000) / 1000;
    const s2 = ((i * 251 + 41) % 1000) / 1000;
    const s3 = ((i * 89 + 17) % 1000) / 1000;
    const s4 = ((i * 173 + 59) % 1000) / 1000;

    const coinsPerRow = 5;
    const row = Math.floor(i / coinsPerRow);
    const inRow = i % coinsPerRow;

    const rowHeight = coinRadius * 1.9;
    const baseY = COIN_BOUNDS.bottom - coinRadius - row * rowHeight;
    const jitterY = (s2 - 0.5) * 5;
    const cy = baseY + jitterY;
    if (cy < COIN_BOUNDS.top) continue;

    const slotWidth = usableWidth / coinsPerRow;
    const baseX = COIN_BOUNDS.left + inRow * slotWidth + slotWidth / 2;
    const jitterX = (s1 - 0.5) * slotWidth * 0.5;
    const cx = Math.max(COIN_BOUNDS.left + coinRadius, Math.min(COIN_BOUNDS.right - coinRadius, baseX + jitterX));
    const rotation = (s3 - 0.5) * 30;
    const colorIndex = Math.floor(s4 * COIN_PALETTE.length);

    coins.push({ cx, cy, r: coinRadius, rotation, colorIndex });
  }
  return coins;
}

interface Sparkle { id: number; angle: number; color: string; }

function lighten(hex: string, amount: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgb(${Math.min(255, Math.round(r + (255 - r) * amount))},${Math.min(255, Math.round(g + (255 - g) * amount))},${Math.min(255, Math.round(b + (255 - b) * amount))})`;
}

function darken(hex: string, amount: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgb(${Math.max(0, Math.round(r * (1 - amount)))},${Math.max(0, Math.round(g * (1 - amount)))},${Math.max(0, Math.round(b * (1 - amount)))})`;
}

interface CoinJarProps {
  points: number;
  kidName: string;
  kidColor?: string;
  glowing?: boolean;
  isNegative?: boolean;
}

export default function CoinJar({ points, kidName, kidColor = '#9B59B6', glowing = false, isNegative = false }: CoinJarProps) {
  const fillLevel = Math.min(points / MAX_VISUAL_CAPACITY, 1.0);
  const targetCount = Math.min(Math.max(Math.round(fillLevel * MAX_VISIBLE_COINS), 0), MAX_VISIBLE_COINS);

  const [displayCount, setDisplayCount] = useState(targetCount);
  const [jiggle, setJiggle] = useState(false);
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);
  const rafRef = useRef(0);
  const prevPoints = useRef(points);

  useEffect(() => {
    if (points !== prevPoints.current && prevPoints.current >= 0) {
      setJiggle(true);
      setTimeout(() => setJiggle(false), 350);

      const newSparkles: Sparkle[] = Array.from({ length: 6 }, (_, i) => ({
        id: Date.now() + i,
        angle: i * 60 + Math.random() * 20 - 10,
        color: isNegative ? '#FF6B6B' : SPARKLE_COLORS[i % SPARKLE_COLORS.length],
      }));
      setSparkles(newSparkles);
      setTimeout(() => setSparkles([]), 600);

      hapticHeavy();
      playCoinDrop();
    }
    prevPoints.current = points;
  }, [points, isNegative]);

  useEffect(() => {
    const from = displayCount;
    const to = targetCount;
    if (from === to) return;
    const steps = Math.abs(to - from);
    const stepDuration = Math.min(80, 400 / steps);
    let step = 0;
    const tick = () => {
      step++;
      setDisplayCount(from + Math.sign(to - from) * step);
      if (step < steps) rafRef.current = window.setTimeout(tick, stepDuration) as unknown as number;
    };
    rafRef.current = window.setTimeout(tick, stepDuration) as unknown as number;
    return () => clearTimeout(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetCount]);

  const coins = useMemo(() => generateCoins(displayCount), [displayCount]);

  const lidColor = kidColor;
  const lidLight = lighten(kidColor, 0.3);
  const lidDark = darken(kidColor, 0.25);
  const glowColor = isNegative ? '#FF4444' : '#B066FF';
  const ribbonColor = kidColor;

  // Stripe offsets for diagonal lid texture
  const stripeOffsets = [-20, -4, 12, 28, 44, 60, 76, 92, 108, 124, 140];

  return (
    <div className="relative flex flex-col items-center">
      {/* Sparkle burst particles */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <AnimatePresence>
          {sparkles.map((sparkle) => {
            const rad = (sparkle.angle * Math.PI) / 180;
            return (
              <motion.div
                key={sparkle.id}
                initial={{ opacity: 1, scale: 0.3, x: 0, y: -20 }}
                animate={{ opacity: 0, scale: 1.5, x: Math.cos(rad) * 55, y: Math.sin(rad) * 55 - 30 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="absolute"
              >
                <svg viewBox="0 0 10 10" width="10" height="10">
                  <path d="M5 0 L5.8 3.3 L10 5 L5.8 6.7 L5 10 L4.2 6.7 L0 5 L4.2 3.3 Z" fill={sparkle.color} />
                </svg>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <motion.div
        animate={jiggle ? { rotate: [0, -1.5, 1.5, -1, 0.5, 0] } : { rotate: 0 }}
        transition={{ duration: 0.35, ease: 'easeInOut' }}
      >
        <svg viewBox="0 0 200 290" className="w-[65vw] max-w-[280px]" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="jarGlassBody" cx="0.5" cy="0.4" r="0.6">
              <stop offset="0%" stopColor="rgba(220, 200, 255, 0.18)" />
              <stop offset="100%" stopColor="rgba(180, 160, 230, 0.12)" />
            </radialGradient>
            <linearGradient id="jarShineLeft" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="jarShineRight" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="jarInnerGlow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="rgba(255,255,255,0.06)" />
              <stop offset="100%" stopColor="rgba(100,60,160,0.08)" />
            </radialGradient>
            <clipPath id="jarBodyClip">
              <path d={JAR_BODY_PATH} />
            </clipPath>
            <clipPath id="lidBodyClip">
              <rect x="44" y="22" width="112" height="34" rx="8" ry="8" />
            </clipPath>
            <symbol id="coinStar" viewBox="0 0 20 20">
              <path d="M10 1 L12.5 7.2 L19 7.8 L14 12.2 L15.5 18.6 L10 15.2 L4.5 18.6 L6 12.2 L1 7.8 L7.5 7.2 Z" />
            </symbol>
          </defs>

          {/* Negative mode red ambient glow */}
          {isNegative && (
            <ellipse cx="100" cy="165" rx="95" ry="115" fill={glowColor} opacity="0.12" className="jar-glow" />
          )}

          {/* Drag-over glow ring */}
          {glowing && (
            <ellipse cx="100" cy="165" rx="92" ry="110" fill="none" stroke={glowColor} strokeWidth="3" className="jar-glow" />
          )}

          {/* ===== LID ===== */}
          {/* Lid side body */}
          <rect x="44" y="22" width="112" height="34" rx="8" ry="8" fill={lidColor} />
          {/* Lid side darker bottom band for 3D depth */}
          <rect x="44" y="46" width="112" height="10" rx="5" ry="5" fill={lidDark} />
          {/* Diagonal stripes on lid */}
          <g clipPath="url(#lidBodyClip)" opacity="0.18">
            {stripeOffsets.map((offset, i) => (
              <line key={i} x1={44 + offset} y1={12} x2={44 + offset - 28} y2={68} stroke="white" strokeWidth="5" />
            ))}
          </g>
          {/* Lid top ellipse */}
          <ellipse cx="100" cy="24" rx="56" ry="13" fill={lidLight} />
          {/* Highlight on top ellipse */}
          <ellipse cx="92" cy="21" rx="26" ry="6" fill="rgba(255,255,255,0.4)" />
          {/* Coin slot */}
          <rect x="88" y="16" width="24" height="8" rx="4" fill="rgba(0,0,0,0.5)" />
          <rect x="89" y="16" width="22" height="3" rx="1.5" fill="rgba(255,255,255,0.08)" />

          {/* ===== JAR BODY ===== */}
          <path d={JAR_BODY_PATH} fill="url(#jarGlassBody)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
          <path d={JAR_BODY_PATH} fill="url(#jarInnerGlow)" />

          {/* ===== COINS ===== */}
          <g clipPath="url(#jarBodyClip)">
            {coins.map((coin, i) => {
              const palette = COIN_PALETTE[coin.colorIndex];
              const dur = 2.5 + (i % 5) * 0.4;
              const delay = (i % 7) * 0.3;
              return (
                <g
                  key={i}
                  className="coin-idle"
                  style={{ '--dur': `${dur}s`, '--delay': `${delay}s` } as React.CSSProperties}
                  transform={`rotate(${coin.rotation} ${coin.cx} ${coin.cy})`}
                >
                  <ellipse cx={coin.cx} cy={coin.cy + 3} rx={coin.r} ry={coin.r * 0.35} fill="rgba(0,0,0,0.12)" />
                  <circle cx={coin.cx} cy={coin.cy} r={coin.r} fill={palette.fill} />
                  <circle cx={coin.cx} cy={coin.cy} r={coin.r - 1} fill="none" stroke={palette.border} strokeWidth="2" opacity="0.6" />
                  <circle cx={coin.cx - 1.5} cy={coin.cy - 1.5} r={coin.r * 0.55} fill="rgba(255,255,255,0.15)" />
                  <use href="#coinStar" x={coin.cx - coin.r * 0.5} y={coin.cy - coin.r * 0.5} width={coin.r} height={coin.r} fill={palette.star} />
                </g>
              );
            })}
          </g>

          {/* ===== GLASS HIGHLIGHTS ===== */}
          <path d="M48 92 Q46 90 44 92 L42 200 Q44 218 48 200 Z" fill="url(#jarShineLeft)" opacity="0.5" />
          <path d="M54 97 Q53 95 52 97 L51 175 Q52 180 54 175 Z" fill="url(#jarShineLeft)" opacity="0.3" />
          <path d="M156 97 Q158 95 159 97 L160 185 Q158 195 156 185 Z" fill="url(#jarShineRight)" opacity="0.25" />

          {/* ===== SHOULDER ===== */}
          <path d={JAR_SHOULDER_PATH} fill="url(#jarGlassBody)" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />

          {/* ===== RIM ===== */}
          <path d="M58 58 Q58 50 66 48 L134 48 Q142 50 142 58 Q142 62 134 63 L66 63 Q58 62 58 58 Z" fill="rgba(200,180,240,0.28)" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" />
          <path d="M62 55 Q62 52 70 51 L130 51 Q138 52 138 55" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="0.8" />

          {/* Glass sparkle marks */}
          <g opacity="0.65">
            <line x1="52" y1="100" x2="52" y2="107" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="48.5" y1="103.5" x2="55.5" y2="103.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
          </g>
          <g opacity="0.4">
            <line x1="56" y1="140" x2="56" y2="144" stroke="white" strokeWidth="0.8" strokeLinecap="round" />
            <line x1="54" y1="142" x2="58" y2="142" stroke="white" strokeWidth="0.8" strokeLinecap="round" />
          </g>
          <g opacity="0.5">
            <line x1="63" y1="83" x2="63" y2="88" stroke="white" strokeWidth="0.9" strokeLinecap="round" />
            <line x1="60.5" y1="85.5" x2="65.5" y2="85.5" stroke="white" strokeWidth="0.9" strokeLinecap="round" />
          </g>

          {/* ===== RIBBON BANNER ===== */}
          <g transform="translate(0, 258)">
            {/* Ribbon body */}
            <path d="M30 0 L170 0 L182 16 L170 32 L30 32 L18 16 Z" fill={ribbonColor} />
            {/* Ribbon shine */}
            <path d="M30 0 L170 0 L170 10 L30 10 Z" fill="rgba(255,255,255,0.2)" />
            {/* Ribbon shadow at bottom */}
            <path d="M30 24 L170 24 L182 16 L170 32 L30 32 L18 16 Z" fill={lidDark} opacity="0.3" />
            {/* Kid name */}
            <text
              x="100"
              y="20"
              textAnchor="middle"
              dominantBaseline="middle"
              fill="white"
              fontFamily="Fredoka, system-ui, sans-serif"
              fontSize="16"
              fontWeight="700"
              style={{ textShadow: '0 1px 3px rgba(0,0,0,0.3)' }}
            >
              {kidName}
            </text>
          </g>
        </svg>
      </motion.div>
    </div>
  );
}
