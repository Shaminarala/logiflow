import { useEffect, useMemo, useState } from 'react';
import { Bike, MapPinned, PackageCheck, ReceiptIndianRupee, Search } from 'lucide-react';
import { api } from '../services/api.js';

function money(value = 0) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
}

export default function DeliveryBoysDashboard() {
  const [profiles, setProfiles] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/delivery-boys/dashboard')
      .then((data) => {
        setProfiles(data.profiles || []);
        setSelectedId(data.profiles?.[0]?.employee?._id || '');
      })
      .catch((err) => setError(err.message));
  }, []);

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return profiles.filter(({ employee }) => JSON.stringify(employee).toLowerCase().includes(term));
  }, [profiles, search]);

  const selected = profiles.find((profile) => profile.employee._id === selectedId) || filtered[0] || profiles[0];
  const totals = profiles.reduce((sum, profile) => ({
    riders: sum.riders + 1,
    delivered: sum.delivered + profile.stats.delivered,
    active: sum.active + profile.stats.active,
    payroll: sum.payroll + (profile.payroll?.totalPay || 0)
  }), { riders: 0, delivered: 0, active: 0, payroll: 0 });

  if (error) return <section className="page"><div className="empty-state">{error}</div></section>;
  if (!profiles.length) return <section className="page"><div className="empty-state">Loading delivery boy dashboard...</div></section>;

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Delivery Boys Dashboard</h1>
          <p>Rider profiles, daily route, payroll, workload, and performance</p>
        </div>
      </div>

      <div className="metric-grid rider-metrics">
        <article className="metric-card"><div className="metric-icon"><Bike size={22} /></div><span>Total Riders</span><strong>{totals.riders}</strong><small>Active delivery team</small></article>
        <article className="metric-card"><div className="metric-icon up"><PackageCheck size={22} /></div><span>Delivered</span><strong>{totals.delivered}</strong><small>This month</small></article>
        <article className="metric-card"><div className="metric-icon warn"><MapPinned size={22} /></div><span>Active Load</span><strong>{totals.active}</strong><small>Pending rider work</small></article>
        <article className="metric-card"><div className="metric-icon down"><ReceiptIndianRupee size={22} /></div><span>Payroll</span><strong>{money(totals.payroll)}</strong><small>May 2025 payout</small></article>
      </div>

      <div className="rider-dashboard-grid">
        <article className="panel rider-roster">
          <div className="table-toolbar">
            <label className="search compact"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search rider..." /></label>
          </div>
          <div className="rider-card-list">
            {filtered.map((profile) => (
              <button className={profile.employee._id === selected?.employee._id ? 'rider-card active' : 'rider-card'} key={profile.employee._id} onClick={() => setSelectedId(profile.employee._id)}>
                <img src={profile.employee.profilePhoto || '/assets/delivery-boy-profile.png'} alt={profile.employee.name} />
                <span>
                  <strong>{profile.employee.name}</strong>
                  <small>{profile.employee.employeeId} - {profile.employee.area}</small>
                  <em>{profile.employee.attendanceStatus}</em>
                </span>
              </button>
            ))}
          </div>
        </article>

        {selected && (
          <div className="rider-detail-grid">
            <article className="panel rider-profile">
              <img src={selected.employee.profilePhoto || '/assets/delivery-boy-profile.png'} alt={selected.employee.name} />
              <div>
                <h2>{selected.employee.name}</h2>
                <p>{selected.employee.employeeId} - {selected.employee.assignedHub?.name || 'Assigned Hub'}</p>
                <div className="profile-tags">
                  <span>{selected.employee.attendanceStatus}</span>
                  <span>{selected.employee.vehicleType || 'Bike'}</span>
                  <span>{selected.employee.vehicleNumber}</span>
                </div>
              </div>
            </article>

            <article className="panel">
              <h2>Performance</h2>
              <div className="summary-list">
                <div><span>Assigned Parcels</span><strong>{selected.stats.assigned}</strong></div>
                <div><span>Delivered</span><strong>{selected.stats.delivered}</strong></div>
                <div><span>Failed</span><strong>{selected.stats.failed}</strong></div>
                <div><span>Success Rate</span><strong>{selected.stats.successRate}%</strong></div>
              </div>
            </article>

            <article className="panel">
              <h2>Payroll</h2>
              <div className="summary-list">
                <div><span>Base Pay</span><strong>{money(selected.payroll?.basePay)}</strong></div>
                <div><span>Incentives</span><strong>{money(selected.payroll?.incentives)}</strong></div>
                <div><span>Bonus</span><strong>{money(selected.payroll?.bonuses)}</strong></div>
                <div><span>Net Pay</span><strong>{money(selected.payroll?.totalPay)}</strong></div>
              </div>
            </article>

            <article className="panel wide">
              <h2>Today Route</h2>
              <div className="route-summary">
                <div><MapPinned size={20} /><strong>{selected.todayRoute.routeCode}</strong><span>{selected.todayRoute.distanceKm} km</span><span>{selected.todayRoute.estimatedTime}</span></div>
                <ol>
                  {selected.todayRoute.stops.map((stop) => <li key={stop}>{stop}</li>)}
                </ol>
              </div>
            </article>

            <article className="panel">
              <h2>Daily Working</h2>
              <div className="summary-list">
                <div><span>Current Load</span><strong>{selected.stats.active}</strong></div>
                <div><span>Load Percent</span><strong>{selected.stats.currentLoadPercent}%</strong></div>
                <div><span>Avg / Day</span><strong>{selected.stats.averagePerDay}</strong></div>
                <div><span>Attendance</span><strong>{selected.employee.attendanceStatus}</strong></div>
              </div>
            </article>

            <article className="panel wide">
              <h2>Recent Assigned Parcels</h2>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Tracking ID</th><th>Customer</th><th>Area</th><th>Status</th></tr></thead>
                  <tbody>
                    {selected.recentParcels.map((parcel) => (
                      <tr key={parcel._id}><td>{parcel.trackingId}</td><td>{parcel.customerName}</td><td>{parcel.area}</td><td><span className={`badge ${parcel.status.toLowerCase().replaceAll(' ', '-')}`}>{parcel.status}</span></td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>

            <article className="panel">
              <h2>Quick Info</h2>
              <div className="summary-list">
                <div><span>Phone</span><strong>{selected.employee.phone}</strong></div>
                <div><span>Email</span><strong>{selected.employee.email}</strong></div>
                <div><span>Area</span><strong>{selected.employee.area}</strong></div>
                <div><span>Capacity</span><strong>{selected.employee.capacity}</strong></div>
              </div>
            </article>
          </div>
        )}
      </div>
    </section>
  );
}

