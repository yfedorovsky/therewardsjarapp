import type { Kid } from '@/lib/types';

interface KidChipsProps {
  kids: Kid[];
  value: string | null;
  onChange: (kidId: string) => void;
  className?: string;
}

/** Horizontal single-select of kids; the selected chip takes the kid's colour. */
export default function KidChips({ kids, value, onChange, className = '' }: KidChipsProps) {
  return (
    <div className={`scroll-chips flex gap-2 ${className}`}>
      {kids.map((kid) => {
        const selected = kid.id === value;
        return (
          <button
            key={kid.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(kid.id)}
            className={`flex h-10 shrink-0 items-center gap-1.5 rounded-full border pr-4 pl-2.5 text-sm font-bold transition-colors ${
              selected ? 'border-transparent text-text' : 'border-border bg-surface text-text-muted'
            }`}
            style={selected ? { backgroundColor: `${kid.color}33`, boxShadow: `inset 0 0 0 2px ${kid.color}` } : undefined}
          >
            <span className="text-lg leading-none">{kid.avatar}</span>
            {kid.name}
          </button>
        );
      })}
    </div>
  );
}
