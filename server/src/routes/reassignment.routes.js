import { Router } from 'express';
import { authorize, protect } from '../middleware/auth.js';
import { createReassignment, listReassignments, recommend } from '../controllers/reassignment.controller.js';

const router = Router();

router.use(protect, authorize('Manager', 'Team Leader'));
router.get('/', listReassignments);
router.post('/recommend', recommend);
router.post('/', createReassignment);

export default router;

