import { createContext, useContext } from 'react';

export interface ToastOptions {
  icon: string;
  text: string;
  /** Optional one-tap follow-up, e.g. Undo. Toasts with an action stay up longer. */
  action?: { label: string; onPress: () => void };
}

export interface ToastContextValue {
  showToast: (toast: ToastOptions) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
