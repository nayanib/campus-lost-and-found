// config/firebaseConfig.ts
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Replace these values with your own Firebase Web App configuration
const firebaseConfig = {
  apiKey: "AIzaSyAvbY0ZV0gVgj7rTprrqled3kyZQRlxY68",
  authDomain: "campuslostandfound-a7c88.firebaseapp.com",
  projectId: "campuslostandfound-a7c88",
  storageBucket: "campuslostandfound-a7c88.firebasestorage.app",
  messagingSenderId: "273955899557",
  appId: "1:273955899557:web:8b83df34c869671e83a54c",
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize and export Cloud Firestore Database instance
export const db = getFirestore(app);
