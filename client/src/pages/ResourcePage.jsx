import { useEffect, useMemo, useState } from 'react';
import { Download, Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../services/api.js';

const editableResources = new Set(['parcels', 'hubs', 'delivery-boys', 'alerts', 'inbound', 'outbound']);

function valueFor(row, column) {
  const value = row[column];
  if (column === 'employee' && row.employee) return row.employee.name;
  if (column === 'hub' && row.hub) return row.hub.name;
  if (value && typeof value === 'object') return value.name || value.employeeId || value.hubId || value._id;
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (column.toLowerCase().includes('date') || column === 'createdAt') return value ? new Date(value).toLocaleString() : '-';
  return value ?? '-';
}

function id(prefix) {
  return `${prefix}${Date.now().toString().slice(-6)}`;
}

export default function ResourcePage({ title, endpoint, columns, managerOnly = false, resourceType = '' }) {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [boys, setBoys] = useState([]);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(null);
  const canCrud = editableResources.has(resourceType) && user.role === 'Manager';
  const apiResource = ['inbound', 'outbound'].includes(resourceType) ? 'shipments' : resourceType;
  const shipmentType = resourceType === 'inbound' ? 'Inbound' : resourceType === 'outbound' ? 'Outbound' : '';

  async function loadRows() {
    setLoading(true);
    setError('');
    try {
      const data = await api(endpoint);
      if (Array.isArray(data.items)) setRows(data.items);
      else if (Array.isArray(data)) setRows(data);
      else if (data.user) setRows([data.user]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (managerOnly && user.role !== 'Manager') {
      setError('This page is restricted by role permissions.');
      setLoading(false);
      return;
    }
    loadRows();
    if (['parcels', 'delivery-boys', 'alerts', 'inbound', 'outbound'].includes(resourceType)) {
      api('/hubs?limit=100').then((data) => setHubs(data.items || [])).catch(() => {});
    }
    if (['parcels', 'alerts'].includes(resourceType)) {
      api('/delivery-boys?limit=100').then((data) => setBoys(data.items || [])).catch(() => {});
    }
  }, [endpoint, managerOnly, resourceType, user.role]);

  const filterOptions = useMemo(() => {
    const fields = columns.filter((column) => ['status', 'severity', 'attendanceStatus', 'area'].includes(column));
    return fields.map((field) => ({
      field,
      values: [...new Set(rows.map((row) => valueFor(row, field)).filter((value) => value && value !== '-'))]
    }));
  }, [rows, columns]);

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return rows.filter((row) => {
      const matchesSearch = JSON.stringify(row).toLowerCase().includes(term);
      const matchesFilters = Object.entries(filters).every(([field, value]) => !value || String(valueFor(row, field)) === value);
      return matchesSearch && matchesFilters;
    });
  }, [rows, search, filters]);

  function fields() {
    if (resourceType === 'hubs') {
      return [['hubId', 'Hub ID', 'text'], ['name', 'Hub Name', 'text'], ['area', 'Area', 'text'], ['pinCode', 'PIN Code', 'text'], ['address', 'Address', 'text'], ['contactNumber', 'Contact', 'text'], ['managerName', 'Manager', 'text'], ['capacity', 'Capacity', 'number'], ['status', 'Status', 'select', ['Active', 'Inactive']]];
    }
    if (resourceType === 'delivery-boys') {
      return [['employeeId', 'Employee ID', 'text'], ['name', 'Name', 'text'], ['phone', 'Phone', 'text'], ['email', 'Email', 'email'], ['area', 'Area', 'text'], ['vehicleNumber', 'Vehicle No.', 'text'], ['capacity', 'Capacity', 'number'], ['attendanceStatus', 'Attendance', 'select', ['Present', 'Absent', 'On Leave']], ['assignedHub', 'Assigned Hub', 'hub']];
    }
    if (resourceType === 'alerts') {
      return [['alertId', 'Alert ID', 'text'], ['title', 'Title', 'text'], ['description', 'Description', 'text'], ['severity', 'Severity', 'select', ['Critical', 'High', 'Medium', 'Low']], ['type', 'Type', 'text']];
    }
    if (['inbound', 'outbound'].includes(resourceType)) {
      return [
        ['shipmentId', 'Shipment ID', 'text'],
        ['sourceHub', 'Source Hub', 'hub'],
        ['destinationHub', 'Destination Hub', 'hub'],
        ['vehicleNumber', 'Vehicle Number', 'text'],
        ['driverName', 'Driver Name', 'text'],
        ['status', 'Status', 'select', ['Created', 'Processing', 'Dispatched', 'Received', 'Completed', 'Cancelled']],
        ['remarks', 'Remarks', 'text']
      ];
    }
    return [['trackingId', 'Tracking ID', 'text'], ['customerName', 'Customer Name', 'text'], ['customerPhone', 'Phone', 'text'], ['deliveryAddress', 'Address', 'text'], ['area', 'Area', 'text'], ['pinCode', 'PIN Code', 'text'], ['description', 'Description', 'text'], ['weightKg', 'Weight Kg', 'number'], ['vendor', 'Vendor', 'text'], ['status', 'Status', 'select', ['Created', 'Pending', 'In Transit', 'Out for Delivery', 'Delivered', 'Failed Delivery', 'Returned', 'Cancelled']], ['sourceHub', 'Source Hub', 'hub'], ['destinationHub', 'Destination Hub', 'hub'], ['assignedDeliveryBoy', 'Delivery Boy', 'boy']];
  }

  function openCreate() {
    const defaults = {
      trackingId: id('LGS'),
      hubId: id('HUB-'),
      employeeId: id('DB-'),
      alertId: id('ALT-'),
      shipmentId: id(resourceType === 'inbound' ? 'INB-' : 'OUT-'),
      type: shipmentType,
      status: resourceType === 'parcels' ? 'Pending' : 'Active',
      attendanceStatus: 'Present',
      severity: 'Medium',
      capacity: 40,
      weightKg: 1,
      customerPhone: '9876500000',
      role: 'Delivery Boy',
      coordinates: { lat: 21.17, lng: 72.83 }
    };
    if (hubs[0]) {
      defaults.sourceHub = hubs[0]._id;
      defaults.destinationHub = hubs[1]?._id || hubs[0]._id;
      defaults.assignedHub = hubs[0]._id;
      defaults.relatedHub = hubs[0]._id;
    }
    if (['inbound', 'outbound'].includes(resourceType)) {
      defaults.status = 'Created';
      defaults.vehicleNumber = resourceType === 'inbound' ? 'GJ05 IN 1001' : 'GJ05 OUT 1001';
      defaults.driverName = 'Demo Driver';
      defaults.remarks = resourceType === 'inbound' ? 'Inbound shipment entry' : 'Outbound shipment entry';
    }
    if (boys[0]) {
      defaults.assignedDeliveryBoy = boys[0]._id;
      defaults.relatedEmployee = boys[0]._id;
    }
    setEditing(null);
    setForm(defaults);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({
      ...row,
      sourceHub: row.sourceHub?._id || row.sourceHub,
      destinationHub: row.destinationHub?._id || row.destinationHub,
      assignedDeliveryBoy: row.assignedDeliveryBoy?._id || row.assignedDeliveryBoy,
      assignedHub: row.assignedHub?._id || row.assignedHub,
      type: row.type || shipmentType
    });
  }

  async function saveForm(event) {
    event.preventDefault();
    const payload = ['inbound', 'outbound'].includes(resourceType) ? { ...form, type: shipmentType } : form;
    await api(editing ? `/${apiResource}/${editing._id}` : `/${apiResource}`, {
      method: editing ? 'PATCH' : 'POST',
      body: JSON.stringify(payload)
    });
    setForm(null);
    setEditing(null);
    await loadRows();
  }

  async function removeRow(row) {
    if (!window.confirm(`Delete ${valueFor(row, columns[0])}?`)) return;
    await api(`/${apiResource}/${row._id}`, { method: 'DELETE' });
    await loadRows();
  }

  function exportCsv() {
    const header = columns.join(',');
    const body = filtered.map((row) => columns.map((column) => `"${String(valueFor(row, column)).replaceAll('"', '""')}"`).join(','));
    const blob = new Blob([[header, ...body].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title.toLowerCase().replaceAll(' ', '-')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>{title}</h1>
          <p>{filtered.length} records shown from {rows.length} database records</p>
        </div>
        <div className="actions">
          <button onClick={exportCsv} disabled={!filtered.length}><Download size={16} /> Export CSV</button>
          {canCrud && <button className="primary" onClick={openCreate}><Plus size={16} /> Add</button>}
        </div>
      </div>

      <article className="panel">
        <div className="filter-bar">
          <label className="search compact"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${title.toLowerCase()}...`} /></label>
          {filterOptions.map((option) => (
            <select key={option.field} value={filters[option.field] || ''} onChange={(event) => setFilters((prev) => ({ ...prev, [option.field]: event.target.value }))}>
              <option value="">All {option.field.replace(/([A-Z])/g, ' $1')}</option>
              {option.values.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          ))}
          {Object.values(filters).some(Boolean) && <button onClick={() => setFilters({})}>Clear</button>}
        </div>

        {loading && <div className="empty-state">Loading {title.toLowerCase()}...</div>}
        {error && <div className="empty-state">{error}</div>}
        {!loading && !error && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  {columns.map((column) => <th key={column}>{column.replace(/([A-Z])/g, ' $1')}</th>)}
                  {canCrud && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((row, index) => (
                  <tr key={row._id || index}>
                    <td>{index + 1}</td>
                    {columns.map((column) => {
                      const value = valueFor(row, column);
                      const isBadge = ['status', 'severity', 'attendanceStatus', 'isResolved'].includes(column);
                      return <td key={column}><span className={isBadge ? `badge ${String(value).toLowerCase().replaceAll(' ', '-')}` : ''}>{value}</span></td>;
                    })}
                    {canCrud && (
                      <td>
                        <div className="row-actions">
                          <button title="Edit" onClick={() => openEdit(row)}><Edit3 size={15} /></button>
                          <button title="Delete" onClick={() => removeRow(row)}><Trash2 size={15} /></button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {!filtered.length && <div className="empty-state">No matching records found.</div>}
          </div>
        )}
      </article>

      {canCrud && form && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={saveForm}>
            <div className="modal-head">
              <h2>{editing ? `Edit ${title}` : `Add ${title}`}</h2>
              <button type="button" onClick={() => { setForm(null); setEditing(null); }}><X size={18} /></button>
            </div>
            <div className="form-grid">
              {fields().map(([name, label, type, options]) => (
                <label key={name}>
                  {label}
                  {type === 'select' && <select value={form[name] || ''} onChange={(event) => setForm((prev) => ({ ...prev, [name]: event.target.value }))}>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select>}
                  {type === 'hub' && <select value={form[name] || ''} onChange={(event) => setForm((prev) => ({ ...prev, [name]: event.target.value }))}>{hubs.map((hub) => <option key={hub._id} value={hub._id}>{hub.name}</option>)}</select>}
                  {type === 'boy' && <select value={form[name] || ''} onChange={(event) => setForm((prev) => ({ ...prev, [name]: event.target.value }))}>{boys.map((boy) => <option key={boy._id} value={boy._id}>{boy.name}</option>)}</select>}
                  {!['select', 'hub', 'boy'].includes(type) && <input type={type} value={form[name] || ''} onChange={(event) => setForm((prev) => ({ ...prev, [name]: type === 'number' ? Number(event.target.value) : event.target.value }))} required />}
                </label>
              ))}
            </div>
            <div className="modal-actions">
              <button type="button" onClick={() => { setForm(null); setEditing(null); }}>Cancel</button>
              <button className="primary" type="submit">Save</button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

