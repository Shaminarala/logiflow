import { Employee } from '../models/Employee.js';
import { Parcel } from '../models/Parcel.js';
import { Reassignment } from '../models/Reassignment.js';
import { AuditLog } from '../models/AuditLog.js';
import { recommendDeliveryBoys } from '../services/reassignmentService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { created, ok } from '../utils/apiResponse.js';

export const recommend = asyncHandler(async (req, res) => {
  const absentEmployee = await Employee.findById(req.body.absentEmployeeId);
  if (!absentEmployee) return res.status(404).json({ success: false, message: 'Absent employee not found' });

  const pendingParcels = await Parcel.find({
    assignedDeliveryBoy: absentEmployee._id,
    status: { $in: ['Pending', 'In Transit', 'Out for Delivery', 'Failed Delivery'] }
  });

  const candidates = await Employee.find({
    role: 'Delivery Boy',
    assignedHub: absentEmployee.assignedHub
  });

  const workloads = await Parcel.aggregate([
    { $match: { assignedDeliveryBoy: { $in: candidates.map((item) => item._id) }, status: { $in: ['Pending', 'In Transit', 'Out for Delivery'] } } },
    { $group: { _id: '$assignedDeliveryBoy', count: { $sum: 1 } } }
  ]);

  const workloadByEmployeeId = Object.fromEntries(workloads.map((item) => [String(item._id), item.count]));
  const recommendations = recommendDeliveryBoys({
    absentEmployee: absentEmployee.toObject(),
    candidates: candidates.map((item) => item.toObject()),
    workloadByEmployeeId,
    parcelCount: pendingParcels.length
  });

  ok(res, { absentEmployee, parcelCount: pendingParcels.length, pendingParcels, recommendations });
});

export const createReassignment = asyncHandler(async (req, res) => {
  const parcelIds = req.body.splits.flatMap((split) => split.parcels);
  const record = await Reassignment.create({
    fromDeliveryBoy: req.body.fromDeliveryBoy,
    reason: req.body.reason,
    parcels: parcelIds,
    splits: req.body.splits,
    createdBy: req.user._id
  });

  for (const split of req.body.splits) {
    await Parcel.updateMany(
      { _id: { $in: split.parcels } },
      { assignedDeliveryBoy: split.toDeliveryBoy, $push: { statusHistory: { status: 'Pending', note: 'Reassigned due to absence', changedBy: req.user._id } } }
    );
  }

  await AuditLog.create({
    actor: req.user._id,
    action: 'PARCELS_REASSIGNED',
    entityType: 'Reassignment',
    entityId: record._id.toString(),
    after: req.body
  });

  created(res, record, 'Reassignment confirmed');
});

export const listReassignments = asyncHandler(async (req, res) => {
  const items = await Reassignment.find().populate('fromDeliveryBoy splits.toDeliveryBoy parcels').sort({ createdAt: -1 });
  ok(res, { items });
});

