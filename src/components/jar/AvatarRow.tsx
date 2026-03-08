import { motion } from 'framer-motion';
import { useKids } from '@/hooks/useKids';
import { hapticLight } from '@/lib/haptics';
import { playKidSwitch } from '@/lib/sounds';

export default function AvatarRow() {
  const { kids, selectedKid, selectKid } = useKids();

  return (
    <div className="flex items-center gap-3">
      {kids.map((kid) => {
        const isSelected = selectedKid?.id === kid.id;
        return (
          /* Fixed-width slot prevents layout jump on selection */
          <div key={kid.id} className="flex flex-col items-center" style={{ width: 56 }}>
            <button
              onClick={() => {
                if (!isSelected) {
                  hapticLight();
                  playKidSwitch();
                }
                selectKid(kid.id);
              }}
              className="flex items-center justify-center rounded-full text-2xl transition-none"
              style={{
                width: 52,
                height: 52,
                background: 'rgba(255,255,255,0.12)',
                boxShadow: isSelected
                  ? `0 0 0 3px ${kid.color}, 0 0 14px ${kid.color}55`
                  : '0 0 0 2px rgba(255,255,255,0.25)',
              }}
            >
              <motion.span
                animate={{ scale: isSelected ? 1.12 : 0.78, opacity: isSelected ? 1 : 0.65 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                style={{ display: 'inline-block' }}
              >
                {kid.avatar}
              </motion.span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
