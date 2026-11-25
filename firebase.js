import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAkVGlTq-KLe443x1zprcdyPVfM1k9234Y",
  authDomain: "global-wear.firebaseapp.com",
  projectId: "global-wear",
  storageBucket: "global-wear.firebasestorage.app",
  messagingSenderId: "211115249334",
  appId: "1:211115249334:web:4cba2d3541c6db03c6a017"
};

const app = initializeApp(firebaseConfig);
export const db = getFirrestore(app);
export const auth = getAuth(app);