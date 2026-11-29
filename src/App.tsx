import { type ComponentType, useEffect, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import BottomNav from '@/components/layout/BottomNav';
import KidProvider from '@/components/KidProvider';
import ToastProvider from '@/components/shared/ToastProvider';
import ErrorBoundary from '@/components/shared/ErrorBoundary';
import FullScreenMessage from '@/components/shared/FullScreenMessage';
import JarPage from '@/pages/JarPage';
import HouseholdPage from '@/pages/HouseholdPage';
import TasksPage from '@/pages/TasksPage';
import RewardsPage from '@/pages/RewardsPage';
import SettingsPage from '@/pages/SettingsPage';
import { seedIfEmpty } from '@/lib/seed';
import type { PageProps, TabId } from '@/lib/constants';

const PAGES: Record<TabId, ComponentType<PageProps>> = {
  jar: JarPage,
  household: HouseholdPage,
  tasks: TasksPage,
  rewards: RewardsPage,
  settings: SettingsPage,
};

const JAR_BACKGROUND = 'radial-gradient(ellipse at 50% 30%, #A892FF 0%, #7C5CFC 48%, #5536D8 100%)';
// Matches the browser/status bar to whatever is at the top of the screen.
const THEME_COLOR = { jar: '#8468FC', other: '#F8F7F4' };

const splash = <FullScreenMessage icon={'\u{1F3FA}'} title="Reward Jar" />;

export default function App() {
  const [tab, setTab] = useState<TabId>('jar');
  const [boot, setBoot] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    let current = true;
    seedIfEmpty().then(
      () => current && setBoot('ready'),
      (error) => {
        console.error('[Reward Jar] Could not open the database:', error);
        if (current) setBoot('failed');
      },
    );
    return () => {
      current = false;
    };
  }, []);

  const onJar = tab === 'jar' && boot === 'ready';
  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', onJar ? THEME_COLOR.jar : THEME_COLOR.other);
  }, [onJar]);

  if (boot === 'loading') return splash;

  if (boot === 'failed') {
    return (
      <FullScreenMessage
        icon={'\u{1F6A7}'}
        title="Couldn't open your jar"
        hint="This browser is blocking on-device storage, which Reward Jar needs to save stars. Private browsing is the usual cause."
        actionLabel="Try again"
        onAction={() => window.location.reload()}
      />
    );
  }

  const Page = PAGES[tab];

  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <ToastProvider>
          <KidProvider fallback={splash}>
            <div
              className="flex h-full flex-col"
              style={{ background: tab === 'jar' ? JAR_BACKGROUND : undefined }}
            >
              {/* Backdrop for the iOS status bar. An installed app draws under it
                  with white text, so light pages need something dark there. It
                  sits outside the scroller, so content never slides beneath the clock. */}
              <div
                className={`h-[env(safe-area-inset-top,0px)] shrink-0 ${tab === 'jar' ? '' : 'bg-primary'}`}
              />
              {/* Keyed per tab so each page gets its own scroll position. */}
              <main
                key={tab}
                className="scroll-area min-h-0 flex-1 pr-[env(safe-area-inset-right,0px)] pl-[env(safe-area-inset-left,0px)]"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.18 }}
                  className="mx-auto flex min-h-full w-full max-w-lg flex-col"
                >
                  <Page onNavigate={setTab} />
                </motion.div>
              </main>
              <BottomNav activeTab={tab} onTabChange={setTab} />
            </div>
          </KidProvider>
        </ToastProvider>
      </ErrorBoundary>
    </MotionConfig>
  );
}
