import { Router } from 'express';
import { authorize, protect } from '../middleware/auth.js';
import { normalizePayrollBody, payroll } from '../controllers/payroll.controller.js';

const router = Router();

router.use(protect);
router.get('/', authorize('Manager'), payroll.list);
router.post('/', authorize('Manager'), normalizePayrollBody, payroll.create);
router.patch('/:id', authorize('Manager'), normalizePayrollBody, payroll.update);
router.delete('/:id', authorize('Manager'), payroll.remove);

export default router;

