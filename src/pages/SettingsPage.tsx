import { type ReactNode, useRef, useState } from 'react';
import {
  ChevronRight,
  CheckCircle2,
  Download,
  Gift,
  Plus,
  RotateCcw,
  Upload,
  Vibrate,
  Volume2,
  VolumeX,
  type LucideIcon,
} from 'lucide-react';
import KidFormSheet from '@/components/settings/KidFormSheet';
import ManageTasksSheet from '@/components/settings/ManageTasksSheet';
import ManageRewardsSheet from '@/components/settings/ManageRewardsSheet';
import ResetConfirmSheet from '@/components/settings/ResetConfirmSheet';
import ConfirmSheet from '@/components/shared/ConfirmSheet';
import PageHeader from '@/components/shared/PageHeader';
import Switch from '@/components/shared/Switch';
import { useKids } from '@/hooks/useKids';
import { useToast } from '@/hooks/useToast';
import { BackupError, deleteKid, exportAllData, importAllData, parseBackup } from '@/lib/db';
import { resetToDefaults } from '@/lib/seed';
import { MAX_KIDS, STAR } from '@/lib/constants';
import { isHapticsEnabled, setHapticsEnabled } from '@/lib/haptics';
import { isSoundEnabled, playKidSwitch, setSoundEnabled } from '@/lib/sounds';
import type { Kid } from '@/lib/types';

type Backup = ReturnType<typeof parseBackup>;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="px-5">
      <h2 className="mb-2 px-1 text-xs font-extrabold tracking-wider text-text-muted uppercase">{title}</h2>
      <div className="divide-y divide-border/70 overflow-hidden rounded-2xl bg-surface shadow-card">{children}</div>
    </section>
  );
}

