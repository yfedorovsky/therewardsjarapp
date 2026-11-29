import type { Kid } from '@/lib/types';
import { STAR } from '@/lib/constants';

interface KidOverviewCardProps {
  kid: Kid;
  balance: number;
  isSelected: boolean;
  onTap: () => void;
}

export default function KidOverviewCard({ kid, balance, isSelected, onTap }: KidOverviewCardProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onTap}
      className="flex w-full flex-col items-center gap-1 rounded-2xl bg-surface px-2 py-4 shadow-card transition duration-150 active:scale-[0.97]"
      style={isSelected ? { boxShadow: `inset 0 0 0 2.5px ${kid.color}, var(--shadow-card)` } : undefined}
    >
      <div
        className="mb-1 flex h-14 w-14 items-center justify-center rounded-full text-3xl"
        style={{ backgroundColor: `${kid.color}26` }}
      >
        {kid.avatar}
      </div>
      <span className="max-w-full truncate text-[15px] font-bold text-text">{kid.name}</span>
      <span className="text-[15px] font-extrabold text-star tabular-nums">
        {balance} {STAR}
      </span>
    </button>
  );
}
