# Reward Jar

A fun, mobile-first reward tracker for families. Kids earn stars by completing tasks and trade them for rewards — all wrapped in a jar you can watch fill up.

![Home, Tasks and Rewards screens](docs/screenshot.png)

## Features

- **Coin jar** — Tap a coin (or drag it into the jar) and a handful of stars arcs in, clinking as each one lands; the jar fills as the balance grows
- **Give / Take away** — A switch on the coin tray (or a sideways swipe) flips to sad coins that take stars away, and the jar glows red; any other amount can be added or removed too
- **Tasks** — One tap to mark a task done and pick who did it; tasks can be for everyone or for one kid
- **Rewards** — See what each kid can afford and how far away the rest are, then redeem
- **Family** — Every kid's balance plus a shared activity history
- **Undo everywhere** — Stars added by mistake, completed tasks, redemptions and deletions can all be undone, and any history entry can be removed later
- **Settings** — Manage kids, tasks and rewards; sound and vibration switches; export / restore backups
- **Offline-first** — All data lives on the device in IndexedDB; no account, no server
- **PWA** — Install to the home screen for a native-app feel; it updates itself when a new version is deployed

## Tech Stack

- **React 19** + TypeScript
- **Vite 7**
- **Tailwind CSS 4** — theme tokens defined in `src/index.css` via `@theme`
- **Framer Motion** — animations, gestures, drag-and-drop
- **Dexie.js** + `dexie-react-hooks` — IndexedDB with live queries
- **Lucide React** — icons
- **Workbox** (via `vite-plugin-pwa`) — service worker and precaching
- **Nunito** — self-hosted through `@fontsource-variable/nunito`, so it works offline

## Getting Started

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run build
```

```bash
npm run lint
```

## Project Structure

```
src/
  components/
    layout/       # BottomNav
    jar/          # CoinJar, QuickAddCoins, FlyingCoin, TopBar, CustomAmountSheet
    tasks/        # TaskCard, FilterChips, CompleteTaskSheet, TaskFormSheet
    rewards/      # RewardCard, RedeemSheet, RewardFormSheet
    household/    # KidOverviewCard, ActivityFeed
    settings/     # KidFormSheet, ManageTasksSheet, ManageRewardsSheet, ResetConfirmSheet
    shared/       # BottomSheet, Button, TextField, NumberStepper, ToastProvider, ...
    KidProvider.tsx
  hooks/          # useKids, useToast, useKeyboardInset
  lib/            # db.ts (all reads/writes), seed.ts, types.ts, constants.ts, sounds.ts, haptics.ts
  pages/          # JarPage, HouseholdPage, TasksPage, RewardsPage, SettingsPage
  App.tsx
  main.tsx
  index.css
```

## How the data works

- A kid's balance is never stored. It is always the sum of their completions minus their redemptions, so it can't drift out of sync with the history.
- Completions and redemptions keep a snapshot of the task/reward title and icon, so history stays readable after a task or reward is edited or deleted.
- Anything that touches more than one table (redeeming, deleting a kid, restoring a backup, resetting) runs in a single transaction — it either fully happens or not at all.
- Styling note: custom CSS belongs inside `@layer` in `src/index.css`. Unlayered rules override Tailwind utilities.

## License

MIT
