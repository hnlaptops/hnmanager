import { getApps, initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAn17SbZD2BywPdoO3wMbbV_idVm5peuIw",
  authDomain: "managerhn.firebaseapp.com",
  projectId: "managerhn",
  storageBucket: "managerhn.firebasestorage.app",
  messagingSenderId: "408061751991",
  appId: "1:408061751991:web:3fd0f36fe40a70a3a21332",
  measurementId: "G-J8F40RB22H"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const db = getFirestore(app);
export let analytics: ReturnType<typeof getAnalytics> | null = null;

if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

export { app };