import { useState } from 'react';
import { Modal } from '../Common/Modal';
import { useAppStore } from '../../store/useAppStore';
import { useTasks } from '../../hooks/useTasks';
import { useUsers } from '../../hooks/useUsers';
import { TaskType, TaskPriority } from '../../types';
import { Plus, X } from 'lucide-react';

const GHERKIN_TEMPLATE = `Given [contexto inicial]
When [acción del usuario]
Then [resultado esperado]`;

export const CreateTaskModal = () => {
  const { isCreateModalOpen, closeCreateModal, activeSprint } = useAppStore();
  const { createTask } = useTasks();
  const { userList } = useUsers();

  const [form, setForm] = useState({
    title: '',
    description: GHERKIN_TEMPLATE,
    type: 'Feature' as TaskType,
    priority: 'Media' as TaskPriority,
    assignee: '',
    labels: [] as string[],
    criteria: [] as string[],
    labelInput: '',
    criteriaInput: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    await createTask.mutateAsync({
      title: form.title,
      description: form.description,
      type: form.type,
      priority: form.priority,
      assignee: form.assignee || undefined,
      sprint: activeSprint?._id || null,
      status: activeSprint ? 'Sprint' : 'Backlog',
      labels: form.labels,
      criteria: form.criteria
    } as any);

    setForm({
      title: '', description: GHERKIN_TEMPLATE, type: 'Feature',
      priority: 'Media', assignee: '', labels: [], criteria: [],
      labelInput: '', criteriaInput: ''
    });
    closeCreateModal();
  };

  const addLabel = () => {
    if (form.labelInput.trim() && !form.labels.includes(form.labelInput.trim())) {
      setForm(f => ({ ...f, labels: [...f.labels, f.labelInput.trim()], labelInput: '' }));
    }
  };

  const addCriteria = () => {
    if (form.criteriaInput.trim()) {
      setForm(f => ({ ...f, criteria: [...f.criteria, f.criteriaInput.trim()], criteriaInput: '' }));
    }
  };

  return (
    <Modal isOpen={isCreateModalOpen} onClose={closeCreateModal} title="Nueva Tarjeta" size="xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wide">Título *</label>
          <input
            type="text"
            value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 transition-colors"
            placeholder="Título de la tarjeta"
            required
            autoFocus
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wide">Tipo</label>
            <select
              value={form.type}
              onChange={e => setForm(f => ({ ...f, type: e.target.value as TaskType }))}
              className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
            >
              {(['Feature', 'Bug', 'Task', 'Enhancement'] as TaskType[]).map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wide">Prioridad</label>
            <select
              value={form.priority}
              onChange={e => setForm(f => ({ ...f, priority: e.target.value as TaskPriority }))}
              className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
            >
              {(['Crítica', 'Alta', 'Media', 'Baja'] as TaskPriority[]).map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wide">Asignado</label>
            <select
              value={form.assignee}
              onChange={e => setForm(f => ({ ...f, assignee: e.target.value }))}
              className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="">Sin asignar</option>
              {userList.map(u => (
                <option key={u._id} value={u._id}>{u.name} ({u.role})</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wide">
            Descripción Gherkin
          </label>
          <textarea
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 font-mono resize-none"
            rows={5}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wide">
            Criterios de Aceptación
          </label>
          <div className="space-y-1.5 mb-2">
            {form.criteria.map((c, i) => (
              <div key={i} className="flex items-center gap-2 bg-slate-700/50 rounded px-3 py-1.5 group">
                <span className="text-emerald-400 text-xs">✓</span>
                <span className="flex-1 text-sm text-slate-300">{c}</span>
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, criteria: f.criteria.filter((_, j) => j !== i) }))}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3.5 h-3.5 text-slate-500 hover:text-red-400" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={form.criteriaInput}
              onChange={e => setForm(f => ({ ...f, criteriaInput: e.target.value }))}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCriteria(); } }}
              className="flex-1 bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
              placeholder="Agregar criterio de aceptación..."
            />
            <button type="button" onClick={addCriteria} className="px-3 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg text-slate-200 transition-colors">
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wide">Etiquetas</label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {form.labels.map(label => (
              <span key={label} className="flex items-center gap-1 text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded-full">
                {label}
                <button type="button" onClick={() => setForm(f => ({ ...f, labels: f.labels.filter(l => l !== label) }))}>
                  <X className="w-3 h-3 hover:text-red-400" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={form.labelInput}
              onChange={e => setForm(f => ({ ...f, labelInput: e.target.value }))}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addLabel(); } }}
              className="flex-1 bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
              placeholder="Nueva etiqueta..."
            />
            <button type="button" onClick={addLabel} className="px-3 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg text-slate-200 transition-colors">
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {activeSprint && (
          <div className="text-xs text-slate-400 bg-slate-700/30 px-3 py-2 rounded-lg">
            Se creará en: <span className="text-blue-400 font-medium">{activeSprint.name}</span>
          </div>
        )}

        <div className="flex gap-3 justify-end pt-2 border-t border-slate-700">
          <button
            type="button"
            onClick={closeCreateModal}
            className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={createTask.isPending}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            {createTask.isPending ? 'Creando...' : 'Crear Tarjeta'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
