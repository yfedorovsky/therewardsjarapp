import type { Kid } from '@/lib/types';

/** 'all', or a kid id (that kid's tasks plus the ones for everyone). */
export type TaskFilter = 'all' | (string & {});

interface FilterChipsProps {
  kids: Kid[];
  value: TaskFilter;
  onChange: (value: TaskFilter) => void;
}

export default function FilterChips({ kids, value, onChange }: FilterChipsProps) {
  const chips = [
    { id: 'all', label: 'All', avatar: '' },
    ...kids.map((k) => ({ id: k.id, label: k.name, avatar: k.avatar })),
  ];

  return (
    <div className="scroll-chips flex gap-2 px-5 pb-3" role="group" aria-label="Filter tasks">
      {chips.map((chip) => {
        const isSelected = value === chip.id;
        return (
          <button
            key={chip.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(chip.id)}
            className={`flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-bold transition-colors duration-150 ${
              isSelected
                ? 'border-primary bg-primary text-white'
                : 'border-border bg-surface text-text-muted'
            }`}
          >
            {chip.avatar && <span className="text-base leading-none">{chip.avatar}</span>}
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}
