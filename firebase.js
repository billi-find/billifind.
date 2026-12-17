import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your Firebase web config. These values identify your project; never put passwords here.
const firebaseConfig = {
  apiKey: "AIzaSyCm5WtxzFIzoHoZbkKtT68gISKjn89PMak",
  authDomain: "billi-find.firebaseapp.com",
  projectId: "billi-find",
  storageBucket: "billi-find.firebasestorage.app",
  messagingSenderId: "266306333886",
  appId: "1:266306333886:web:903a5a935ee96072a802ef"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);