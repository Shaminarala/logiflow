import {
  AlertTriangle,
  BarChart3,
  Bell,
  Bike,
  Boxes,
  Building2,
  CalendarCheck,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Menu,
  Package,
  ReceiptIndianRupee,
  Repeat2,
  Search,
  Settings,
  UserRound
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const navItems = [
  ['/', 'Dashboard', LayoutDashboard, ['Manager', 'Team Leader', 'Delivery Boy', 'Vendor']],
  ['/parcels', 'Parcels', Package, ['Manager', 'Team Leader', 'Delivery Boy', 'Vendor']],
  ['/inbound', 'Inbound', Boxes, ['Manager', 'Team Leader']],
  ['/outbound', 'Outbound', Bike, ['Manager', 'Team Leader']],
  ['/hubs', 'Hubs', Building2, ['Manager', 'Team Leader']],
  ['/delivery-boys', 'Delivery Boys', UserRound, ['Manager', 'Team Leader']],
  ['/routes', 'Routes & Map', MapPinned, ['Manager', 'Team Leader', 'Delivery Boy']],
  ['/reassignment', 'Reassignment', Repeat2, ['Manager', 'Team Leader']],
  ['/attendance', 'Attendance', CalendarCheck, ['Manager', 'Team Leader', 'Delivery Boy']],
  ['/payroll', 'Payroll', ReceiptIndianRupee, ['Manager', 'Delivery Boy']],
  ['/analytics', 'Analytics', BarChart3, ['Manager', 'Team Leader']],
  ['/reports', 'Reports', ClipboardList, ['Manager', 'Team Leader']],
  ['/alerts', 'Alerts', AlertTriangle, ['Manager', 'Team Leader']],
  ['/settings', 'Settings', Settings, ['Manager']]
];

export default function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const visibleNav = navItems.filter((item) => item[3].includes(user.role));

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink className="brand brand-link" to="/landing">
          <div className="brand-mark">LF</div>
          <div>
            <strong>LogiFlow</strong>
            <span>Bike Delivery Network</span>
          </div>
        </NavLink>
        <nav>
          {visibleNav.map(([href, label, Icon]) => (
            <NavLink key={href} to={href} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')} end={href === '/'}>
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="operator-card">
          <div className="avatar">{user.name.charAt(0)}</div>
          <strong>{user.name}</strong>
          <span>{user.role}</span>
          <small>Surat Main Hub</small>
          <button onClick={logout}><LogOut size={16} /> Sign out</button>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <button className="icon-button"><Menu size={20} /></button>
          <label className="search"><Search size={16} /><input placeholder="Search anything..." /></label>
          <div className="topbar-meta">
            <span>Surat, Gujarat</span>
            <span>22 May 2025</span>
            <Bell size={18} />
            <strong>{user.role}</strong>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}