function Row({
  icon: Icon,
  label,
  onClick,
  tone = 'default',
  chevron = false,
}: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  tone?: 'default' | 'primary' | 'danger';
  chevron?: boolean;
}) {
  const color = { default: 'text-text', primary: 'text-primary-dark', danger: 'text-danger' }[tone];
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-14 w-full items-center gap-3 px-4 text-left text-[15px] font-bold transition-colors active:bg-bg ${color}`}
    >
      <Icon size={20} className={tone === 'default' ? 'text-text-muted' : ''} />
      <span className="flex-1">{label}</span>
      {chevron && <ChevronRight size={18} className="text-text-light" />}
    </button>
  );
}

export default function SettingsPage() {
  const { kids, balances } = useKids();
  const { showToast } = useToast();

  const [kidForm, setKidForm] = useState<{ open: boolean; kid: Kid | null }>({ open: false, kid: null });
  const [kidToDelete, setKidToDelete] = useState<Kid | null>(null);
  const [showDeleteKid, setShowDeleteKid] = useState(false);
  const [showTasks, setShowTasks] = useState(false);
  const [showRewards, setShowRewards] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [pendingImport, setPendingImport] = useState<Backup | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [soundOn, setSoundOn] = useState(isSoundEnabled);
  const [hapticsOn, setHapticsOn] = useState(isHapticsEnabled);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleSound = (next: boolean) => {
    setSoundOn(next);
    setSoundEnabled(next);
    if (next) playKidSwitch();
  };

  const toggleHaptics = (next: boolean) => {
    setHapticsOn(next);
    setHapticsEnabled(next);
  };

  const handleExport = async () => {
    try {
      const json = await exportAllData();
      const filename = `reward-jar-backup-${new Date().toISOString().slice(0, 10)}.json`;

      // On phones and tablets, hand the file to the share sheet ("Save to
      // Files", AirDrop, ...). Blob downloads are unreliable in an installed
      // iOS app, and there is no visible downloads folder to find them in.
      const file = new File([json], filename, { type: 'application/json' });
      if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: 'Reward Jar backup' });
        } catch (error) {
          // Closing the share sheet is not a failure.
          if (!(error instanceof DOMException && error.name === 'AbortError')) throw error;
        }
        return;
      }

      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      // Revoking straight away cancels the download in some browsers.
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
      showToast({ icon: '\u{1F4E6}', text: 'Backup saved to your downloads' });
    } catch (error) {
      console.error('[Reward Jar] Export failed:', error);
      showToast({ icon: '\u26A0\uFE0F', text: "Couldn't create the backup." });
    }
  };

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // let the same file be picked again later
    if (!file) return;
    try {
      setPendingImport(parseBackup(await file.text()));
      setShowImport(true);
    } catch (error) {
      showToast({
        icon: '⚠️',
        text: error instanceof BackupError ? error.message : "Couldn't read that file.",
      });
    }
  };

  const handleImport = async () => {
    if (!pendingImport) return;
    try {
      await importAllData(pendingImport);
      showToast({ icon: '✅', text: 'Backup restored' });
    } catch (error) {
      // The import runs in one transaction, so a failure leaves the old data untouched.
      console.error('[Reward Jar] Import failed:', error);
      showToast({ icon: '⚠️', text: "Couldn't restore that backup. Nothing was changed." });
    }
  };

  const handleReset = async () => {
    try {
      await resetToDefaults();
      showToast({ icon: '✨', text: 'Everything has been reset' });
    } catch (error) {
      console.error('[Reward Jar] Reset failed:', error);
      showToast({ icon: '⚠️', text: "Couldn't reset. Nothing was changed." });
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-6 pb-8">
      <PageHeader title="Settings" />

      <Section title="Kids">
        {kids.map((kid) => (
          <button
            key={kid.id}
            type="button"
            onClick={() => setKidForm({ open: true, kid })}
            className="flex min-h-16 w-full items-center gap-3 px-4 text-left transition-colors active:bg-bg"
          >
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl"
              style={{ backgroundColor: `${kid.color}26` }}
            >
              {kid.avatar}
            </span>
            <span className="min-w-0 flex-1 truncate text-[15px] font-bold text-text">{kid.name}</span>
            <span className="text-sm font-extrabold text-star tabular-nums">
              {balances[kid.id] ?? 0} {STAR}
            </span>
            <ChevronRight size={18} className="text-text-light" />
          </button>
        ))}
        {kids.length < MAX_KIDS && (
          <Row icon={Plus} label="Add a kid" tone="primary" onClick={() => setKidForm({ open: true, kid: null })} />
        )}
      </Section>

      <Section title="Manage">
        <Row icon={CheckCircle2} label="Tasks" chevron onClick={() => setShowTasks(true)} />
        <Row icon={Gift} label="Rewards" chevron onClick={() => setShowRewards(true)} />
      </Section>

      <Section title="Preferences">
        <label className="flex min-h-14 items-center gap-3 px-4">
          {soundOn ? (
            <Volume2 size={20} className="text-text-muted" />
          ) : (
            <VolumeX size={20} className="text-text-muted" />
          )}
          <span className="flex-1 text-[15px] font-bold text-text">Sound effects</span>
          <Switch checked={soundOn} onChange={toggleSound} label="Sound effects" />
        </label>
        <label className="flex min-h-14 items-center gap-3 px-4">
          <Vibrate size={20} className="text-text-muted" />
          <span className="flex-1 text-[15px] font-bold text-text">Vibration</span>
          <Switch checked={hapticsOn} onChange={toggleHaptics} label="Vibration" />
        </label>
      </Section>

      <Section title="Your data">
        <Row icon={Download} label="Export a backup" onClick={handleExport} />
        <Row icon={Upload} label="Restore from backup" onClick={() => fileInputRef.current?.click()} />
        <Row icon={RotateCcw} label="Reset everything" tone="danger" onClick={() => setShowReset(true)} />
      </Section>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleFilePicked}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      />

      <p className="px-6 text-center text-xs leading-relaxed text-text-muted">
        Reward Jar {__APP_VERSION__}
        <br />
        Everything is stored on this device only. Export a backup now and then to keep it safe.
      </p>

      <KidFormSheet
        open={kidForm.open}
        onClose={() => setKidForm((prev) => ({ ...prev, open: false }))}
        kids={kids}
        kid={kidForm.kid}
        onRequestDelete={
          kids.length > 1
            ? (kid) => {
                setKidForm((prev) => ({ ...prev, open: false }));
                setKidToDelete(kid);
                setShowDeleteKid(true);
              }
            : undefined
        }
      />

      <ConfirmSheet
        open={showDeleteKid}
        onClose={() => setShowDeleteKid(false)}
        title={`Delete ${kidToDelete?.name ?? 'kid'}?`}
        confirmLabel="Delete"
        danger
        message={
          <>
            {kidToDelete?.name}&rsquo;s jar, star history and personal tasks will be deleted from this device.{' '}
            <span className="font-bold text-text">This can&rsquo;t be undone.</span>
          </>
        }
        onConfirm={async () => {
          if (!kidToDelete) return;
          try {
            await deleteKid(kidToDelete.id);
          } catch (error) {
            console.error('[Reward Jar] Could not delete kid:', error);
            showToast({ icon: '⚠️', text: "Couldn't delete. Nothing was changed." });
          }
        }}
      />

      <ConfirmSheet
        open={showImport}
        onClose={() => setShowImport(false)}
        title="Restore this backup?"
        confirmLabel="Replace everything"
        danger
        message={
          pendingImport && (
            <>
              The backup has{' '}
              <span className="font-bold text-text">
                {pendingImport.kids.map((k) => k.name).join(', ')}
              </span>
              , {pendingImport.tasks.length} tasks and {pendingImport.rewards.length} rewards. It will{' '}
              <span className="font-bold text-text">replace everything</span> currently on this device.
            </>
          )
        }
        onConfirm={handleImport}
      />

      <ManageTasksSheet open={showTasks} onClose={() => setShowTasks(false)} kids={kids} />
      <ManageRewardsSheet open={showRewards} onClose={() => setShowRewards(false)} />
      <ResetConfirmSheet open={showReset} onClose={() => setShowReset(false)} onConfirm={handleReset} />
    </div>
  );
}
