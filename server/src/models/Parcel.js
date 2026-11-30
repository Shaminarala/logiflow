import mongoose from 'mongoose';

export const PARCEL_STATUSES = [
  'Created',
  'Pending',
  'In Transit',
  'Out for Delivery',
  'Delivered',
  'Failed Delivery',
  'Returned',
  'Cancelled'
];

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: PARCEL_STATUSES, required: true },
    note: String,
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    changedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const parcelSchema = new mongoose.Schema(
  {
    trackingId: { type: String, required: true, unique: true, trim: true },
    customerName: { type: String, required: true },
    customerPhone: { type: String, required: true },
    deliveryAddress: { type: String, required: true },
    area: { type: String, required: true },
    pinCode: { type: String, required: true },
    description: { type: String, default: 'General parcel' },
    weightKg: { type: Number, default: 1 },
    vendor: { type: String, default: 'Demo Vendor' },
    sourceHub: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true },
    destinationHub: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true },
    assignedDeliveryBoy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
    expectedDeliveryDate: Date,
    status: { type: String, enum: PARCEL_STATUSES, default: 'Created', index: true },
    deliveryAttemptCount: { type: Number, default: 0 },
    failureReason: String,
    deliveryNotes: String,
    deliveredAt: Date,
    statusHistory: [statusHistorySchema]
  },
  { timestamps: true }
);

parcelSchema.index({ trackingId: 'text', customerName: 'text', customerPhone: 'text', pinCode: 'text' });

export const Parcel = mongoose.model('Parcel', parcelSchema);

