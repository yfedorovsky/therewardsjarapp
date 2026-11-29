import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: string;
  title: string;
  hint?: string;
  action?: ReactNode;
  /** Use on the purple Home background. */
  inverted?: boolean;
}

export default function EmptyState({ icon, title, hint, action, inverted = false }: EmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-1.5 px-8 py-12 text-center">
      <span className="mb-1 text-4xl" aria-hidden="true">{icon}</span>
      <p className={`text-base font-extrabold ${inverted ? 'text-white' : 'text-text'}`}>{title}</p>
      {hint && <p className={`text-sm ${inverted ? 'text-white/75' : 'text-text-muted'}`}>{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
