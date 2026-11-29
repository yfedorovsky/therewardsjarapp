export interface Household {
  id: string;
  name: string;
}

export interface Kid {
  id: string;
  householdId: string;
  name: string;
  avatar: string;
  color: string;
  order: number;
}

export interface Task {
  id: string;
  householdId: string;
  title: string;
  points: number;
  icon: string;
  /** Derived from `assignedKidId` on save; kept for backups made by older versions. */
  category: 'household' | 'personal';
  /** Set when the task belongs to one kid; otherwise anyone can do it. */
  assignedKidId?: string;
  isActive: boolean;
  createdAt: number;
}

export interface TaskCompletion {
  id: string;
  /** A task id, or `MANUAL_TASK_ID` for stars added or removed straight from the Home screen. */
  taskId: string;
  kidId: string;
  /** Negative when stars were taken away by hand. */
  pointsAwarded: number;
  completedAt: number;
  /** Snapshot of the task at award time, so history survives edits and deletes. */
  title?: string;
  icon?: string;
  /** Legacy free-text field written by older versions. */
  note?: string;
}

export interface Reward {
  id: string;
  householdId: string;
  title: string;
  pointsCost: number;
  icon: string;
  category: string;
  isActive: boolean;
  createdAt: number;
}

export interface Redemption {
  id: string;
  rewardId: string;
  kidId: string;
  pointsSpent: number;
  redeemedAt: number;
  /** Snapshot of the reward at redemption time. */
  title?: string;
  icon?: string;
}
