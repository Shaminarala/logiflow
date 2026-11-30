import { Shipment } from '../models/Shipment.js';
import { Parcel } from '../models/Parcel.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { created, ok } from '../utils/apiResponse.js';

export const listShipments = asyncHandler(async (req, res) => {
  const items = await Shipment.find(req.query.type ? { type: req.query.type } : {})
    .populate('sourceHub destinationHub parcels')
    .sort({ createdAt: -1 });
  ok(res, { items });
});

export const createShipment = asyncHandler(async (req, res) => {
  const item = await Shipment.create({ ...req.body, handledBy: req.user._id });
  created(res, item);
});

export const updateShipment = asyncHandler(async (req, res) => {
  const item = await Shipment.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  }).populate('sourceHub destinationHub parcels');
  if (!item) return res.status(404).json({ success: false, message: 'Shipment not found' });
  ok(res, item, 'Shipment updated');
});

export const deleteShipment = asyncHandler(async (req, res) => {
  const item = await Shipment.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Shipment not found' });
  ok(res, item, 'Shipment deleted');
});

export const scanParcel = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findById(req.params.id);
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });

  const trackingId = req.body.trackingId?.trim();
  const parcel = await Parcel.findOne({ trackingId });
  let result = 'Invalid';
  let note = 'Parcel does not exist';

  if (shipment.scannedParcels.some((item) => item.trackingId === trackingId)) {
    result = 'Duplicate';
    note = 'Parcel already scanned';
  } else if (parcel) {
    const belongsToHub = String(parcel.destinationHub) === String(shipment.destinationHub);
    result = belongsToHub ? 'Valid' : 'Wrong Hub';
    note = belongsToHub ? 'Parcel accepted' : 'Parcel belongs to another hub';
    if (belongsToHub) shipment.parcels.addToSet(parcel._id);
  }

  shipment.scannedParcels.push({ parcel: parcel?._id, trackingId, result, note });
  await shipment.save();
  ok(res, { shipment, scan: { trackingId, result, note } });
});

export const dispatchShipment = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findByIdAndUpdate(
    req.params.id,
    { status: 'Dispatched', dispatchedAt: new Date() },
    { new: true }
  );
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });
  await Parcel.updateMany({ _id: { $in: shipment.parcels } }, { status: 'In Transit' });
  ok(res, shipment, 'Shipment dispatched');
});

