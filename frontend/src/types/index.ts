export type TaskType = 'Feature' | 'Bug' | 'Task' | 'Enhancement';
export type TaskPriority = 'Crítica' | 'Alta' | 'Media' | 'Baja';
export type TaskStatus = 'Backlog' | 'Sprint' | 'Dev' | 'QA' | 'UAT' | 'Done';
export type SprintStatus = 'Activo' | 'Cerrado';
export type UserRole = 'PO' | 'DEV' | 'QA';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  createdAt: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  type: TaskType;
  priority: TaskPriority;
  status: TaskStatus;
  assignee: User | null;
  sprint: string | null;
  linkedTasks: Task[];
  criteria: string[];
  labels: string[];
  order: number;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface Sprint {
  _id: string;
  name: string;
  startDate: string;
  endDate: string;
  status: SprintStatus;
  tasks: string[];
  createdAt: string;
  closedAt: string | null;
}
