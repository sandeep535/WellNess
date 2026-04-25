import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyAcUVZpntRaF9B-OiLmbdwY-AAVag_chxo',
  authDomain: 'fitorg-7fa9d.firebaseapp.com',
  projectId: 'fitorg-7fa9d',
  storageBucket: 'fitorg-7fa9d.firebasestorage.app',
  messagingSenderId: '96677578138',
  appId: '1:96677578138:web:b547e3846d0bef0291a623',
  measurementId: 'G-PST6JDS067',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
