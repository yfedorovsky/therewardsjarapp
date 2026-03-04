import { useState } from 'react';
import { Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLiveQuery } from 'dexie-react-hooks';
import RewardCard from '@/components/rewards/RewardCard';
import RedeemSheet from '@/components/rewards/RedeemSheet';
import AddRewardSheet from '@/components/rewards/AddRewardSheet';
import CelebrationPopup from '@/components/rewards/CelebrationPopup';
import ProgressRing from '@/components/shared/ProgressRing';
import { useKids } from '@/hooks/useKids';
import { db, createReward, createRedemption } from '@/lib/db';
import type { Reward } from '@/lib/types';

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function startOfWeek() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - d.getDay());
  return d.getTime();
}

const HOUSEHOLD_ID = 'household-1';

export default function RewardsPage() {
  const { selectedKid, balance, refreshBalance } = useKids();
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [showRedeem, setShowRedeem] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  const rewards = useLiveQuery(
    () => db.rewards.where('householdId').equals(HOUSEHOLD_ID).filter((r) => r.isActive).toArray(),
    [],
    [] as Reward[],
  );

  const todayPoints = useLiveQuery(
    async () => {
      if (!selectedKid) return 0;
      const completions = await db.taskCompletions
        .where('kidId').equals(selectedKid.id)
        .filter((c) => c.completedAt >= startOfToday())
        .toArray();
      return completions.reduce((sum, c) => sum + c.pointsAwarded, 0);
    },
    [selectedKid?.id],
    0,
  );

  const weekPoints = useLiveQuery(
    async () => {
      if (!selectedKid) return 0;
      const completions = await db.taskCompletions
        .where('kidId').equals(selectedKid.id)
        .filter((c) => c.completedAt >= startOfWeek())
        .toArray();
      return completions.reduce((sum, c) => sum + c.pointsAwarded, 0);
    },
    [selectedKid?.id],
    0,
  );

  const handleRedeem = async () => {
    if (!selectedReward || !selectedKid) return;
    await createRedemption({
      id: `redemption-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      rewardId: selectedReward.id,
      kidId: selectedKid.id,
      pointsSpent: selectedReward.pointsCost,
      redeemedAt: Date.now(),
    });
    await refreshBalance();
    setShowRedeem(false);
    setSelectedReward(null);
    setShowCelebration(true);
  };

  const handleAddReward = async (data: { title: string; pointsCost: number; icon: string }) => {
    await createReward({
      id: `reward-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      householdId: HOUSEHOLD_ID,
      title: data.title,
      pointsCost: data.pointsCost,
      icon: data.icon,
      category: 'custom',
      isActive: true,
      createdAt: Date.now(),
    });
  };

  return (
    <div className="flex min-h-full flex-col pb-2">
      {/* Header — left aligned like mockup */}
      <div className="flex items-center gap-4 px-5 pt-5 pb-3">
        {selectedKid && (
          <div
            className="flex-shrink-0 w-16 h-16 rounded-full flex items-center justify-center shadow-md"
            style={{ backgroundColor: selectedKid.color + '30', border: '3px solid #E8E0F5' }}
          >
            <span style={{ fontSize: '2.2rem' }}>{selectedKid.avatar}</span>
          </div>
        )}
        <div>
          <h1 className="font-bold" style={{ fontSize: '1.6rem', color: '#1A1A2E' }}>
            {selectedKid ? `${selectedKid.name}'s Rewards` : 'Rewards'} ⭐
          </h1>
          <p className="text-text-muted font-medium" style={{ fontSize: '0.9rem' }}>
            You are doing great! Keep Going!
          </p>
        </div>
      </div>
      <div style={{ height: 1, backgroundColor: '#E8E0F5', margin: '0 20px' }} />

      {/* Progress Rings */}
      <div className="flex justify-center gap-10 py-5 px-6">
        <ProgressRing
          value={todayPoints}
          max={100}
          color="purple"
          label="Today's Points"
          centerText={String(todayPoints)}
          goal={100}
        />
        <ProgressRing
          value={weekPoints}
          max={700}
          color="gold"
          label="Weekly Points"
          centerText={String(weekPoints)}
          goal={700}
        />
      </div>

      {/* Rewards Section */}
      <div className="mb-4">
        <h2 className="px-5 mb-3 font-bold" style={{ fontSize: '1.3rem', color: '#9B59B6' }}>
          Available Rewards
        </h2>
        {rewards.length === 0 ? (
          <motion.div
            className="flex flex-1 flex-col items-center justify-center gap-2 py-10"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            <motion.span
              className="text-3xl"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
              🎁
            </motion.span>
            <p className="text-sm text-text-muted">No rewards yet</p>
          </motion.div>
        ) : (
          <div className="overflow-x-auto scroll-chips px-5 pb-3">
            <div className="flex gap-4" style={{ width: 'max-content' }}>
              {rewards.map((reward, i) => (
                <motion.div
                  key={reward.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.2 }}
                >
                  <RewardCard
                    reward={reward}
                    canAfford={balance >= reward.pointsCost}
                    onTap={() => {
                      setSelectedReward(reward);
                      setShowRedeem(true);
                    }}
                  />
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* FAB */}
      <motion.button
        onClick={() => setShowAdd(true)}
        whileTap={{ scale: 0.9 }}
        className="fixed bottom-20 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full text-white"
        style={{ backgroundColor: '#9B59B6', boxShadow: '0 4px 14px rgba(155, 89, 182, 0.40)' }}
      >
        <Plus size={26} strokeWidth={2.5} />
      </motion.button>

      {/* Redeem sheet */}
      <RedeemSheet
        open={showRedeem}
        onClose={() => {
          setShowRedeem(false);
          setSelectedReward(null);
        }}
        reward={selectedReward}
        kidName={selectedKid?.name ?? ''}
        balance={balance}
        onConfirm={handleRedeem}
      />

      {/* Celebration popup */}
      <AnimatePresence>
        {showCelebration && (
          <CelebrationPopup
            kidName={selectedKid?.name ?? ''}
            rewardTitle=""
            onClose={() => setShowCelebration(false)}
          />
        )}
      </AnimatePresence>

      {/* Add reward sheet */}
      <AddRewardSheet
        open={showAdd}
        onClose={() => setShowAdd(false)}
        onSave={handleAddReward}
      />
    </div>
  );
}
