import { motion } from 'framer-motion';
import BottomSheet from '@/components/shared/BottomSheet';
import { hapticSuccess, hapticMedium } from '@/lib/haptics';
import { playSuccess, playError } from '@/lib/sounds';
import type { Reward } from '@/lib/types';

interface RedeemSheetProps {
  open: boolean;
  onClose: () => void;
  reward: Reward | null;
  kidName: string;
  balance: number;
  onConfirm: () => Promise<void>;
}

export default function RedeemSheet({ open, onClose, reward, kidName, balance, onConfirm }: RedeemSheetProps) {
  if (!reward) return null;

  const canAfford = balance >= reward.pointsCost;
  const balanceAfter = balance - reward.pointsCost;

  const handleRedeem = async () => {
    if (!canAfford) {
      hapticMedium();
      playError();
      return;
    }
    await onConfirm();
    hapticSuccess();
    playSuccess();
  };

  return (
    <BottomSheet open={open} onClose={onClose}>
      <motion.div initial={{ opacity: 1 }}>
        {/* Reward icon + title */}
        <div className="flex items-center gap-3">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-full text-3xl flex-shrink-0"
            style={{ backgroundColor: '#F3E8FF' }}
          >
            {reward.icon}
          </div>
          <div>
            <p className="font-bold text-text" style={{ fontSize: '1.2rem' }}>{reward.title}</p>
            <p className="font-bold" style={{ color: '#9B59B6', fontSize: '0.95rem' }}>
              {reward.pointsCost} ⭐
            </p>
          </div>
        </div>

        {/* Balance breakdown */}
        <div className="mt-5 rounded-2xl px-4 py-3" style={{ backgroundColor: '#FFF5FC', border: '1.5px solid #E8E0F5' }}>
          <div className="flex items-center justify-between" style={{ fontSize: '0.9rem' }}>
            <span className="text-text-muted font-medium">Current balance</span>
            <span className="font-bold text-text">{balance} pts</span>
          </div>
          <div className="flex items-center justify-between mt-1" style={{ fontSize: '0.9rem' }}>
            <span className="text-text-muted font-medium">Cost</span>
            <span className="font-bold text-danger">−{reward.pointsCost} pts</span>
          </div>
          <div className="mt-2 border-t border-border pt-2 flex items-center justify-between" style={{ fontSize: '0.9rem' }}>
            <span className="font-semibold text-text-muted">After</span>
            <span className={`font-extrabold ${canAfford ? 'text-text' : 'text-danger'}`}>
              {balanceAfter} pts
            </span>
          </div>
        </div>

        {/* Who */}
        <p className="mt-4 text-center font-medium text-text-muted" style={{ fontSize: '0.95rem' }}>
          Redeem for <span className="font-bold text-text">{kidName}</span>?
        </p>

        {/* Buttons */}
        <div className="mt-4 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-2xl py-3 font-bold text-text-muted"
            style={{ border: '2px solid #E8E0F5', fontSize: '0.95rem' }}
          >
            Cancel
          </button>
          <button
            onClick={handleRedeem}
            disabled={!canAfford}
            className="flex-1 rounded-2xl py-3 font-bold text-white transition-opacity disabled:opacity-40"
            style={{ backgroundColor: '#9B59B6', fontSize: '0.95rem' }}
          >
            Get it! 🎁
          </button>
        </div>
      </motion.div>
    </BottomSheet>
  );
}
