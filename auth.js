import { auth, db } from "./firebase.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Save user profile
async function saveUser(user) {
  await setDoc(doc(db, "users", user.uid), {
    uid: user.uid,
    name: user.displayName || "",
    email: user.email || "",
    photoURL: user.photoURL || "",
    lastLogin: serverTimestamp()
  }, { merge: true });
}

// Register with email
export async function registerUser(name, email, password) {
  const result = await createUserWithEmailAndPassword(
    auth, email, password
  );

  await updateProfile(result.user, {
    displayName: name
  });

  await saveUser(result.user);

  return result.user;
}

// Login with email
export async function loginUser(email, password) {
  const result = await signInWithEmailAndPassword(
    auth, email, password
  );

  await saveUser(result.user);

  return result.user;
}

// Login with Google
export async function loginWithGoogle() {
  const provider = new GoogleAuthProvider();

  provider.setCustomParameters({
    prompt: "select_account"
  });

  const result = await signInWithPopup(auth, provider);

  await saveUser(result.user);

  return result.user;
}

// Logout
export async function logoutUser() {
  await signOut(auth);
  window.location.href = "./index.html";
}

// Reset password
export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email);
}

// Monitor login status
export function watchAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

// Protect private pages
export function requireAuth(callback) {
  return onAuthStateChanged(auth, (user) => {
    if (!user) {
      window.location.replace("./login.html");
    } else {
      callback(user);
    }
  });
}
