import { Home, Users, CheckCircle2, Gift, Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import { NAV_TABS } from '@/lib/constants';
import type { TabId } from '@/lib/constants';
import { hapticLight } from '@/lib/haptics';

const TAB_ICONS: Record<TabId, React.FC<{ size?: number; strokeWidth?: number; className?: string; fill?: string; color?: string; style?: React.CSSProperties }>> = {
  jar: Home,
  household: Users,
  tasks: CheckCircle2,
  rewards: Gift,
  settings: Settings,
};

interface BottomNavProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

export default function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav
      className="flex items-stretch bg-surface"
      style={{
        borderTop: '2px solid #E8E0F5',
        boxShadow: 'var(--shadow-nav)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {NAV_TABS.map((tab) => {
        const Icon = TAB_ICONS[tab.id];
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => {
              hapticLight();
              onTabChange(tab.id);
            }}
            className="flex flex-1 flex-col items-center justify-center py-2"
          >
            <motion.div
              animate={{ scale: isActive ? 1.05 : 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
              className="flex flex-col items-center gap-1 rounded-2xl px-3 py-1.5 transition-colors duration-200"
              style={{ backgroundColor: isActive ? '#F3E8FF' : 'transparent' }}
            >
              <Icon
                size={22}
                strokeWidth={isActive ? 2.5 : 2}
                color={isActive ? '#9B59B6' : '#B0B0C0'}
                fill={isActive ? '#9B59B6' : 'none'}
              />
              <span
                className="text-[11px] leading-tight font-semibold"
                style={{ color: isActive ? '#9B59B6' : '#B0B0C0' }}
              >
                {tab.label}
              </span>
            </motion.div>
          </button>
        );
      })}
    </nav>
  );
}
