import { type ReactNode, useEffect, useEffectEvent, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'framer-motion';
import { X } from 'lucide-react';
import { hapticLight } from '@/lib/haptics';
import { useKeyboardInset } from '@/hooks/useKeyboardInset';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/** Open sheets, bottom to top. Escape only closes the topmost one. */
const sheetStack: symbol[] = [];

/**
 * The app's one modal surface. Children are mounted only while the sheet is
 * open, so form state inside them starts fresh every time.
 */
export default function BottomSheet({ open, ...sheet }: BottomSheetProps) {
  return createPortal(
    <AnimatePresence>{open && <Sheet {...sheet} />}</AnimatePresence>,
    document.body,
  );
}

function Sheet({ onClose, title, children }: Omit<BottomSheetProps, 'open'>) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const dragControls = useDragControls();
  const keyboardInset = useKeyboardInset();
  const requestClose = useEffectEvent(onClose);

  useEffect(() => {
    hapticLight();

    const token = Symbol('sheet');
    sheetStack.push(token);

    const previouslyFocused = document.activeElement;
    const panel = panelRef.current;
    if (panel && !panel.contains(document.activeElement)) {
      panel.focus({ preventScroll: true });
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && sheetStack[sheetStack.length - 1] === token) requestClose();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      sheetStack.splice(sheetStack.indexOf(token), 1);
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus({ preventScroll: true });
    };
  }, []);

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 90 || info.velocity.y > 500) onClose();
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-40 bg-text/40"
        onClick={onClose}
        aria-hidden="true"
      />

      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        // A spring takes a long time to fully settle; a short tween on the way
        // out unmounts the sheet (and hands focus back) promptly.
        exit={{ y: '100%', transition: { duration: 0.2, ease: 'easeIn' } }}
        transition={{ type: 'spring', damping: 34, stiffness: 400 }}
        // Only the header starts a drag, so lists inside the sheet can scroll.
        drag="y"
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.7 }}
        onDragEnd={handleDragEnd}
        className="fixed inset-x-0 z-50 mx-auto flex w-full max-w-lg flex-col rounded-t-3xl bg-surface shadow-sheet outline-none"
        style={{
          bottom: keyboardInset,
          maxHeight: `calc(100dvh - ${keyboardInset}px - env(safe-area-inset-top, 0px) - 12px)`,
        }}
      >
        <div
          onPointerDown={(e) => dragControls.start(e)}
          className="shrink-0 cursor-grab touch-none px-5 pt-2.5 pb-3 active:cursor-grabbing"
        >
          <div className="mx-auto h-1.5 w-10 rounded-full bg-border" />
          <div className="mt-3 flex items-center justify-between gap-3">
            <h2 id={titleId} className="min-w-0 truncate text-xl font-extrabold text-text">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              onPointerDown={(e) => e.stopPropagation()}
              aria-label="Close"
              className="-mr-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-bg text-text-muted transition-colors active:bg-border"
            >
              <X size={18} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        <div className="scroll-area min-h-0 flex-1 overscroll-contain px-5 pb-[calc(env(safe-area-inset-bottom,0px)+20px)]">
          {children}
        </div>
      </motion.div>
    </>
  );
}
