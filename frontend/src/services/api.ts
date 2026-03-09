import axios from 'axios';
import { Task, Sprint, User } from '../types';

const api = axios.create({ baseURL: '/api' });

export const sprints = {
  getAll: () => api.get<Sprint[]>('/sprints').then(r => r.data),
  getById: (id: string) => api.get<Sprint>(`/sprints/${id}`).then(r => r.data),
  create: (data: Partial<Sprint>) => api.post<Sprint>('/sprints', data).then(r => r.data),
  update: (id: string, data: Partial<Sprint>) => api.put<Sprint>(`/sprints/${id}`, data).then(r => r.data),
  close: (id: string) => api.put(`/sprints/${id}/close`).then(r => r.data)
};

export const tasks = {
  getAll: (params?: Record<string, string>) => api.get<Task[]>('/tasks', { params }).then(r => r.data),
  getById: (id: string) => api.get<Task>(`/tasks/${id}`).then(r => r.data),
  create: (data: Partial<Task>) => api.post<Task>('/tasks', data).then(r => r.data),
  update: (id: string, data: Partial<Task>) => api.put<Task>(`/tasks/${id}`, data).then(r => r.data),
  move: (id: string, data: { status: string; sprintId?: string | null }) =>
    api.put<Task>(`/tasks/${id}/move`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/tasks/${id}`).then(r => r.data),
  link: (id: string, linkedTaskId: string) =>
    api.post<Task>(`/tasks/${id}/link`, { linkedTaskId }).then(r => r.data),
  getBacklog: () => api.get<Task[]>('/tasks/backlog').then(r => r.data),
  addToSprint: (taskId: string, sprintId: string) =>
    api.post<Task>(`/tasks/${taskId}/add-to-sprint`, { sprintId }).then(r => r.data)
};

export const users = {
  getAll: () => api.get<User[]>('/users').then(r => r.data),
  create: (data: Partial<User>) => api.post<User>('/users', data).then(r => r.data)
};

export const history = {
  getAll: () => api.get<Task[]>('/history').then(r => r.data),
  getBySprint: (sprintId: string) => api.get<Task[]>(`/history/sprint/${sprintId}`).then(r => r.data)
};
