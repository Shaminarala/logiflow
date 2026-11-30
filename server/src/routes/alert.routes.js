import { Router } from 'express';
import { Alert } from '../models/Alert.js';
import { crudController } from '../controllers/crud.controller.js';
import { authorize, protect } from '../middleware/auth.js';

const router = Router();
const alerts = crudController(Alert, { populate: 'relatedHub relatedParcel relatedEmployee' });

router.use(protect);
router.get('/', alerts.list);
router.post('/', authorize('Manager', 'Team Leader'), alerts.create);
router.patch('/:id', authorize('Manager', 'Team Leader'), alerts.update);
router.delete('/:id', authorize('Manager'), alerts.remove);

export default router;

