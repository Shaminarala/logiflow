export function calculatePayroll({ basePay = 0, incentives = 0, bonuses = 0, deductions = 0 }) {
  return Number(basePay) + Number(incentives) + Number(bonuses) - Number(deductions);
}

