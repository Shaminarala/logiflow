import mongoose from 'mongoose';

const payrollSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    period: { type: String, required: true },
    basePay: { type: Number, required: true },
    incentives: { type: Number, default: 0 },
    bonuses: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
    totalPay: { type: Number, required: true },
    status: { type: String, enum: ['Pending', 'Paid'], default: 'Pending' },
    paymentDate: Date,
    remarks: String
  },
  { timestamps: true }
);

payrollSchema.index({ employee: 1, period: 1 }, { unique: true });

export const Payroll = mongoose.model('Payroll', payrollSchema);

