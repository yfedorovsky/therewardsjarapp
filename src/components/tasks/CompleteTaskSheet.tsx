import { useEffect, useEffectEvent, useState } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import BottomSheet from '@/components/shared/BottomSheet';
import Button from '@/components/shared/Button';
import KidChips from '@/components/shared/KidChips';
import { useToast } from '@/hooks/useToast';
import { awardTask, removeCompletions } from '@/lib/db';
import { hapticSuccess } from '@/lib/haptics';
import { playError, playSuccess } from '@/lib/sounds';
import { STAR } from '@/lib/constants';
import type { Kid, Task } from '@/lib/types';

interface CompleteTaskSheetProps {
  open: boolean;
  onClose: () => void;
  task: Task | null;
  kids: Kid[];
  /** Pre-selected kid for tasks anyone can do. */
  defaultKidId: string | null;
}

export default function CompleteTaskSheet({ open, onClose, task, ...rest }: CompleteTaskSheetProps) {
  return (
    <BottomSheet open={open && task !== null} onClose={onClose} title="Task done?">
      {task && <CompleteTask task={task} onClose={onClose} {...rest} />}
    </BottomSheet>
  );
}

function CompleteTask({
  task,
  kids,
  defaultKidId,
  onClose,
}: Omit<CompleteTaskSheetProps, 'open' | 'task'> & { task: Task }) {
  const { showToast } = useToast();
  const assignedKid = kids.find((k) => k.id === task.assignedKidId);
  const [chosenKidId, setChosenKidId] = useState(defaultKidId);
  const [phase, setPhase] = useState<'confirm' | 'saving' | 'done'>('confirm');

  const kid = assignedKid ?? kids.find((k) => k.id === chosenKidId) ?? kids[0];

  // Show the check mark briefly, then close. Unmounting cancels the timer.
  const close = useEffectEvent(onClose);
  useEffect(() => {
    if (phase !== 'done') return;
    const timer = window.setTimeout(close, 800);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const confirm = async () => {
    if (phase !== 'confirm' || !kid) return;
    setPhase('saving');
    try {
      const completionId = await awardTask(task, kid.id);
      hapticSuccess();
      playSuccess();
      setPhase('done');
      showToast({
        icon: '\u{1F389}',
        text: `+${task.points} ${STAR} for ${kid.name}`,
        action: { label: 'Undo', onPress: () => void removeCompletions([completionId]) },
      });
    } catch (error) {
      console.error('[Reward Jar] Could not award task:', error);
      playError();
      setPhase('confirm');
      showToast({ icon: '⚠️', text: "Couldn't save that. Try again." });
    }
  };

  if (phase === 'done') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', damping: 14, stiffness: 300 }}
        className="flex flex-col items-center py-6"
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success">
          <Check size={32} strokeWidth={3} className="text-white" />
        </div>
        <p className="mt-3 text-lg font-extrabold text-text">Nice work, {kid?.name}!</p>
      </motion.div>
    );
  }

  return (
    <>
      <div className="flex items-center gap-3 rounded-2xl bg-bg p-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface text-2xl">
          {task.icon}
        </div>
        <p className="min-w-0 flex-1 text-base leading-snug font-bold text-text">{task.title}</p>
        <span className="shrink-0 rounded-full bg-gold/30 px-3 py-1.5 text-sm font-extrabold text-star">
          +{task.points} {STAR}
        </span>
      </div>

      {!assignedKid && kids.length > 1 && (
        <div className="mt-4">
          <span className="mb-1.5 block text-xs font-bold text-text-muted">Who did it?</span>
          <KidChips kids={kids} value={kid?.id ?? null} onChange={setChosenKidId} className="-mx-5 px-5" />
        </div>
      )}

      <div className="mt-6 flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={onClose}>
          Not yet
        </Button>
        <Button className="flex-[2] truncate" disabled={phase === 'saving' || !kid} onClick={confirm}>
          <Check size={18} strokeWidth={3} />
          Give {kid?.name} {task.points} {STAR}
        </Button>
      </div>
    </>
  );
}
