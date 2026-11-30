import { Router } from 'express';
import { Employee } from '../models/Employee.js';
import { Parcel } from '../models/Parcel.js';
import { Payroll } from '../models/Payroll.js';
import { crudController } from '../controllers/crud.controller.js';
import { authorize, protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';

const router = Router();
const employees = crudController(Employee, {
  populate: 'assignedHub',
  searchFields: ['employeeId', 'name', 'phone', 'area'],
  filter: () => ({ role: 'Delivery Boy' })
});

router.use(protect);
router.get('/dashboard', asyncHandler(async (req, res) => {
  const employees = await Employee.find({ role: 'Delivery Boy' }).populate('assignedHub').sort({ name: 1 });
  const employeeIds = employees.map((employee) => employee._id);
  const [parcels, payrolls] = await Promise.all([
    Parcel.find({ assignedDeliveryBoy: { $in: employeeIds } }).populate('destinationHub').sort({ updatedAt: -1 }),
    Payroll.find({ employee: { $in: employeeIds }, period: '2025-05' })
  ]);

  const payrollByEmployee = new Map(payrolls.map((payroll) => [String(payroll.employee), payroll]));
  const profiles = employees.map((employee, index) => {
    const assignedParcels = parcels.filter((parcel) => String(parcel.assignedDeliveryBoy) === String(employee._id));
    const delivered = assignedParcels.filter((parcel) => parcel.status === 'Delivered').length;
    const failed = assignedParcels.filter((parcel) => parcel.status === 'Failed Delivery').length;
    const active = assignedParcels.filter((parcel) => ['Pending', 'In Transit', 'Out for Delivery', 'Failed Delivery'].includes(parcel.status)).length;
    const attempts = delivered + failed;
    const successRate = attempts ? Number(((delivered / attempts) * 100).toFixed(1)) : 0;
    const payroll = payrollByEmployee.get(String(employee._id));
    const routeStops = ['Adajan Gam', 'LP Savani Road', 'Pal Area', 'Vesu Cross Road', 'Katargam Hub', 'Udhna Gate'];

    return {
      employee,
      stats: {
        assigned: assignedParcels.length,
        active,
        delivered,
        failed,
        successRate,
        averagePerDay: Number((delivered / 22).toFixed(1)),
        currentLoadPercent: employee.capacity ? Math.round((active / employee.capacity) * 100) : 0
      },
      payroll: payroll || null,
      todayRoute: {
        routeCode: `R-${employee.area.slice(0, 3).toUpperCase()}-${String(index + 1).padStart(2, '0')}`,
        stops: routeStops.slice(index % 3, (index % 3) + 4),
        distanceKm: Number((12.5 + index * 1.7).toFixed(1)),
        estimatedTime: `${3 + (index % 3)}h ${20 + (index % 2) * 25}m`
      },
      recentParcels: assignedParcels.slice(0, 5)
    };
  });

  ok(res, { profiles });
}));
router.get('/', employees.list);
router.post('/', authorize('Manager'), employees.create);
router.get('/:id', employees.get);
router.patch('/:id', authorize('Manager', 'Team Leader'), employees.update);
router.delete('/:id', authorize('Manager'), employees.remove);

export default router;

