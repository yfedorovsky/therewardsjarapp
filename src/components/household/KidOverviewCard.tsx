import { useLiveQuery } from 'dexie-react-hooks';
import { getKidBalance } from '@/lib/db';
import type { Kid } from '@/lib/types';

interface KidOverviewCardProps {
  kid: Kid;
  isSelected: boolean;
  onTap: () => void;
}

export default function KidOverviewCard({ kid, isSelected, onTap }: KidOverviewCardProps) {
  const balance = useLiveQuery(() => getKidBalance(kid.id), [kid.id], 0);

  return (
    <button
      onClick={onTap}
      className={`flex w-full flex-col items-center gap-2 rounded-3xl bg-surface px-4 py-5 transition-all duration-150 active:scale-[0.97] ${
        isSelected ? 'ring-2 ring-primary' : ''
      }`}
      style={{ boxShadow: 'var(--shadow-card)', border: '2px solid #E8E0F5' }}
    >
      <div
        className="flex h-16 w-16 items-center justify-center rounded-full text-3xl shadow-md"
        style={{ backgroundColor: kid.color + '30' }}
      >
        {kid.avatar}
      </div>
      <span className="font-bold text-text" style={{ fontSize: '1rem' }}>{kid.name}</span>
      <span className="font-bold" style={{ color: '#9B59B6', fontSize: '1rem' }}>
        {balance} ⭐
      </span>
    </button>
  );
}
