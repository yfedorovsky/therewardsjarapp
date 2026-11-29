import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import FilterChips, { type TaskFilter } from '@/components/tasks/FilterChips';
import TaskCard from '@/components/tasks/TaskCard';
import CompleteTaskSheet from '@/components/tasks/CompleteTaskSheet';
import TaskFormSheet from '@/components/tasks/TaskFormSheet';
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import Button from '@/components/shared/Button';
import Fab from '@/components/shared/Fab';
import { useKids } from '@/hooks/useKids';
import { activeTasksQuery } from '@/lib/db';
import type { Task } from '@/lib/types';

export default function TasksPage() {
  const { kids, selectedKid } = useKids();
  const [filter, setFilter] = useState<TaskFilter>('all');
  // The tapped task stays set after the sheet closes so it can animate out.
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showComplete, setShowComplete] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  const tasks = useLiveQuery(activeTasksQuery, []);

  const kidById = new Map(kids.map((k) => [k.id, k]));
  // A filter pointing at a kid who has since been deleted behaves like "All".
  const filterKid = kidById.get(filter) ?? null;
  const visibleTasks = tasks?.filter((task) => {
    if (!filterKid) return true;
    const owner = task.assignedKidId && kidById.has(task.assignedKidId) ? task.assignedKidId : null;
    return owner === null || owner === filterKid.id;
  });

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader title="Tasks" />

      {kids.length > 1 && <FilterChips kids={kids} value={filterKid?.id ?? 'all'} onChange={setFilter} />}

      {visibleTasks?.length === 0 ? (
        <EmptyState
          icon={'\u{1F4CB}'}
          title={filterKid ? `No tasks for ${filterKid.name} yet` : 'No tasks yet'}
          hint="Add things like brushing teeth or tidying up, and how many stars they earn."
          action={<Button onClick={() => setShowAdd(true)}>Add a task</Button>}
        />
      ) : (
        <ul className="flex flex-col gap-2.5 px-5 pb-24">
          {visibleTasks?.map((task) => (
            <li key={task.id}>
              <TaskCard
                task={task}
                assignedKid={task.assignedKidId ? kidById.get(task.assignedKidId) : undefined}
                onTap={() => {
                  setSelectedTask(task);
                  setShowComplete(true);
                }}
              />
            </li>
          ))}
        </ul>
      )}

      <Fab label="Add task" onClick={() => setShowAdd(true)} />

      <CompleteTaskSheet
        open={showComplete}
        onClose={() => setShowComplete(false)}
        task={selectedTask}
        kids={kids}
        defaultKidId={filterKid?.id ?? selectedKid?.id ?? null}
      />

      <TaskFormSheet open={showAdd} onClose={() => setShowAdd(false)} kids={kids} />
    </div>
  );
}
