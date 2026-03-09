import { create } from 'zustand';
import { Sprint, Task, User } from '../types';

interface AppState {
  activeSprint: Sprint | null;
  sprints: Sprint[];
  users: User[];
  selectedTask: Task | null;
  isCreateModalOpen: boolean;
  isTaskDetailOpen: boolean;
  setActiveSprint: (sprint: Sprint | null) => void;
  setSprints: (sprints: Sprint[]) => void;
  setUsers: (users: User[]) => void;
  setSelectedTask: (task: Task | null) => void;
  openCreateModal: () => void;
  closeCreateModal: () => void;
  openTaskDetail: (task: Task) => void;
  closeTaskDetail: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  activeSprint: null,
  sprints: [],
  users: [],
  selectedTask: null,
  isCreateModalOpen: false,
  isTaskDetailOpen: false,
  setActiveSprint: (sprint) => set({ activeSprint: sprint }),
  setSprints: (sprints) => set({ sprints }),
  setUsers: (users) => set({ users }),
  setSelectedTask: (task) => set({ selectedTask: task }),
  openCreateModal: () => set({ isCreateModalOpen: true }),
  closeCreateModal: () => set({ isCreateModalOpen: false }),
  openTaskDetail: (task) => set({ selectedTask: task, isTaskDetailOpen: true }),
  closeTaskDetail: () => set({ isTaskDetailOpen: false, selectedTask: null })
}));
