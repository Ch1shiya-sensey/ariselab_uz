/* test.js — AriseLabs v3.0
   ✅ Variantlar aralashtiriladi
   ✅ Javob tanlaganda to'g'ri/noto'g'ri ko'rinmaydi
   ✅ Oxirida to'liq review dashboard
   ✅ Muziqasiz, mobile-friendly
*/

const _ts = JSON.parse(localStorage.getItem('al_session') || 'null');
if (!_ts) { window.location.href = 'login.html'; }

const _params  = new URLSearchParams(location.search);
const _subj    = _params.get('s') || 'english';
const _mod     = parseInt(_params.get('m')) || 1;
const _modName = SUBJECTS[_subj]?.modules[_mod] || 'Test';
const _subjIcon= SUBJECTS[_subj]?.icon || '';

// Shuffle array (Fisher-Yates)
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// State
let questions   = [];  // shuffled questions, each with shuffledOpts & correctIdx
let answers     = {};  // { questionIndex: chosenOptionIndex }
let current     = 0;
let timeLeft    = 30 * 60;
let timerInt    = null;
let startTime   = Date.now();
let reviewMode  = false;

function initTest() {
  const raw = getTestQuestions(_subj, _mod);
  if (!raw.length) { alert('Savollar topilmadi!'); history.back(); return; }

  // Shuffle questions order
  const shuffledQs = shuffle(raw);

  // For each question, shuffle options & track new correct index
  questions = shuffledQs.map(q => {
    const opts = q.o.map((text, origIdx) => ({ text, origIdx }));
    const shuffledOpts = shuffle(opts);
    const newCorrectIdx = shuffledOpts.findIndex(o => o.origIdx === q.a);
    return {
      ...q,
      shuffledOpts,   // [{text, origIdx}, ...]
      correctIdx: newCorrectIdx
    };
  });

  document.getElementById('testTitle').textContent = `${_subjIcon} ${_modName}`;
  document.title = _modName + ' — AriseLabs';
  buildGrid();
  showQ(0);
  startTimer();
}

function startTimer() {
  updateTimer();
  timerInt = setInterval(() => {
    timeLeft--;
    updateTimer();
    if (timeLeft <= 0) { clearInterval(timerInt); showToast('⏰ Vaqt tugadi!', 'err'); submitTest(); }
  }, 1000);
}

function updateTimer() {
  const m = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const s = String(timeLeft % 60).padStart(2, '0');
  const el = document.getElementById('timer');
  if (el) { el.textContent = `${m}:${s}`; el.classList.toggle('warn', timeLeft <= 300); }
}

function showQ(idx) {
  current = idx;
  const q = questions[idx];
  const total = questions.length;

  document.getElementById('qNum').textContent = `${idx + 1} / ${total}`;
  const badge = document.getElementById('qBadge');
  badge.textContent = q.t || 'grammar';
  badge.className = 'q-badge ' + (q.t || 'grammar');
  document.getElementById('qText').textContent = q.q;
  document.getElementById('progFill').style.width = ((idx + 1) / total * 100) + '%';

  const opts = document.getElementById('qOpts');
  opts.innerHTML = '';
  const letters = ['A', 'B', 'C', 'D'];

  q.shuffledOpts.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'q-opt';

    if (reviewMode) {
      if (i === q.correctIdx) btn.classList.add('correct');
      else if (answers[idx] === i) btn.classList.add('wrong');
    } else {
      if (answers[idx] === i) btn.classList.add('selected');
    }

    btn.innerHTML = `<span class="opt-letter">${letters[i]}</span>${opt.text}`;
    if (!reviewMode) btn.onclick = () => selectAns(idx, i);
    opts.appendChild(btn);
  });

  // Explanation only in review mode
  const exp = document.getElementById('qExp');
  if (exp) {
    if (reviewMode && q.e) { exp.textContent = '💡 ' + q.e; exp.classList.add('show'); }
    else exp.classList.remove('show');
  }

  document.getElementById('prevBtn').disabled = idx === 0;
  const nb = document.getElementById('nextBtn');
  if (idx === total - 1) {
    nb.textContent = reviewMode ? '✓ Tugatish' : 'Yakunlash ✓';
    nb.onclick = reviewMode ? () => location.href = 'dashboard.html' : confirmSubmit;
  } else {
    nb.textContent = 'Keyingi →';
    nb.onclick = () => showQ(current + 1);
  }

  updateGrid();
}

function selectAns(qi, oi) {
  if (reviewMode) return;
  // Just save answer — no correct/wrong feedback shown
  answers[qi] = oi;
  showQ(qi);
}

function buildGrid() {
  const g = document.getElementById('qGrid');
  if (!g) return;
  g.innerHTML = '';
  questions.forEach((_, i) => {
    const b = document.createElement('button');
    b.className = 'qg-btn';
    b.textContent = i + 1;
    b.id = 'qg' + i;
    b.onclick = () => showQ(i);
    g.appendChild(b);
  });
}

function updateGrid() {
  questions.forEach((q, i) => {
    const b = document.getElementById('qg' + i);
    if (!b) return;
    b.className = 'qg-btn';
    if (reviewMode) {
      if (answers[i] === q.correctIdx) b.classList.add('cr');
      else if (answers[i] !== undefined) b.classList.add('wr');
    } else {
      if (answers[i] !== undefined) b.classList.add('done');
    }
    if (i === current) b.classList.add('active');
  });
}

