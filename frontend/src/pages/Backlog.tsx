import { useBacklog } from '../hooks/useTasks';
import { useSprints } from '../hooks/useSprints';
import { useAppStore } from '../store/useAppStore';
import { TypeBadge, PriorityBadge } from '../components/Common/Badge';
import { Avatar } from '../components/Common/Avatar';
import { CreateTaskModal } from '../components/Board/CreateTaskModal';
import { TaskDetail } from '../components/Board/TaskDetail';
import { Plus, ArrowRight, Inbox } from 'lucide-react';
import { Task } from '../types';

export const Backlog = () => {
  const { backlogTasks, isLoading, addToSprint } = useBacklog();
  const { sprintList } = useSprints();
  const { openCreateModal, openTaskDetail } = useAppStore();
  const activeSprints = sprintList.filter(s => s.status === 'Activo');

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-slate-700 bg-slate-800/30 px-6 py-4 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">Backlog</h1>
            <p className="text-sm text-slate-400 mt-0.5">
              {isLoading ? '...' : `${backlogTasks.length} tarjeta${backlogTasks.length !== 1 ? 's' : ''} sin sprint`}
            </p>
          </div>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nueva tarjeta
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {isLoading ? (
          <div className="text-center text-slate-400 py-16">Cargando backlog...</div>
        ) : backlogTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-500">
            <Inbox className="w-12 h-12 mb-3 opacity-30" />
            <p className="text-lg">El backlog está vacío</p>
            <p className="text-sm mt-1 text-slate-600">Crea tarjetas para comenzar a planificar</p>
            <button
              onClick={openCreateModal}
              className="mt-4 px-4 py-2 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 text-sm rounded-lg transition-colors border border-blue-600/30"
            >
              Crear primera tarjeta
            </button>
          </div>
        ) : (
          <div className="space-y-2 max-w-4xl">
            {backlogTasks.map((task: Task) => (
              <div
                key={task._id}
                className="flex items-center gap-4 bg-slate-800 hover:bg-slate-700/60 border border-slate-700 hover:border-slate-600 rounded-xl px-4 py-3 cursor-pointer transition-all group"
                onClick={() => openTaskDetail(task)}
              >
                <TypeBadge type={task.type} />
                <span className="flex-1 text-sm font-medium text-slate-200 group-hover:text-white">
                  {task.title}
                </span>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {task.labels.slice(0, 2).map(l => (
                    <span key={l} className="text-xs bg-slate-700 text-slate-400 px-2 py-0.5 rounded-full">
                      {l}
                    </span>
                  ))}
                  <PriorityBadge priority={task.priority} />
                  {task.assignee && <Avatar user={task.assignee} />}
                </div>
                {activeSprints.length > 0 && (
                  <div
                    className="flex gap-1 flex-shrink-0"
                    onClick={e => e.stopPropagation()}
                  >
                    {activeSprints.map(sprint => (
                      <button
                        key={sprint._id}
                        onClick={() => addToSprint.mutate({ taskId: task._id, sprintId: sprint._id })}
                        disabled={addToSprint.isPending}
                        className="flex items-center gap-1 px-2.5 py-1 bg-blue-600/15 hover:bg-blue-600 text-blue-400 hover:text-white text-xs rounded-lg transition-colors border border-blue-600/30 hover:border-transparent disabled:opacity-50"
                        title={`Agregar a ${sprint.name}`}
                      >
                        <ArrowRight className="w-3 h-3" />
                        {sprint.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <CreateTaskModal />
      <TaskDetail />
    </div>
  );
};
