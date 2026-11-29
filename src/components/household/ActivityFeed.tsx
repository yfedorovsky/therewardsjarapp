import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import ConfirmSheet from '@/components/shared/ConfirmSheet';
import { getActivity, removeActivity, type ActivityItem } from '@/lib/db';
import { timeAgo } from '@/lib/timeAgo';
import { STAR } from '@/lib/constants';
import type { Kid } from '@/lib/types';

const PAGE_SIZE = 20;

interface ActivityFeedProps {
  kids: Kid[];
  /** Limit the feed to one kid; omit for the whole family. */
  kidId?: string;
}

/** Mount with a `key` per filter so paging starts over when the filter changes. */
export default function ActivityFeed({ kids, kidId }: ActivityFeedProps) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  // The tapped entry stays set after the sheet closes so it can animate out.
  const [selected, setSelected] = useState<ActivityItem | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const page = useLiveQuery(() => getActivity(limit, kidId), [limit, kidId]);
  const kidById = new Map(kids.map((k) => [k.id, k]));

  if (!page) return null;

  if (page.items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-1 rounded-2xl bg-surface px-6 py-10 text-center shadow-card">
        <span className="mb-1 text-3xl" aria-hidden="true">{'\u{1F331}'}</span>
        <p className="text-[15px] font-bold text-text">Nothing here yet</p>
        <p className="text-sm text-text-muted">Stars earned and rewards redeemed will show up here.</p>
      </div>
    );
  }

  const selectedKid = selected ? kidById.get(selected.kidId) : undefined;

  return (
    <>
      <ul className="overflow-hidden rounded-2xl bg-surface shadow-card">
        {page.items.map((item, i) => {
          const kid = kidById.get(item.kidId);
          return (
            <li key={item.id} className={i > 0 ? 'border-t border-border/70' : ''}>
              <button
                type="button"
                onClick={() => {
                  setSelected(item);
                  setConfirmOpen(true);
                }}
                className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors active:bg-bg"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-bg text-lg">
                  {item.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-bold text-text">{item.title}</p>
                  <p className="flex items-center gap-1.5 truncate text-xs font-semibold text-text-muted">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: kid?.color ?? 'var(--color-border)' }}
                    />
                    {kid?.name ?? 'Former kid'} &middot; {item.type === 'redemption' ? 'Redeemed' : item.points < 0 ? 'Removed' : 'Earned'}{' '}
                    {timeAgo(item.timestamp).toLowerCase()}
                  </p>
                </div>
                <span
                  className={`shrink-0 text-[15px] font-extrabold tabular-nums ${
                    item.points >= 0 ? 'text-success-strong' : 'text-danger'
                  }`}
                >
                  {item.points >= 0 ? '+' : '−'}
                  {Math.abs(item.points)} {STAR}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {page.hasMore && (
        <button
          type="button"
          onClick={() => setLimit((prev) => prev + PAGE_SIZE)}
          className="mx-auto mt-3 block h-10 rounded-full border border-border bg-surface px-5 text-sm font-bold text-text-muted transition-colors active:bg-bg"
        >
          Show more
        </button>
      )}

      <ConfirmSheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Remove this entry?"
        confirmLabel="Remove"
        danger
        onConfirm={() => (selected ? removeActivity(selected) : undefined)}
        message={
          selected && (
            <>
              <span className="font-bold text-text">
                {selected.icon} {selected.title}
              </span>{' '}
              will be taken out of the history, and {selectedKid?.name ?? 'their'}
              {selectedKid ? '’s' : ''} jar will{' '}
              {selected.points >= 0 ? (
                <>
                  lose{' '}
                  <span className="font-bold text-text">
                    {selected.points} {STAR}
                  </span>
                </>
              ) : (
                <>
                  get{' '}
                  <span className="font-bold text-text">
                    {-selected.points} {STAR}
                  </span>{' '}
                  back
                </>
              )}
              .
            </>
          )
        }
      />
    </>
  );
}
