import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Sprint } from '../../types';
import { useSprints } from '../../hooks/useSprints';
import { Calendar, CheckCircle, Plus, ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../../store/useAppStore';

interface SprintHeaderProps {
  sprint: Sprint | null;
}

export const SprintHeader = ({ sprint }: SprintHeaderProps) => {
  const { closeSprint, createSprint, sprintList } = useSprints();
  const { setActiveSprint, openCreateModal } = useAppStore();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNewSprint, setShowNewSprint] = useState(false);
  const [newSprintForm, setNewSprintForm] = useState({ name: '', startDate: '', endDate: '' });
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleCloseSprint = async () => {
    if (!sprint) return;
    const ok = confirm(`¿Cerrar "${sprint.name}"? Las tarjetas no completadas volverán al Backlog y se creará el siguiente sprint automáticamente.`);
    if (!ok) return;
    await closeSprint.mutateAsync(sprint._id);
  };

  const handleCreateSprint = async (e: React.FormEvent) => {
    e.preventDefault();
    await createSprint.mutateAsync({
      name: newSprintForm.name,
      startDate: new Date(newSprintForm.startDate),
      endDate: new Date(newSprintForm.endDate)
    } as any);
    setShowNewSprint(false);
    setNewSprintForm({ name: '', startDate: '', endDate: '' });
  };

  const getDaysLeft = () => {
    if (!sprint) return null;
    const end = new Date(sprint.endDate);
    const now = new Date();
    const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const daysLeft = getDaysLeft();

  return (
    <div className="border-b border-slate-700 bg-slate-800/30 px-6 py-4 flex-shrink-0">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-2 hover:bg-slate-700/50 rounded-lg px-2 py-1 transition-colors"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-bold text-white">
                    {sprint ? sprint.name : 'Sin sprint activo'}
                  </h1>
                  {sprint && sprint.status === 'Activo' && (
                    <span className="text-xs bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                      Activo
                    </span>
                  )}
                </div>
                {sprint && (
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {format(new Date(sprint.startDate), 'dd MMM', { locale: es })} – {format(new Date(sprint.endDate), 'dd MMM yyyy', { locale: es })}
                    </span>
                    {daysLeft !== null && (
                      <span className={daysLeft <= 3 ? 'text-red-400' : 'text-slate-400'}>
                        {daysLeft > 0 ? `${daysLeft}d restantes` : daysLeft === 0 ? 'Termina hoy' : 'Vencido'}
                      </span>
                    )}
                  </div>
                )}
              </div>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
            </button>

            {showDropdown && (
              <div className="absolute top-full left-0 mt-1 z-20 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-2 min-w-[240px]">
                <p className="text-xs text-slate-500 px-3 py-1 uppercase tracking-wide">Sprints</p>
                {sprintList.map(s => (
                  <button
                    key={s._id}
                    onClick={() => { setActiveSprint(s); setShowDropdown(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between ${
                      sprint?._id === s._id ? 'bg-blue-600/20 text-blue-300' : 'text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <span>{s.name}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded ${s.status === 'Activo' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-500'}`}>
                      {s.status}
                    </span>
                  </button>
                ))}
                <div className="border-t border-slate-700 mt-1 pt-1">
                  <button
                    onClick={() => { setShowNewSprint(true); setShowDropdown(false); }}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm text-blue-400 hover:bg-slate-700 flex items-center gap-2 transition-colors"
                  >
                    <Plus className="w-4 h-4" /> Nuevo sprint
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nueva tarjeta
          </button>
          {sprint && sprint.status === 'Activo' && (
            <button
              onClick={handleCloseSprint}
              disabled={closeSprint.isPending}
              className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              <CheckCircle className="w-4 h-4" />
              {closeSprint.isPending ? 'Cerrando...' : 'Cerrar Sprint'}
            </button>
          )}
        </div>
      </div>

      {showNewSprint && (
        <form onSubmit={handleCreateSprint} className="mt-4 p-4 bg-slate-700/40 rounded-xl border border-slate-600/50">
          <h3 className="text-sm font-semibold text-white mb-3">Crear nuevo sprint</h3>
          <div className="grid grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Nombre (ej: Sprint 2)"
              value={newSprintForm.name}
              onChange={e => setNewSprintForm(f => ({ ...f, name: e.target.value }))}
              className="bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
              required
            />
            <input
              type="date"
              value={newSprintForm.startDate}
              onChange={e => setNewSprintForm(f => ({ ...f, startDate: e.target.value }))}
              className="bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
              required
            />
            <input
              type="date"
              value={newSprintForm.endDate}
              onChange={e => setNewSprintForm(f => ({ ...f, endDate: e.target.value }))}
              className="bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
              required
            />
          </div>
          <div className="flex gap-2 mt-3">
            <button type="submit" disabled={createSprint.isPending} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm rounded-lg disabled:opacity-50 transition-colors">
              {createSprint.isPending ? 'Creando...' : 'Crear sprint'}
            </button>
            <button type="button" onClick={() => setShowNewSprint(false)} className="px-4 py-2 text-slate-400 hover:text-white text-sm transition-colors">
              Cancelar
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
