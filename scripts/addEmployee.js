/**
 * Employee Setup Script
 * Run: node scripts/addEmployee.js
 */

const admin = require('firebase-admin');
const crypto = require('crypto');

// Must match the hash function used in the React Native app
const hashPassword = password => {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16);
};
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

const employees = [
  {
    employeeId: 'EMP001',
    name: 'John Smith',
    gender: 'Male',
    dateOfBirth: '1990-05-15',
    phone: '9876543210',
    emergencyContact: '9876543000',
    department: 'Engineering',
    designation: 'Software Engineer',
    employeeType: 'Full-Time',
    joiningDate: '2022-01-10',
    reportingManager: 'EMP005',
    workLocation: 'Headquarters',
    bloodGroup: 'O+',
    password: 'Welcome@123',
    isActive: true,
  },
  {
    employeeId: 'EMP002',
    name: 'Sarah Johnson',
    gender: 'Female',
    dateOfBirth: '1988-09-22',
    phone: '9876543211',
    emergencyContact: '9876543001',
    department: 'HR',
    designation: 'HR Manager',
    employeeType: 'Full-Time',
    joiningDate: '2020-03-15',
    reportingManager: 'EMP005',
    workLocation: 'Headquarters',
    bloodGroup: 'A+',
    password: 'Welcome@123',
    isActive: true,
  },
];

async function addEmployee(emp) {
  try {
    const { password, ...empData } = emp;
    const passwordHash = hashPassword(password);

    // Use employeeId as document ID
    await db.collection('employees').doc(emp.employeeId).set({
      ...empData,
      passwordHash,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(`Added: ${emp.name} | ID: ${emp.employeeId}`);
  } catch (err) {
    console.error(`Failed: ${emp.employeeId} -> ${err.message}`);
  }
}

async function main() {
  console.log('Adding employees...\n');
  for (const emp of employees) {
    await addEmployee(emp);
  }
  console.log('\nDone!');
  process.exit(0);
}

main();
