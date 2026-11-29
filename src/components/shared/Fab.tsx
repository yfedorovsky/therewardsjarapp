import { Plus } from 'lucide-react';

interface FabProps {
  label: string;
  onClick: () => void;
}

/** Floating add button, pinned above the bottom nav and aligned to the content column. */
export default function Fab({ label, onClick }: FabProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom,0px)+4.75rem)] z-30">
      <div className="mx-auto flex w-full max-w-lg justify-end px-5">
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-fab transition duration-150 active:scale-90 active:bg-primary-dark"
        >
          <Plus size={26} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}
