import { Modal } from '../Common/Modal';
import { useAppStore } from '../../store/useAppStore';
import { useTasks } from '../../hooks/useTasks';
import { TypeBadge, PriorityBadge } from '../Common/Badge';
import { Avatar } from '../Common/Avatar';
import { TaskStatus } from '../../types';
import { Calendar, Link2, CheckSquare, Tag } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const statuses: TaskStatus[] = ['Backlog', 'Sprint', 'Dev', 'QA', 'UAT', 'Done'];

const statusColors: Record<TaskStatus, string> = {
  Backlog: 'bg-slate-600 text-slate-200',
  Sprint: 'bg-blue-600 text-white',
  Dev: 'bg-purple-600 text-white',
  QA: 'bg-amber-600 text-white',
  UAT: 'bg-orange-600 text-white',
  Done: 'bg-emerald-600 text-white'
};

export const TaskDetail = () => {
  const { isTaskDetailOpen, closeTaskDetail, selectedTask } = useAppStore();
  const { updateTask, deleteTask } = useTasks();

  if (!selectedTask) return null;

  const handleStatusChange = (status: TaskStatus) => {
    updateTask.mutate({ id: selectedTask._id, data: { status } });
  };

  const handleDelete = async () => {
    if (confirm('¿Eliminar esta tarjeta? Esta acción no se puede deshacer.')) {
      await deleteTask.mutateAsync(selectedTask._id);
      closeTaskDetail();
    }
  };

  return (
    <Modal isOpen={isTaskDetailOpen} onClose={closeTaskDetail} title="Detalle de Tarjeta" size="xl">
      <div className="space-y-5">
        {/* Header */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <TypeBadge type={selectedTask.type} />
            <PriorityBadge priority={selectedTask.priority} />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">{selectedTask.title}</h3>
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              Creada {format(new Date(selectedTask.createdAt), "dd 'de' MMM, yyyy", { locale: es })}
            </span>
            {selectedTask.assignee && (
              <span className="flex items-center gap-1.5">
                <Avatar user={selectedTask.assignee} />
                {selectedTask.assignee.name}
              </span>
            )}
          </div>
        </div>

        {/* Status */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">Estado</label>
          <div className="flex flex-wrap gap-2">
            {statuses.map(s => (
              <button
                key={s}
                onClick={() => handleStatusChange(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  selectedTask.status === s
                    ? statusColors[s] + ' ring-2 ring-offset-1 ring-offset-slate-800 ring-current'
                    : 'bg-slate-700 text-slate-400 hover:bg-slate-600 hover:text-slate-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Gherkin */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">
            Descripción (Gherkin)
          </label>
          <pre className="bg-slate-700/40 border border-slate-600/50 rounded-xl p-4 text-sm text-slate-300 font-mono whitespace-pre-wrap leading-relaxed">
            {selectedTask.description || 'Sin descripción'}
          </pre>
        </div>

        {/* Criteria */}
        {selectedTask.criteria.length > 0 && (
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide flex items-center gap-1.5">
              <CheckSquare className="w-3 h-3" />
              Criterios de Aceptación ({selectedTask.criteria.length})
            </label>
            <ul className="space-y-2">
              {selectedTask.criteria.map((c, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-300 bg-slate-700/30 rounded-lg px-3 py-2">
                  <span className="text-emerald-400 mt-0.5 flex-shrink-0">✓</span>
                  {c}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Linked Tasks */}
        {selectedTask.linkedTasks.length > 0 && (
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide flex items-center gap-1.5">
              <Link2 className="w-3 h-3" />
              Tarjetas Vinculadas
            </label>
            <div className="space-y-1.5">
              {selectedTask.linkedTasks.map(lt => (
                <div key={lt._id} className="flex items-center gap-2 bg-slate-700/30 rounded-lg px-3 py-2">
                  <Link2 className="w-3.5 h-3.5 text-slate-400" />
                  <TypeBadge type={lt.type} />
                  <span className="text-sm text-slate-300">{lt.title}</span>
                  <span className="ml-auto text-xs text-slate-500">{lt.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Labels */}
        {selectedTask.labels.length > 0 && (
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide flex items-center gap-1.5">
              <Tag className="w-3 h-3" />
              Etiquetas
            </label>
            <div className="flex flex-wrap gap-2">
              {selectedTask.labels.map(l => (
                <span key={l} className="text-xs bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full border border-slate-600">
                  {l}
                </span>
              ))}
            </div>
          </div>
        )}

        {selectedTask.completedAt && (
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <span className="text-emerald-400">✓</span>
            Completada el {format(new Date(selectedTask.completedAt), "dd 'de' MMM, yyyy 'a las' HH:mm", { locale: es })}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between pt-3 border-t border-slate-700">
          <button
            onClick={handleDelete}
            disabled={deleteTask.isPending}
            className="px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-lg transition-colors disabled:opacity-50"
          >
            Eliminar tarjeta
          </button>
          <button
            onClick={closeTaskDetail}
            className="px-5 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg font-medium transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </Modal>
  );
};
