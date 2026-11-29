import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import ManageListSheet from './ManageListSheet';
import RewardFormSheet from '@/components/rewards/RewardFormSheet';
import { db, saveReward } from '@/lib/db';
import { HOUSEHOLD_ID, STAR } from '@/lib/constants';
import type { Reward } from '@/lib/types';

interface ManageRewardsSheetProps {
  open: boolean;
  onClose: () => void;
}

export default function ManageRewardsSheet({ open, onClose }: ManageRewardsSheetProps) {
  const rewards = useLiveQuery(
    () => db.rewards.where('householdId').equals(HOUSEHOLD_ID).sortBy('pointsCost'),
    [],
  );
  const [editing, setEditing] = useState<Reward | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const find = (id: string) => rewards?.find((r) => r.id === id);
  const openForm = (reward: Reward | null) => {
    setEditing(reward);
    setFormOpen(true);
  };

  return (
    <ManageListSheet
      open={open}
      onClose={onClose}
      title="Rewards"
      emptyText="No rewards yet."
      addLabel="Add a reward"
      rows={rewards?.map((reward) => ({
        id: reward.id,
        icon: reward.icon,
        title: reward.title,
        detail: `${reward.pointsCost} ${STAR}`,
        isActive: reward.isActive,
      }))}
      onAdd={() => openForm(null)}
      onEdit={(id) => openForm(find(id) ?? null)}
      onToggle={(id, isActive) => {
        const reward = find(id);
        if (reward) void saveReward({ ...reward, isActive });
      }}
    >
      <RewardFormSheet open={formOpen} onClose={() => setFormOpen(false)} reward={editing} />
    </ManageListSheet>
  );
}
