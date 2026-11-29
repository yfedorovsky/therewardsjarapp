import { useRef } from 'react';
import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import { COIN_DENOMINATIONS } from '@/lib/constants';
import { hapticLight, hapticMedium } from '@/lib/haptics';
import { playCoinTap, playKidSwitch, playSadTap } from '@/lib/sounds';

/** Which side of the tray is showing: star coins that add, or sad coins that take away. */
export type CoinMode = 'add' | 'remove';

export interface CoinOrigin {
  /** Viewport coordinates the coin should fly from. */
  x: number;
  y: number;
  /** Colours of the coin that was thrown. */
  color: string;
  border: string;
}

interface QuickAddCoinsProps {
  mode: CoinMode;
  onModeChange: (mode: CoinMode) => void;
  /** Sad coins worth more than this are dimmed: a jar can't go below zero. */
  balance: number;
  /** Called with a signed amount: positive from star coins, negative from sad coins. */
  onCoin: (delta: number, origin: CoinOrigin) => void;
  /** Whether a viewport point is over the jar (the drop target). */
  isOverJar: (x: number, y: number) => boolean;
  onDragStateChange: (dragging: boolean) => void;
}

const SAD_COIN = { color: '#F4513B', border: '#B8261C', face: '#7A1410' };
const STAR_PATH = 'M10 1 L12.5 7.2 L19 7.8 L14 12.2 L15.5 18.6 L10 15.2 L4.5 18.6 L6 12.2 L1 7.8 L7.5 7.2 Z';

const STACK = [
  { dy: 6, dx: 2, opacity: 0.5 },
  { dy: 3, dx: 1, opacity: 0.7 },
  { dy: 0, dx: 0, opacity: 1 },
];

/** Small stacked coin pile. Vector artwork, so it stays crisp on 3x screens. */
function CoinStack({ color, border, sad }: { color: string; border: string; sad: boolean }) {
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
          {i === STACK.length - 1 &&
            (sad ? (
              <svg viewBox="0 0 40 40" width="40" height="40" fill="none" stroke={SAD_COIN.face} strokeLinecap="round">
                <path d="M9.5 16.8 L16 14.2 M30.5 16.8 L24 14.2" strokeWidth="2.4" />
                <ellipse cx="14" cy="21.5" rx="2.2" ry="2.8" fill={SAD_COIN.face} stroke="none" />
                <ellipse cx="26" cy="21.5" rx="2.2" ry="2.8" fill={SAD_COIN.face} stroke="none" />
                <path d="M13.5 31.5 Q20 25.5 26.5 31.5" strokeWidth="2.6" />
              </svg>
            ) : (
              <svg viewBox="0 0 20 20" width="32" height="32">
                <path d={STAR_PATH} fill="rgba(255,255,255,0.85)" />
              </svg>
            ))}
        </div>
      ))}
    </div>
  );
}

/**
 * The coin tray. Tap a coin or drag it into the jar. The Give / Take away
 * switch flips between star coins and sad coins; so does swiping the tray.
 */
