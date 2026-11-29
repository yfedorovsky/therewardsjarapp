import Dexie, { type Collection, type Table } from 'dexie';
import type {
  Household,
  Kid,
  Task,
  TaskCompletion,
  Reward,
  Redemption,
} from './types';
import { HOUSEHOLD_ID, STAR } from './constants';

class RewardJarDB extends Dexie {
  households!: Table<Household, string>;
  kids!: Table<Kid, string>;
  tasks!: Table<Task, string>;
  taskCompletions!: Table<TaskCompletion, string>;
  rewards!: Table<Reward, string>;
  redemptions!: Table<Redemption, string>;

  constructor() {
    super('RewardJarDB');

    this.version(1).stores({
      households: 'id',
      kids: 'id, householdId, order',
      tasks: 'id, householdId, category, assignedKidId',
      taskCompletions: 'id, taskId, kidId, completedAt',
      rewards: 'id, householdId',
      redemptions: 'id, rewardId, kidId, redeemedAt',
    });
  }
}

export const db = new RewardJarDB();

/** `taskId` used for stars added or removed straight from the Home screen. */
export const MANUAL_TASK_ID = 'manual';

export function newId(prefix: string): string {
  const unique =
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${unique}`;
}

/**
 * Ask the browser not to evict our data under storage pressure. Everything
 * lives on this device, so losing IndexedDB means losing the jar. Requested on
 * the first real write rather than on load, because some browsers prompt.
 */
let persistenceRequested = false;
function requestPersistence(): void {
  if (persistenceRequested) return;
  persistenceRequested = true;
  try {
    void navigator.storage?.persist?.().catch(() => {});
  } catch {
    // Not supported — nothing to do.
  }
}

// --- Kids ---

export async function saveKid(kid: Kid): Promise<void> {
  requestPersistence();
  await db.kids.put(kid);
}

/** Removes a kid along with their history and the tasks assigned only to them. */
export async function deleteKid(id: string): Promise<void> {
  await db.transaction('rw', db.kids, db.tasks, db.taskCompletions, db.redemptions, async () => {
    await db.taskCompletions.where('kidId').equals(id).delete();
    await db.redemptions.where('kidId').equals(id).delete();
    await db.tasks.where('assignedKidId').equals(id).delete();
    await db.kids.delete(id);
  });
}

// --- Tasks & rewards ---
// Deleting either one keeps past activity: completions and redemptions carry
// their own snapshot of the title and icon.

export async function saveTask(task: Task): Promise<void> {
  requestPersistence();
  await db.tasks.put(task);
}

export async function deleteTask(id: string): Promise<void> {
  await db.tasks.delete(id);
}

export async function saveReward(reward: Reward): Promise<void> {
  requestPersistence();
  await db.rewards.put(reward);
}

export async function deleteReward(id: string): Promise<void> {
  await db.rewards.delete(id);
}

export function activeTasksQuery(): Promise<Task[]> {
  return db.tasks
    .where('householdId')
    .equals(HOUSEHOLD_ID)
    .filter((t) => t.isActive)
    .sortBy('createdAt');
}

export function activeRewardsQuery(): Promise<Reward[]> {
  return db.rewards
    .where('householdId')
    .equals(HOUSEHOLD_ID)
    .filter((r) => r.isActive)
    .sortBy('pointsCost');
}

// --- Earning ---

/** Records a completed task and returns the completion id (for undo). */
export async function awardTask(task: Task, kidId: string): Promise<string> {
  requestPersistence();
  const id = newId('completion');
  await db.taskCompletions.add({
    id,
    taskId: task.id,
    kidId,
    pointsAwarded: task.points,
    completedAt: Date.now(),
    title: task.title,
    icon: task.icon,
  });
  return id;
}

/**
 * Adds (positive) or takes away (negative) stars that aren't tied to a task,
 * and returns the entry id (for undo). Taking stars away is checked against
 * the balance inside the transaction, so a jar can't be pushed below zero.
 */
export async function adjustStars(kidId: string, delta: number): Promise<string> {
  requestPersistence();
  return db.transaction('rw', db.taskCompletions, db.redemptions, async () => {
    if (delta < 0 && (await getKidBalance(kidId)) < -delta) throw new InsufficientStarsError();

    const id = newId(delta < 0 ? 'removal' : 'bonus');
    await db.taskCompletions.add({
      id,
      taskId: MANUAL_TASK_ID,
      kidId,
      pointsAwarded: delta,
      completedAt: Date.now(),
    });
    return id;
  });
}

export async function removeCompletions(ids: string[]): Promise<void> {
  await db.taskCompletions.bulkDelete(ids);
}

// --- Spending ---

export class InsufficientStarsError extends Error {
  constructor() {
    super('Not enough stars');
    this.name = 'InsufficientStarsError';
  }
}

/**
 * Redeems a reward and returns the redemption id (for undo). The balance is
 * re-checked inside the write transaction, so a double tap or a second tab
 * can't spend the same stars twice.
 */
export async function redeemReward(reward: Reward, kidId: string): Promise<string> {
  return db.transaction('rw', db.taskCompletions, db.redemptions, async () => {
    const balance = await getKidBalance(kidId);
    if (balance < reward.pointsCost) throw new InsufficientStarsError();

    const id = newId('redemption');
    await db.redemptions.add({
      id,
      rewardId: reward.id,
      kidId,
      pointsSpent: reward.pointsCost,
      redeemedAt: Date.now(),
      title: reward.title,
      icon: reward.icon,
    });
    return id;
  });
}

export async function removeRedemption(id: string): Promise<void> {
  await db.redemptions.delete(id);
}

// --- Balances (always derived from history, never stored) ---

async function getKidBalance(kidId: string): Promise<number> {
  let balance = 0;
  await db.taskCompletions.where('kidId').equals(kidId).each((c) => {
    balance += c.pointsAwarded;
  });
  await db.redemptions.where('kidId').equals(kidId).each((r) => {
    balance -= r.pointsSpent;
  });
  return balance;
}

/** Every kid's balance in one pass, keyed by kid id. Kids with no history are absent. */
export async function getBalances(): Promise<Record<string, number>> {
  const balances: Record<string, number> = {};
  await db.transaction('r', db.taskCompletions, db.redemptions, async () => {
    await db.taskCompletions.each((c) => {
      balances[c.kidId] = (balances[c.kidId] ?? 0) + c.pointsAwarded;
    });
    await db.redemptions.each((r) => {
      balances[r.kidId] = (balances[r.kidId] ?? 0) - r.pointsSpent;
    });
  });
  return balances;
}

// --- Activity feed ---

export interface ActivityItem {
  id: string;
  type: 'task' | 'bonus' | 'redemption';
  kidId: string;
  icon: string;
  title: string;
  /** Signed: positive for stars earned, negative for stars spent. */
  points: number;
  timestamp: number;
}

export interface ActivityPage {
  items: ActivityItem[];
  hasMore: boolean;
}

/**
 * The newest `limit` activity entries, optionally for one kid. Reads only the
 * newest rows from each table (via the timestamp indexes) instead of loading
 * the whole history.
 */
export async function getActivity(limit: number, kidId?: string): Promise<ActivityPage> {
  const newest = <T extends { kidId: string }>(collection: Collection<T, string>) =>
    (kidId ? collection.filter((row) => row.kidId === kidId) : collection)
      .limit(limit + 1)
      .toArray();

  return db.transaction('r', db.taskCompletions, db.redemptions, db.tasks, db.rewards, async () => {
    const [completions, redemptions] = await Promise.all([
      newest(db.taskCompletions.orderBy('completedAt').reverse()),
      newest(db.redemptions.orderBy('redeemedAt').reverse()),
    ]);

    // Rows written before snapshots existed fall back to the live task/reward.
    const legacyTaskIds = [
      ...new Set(
        completions
          .filter((c) => c.title === undefined && c.taskId !== MANUAL_TASK_ID)
          .map((c) => c.taskId),
      ),
    ];
    const legacyRewardIds = [
      ...new Set(redemptions.filter((r) => r.title === undefined).map((r) => r.rewardId)),
    ];
    const [legacyTasks, legacyRewards] = await Promise.all([
      db.tasks.bulkGet(legacyTaskIds),
      db.rewards.bulkGet(legacyRewardIds),
    ]);
    const taskById = new Map(legacyTasks.flatMap((t) => (t ? [[t.id, t] as const] : [])));
    const rewardById = new Map(legacyRewards.flatMap((r) => (r ? [[r.id, r] as const] : [])));

    const items: ActivityItem[] = [];

    for (const c of completions) {
      const isBonus = c.taskId === MANUAL_TASK_ID;
      const task = taskById.get(c.taskId);
      items.push({
        id: c.id,
        type: isBonus ? 'bonus' : 'task',
        kidId: c.kidId,
        icon: c.icon ?? task?.icon ?? STAR,
        title:
          c.title ??
          task?.title ??
          (!isBonus ? 'Deleted task' : c.pointsAwarded < 0 ? 'Stars removed' : 'Bonus stars'),
        points: c.pointsAwarded,
        timestamp: c.completedAt,
      });
    }

    for (const r of redemptions) {
      const reward = rewardById.get(r.rewardId);
      items.push({
        id: r.id,
        type: 'redemption',
        kidId: r.kidId,
        icon: r.icon ?? reward?.icon ?? '\u{1F381}',
        title: r.title ?? reward?.title ?? 'Deleted reward',
        points: -r.pointsSpent,
        timestamp: r.redeemedAt,
      });
    }

    items.sort((a, b) => b.timestamp - a.timestamp);
    return { items: items.slice(0, limit), hasMore: items.length > limit };
  });
}

export async function removeActivity(item: ActivityItem): Promise<void> {
  if (item.type === 'redemption') await removeRedemption(item.id);
  else await removeCompletions([item.id]);
}

// --- Backup ---

interface BackupData {
  households: Household[];
  kids: Kid[];
  tasks: Task[];
  completions: TaskCompletion[];
  rewards: Reward[];
  redemptions: Redemption[];
}

export async function exportAllData(): Promise<string> {
  const [households, kids, tasks, completions, rewards, redemptions] = await db.transaction(
    'r',
    db.tables,
    () =>
      Promise.all([
        db.households.toArray(),
        db.kids.toArray(),
        db.tasks.toArray(),
        db.taskCompletions.toArray(),
        db.rewards.toArray(),
        db.redemptions.toArray(),
      ]),
  );
  const backup: BackupData & { app: string; version: number; exportedAt: string } = {
    app: 'reward-jar',
    version: 1,
    exportedAt: new Date().toISOString(),
    households,
    kids,
    tasks,
    completions,
    rewards,
    redemptions,
  };
  return JSON.stringify(backup, null, 2);
}

/** Thrown with a message that is safe to show to the user. */
export class BackupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BackupError';
  }
}

type Row = Record<string, unknown>;
const isString = (v: unknown): v is string => typeof v === 'string' && v.length > 0;
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function rows(source: Row, key: keyof BackupData, isValid: (row: Row) => boolean): Row[] {
  const value = source[key] ?? [];
  if (
    !Array.isArray(value) ||
    !value.every((row) => typeof row === 'object' && row !== null && isString(row.id) && isValid(row))
  ) {
    throw new BackupError(`This backup looks damaged (${key}).`);
  }
  return value;
}

/** Parses and validates a backup file. Nothing is written until this succeeds. */
export function parseBackup(json: string): BackupData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new BackupError("That file isn't a Reward Jar backup.");
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new BackupError("That file isn't a Reward Jar backup.");
  }
  const source = parsed as Row;

  const data = {
    households: rows(source, 'households', () => true),
    kids: rows(source, 'kids', (k) => isString(k.name)),
    tasks: rows(source, 'tasks', (t) => isString(t.title) && isCount(t.points)),
    completions: rows(source, 'completions', (c) => isString(c.kidId) && isCount(c.pointsAwarded)),
    rewards: rows(source, 'rewards', (r) => isString(r.title) && isCount(r.pointsCost)),
    redemptions: rows(source, 'redemptions', (r) => isString(r.kidId) && isCount(r.pointsSpent)),
  } as unknown as BackupData;

  if (data.kids.length === 0) throw new BackupError('This backup has no kids in it.');
  if (data.households.length === 0) data.households = [{ id: HOUSEHOLD_ID, name: 'Home' }];
  return data;
}

/** Replaces everything with the backup's contents, atomically. */
export async function importAllData(data: BackupData): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
    await db.households.bulkPut(data.households);
    await db.kids.bulkPut(data.kids);
    await db.tasks.bulkPut(data.tasks);
    await db.taskCompletions.bulkPut(data.completions);
    await db.rewards.bulkPut(data.rewards);
    await db.redemptions.bulkPut(data.redemptions);
  });
}
