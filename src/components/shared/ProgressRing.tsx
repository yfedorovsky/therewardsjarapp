import { motion } from 'framer-motion';

interface ProgressRingProps {
  value: number;
  max: number;
  color: 'gold' | 'purple';
  label: string;
  centerText: string;
  bottomText?: string;
  goal?: number;
}

const COLOR_MAP: Record<string, string> = {
  gold: '#FFD700',
  purple: '#9B59B6',
};

export default function ProgressRing({ value, max, color, label, centerText, bottomText, goal }: ProgressRingProps) {
  const percentage = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  const stroke = COLOR_MAP[color] ?? color;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-28 h-28">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
          <circle cx="64" cy="64" r="45" stroke="#E8E0F5" strokeWidth="8" fill="none" />
          <motion.circle
            cx="64"
            cy="64"
            r="45"
            stroke={stroke}
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-bold" style={{ fontSize: '1.6rem', color: stroke, lineHeight: 1 }}>
            {centerText}
          </span>
        </div>
      </div>
      <p className="mt-2 text-center font-semibold text-text-muted" style={{ fontSize: '0.85rem' }}>
        {label}
      </p>
      {goal !== undefined && (
        <p className="text-center font-bold" style={{ fontSize: '0.8rem', color: stroke }}>
          {value}/{goal}
        </p>
      )}
      {bottomText && !goal && (
        <p className="text-center font-medium" style={{ fontSize: '0.75rem', color: '#9B59B6' }}>
          {bottomText}
        </p>
      )}
    </div>
  );
}
