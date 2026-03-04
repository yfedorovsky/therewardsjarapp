import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLiveQuery } from 'dexie-react-hooks';
import { getRecentActivity, getTotalActivityCount, type ActivityItem } from '@/lib/db';
import { timeAgo } from '@/lib/timeAgo';

const PAGE_SIZE = 20;

interface ActivityFeedProps {
  kidId: string | null;
}

export default function ActivityFeed({ kidId }: ActivityFeedProps) {
  const [limit, setLimit] = useState(PAGE_SIZE);

  // Live query re-runs whenever taskCompletions or redemptions tables change
  const result = useLiveQuery(
    async () => {
      const [fetched, count] = await Promise.all([
        getRecentActivity(limit, 0),
        getTotalActivityCount(),
      ]);
      const filtered = kidId ? fetched.filter((item) => item.kidId === kidId) : fetched;
      return { items: filtered, total: kidId ? filtered.length : count };
    },
    [kidId, limit],
    { items: [] as ActivityItem[], total: 0 },
  );

  const { items, total } = result;
  const hasMore = items.length < total;

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-10">
        <span className="text-3xl">{'\u{1F4AD}'}</span>
        <p className="text-sm text-text-muted">
          No activity yet. Complete tasks or redeem rewards!
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {items.map((item, i) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: Math.min(i * 0.03, 0.5), duration: 0.2 }}
          className="flex items-center gap-3 rounded-3xl bg-surface px-4 py-3"
          style={{ border: '2px solid #E8E0F5' }}
        >
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl"
            style={{ backgroundColor: item.points > 0 ? '#F3E8FF' : '#FFEBEE' }}
          >
            {item.icon}
          </div>
          <div className="flex-1 min-w-0">
            <p className="truncate font-semibold text-text" style={{ fontSize: '0.95rem' }}>
              {item.description}
            </p>
            <p className="text-text-light" style={{ fontSize: '0.75rem' }}>{timeAgo(item.timestamp)}</p>
          </div>
          <span
            className="shrink-0 font-bold"
            style={{
              fontSize: '0.95rem',
              color: item.points > 0 ? '#34D399' : '#F87171',
            }}
          >
            {item.points > 0 ? '+' : ''}{item.points} ⭐
          </span>
        </motion.div>
      ))}

      {hasMore && (
        <button
          onClick={() => setLimit((prev) => prev + PAGE_SIZE)}
          className="mt-2 self-center rounded-full px-5 py-2 font-semibold transition-colors active:opacity-80"
          style={{ border: '2px solid #E8E0F5', color: '#9B59B6', fontSize: '0.85rem' }}
        >
          Load more
        </button>
      )}
    </div>
  );
}
