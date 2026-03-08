import { useState, useCallback } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import CoinJar from '@/components/jar/CoinJar';
import AvatarRow from '@/components/jar/AvatarRow';
import PointsPill from '@/components/jar/PointsPill';
import CoinTray from '@/components/jar/CoinTray';
import BottomMenu from '@/components/jar/BottomMenu';
import PointsBurst from '@/components/jar/PointsBurst';
import BackgroundSparkles from '@/components/jar/BackgroundSparkles';
import { useKids } from '@/hooks/useKids';
import { db, addManualPoints } from '@/lib/db';

function getMonday(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  const day = d.getDay(); // 0=Sun
  d.setDate(d.getDate() - ((day + 6) % 7)); // Monday
  return d.getTime();
}

export default function JarPage() {
  const { selectedKid, balance, refreshBalance } = useKids();
  const [isNegative, setIsNegative] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropTrigger, setDropTrigger] = useState(0);
  const [dropValue, setDropValue] = useState(5);
  const [burstTrigger, setBurstTrigger] = useState(0);
  const [burstValue, setBurstValue] = useState(5);

  // Weekly points for jar visual
  const weeklyPoints = useLiveQuery(
    async () => {
      if (!selectedKid) return 0;
      const monday = getMonday();
      const completions = await db.taskCompletions
        .where('kidId').equals(selectedKid.id)
        .filter((c) => c.completedAt >= monday && c.pointsAwarded > 0)
        .toArray();
      return completions.reduce((sum, c) => sum + c.pointsAwarded, 0);
    },
    [selectedKid?.id],
    0,
  );

  const handleAdd = useCallback(async (value: number) => {
    if (!selectedKid) return;
    await addManualPoints(selectedKid.id, value);
    await refreshBalance();
    setDropValue(Math.abs(value));
    setDropTrigger((t) => t + 1);
    setBurstValue(value);
    setBurstTrigger((t) => t + 1);
  }, [selectedKid, refreshBalance]);

  // Listen for tab-change events dispatched by BottomMenu
  useState(() => {
    const handler = (e: Event) => {
      const tab = (e as CustomEvent).detail;
      window.dispatchEvent(new CustomEvent('jar-nav-tab', { detail: tab }));
    };
    window.addEventListener('nav-tab', handler);
    return () => window.removeEventListener('nav-tab', handler);
  });

  if (!selectedKid) return null;

  return (
    <div className="relative flex min-h-full flex-col overflow-hidden" style={{ background: 'none' }}>
      {/* Background image */}
      <img
        src="/assets/jar/Home_Bg.png"
        alt=""
        className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
        style={{ zIndex: 0 }}
        draggable={false}
      />

      {/* Sparkles */}
      <div className="absolute inset-0" style={{ zIndex: 1 }}>
        <BackgroundSparkles />
      </div>

      {/* Content */}
      <div className="relative flex flex-1 flex-col" style={{ zIndex: 2 }}>
        {/* Top row: avatars + points pill */}
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <AvatarRow />
          <PointsPill balance={balance} />
        </div>

        {/* Jar area — centered, takes remaining space */}
        <div className="flex flex-1 flex-col items-center justify-center pb-2">
          {/* Points burst — above the jar lid slot */}
          <div className="flex justify-center" style={{ height: 44 }}>
            <PointsBurst
              trigger={burstTrigger}
              value={burstValue}
              isNegative={isNegative}
            />
          </div>

          {/* Jar */}
          <CoinJar
            weeklyPoints={weeklyPoints ?? 0}
            kidColor={selectedKid.color}
            isNegative={isNegative}
            dropTrigger={dropTrigger}
            dropValue={dropValue}
          />
        </div>

        {/* Coin tray card */}
        <div className="pb-3">
          <CoinTray
            kidName={selectedKid.name}
            isNegative={isNegative}
            onAdd={handleAdd}
            onMenuOpen={() => setMenuOpen(true)}
          />
        </div>
      </div>

      {/* Bottom menu popup */}
      <BottomMenu
        open={menuOpen}
        isNegative={isNegative}
        onClose={() => setMenuOpen(false)}
        onToggleMode={() => setIsNegative((v) => !v)}
      />
    </div>
  );
}
