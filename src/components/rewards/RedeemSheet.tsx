import { useEffect, useEffectEvent, useState } from 'react';
import { motion } from 'framer-motion';
import BottomSheet from '@/components/shared/BottomSheet';
import Button from '@/components/shared/Button';
import { useToast } from '@/hooks/useToast';
import { InsufficientStarsError, redeemReward, removeRedemption } from '@/lib/db';
import { hapticMedium, hapticSuccess } from '@/lib/haptics';
import { playError, playSuccess } from '@/lib/sounds';
import { STAR } from '@/lib/constants';
import type { Kid, Reward } from '@/lib/types';

interface RedeemSheetProps {
  open: boolean;
  onClose: () => void;
  reward: Reward | null;
  kid: Kid | null;
  balance: number;
}

const CONFETTI = [
  { emoji: '\u{1F389}', rise: 96 },
  { emoji: '\u{2B50}', rise: 70 },
  { emoji: '\u{1F31F}', rise: 88 },
  { emoji: '\u{1F38A}', rise: 64 },
  { emoji: '\u{2728}', rise: 92 },
  { emoji: '\u{1F388}', rise: 76 },
];

export default function RedeemSheet({ open, onClose, reward, kid, balance }: RedeemSheetProps) {
  return (
    <BottomSheet open={open && reward !== null && kid !== null} onClose={onClose} title="Redeem reward">
      {reward && kid && <Redeem reward={reward} kid={kid} balance={balance} onClose={onClose} />}
    </BottomSheet>
  );
}

function Redeem({
  reward,
  kid,
  balance,
  onClose,
}: {
  reward: Reward;
  kid: Kid;
  balance: number;
  onClose: () => void;
}) {
  const { showToast } = useToast();
  const [phase, setPhase] = useState<'confirm' | 'saving' | 'done'>('confirm');

  const shortBy = reward.pointsCost - balance;
  const canAfford = shortBy <= 0;

  const close = useEffectEvent(onClose);
  useEffect(() => {
    if (phase !== 'done') return;
    const timer = window.setTimeout(close, 1300);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const redeem = async () => {
    if (phase !== 'confirm') return;
    setPhase('saving');
    try {
      const redemptionId = await redeemReward(reward, kid.id);
      hapticSuccess();
      playSuccess();
      setPhase('done');
      showToast({
        icon: reward.icon,
        text: `${kid.name} redeemed ${reward.title}`,
        action: { label: 'Undo', onPress: () => void removeRedemption(redemptionId) },
      });
    } catch (error) {
      hapticMedium();
      playError();
      setPhase('confirm');
      if (!(error instanceof InsufficientStarsError)) {
        console.error('[Reward Jar] Could not redeem:', error);
        showToast({ icon: '⚠️', text: "Couldn't save that. Try again." });
      }
    }
  };

  if (phase === 'done') {
    return (
      <div className="relative flex flex-col items-center py-8">
        {CONFETTI.map((piece, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 1, y: 0, x: (i - 2.5) * 26, scale: 0.5 }}
            animate={{ opacity: 0, y: -piece.rise, scale: 1, rotate: i % 2 === 0 ? 20 : -20 }}
            transition={{ duration: 1, ease: 'easeOut', delay: i * 0.06 }}
            className="pointer-events-none absolute text-2xl"
            aria-hidden="true"
          >
            {piece.emoji}
          </motion.span>
        ))}

        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.3, 1] }}
          transition={{ duration: 0.4, times: [0, 0.6, 1] }}
          className="text-6xl"
        >
          {reward.icon}
        </motion.span>
        <p className="mt-3 text-lg font-extrabold text-text">Enjoy, {kid.name}!</p>
        <p className="text-sm text-text-muted">{reward.title}</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center gap-3 rounded-2xl bg-bg p-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface text-2xl">
          {reward.icon}
        </div>
        <p className="min-w-0 flex-1 text-base leading-snug font-bold text-text">{reward.title}</p>
        <span className="shrink-0 text-base font-extrabold text-star">
          {reward.pointsCost} {STAR}
        </span>
      </div>

      <dl className="mt-4 flex flex-col gap-1.5 px-1 text-[15px]">
        <div className="flex items-center justify-between">
          <dt className="text-text-muted">{kid.name} has</dt>
          <dd className="font-bold text-text tabular-nums">
            {balance} {STAR}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-text-muted">This costs</dt>
          <dd className="font-bold text-text tabular-nums">
            &minus;{reward.pointsCost} {STAR}
          </dd>
        </div>
        <div className="mt-1 flex items-center justify-between border-t border-border pt-2.5">
          <dt className="font-bold text-text">{canAfford ? 'Left after' : 'Still needed'}</dt>
          <dd className={`font-extrabold tabular-nums ${canAfford ? 'text-text' : 'text-danger'}`}>
            {Math.abs(shortBy)} {STAR}
          </dd>
        </div>
      </dl>

      {canAfford ? (
        <div className="mt-6 flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button className="flex-[2]" disabled={phase === 'saving'} onClick={redeem}>
            Redeem for {kid.name}
          </Button>
        </div>
      ) : (
        <Button variant="secondary" className="mt-6 w-full" onClick={onClose}>
          Keep saving
        </Button>
      )}
    </>
  );
}
