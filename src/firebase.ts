import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBw_2dUHhU7nl2JDdHBBBVPhoc-2f2ug58",
  authDomain: "airspace-5293e.firebaseapp.com",
  projectId: "airspace-5293e",
  storageBucket: "airspace-5293e.firebasestorage.app",
  messagingSenderId: "594617415055",
  appId: "1:594617415055:web:0b99e036e73b142ae1c7fa",
  measurementId: "G-FN6MM66NXG"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);

export { app, analytics, auth };