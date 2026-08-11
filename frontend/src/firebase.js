import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBDZN7Ib7-n4yNaMNAt7rJuT_NxrSAKIFU",
  authDomain: "finance-and-treasury.firebaseapp.com",
  projectId: "finance-and-treasury",
  storageBucket: "finance-and-treasury.firebasestorage.app",
  messagingSenderId: "305660332405",
  appId: "1:305660332405:web:72e4a6a48ae70c7bcb2b3c",
  measurementId: "G-Q07XN96MYW"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
