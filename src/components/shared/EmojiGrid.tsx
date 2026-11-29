interface EmojiGridProps {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (emoji: string) => void;
}

export default function EmojiGrid({ label, options, value, onChange }: EmojiGridProps) {
  // A saved icon that is no longer in the preset list still needs to be shown.
  const choices = options.includes(value) ? options : [value, ...options];

  return (
    <div>
      <span className="mb-1.5 block text-xs font-bold text-text-muted">{label}</span>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1.5">
        {choices.map((emoji) => (
          <button
            key={emoji}
            type="button"
            aria-pressed={value === emoji}
            onClick={() => onChange(emoji)}
            className={`flex h-11 items-center justify-center rounded-xl text-xl transition-colors ${
              value === emoji ? 'bg-primary-soft ring-2 ring-primary ring-inset' : 'bg-bg active:bg-border'
            }`}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}
