import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema(
  {
    alertId: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    severity: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], required: true },
    type: { type: String, required: true },
    relatedHub: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub' },
    relatedParcel: { type: mongoose.Schema.Types.ObjectId, ref: 'Parcel' },
    relatedEmployee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
    isRead: { type: Boolean, default: false },
    isResolved: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Alert = mongoose.model('Alert', alertSchema);

