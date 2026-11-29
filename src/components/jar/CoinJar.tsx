import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useAnimate, useMotionValue } from 'framer-motion';
import { hapticHeavy, hapticMedium } from '@/lib/haptics';
import { playCoinDrop, playStarsRemoved } from '@/lib/sounds';

// Coin color palette with darker borders and lighter star fills
const COIN_PALETTE = [
  { fill: '#FFD966', border: '#D4B44A', star: 'rgba(255,255,255,0.7)' }, // gold
  { fill: '#FF8C42', border: '#D46E2A', star: 'rgba(255,255,255,0.65)' }, // orange
  { fill: '#4ECDC4', border: '#38A89D', star: 'rgba(255,255,255,0.7)' }, // teal
  { fill: '#C084FC', border: '#9A5BD6', star: 'rgba(255,255,255,0.65)' }, // lilac
  { fill: '#FF6B6B', border: '#D44E4E', star: 'rgba(255,255,255,0.65)' }, // coral
];

const SPARKLE_COLORS = ['#FFD966', '#FFFFFF', '#FFE082', '#FFC107'];
const SPARKLE_ANGLES = [-8, 38, 82, 128, 172, 216, 262, 308];
/** Where stars fly off to when they are taken out of the jar: [x, peak y]. */
const ESCAPE_PATHS = [
  [-58, -64],
  [-22, -84],
  [24, -80],
  [60, -58],
];
const STAR_PATH = 'M10 1 L12.5 7.2 L19 7.8 L14 12.2 L15.5 18.6 L10 15.2 L4.5 18.6 L6 12.2 L1 7.8 L7.5 7.2 Z';
/** Changes this close together are shown as one running total. */
const COMBO_WINDOW_MS = 1100;

/** Balance at which the jar looks full. */
const FULL_JAR = 500;
const COINS_PER_ROW = 5;
const COIN_ROWS = 7;
const MAX_VISIBLE_COINS = COINS_PER_ROW * COIN_ROWS;
const COIN_RADIUS = 11;

// The actual jar body path — used for both rendering and clipping
// Mason jar: wide rounded body, slight shoulder narrowing to neck
const JAR_BODY_PATH = 'M44 78 Q40 78 38 92 L36 218 Q36 248 66 250 L134 250 Q164 248 164 218 L162 92 Q160 78 156 78 Z';
// The neck (the flat top of the shoulder) and the lid above it are sized together:
// the lid overhangs the opening by 2 units a side, like a screw-on lid.
const JAR_SHOULDER_PATH = 'M44 78 Q44 66 63 60 L137 60 Q156 66 156 78';

// Coin layout bounds — must be well INSIDE the jar body path
const COIN_BOUNDS = { left: 48, right: 152, bottom: 238 };

/**
 * How many coins to draw for a balance. The curve is concave so the first few
 * stars visibly land in the jar, while it still takes FULL_JAR to fill it.
 */
function coinCountFor(points: number): number {
  if (points <= 0) return 0;
  const fill = Math.sqrt(Math.min(points, FULL_JAR) / FULL_JAR);
  return Math.max(1, Math.round(fill * MAX_VISIBLE_COINS));
}

interface CoinData {
  cx: number;
  cy: number;
  rotation: number;
  colorIndex: number;
}

/**
 * Deterministic coin positions that look naturally piled inside the jar.
 * Seeded pseudo-random, so coins never shuffle between renders.
 */
