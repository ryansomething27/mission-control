// Firebase configuration for Mission Control
// Created by Kori Willis - August 23, 2025

import { initializeApp } from 'firebase/app';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getAuth, connectAuthEmulator } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyCdsxppfDYcfXEsvYBDUjDuU-MiMxc3uGA",
  authDomain: "mission-control-blacksite.firebaseapp.com",
  projectId: "mission-control-blacksite",
  storageBucket: "mission-control-blacksite.firebasestorage.app",
  messagingSenderId: "431938060874",
  appId: "1:431938060874:web:b7454c4b69aa81205f1cb3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const db = getFirestore(app);
export const auth = getAuth(app);

// Connect to emulators in development (disabled for now)
if (process.env.NODE_ENV === 'development' && false) {
  // connectFirestoreEmulator(db, 'localhost', 8080);
  // connectAuthEmulator(auth, 'http://localhost:9099');
}

export default app;