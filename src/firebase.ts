import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyALl0JWryq3i6efuBGHAM6f8-Srk1GrNOI",
  authDomain: "decisive-foundation-607pf.firebaseapp.com",
  projectId: "decisive-foundation-607pf",
  storageBucket: "decisive-foundation-607pf.firebasestorage.app",
  messagingSenderId: "1032575711898",
  appId: "1:1032575711898:web:24d0899e1440974aca3d23"
};

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Bind our Firestore Database ID securely using the second parameter signature 
const db = getFirestore(app, "ai-studio-afc2c008-61be-4cf6-be10-4f90134b3fff");

export { db };
