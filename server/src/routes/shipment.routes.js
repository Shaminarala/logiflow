import { Router } from 'express';
import { authorize, protect } from '../middleware/auth.js';
import { createShipment, deleteShipment, dispatchShipment, listShipments, scanParcel, updateShipment } from '../controllers/shipment.controller.js';

const router = Router();

router.use(protect);
router.get('/', listShipments);
router.post('/', authorize('Manager', 'Team Leader'), createShipment);
router.patch('/:id', authorize('Manager', 'Team Leader'), updateShipment);
router.delete('/:id', authorize('Manager'), deleteShipment);
router.post('/:id/scan', authorize('Manager', 'Team Leader'), scanParcel);
router.post('/:id/dispatch', authorize('Manager', 'Team Leader'), dispatchShipment);

export default router;

