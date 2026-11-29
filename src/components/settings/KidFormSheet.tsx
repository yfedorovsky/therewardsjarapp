import { useState } from 'react';
import BottomSheet from '@/components/shared/BottomSheet';
import Button from '@/components/shared/Button';
import TextField from '@/components/shared/TextField';
import EmojiGrid from '@/components/shared/EmojiGrid';
import { useToast } from '@/hooks/useToast';
import { newId, saveKid } from '@/lib/db';
import { HOUSEHOLD_ID, KID_AVATARS, KID_COLORS, MAX_NAME_LENGTH } from '@/lib/constants';
import type { Kid } from '@/lib/types';

interface KidFormSheetProps {
  open: boolean;
  onClose: () => void;
  kids: Kid[];
  /** Kid to edit; omit to add a new one. */
  kid?: Kid | null;
  /** Shown in edit mode when the kid may be deleted. */
  onRequestDelete?: (kid: Kid) => void;
}

export default function KidFormSheet({ open, onClose, kid, ...rest }: KidFormSheetProps) {
  return (
    <BottomSheet open={open} onClose={onClose} title={kid ? `Edit ${kid.name}` : 'Add a kid'}>
      <KidForm kid={kid ?? null} onClose={onClose} {...rest} />
    </BottomSheet>
  );
}

function KidForm({
  kid,
  kids,
  onClose,
  onRequestDelete,
}: Omit<KidFormSheetProps, 'open' | 'kid'> & { kid: Kid | null }) {
  const { showToast } = useToast();
  const [name, setName] = useState(kid?.name ?? '');
  const [avatar, setAvatar] = useState<string>(kid?.avatar ?? KID_AVATARS[kids.length % KID_AVATARS.length]);
  const [color, setColor] = useState<string>(
    // New kids get the first colour nobody else is using.
    kid?.color ?? KID_COLORS.find((c) => !kids.some((k) => k.color === c)) ?? KID_COLORS[0],
  );
  const [saving, setSaving] = useState(false);

  const isValid = name.trim().length > 0;

  const save = async () => {
    if (!isValid || saving) return;
    setSaving(true);
    try {
      await saveKid({
        id: kid?.id ?? newId('kid'),
        householdId: HOUSEHOLD_ID,
        name: name.trim(),
        avatar,
        color,
        order: kid?.order ?? Math.max(-1, ...kids.map((k) => k.order)) + 1,
      });
      onClose();
    } catch (error) {
      console.error('[Reward Jar] Could not save kid:', error);
      setSaving(false);
      showToast({ icon: '⚠️', text: "Couldn't save that. Try again." });
    }
  };

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <TextField
        label="Name"
        placeholder="First name"
        value={name}
        maxLength={MAX_NAME_LENGTH}
        autoCapitalize="words"
        enterKeyHint="done"
        onChange={(e) => setName(e.target.value)}
      />

      <EmojiGrid label="Avatar" options={KID_AVATARS} value={avatar} onChange={setAvatar} />

      <div>
        <span className="mb-1.5 block text-xs font-bold text-text-muted">Color</span>
        <div className="flex gap-3 py-1 pl-1">
          {KID_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Color ${c}`}
              aria-pressed={color === c}
              onClick={() => setColor(c)}
              className="h-10 w-10 rounded-full transition-transform active:scale-90"
              style={{
                backgroundColor: c,
                boxShadow: color === c ? `0 0 0 3px var(--color-surface), 0 0 0 5.5px ${c}` : 'none',
              }}
            />
          ))}
        </div>
      </div>

      <div className="mt-2 flex gap-3">
        {kid && onRequestDelete && (
          <Button variant="dangerQuiet" onClick={() => onRequestDelete(kid)}>
            Delete
          </Button>
        )}
        <Button type="submit" className="flex-1" disabled={!isValid || saving}>
          {kid ? 'Save changes' : 'Add kid'}
        </Button>
      </div>
    </form>
  );
}
