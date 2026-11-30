import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    hub: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true },
    date: { type: String, required: true },
    status: { type: String, enum: ['Present', 'Absent', 'On Leave'], required: true },
    checkIn: String,
    checkOut: String,
    remarks: String,
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

attendanceSchema.index({ employee: 1, date: 1 }, { unique: true });

export const Attendance = mongoose.model('Attendance', attendanceSchema);

