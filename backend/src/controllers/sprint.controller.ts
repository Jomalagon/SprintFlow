import { Request, Response } from 'express';
import Sprint from '../models/Sprint';
import Task from '../models/Task';

export const createSprint = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, startDate, endDate } = req.body;
    const sprint = new Sprint({ name, startDate, endDate });
    await sprint.save();
    const io = req.app.get('io');
    io.emit('sprint:created', sprint);
    res.status(201).json(sprint);
  } catch (error) {
    res.status(500).json({ error: 'Error creating sprint' });
  }
};

export const getSprints = async (_req: Request, res: Response): Promise<void> => {
  try {
    const sprints = await Sprint.find().sort({ createdAt: -1 });
    res.json(sprints);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching sprints' });
  }
};

export const getSprintById = async (req: Request, res: Response): Promise<void> => {
  try {
    const sprint = await Sprint.findById(req.params.id).populate('tasks');
    if (!sprint) { res.status(404).json({ error: 'Sprint not found' }); return; }
    res.json(sprint);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching sprint' });
  }
};

export const updateSprint = async (req: Request, res: Response): Promise<void> => {
  try {
    const sprint = await Sprint.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!sprint) { res.status(404).json({ error: 'Sprint not found' }); return; }
    res.json(sprint);
  } catch (error) {
    res.status(500).json({ error: 'Error updating sprint' });
  }
};

export const closeSprint = async (req: Request, res: Response): Promise<void> => {
  try {
    const sprint = await Sprint.findById(req.params.id);
    if (!sprint) { res.status(404).json({ error: 'Sprint not found' }); return; }

    sprint.status = 'Cerrado';
    sprint.closedAt = new Date();
    await sprint.save();

    // Move non-done tasks back to backlog
    await Task.updateMany(
      { sprint: sprint._id, status: { $ne: 'Done' } },
      { $set: { status: 'Backlog', sprint: null } }
    );

    // Auto-create next sprint
    const durationMs = sprint.endDate.getTime() - sprint.startDate.getTime();
    const newStartDate = new Date(sprint.endDate);
    newStartDate.setDate(newStartDate.getDate() + 1);
    const newEndDate = new Date(newStartDate.getTime() + durationMs);

    const sprintNumber = parseInt(sprint.name.replace(/\D/g, '')) || 1;
    const newSprint = new Sprint({
      name: `Sprint ${sprintNumber + 1}`,
      startDate: newStartDate,
      endDate: newEndDate,
      status: 'Activo'
    });
    await newSprint.save();

    const io = req.app.get('io');
    io.emit('sprint:closed', { closedSprint: sprint, newSprint });

    res.json({ closedSprint: sprint, newSprint });
  } catch (error) {
    res.status(500).json({ error: 'Error closing sprint' });
  }
};
