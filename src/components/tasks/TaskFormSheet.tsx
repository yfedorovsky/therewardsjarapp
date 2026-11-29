import { useState } from 'react';
import BottomSheet from '@/components/shared/BottomSheet';
import Button from '@/components/shared/Button';
import TextField from '@/components/shared/TextField';
import NumberStepper from '@/components/shared/NumberStepper';
import EmojiGrid from '@/components/shared/EmojiGrid';
import KidChips from '@/components/shared/KidChips';
import { useToast } from '@/hooks/useToast';
import { deleteTask, newId, saveTask } from '@/lib/db';
import { HOUSEHOLD_ID, MAX_AWARD, MAX_NAME_LENGTH, TASK_ICONS } from '@/lib/constants';
import type { Kid, Task } from '@/lib/types';

interface TaskFormSheetProps {
  open: boolean;
  onClose: () => void;
  kids: Kid[];
  /** Task to edit; omit to create a new one. */
  task?: Task | null;
}

export default function TaskFormSheet({ open, onClose, task, kids }: TaskFormSheetProps) {
  return (
    <BottomSheet open={open} onClose={onClose} title={task ? 'Edit task' : 'New task'}>
      <TaskForm task={task ?? null} kids={kids} onClose={onClose} />
    </BottomSheet>
  );
}

function TaskForm({ task, kids, onClose }: { task: Task | null; kids: Kid[]; onClose: () => void }) {
  const { showToast } = useToast();
  const [title, setTitle] = useState(task?.title ?? '');
  const [points, setPoints] = useState<number | null>(task?.points ?? 2);
  const [icon, setIcon] = useState(task?.icon ?? TASK_ICONS[0]);
  // A task assigned to a kid who no longer exists goes back to being for everyone.
  const [assignedKidId, setAssignedKidId] = useState<string | null>(
    kids.some((k) => k.id === task?.assignedKidId) ? (task?.assignedKidId ?? null) : null,
  );
  const [saving, setSaving] = useState(false);

  const isValid = title.trim().length > 0 && points !== null && points > 0;

  const save = async () => {
    if (!isValid || saving) return;
    setSaving(true);
    try {
      await saveTask({
        id: task?.id ?? newId('task'),
        householdId: HOUSEHOLD_ID,
        title: title.trim(),
        points,
        icon,
        category: assignedKidId ? 'personal' : 'household',
        assignedKidId: assignedKidId ?? undefined,
        isActive: task?.isActive ?? true,
        createdAt: task?.createdAt ?? Date.now(),
      });
      onClose();
    } catch (error) {
      console.error('[Reward Jar] Could not save task:', error);
      setSaving(false);
      showToast({ icon: '⚠️', text: "Couldn't save that. Try again." });
    }
  };

  const remove = async () => {
    if (!task) return;
    await deleteTask(task.id);
    onClose();
    showToast({
      icon: '\u{1F5D1}️',
      text: `Deleted “${task.title}”`,
      action: { label: 'Undo', onPress: () => void saveTask(task) },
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
        placeholder="e.g. Feed the dog"
        value={title}
        maxLength={MAX_NAME_LENGTH}
        enterKeyHint="done"
        onChange={(e) => setTitle(e.target.value)}
      />

      <NumberStepper label="Stars earned" value={points} onChange={setPoints} max={MAX_AWARD} />

      <EmojiGrid label="Icon" options={TASK_ICONS} value={icon} onChange={setIcon} />

      <div>
        <span className="mb-1.5 block text-xs font-bold text-text-muted">Who is it for?</span>
        <div className="scroll-chips -mx-5 flex gap-2 px-5">
          <button
            type="button"
            aria-pressed={assignedKidId === null}
            onClick={() => setAssignedKidId(null)}
            className={`h-10 shrink-0 rounded-full border px-4 text-sm font-bold transition-colors ${
              assignedKidId === null
                ? 'border-primary bg-primary text-white'
                : 'border-border bg-surface text-text-muted'
            }`}
          >
            Everyone
          </button>
          <KidChips kids={kids} value={assignedKidId} onChange={setAssignedKidId} className="shrink-0 overflow-visible" />
        </div>
      </div>

      <div className="mt-2 flex gap-3">
        {task && (
          <Button variant="dangerQuiet" onClick={remove}>
            Delete
          </Button>
        )}
        <Button type="submit" className="flex-1" disabled={!isValid || saving}>
          {task ? 'Save changes' : 'Add task'}
        </Button>
      </div>
    </form>
  );
}
