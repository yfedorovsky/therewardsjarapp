import { useState, useRef } from 'react';
import { ChevronRight, Pencil, Trash2, Download, Upload, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import EditKidSheet from '@/components/settings/EditKidSheet';
import ManageTasksSheet from '@/components/settings/ManageTasksSheet';
import ManageRewardsSheet from '@/components/settings/ManageRewardsSheet';
import ResetConfirmSheet from '@/components/settings/ResetConfirmSheet';
import { useKids } from '@/hooks/useKids';
import {
  updateKid,
  deleteKid as deleteKidDb,
  createKid,
  exportAllData,
  importAllData,
  resetAllData,
} from '@/lib/db';
import { seedDatabase } from '@/lib/seed';
import { KID_COLORS } from '@/lib/constants';
import { isSoundEnabled, setSoundEnabled } from '@/lib/sounds';
import type { Kid } from '@/lib/types';

const HOUSEHOLD_ID = 'household-1';

export default function SettingsPage() {
  const { kids, refreshKids, refreshBalance } = useKids();
  const [editKid, setEditKid] = useState<Kid | null>(null);
  const [showEditKid, setShowEditKid] = useState(false);
  const [showTasks, setShowTasks] = useState(false);
  const [showRewards, setShowRewards] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [soundOn, setSoundOn] = useState(isSoundEnabled);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  };

  const handleSaveKid = async (id: string, changes: Partial<Kid>) => {
    await updateKid(id, changes);
    await refreshKids();
  };

  const handleDeleteKid = async (kid: Kid) => {
    if (kids.length <= 1) return; // don't delete last kid
    if (!confirm(`Delete ${kid.name}? This cannot be undone.`)) return;
    await deleteKidDb(kid.id);
    await refreshKids();
  };

  const handleAddKid = async () => {
    const order = kids.length;
    const color = KID_COLORS[order % KID_COLORS.length];
    await createKid({
      id: `kid-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      householdId: HOUSEHOLD_ID,
      name: `Kid ${order + 1}`,
      avatar: '\u{1F9D1}',
      color,
      order,
    });
    await refreshKids();
  };

  const handleExport = async () => {
    const json = await exportAllData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reward-jar-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!confirm('This will replace all current data. Continue?')) {
      e.target.value = '';
      return;
    }
    const text = await file.text();
    await importAllData(text);
    await refreshKids();
    await refreshBalance();
    e.target.value = '';
  };

  const handleReset = async () => {
    await resetAllData();
    await seedDatabase();
    await refreshKids();
    await refreshBalance();
  };

  return (
    <div className="flex min-h-full flex-col gap-5 pb-6">
      {/* Header */}
      <div className="px-5 pt-5 pb-1 text-center">
        <h1 className="font-bold" style={{ fontSize: '1.8rem', color: '#9B59B6' }}>Settings</h1>
        <p className="text-text-muted font-medium" style={{ fontSize: '0.95rem' }}>Make it your way!</p>
      </div>

      {/* KIDS section */}
      <section className="px-5">
        <h2 className="mb-2 font-bold" style={{ fontSize: '1.1rem', color: '#9B59B6' }}>Kids</h2>
        <div className="overflow-hidden rounded-3xl bg-surface" style={{ boxShadow: 'var(--shadow-card)', border: '2px solid #E8E0F5' }}>
          {kids.map((kid, i) => (
            <div
              key={kid.id}
              className={`flex items-center gap-3 px-5 py-3 ${
                i < kids.length - 1 ? 'border-b border-border' : ''
              }`}
            >
              <div
                className="flex h-11 w-11 items-center justify-center rounded-full text-xl shadow-sm"
                style={{ backgroundColor: kid.color + '30' }}
              >
                {kid.avatar}
              </div>
              <span className="flex-1 font-semibold text-text" style={{ fontSize: '1rem' }}>{kid.name}</span>
              <button
                onClick={() => { setEditKid(kid); setShowEditKid(true); }}
                className="p-1.5 text-text-muted transition-colors active:text-primary"
              >
                <Pencil size={16} />
              </button>
              {kids.length > 1 && (
                <button
                  onClick={() => handleDeleteKid(kid)}
                  className="p-1.5 text-text-light transition-colors active:text-danger"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
          <button
            onClick={handleAddKid}
            className="flex w-full items-center justify-center gap-1.5 border-t border-border py-3 font-bold"
            style={{ color: '#9B59B6', fontSize: '0.95rem' }}
          >
            + Add Kid
          </button>
        </div>
      </section>

      {/* MANAGE section */}
      <section className="px-5">
        <h2 className="mb-2 font-bold" style={{ fontSize: '1.1rem', color: '#9B59B6' }}>Manage</h2>
        <div className="overflow-hidden rounded-3xl bg-surface" style={{ boxShadow: 'var(--shadow-card)', border: '2px solid #E8E0F5' }}>
          <button
            onClick={() => setShowTasks(true)}
            className="flex w-full items-center gap-4 border-b border-border px-5 py-4 text-left"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full flex-shrink-0" style={{ backgroundColor: '#E8F5E9' }}>
              <span style={{ fontSize: '1.2rem' }}>✅</span>
            </div>
            <span className="flex-1 font-semibold text-text" style={{ fontSize: '1rem' }}>Tasks</span>
            <ChevronRight size={18} className="text-text-light" />
          </button>
          <button
            onClick={() => setShowRewards(true)}
            className="flex w-full items-center gap-4 px-5 py-4 text-left"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full flex-shrink-0" style={{ backgroundColor: '#FFF3E0' }}>
              <span style={{ fontSize: '1.2rem' }}>🎁</span>
            </div>
            <span className="flex-1 font-semibold text-text" style={{ fontSize: '1rem' }}>Rewards</span>
            <ChevronRight size={18} className="text-text-light" />
          </button>
        </div>
      </section>

      {/* PREFERENCES section */}
      <section className="px-5">
        <h2 className="mb-2 font-bold" style={{ fontSize: '1.1rem', color: '#9B59B6' }}>Preferences</h2>
        <div className="overflow-hidden rounded-3xl bg-surface" style={{ boxShadow: 'var(--shadow-card)', border: '2px solid #E8E0F5' }}>
          <button
            onClick={toggleSound}
            className="flex w-full items-center gap-4 px-5 py-4 text-left"
          >
            <div
              className="flex h-11 w-11 items-center justify-center rounded-full flex-shrink-0"
              style={{ backgroundColor: '#9B59B620' }}
            >
              {soundOn ? (
                <Volume2 size={22} color="#9B59B6" />
              ) : (
                <VolumeX size={22} color="#9CA3AF" />
              )}
            </div>
            <span className="flex-1 font-semibold text-text" style={{ fontSize: '1rem' }}>Sound Effects</span>
            <div
              className="flex h-7 w-12 items-center rounded-full px-0.5 transition-colors duration-200"
              style={{ backgroundColor: soundOn ? '#9B59B6' : '#E8E0F5' }}
            >
              <div
                className="h-6 w-6 rounded-full bg-white transition-transform duration-200 shadow-sm"
                style={{ transform: soundOn ? 'translateX(20px)' : 'translateX(0)' }}
              />
            </div>
          </button>
        </div>
      </section>

      {/* DATA section */}
      <section className="px-5">
        <h2 className="mb-2 font-bold" style={{ fontSize: '1.1rem', color: '#9B59B6' }}>Data</h2>
        <div className="overflow-hidden rounded-3xl bg-surface" style={{ boxShadow: 'var(--shadow-card)', border: '2px solid #E8E0F5' }}>
          <button
            onClick={handleExport}
            className="flex w-full items-center gap-4 border-b border-border px-5 py-4 text-left"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full flex-shrink-0" style={{ backgroundColor: '#E3F2FD' }}>
              <Download size={20} color="#4F8EF7" />
            </div>
            <span className="font-semibold text-text" style={{ fontSize: '1rem' }}>Export Data</span>
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full items-center gap-4 border-b border-border px-5 py-4 text-left"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full flex-shrink-0" style={{ backgroundColor: '#E8F5E9' }}>
              <Upload size={20} color="#34D399" />
            </div>
            <span className="font-semibold text-text" style={{ fontSize: '1rem' }}>Import Data</span>
          </button>
          <button
            onClick={() => setShowReset(true)}
            className="flex w-full items-center gap-4 px-5 py-4 text-left"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full flex-shrink-0" style={{ backgroundColor: '#FFEBEE' }}>
              <RotateCcw size={20} color="#F87171" />
            </div>
            <span className="font-semibold text-danger" style={{ fontSize: '1rem' }}>Reset All Data</span>
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleImport}
          className="hidden"
        />
      </section>

      {/* ABOUT section */}
      <section className="px-5">
        <h2 className="mb-2 font-bold" style={{ fontSize: '1.1rem', color: '#9B59B6' }}>About</h2>
        <div className="overflow-hidden rounded-3xl bg-surface px-5 py-4" style={{ boxShadow: 'var(--shadow-card)', border: '2px solid #E8E0F5' }}>
          <p className="font-bold text-text" style={{ fontSize: '1rem' }}>Reward Jar</p>
          <p className="text-text-muted" style={{ fontSize: '0.85rem' }}>Version 1.0.0</p>
          <p className="mt-1 text-text-light" style={{ fontSize: '0.8rem' }}>
            Made with ❤️ for families
          </p>
        </div>
      </section>

      {/* Sheets */}
      <EditKidSheet
        open={showEditKid}
        onClose={() => { setShowEditKid(false); setEditKid(null); }}
        kid={editKid}
        onSave={handleSaveKid}
      />
      <ManageTasksSheet open={showTasks} onClose={() => setShowTasks(false)} />
      <ManageRewardsSheet open={showRewards} onClose={() => setShowRewards(false)} />
      <ResetConfirmSheet
        open={showReset}
        onClose={() => setShowReset(false)}
        onConfirm={handleReset}
      />
    </div>
  );
}
