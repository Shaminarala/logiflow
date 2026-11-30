import { Router } from 'express';
import { Attendance } from '../models/Attendance.js';
import { crudController } from '../controllers/crud.controller.js';
import { authorize, protect } from '../middleware/auth.js';

const router = Router();
const attendance = crudController(Attendance, {
  populate: 'employee hub recordedBy',
  filter: (req) => {
    const filter = {};
    if (req.query.employee) filter.employee = req.query.employee;
    if (req.query.hub) filter.hub = req.query.hub;
    if (req.query.date) filter.date = req.query.date;
    return filter;
  }
});

router.use(protect);
router.get('/', attendance.list);
router.post('/', authorize('Manager', 'Team Leader'), attendance.create);
router.patch('/:id', authorize('Manager', 'Team Leader'), attendance.update);

export default router;

