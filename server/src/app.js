import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import parcelRoutes from './routes/parcel.routes.js';
import hubRoutes from './routes/hub.routes.js';
import deliveryBoyRoutes from './routes/deliveryBoy.routes.js';
import attendanceRoutes from './routes/attendance.routes.js';
import reassignmentRoutes from './routes/reassignment.routes.js';
import shipmentRoutes from './routes/shipment.routes.js';
import payrollRoutes from './routes/payroll.routes.js';
import alertRoutes from './routes/alert.routes.js';
import reportRoutes from './routes/report.routes.js';

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.clientOrigins, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));

app.get('/api/health', (req, res) => res.json({ success: true, name: 'LogiFlow API' }));
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/parcels', parcelRoutes);
app.use('/api/hubs', hubRoutes);
app.use('/api/delivery-boys', deliveryBoyRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/reassignments', reassignmentRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/payroll', payrollRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/reports', reportRoutes);

app.use(notFound);
app.use(errorHandler);

