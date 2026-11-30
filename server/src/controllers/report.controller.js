import { Parser } from 'json2csv';
import { Parcel } from '../models/Parcel.js';
import { Attendance } from '../models/Attendance.js';
import { Payroll } from '../models/Payroll.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';

export const getReport = asyncHandler(async (req, res) => {
  const type = req.params.type;
  const models = {
    parcels: Parcel.find().populate('sourceHub destinationHub assignedDeliveryBoy'),
    attendance: Attendance.find().populate('employee hub'),
    payroll: Payroll.find().populate('employee')
  };

  if (!models[type]) return res.status(400).json({ success: false, message: 'Unsupported report type' });
  if (type === 'payroll' && req.user.role !== 'Manager') {
    return res.status(403).json({ success: false, message: 'Payroll reports are restricted to Managers' });
  }

  const items = await models[type].limit(500);
  if (req.query.format === 'csv') {
    const csv = new Parser().parse(items.map((item) => item.toObject()));
    res.header('Content-Type', 'text/csv');
    return res.send(csv);
  }

  ok(res, { type, items });
});

