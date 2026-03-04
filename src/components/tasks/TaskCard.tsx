import { motion } from 'framer-motion';
import type { Task } from '@/lib/types';
import { hapticMedium } from '@/lib/haptics';

interface TaskCardProps {
  task: Task;
  subtitle: string;
  onTap: () => void;
}

export default function TaskCard({ task, subtitle, onTap }: TaskCardProps) {
  return (
    <motion.button
      onClick={() => {
        hapticMedium();
        onTap();
      }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
      className="flex w-full items-center gap-4 rounded-3xl bg-surface p-4 text-left"
      style={{
        boxShadow: '0 2px 8px rgba(155, 89, 182, 0.08)',
        border: '2px solid #E8E0F5',
      }}
    >
      {/* Icon */}
      <div
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-2xl"
        style={{ backgroundColor: '#F3E8FF' }}
      >
        {task.icon}
      </div>

      {/* Title + subtitle */}
      <div className="flex-1 min-w-0">
        <p className="truncate font-semibold text-text" style={{ fontSize: '1.05rem' }}>{task.title}</p>
        <p className="text-xs text-text-muted mt-0.5">{subtitle}</p>
      </div>

      {/* Points pill */}
      <div
        className="shrink-0 rounded-full px-3 py-1.5 flex items-center gap-1"
        style={{ backgroundColor: '#FFF9E0' }}
      >
        <span style={{ fontSize: '0.75rem' }}>⭐</span>
        <span className="font-bold" style={{ color: '#B8860B', fontSize: '0.9rem' }}>+{task.points}</span>
      </div>
    </motion.button>
  );
}
