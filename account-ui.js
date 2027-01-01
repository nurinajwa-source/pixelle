import { registerUser, loginUser, loginWithGoogle, resetPassword } from './auth.js';
const form = document.querySelector('form');
const google = document.querySelector('#google');
const status = document.querySelector('#message');
const reset = document.querySelector('#forgot');
let busy = false;
const isRegistration = document.body.dataset.mode === 'register';
const nextParam = new URLSearchParams(location.search).get('next');
let nextPage = './dashboard.html';
try {
  if(nextParam) {
    const candidate = new URL(nextParam, location.href);
    const allowed = ['letters.html','surprise.html','countdown.html','memory.html'].map(name=>new URL('./'+name,location.href));
    if(allowed.some(url=>candidate.origin===url.origin&&candidate.pathname===url.pathname)) nextPage=candidate.href;
  }
} catch {}
if(nextParam) document.querySelectorAll('.auth-footer a').forEach(a => {
  const url = new URL(a.href);
  url.searchParams.set('next',nextParam);
  a.href=url;
});
function tell(message, success=false){ status.textContent=message; status.classList.toggle('success',success); }
function errorMessage(e){
  const code = e?.code || '';
  const messages = {
    'auth/invalid-credential':'Incorrect email or password.',
    'auth/user-not-found':'Incorrect email or password.',
    'auth/wrong-password':'Incorrect email or password.',
    'auth/email-already-in-use':'An account already uses this email. Try signing in.',
    'auth/weak-password':'Use a stronger password with at least 8 characters.',
    'auth/popup-closed-by-user':'Google sign-in was cancelled.',
    'auth/popup-blocked':'Allow pop-ups in your browser and try again.',
    'auth/unauthorized-domain':'This domain is not authorized in Firebase Authentication.',
    'auth/operation-not-allowed':'This sign-in method is not enabled in Firebase.',
    'auth/network-request-failed':'Network connection failed. Please try again.',
    'auth/too-many-requests':'Too many attempts. Please try again later.',
    'permission-denied':'Signed-in account may exist, but saving your profile failed. Check Firestore Rules and try signing in again.'
  };
  return messages[code] || e?.message || 'Something went wrong. Please try again.';
}
async function run(action, destination=true){
  if(busy)return;
  busy=true;document.querySelectorAll('button').forEach(b=>b.disabled=true);tell('Please wait…',true);
  try { await action(); if(destination) location.href=nextPage; else tell('If an account exists for that email, a reset message will be sent.',true); }
  catch(e){tell(errorMessage(e));}
  finally{busy=false;document.querySelectorAll('button').forEach(b=>b.disabled=false);}
}
form.addEventListener('submit',e=>{
  e.preventDefault();
  const data=new FormData(form);
  const email=String(data.get('email')).trim();
  const password=String(data.get('password'));
  if(isRegistration && password!==data.get('confirm')){tell('Passwords do not match.');return;}
  run(()=>isRegistration?registerUser(String(data.get('name')).trim(),email,password):loginUser(email,password));
});
google.addEventListener('click',()=>run(loginWithGoogle));
if(reset)reset.addEventListener('click',()=>{
  const email=form.elements.email;
  if(!email.reportValidity()){email.focus();return;}
  run(()=>resetPassword(email.value.trim()),false);
});
