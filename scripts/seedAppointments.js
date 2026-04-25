/**
 * Seed Appointments
 * Run: node scripts/seedAppointments.js
 */
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

if (!admin.apps.length) {
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
}

const db = admin.firestore();

const appointments = [
  {
    employeeId: 'EMP001',
    type: 'General Physician',
    doctorName: 'Dr. Sarah Williams',
    clinicName: 'City Health Clinic',
    address: '123 Main Street, Downtown, New York, NY 10001',
    date: '2025-06-15',
    time: '10:00 AM',
    notes: 'Annual health checkup',
    status: 'upcoming',
  },
  {
    employeeId: 'EMP001',
    type: 'Cardiology',
    doctorName: 'Dr. James Carter',
    clinicName: 'Heart Care Center',
    address: '456 Park Avenue, Midtown, New York, NY 10022',
    date: '2025-06-20',
    time: '02:30 PM',
    notes: 'Follow-up on BP readings',
    status: 'upcoming',
  },
  {
    employeeId: 'EMP002',
    type: 'Dental',
    doctorName: 'Dr. Emily Chen',
    clinicName: 'Smile Dental Clinic',
    address: '789 Broadway, New York, NY 10003',
    date: '2025-06-18',
    time: '11:00 AM',
    notes: '',
    status: 'upcoming',
  },
];

async function seed() {
  console.log('Seeding appointments...\n');
  for (const appt of appointments) {
    await db.collection('appointments').add({
      ...appt,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    console.log(`Added: ${appt.type} for ${appt.employeeId} on ${appt.date}`);
  }
  console.log('\nDone!');
  process.exit(0);
}

seed().catch(err => {
  console.error('Failed:', err.message);
  process.exit(1);
});
