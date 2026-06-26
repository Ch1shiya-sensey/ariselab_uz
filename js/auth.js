/* ================================================
   AriseLabs — auth.js
   ================================================ */

// ✅ SHU YERDA ACCESS BERING
// plan: 'free' | 'pro' | 'premium'
// expiry: 'YYYY-MM-DD' formatida
const PRESET_USERS = [
  { login:'admin',    pass:'admin2025',  name:'Admin',        plan:'premium', expiry:'2027-01-01' },
  { login:'demo',     pass:'demo123',    name:'Demo User',    plan:'free',    expiry:'2027-01-01' },
  // --- YANGI FOYDALANUVCHI QO'SHISH ---
  // { login:'alisher01', pass:'pass1234', name:'Alisher Karimov', plan:'pro',  expiry:'2026-09-01' },
  // { login:'dilnoza02', pass:'pass5678', name:'Dilnoza Yusupova', plan:'premium', expiry:'2026-10-01' },
];

// --- Internal helpers ---
function _getStored()  { return JSON.parse(localStorage.getItem('al_users') || '[]'); }
function _saveStored(u){ localStorage.setItem('al_users', JSON.stringify(u)); }

function getAllUsers() {
  const stored = _getStored();
  const storedLogins = stored.map(u => u.login);
  const merged = [...stored];
  PRESET_USERS.forEach(u => { if (!storedLogins.includes(u.login)) merged.push(u); });
  return merged;
}

function getSession() { return JSON.parse(localStorage.getItem('al_session') || 'null'); }

function setSession(user) {
  // Check expiry
  let plan = user.plan;
  if (user.expiry && new Date(user.expiry) < new Date()) plan = 'free';
  localStorage.setItem('al_session', JSON.stringify({
    login: user.login, name: user.name, plan, expiry: user.expiry || '', loginTime: Date.now()
  }));
}

function requireAuth() {
  const s = getSession();
  if (!s) { window.location.href = 'login.html'; return null; }
  return s;
}

function logout() {
  localStorage.removeItem('al_session');
  window.location.href = '../index.html';
}

// --- LOGIN ---
function doLogin() {
  const login = document.getElementById('loginInput')?.value?.trim()?.toLowerCase();
  const pass  = document.getElementById('passInput')?.value;
  const err   = document.getElementById('loginError');
  hideErr(err);

  if (!login || !pass) { showErr(err, 'Login va parolni kiriting!'); return; }

  const users = getAllUsers();
  const user  = users.find(u => u.login === login && u.pass === pass);
  if (!user) { showErr(err, "Login yoki parol noto'g'ri ❌"); return; }

  setSession(user);
  window.location.href = 'dashboard.html';
}

// --- REGISTER ---
function doRegister() {
  const name   = document.getElementById('regName')?.value?.trim();
  const login  = document.getElementById('regLogin')?.value?.trim()?.toLowerCase();
  const pass   = document.getElementById('regPass')?.value;
  const pass2  = document.getElementById('regPass2')?.value;
  const err    = document.getElementById('regError');
  hideErr(err);

  if (!name || !login || !pass)      { showErr(err, "Barcha maydonlarni to'ldiring!"); return; }
  if (login.length < 3)             { showErr(err, 'Login kamida 3 ta belgi bo\'lishi kerak!'); return; }
  if (pass.length < 6)              { showErr(err, 'Parol kamida 6 ta belgi bo\'lishi kerak!'); return; }
  if (pass !== pass2)               { showErr(err, 'Parollar mos emas!'); return; }

  const users = getAllUsers();
  if (users.find(u => u.login === login)) { showErr(err, 'Bu login band! Boshqasini tanlang.'); return; }

  const newUser = { login, pass, name, plan:'free', expiry:'2027-01-01' };
  const stored  = _getStored();
  stored.push(newUser);
  _saveStored(stored);
  setSession(newUser);
  window.location.href = 'dashboard.html';
}

// --- HELPERS ---
function showErr(el, msg) { if (!el) return; el.textContent = msg; el.style.display = 'block'; }
function hideErr(el)      { if (!el) return; el.style.display = 'none'; }

function togglePass(id) {
  const inp = document.getElementById(id);
  if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
}

// Auto-redirect if already logged in
(function() {
  const s = getSession();
  const bid = document.body.id;
  if (s && (bid === 'loginPage' || bid === 'registerPage')) {
    window.location.href = 'dashboard.html';
  }
})();

document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  if (document.getElementById('loginForm'))    doLogin();
  if (document.getElementById('registerForm')) doRegister();
});
