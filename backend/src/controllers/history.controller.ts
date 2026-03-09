import { Request, Response } from 'express';
import Task from '../models/Task';

export const getHistory = async (_req: Request, res: Response): Promise<void> => {
  try {
    const tasks = await Task.find({ status: 'Done' })
      .populate('assignee', 'name email role avatar')
      .populate('sprint', 'name')
      .sort({ completedAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching history' });
  }
};

export const getHistoryBySprint = async (req: Request, res: Response): Promise<void> => {
  try {
    const tasks = await Task.find({ sprint: req.params.sprintId, status: 'Done' })
      .populate('assignee', 'name email role avatar')
      .sort({ completedAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching sprint history' });
  }
};
