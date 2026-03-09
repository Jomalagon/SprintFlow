import { useMemo, useCallback, useState } from 'react';
import {
  DndContext, DragEndEvent, DragOverlay, DragStartEvent,
  closestCorners, PointerSensor, useSensor, useSensors
} from '@dnd-kit/core';
import { BoardColumn } from '../components/Board/BoardColumn';
import { TaskCard } from '../components/Board/TaskCard';
import { CreateTaskModal } from '../components/Board/CreateTaskModal';
import { TaskDetail } from '../components/Board/TaskDetail';
import { SprintHeader } from '../components/Sprint/SprintHeader';
import { useAppStore } from '../store/useAppStore';
import { useTasks } from '../hooks/useTasks';
import { useSprints } from '../hooks/useSprints';
import { useUsers } from '../hooks/useUsers';
import { Task, TaskStatus } from '../types';

const COLUMNS: TaskStatus[] = ['Backlog', 'Sprint', 'Dev', 'QA', 'UAT', 'Done'];

export const SprintBoard = () => {
  const { activeSprint } = useAppStore();
  const { taskList, moveTask, isLoading } = useTasks(activeSprint?._id);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  useSprints();
  useUsers();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      Backlog: [], Sprint: [], Dev: [], QA: [], UAT: [], Done: []
    };
    taskList.forEach(task => {
      if (grouped[task.status]) grouped[task.status].push(task);
    });
    return grouped;
  }, [taskList]);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const task = taskList.find(t => t._id === event.active.id);
    setActiveTask(task || null);
  }, [taskList]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as string;
    const task = taskList.find(t => t._id === taskId);
    if (!task) return;

    // Determine target column: over could be a column id or another task id
    let newStatus: TaskStatus;
    const overIdStr = over.id as string;
    if (COLUMNS.includes(overIdStr as TaskStatus)) {
      newStatus = overIdStr as TaskStatus;
    } else {
      const overTask = taskList.find(t => t._id === overIdStr);
      if (!overTask) return;
      newStatus = overTask.status;
    }

    if (task.status === newStatus) return;

    moveTask.mutate({
      id: taskId,
      status: newStatus,
      sprintId: newStatus === 'Backlog' ? null : activeSprint?._id
    });
  }, [taskList, moveTask, activeSprint]);

  return (
    <div className="flex flex-col h-full">
      <SprintHeader sprint={activeSprint} />

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center text-slate-400">
          Cargando tablero...
        </div>
      ) : (
        <div className="flex-1 overflow-x-auto p-4">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div className="flex gap-3 h-full pb-4" style={{ minWidth: 'max-content' }}>
              {COLUMNS.map(status => (
                <BoardColumn
                  key={status}
                  status={status}
                  tasks={tasksByStatus[status]}
                />
              ))}
            </div>
            <DragOverlay dropAnimation={{ duration: 150, easing: 'ease' }}>
              {activeTask ? <TaskCard task={activeTask} overlay /> : null}
            </DragOverlay>
          </DndContext>
        </div>
      )}

      <CreateTaskModal />
      <TaskDetail />
    </div>
  );
};
