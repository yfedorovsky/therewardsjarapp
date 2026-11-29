/** The app is single-household for now; every record hangs off this id. */
export const HOUSEHOLD_ID = 'household-1';

export const KID_COLORS = [
  '#4F8EF7', // blue
  '#F76FAB', // pink
  '#34D399', // green
  '#FBBF24', // yellow
  '#A78BFA', // purple
  '#FB923C', // orange
] as const;

export const KID_AVATARS = [
  '\u{1F466}', '\u{1F467}', '\u{1F476}', '\u{1F9D1}',
  '\u{1F468}', '\u{1F469}', '\u{1F431}', '\u{1F436}',
  '\u{1F98A}', '\u{1F981}', '\u{1F984}', '\u{1F43B}',
] as const;

export const TASK_ICONS = [
  '\u{1F9F9}', '\u{1F9F8}', '\u{1F4DA}', '\u{1F3B9}', '\u{1F37D}\u{FE0F}',
  '\u{1F319}', '\u{1FAA5}', '\u{270F}\u{FE0F}', '\u{1F3C3}', '\u{1F3A8}',
  '\u{1F415}', '\u{1F4A4}', '\u{1F6BF}', '\u{1F5D1}\u{FE0F}', '\u{1F455}',
  '\u{1F6CF}\u{FE0F}', '\u{1F4D6}', '\u{1F3AE}', '\u{2B50}', '\u{1F31F}',
] as const;

export const REWARD_ICONS = [
  '\u{1F4F1}', '\u{1F370}', '\u{1F381}', '\u{1F3A1}', '\u{1F4D6}',
  '\u{1F3AE}', '\u{1F366}', '\u{1F3AC}', '\u{1F6F9}', '\u{1F9F8}',
  '\u{1F3A8}', '\u{1F3CA}', '\u{1F3AA}', '\u{1F355}', '\u{1F389}',
] as const;

export const MAX_KIDS = 6;
/** Most stars a single task or quick-add can award. */
export const MAX_AWARD = 999;
export const MAX_REWARD_COST = 9999;
export const MAX_NAME_LENGTH = 40;

export const STAR = '⭐';

/** Quick-add coins on the Home screen. */
export const COIN_DENOMINATIONS = [
  { value: 5, color: '#FFD966', border: '#D4B44A' },
  { value: 10, color: '#FF8C42', border: '#D46E2A' },
  { value: 20, color: '#4ECDC4', border: '#38A89D' },
] as const;

export const NAV_TABS = [
  { id: 'jar', label: 'Home' },
  { id: 'household', label: 'Family' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'rewards', label: 'Rewards' },
  { id: 'settings', label: 'Settings' },
] as const;

export type TabId = (typeof NAV_TABS)[number]['id'];

export interface PageProps {
  onNavigate: (tab: TabId) => void;
}
