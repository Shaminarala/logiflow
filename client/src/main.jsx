import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import AppLayout from './components/AppLayout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ResourcePage from './pages/ResourcePage.jsx';
import Login from './pages/Login.jsx';
import Reassignment from './pages/Reassignment.jsx';
import RoutesMap from './pages/RoutesMap.jsx';
import DeliveryBoysDashboard from './pages/DeliveryBoysDashboard.jsx';
import PayrollDashboard from './pages/PayrollDashboard.jsx';
import Landing from './pages/Landing.jsx';
import './styles/app.css';

function ProtectedApp() {
  const { user, loading } = useAuth();
  if (loading) return <div className="boot">Loading LogiFlow...</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/parcels" element={<ResourcePage title="Parcels" endpoint="/parcels?limit=100" resourceType="parcels" columns={['trackingId', 'customerName', 'area', 'pinCode', 'status']} />} />
        <Route path="/inbound" element={<ResourcePage title="Inbound" endpoint="/shipments?type=Inbound" resourceType="inbound" columns={['shipmentId', 'sourceHub', 'destinationHub', 'vehicleNumber', 'driverName', 'status', 'createdAt']} />} />
        <Route path="/outbound" element={<ResourcePage title="Outbound" endpoint="/shipments?type=Outbound" resourceType="outbound" columns={['shipmentId', 'sourceHub', 'destinationHub', 'vehicleNumber', 'driverName', 'status', 'createdAt']} />} />
        <Route path="/hubs" element={<ResourcePage title="Hubs" endpoint="/hubs?limit=100" resourceType="hubs" columns={['hubId', 'name', 'area', 'pinCode', 'status']} />} />
        <Route path="/delivery-boys" element={<DeliveryBoysDashboard />} />
        <Route path="/routes" element={<RoutesMap />} />
        <Route path="/reassignment" element={<Reassignment />} />
        <Route path="/attendance" element={<ResourcePage title="Attendance" endpoint="/attendance?limit=100" columns={['employee', 'date', 'status', 'checkIn', 'remarks']} />} />
        <Route path="/payroll" element={<PayrollDashboard />} />
        <Route path="/analytics" element={<Dashboard analyticsMode />} />
        <Route path="/reports" element={<ResourcePage title="Reports" endpoint="/reports/parcels" columns={['trackingId', 'customerName', 'area', 'status']} />} />
        <Route path="/alerts" element={<ResourcePage title="Alerts" endpoint="/alerts?limit=100" resourceType="alerts" columns={['alertId', 'title', 'severity', 'isResolved']} />} />
        <Route path="/settings" element={<ResourcePage title="Users & Settings" endpoint="/auth/me" columns={['name', 'email', 'role', 'status']} />} />
      </Routes>
    </AppLayout>
  );
}

function Root() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/landing" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/*" element={<ProtectedApp />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<Root />);

