import {
  collection,
  addDoc,
  getDoc,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebaseConfig';
import { getScoreBand, TASK_CONFIG } from '../config/scoreConfig';

// Simple hash using pure JS — compatible with React Native
const hashPassword = password => {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16);
};

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const loginUser = async (employeeId, password) => {
  const empDoc = await getDoc(doc(db, 'employees', employeeId));
  if (!empDoc.exists()) throw new Error('Invalid Employee ID or Password.');

  const employee = empDoc.data();
  if (!employee.isActive) throw new Error('Your account is inactive. Contact HR.');

  const passwordHash = hashPassword(password);
  if (passwordHash !== employee.passwordHash) throw new Error('Invalid Employee ID or Password.');

  return employee;
};

export const getCurrentEmployee = async employeeId => {
  const snap = await getDoc(doc(db, 'employees', employeeId));
  return snap.exists() ? snap.data() : null;
};

// ─── Score Calculation ────────────────────────────────────────────────────────
export const calculateScore = vitals => {
  const { heartRate, systolic, diastolic, oxygenLevel, bmi } = vitals;
  let score = 0;

  // SpO2 — max 30 pts
  // Low Risk: 97–100% → 30, Medium: 94–96% → 18, High: <94% → 0
  if (oxygenLevel >= 97)      score += 30;
  else if (oxygenLevel >= 94) score += 18;
  else                        score += 0;

  // Heart Rate — max 25 pts
  // Low Risk: 60–80 bpm → 25, Medium: 81–100 bpm → 15, High: >100 or <60 → 0
  if (heartRate >= 60 && heartRate <= 80)       score += 25;
  else if (heartRate > 80 && heartRate <= 100)  score += 15;
  else                                          score += 0;

  // Blood Pressure — max 25 pts
  // Low Risk: <120/80 → 25, Medium: 120–129/<80 → 15, High: >=130/80 → 0
  if (systolic < 120 && diastolic < 80)                          score += 25;
  else if (systolic >= 120 && systolic <= 129 && diastolic < 80) score += 15;
  else                                                           score += 0;

  // BMI — max 20 pts
  // Low Risk: 18.5–24.9 → 20, Medium: 25–29.9 → 12, High: >=30 or <18.5 → 0
  if (bmi >= 18.5 && bmi <= 24.9)      score += 20;
  else if (bmi >= 25 && bmi <= 29.9)   score += 12;
  else                                 score += 0;

  return Math.min(score, 100);
};

// ─── Vitals ───────────────────────────────────────────────────────────────────
export const saveVitals = async (employeeId, vitals) => {
  const score = calculateScore(vitals);
  const band = getScoreBand(score);
  const tasks = TASK_CONFIG[band.label] || [];

  const docRef = await addDoc(collection(db, 'vitals'), {
    employeeId,
    ...vitals,
    score,
    scoreBand: band.label,
    tasks,
    createdAt: serverTimestamp(),
  });
  return { id: docRef.id, score, band, tasks };
};

// ─── History ──────────────────────────────────────────────────────────────────
export const getVitalsHistory = async employeeId => {
  const q = query(
    collection(db, 'vitals'),
    where('employeeId', '==', employeeId),
  );
  const snap = await getDocs(q);
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds);
};

// ─── Tasks ────────────────────────────────────────────────────────────────────
export const saveTaskCompletion = async (employeeId, vitalsId, taskId, done) => {
  await addDoc(collection(db, 'taskCompletions'), {
    employeeId,
    vitalsId,
    taskId,
    done,
    updatedAt: serverTimestamp(),
  });
};

export const getTaskCompletions = async (employeeId, vitalsId) => {
  const q = query(
    collection(db, 'taskCompletions'),
    where('employeeId', '==', employeeId),
    where('vitalsId', '==', vitalsId),
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

// ─── Profile ──────────────────────────────────────────────────────────────────
export const updateEmployeeProfile = async (employeeId, data) => {
  await updateDoc(doc(db, 'employees', employeeId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

// ─── Appointments ─────────────────────────────────────────────────────────────
export const createAppointment = async (employeeId, data) => {
  const docRef = await addDoc(collection(db, 'appointments'), {
    employeeId,
    ...data,
    status: 'upcoming',
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};

export const getAppointments = async employeeId => {
  const q = query(
    collection(db, 'appointments'),
    where('employeeId', '==', employeeId),
  );
  const snap = await getDocs(q);
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => new Date(a.date + ' ' + a.time) - new Date(b.date + ' ' + b.time));
};

export const updateAppointment = async (appointmentId, data) => {
  await updateDoc(doc(db, 'appointments', appointmentId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

export const cancelAppointment = async appointmentId => {
  await updateDoc(doc(db, 'appointments', appointmentId), {
    status: 'cancelled',
    updatedAt: serverTimestamp(),
  });
};

export const getDoctors = async () => {
  const snap = await getDocs(collection(db, 'doctors'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

// ─── Custom Tasks ───────────────────────────────────────────────────────────
export const createCustomTask = async (employeeId, data) => {
  const docRef = await addDoc(collection(db, 'customTasks'), {
    employeeId,
    ...data,
    status: 'pending',
    source: 'manual',
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};

export const getCustomTasks = async employeeId => {
  const q = query(collection(db, 'customTasks'), where('employeeId', '==', employeeId));
  const snap = await getDocs(q);
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''));
};

export const updateTaskStatus = async (taskId, status) => {
  await updateDoc(doc(db, 'customTasks', taskId), { status, updatedAt: serverTimestamp() });
};

export const deleteCustomTask = async taskId => {
  await deleteDoc(doc(db, 'customTasks', taskId));
};

// ─── Medical History ─────────────────────────────────────────────────────────
export const saveMedicalHistory = async (employeeId, data) => {
  await setDoc(doc(db, 'medicalHistory', employeeId), {
    employeeId,
    ...data,
    updatedAt: serverTimestamp(),
  });
};

export const getMedicalHistory = async employeeId => {
  const snap = await getDoc(doc(db, 'medicalHistory', employeeId));
  return snap.exists() ? snap.data() : null;
};

// ─── Documents ───────────────────────────────────────────────────────────
export const saveDocumentRecord = async (employeeId, docData) => {
  const ref = await addDoc(collection(db, 'documents'), {
    employeeId,
    ...docData,
    uploadedAt: serverTimestamp(),
  });
  return ref.id;
};

export const getDocuments = async employeeId => {
  const q = query(collection(db, 'documents'), where('employeeId', '==', employeeId));
  const snap = await getDocs(q);
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.uploadedAt?.seconds || 0) - (a.uploadedAt?.seconds || 0));
};

export const deleteDocument = async docId => {
  await deleteDoc(doc(db, 'documents', docId));
};
