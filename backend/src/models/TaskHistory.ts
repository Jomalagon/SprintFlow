import mongoose, { Schema, Document } from 'mongoose';

export interface ITaskHistory extends Document {
  taskId: mongoose.Types.ObjectId;
  sprintId: mongoose.Types.ObjectId | null;
  action: string;
  fromStatus: string;
  toStatus: string;
  changedBy: mongoose.Types.ObjectId | null;
  timestamp: Date;
}

const TaskHistorySchema = new Schema<ITaskHistory>({
  taskId: { type: Schema.Types.ObjectId, ref: 'Task', required: true },
  sprintId: { type: Schema.Types.ObjectId, ref: 'Sprint', default: null },
  action: { type: String, required: true },
  fromStatus: { type: String, default: '' },
  toStatus: { type: String, default: '' },
  changedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  timestamp: { type: Date, default: Date.now }
});

export default mongoose.model<ITaskHistory>('TaskHistory', TaskHistorySchema);
