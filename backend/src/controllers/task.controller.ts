import { Request, Response } from 'express';
import Task from '../models/Task';
import Sprint from '../models/Sprint';
import TaskHistory from '../models/TaskHistory';

export const createTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const task = new Task(req.body);
    await task.save();
    if (task.sprint) {
      await Sprint.findByIdAndUpdate(task.sprint, { $push: { tasks: task._id } });
    }
    await task.populate(['assignee', 'linkedTasks']);
    const io = req.app.get('io');
    io.emit('task:created', task);
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: 'Error creating task' });
  }
};

export const getTasks = async (req: Request, res: Response): Promise<void> => {
  try {
    const { sprintId, status, type, priority, assignee } = req.query;
    const filter: Record<string, unknown> = {};
    if (sprintId) filter.sprint = sprintId;
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (priority) filter.priority = priority;
    if (assignee) filter.assignee = assignee;

    const tasks = await Task.find(filter)
      .populate('assignee', 'name email role avatar')
      .populate('linkedTasks', 'title type status')
      .sort({ order: 1, createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching tasks' });
  }
};

export const getTaskById = async (req: Request, res: Response): Promise<void> => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignee', 'name email role avatar')
      .populate('linkedTasks', 'title type status priority');
    if (!task) { res.status(404).json({ error: 'Task not found' }); return; }
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching task' });
  }
};

export const updateTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const oldTask = await Task.findById(req.params.id);
    if (!oldTask) { res.status(404).json({ error: 'Task not found' }); return; }

    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('assignee', 'name email role avatar')
      .populate('linkedTasks', 'title type status');

    if (task && req.body.status && req.body.status !== oldTask.status) {
      if (req.body.status === 'Done') {
        await Task.findByIdAndUpdate(task._id, { completedAt: new Date() });
      }
      await TaskHistory.create({
        taskId: task._id,
        sprintId: task.sprint,
        action: 'status_change',
        fromStatus: oldTask.status,
        toStatus: req.body.status
      });
    }

    const io = req.app.get('io');
    io.emit('task:updated', task);
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Error updating task' });
  }
};

export const moveTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, sprintId } = req.body;
    const oldTask = await Task.findById(req.params.id);
    if (!oldTask) { res.status(404).json({ error: 'Task not found' }); return; }

    const updateData: Record<string, unknown> = { status };
    if (sprintId !== undefined) updateData.sprint = sprintId || null;
    if (status === 'Done') updateData.completedAt = new Date();

    const task = await Task.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .populate('assignee', 'name email role avatar');

    await TaskHistory.create({
      taskId: task!._id,
      sprintId: task!.sprint,
      action: 'move',
      fromStatus: oldTask.status,
      toStatus: status
    });

    const io = req.app.get('io');
    io.emit('task:moved', task);
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Error moving task' });
  }
};

export const deleteTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) { res.status(404).json({ error: 'Task not found' }); return; }
    if (task.sprint) {
      await Sprint.findByIdAndUpdate(task.sprint, { $pull: { tasks: task._id } });
    }
    const io = req.app.get('io');
    io.emit('task:deleted', { id: req.params.id });
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting task' });
  }
};

export const linkTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const { linkedTaskId } = req.body;
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { linkedTasks: linkedTaskId } },
      { new: true }
    ).populate('linkedTasks', 'title type status');
    if (!task) { res.status(404).json({ error: 'Task not found' }); return; }
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Error linking task' });
  }
};

export const getBacklog = async (_req: Request, res: Response): Promise<void> => {
  try {
    const tasks = await Task.find({ sprint: null })
      .populate('assignee', 'name email role avatar')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching backlog' });
  }
};

export const addToSprint = async (req: Request, res: Response): Promise<void> => {
  try {
    const { sprintId } = req.body;
    const task = await Task.findByIdAndUpdate(
      req.params.taskId,
      { sprint: sprintId, status: 'Sprint' },
      { new: true }
    ).populate('assignee', 'name email role avatar');

    if (!task) { res.status(404).json({ error: 'Task not found' }); return; }
    await Sprint.findByIdAndUpdate(sprintId, { $addToSet: { tasks: task._id } });

    const io = req.app.get('io');
    io.emit('task:updated', task);
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Error adding task to sprint' });
  }
};
