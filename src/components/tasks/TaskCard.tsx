import type { Kid, Task } from '@/lib/types';
import { STAR } from '@/lib/constants';
import { hapticMedium } from '@/lib/haptics';

interface TaskCardProps {
  task: Task;
  /** The kid this task belongs to, if it isn't for everyone. */
  assignedKid?: Kid;
  onTap: () => void;
}

export default function TaskCard({ task, assignedKid, onTap }: TaskCardProps) {
  return (
    <button
      type="button"
      onClick={() => {
        hapticMedium();
        onTap();
      }}
      className="flex w-full items-center gap-3 rounded-2xl bg-surface py-3 pr-3.5 pl-3 text-left shadow-card transition duration-150 active:scale-[0.98]"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xl">
        {task.icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-bold text-text">{task.title}</p>
        <p className="flex items-center gap-1.5 text-xs font-semibold text-text-muted">
          {assignedKid ? (
            <>
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: assignedKid.color }} />
              {assignedKid.name} only
            </>
          ) : (
            'Everyone'
          )}
        </p>
      </div>

      <span className="shrink-0 rounded-full bg-gold/30 px-3 py-1.5 text-sm font-extrabold text-star">
        +{task.points} {STAR}
      </span>
    </button>
  );
}
