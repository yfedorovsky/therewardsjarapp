import { motion } from 'framer-motion';

interface CelebrationPopupProps {
  kidName: string;
  rewardTitle: string;
  onClose: () => void;
}

export default function CelebrationPopup({ kidName, onClose }: CelebrationPopupProps) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ backgroundColor: 'rgba(38, 0, 76, 0.97)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Confetti background */}
      <img
        src="/confetti.png"
        alt=""
        className="pointer-events-none absolute inset-0 w-full h-full object-cover object-top"
        style={{ opacity: 0.85 }}
      />

      {/* Popup card */}
      <motion.div
        className="relative w-full bg-white rounded-3xl px-8 pb-8 pt-16 text-center"
        style={{ maxWidth: 340, boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}
        initial={{ scale: 0.5, rotate: -8 }}
        animate={{ scale: 1, rotate: 0 }}
        exit={{ scale: 0.5, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.1 }}
      >
        {/* Balloon icon — floats above card top edge */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-32 h-32">
          <img src="/GotaReward-icon.png" alt="Celebration" className="w-full h-full object-contain" />
        </div>

        <h2 className="font-bold" style={{ fontSize: '2rem', color: '#1A1A2E', lineHeight: 1.2 }}>
          Great Job,<br />{kidName}!
        </h2>
        <p className="mt-3 font-medium text-text-muted" style={{ fontSize: '1.1rem' }}>
          You earned a reward!
        </p>

        <motion.button
          onClick={onClose}
          whileTap={{ scale: 0.95 }}
          className="mt-8 w-full rounded-full py-4 text-white font-bold"
          style={{ backgroundColor: '#9B59B6', fontSize: '1.4rem', boxShadow: '0 4px 14px rgba(155,89,182,0.4)' }}
        >
          Yay! 🎉
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
