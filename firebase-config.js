// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";
import { getFirestore, collection, getDocs, doc, getDoc, setDoc, query, where } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA71n3EzMAsgzAYgL9MltCrfeBkYw0vYy0",
  authDomain: "ai-nxt.firebaseapp.com",
  projectId: "ai-nxt",
  storageBucket: "ai-nxt.firebasestorage.app",
  messagingSenderId: "572806787770",
  appId: "1:572806787770:web:6bb64b6fa5f1fa86d74883",
  measurementId: "G-SDGMSWSNK6"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Export Firebase services
export { auth, db, signInWithEmailAndPassword, signOut, onAuthStateChanged, collection, getDocs, doc, getDoc, setDoc, query, where };
