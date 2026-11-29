import { Home, Users, CheckCircle2, Gift, Settings, type LucideIcon } from 'lucide-react';
import { NAV_TABS, type TabId } from '@/lib/constants';
import { hapticLight } from '@/lib/haptics';

const TAB_ICONS: Record<TabId, LucideIcon> = {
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
      aria-label="Main"
      className="relative z-20 shrink-0 bg-surface pb-[env(safe-area-inset-bottom,0px)] shadow-nav"
    >
      <div className="mx-auto flex w-full max-w-lg items-stretch">
        {NAV_TABS.map((tab) => {
          const Icon = TAB_ICONS[tab.id];
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => {
                if (isActive) return;
                hapticLight();
                onTabChange(tab.id);
              }}
              className="group flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 pt-1.5 pb-1"
            >
              <span
                className={`flex h-7 w-14 items-center justify-center rounded-full transition-colors duration-200 ${
                  isActive ? 'bg-primary-soft text-primary' : 'text-text-light group-active:bg-bg'
                }`}
              >
                <Icon size={21} strokeWidth={isActive ? 2.5 : 2} />
              </span>
              <span
                className={`text-[11px] leading-tight transition-colors duration-200 ${
                  isActive ? 'font-extrabold text-primary-dark' : 'font-semibold text-text-muted'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
