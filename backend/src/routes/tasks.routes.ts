import { Router } from 'express';
import {
  createTask, getTasks, getTaskById, updateTask, moveTask,
  deleteTask, linkTask, getBacklog, addToSprint
} from '../controllers/task.controller';

const router = Router();

router.post('/', createTask);
router.get('/', getTasks);
router.get('/backlog', getBacklog);
router.get('/:id', getTaskById);
router.put('/:id', updateTask);
router.put('/:id/move', moveTask);
router.delete('/:id', deleteTask);
router.post('/:id/link', linkTask);
router.post('/:taskId/add-to-sprint', addToSprint);

export default router;
