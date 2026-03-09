import mongoose, { Schema, Document } from 'mongoose';
import { TaskType, TaskPriority, TaskStatus } from '../types';

export interface ITask extends Document {
  title: string;
  description: string;
  type: TaskType;
  priority: TaskPriority;
  status: TaskStatus;
  assignee: mongoose.Types.ObjectId | null;
  sprint: mongoose.Types.ObjectId | null;
  linkedTasks: mongoose.Types.ObjectId[];
  criteria: string[];
  labels: string[];
  order: number;
  createdAt: Date;
  updatedAt: Date;
  completedAt: Date | null;
}

const TaskSchema = new Schema<ITask>({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  type: { type: String, enum: ['Feature', 'Bug', 'Task', 'Enhancement'], required: true },
  priority: { type: String, enum: ['Crítica', 'Alta', 'Media', 'Baja'], default: 'Media' },
  status: { type: String, enum: ['Backlog', 'Sprint', 'Dev', 'QA', 'UAT', 'Done'], default: 'Backlog' },
  assignee: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  sprint: { type: Schema.Types.ObjectId, ref: 'Sprint', default: null },
  linkedTasks: [{ type: Schema.Types.ObjectId, ref: 'Task' }],
  criteria: [{ type: String }],
  labels: [{ type: String }],
  order: { type: Number, default: 0 },
  completedAt: { type: Date, default: null }
}, { timestamps: true });

TaskSchema.index({ sprint: 1, status: 1 });
TaskSchema.index({ status: 1 });

export default mongoose.model<ITask>('Task', TaskSchema);
