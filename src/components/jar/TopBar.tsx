import { Star, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useKids } from '@/hooks/useKids';
import AnimatedPoints from './AnimatedPoints';
import { hapticLight } from '@/lib/haptics';
import { playKidSwitch } from '@/lib/sounds';

interface TopBarProps {
  /** Balance to display (may trail the real one while a coin is mid-flight). */
  balance: number;
  onOpenRewards: () => void;
}

export default function TopBar({ balance, onOpenRewards }: TopBarProps) {
  const { kids, selectedKid, selectKid } = useKids();

  const handleSelectKid = (id: string) => {
    if (selectedKid?.id === id) return;
    hapticLight();
    playKidSwitch();
    selectKid(id);
  };

  return (
    <div className="relative z-10 flex items-start justify-between gap-3 pt-3 pr-4">
      {/* Kid switcher — scrolls sideways when there are many kids */}
      <div className="scroll-chips flex min-w-0 items-start gap-1 px-4 pt-1 pb-1">
        {kids.map((kid) => {
          const isSelected = selectedKid?.id === kid.id;
          return (
            <button
              key={kid.id}
              type="button"
              aria-pressed={isSelected}
              aria-label={kid.name}
              onClick={() => handleSelectKid(kid.id)}
              className="flex w-14 shrink-0 flex-col items-center gap-1"
            >
              <motion.span
                animate={{ scale: isSelected ? 1 : 0.82, opacity: isSelected ? 1 : 0.75 }}
                transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                className="flex h-12 w-12 items-center justify-center rounded-full text-2xl"
                style={{
                  background: 'rgba(255,255,255,0.14)',
                  boxShadow: isSelected
                    ? `0 0 0 3px ${kid.color}, 0 0 14px ${kid.color}66`
                    : '0 0 0 2px rgba(255,255,255,0.25)',
                }}
              >
                {kid.avatar}
              </motion.span>
              <span
                className={`max-w-full truncate text-xs font-bold text-white transition-opacity duration-150 ${
                  isSelected ? 'opacity-100' : 'opacity-0'
                }`}
                style={{ textShadow: '0 1px 3px rgba(0,0,0,0.3)' }}
              >
                {kid.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Balance — tap to see what it can buy */}
      <button
        type="button"
        onClick={onOpenRewards}
        aria-label={`${balance} stars. See rewards`}
        className="mt-2 flex h-11 shrink-0 items-center gap-1.5 rounded-full pr-2 pl-3.5 transition active:scale-95"
        style={{
          background: 'rgba(255,255,255,0.2)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
        }}
      >
        <Star size={18} fill="#FFD966" stroke="#E8C84A" strokeWidth={1.5} />
        <AnimatedPoints value={balance} />
        <ChevronRight size={16} className="text-white/60" />
      </button>
    </div>
  );
}
