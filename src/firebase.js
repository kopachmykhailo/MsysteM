import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDCOT44TCVLX7yHmPewzB4yqPdileWOCmg",
  authDomain: "msystem-2c49b.firebaseapp.com",
  projectId: "msystem-2c49b",
  storageBucket: "msystem-2c49b.firebasestorage.app",
  messagingSenderId: "674071899399",
  appId: "1:674071899399:web:e8540f2d2cf89c234fe9a2",
  measurementId: "G-17XZFV7LFC"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
// eslint-disable-next-line unicorn/prevent-abbreviations
export const db = getFirestore(app);