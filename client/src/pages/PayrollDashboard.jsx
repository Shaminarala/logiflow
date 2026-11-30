import { useEffect, useMemo, useState } from 'react';
import { Bike, Download, Edit3, Eye, Mail, MapPinned, Phone, Plus, ReceiptIndianRupee, Search, Trash2, UserCheck, X } from 'lucide-react';
import { api } from '../services/api.js';

function money(value = 0) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(value || 0));
}

function totalOf(items, field) {
  return items.reduce((sum, item) => sum + Number(item[field] || 0), 0);
}

export default function PayrollDashboard() {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [form, setForm] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  async function loadData() {
    try {
      const [payrollData, employeeData] = await Promise.all([
        api('/payroll?limit=100'),
        api('/delivery-boys?limit=100')
      ]);
      setRecords(payrollData.items || []);
      setEmployees(employeeData.items || []);
      setSelectedId((current) => current || payrollData.items?.[0]?.employee?._id || payrollData.items?.[0]?.employee || '');
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return records.filter((record) => {
      const matchesSearch = JSON.stringify(record).toLowerCase().includes(term);
      const matchesStatus = !status || record.status === status;
      return matchesSearch && matchesStatus;
    });
  }, [records, search, status]);

  const employeeById = useMemo(() => {
    return new Map(employees.map((employee) => [String(employee._id), employee]));
  }, [employees]);

  const selected = filtered.find((record) => String(record.employee?._id || record.employee) === String(selectedId)) || filtered[0] || records[0];
  const selectedEmployee = employeeById.get(String(selected?.employee?._id || selected?.employee)) || selected?.employee || {};
  const totals = {
    basePay: totalOf(records, 'basePay'),
    incentives: totalOf(records, 'incentives'),
    deductions: totalOf(records, 'deductions'),
    totalPay: totalOf(records, 'totalPay')
  };

  function openCreate() {
    setEditing(null);
    setForm({
      employee: employees[0]?._id || '',
      period: '2025-05',
      basePay: 12000,
      incentives: 0,
      bonuses: 0,
      deductions: 0,
      status: 'Pending',
      remarks: 'Demo payroll entry'
    });
  }

  function openEdit(record) {
    setEditing(record);
    setForm({
      employee: record.employee?._id || record.employee,
      period: record.period,
      basePay: record.basePay,
      incentives: record.incentives,
      bonuses: record.bonuses,
      deductions: record.deductions,
      status: record.status,
      remarks: record.remarks || ''
    });
  }

  async function saveForm(event) {
    event.preventDefault();
    await api(editing ? `/payroll/${editing._id}` : '/payroll', {
      method: editing ? 'PATCH' : 'POST',
      body: JSON.stringify(form)
    });
    setForm(null);
    setEditing(null);
    await loadData();
  }

  async function removeRecord(record) {
    if (!window.confirm(`Delete payroll for ${record.employee?.name || 'employee'}?`)) return;
    await api(`/payroll/${record._id}`, { method: 'DELETE' });
    await loadData();
  }

  function exportCsv() {
    const rows = filtered.map((record) => ({
      employee: record.employee?.name || '',
      period: record.period,
      basePay: record.basePay,
      incentives: record.incentives,
      bonuses: record.bonuses,
      deductions: record.deductions,
      totalPay: record.totalPay,
      status: record.status
    }));
    const header = Object.keys(rows[0] || { employee: '', period: '', totalPay: '' }).join(',');
    const body = rows.map((row) => Object.values(row).map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','));
    const blob = new Blob([[header, ...body].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'payroll.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  if (error) return <section className="page"><div className="empty-state">{error}</div></section>;
  if (!records.length) return <section className="page"><div className="empty-state">Loading payroll dashboard...</div></section>;

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Payroll</h1>
          <p>Delivery profile earnings, incentives, deductions, and CRUD payroll records</p>
        </div>
        <div className="actions">
          <button onClick={exportCsv}><Download size={16} /> Export CSV</button>
          <button className="primary" onClick={openCreate}><Plus size={16} /> Add Payroll</button>
        </div>
      </div>

      <div className="metric-grid">
        <article className="metric-card"><div className="metric-icon"><ReceiptIndianRupee size={22} /></div><span>Total Net Payroll</span><strong>{money(totals.totalPay)}</strong><small>May 2025</small></article>
        <article className="metric-card"><div className="metric-icon up"><ReceiptIndianRupee size={22} /></div><span>Base Pay</span><strong>{money(totals.basePay)}</strong><small>Fixed component</small></article>
        <article className="metric-card"><div className="metric-icon warn"><ReceiptIndianRupee size={22} /></div><span>Incentives</span><strong>{money(totals.incentives)}</strong><small>Delivery based</small></article>
        <article className="metric-card"><div className="metric-icon down"><ReceiptIndianRupee size={22} /></div><span>Deductions</span><strong>{money(totals.deductions)}</strong><small>Adjustments</small></article>
      </div>

      <div className="payroll-layout">
        <article className="panel payroll-profile">
          <img src={selectedEmployee.profilePhoto || '/assets/delivery-boy-profile.png'} alt={selectedEmployee.name || 'Delivery boy'} />
          <h2>{selectedEmployee.name}</h2>
          <p>{selectedEmployee.employeeId} - {selectedEmployee.area}</p>
          <div className="profile-tags">
            <span>{selectedEmployee.attendanceStatus || 'Present'}</span>
            <span>{selectedEmployee.vehicleType || 'Bike'}</span>
            <span>{selectedEmployee.vehicleNumber || 'Bike assigned'}</span>
          </div>
          <div className="payroll-info-list">
            <div><span>Phone</span><strong>{selectedEmployee.phone || '-'}</strong></div>
            <div><span>Email</span><strong>{selectedEmployee.email || '-'}</strong></div>
            <div><span>Hub</span><strong>{selectedEmployee.assignedHub?.name || 'Assigned Hub'}</strong></div>
            <div><span>Period</span><strong>{selected.period}</strong></div>
            <div><span>Status</span><strong>{selected.status}</strong></div>
            <div><span>Net Pay</span><strong>{money(selected.totalPay)}</strong></div>
          </div>
        </article>

        <article className="panel payroll-formula">
          <h2>Delivery Boy Details</h2>
          <div className="payroll-detail-grid">
            <div><UserCheck size={18} /><span>Employment</span><strong>{selectedEmployee.employmentStatus || 'Active'}</strong></div>
            <div><Bike size={18} /><span>Capacity</span><strong>{selectedEmployee.capacity || 40} parcels</strong></div>
            <div><MapPinned size={18} /><span>Working Area</span><strong>{selectedEmployee.area || '-'}</strong></div>
            <div><Mail size={18} /><span>Email</span><strong>{selectedEmployee.email || '-'}</strong></div>
          </div>
        </article>

        <article className="panel payroll-formula">
          <h2>Payroll Formula</h2>
          <div className="formula-box">
            <span>Total Pay</span>
            <strong>Base + Incentives + Bonus - Deductions</strong>
          </div>
          <div className="summary-list">
            <div><span>Base</span><strong>{money(selected.basePay)}</strong></div>
            <div><span>Incentives</span><strong>{money(selected.incentives)}</strong></div>
            <div><span>Bonus</span><strong>{money(selected.bonuses)}</strong></div>
            <div><span>Deductions</span><strong>{money(selected.deductions)}</strong></div>
          </div>
        </article>

        <article className="panel payroll-table-panel">
          <div className="filter-bar">
            <label className="search compact"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search payroll..." /></label>
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Paid">Paid</option>
            </select>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Employee</th><th>Period</th><th>Base</th><th>Incentive</th><th>Bonus</th><th>Deduction</th><th>Net Pay</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {filtered.map((record) => (
                  <tr className={String(record.employee?._id || record.employee) === String(selectedEmployee._id) ? 'selected-row' : ''} key={record._id}>
                    <td>
                      <button className="employee-link" onClick={() => setSelectedId(record.employee?._id || record.employee)}>
                        <img src={(employeeById.get(String(record.employee?._id || record.employee)) || record.employee)?.profilePhoto || '/assets/delivery-boy-profile.png'} alt="" />
                        <span>{record.employee?.name}</span>
                      </button>
                    </td>
                    <td>{record.period}</td>
                    <td>{money(record.basePay)}</td>
                    <td>{money(record.incentives)}</td>
                    <td>{money(record.bonuses)}</td>
                    <td>{money(record.deductions)}</td>
                    <td>{money(record.totalPay)}</td>
                    <td><span className={`badge ${record.status.toLowerCase()}`}>{record.status}</span></td>
                    <td><div className="row-actions"><button title="View details" onClick={() => setSelectedId(record.employee?._id || record.employee)}><Eye size={15} /></button><button title="Edit payroll" onClick={() => openEdit(record)}><Edit3 size={15} /></button><button title="Delete payroll" onClick={() => removeRecord(record)}><Trash2 size={15} /></button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </div>

      {form && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={saveForm}>
            <div className="modal-head">
              <h2>{editing ? 'Edit Payroll' : 'Add Payroll'}</h2>
              <button type="button" onClick={() => { setForm(null); setEditing(null); }}><X size={18} /></button>
            </div>
            <div className="form-grid">
              <label>Delivery Boy<select value={form.employee} onChange={(event) => setForm((prev) => ({ ...prev, employee: event.target.value }))}>{employees.map((employee) => <option key={employee._id} value={employee._id}>{employee.name}</option>)}</select></label>
              <label>Period<input value={form.period} onChange={(event) => setForm((prev) => ({ ...prev, period: event.target.value }))} required /></label>
              <label>Base Pay<input type="number" value={form.basePay} onChange={(event) => setForm((prev) => ({ ...prev, basePay: Number(event.target.value) }))} required /></label>
              <label>Incentives<input type="number" value={form.incentives} onChange={(event) => setForm((prev) => ({ ...prev, incentives: Number(event.target.value) }))} /></label>
              <label>Bonus<input type="number" value={form.bonuses} onChange={(event) => setForm((prev) => ({ ...prev, bonuses: Number(event.target.value) }))} /></label>
              <label>Deductions<input type="number" value={form.deductions} onChange={(event) => setForm((prev) => ({ ...prev, deductions: Number(event.target.value) }))} /></label>
              <label>Status<select value={form.status} onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value }))}><option value="Pending">Pending</option><option value="Paid">Paid</option></select></label>
              <label>Remarks<input value={form.remarks} onChange={(event) => setForm((prev) => ({ ...prev, remarks: event.target.value }))} /></label>
            </div>
            <div className="modal-actions">
              <button type="button" onClick={() => { setForm(null); setEditing(null); }}>Cancel</button>
              <button className="primary" type="submit">Save Payroll</button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

