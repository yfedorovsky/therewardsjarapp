import type { InputHTMLAttributes } from 'react';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

/** Labelled text input. 16px text keeps iOS from zooming the page on focus. */
export default function TextField({ label, className = '', ...props }: TextFieldProps) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-text-muted">{label}</span>
      <input
        type="text"
        autoComplete="off"
        className={`h-12 w-full rounded-xl border border-border bg-bg px-4 text-base font-semibold text-text outline-none transition-colors placeholder:font-normal placeholder:text-text-light focus:border-primary focus:ring-2 focus:ring-primary/20 ${className}`}
        {...props}
      />
    </label>
  );
}
