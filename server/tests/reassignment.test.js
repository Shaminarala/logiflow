import assert from 'node:assert/strict';
import { recommendDeliveryBoys } from '../src/services/reassignmentService.js';
import { calculatePayroll } from '../src/services/payrollService.js';

const absentEmployee = { _id: 'absent', area: 'Adajan' };
const candidates = [
  { _id: 'near-light', name: 'Rahul Patil', area: 'Adajan', capacity: 40, employmentStatus: 'Active', attendanceStatus: 'Present' },
  { _id: 'far-light', name: 'Mayur Patel', area: 'Vesu', capacity: 40, employmentStatus: 'Active', attendanceStatus: 'Present' },
  { _id: 'absent-too', name: 'Amit Patel', area: 'Adajan', capacity: 40, employmentStatus: 'Active', attendanceStatus: 'Absent' },
  { _id: 'full', name: 'Busy Person', area: 'Adajan', capacity: 40, employmentStatus: 'Active', attendanceStatus: 'Present' }
];

const recommendations = recommendDeliveryBoys({
  absentEmployee,
  candidates,
  workloadByEmployeeId: { 'near-light': 10, 'far-light': 10, full: 40 },
  parcelCount: 12
});

assert.equal(recommendations.length, 2);
assert.equal(recommendations[0].employee._id, 'near-light');
assert.equal(recommendations[0].recommendedParcels, 12);
assert.equal(calculatePayroll({ basePay: 12000, incentives: 4200, bonuses: 1500, deductions: 950 }), 16750);

console.log('Business logic tests passed.');

