import { watchAuth, logoutUser } from './auth.js';
watchAuth(user => {
  document.querySelectorAll('[data-account]').forEach(a => {
    a.textContent = user ? 'My creations' : 'Sign in';
    a.href = user ? './dashboard.html' : './login.html';
  });
  document.querySelectorAll('[data-logout]').forEach(b => {
    b.hidden = !user;
    b.onclick = async () => {
      try { await logoutUser(); } catch { alert('Could not sign out. Please try again.'); }
    };
  });
});
