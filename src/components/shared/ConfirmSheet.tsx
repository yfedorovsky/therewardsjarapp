import { type ReactNode, useState } from 'react';
import BottomSheet from './BottomSheet';
import Button from './Button';

interface ConfirmSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  message: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  /** The sheet closes once this settles. */
  onConfirm: () => Promise<void> | void;
}

export default function ConfirmSheet({ open, onClose, title, ...body }: ConfirmSheetProps) {
  return (
    <BottomSheet open={open} onClose={onClose} title={title}>
      <ConfirmBody onClose={onClose} {...body} />
    </BottomSheet>
  );
}

function ConfirmBody({
  onClose,
  message,
  confirmLabel,
  danger = false,
  onConfirm,
}: Omit<ConfirmSheetProps, 'open' | 'title'>) {
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      onClose();
    }
  };

  return (
    <>
      <div className="text-[15px] leading-relaxed text-text-muted">{message}</div>
      <div className="mt-6 flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={onClose}>
          Cancel
        </Button>
        <Button variant={danger ? 'danger' : 'primary'} className="flex-1" disabled={busy} onClick={confirm}>
          {confirmLabel}
        </Button>
      </div>
    </>
  );
}
