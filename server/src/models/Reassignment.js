import mongoose from 'mongoose';

const splitSchema = new mongoose.Schema(
  {
    toDeliveryBoy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    parcelCount: { type: Number, required: true },
    parcels: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Parcel' }]
  },
  { _id: false }
);

const reassignmentSchema = new mongoose.Schema(
  {
    fromDeliveryBoy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    reason: { type: String, required: true },
    parcels: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Parcel' }],
    splits: [splitSchema],
    status: { type: String, enum: ['Recommended', 'Confirmed', 'Cancelled'], default: 'Confirmed' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

export const Reassignment = mongoose.model('Reassignment', reassignmentSchema);

