import { Parcel } from '../models/Parcel.js';
import { Hub } from '../models/Hub.js';
import { Employee } from '../models/Employee.js';
import { Shipment } from '../models/Shipment.js';
import { Alert } from '../models/Alert.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';

export const summary = asyncHandler(async (req, res) => {
  const [statusCounts, activeHubs, presentBoys, absentBoys, inboundToday, outboundToday, recentAlerts] = await Promise.all([
    Parcel.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Hub.countDocuments({ status: 'Active' }),
    Employee.countDocuments({ role: 'Delivery Boy', attendanceStatus: 'Present', employmentStatus: 'Active' }),
    Employee.countDocuments({ role: 'Delivery Boy', attendanceStatus: 'Absent', employmentStatus: 'Active' }),
    Shipment.countDocuments({ type: 'Inbound' }),
    Shipment.countDocuments({ type: 'Outbound' }),
    Alert.find().sort({ createdAt: -1 }).limit(4)
  ]);

  const byStatus = Object.fromEntries(statusCounts.map((item) => [item._id, item.count]));
  const totalParcels = Object.values(byStatus).reduce((sum, value) => sum + value, 0);
  const delivered = byStatus.Delivered || 0;
  const failed = byStatus['Failed Delivery'] || 0;
  const completedAttempts = delivered + failed;

  return ok(res, {
    cards: {
      totalParcels,
      delivered,
      pending: byStatus.Pending || 0,
      inTransit: byStatus['In Transit'] || 0,
      undelivered: failed,
      activeDeliveryBoys: presentBoys,
      absentDeliveryBoys: absentBoys,
      activeHubs,
      successRate: completedAttempts ? Number(((delivered / completedAttempts) * 100).toFixed(2)) : 0,
      inboundToday,
      outboundToday
    },
    statusCounts: byStatus,
    recentAlerts
  });
});

