import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Undo2 } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import TopBar from '@/components/jar/TopBar';
import CoinJar from '@/components/jar/CoinJar';
import QuickAddCoins, { type CoinMode, type CoinOrigin } from '@/components/jar/QuickAddCoins';
import FlyingCoin, { type FlyingCoinData } from '@/components/jar/FlyingCoin';
import CustomAmountSheet from '@/components/jar/CustomAmountSheet';
import BackgroundSparkles from '@/components/jar/BackgroundSparkles';
import EmptyState from '@/components/shared/EmptyState';
import Button from '@/components/shared/Button';
import { useKids } from '@/hooks/useKids';
import { useToast } from '@/hooks/useToast';
import { activeRewardsQuery, adjustStars, InsufficientStarsError, removeCompletions } from '@/lib/db';
import { hapticLight } from '@/lib/haptics';
import { playCoinArc, playError } from '@/lib/sounds';
import { STAR, type PageProps } from '@/lib/constants';
import type { Kid, Reward } from '@/lib/types';

const UNDO_WINDOW_MS = 6000;
let nextCoinId = 0;

export default function JarPage({ onNavigate }: PageProps) {
  const { selectedKid } = useKids();

  if (!selectedKid) {
    return (
      <EmptyState
        inverted
        icon={'\u{1F3FA}'}
        title="No kids yet"
        hint="Add a kid to start filling a jar."
        action={
          <Button variant="secondary" onClick={() => onNavigate('settings')}>
            Open Settings
          </Button>
        }
      />
    );
  }

  // Keyed by kid: switching kids starts a fresh jar, so the difference between
  // two kids' balances is never mistaken for stars being added.
  return <KidJar key={selectedKid.id} kid={selectedKid} onNavigate={onNavigate} />;
}

/** Stars added or removed in the last few seconds, kept so they can be undone in one tap. */
interface RecentChange {
  ids: string[];
  /** Net change: negative when more stars were removed than added. */
  total: number;
}

