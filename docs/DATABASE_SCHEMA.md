# Database Schema

## Collections

- `users`: authentication, role, status, linked hub or employee.
- `hubs`: Surat hub data, capacity, coordinates, manager contact.
- `employees`: team leaders and delivery boys, hub, area, vehicle, attendance status, salary basis.
- `parcels`: tracking ID, customer demo fields, source/destination hub, assigned delivery boy, status, history.
- `shipments`: inbound/outbound movement records, scanned parcels, dispatch and receive timestamps.
- `attendances`: employee/date status records with duplicate prevention.
- `payrolls`: monthly payroll record using the demo formula.
- `reassignments`: absent employee, parcels, split assignments, responsible user.
- `alerts`: operational alerts with severity and related records.
- `auditlogs`: sensitive operation history.

## Key Indexes

- `users.email` unique
- `hubs.hubId` unique
- `employees.employeeId` unique
- `parcels.trackingId` unique and text-searchable with customer fields
- `shipments.shipmentId` unique
- `attendances.employee + date` unique
- `payrolls.employee + period` unique
- `alerts.alertId` unique

## Capacity Rule

Hub capacity should count parcels physically or operationally held by the hub: `Pending`, `In Transit`, `Out for Delivery`, and `Failed Delivery`. Delivered, Cancelled, and Returned parcels should not count toward active capacity in future capacity dashboards.

