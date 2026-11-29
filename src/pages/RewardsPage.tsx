import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import RewardCard from '@/components/rewards/RewardCard';
import RedeemSheet from '@/components/rewards/RedeemSheet';
import RewardFormSheet from '@/components/rewards/RewardFormSheet';
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import Button from '@/components/shared/Button';
import KidChips from '@/components/shared/KidChips';
import Fab from '@/components/shared/Fab';
import { useKids } from '@/hooks/useKids';
import { activeRewardsQuery } from '@/lib/db';
import { STAR } from '@/lib/constants';
import type { Reward } from '@/lib/types';

export default function RewardsPage() {
  const { kids, selectedKid, selectKid, balance } = useKids();
  // The tapped reward stays set after the sheet closes so it can animate out.
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [showRedeem, setShowRedeem] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  const rewards = useLiveQuery(activeRewardsQuery, []);

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader title="Rewards">
        {selectedKid && (
          <p className="mt-1 text-[15px] text-text-muted">
            <span className="font-bold text-text">{selectedKid.name}</span> has{' '}
            <span className="font-extrabold text-star tabular-nums">
              {balance} {STAR}
            </span>{' '}
            to spend
          </p>
        )}
      </PageHeader>

      {kids.length > 1 && (
        <KidChips kids={kids} value={selectedKid?.id ?? null} onChange={selectKid} className="px-5 pb-3" />
      )}

      {rewards?.length === 0 ? (
        <EmptyState
          icon={'\u{1F381}'}
          title="No rewards yet"
          hint="Add treats, screen time or outings, and what they cost in stars."
          action={<Button onClick={() => setShowAdd(true)}>Add a reward</Button>}
        />
      ) : (
        <ul className="grid grid-cols-2 gap-3 px-5 pb-24">
          {rewards?.map((reward) => (
            <li key={reward.id}>
              <RewardCard
                reward={reward}
                balance={balance}
                onTap={() => {
                  setSelectedReward(reward);
                  setShowRedeem(true);
                }}
              />
            </li>
          ))}
        </ul>
      )}

      <Fab label="Add reward" onClick={() => setShowAdd(true)} />

      <RedeemSheet
        open={showRedeem}
        onClose={() => setShowRedeem(false)}
        reward={selectedReward}
        kid={selectedKid}
        balance={balance}
      />

      <RewardFormSheet open={showAdd} onClose={() => setShowAdd(false)} />
    </div>
  );
}
