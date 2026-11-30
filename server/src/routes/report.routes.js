import { Router } from 'express';
import { getReport } from '../controllers/report.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/:type', protect, getReport);

export default router;

