import { motion, AnimatePresence } from 'framer-motion';

interface BottomMenuProps {
  open: boolean;
  isNegative: boolean;
  onClose: () => void;
  onToggleMode: () => void;
}

export default function BottomMenu({ open, isNegative, onClose, onToggleMode }: BottomMenuProps) {
  const handleAddTask = () => {
    onClose();
    // Navigate to tasks tab — using the app's tab mechanism via a custom event
    window.dispatchEvent(new CustomEvent('nav-tab', { detail: 'tasks' }));
  };

  const handleToggle = () => {
    onToggleMode();
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Dark overlay */}
          <motion.div
            className="fixed inset-0 z-40"
            style={{ background: 'rgba(0,0,0,0.45)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Sheet */}
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl bg-white px-5 pb-8 pt-6"
            style={{ boxShadow: '0 -8px 32px rgba(0,0,0,0.18)' }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 active:scale-90 transition-transform"
              aria-label="Close"
            >
              <img
                src="/assets/jar/close-bttn.png"
                alt="close"
                width={36}
                height={36}
                draggable={false}
                className="select-none"
              />
            </button>

            <div className="flex flex-col gap-3 mt-2">
              {/* Add a task */}
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleAddTask}
                className="flex items-center gap-4 rounded-2xl px-5 py-4 text-left font-semibold text-white"
                style={{ background: 'linear-gradient(135deg, #9B59B6, #C4A0D9)', fontSize: '1.05rem' }}
              >
                <img src="/assets/jar/checkmark-icon.png" alt="" width={36} height={36} draggable={false} className="select-none flex-shrink-0" />
                Add a task
              </motion.button>

              {/* Switch mode */}
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleToggle}
                className="flex items-center gap-4 rounded-2xl px-5 py-4 text-left font-semibold text-white"
                style={{
                  background: isNegative
                    ? 'linear-gradient(135deg, #4CAF50, #81C784)'
                    : 'linear-gradient(135deg, #E53935, #EF9A9A)',
                  fontSize: '1.05rem',
                }}
              >
                <span style={{ fontSize: '2rem' }}>{isNegative ? '😊' : '😟'}</span>
                {isNegative ? 'Switch to Happy Side' : 'Switch to Sad Side'}
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
