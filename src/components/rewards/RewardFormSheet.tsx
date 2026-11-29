import { useState } from 'react';
import BottomSheet from '@/components/shared/BottomSheet';
import Button from '@/components/shared/Button';
import TextField from '@/components/shared/TextField';
import NumberStepper from '@/components/shared/NumberStepper';
import EmojiGrid from '@/components/shared/EmojiGrid';
import { useToast } from '@/hooks/useToast';
import { deleteReward, newId, saveReward } from '@/lib/db';
import { HOUSEHOLD_ID, MAX_NAME_LENGTH, MAX_REWARD_COST, REWARD_ICONS } from '@/lib/constants';
import type { Reward } from '@/lib/types';

interface RewardFormSheetProps {
  open: boolean;
  onClose: () => void;
  /** Reward to edit; omit to create a new one. */
  reward?: Reward | null;
}

export default function RewardFormSheet({ open, onClose, reward }: RewardFormSheetProps) {
  return (
    <BottomSheet open={open} onClose={onClose} title={reward ? 'Edit reward' : 'New reward'}>
      <RewardForm reward={reward ?? null} onClose={onClose} />
    </BottomSheet>
  );
}

function RewardForm({ reward, onClose }: { reward: Reward | null; onClose: () => void }) {
  const { showToast } = useToast();
  const [title, setTitle] = useState(reward?.title ?? '');
  const [cost, setCost] = useState<number | null>(reward?.pointsCost ?? 20);
  const [icon, setIcon] = useState(reward?.icon ?? REWARD_ICONS[0]);
  const [saving, setSaving] = useState(false);

  const isValid = title.trim().length > 0 && cost !== null && cost > 0;

  const save = async () => {
    if (!isValid || saving) return;
    setSaving(true);
    try {
      await saveReward({
        id: reward?.id ?? newId('reward'),
        householdId: HOUSEHOLD_ID,
        title: title.trim(),
        pointsCost: cost,
        icon,
        category: reward?.category ?? 'custom',
        isActive: reward?.isActive ?? true,
        createdAt: reward?.createdAt ?? Date.now(),
      });
      onClose();
    } catch (error) {
      console.error('[Reward Jar] Could not save reward:', error);
      setSaving(false);
      showToast({ icon: '⚠️', text: "Couldn't save that. Try again." });
    }
  };

  const remove = async () => {
    if (!reward) return;
    await deleteReward(reward.id);
    onClose();
    showToast({
      icon: '\u{1F5D1}️',
      text: `Deleted “${reward.title}”`,
      action: { label: 'Undo', onPress: () => void saveReward(reward) },
    });
  };

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <TextField
        label="Name"
        placeholder="e.g. Movie night"
        value={title}
        maxLength={MAX_NAME_LENGTH}
        enterKeyHint="done"
        onChange={(e) => setTitle(e.target.value)}
      />

      <NumberStepper label="Cost in stars" value={cost} onChange={setCost} max={MAX_REWARD_COST} step={5} />

      <EmojiGrid label="Icon" options={REWARD_ICONS} value={icon} onChange={setIcon} />

      <div className="mt-2 flex gap-3">
        {reward && (
          <Button variant="dangerQuiet" onClick={remove}>
            Delete
          </Button>
        )}
        <Button type="submit" className="flex-1" disabled={!isValid || saving}>
          {reward ? 'Save changes' : 'Add reward'}
        </Button>
      </div>
    </form>
  );
}
