import { Router } from 'express';
import { createSprint, getSprints, getSprintById, updateSprint, closeSprint } from '../controllers/sprint.controller';

const router = Router();

router.post('/', createSprint);
router.get('/', getSprints);
router.get('/:id', getSprintById);
router.put('/:id', updateSprint);
router.put('/:id/close', closeSprint);

export default router;