export default function QuickAddCoins({
  mode,
  onModeChange,
  balance,
  onCoin,
  isOverJar,
  onDragStateChange,
}: QuickAddCoinsProps) {
  // A drag that ends over its own button still fires `click`; this tells the two apart.
  const dragged = useRef(false);
  const removing = mode === 'remove';

  const switchMode = (next: CoinMode) => {
    if (next === mode) return;
    hapticLight();
    playKidSwitch();
    onModeChange(next);
  };

  // Sideways swipe anywhere on the tray — including one that starts on a coin.
  const handlePanEnd = (_: unknown, info: PanInfo) => {
    const { x, y } = info.offset;
    const sideways = Math.abs(x) > Math.abs(y) * 1.5;
    const farEnough = Math.abs(x) > 44 || (Math.abs(x) > 16 && Math.abs(info.velocity.x) > 350);
    if (sideways && farEnough) switchMode(x < 0 ? 'remove' : 'add');
  };

  type Coin = (typeof COIN_DENOMINATIONS)[number];

  const fire = (coin: Coin, x: number, y: number) => {
    hapticMedium();
    if (removing) playSadTap();
    else playCoinTap();
    const colors = removing ? SAD_COIN : coin;
    onCoin(removing ? -coin.value : coin.value, { x, y, color: colors.color, border: colors.border });
  };

  const handleClick = (coin: Coin, button: HTMLButtonElement) => {
    if (dragged.current) return;
    const rect = (button.firstElementChild ?? button).getBoundingClientRect();
    fire(coin, rect.left + rect.width / 2, rect.top + rect.height / 2);
  };

  const handleDragEnd = (coin: Coin, info: PanInfo) => {
    onDragStateChange(false);
    if (isOverJar(info.point.x, info.point.y)) fire(coin, info.point.x, info.point.y);
  };

  return (
    <motion.div
      onPanEnd={handlePanEnd}
      // pan-y: the page may still scroll vertically, sideways movement is ours.
      className="touch-pan-y overflow-hidden rounded-3xl px-5 pt-3.5 pb-1.5 transition-[background-color,box-shadow] duration-300"
      style={{
        backgroundColor: removing ? 'rgba(255, 64, 88, 0.3)' : 'rgba(255, 255, 255, 0.14)',
        boxShadow: removing
          ? 'inset 0 0 0 1.5px rgba(255, 170, 182, 0.65), 0 0 30px rgba(255, 64, 88, 0.5)'
          : 'inset 0 0 0 1.5px rgba(255, 255, 255, 0)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={mode}
          initial={{ opacity: 0, x: removing ? 36 : -36 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: removing ? 36 : -36 }}
          transition={{ duration: 0.14, ease: 'easeOut' }}
          className="flex items-start justify-center gap-4"
        >
          {COIN_DENOMINATIONS.map((coin, index) => {
            const unaffordable = removing && balance < coin.value;
            return (
              <motion.button
                key={coin.value}
                type="button"
                aria-label={`${removing ? 'Remove' : 'Add'} ${coin.value} stars`}
                aria-disabled={unaffordable}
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
                onDragEnd={(_, info) => handleDragEnd(coin, info)}
                onClick={(e) => handleClick(coin, e.currentTarget)}
                className={`relative flex w-[68px] touch-none flex-col items-center rounded-2xl select-none ${
                  unaffordable ? 'opacity-40' : ''
                }`}
              >
                {/* The idle bob lives on a child: a CSS animation on the button itself
                    would override the transform that drag applies. */}
                <div
                  className="coin-stack-bob"
                  style={
                    { '--bob-dur': `${2.8 + index * 0.5}s`, '--bob-delay': `${index * 0.6}s` } as React.CSSProperties
                  }
                >
                  <CoinStack
                    color={removing ? SAD_COIN.color : coin.color}
                    border={removing ? SAD_COIN.border : coin.border}
                    sad={removing}
                  />
                </div>
                <span
                  className="mt-1 text-base leading-none font-extrabold text-white tabular-nums"
                  style={{ textShadow: '0 1px 3px rgba(0,0,0,0.3)' }}
                >
                  {removing ? '−' : '+'}
                  {coin.value}
                </span>
              </motion.button>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* The visible way to change sides; swiping the tray does the same thing. */}
      <div className="mt-2 mb-1 flex justify-center">
        <div className="flex rounded-full bg-black/15 p-0.5" role="group" aria-label="Coin tray side">
          {(['add', 'remove'] as const).map((side) => (
            <button
              key={side}
              type="button"
              aria-pressed={mode === side}
              onClick={() => switchMode(side)}
              className={`flex h-8 items-center gap-1 rounded-full px-3.5 text-[13px] font-extrabold transition-colors duration-200 ${
                mode !== side ? 'text-white/85' : side === 'add' ? 'bg-white text-primary-dark' : 'bg-white text-danger'
              }`}
            >
              <span aria-hidden="true">{side === 'add' ? '\u2B50' : '\u{1F61F}'}</span>
              {side === 'add' ? 'Give' : 'Take away'}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
