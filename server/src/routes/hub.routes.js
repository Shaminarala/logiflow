import { Router } from 'express';
import { Hub } from '../models/Hub.js';
import { crudController } from '../controllers/crud.controller.js';
import { authorize, protect } from '../middleware/auth.js';

const router = Router();
const hubs = crudController(Hub, { searchFields: ['hubId', 'name', 'area', 'pinCode'] });

router.use(protect);
router.get('/', hubs.list);
router.post('/', authorize('Manager'), hubs.create);
router.get('/:id', hubs.get);
router.patch('/:id', authorize('Manager'), hubs.update);
router.delete('/:id', authorize('Manager'), hubs.remove);

export default router;

