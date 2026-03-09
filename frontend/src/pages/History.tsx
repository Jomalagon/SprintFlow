import { useQuery } from '@tanstack/react-query';
import { history as historyApi } from '../services/api';
import { TypeBadge } from '../components/Common/Badge';
import { Avatar } from '../components/Common/Avatar';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Task } from '../types';
import { CheckCircle2, TrendingUp } from 'lucide-react';

export const History = () => {
  const { data: historyTasks = [], isLoading } = useQuery({
    queryKey: ['history'],
    queryFn: historyApi.getAll
  });

  const byType = historyTasks.reduce((acc: Record<string, number>, t: Task) => {
    acc[t.type] = (acc[t.type] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-slate-700 bg-slate-800/30 px-6 py-4 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">Historial</h1>
            <p className="text-sm text-slate-400 mt-0.5">
              {historyTasks.length} tarjeta{historyTasks.length !== 1 ? 's' : ''} completada{historyTasks.length !== 1 ? 's' : ''}
            </p>
          </div>
          {historyTasks.length > 0 && (
            <div className="flex items-center gap-3">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              {Object.entries(byType).map(([type, count]) => (
                <span key={type} className="text-xs text-slate-400">
                  <span className="font-medium text-slate-200">{count as number}</span> {type}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {isLoading ? (
          <div className="text-center text-slate-400 py-16">Cargando historial...</div>
        ) : historyTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-500">
            <CheckCircle2 className="w-12 h-12 mb-3 opacity-20" />
            <p className="text-lg">Sin tarjetas completadas</p>
            <p className="text-sm mt-1 text-slate-600">Aquí aparecerán las tarjetas movidas a "Done"</p>
          </div>
        ) : (
          <div className="space-y-2 max-w-4xl">
            {historyTasks.map((task: Task) => (
              <div
                key={task._id}
                className="flex items-center gap-4 bg-slate-800/60 border border-slate-700/60 rounded-xl px-4 py-3 opacity-80 hover:opacity-100 transition-opacity"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                <TypeBadge type={task.type} />
                <span className="flex-1 text-sm text-slate-400 line-through decoration-slate-600">
                  {task.title}
                </span>
                {task.assignee && <Avatar user={task.assignee} />}
                {task.completedAt && (
                  <span className="text-xs text-slate-500 flex-shrink-0">
                    {format(new Date(task.completedAt), 'dd MMM yyyy', { locale: es })}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