function KidJar({ kid, onNavigate }: PageProps & { kid: Kid }) {
  const { balance } = useKids();
  const { showToast } = useToast();
  const rewards = useLiveQuery(activeRewardsQuery, []);

  // Which side of the coin tray is up. Lives here (per kid, per visit), so the
  // tray is always back on the star side after switching kid or tab.
  const [mode, setMode] = useState<CoinMode>('add');
  const [customOpen, setCustomOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [flyingCoins, setFlyingCoins] = useState<FlyingCoinData[]>([]);
  const [recentAdd, setRecentAdd] = useState<RecentChange | null>(null);
  const undoTimer = useRef<number | undefined>(undefined);
  const jarRef = useRef<HTMLDivElement>(null);

  // The change is saved the moment a coin is tapped, but the jar and counter
  // only show it once the coin lands. While coins are in the air the displayed
  // balance may only move in the direction those coins push it, whichever of
  // "save finished" and "coin launched" React hears about first.
  const [settled, setSettled] = useState(balance);
  const inFlight = flyingCoins.reduce((sum, coin) => sum + coin.value, 0);
  const landed = balance - inFlight;
  let displayed = balance;
  if (flyingCoins.length > 0) {
    if (flyingCoins.every((coin) => coin.value > 0)) displayed = Math.max(settled, landed);
    else if (flyingCoins.every((coin) => coin.value < 0)) displayed = Math.min(settled, landed);
    else displayed = settled;
  }
  if (displayed !== settled) setSettled(displayed);

  useEffect(() => () => window.clearTimeout(undoTimer.current), []);

  /** Adds stars (positive) or takes them away (negative). */
  const changeStars = useCallback(
    async (points: number, origin?: CoinOrigin) => {
      if (points < 0 && balance < -points) {
        playError();
        showToast({
          icon: '\u{1F3FA}',
          text: balance > 0 ? `${kid.name} only has ${balance} ${STAR}` : `${kid.name}\u2019s jar is empty`,
        });
        return;
      }

      // Throw the stars. Bigger amounts go in as a handful, one after another,
      // each carrying a share of the total so the counter climbs as they land.
      const jar = jarRef.current?.getBoundingClientRect();
      if (jar) {
        const from = origin ?? {
          x: window.innerWidth / 2,
          y: window.innerHeight - 150,
          color: points < 0 ? '#F4513B' : '#FFD966',
          border: points < 0 ? '#B8261C' : '#D4B44A',
        };
        const count = points < 0 ? 1 : Math.min(6, Math.max(1, Math.round(points / 5)));
        const share = Math.trunc(points / count);
        const extra = points - share * count;
        setFlyingCoins((prev) => [
          ...prev,
          ...Array.from({ length: count }, (_, i): FlyingCoinData => {
            const offset = i - (count - 1) / 2;
            return {
              id: nextCoinId++,
              startX: from.x + offset * 6,
              startY: from.y,
              endX: jar.left + jar.width / 2 + offset * 8,
              endY: jar.top + jar.height * 0.12,
              value: share + (i < extra ? 1 : 0),
              color: from.color,
              border: from.border,
              delay: i * 0.075,
              lift: 58 + (i % 3) * 18,
              spin: (i % 2 === 0 ? 1 : -1) * 300,
            };
          }),
        ]);
        playCoinArc();
      }

      try {
        const id = await adjustStars(kid.id, points);
        setRecentAdd((prev) => ({ ids: [...(prev?.ids ?? []), id], total: (prev?.total ?? 0) + points }));
        window.clearTimeout(undoTimer.current);
        undoTimer.current = window.setTimeout(() => setRecentAdd(null), UNDO_WINDOW_MS);
      } catch (error) {
        playError();
        if (error instanceof InsufficientStarsError) {
          showToast({ icon: '🏺', text: `${kid.name} doesn’t have that many stars.` });
        } else {
          console.error('[Reward Jar] Could not change stars:', error);
          showToast({ icon: '⚠️', text: "Couldn't save that. Try again." });
        }
      }
    },
    [kid.id, kid.name, balance, showToast],
  );

  const undoRecentAdd = async () => {
    if (!recentAdd) return;
    window.clearTimeout(undoTimer.current);
    setRecentAdd(null);
    hapticLight();
    await removeCompletions(recentAdd.ids);
  };

  const handleCoinLanded = useCallback((id: number) => {
    setFlyingCoins((prev) => prev.filter((coin) => coin.id !== id));
  }, []);

  const isOverJar = useCallback((x: number, y: number) => {
    const jar = jarRef.current?.getBoundingClientRect();
    const reach = 28;
    return (
      !!jar &&
      x >= jar.left - reach &&
      x <= jar.right + reach &&
      y >= jar.top - reach &&
      y <= jar.bottom + reach
    );
  }, []);

  return (
    <div className="relative flex flex-1 flex-col">
      <BackgroundSparkles />

      <TopBar balance={displayed} onOpenRewards={() => onNavigate('rewards')} />

      <div className="relative z-10 flex flex-1 flex-col items-center justify-evenly gap-3 px-6 pt-1 pb-4">
        <div className="flex flex-col items-center gap-2.5">
          <div ref={jarRef}>
            <CoinJar points={displayed} glowing={dragging} sad={mode === 'remove'} />
          </div>
          <p className="text-[15px] font-bold text-white/90" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.25)' }}>
            {kid.name}&rsquo;s jar
          </p>
          <GoalHint rewards={rewards} balance={displayed} onOpenRewards={() => onNavigate('rewards')} />
        </div>

        <div className="flex flex-col items-center gap-2">
          <p className="text-xs font-semibold text-white/75">
            {mode === 'add'
              ? 'Tap or drag a coin \u00B7 swipe for sad coins'
              : 'Sad coins take stars away \u00B7 swipe back'}
          </p>
          <QuickAddCoins
            mode={mode}
            onModeChange={setMode}
            balance={balance}
            onCoin={changeStars}
            isOverJar={isOverJar}
            onDragStateChange={setDragging}
          />

          <div className="flex h-10 items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setCustomOpen(true)}
              className="h-10 rounded-full px-4 text-sm font-bold text-white/85 transition-colors active:bg-white/15"
            >
              Other amount
            </button>
            <AnimatePresence>
              {recentAdd && (
                <motion.button
                  type="button"
                  key="undo"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.15 }}
                  onClick={undoRecentAdd}
                  className="flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-extrabold text-primary-dark shadow-card active:bg-primary-soft"
                >
                  <Undo2 size={16} strokeWidth={2.5} />
                  Undo {recentAdd.total < 0 ? '−' : '+'}
                  {Math.abs(recentAdd.total)}
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <FlyingCoin coins={flyingCoins} onLanded={handleCoinLanded} />

      <CustomAmountSheet
        open={customOpen}
        onClose={() => setCustomOpen(false)}
        onConfirm={changeStars}
        kidName={kid.name}
        balance={balance}
        initialMode={mode}
      />
    </div>
  );
}

/** One line under the jar tying the balance to the rewards it can (or will soon) buy. */
function GoalHint({
  rewards,
  balance,
  onOpenRewards,
}: {
  rewards: Reward[] | undefined;
  balance: number;
  onOpenRewards: () => void;
}) {
  if (!rewards || rewards.length === 0) return <div className="h-9" />;

  // `rewards` is sorted cheapest first.
  const ready = rewards.filter((r) => r.pointsCost <= balance).length;
  const next = rewards.find((r) => r.pointsCost > balance);
  const text =
    ready > 0
      ? `\u{1F381} ${ready} ${ready === 1 ? 'reward' : 'rewards'} ready`
      : next
        ? `${next.pointsCost - balance} ${STAR} to go for ${next.icon} ${next.title}`
        : '';

  return (
    <button
      type="button"
      onClick={onOpenRewards}
      className="flex h-9 max-w-full items-center rounded-full bg-white/15 px-4 text-[13px] font-bold text-white transition-colors active:bg-white/25"
    >
      <span className="truncate">{text}</span>
    </button>
  );
}
