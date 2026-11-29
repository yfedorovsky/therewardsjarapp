import { Minus, Plus } from 'lucide-react';

interface NumberStepperProps {
  label: string;
  /** Null while the field is empty. */
  value: number | null;
  onChange: (value: number | null) => void;
  min?: number;
  max: number;
  step?: number;
}

/** Whole-number input with −/+ buttons. Digits only, clamped to [min, max]. */
export default function NumberStepper({ label, value, onChange, min = 1, max, step = 1 }: NumberStepperProps) {
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const stepButton =
    'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-text transition active:scale-95 active:bg-bg disabled:opacity-40';

  return (
    <div>
      <span className="mb-1.5 block text-xs font-bold text-text-muted">{label}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          disabled={value === null || value <= min}
          onClick={() => onChange(clamp((value ?? min) - step))}
          className={stepButton}
        >
          <Minus size={18} strokeWidth={2.5} />
        </button>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          aria-label={label}
          placeholder="0"
          value={value ?? ''}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, '').slice(0, String(max).length);
            onChange(digits === '' ? null : clamp(Number(digits)));
          }}
          className="h-12 min-w-0 flex-1 rounded-xl border border-border bg-bg px-3 text-center text-xl font-extrabold tabular-nums text-text outline-none transition-colors placeholder:text-text-light focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <button
          type="button"
          aria-label={`Increase ${label}`}
          disabled={value !== null && value >= max}
          onClick={() => onChange(clamp(value === null ? min : value + step))}
          className={stepButton}
        >
          <Plus size={18} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}
