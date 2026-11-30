import { Parcel } from '../models/Parcel.js';
import { AuditLog } from '../models/AuditLog.js';
import { crudController } from './crud.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';

const allowedTransitions = {
  Created: ['Pending', 'Cancelled'],
  Pending: ['In Transit', 'Out for Delivery', 'Cancelled'],
  'In Transit': ['Out for Delivery', 'Pending', 'Returned'],
  'Out for Delivery': ['Delivered', 'Failed Delivery', 'Returned'],
  'Failed Delivery': ['Out for Delivery', 'Returned'],
  Delivered: [],
  Returned: [],
  Cancelled: []
};

export const parcels = crudController(Parcel, {
  populate: 'sourceHub destinationHub assignedDeliveryBoy',
  searchFields: ['trackingId', 'customerName', 'customerPhone', 'pinCode'],
  filter: (req) => {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.hub) filter.destinationHub = req.query.hub;
    if (req.query.deliveryBoy) filter.assignedDeliveryBoy = req.query.deliveryBoy;
    return filter;
  }
});

export const updateStatus = asyncHandler(async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });

  const nextStatus = req.body.status;
  if (!allowedTransitions[parcel.status]?.includes(nextStatus)) {
    return res.status(400).json({ success: false, message: `Cannot move parcel from ${parcel.status} to ${nextStatus}` });
  }

  const before = { status: parcel.status, assignedDeliveryBoy: parcel.assignedDeliveryBoy };
  parcel.status = nextStatus;
  parcel.statusHistory.push({ status: nextStatus, note: req.body.note, changedBy: req.user._id });
  if (nextStatus === 'Delivered') parcel.deliveredAt = new Date();
  if (nextStatus === 'Failed Delivery') parcel.deliveryAttemptCount += 1;
  await parcel.save();

  await AuditLog.create({
    actor: req.user._id,
    action: 'PARCEL_STATUS_CHANGED',
    entityType: 'Parcel',
    entityId: parcel._id.toString(),
    before,
    after: { status: parcel.status }
  });

  ok(res, parcel, 'Parcel status updated');
});

