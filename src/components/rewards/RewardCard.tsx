import { motion } from 'framer-motion';
import type { Reward } from '@/lib/types';
import { hapticMedium } from '@/lib/haptics';

interface RewardCardProps {
  reward: Reward;
  canAfford: boolean;
  onTap: () => void;
}

export default function RewardCard({ reward, canAfford, onTap }: RewardCardProps) {
  return (
    <motion.button
      onClick={() => {
        hapticMedium();
        onTap();
      }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
      className={`flex flex-shrink-0 flex-col items-center gap-3 rounded-3xl bg-surface p-5 ${
        canAfford ? 'opacity-100' : 'opacity-60'
      }`}
      style={{
        width: '152px',
        boxShadow: '0 2px 8px rgba(155, 89, 182, 0.10)',
        border: '2px solid #E8E0F5',
      }}
    >
      {/* Icon */}
      <div
        className="flex h-16 w-16 items-center justify-center rounded-full text-3xl"
        style={{ backgroundColor: canAfford ? '#F3E8FF' : '#F3F2EF' }}
      >
        {reward.icon}
      </div>

      {/* Title */}
      <p className="text-center font-semibold leading-tight text-text" style={{ fontSize: '0.95rem' }}>
        {reward.title}
      </p>

      {/* Cost */}
      <div className="flex items-center gap-1">
        <span style={{ fontSize: '0.8rem' }}>⭐</span>
        <span
          className="font-bold"
          style={{ color: canAfford ? '#9B59B6' : '#9CA3AF', fontSize: '0.9rem' }}
        >
          {reward.pointsCost} pts
        </span>
      </div>

      {/* CTA */}
      <div
        className="w-full rounded-full py-2 text-center font-bold text-white"
        style={{
          backgroundColor: canAfford ? '#9B59B6' : '#C4A0D9',
          fontSize: '0.85rem',
        }}
      >
        GET IT
      </div>
    </motion.button>
  );
}
