import mongoose from 'mongoose';

const scannedParcelSchema = new mongoose.Schema(
  {
    parcel: { type: mongoose.Schema.Types.ObjectId, ref: 'Parcel' },
    trackingId: String,
    result: { type: String, enum: ['Valid', 'Invalid', 'Duplicate', 'Wrong Hub'], required: true },
    note: String
  },
  { _id: false }
);

const shipmentSchema = new mongoose.Schema(
  {
    shipmentId: { type: String, required: true, unique: true },
    type: { type: String, enum: ['Inbound', 'Outbound'], required: true },
    sourceHub: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub' },
    destinationHub: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true },
    vehicleNumber: String,
    driverName: String,
    status: { type: String, enum: ['Created', 'Processing', 'Dispatched', 'Received', 'Completed', 'Cancelled'], default: 'Created' },
    parcels: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Parcel' }],
    scannedParcels: [scannedParcelSchema],
    handledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    dispatchedAt: Date,
    receivedAt: Date,
    remarks: String
  },
  { timestamps: true }
);

export const Shipment = mongoose.model('Shipment', shipmentSchema);