function generateCoins(count: number): CoinData[] {
  const coins: CoinData[] = [];
  const slotWidth = (COIN_BOUNDS.right - COIN_BOUNDS.left) / COINS_PER_ROW;
  const rowHeight = COIN_RADIUS * 1.9;

  for (let i = 0; i < count; i++) {
    const s1 = ((i * 137 + 73) % 1000) / 1000;
    const s2 = ((i * 251 + 41) % 1000) / 1000;
    const s3 = ((i * 89 + 17) % 1000) / 1000;
    const s4 = ((i * 173 + 59) % 1000) / 1000;

    const row = Math.floor(i / COINS_PER_ROW);
    const inRow = i % COINS_PER_ROW;

    const cy = COIN_BOUNDS.bottom - COIN_RADIUS - row * rowHeight + (s2 - 0.5) * 5;
    const baseX = COIN_BOUNDS.left + inRow * slotWidth + slotWidth / 2;
    const cx = Math.max(
      COIN_BOUNDS.left + COIN_RADIUS,
      Math.min(COIN_BOUNDS.right - COIN_RADIUS, baseX + (s1 - 0.5) * slotWidth * 0.5),
    );

    coins.push({
      cx,
      cy,
      rotation: (s3 - 0.5) * 30,
      colorIndex: Math.floor(s4 * COIN_PALETTE.length),
    });
  }

  return coins;
}

interface CoinJarProps {
  points: number;
  /** Highlights the jar as a drop target. */
  glowing?: boolean;
  /** The "sad side": the jar wears a red halo while stars are being taken away. */
  sad?: boolean;
}

// The red glow follows the jar body, which sits inside the SVG's box by these margins.
const BODY_BOX = 'absolute top-[17%] right-[4.5%] bottom-[2.8%] left-[4.5%] rounded-[22%/15%]';
const RED_GLOW = '0 0 34px 10px rgba(255, 64, 88, 0.85), inset 0 0 34px rgba(255, 64, 88, 0.45)';

/**
 * Mount one instance per kid (key it by kid id): after mount, any increase in
 * `points` is celebrated as "a coin just landed" and any decrease is shown as
 * stars leaving the jar.
 */
