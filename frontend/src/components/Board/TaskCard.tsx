import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task } from '../../types';
import { TypeBadge, PriorityBadge } from '../Common/Badge';
import { Avatar } from '../Common/Avatar';
import { Link2, CheckSquare } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

interface TaskCardProps {
  task: Task;
  overlay?: boolean;
}

export const TaskCard = ({ task, overlay = false }: TaskCardProps) => {
  const { openTaskDetail } = useAppStore();
  const {
    attributes, listeners, setNodeRef,
    transform, transition, isDragging
  } = useSortable({ id: task._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => openTaskDetail(task)}
      className={`bg-slate-800 hover:bg-slate-700/80 border rounded-lg p-3 cursor-pointer transition-all group select-none ${
        overlay
          ? 'border-blue-500 shadow-xl shadow-black/50 rotate-2'
          : 'border-slate-600/50 hover:border-slate-500'
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <TypeBadge type={task.type} />
        <PriorityBadge priority={task.priority} />
      </div>

      <h4 className="text-sm font-medium text-slate-100 mb-2 line-clamp-2 group-hover:text-white">
        {task.title}
      </h4>

      {task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {task.labels.slice(0, 3).map(label => (
            <span key={label} className="text-xs bg-slate-700/80 text-slate-400 px-1.5 py-0.5 rounded">
              {label}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-700/50">
        <div className="flex items-center gap-2">
          {task.assignee && <Avatar user={task.assignee} />}
          {task.linkedTasks.length > 0 && (
            <span className="flex items-center gap-1 text-xs text-slate-500">
              <Link2 className="w-3 h-3" />
              {task.linkedTasks.length}
            </span>
          )}
        </div>
        {task.criteria.length > 0 && (
          <span className="flex items-center gap-1 text-xs text-slate-500">
            <CheckSquare className="w-3 h-3" />
            {task.criteria.length}
          </span>
        )}
      </div>
    </div>
  );
};
