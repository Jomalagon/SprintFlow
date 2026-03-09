import { Router } from 'express';
import { getHistory, getHistoryBySprint } from '../controllers/history.controller';

const router = Router();

router.get('/', getHistory);
router.get('/sprint/:sprintId', getHistoryBySprint);

export default router;
