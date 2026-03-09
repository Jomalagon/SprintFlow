import mongoose, { Schema, Document } from 'mongoose';
import { SprintStatus } from '../types';

export interface ISprint extends Document {
  name: string;
  startDate: Date;
  endDate: Date;
  status: SprintStatus;
  tasks: mongoose.Types.ObjectId[];
  createdAt: Date;
  closedAt: Date | null;
}

const SprintSchema = new Schema<ISprint>({
  name: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: { type: String, enum: ['Activo', 'Cerrado'], default: 'Activo' },
  tasks: [{ type: Schema.Types.ObjectId, ref: 'Task' }],
  createdAt: { type: Date, default: Date.now },
  closedAt: { type: Date, default: null }
});

export default mongoose.model<ISprint>('Sprint', SprintSchema);
