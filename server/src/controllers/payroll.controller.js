import { Payroll } from '../models/Payroll.js';
import { calculatePayroll } from '../services/payrollService.js';
import { crudController } from './crud.controller.js';

export const payroll = crudController(Payroll, {
  populate: 'employee',
  filter: (req) => (req.query.period ? { period: req.query.period } : {})
});

export function normalizePayrollBody(req, res, next) {
  req.body.totalPay = calculatePayroll(req.body);
  next();
}

