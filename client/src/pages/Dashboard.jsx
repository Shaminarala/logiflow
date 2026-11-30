import { useEffect, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertCircle, Bike, CheckCircle2, Package, Timer, Users } from 'lucide-react';
import { MapContainer, Marker, Polyline, Popup, TileLayer } from 'react-leaflet';
import { api } from '../services/api.js';

const colors = ['#e11d2f', '#111827', '#f59e0b', '#16a34a', '#6b7280'];
const mapStops = [
  [21.197, 72.796, 'Adajan Hub'],
  [21.141, 72.77, 'Vesu Hub'],
  [21.223, 72.832, 'Katargam Hub'],
  [21.191, 72.775, 'Pal Hub']
];

export default function Dashboard({ analyticsMode = false }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/dashboard/summary').then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <section className="page"><div className="empty-state">{error}</div></section>;
  if (!data) return <section className="page"><div className="empty-state">Loading dashboard...</div></section>;

  const cards = [
    ['Total Parcels', data.cards.totalParcels, Package, 'up'],
    ['Delivered', data.cards.delivered, CheckCircle2, 'up'],
    ['Bike Riders In Transit', data.cards.inTransit, Bike, 'up'],
    ['Pending', data.cards.pending, Timer, 'warn'],
    ['Undelivered', data.cards.undelivered, AlertCircle, 'down'],
    ['Active Boys', data.cards.activeDeliveryBoys, Users, 'up']
  ];
  const pieData = Object.entries(data.statusCounts).map(([name, value]) => ({ name, value }));
  const trendData = ['16 May', '17 May', '18 May', '19 May', '20 May', '21 May', '22 May'].map((day, index) => ({
    day,
    delivered: Math.max(data.cards.delivered - (6 - index) * 8, 0),
    failed: Math.max(data.cards.undelivered + index, 0)
  }));

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>{analyticsMode ? 'Analytics' : 'Dashboard'}</h1>
          <p>{analyticsMode ? 'Database-driven logistics insights' : "Overview of today's logistics operations"}</p>
        </div>
      </div>

      <div className="metric-grid">
        {cards.map(([label, value, Icon, tone]) => (
          <article className="metric-card" key={label}>
            <div className={`metric-icon ${tone}`}><Icon size={22} /></div>
            <span>{label}</span>
            <strong>{value}</strong>
            <small>{label === 'Undelivered' ? 'Needs action' : 'From live records'}</small>
          </article>
        ))}
      </div>

      <div className="dashboard-grid">
        <article className="panel wide">
          <h2>Delivery Performance</h2>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8eef7" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="delivered" stroke="#16a34a" fill="#dcfce7" />
              <Area type="monotone" dataKey="failed" stroke="#e11d2f" fill="#fee2e2" />
            </AreaChart>
          </ResponsiveContainer>
        </article>

        <article className="panel">
          <h2>Parcels by Status</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88}>
                {pieData.map((entry, index) => <Cell key={entry.name} fill={colors[index % colors.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <strong className="panel-total">Success rate: {data.cards.successRate}%</strong>
        </article>

        <article className="panel">
          <h2>Hub Performance</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={[
              { hub: 'Adajan', score: 91 },
              { hub: 'Vesu', score: 88 },
              { hub: 'Katargam', score: 85 },
              { hub: 'Udhna', score: 82 }
            ]}>
              <XAxis dataKey="hub" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="score" fill="#e11d2f" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article className="panel wide">
          <h2>Alerts & Notifications</h2>
          <div className="alert-row">
            {data.recentAlerts.map((alert) => (
              <div className="alert-card" key={alert._id}>
                <strong>{alert.title}</strong>
                <span>{alert.description}</span>
                <small>{alert.severity}</small>
              </div>
            ))}
          </div>
        </article>

        <article className="panel wide map-panel">
          <h2>Surat Delivery Map</h2>
          <MapContainer center={[21.18, 72.8]} zoom={12} scrollWheelZoom={false} className="dashboard-map">
            <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Polyline positions={mapStops.map(([lat, lng]) => [lat, lng])} color="#e11d2f" />
            {mapStops.map(([lat, lng, label]) => (
              <Marker key={label} position={[lat, lng]}>
                <Popup>{label}</Popup>
              </Marker>
            ))}
          </MapContainer>
        </article>

        <article className="panel">
          <h2>Today Summary</h2>
          <div className="summary-list">
            <div><span>Inbound</span><strong>{data.cards.inboundToday}</strong></div>
            <div><span>Outbound</span><strong>{data.cards.outboundToday}</strong></div>
            <div><span>Active Hubs</span><strong>{data.cards.activeHubs}</strong></div>
            <div><span>Absent Boys</span><strong>{data.cards.absentDeliveryBoys}</strong></div>
          </div>
        </article>
      </div>
    </section>
  );
}

