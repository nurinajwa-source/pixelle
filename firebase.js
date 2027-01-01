import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCVHFYcrBfESO5WppCjxJa1g4phaXeqw7U",
  authDomain: "pixelle-433e7.firebaseapp.com",
  projectId: "pixelle-433e7",
  storageBucket: "pixelle-433e7.firebasestorage.app",
  messagingSenderId: "258621390563",
  appId: "1:258621390563:web:827a3aeb7deaa801370fd6",
  measurementId: "G-QTG8WHDMZF"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
