import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    role: { type: String, enum: ['Team Leader', 'Delivery Boy'], default: 'Delivery Boy' },
    assignedHub: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true },
    area: { type: String, required: true },
    vehicleType: { type: String, default: 'Bike' },
    vehicleNumber: { type: String, required: true },
    capacity: { type: Number, default: 40 },
    employmentStatus: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    attendanceStatus: { type: String, enum: ['Present', 'Absent', 'On Leave'], default: 'Present' },
    baseSalary: { type: Number, default: 12000 },
    profilePhoto: { type: String, default: '' }
  },
  { timestamps: true }
);

export const Employee = mongoose.model('Employee', employeeSchema);

