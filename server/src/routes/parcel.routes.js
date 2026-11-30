import { Router } from 'express';
import { authorize, protect } from '../middleware/auth.js';
import { parcels, updateStatus } from '../controllers/parcel.controller.js';

const router = Router();

router.use(protect);
router.get('/', parcels.list);
router.post('/', authorize('Manager', 'Team Leader', 'Vendor'), parcels.create);
router.get('/:id', parcels.get);
router.patch('/:id', authorize('Manager', 'Team Leader'), parcels.update);
router.patch('/:id/status', updateStatus);
router.delete('/:id', authorize('Manager'), parcels.remove);

export default router;

