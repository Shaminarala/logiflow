# LogiFlow API Documentation

Base URL: `http://localhost:5000/api`

All protected routes require:

```text
Authorization: Bearer <jwt>
```

## Auth

- `POST /auth/login` - login with email and password.
- `GET /auth/me` - current authenticated user.

## Dashboard

- `GET /dashboard/summary` - parcel totals, success rate, staff counts, alerts, and chart data inputs.

## Parcels

- `GET /parcels`
- `POST /parcels`
- `GET /parcels/:id`
- `PATCH /parcels/:id`
- `PATCH /parcels/:id/status`

Parcel status transitions are validated by the backend.

## Hubs

- `GET /hubs`
- `POST /hubs`
- `GET /hubs/:id`
- `PATCH /hubs/:id`

## Delivery Boys

- `GET /delivery-boys`
- `POST /delivery-boys`
- `GET /delivery-boys/:id`
- `PATCH /delivery-boys/:id`

## Shipments

- `GET /shipments?type=Inbound`
- `GET /shipments?type=Outbound`
- `POST /shipments`
- `POST /shipments/:id/scan`
- `POST /shipments/:id/dispatch`

The scan endpoint returns Valid, Invalid, Duplicate, or Wrong Hub.

## Attendance

- `GET /attendance`
- `POST /attendance`
- `PATCH /attendance/:id`

Duplicate employee/date records are prevented by a unique index.

## Reassignment

- `POST /reassignments/recommend`
- `POST /reassignments`
- `GET /reassignments`

Recommendations use attendance, employment status, workload, spare capacity, and area proximity.

## Payroll

- `GET /payroll`
- `POST /payroll`
- `PATCH /payroll/:id`

Payroll routes are restricted to Managers in this foundation.

## Reports and Alerts

- `GET /reports/:type`
- `GET /reports/:type?format=csv`
- `GET /alerts`
- `POST /alerts`
- `PATCH /alerts/:id`

