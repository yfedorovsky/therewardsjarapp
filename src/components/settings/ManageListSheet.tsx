import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import BottomSheet from '@/components/shared/BottomSheet';
import Button from '@/components/shared/Button';
import Switch from '@/components/shared/Switch';

export interface ManageRow {
  id: string;
  icon: string;
  title: string;
  detail: string;
  isActive: boolean;
}

interface ManageListSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Undefined while loading. */
  rows: ManageRow[] | undefined;
  emptyText: string;
  addLabel: string;
  onAdd: () => void;
  onEdit: (id: string) => void;
  onToggle: (id: string, isActive: boolean) => void;
  /** Rendered alongside the sheet (the edit form). */
  children?: ReactNode;
}

/** Settings list for tasks or rewards: tap a row to edit, flip the switch to hide it. */
export default function ManageListSheet({
  open,
  onClose,
  title,
  rows,
  emptyText,
  addLabel,
  onAdd,
  onEdit,
  onToggle,
  children,
}: ManageListSheetProps) {
  return (
    <>
      <BottomSheet open={open} onClose={onClose} title={title}>
        {rows?.length === 0 && <p className="py-8 text-center text-sm text-text-muted">{emptyText}</p>}

        <ul className="-mx-2">
          {rows?.map((row) => (
            <li key={row.id} className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit(row.id)}
                className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-2.5 text-left transition active:bg-bg ${
                  row.isActive ? '' : 'opacity-50'
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-bg text-lg">
                  {row.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-bold text-text">{row.title}</span>
                  <span className="block truncate text-xs font-semibold text-text-muted">
                    {row.isActive ? row.detail : `${row.detail} · Hidden`}
                  </span>
                </span>
                <ChevronRight size={18} className="shrink-0 text-text-light" />
              </button>
              <div className="flex h-11 shrink-0 items-center px-2">
                <Switch
                  checked={row.isActive}
                  onChange={(next) => onToggle(row.id, next)}
                  label={`Show ${row.title}`}
                />
              </div>
            </li>
          ))}
        </ul>

        <Button variant="secondary" className="mt-3 w-full" onClick={onAdd}>
          {addLabel}
        </Button>
      </BottomSheet>
      {children}
    </>
  );
}
