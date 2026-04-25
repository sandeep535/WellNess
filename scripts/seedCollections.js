/**
 * Seed Script — creates all Firestore collections
 * Run: node scripts/seedCollections.js
 */

const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

if (!admin.apps.length) {
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
}

const db = admin.firestore();

// ─── Score Bands ──────────────────────────────────────────────────────────────
const scoreBands = [
  { id: 'High Risk',   min: 0,  max: 33,  label: 'High Risk',   color: '#E53935', description: 'Urgent attention required — consult a healthcare professional' },
  { id: 'Medium Risk', min: 34, max: 66,  label: 'Medium Risk', color: '#FB8C00', description: 'Cautionary — consider lifestyle adjustments' },
  { id: 'Low Risk',    min: 67, max: 100, label: 'Low Risk',    color: '#43A047', description: 'Optimal wellness — maintain current lifestyle' },
];

// ─── Tasks per Band ───────────────────────────────────────────────────────────
const tasks = [
  { id: 't1',  bandId: 'Low Risk',    title: 'Maintain balanced nutrition daily',          priority: 'low' },
  { id: 't2',  bandId: 'Low Risk',    title: 'Continue regular physical activity',         priority: 'low' },
  { id: 't3',  bandId: 'Low Risk',    title: 'Stay hydrated — drink 8 glasses of water',   priority: 'low' },
  { id: 't4',  bandId: 'Low Risk',    title: 'Practice mindfulness or meditation 10 mins', priority: 'low' },
  { id: 't5',  bandId: 'Low Risk',    title: 'Sleep 7–8 hours tonight',                    priority: 'low' },
  { id: 't6',  bandId: 'Medium Risk', title: 'Reduce salt and processed food intake',      priority: 'medium' },
  { id: 't7',  bandId: 'Medium Risk', title: 'Add 30 mins of cardio to your routine',      priority: 'medium' },
  { id: 't8',  bandId: 'Medium Risk', title: 'Practice stress management techniques',      priority: 'medium' },
  { id: 't9',  bandId: 'Medium Risk', title: 'Monitor BP daily and log readings',          priority: 'medium' },
  { id: 't10', bandId: 'Medium Risk', title: 'Limit caffeine and alcohol consumption',     priority: 'medium' },
  { id: 't11', bandId: 'High Risk',   title: 'Consult a healthcare professional today',    priority: 'high' },
  { id: 't12', bandId: 'High Risk',   title: 'Avoid strenuous physical activity',          priority: 'high' },
  { id: 't13', bandId: 'High Risk',   title: 'Monitor vitals every 4 hours',               priority: 'high' },
  { id: 't14', bandId: 'High Risk',   title: 'Follow prescribed medication schedule',      priority: 'high' },
  { id: 't15', bandId: 'High Risk',   title: 'Drink water and rest immediately',           priority: 'high' },
];

async function seed() {
  console.log('Seeding Firestore collections...\n');

  for (const band of scoreBands) {
    const { id, ...data } = band;
    await db.collection('scoreBands').doc(id).set(data);
    console.log(`scoreBands: ${id}`);
  }

  for (const task of tasks) {
    const { id, ...data } = task;
    await db.collection('tasks').doc(id).set(data);
    console.log(`tasks: ${id} (${task.bandId})`);
  }

  console.log('\nAll collections seeded successfully!');
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
