import Button from './Button';

interface FullScreenMessageProps {
  icon: string;
  title: string;
  hint?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Splash / fatal-error screen shown outside the normal app shell. */
export default function FullScreenMessage({ icon, title, hint, actionLabel, onAction }: FullScreenMessageProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 bg-bg px-8 text-center">
      <span className="mb-1 text-5xl" aria-hidden="true">{icon}</span>
      <p className="text-lg font-extrabold text-text">{title}</p>
      {hint && <p className="max-w-xs text-sm text-text-muted">{hint}</p>}
      {actionLabel && onAction && (
        <Button className="mt-4 px-8" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
