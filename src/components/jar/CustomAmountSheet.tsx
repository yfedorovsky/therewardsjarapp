import { useState } from 'react';
import BottomSheet from '@/components/shared/BottomSheet';
import Button from '@/components/shared/Button';
import NumberStepper from '@/components/shared/NumberStepper';
import { MAX_AWARD, STAR } from '@/lib/constants';

const PRESETS = [1, 2, 3, 5, 10, 25];

interface CustomAmountSheetProps {
  open: boolean;
  onClose: () => void;
  /** Called with a signed amount: positive to add stars, negative to take them away. */
  onConfirm: (delta: number) => void;
  kidName: string;
  balance: number;
  /** Which side to open on; follows the coin tray. */
  initialMode: 'add' | 'remove';
}

export default function CustomAmountSheet({ open, onClose, ...form }: CustomAmountSheetProps) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Add or remove stars">
      <CustomAmountForm onClose={onClose} {...form} />
    </BottomSheet>
  );
}

function CustomAmountForm({
  onClose,
  onConfirm,
  kidName,
  balance,
  initialMode,
}: Omit<CustomAmountSheetProps, 'open'>) {
  const [mode, setMode] = useState<'add' | 'remove'>(initialMode === 'remove' && balance > 0 ? 'remove' : 'add');
  const [amount, setAmount] = useState<number | null>(1);

  // A jar can't go below zero, so the most you can take is what's in it.
  const canRemove = balance > 0;
  const max = mode === 'remove' ? Math.min(balance, MAX_AWARD) : MAX_AWARD;

  const switchMode = (next: 'add' | 'remove') => {
    setMode(next);
    const nextMax = next === 'remove' ? Math.min(balance, MAX_AWARD) : MAX_AWARD;
    setAmount((current) => (current === null ? null : Math.min(current, nextMax)));
  };

  const submit = () => {
    if (!amount) return;
    onConfirm(mode === 'remove' ? -amount : amount);
    onClose();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="mb-4 flex rounded-xl bg-bg p-1" role="group" aria-label="Add or remove">
        {(['add', 'remove'] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={mode === option}
            disabled={option === 'remove' && !canRemove}
            onClick={() => switchMode(option)}
            className={`h-10 flex-1 rounded-lg text-sm font-extrabold transition-colors disabled:opacity-40 ${
              mode === option ? 'bg-surface text-text shadow-card' : 'text-text-muted'
            }`}
          >
            {option === 'add' ? 'Add' : 'Remove'}
          </button>
        ))}
      </div>

      <NumberStepper
        label={mode === 'add' ? `Stars for ${kidName}` : `Stars to take from ${kidName}`}
        value={amount}
        onChange={setAmount}
        max={max}
      />

      <div className="mt-3 flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            aria-pressed={amount === preset}
            disabled={preset > max}
            onClick={() => setAmount(preset)}
            className={`h-10 min-w-12 flex-1 rounded-full border px-3 text-sm font-extrabold transition-colors disabled:opacity-35 ${
              amount === preset
                ? 'border-primary bg-primary-soft text-primary-dark'
                : 'border-border bg-surface text-text-muted'
            }`}
          >
            {preset}
          </button>
        ))}
      </div>

      <p className="mt-3 text-xs font-semibold text-text-muted">
        {mode === 'remove'
          ? `${kidName} has ${balance} ${STAR}. This shows up in the family activity.`
          : canRemove
            ? ' '
            : `${kidName} has no stars to remove yet.`}
      </p>

      <Button
        type="submit"
        variant={mode === 'remove' ? 'danger' : 'primary'}
        className="mt-4 w-full"
        disabled={!amount}
      >
        {mode === 'remove' ? 'Remove' : 'Add'} {amount ?? ''} {STAR}
      </Button>
    </form>
  );
}
