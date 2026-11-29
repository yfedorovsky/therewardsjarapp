import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ToastContext, type ToastOptions } from '@/hooks/useToast';

interface ActiveToast extends ToastOptions {
  id: number;
}

const DURATION = 2400;
const DURATION_WITH_ACTION = 5000;
const MAX_VISIBLE = 2;

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ActiveToast[]>([]);
  const nextId = useRef(0);
  const timers = useRef(new Map<number, number>());

  const dismiss = useCallback((id: number) => {
    window.clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: ToastOptions) => {
      const id = nextId.current++;
      setToasts((prev) => [...prev, { ...toast, id }].slice(-MAX_VISIBLE));
      timers.current.set(
        id,
        window.setTimeout(() => dismiss(id), toast.action ? DURATION_WITH_ACTION : DURATION),
      );
    },
    [dismiss],
  );

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-0 z-[100] flex flex-col items-center gap-2 px-4 pt-[calc(env(safe-area-inset-top,0px)+10px)]"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -32, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.97 }}
              transition={{ type: 'spring', damping: 26, stiffness: 360 }}
              className="pointer-events-auto flex max-w-full items-center gap-2.5 rounded-2xl bg-surface py-2 pr-2 pl-4 shadow-toast"
            >
              <span className="text-lg" aria-hidden="true">{toast.icon}</span>
              <span className="min-w-0 truncate py-1.5 pr-2 text-sm font-bold text-text">{toast.text}</span>
              {toast.action && (
                <button
                  type="button"
                  onClick={() => {
                    toast.action?.onPress();
                    dismiss(toast.id);
                  }}
                  className="shrink-0 rounded-xl bg-primary-soft px-3.5 py-2 text-sm font-extrabold text-primary-dark transition-colors active:bg-primary/20"
                >
                  {toast.action.label}
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
