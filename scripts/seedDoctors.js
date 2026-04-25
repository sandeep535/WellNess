/**
 * Seed Doctors
 * Run: node scripts/seedDoctors.js
 */
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

if (!admin.apps.length) {
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
}

const db = admin.firestore();

const doctors = [
  { id: 'DOC001', name: 'Dr. Sarah Williams',  designation: 'General Physician',      specialization: 'General Physician', clinicName: 'City Health Clinic',    address: '123 Main Street, Downtown, New York', phone: '9876540001' },
  { id: 'DOC002', name: 'Dr. James Carter',    designation: 'Cardiologist',            specialization: 'Cardiology',       clinicName: 'Heart Care Center',     address: '456 Park Avenue, Midtown, New York',  phone: '9876540002' },
  { id: 'DOC003', name: 'Dr. Emily Chen',      designation: 'Dental Surgeon',          specialization: 'Dental',           clinicName: 'Smile Dental Clinic',   address: '789 Broadway, New York',              phone: '9876540003' },
  { id: 'DOC004', name: 'Dr. Robert Singh',    designation: 'Ophthalmologist',         specialization: 'Eye Checkup',      clinicName: 'Vision Eye Care',       address: '321 5th Avenue, New York',            phone: '9876540004' },
  { id: 'DOC005', name: 'Dr. Priya Sharma',    designation: 'Physiotherapist',         specialization: 'Physiotherapy',    clinicName: 'Active Physio Center',  address: '654 Lexington Ave, New York',         phone: '9876540005' },
  { id: 'DOC006', name: 'Dr. Michael Brown',   designation: 'Nutritionist',            specialization: 'Nutrition',        clinicName: 'Wellness Nutrition Hub',address: '987 Madison Ave, New York',           phone: '9876540006' },
  { id: 'DOC007', name: 'Dr. Anita Patel',     designation: 'Psychiatrist',            specialization: 'Mental Health',    clinicName: 'Mind & Soul Clinic',    address: '147 West 57th St, New York',          phone: '9876540007' },
  { id: 'DOC008', name: 'Dr. David Lee',       designation: 'Orthopedic Surgeon',      specialization: 'Other',            clinicName: 'Bone & Joint Hospital', address: '258 East 42nd St, New York',          phone: '9876540008' },
];

async function seed() {
  console.log('Seeding doctors...\n');
  for (const doc of doctors) {
    const { id, ...data } = doc;
    await db.collection('doctors').doc(id).set(data);
    console.log(`Added: ${doc.name} — ${doc.designation}`);
  }
  console.log('\nDone!');
  process.exit(0);
}

seed().catch(err => { console.error(err.message); process.exit(1); });
