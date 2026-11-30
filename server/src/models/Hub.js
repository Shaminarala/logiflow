import mongoose from 'mongoose';

const hubSchema = new mongoose.Schema(
  {
    hubId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true },
    area: { type: String, required: true },
    pinCode: { type: String, required: true },
    contactNumber: { type: String, required: true },
    managerName: { type: String, required: true },
    capacity: { type: Number, required: true, min: 1 },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
  },
  { timestamps: true }
);

export const Hub = mongoose.model('Hub', hubSchema);

