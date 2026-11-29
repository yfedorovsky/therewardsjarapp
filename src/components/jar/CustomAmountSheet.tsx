import { useState } from 'react';
import BottomSheet from '@/components/shared/BottomSheet';
import Button from '@/components/shared/Button';
import NumberStepper from '@/components/shared/NumberStepper';
import { MAX_AWARD, STAR } from '@/lib/constants';

const PRESETS = [1, 2, 3, 15, 25, 50];

interface CustomAmountSheetProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (points: number) => void;
  kidName: string;
}

export default function CustomAmountSheet({ open, onClose, ...form }: CustomAmountSheetProps) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Add stars">
      <CustomAmountForm onClose={onClose} {...form} />
    </BottomSheet>
  );
}

function CustomAmountForm({ onClose, onConfirm, kidName }: Omit<CustomAmountSheetProps, 'open'>) {
  const [amount, setAmount] = useState<number | null>(1);

  const submit = () => {
    if (!amount) return;
    onConfirm(amount);
    onClose();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <NumberStepper label={`Stars for ${kidName}`} value={amount} onChange={setAmount} max={MAX_AWARD} />

      <div className="mt-3 flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            aria-pressed={amount === preset}
            onClick={() => setAmount(preset)}
            className={`h-10 min-w-12 flex-1 rounded-full border px-3 text-sm font-extrabold transition-colors ${
              amount === preset
                ? 'border-primary bg-primary-soft text-primary-dark'
                : 'border-border bg-surface text-text-muted'
            }`}
          >
            {preset}
          </button>
        ))}
      </div>

      <Button type="submit" className="mt-6 w-full" disabled={!amount}>
        Add {amount ?? ''} {STAR}
      </Button>
    </form>
  );
}