export default function CoinJar({ points, glowing = false, sad = false }: CoinJarProps) {
  const count = coinCountFor(points);
  const coins = useMemo(() => generateCoins(count), [count]);
  // The animation scope is the whole component, so selectors can reach the
  // popup and glow layers as well as the jar itself.
  const [scopeRef, animate] = useAnimate<HTMLDivElement>();
  const jarRef = useRef<HTMLDivElement>(null);

  // Derived during render from the previous props: which coins are new (they
  // get the drop-in animation) and how many times stars have been added.
  const [seen, setSeen] = useState({ points, count, firstNewCoin: count, bursts: 0, losses: 0, delta: 0 });
  if (seen.points !== points) {
    setSeen({
      points,
      count,
      firstNewCoin: count > seen.count ? seen.count : count,
      bursts: points > seen.points ? seen.bursts + 1 : seen.bursts,
      losses: points < seen.points ? seen.losses + 1 : seen.losses,
      delta: points - seen.points,
    });
  }
  const { firstNewCoin, bursts, losses, delta } = seen;

  // The "+15" / "−5" that pops above the lid. A run of landings adds up.
  const popupText = useMotionValue('');
  const popupColor = useMotionValue('#FFE27A');
  const combo = useRef({ total: 0, hits: 0, timer: 0 });
  useEffect(() => {
    const run = combo.current;
    return () => window.clearTimeout(run.timer);
  }, []);

  useEffect(() => {
    if (bursts + losses === 0) return;

    // Running total for the popup.
    const run = combo.current;
    const continuing = run.total !== 0 && Math.sign(run.total) === Math.sign(delta);
    run.total = continuing ? run.total + delta : delta;
    run.hits = continuing ? run.hits + 1 : 1;
    window.clearTimeout(run.timer);
    popupText.set(`${run.total > 0 ? '+' : '\u2212'}${Math.abs(run.total)}`);
    popupColor.set(run.total > 0 ? '#FFE27A' : '#FF9AA8');
    const pop = animate(
      '[data-change-popup]',
      { opacity: 1, y: [8, 0], scale: [0.8, 1.15, 1] },
      { duration: 0.24, ease: 'easeOut' },
    );
    run.timer = window.setTimeout(() => {
      run.total = 0;
      run.hits = 0;
      animate('[data-change-popup]', { opacity: 0, y: -16 }, { duration: 0.3, ease: 'easeIn' });
    }, COMBO_WINDOW_MS);

    const jar = jarRef.current;
    if (!jar) return;
    let reaction;
    if (delta > 0) {
      // A star landed: clink, and the jar squashes and rocks on its base.
      hapticHeavy();
      playCoinDrop(run.hits - 1);
      reaction = animate(
        jar,
        { rotate: [0, -1.6, 1.6, -1, 0.5, 0], scaleY: [1, 0.972, 1.014, 1], scaleX: [1, 1.018, 0.994, 1] },
        { duration: 0.36, ease: 'easeInOut' },
      );
    } else {
      // Stars taken away: the jar shakes its head and flashes red.
      hapticMedium();
      playStarsRemoved();
      reaction = animate(jar, { x: [0, -7, 7, -5, 5, -2, 0] }, { duration: 0.42, ease: 'easeInOut' });
      animate('[data-red-flash]', { opacity: [0, 1, 0] }, { duration: 0.6, ease: 'easeOut' });
    }

    return () => {
      pop.stop();
      reaction.stop();
    };
  }, [bursts, losses, delta, animate, popupText, popupColor]);

  return (
    <div ref={scopeRef} className="relative">
      {/* Running total of what just changed */}
      <motion.div
        data-change-popup
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-9 z-20 text-center text-[28px] leading-none font-extrabold opacity-0"
        style={{ color: popupColor, textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}
      >
        {popupText}
      </motion.div>

      {/* A star landed: a ring ripples out of the mouth and sparkles scatter */}
      {bursts > 0 && (
        <div className="pointer-events-none absolute inset-x-0 top-[12%] z-10 flex justify-center" aria-hidden="true">
          <motion.div
            key={`ring-${bursts}`}
            initial={{ opacity: 0.85, scale: 0.35 }}
            animate={{ opacity: 0, scale: 1.7 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="absolute -top-5 h-10 w-24 rounded-[50%] border-2 border-gold"
          />
          {SPARKLE_ANGLES.map((angle, i) => {
            const rad = (angle * Math.PI) / 180;
            const reach = i % 2 === 0 ? 66 : 46;
            return (
              <motion.div
                key={`${bursts}-${i}`}
                initial={{ opacity: 1, scale: 0.3, x: 0, y: 0, rotate: 0 }}
                animate={{
                  opacity: 0,
                  scale: i % 2 === 0 ? 1.7 : 1.1,
                  x: Math.cos(rad) * reach,
                  y: Math.sin(rad) * reach - 10,
                  rotate: 90,
                }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="absolute"
              >
                <svg viewBox="0 0 10 10" width="12" height="12">
                  <path
                    d="M5 0 L5.8 3.3 L10 5 L5.8 6.7 L5 10 L4.2 6.7 L0 5 L4.2 3.3 Z"
                    fill={SPARKLE_COLORS[i % SPARKLE_COLORS.length]}
                  />
                </svg>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Stars taken away: a few hop out of the mouth and fall away */}
      {losses > 0 && (
        <div className="pointer-events-none absolute inset-x-0 top-[10%] z-10 flex justify-center" aria-hidden="true">
          {ESCAPE_PATHS.map(([x, peak], i) => (
            <motion.div
              key={`${losses}-${i}`}
              initial={{ opacity: 0, x: 0, y: 0, scale: 0.5, rotate: 0 }}
              animate={{
                opacity: [0, 1, 1, 0],
                x: [0, x * 0.55, x, x * 1.25],
                y: [0, peak, peak * 0.55, 26],
                scale: [0.5, 1, 0.9, 0.6],
                rotate: x > 0 ? 200 : -200,
              }}
              transition={{ duration: 0.75, ease: 'easeOut', delay: i * 0.04 }}
              className="absolute"
            >
              <svg viewBox="0 0 20 20" width="18" height="18">
                <path d={STAR_PATH} fill="#FFB3BE" stroke="#FF6B81" strokeWidth="1" />
              </svg>
            </motion.div>
          ))}
        </div>
      )}

      <div ref={jarRef} className="relative origin-bottom">
        {/* Red glow layers. Their shadows are painted once; only opacity
            animates, which the GPU handles without repainting. */}
        <div
          aria-hidden="true"
          className={`${BODY_BOX} pointer-events-none transition-opacity duration-300 ${sad ? 'opacity-70' : 'opacity-0'}`}
          style={{ boxShadow: RED_GLOW }}
        />
        <div
          aria-hidden="true"
          data-red-flash
          className={`${BODY_BOX} pointer-events-none opacity-0`}
          style={{ boxShadow: RED_GLOW, backgroundColor: 'rgba(255, 64, 88, 0.28)' }}
        />
        <svg
          viewBox="30 42 140 214"
          role="img"
          aria-label={`Jar holding ${points} stars`}
          className="relative block w-auto"
          // As tall as the screen allows once the rest of the Home screen (top
          // bar, captions, coin tray, nav: ~472px) has its space, and never
          // wider than 64% of the screen (97.8vw tall at this aspect ratio).
          style={{
            height:
              'clamp(96px, min(calc(100dvh - 472px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px)), 97.8vw), 350px)',
          }}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Glass fill: semi-transparent purple-tinted */}
            <radialGradient id="jarGlassBody" cx="0.5" cy="0.4" r="0.6">
              <stop offset="0%" stopColor="rgba(220, 200, 255, 0.18)" />
              <stop offset="100%" stopColor="rgba(180, 160, 230, 0.12)" />
            </radialGradient>

            {/* Left shine gradient */}
            <linearGradient id="jarShineLeft" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            {/* Right shine gradient */}
            <linearGradient id="jarShineRight" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            {/* Inner depth gradient */}
            <radialGradient id="jarInnerGlow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="rgba(255,255,255,0.06)" />
              <stop offset="100%" stopColor="rgba(100,60,160,0.08)" />
            </radialGradient>

            {/* Clip path using the SAME jar body shape — coins stay perfectly inside */}
            <clipPath id="jarBodyClip">
              <path d={JAR_BODY_PATH} />
            </clipPath>

            {/* Coin star pattern */}
            <symbol id="coinStar" viewBox="0 0 20 20">
              <path d="M10 1 L12.5 7.2 L19 7.8 L14 12.2 L15.5 18.6 L10 15.2 L4.5 18.6 L6 12.2 L1 7.8 L7.5 7.2 Z" />
            </symbol>
          </defs>

          {/* Drop-target outline while a coin is being dragged */}
          {glowing && (
            <path
              d={JAR_BODY_PATH}
              stroke={sad ? '#FF8FA0' : '#FFE699'}
              strokeWidth="4"
              strokeLinejoin="round"
              className="jar-glow"
            />
          )}

          {/* ===== JAR BODY ===== */}
          <path
            d={JAR_BODY_PATH}
            fill="url(#jarGlassBody)"
            stroke={sad ? 'rgba(255,170,182,0.85)' : 'rgba(255,255,255,0.3)'}
            strokeWidth={sad ? 1.8 : 1.2}
            className="transition-[stroke] duration-300"
          />

          {/* Inner depth overlay */}
          <path d={JAR_BODY_PATH} fill="url(#jarInnerGlow)" />

          {/* ===== COINS inside the jar (clipped to body) ===== */}
          <g clipPath="url(#jarBodyClip)">
            {coins.map((coin, i) => {
              const palette = COIN_PALETTE[coin.colorIndex];
              const isNew = i >= firstNewCoin;
              return (
                // Outer group animates the drop; inner group holds the tilt.
                // (A CSS transform on one element would override its transform attribute.)
                <g
                  key={i}
                  className={isNew ? 'coin-drop' : undefined}
                  style={
                    isNew
                      ? ({ '--drop-delay': `${Math.min(i - firstNewCoin, 10) * 0.035}s` } as React.CSSProperties)
                      : undefined
                  }
                >
                  <g transform={`rotate(${coin.rotation} ${coin.cx} ${coin.cy})`}>
                    {/* Coin shadow */}
                    <ellipse
                      cx={coin.cx}
                      cy={coin.cy + 3}
                      rx={COIN_RADIUS}
                      ry={COIN_RADIUS * 0.35}
                      fill="rgba(0,0,0,0.12)"
                    />
                    {/* Coin body */}
                    <circle cx={coin.cx} cy={coin.cy} r={COIN_RADIUS} fill={palette.fill} />
                    {/* Border ring for 3D disc feel */}
                    <circle
                      cx={coin.cx}
                      cy={coin.cy}
                      r={COIN_RADIUS - 1}
                      fill="none"
                      stroke={palette.border}
                      strokeWidth="2"
                      opacity="0.6"
                    />
                    {/* Inner highlight for dome feel */}
                    <circle
                      cx={coin.cx - 1.5}
                      cy={coin.cy - 1.5}
                      r={COIN_RADIUS * 0.55}
                      fill="rgba(255,255,255,0.15)"
                    />
                    {/* Star emblem */}
                    <use
                      href="#coinStar"
                      x={coin.cx - COIN_RADIUS * 0.5}
                      y={coin.cy - COIN_RADIUS * 0.5}
                      width={COIN_RADIUS}
                      height={COIN_RADIUS}
                      fill={palette.star}
                    />
                  </g>
                </g>
              );
            })}
          </g>

          {/* ===== GLASS HIGHLIGHTS (rendered on top of coins) ===== */}
          {/* Left edge vertical highlight */}
          <path
            d="M48 92 Q46 90 44 92 L42 200 Q44 218 48 200 Z"
            fill="url(#jarShineLeft)"
            opacity="0.5"
          />
          <path
            d="M54 97 Q53 95 52 97 L51 175 Q52 180 54 175 Z"
            fill="url(#jarShineLeft)"
            opacity="0.3"
          />

          {/* Right edge highlight */}
          <path
            d="M156 97 Q158 95 159 97 L160 185 Q158 195 156 185 Z"
            fill="url(#jarShineRight)"
            opacity="0.25"
          />

          {/* ===== JAR NECK & SHOULDER ===== */}
          <path
            d={JAR_SHOULDER_PATH}
            fill="url(#jarGlassBody)"
            stroke="rgba(255,255,255,0.3)"
            strokeWidth="1"
          />

          {/* ===== JAR MOUTH / RIM ===== */}
          {/* Outer rim — slightly more opaque glass */}
          <path
            d="M61 58 Q61 50 68 48 L132 48 Q139 50 139 58 Q139 62 132 63 L68 63 Q61 62 61 58 Z"
            fill="rgba(200,180,240,0.28)"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="1.2"
          />
          {/* Inner rim line (double-line for glass lip thickness) */}
          <path
            d="M65 55 Q65 52 72 51 L128 51 Q135 52 135 55"
            fill="none"
            stroke="rgba(255,255,255,0.25)"
            strokeWidth="0.8"
          />

          {/* ===== GLASS SHINE MARKS (sparkle glints) ===== */}
          {/* Sparkle 1 - upper left, biggest */}
          <g opacity="0.65">
            <line x1="52" y1="100" x2="52" y2="107" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="48.5" y1="103.5" x2="55.5" y2="103.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
          </g>
          {/* Sparkle 2 - mid left */}
          <g opacity="0.4">
            <line x1="56" y1="140" x2="56" y2="144" stroke="white" strokeWidth="0.8" strokeLinecap="round" />
            <line x1="54" y1="142" x2="58" y2="142" stroke="white" strokeWidth="0.8" strokeLinecap="round" />
          </g>
          {/* Sparkle 3 - near shoulder */}
          <g opacity="0.5">
            <line x1="63" y1="83" x2="63" y2="88" stroke="white" strokeWidth="0.9" strokeLinecap="round" />
            <line x1="60.5" y1="85.5" x2="65.5" y2="85.5" stroke="white" strokeWidth="0.9" strokeLinecap="round" />
          </g>
          {/* Sparkle 4 - lower left, small */}
          <g opacity="0.3">
            <line x1="50" y1="175" x2="50" y2="178" stroke="white" strokeWidth="0.6" strokeLinecap="round" />
            <line x1="48.5" y1="176.5" x2="51.5" y2="176.5" stroke="white" strokeWidth="0.6" strokeLinecap="round" />
          </g>
        </svg>
      </div>
    </div>
  );
}
