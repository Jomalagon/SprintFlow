import { TaskType, TaskPriority } from '../../types';

const typeColors: Record<TaskType, string> = {
  Feature: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  Bug: 'bg-red-500/20 text-red-400 border border-red-500/30',
  Task: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
  Enhancement: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
};

const priorityDots: Record<TaskPriority, string> = {
  'Crítica': 'bg-red-500',
  'Alta': 'bg-orange-500',
  'Media': 'bg-yellow-400',
  'Baja': 'bg-slate-500'
};

export const TypeBadge = ({ type }: { type: TaskType }) => (
  <span className={`text-xs px-2 py-0.5 rounded font-medium flex-shrink-0 ${typeColors[type]}`}>
    {type}
  </span>
);

export const PriorityBadge = ({ priority }: { priority: TaskPriority }) => (
  <span className="flex items-center gap-1.5 text-xs text-slate-300 flex-shrink-0">
    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${priorityDots[priority]}`} />
    {priority}
  </span>
);
