# LogiFlow - Last Mile Logistics Management System

LogiFlow is a MERN stack college project for managing last-mile logistics operations in Surat, Gujarat. It includes role-based login, dashboard statistics, parcels, inbound and outbound shipments, hubs, delivery boys, attendance, payroll, alerts, reports, and a parcel reassignment workflow.

## Stack

- Frontend: React, JavaScript, Vite, Recharts, React Router, Leaflet
- Backend: Node.js, Express.js, JWT, bcryptjs
- Database: MongoDB with Mongoose
- API style: REST JSON

## Project Structure

```text
logiflow/
  client/     React frontend
  server/     Express API and Mongoose models
  docs/       API and schema notes
```

## Prerequisites

Use PowerShell or the VS Code terminal.

```powershell
node --version
npm --version
mongod --version
```

Install Node.js LTS if `node` is missing. Install MongoDB Community Server or use MongoDB Atlas if `mongod` is missing.

## Setup

```powershell
cd C:\Users\acer\OneDrive\Pictures\Documents\demo\logiflow
Copy-Item .env.example server\.env
Copy-Item client\.env.example client\.env
npm run install:all
```

Edit `server\.env`, set a long `JWT_SECRET`, and choose your own local demo passwords:

```text
SEED_MANAGER_EMAIL=manager@logiflow.test
SEED_MANAGER_PASSWORD=choose-a-local-demo-password
SEED_TEAM_LEAD_PASSWORD=choose-a-local-team-lead-password
SEED_VENDOR_PASSWORD=choose-a-local-vendor-password
```

## Seed Demo Data

Make sure MongoDB is running, then:

```powershell
npm run seed
```

The seed is designed to update demo records by unique IDs instead of deleting your database.

## Run Locally

```powershell
npm run dev
```

Open:

- Frontend: `http://localhost:5173`
- Backend health check: `http://localhost:5000/api/health`

## Demo Login

After seeding:

- Email: `manager@logiflow.test`
- Password: the value you set for `SEED_MANAGER_PASSWORD` in `server\.env`

Never commit `server\.env` or real login credentials to a public repository.

## Core Demo Workflows

1. Login as Manager.
2. Review dashboard cards and charts generated from MongoDB records.
3. Open Parcels, Hubs, Delivery Boys, Attendance, Payroll, Alerts, and Reports.
4. Use Reassignment to select absent demo delivery boy Amit Patel and view recommended replacement delivery boys.
5. Use Routes & Map to view Surat demo hubs and route visualization.

## Payroll Formula

```text
Total Pay = Base Pay + Delivery Incentives + Bonuses - Deductions
```

This is a demonstration formula and not a real company salary policy.

## Testing

```powershell
npm test
npm run check
```

`npm test` verifies the reassignment scoring and payroll formula. Full API testing requires MongoDB and installed dependencies.

## Important Limits

This first implementation is a functional MERN foundation for a BCA final project. It has real models, seeded data, protected routes, dashboard aggregation, and reusable frontend screens. Some workflows, such as full create/edit modals for every module and advanced route optimization, are intentionally simple and should be extended phase by phase.

