/* utils.js — AriseLabs v3.0 (muziqasiz) */

/* ---- THEME ---- */
(function(){
  const t = localStorage.getItem('al_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', t);
})();

function toggleTheme() {
  const cur  = document.documentElement.getAttribute('data-theme') || 'dark';
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('al_theme', next);
  document.querySelectorAll('.theme-icon').forEach(el => el.textContent = next === 'dark' ? '☀' : '🌙');
}

/* ---- LANG ---- */
let _lang = localStorage.getItem('al_lang') || 'uz';
function setLang(l) {
  _lang = l;
  localStorage.setItem('al_lang', l);
  document.querySelectorAll('[data-uz],[data-ru]').forEach(el => {
    const v = el.dataset[l];
    if (v !== undefined) {
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = v;
      else el.innerHTML = v;
    }
  });
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === l));
}
document.addEventListener('DOMContentLoaded', () => setLang(_lang));

/* ---- TOAST ---- */
function showToast(msg, type = '') {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.className = 'toast show' + (type ? ' ' + type : '');
  clearTimeout(window._toastT);
  window._toastT = setTimeout(() => t.classList.remove('show'), 3000);
}

/* ---- SCROLL NAVBAR ---- */
window.addEventListener('scroll', () => {
  document.querySelectorAll('.navbar').forEach(n => n.classList.toggle('scrolled', window.scrollY > 30));
});
