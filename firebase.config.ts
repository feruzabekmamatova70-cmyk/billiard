import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyArwPxEOrSdympiW-X3YUGO48iZUN96als",
  authDomain: "loyiha-916de.firebaseapp.com",
  projectId: "loyiha-916de",
  storageBucket: "loyiha-916de.firebasestorage.app",
  messagingSenderId: "248930750735",
  appId: "1:248930750735:web:76bf08c1a14e392cfd2e7a",
  measurementId: "G-DJPZ8RV1E9"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app)