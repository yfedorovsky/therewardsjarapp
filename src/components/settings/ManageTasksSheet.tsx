import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import ManageListSheet from './ManageListSheet';
import TaskFormSheet from '@/components/tasks/TaskFormSheet';
import { db, saveTask } from '@/lib/db';
import { HOUSEHOLD_ID, STAR } from '@/lib/constants';
import type { Kid, Task } from '@/lib/types';

interface ManageTasksSheetProps {
  open: boolean;
  onClose: () => void;
  kids: Kid[];
}

export default function ManageTasksSheet({ open, onClose, kids }: ManageTasksSheetProps) {
  const tasks = useLiveQuery(
    () => db.tasks.where('householdId').equals(HOUSEHOLD_ID).sortBy('createdAt'),
    [],
  );
  const [editing, setEditing] = useState<Task | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const find = (id: string) => tasks?.find((t) => t.id === id);
  const openForm = (task: Task | null) => {
    setEditing(task);
    setFormOpen(true);
  };

  return (
    <ManageListSheet
      open={open}
      onClose={onClose}
      title="Tasks"
      emptyText="No tasks yet."
      addLabel="Add a task"
      rows={tasks?.map((task) => {
        const owner = kids.find((k) => k.id === task.assignedKidId);
        return {
          id: task.id,
          icon: task.icon,
          title: task.title,
          detail: `+${task.points} ${STAR} · ${owner ? `${owner.name} only` : 'Everyone'}`,
          isActive: task.isActive,
        };
      })}
      onAdd={() => openForm(null)}
      onEdit={(id) => openForm(find(id) ?? null)}
      onToggle={(id, isActive) => {
        const task = find(id);
        if (task) void saveTask({ ...task, isActive });
      }}
    >
      <TaskFormSheet open={formOpen} onClose={() => setFormOpen(false)} kids={kids} task={editing} />
    </ManageListSheet>
  );
}
