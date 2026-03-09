import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Task, TaskStatus } from '../../types';
import { TaskCard } from './TaskCard';
import { Plus } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

interface BoardColumnProps {
  status: TaskStatus;
  tasks: Task[];
}

const columnConfig: Record<TaskStatus, { label: string; color: string; dotColor: string }> = {
  Backlog: { label: 'Backlog', color: 'border-slate-500', dotColor: 'bg-slate-500' },
  Sprint: { label: 'Sprint', color: 'border-blue-500', dotColor: 'bg-blue-500' },
  Dev: { label: 'En Dev', color: 'border-purple-500', dotColor: 'bg-purple-500' },
  QA: { label: 'QA', color: 'border-amber-500', dotColor: 'bg-amber-500' },
  UAT: { label: 'UAT', color: 'border-orange-500', dotColor: 'bg-orange-500' },
  Done: { label: 'Completado', color: 'border-emerald-500', dotColor: 'bg-emerald-500' }
};

export const BoardColumn = ({ status, tasks }: BoardColumnProps) => {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const { openCreateModal } = useAppStore();
  const config = columnConfig[status];

  return (
    <div
      className={`flex flex-col w-60 flex-shrink-0 rounded-xl border-t-2 ${config.color} transition-colors ${
        isOver ? 'bg-slate-700/60 ring-1 ring-inset ring-slate-500' : 'bg-slate-800/40'
      }`}
    >
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-slate-700/50">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${config.dotColor}`} />
          <span className="text-sm font-semibold text-slate-200">{config.label}</span>
          <span className="text-xs bg-slate-700 text-slate-400 rounded-full px-1.5 py-0.5 min-w-[20px] text-center">
            {tasks.length}
          </span>
        </div>
        {(status === 'Backlog' || status === 'Sprint') && (
          <button
            onClick={openCreateModal}
            className="p-1 hover:bg-slate-700 rounded text-slate-500 hover:text-slate-300 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <SortableContext items={tasks.map(t => t._id)} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="flex-1 p-2 space-y-2 min-h-[120px]">
          {tasks.map(task => <TaskCard key={task._id} task={task} />)}
          {tasks.length === 0 && (
            <div className={`flex items-center justify-center h-16 text-slate-600 text-xs border border-dashed rounded-lg transition-colors ${
              isOver ? 'border-slate-500 text-slate-500' : 'border-slate-700'
            }`}>
              {isOver ? 'Soltar aquí' : 'Sin tarjetas'}
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
};
