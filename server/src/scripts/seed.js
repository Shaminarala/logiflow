import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Hub } from '../models/Hub.js';
import { Employee } from '../models/Employee.js';
import { Parcel } from '../models/Parcel.js';
import { Shipment } from '../models/Shipment.js';
import { Attendance } from '../models/Attendance.js';
import { Payroll } from '../models/Payroll.js';
import { Alert } from '../models/Alert.js';
import { calculatePayroll } from '../services/payrollService.js';

const today = '2025-05-22';

async function upsert(Model, query, body) {
  return Model.findOneAndUpdate(query, body, { upsert: true, new: true, setDefaultsOnInsert: true });
}

async function dropLegacyIndex(Model, indexName) {
  try {
    const indexes = await Model.collection.indexes();
    if (indexes.some((index) => index.name === indexName)) {
      await Model.collection.dropIndex(indexName);
      console.log(`Dropped legacy index ${Model.collection.name}.${indexName}`);
    }
  } catch (error) {
    if (error.codeName !== 'IndexNotFound') throw error;
  }
}

async function seed() {
  await connectDB();
  await Promise.all([Hub, Employee, Parcel, Shipment, Attendance, Payroll, Alert, User].map((Model) => dropLegacyIndex(Model, 'id_1')));

  const hubs = {};
  for (const hub of [
    ['HUB-ADJ-001', 'Adajan Hub', 'Adajan', '395009', 20000, 21.197, 72.796],
    ['HUB-VES-001', 'Vesu Hub', 'Vesu', '395007', 16000, 21.141, 72.770],
    ['HUB-KAT-001', 'Katargam Hub', 'Katargam', '395004', 14000, 21.223, 72.832],
    ['HUB-UDH-001', 'Udhna Hub', 'Udhna', '394210', 12000, 21.170, 72.839],
    ['HUB-PAL-001', 'Pal Hub', 'Pal', '395009', 10000, 21.191, 72.775]
  ]) {
    hubs[hub[1]] = await upsert(
      Hub,
      { hubId: hub[0] },
      {
        hubId: hub[0],
        name: hub[1],
        address: `${hub[2]} logistics center, Surat, Gujarat`,
        area: hub[2],
        pinCode: hub[3],
        contactNumber: '9876543210',
        managerName: hub[1] === 'Adajan Hub' ? 'Mahesh Chauhan' : 'Rohit Sharma',
        capacity: hub[4],
        coordinates: { lat: hub[5], lng: hub[6] },
        status: 'Active'
      }
    );
  }

  const managerPassword = process.env.SEED_MANAGER_PASSWORD;
  const teamLeadPassword = process.env.SEED_TEAM_LEAD_PASSWORD;
  const vendorPassword = process.env.SEED_VENDOR_PASSWORD;
  if (!managerPassword || !teamLeadPassword || !vendorPassword) {
    throw new Error('Set SEED_MANAGER_PASSWORD, SEED_TEAM_LEAD_PASSWORD, and SEED_VENDOR_PASSWORD in server/.env before seeding.');
  }
  const managerHash = await User.hashPassword(managerPassword);
  const manager = await upsert(
    User,
    { email: process.env.SEED_MANAGER_EMAIL || 'manager@logiflow.test' },
    {
      name: 'Rohit Sharma',
      email: process.env.SEED_MANAGER_EMAIL || 'manager@logiflow.test',
      passwordHash: managerHash,
      role: 'Manager',
      hub: hubs['Adajan Hub']._id,
      status: 'Active'
    }
  );

  const employees = {};
  for (const employee of [
    ['DB-1024', 'Amit Patel', 'amit.patel@logiflow.test', 'Adajan', 'GJ05 JK 1234', 'Absent', 40],
    ['DB-1025', 'Rahul Patil', 'rahul.patil@logiflow.test', 'Adajan', 'GJ05 JK 1234', 'Present', 40],
    ['DB-1026', 'Imran Shaikh', 'imran.shaikh@logiflow.test', 'Adajan', 'GJ05 CD 5678', 'Present', 40],
    ['DB-1027', 'Mayur Patel', 'mayur.patel@logiflow.test', 'Pal', 'GJ05 EF 9012', 'Present', 40],
    ['DB-1028', 'Suresh Solanki', 'suresh.solanki@logiflow.test', 'Katargam', 'GJ05 GH 3456', 'Present', 40],
    ['DB-1029', 'Akash Yadav', 'akash.yadav@logiflow.test', 'Udhna', 'GJ05 IJ 7890', 'Present', 38],
    ['DB-1030', 'Jignesh Shah', 'jignesh.shah@logiflow.test', 'Vesu', 'GJ05 KL 2468', 'Present', 42],
    ['DB-1031', 'Rajesh Kumar', 'rajesh.kumar@logiflow.test', 'Katargam', 'GJ05 MN 1357', 'Present', 40],
    ['DB-1032', 'Nilesh Parmar', 'nilesh.parmar@logiflow.test', 'Adajan', 'GJ05 OP 9876', 'On Leave', 35],
    ['DB-1033', 'Ketan Chauhan', 'ketan.chauhan@logiflow.test', 'Pal', 'GJ05 QR 4321', 'Present', 40]
  ]) {
    const hubByArea = {
      Adajan: hubs['Adajan Hub'],
      Pal: hubs['Pal Hub'],
      Katargam: hubs['Katargam Hub'],
      Vesu: hubs['Vesu Hub'],
      Udhna: hubs['Udhna Hub']
    };
    const hub = hubByArea[employee[3]] || hubs['Adajan Hub'];
    employees[employee[1]] = await upsert(
      Employee,
      { employeeId: employee[0] },
      {
        employeeId: employee[0],
        name: employee[1],
        phone: '9876543210',
        email: employee[2],
        assignedHub: hub._id,
        area: employee[3],
        vehicleNumber: employee[4],
        attendanceStatus: employee[5],
        capacity: employee[6],
        profilePhoto: '/assets/delivery-boy-profile.png',
        employmentStatus: 'Active'
      }
    );
  }

  for (const employee of Object.values(employees)) {
    await upsert(Attendance, { employee: employee._id, date: today }, {
      employee: employee._id,
      hub: employee.assignedHub,
      date: today,
      status: employee.attendanceStatus,
      checkIn: employee.attendanceStatus === 'Present' ? '08:30' : '',
      remarks: employee.attendanceStatus === 'Absent' ? 'Demo absence for reassignment workflow' : 'Demo attendance',
      recordedBy: manager._id
    });
  }

  const customerNames = [
    'Rahul Patel', 'Jignesh Shah', 'Mehul Desai', 'Nilesh Parmar', 'Harshil Trivedi',
    'Dhaval Shah', 'Ketan Chauhan', 'Jayesh More', 'Vivek Gupta', 'Bhavin Joshi',
    'Hetal Desai', 'Pooja Singh', 'Rakesh Shah', 'Nirali Mehta', 'Jigar Mehta',
    'Komal Patel', 'Aarav Mehta', 'Ankit Jain', 'Mitali Shah', 'Prakash Solanki'
  ];
  const areas = ['Adajan', 'Vesu', 'Pandesara', 'Katargam', 'Rander', 'Udhna', 'Varachha', 'Pal', 'Athwa', 'Bharthana'];
  const pinCodes = ['395009', '395007', '394221', '395004', '395005', '394210', '395006', '395009', '395001', '395017'];
  const statuses = ['Delivered', 'Delivered', 'Delivered', 'In Transit', 'Pending', 'Out for Delivery', 'Failed Delivery', 'Returned'];
  const deliveryBoyNames = Object.keys(employees);
  const parcelRows = Array.from({ length: 96 }, (_, index) => {
    const area = areas[index % areas.length];
    const assignedName = index % 11 === 0 ? 'Amit Patel' : deliveryBoyNames[index % deliveryBoyNames.length];
    return {
      trackingId: `LGS${String(10001 + index).padStart(5, '0')}`,
      customerName: customerNames[index % customerNames.length],
      area,
      pinCode: pinCodes[index % pinCodes.length],
      status: statuses[index % statuses.length],
      assignedName,
      phone: `98765${String(10000 + index).slice(-5)}`,
      weightKg: Number((0.5 + (index % 8) * 0.35).toFixed(2))
    };
  });

  for (const [index, row] of parcelRows.entries()) {
    const destinationHub = row.area === 'Vesu'
      ? hubs['Vesu Hub']._id
      : row.area === 'Katargam'
        ? hubs['Katargam Hub']._id
        : row.area === 'Udhna'
          ? hubs['Udhna Hub']._id
          : row.area === 'Pal'
            ? hubs['Pal Hub']._id
            : hubs['Adajan Hub']._id;

    await upsert(
      Parcel,
      { trackingId: row.trackingId },
      {
        trackingId: row.trackingId,
        customerName: row.customerName,
        customerPhone: row.phone,
        deliveryAddress: `${row.area} area, Surat, Gujarat`,
        area: row.area,
        pinCode: row.pinCode,
        description: index % 4 === 0 ? 'Textile parcel' : index % 4 === 1 ? 'Electronics packet' : index % 4 === 2 ? 'Documents' : 'General parcel',
        weightKg: row.weightKg,
        vendor: index % 3 === 0 ? 'Surat Textile Vendor' : 'Demo Vendor',
        sourceHub: hubs['Adajan Hub']._id,
        destinationHub,
        assignedDeliveryBoy: employees[row.assignedName]._id,
        expectedDeliveryDate: new Date(`2025-05-${String(16 + (index % 7)).padStart(2, '0')}`),
        status: row.status,
        deliveryAttemptCount: row.status === 'Failed Delivery' ? 1 : 0,
        failureReason: row.status === 'Failed Delivery' ? 'Customer unavailable' : '',
        statusHistory: [{ status: row.status, note: 'Seeded demo status', changedBy: manager._id }]
      }
    );
  }

  const tlPassword = await User.hashPassword(teamLeadPassword);
  await upsert(User, { email: 'tl.adajan@logiflow.test' }, {
    name: 'Mahesh Chauhan',
    email: 'tl.adajan@logiflow.test',
    passwordHash: tlPassword,
    role: 'Team Leader',
    hub: hubs['Adajan Hub']._id,
    status: 'Active'
  });

  const vendorHash = await User.hashPassword(vendorPassword);
  await upsert(User, { email: 'vendor@logiflow.test' }, {
    name: 'Surat Textile Vendor',
    email: 'vendor@logiflow.test',
    passwordHash: vendorHash,
    role: 'Vendor',
    hub: hubs['Adajan Hub']._id,
    status: 'Active'
  });

  const shipmentRows = [
    ['INB-2025-05-001', 'Inbound', 'Vesu Hub', 'Adajan Hub', 'GJ05 AB 1234', 'Mahesh Chauhan', 'Processing'],
    ['INB-2025-05-002', 'Inbound', 'Katargam Hub', 'Adajan Hub', 'GJ05 CD 5678', 'Ramesh Bhai', 'Completed'],
    ['INB-2025-05-003', 'Inbound', 'Udhna Hub', 'Pal Hub', 'GJ05 EF 9012', 'Nitin Patel', 'Received'],
    ['INB-2025-05-004', 'Inbound', 'Pal Hub', 'Vesu Hub', 'GJ05 GH 3456', 'Harish Shah', 'Processing'],
    ['OUT-2025-05-001', 'Outbound', 'Adajan Hub', 'Vesu Hub', 'GJ05 XY 5678', 'Ramesh Bhai', 'Dispatched'],
    ['OUT-2025-05-002', 'Outbound', 'Adajan Hub', 'Katargam Hub', 'GJ05 CD 9101', 'Haresh Desai', 'Completed'],
    ['OUT-2025-05-003', 'Outbound', 'Pal Hub', 'Udhna Hub', 'GJ05 EF 1122', 'Pravin Shah', 'Processing'],
    ['OUT-2025-05-004', 'Outbound', 'Vesu Hub', 'Adajan Hub', 'GJ05 GH 3344', 'Nitin Patel', 'Dispatched']
  ];
  let shipment = null;
  for (const row of shipmentRows) {
    shipment = await upsert(
      Shipment,
      { shipmentId: row[0] },
      {
        shipmentId: row[0],
        type: row[1],
        sourceHub: hubs[row[2]]._id,
        destinationHub: hubs[row[3]]._id,
        vehicleNumber: row[4],
        driverName: row[5],
        status: row[6],
        handledBy: manager._id,
        remarks: `${row[1]} demo movement for ${row[3]}`
      }
    );
  }

  const alertRows = [
    ['ALT-ABSENT-001', 'Delivery Boy Absent', 'Amit Patel is absent and has pending parcels assigned.', 'Critical', 'Attendance', 'Amit Patel', 'Adajan Hub'],
    ['ALT-PENDING-001', 'High Pending Parcels', 'Adajan Hub has a higher than normal pending parcel count.', 'High', 'Operations', 'Rahul Patil', 'Adajan Hub'],
    ['ALT-WRONG-001', 'Wrong Hub Scan', 'A parcel scan was detected for the wrong destination hub.', 'Medium', 'Inbound', 'Imran Shaikh', 'Vesu Hub'],
    ['ALT-CAPACITY-001', 'Hub Capacity Warning', 'Katargam Hub is approaching configured storage capacity.', 'High', 'Hub', 'Suresh Solanki', 'Katargam Hub'],
    ['ALT-DELAY-001', 'Delayed Shipment', 'Outbound shipment OUT-2025-05-003 is still processing.', 'Medium', 'Transport', 'Ketan Chauhan', 'Pal Hub'],
    ['ALT-PERF-001', 'Low Delivery Performance', 'One route has repeated failed delivery attempts today.', 'Low', 'Performance', 'Amit Patel', 'Adajan Hub']
  ];
  for (const alert of alertRows) {
    const relatedHub = hubs[alert[6]] || hubs['Adajan Hub'];
    const relatedEmployee = employees[alert[5]] || employees['Rahul Patil'];
    await upsert(Alert, { alertId: alert[0] }, {
      alertId: alert[0],
      title: alert[1],
      description: alert[2],
      severity: alert[3],
      type: alert[4],
      relatedHub: relatedHub._id,
      relatedEmployee: relatedEmployee._id,
      isRead: false,
      isResolved: false
    });
  }

  for (const employee of Object.values(employees)) {
    const deliveredCount = await Parcel.countDocuments({ assignedDeliveryBoy: employee._id, status: 'Delivered' });
    const incentives = deliveredCount * 60;
    const totalPay = calculatePayroll({ basePay: employee.baseSalary, incentives, bonuses: 1500, deductions: 200 });
    await upsert(Payroll, { employee: employee._id, period: '2025-05' }, {
      employee: employee._id,
      period: '2025-05',
      basePay: employee.baseSalary,
      incentives,
      bonuses: 1500,
      deductions: 200,
      totalPay,
      status: 'Pending',
      remarks: 'Demo payroll formula: Base + incentives + bonus - deductions'
    });
  }

  console.log('Seed completed.');
  console.log(`Manager login: ${manager.email}`);
  console.log('Manager password: configured in server/.env');
  console.log(`Example shipment: ${shipment.shipmentId}`);
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});