function confirmSubmit() {
  const un = questions.length - Object.keys(answers).length;
  document.getElementById('unansMsg').textContent = un > 0
    ? `${un} ta savol javobsiz qoldi.`
    : 'Barcha savollarga javob berdingiz ✓';
  document.getElementById('confirmModal').classList.add('open');
}
function closeConfirm() { document.getElementById('confirmModal').classList.remove('open'); }

function submitTest() {
  clearInterval(timerInt);
  closeConfirm();

  const total   = questions.length;
  let correct   = 0;
  questions.forEach((q, i) => { if (answers[i] === q.correctIdx) correct++; });
  const wrong   = Object.keys(answers).length - correct;
  const skipped = total - Object.keys(answers).length;
  const percent = Math.round(correct / total * 100);
  const duration= Math.round((Date.now() - startTime) / 60000);

  // Save result
  const key = `al_results_${_ts.login}_${_subj}`;
  const results = JSON.parse(localStorage.getItem(key) || '[]');
  results.push({
    name: `${_subjIcon} ${_modName}`, mod: _mod,
    date: new Date().toLocaleDateString('uz-UZ'),
    correct, total, wrong, skipped, percent, duration
  });
  localStorage.setItem(key, JSON.stringify(results));

  // Show result modal
  const circle = document.getElementById('rmCircle');
  circle.style.background = percent >= 70
    ? 'linear-gradient(135deg,#22c55e,#16a34a)'
    : percent >= 40
    ? 'linear-gradient(135deg,#f59e0b,#d97706)'
    : 'linear-gradient(135deg,#ef4444,#dc2626)';

  document.getElementById('rmScore').textContent   = correct;
  document.getElementById('rmOf').textContent      = '/' + total;
  document.getElementById('rmTitle').textContent   = percent >= 70 ? 'Ajoyib! 🎉' : percent >= 40 ? 'Yaxshi! 💪' : 'Davom eting! 📚';
  document.getElementById('rmMsg').textContent     = `${percent}% — ${percent >= 70 ? 'DTM uchun tayyor!' : percent >= 40 ? 'Yana mashq qiling.' : 'Ko\'proq o\'qish kerak.'}`;
  document.getElementById('rmCorrect').textContent = correct;
  document.getElementById('rmWrong').textContent   = wrong;
  document.getElementById('rmSkipped').textContent = skipped;
  document.getElementById('rmPercent').textContent = percent + '%';
  document.getElementById('resultModal').classList.add('open');
}

function reviewAnswers() {
  reviewMode = true;
  document.getElementById('resultModal').classList.remove('open');
  showQ(0);
  updateGrid();
  // Show full review dashboard below
  renderReviewDashboard();
}

function renderReviewDashboard() {
  // Create review panel if not exists
  let panel = document.getElementById('reviewPanel');
  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'reviewPanel';
    panel.className = 'review-panel';
    document.querySelector('.test-layout').after(panel);
  }

  const letters = ['A', 'B', 'C', 'D'];
  const rows = questions.map((q, i) => {
    const userAns    = answers[i];
    const isCorrect  = userAns === q.correctIdx;
    const isSkipped  = userAns === undefined;
    const statusCls  = isCorrect ? 'rv-correct' : isSkipped ? 'rv-skip' : 'rv-wrong';
    const statusIcon = isCorrect ? '✅' : isSkipped ? '⬜' : '❌';
    const userLetter = isSkipped ? '—' : letters[userAns];
    const corrLetter = letters[q.correctIdx];

    return `<div class="rv-row ${statusCls}">
      <div class="rv-num">${i + 1}</div>
      <div class="rv-q">${q.q}</div>
      <div class="rv-ans">
        <span class="rv-badge ${isCorrect ? 'badge-ok' : 'badge-err'}">${userLetter}</span>
        ${!isCorrect ? `<span class="rv-badge badge-ok">${corrLetter} ✓</span>` : ''}
      </div>
      <div class="rv-icon">${statusIcon}</div>
    </div>`;
  }).join('');

  panel.innerHTML = `
    <div class="rv-header">
      <h3>📋 Barcha javoblar</h3>
      <button class="btn btn-ghost btn-sm" onclick="location.href='dashboard.html'">← Dashboard</button>
    </div>
    <div class="rv-legend">
      <span class="rv-badge badge-ok">✅ To'g'ri</span>
      <span class="rv-badge badge-err">❌ Noto'g'ri</span>
      <span class="rv-badge badge-skip">⬜ O'tkazilgan</span>
    </div>
    <div class="rv-table">
      <div class="rv-row rv-head">
        <div class="rv-num">#</div>
        <div class="rv-q">Savol</div>
        <div class="rv-ans">Javob / To'g'ri</div>
        <div class="rv-icon"></div>
      </div>
      ${rows}
    </div>`;

  panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function confirmLeave() { return confirm('Testdan chiqmoqchimisiz? Natijalar saqlanmaydi.'); }

document.addEventListener('DOMContentLoaded', initTest);
