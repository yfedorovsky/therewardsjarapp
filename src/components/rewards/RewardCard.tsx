import type { Reward } from '@/lib/types';
import { STAR } from '@/lib/constants';
import { hapticMedium } from '@/lib/haptics';

interface RewardCardProps {
  reward: Reward;
  balance: number;
  onTap: () => void;
}

export default function RewardCard({ reward, balance, onTap }: RewardCardProps) {
  const canAfford = balance >= reward.pointsCost;
  const progress = Math.max(0, Math.min(1, balance / reward.pointsCost));

  return (
    <button
      type="button"
      onClick={() => {
        hapticMedium();
        onTap();
      }}
      className={`flex h-full w-full flex-col items-center gap-2 rounded-2xl bg-surface px-3 pt-4 pb-3.5 shadow-card transition duration-150 active:scale-[0.97] ${
        canAfford ? 'ring-2 ring-gold ring-inset' : ''
      }`}
    >
      <div
        className={`flex h-14 w-14 items-center justify-center rounded-full text-3xl ${
          canAfford ? 'bg-gold/30' : 'bg-bg'
        }`}
      >
        {reward.icon}
      </div>

      <p className="line-clamp-2 flex-1 text-center text-[15px] leading-tight font-bold text-text">
        {reward.title}
      </p>

      <span className="text-[15px] font-extrabold text-star">
        {reward.pointsCost} {STAR}
      </span>

      {canAfford ? (
        <span className="rounded-full bg-gold/40 px-3 py-1 text-xs font-extrabold text-star">Ready!</span>
      ) : (
        <div className="w-full px-1">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg">
            <div className="h-full rounded-full bg-gold" style={{ width: `${progress * 100}%` }} />
          </div>
          <p className="mt-1.5 text-center text-xs font-semibold text-text-muted">
            {reward.pointsCost - balance} to go
          </p>
        </div>
      )}
    </button>
  );
}
