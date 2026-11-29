import { useState } from 'react';
import BottomSheet from '@/components/shared/BottomSheet';
import Button from '@/components/shared/Button';
import TextField from '@/components/shared/TextField';

const CONFIRM_WORD = 'RESET';

interface ResetConfirmSheetProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export default function ResetConfirmSheet({ open, onClose, onConfirm }: ResetConfirmSheetProps) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Reset everything?">
      <ResetForm onClose={onClose} onConfirm={onConfirm} />
    </BottomSheet>
  );
}

function ResetForm({ onClose, onConfirm }: Omit<ResetConfirmSheetProps, 'open'>) {
  const [typed, setTyped] = useState('');
  const [resetting, setResetting] = useState(false);
  const confirmed = typed.trim().toUpperCase() === CONFIRM_WORD;

  const reset = async () => {
    if (!confirmed || resetting) return;
    setResetting(true);
    try {
      await onConfirm();
    } finally {
      onClose();
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void reset();
      }}
    >
      <p className="mb-4 text-[15px] leading-relaxed text-text-muted">
        This deletes every kid, task, reward and all star history on this device, then puts the starter
        examples back. <span className="font-bold text-text">It can&rsquo;t be undone</span> — export a
        backup first if you might want this data again.
      </p>

      <TextField
        label={`Type ${CONFIRM_WORD} to confirm`}
        value={typed}
        autoCapitalize="characters"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
        onChange={(e) => setTyped(e.target.value)}
      />

      <div className="mt-6 flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="danger" className="flex-1" disabled={!confirmed || resetting}>
          Reset everything
        </Button>
      </div>
    </form>
  );
}
