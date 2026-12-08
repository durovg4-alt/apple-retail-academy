import { IPHONES } from './data/iphones.js';

const STORAGE_KEY = 'iphone_arena_best_v1';

// ===== SOUND FX =====
const sfx = {
  on: true,
  ctx: null,
  play(freq, dur, type = 'triangle', vol = 0.08, delay = 0) {
    if (!this.on) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, this.ctx.currentTime + delay);
    g.gain.setValueAtTime(vol, this.ctx.currentTime + delay);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + dur);
    o.connect(g);
    g.connect(this.ctx.destination);
    o.start(this.ctx.currentTime + delay);
    o.stop(this.ctx.currentTime + delay + dur);
  },
  win() {
    this.play(660, 0.1, 'triangle', 0.08, 0);
    this.play(990, 0.16, 'triangle', 0.09, 0.08);
  },
  lose() {
    this.play(210, 0.15, 'sawtooth', 0.07, 0);
    this.play(150, 0.22, 'sawtooth', 0.07, 0.1);
  },
  tap() {
    this.play(520, 0.04, 'sine', 0.04, 0);
  }
};

// ===== HELPERS =====
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
function shuffle(arr) {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function loadBest() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
}
function saveBest(mode, score) {
  const b = loadBest();
  if (!b[mode] || score > b[mode]) {
    b[mode] = score;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(b)); } catch {}
  }
  renderBestBadges();
}

// ===== STATE =====
const state = {
  mode: null, // 'battle' | 'conveyor' | 'detective' | 'sorter'
  score: 0,
  streak: 0,
  maxStreak: 0,
  lives: 3,
  round: 0,
  totalRounds: 0,
  timer: 45,
  timerId: null,
  sub: {}
};

// ===== DOM =====
const elMenu = document.getElementById('screen-menu');
const elPlay = document.getElementById('screen-play');
const elBtnHome = document.getElementById('btn-home');
const elHud = document.getElementById('hud');
const elLives = document.getElementById('hud-lives');
const elScore = document.getElementById('hud-score');
const elStreak = document.getElementById('hud-streak');
const elTimerPill = document.getElementById('hud-timer-pill');
const elTimer = document.getElementById('hud-timer');
const elSound = document.getElementById('btn-sound');
const elCatalogOverlay = document.getElementById('catalog-overlay');
const elCatalogGrid = document.getElementById('catalog-grid');

function renderBestBadges() {
  const b = loadBest();
  for (const m of ['battle', 'conveyor', 'detective', 'sorter']) {
    const el = document.getElementById(`best-${m}`);
    if (el) el.textContent = `Рекорд: ${b[m] || 0}`;
  }
}

function stopTimer() {
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

function updateHud() {
  elScore.textContent = String(state.score);
  elStreak.textContent = String(state.streak);
  elLives.textContent = state.mode === 'battle' ? '❤️'.repeat(Math.max(0, state.lives)) + '🖤'.repeat(Math.max(0, 3 - state.lives)) : `Раунд ${state.round}/${state.totalRounds}`;
  if (state.mode === 'sorter') {
    elLives.textContent = `Сортировка`;
    elTimer.textContent = String(state.timer);
  }
}

function showMenu() {
  stopTimer();
  state.mode = null;
  elMenu.classList.remove('hidden');
  elPlay.classList.add('hidden');
  elBtnHome.classList.add('hidden');
  elHud.classList.add('hidden');
  renderBestBadges();
}

function startMode(mode) {
  stopTimer();
  state.mode = mode;
  state.score = 0;
  state.streak = 0;
  state.maxStreak = 0;
  state.lives = 3;
  state.round = 1;

  elMenu.classList.add('hidden');
  elPlay.classList.remove('hidden');
  elBtnHome.classList.remove('hidden');
  elHud.classList.remove('hidden');
  elTimerPill.classList.toggle('hidden', mode !== 'sorter');

  if (mode === 'battle') {
    state.totalRounds = 99;
    nextBattleRound();
  } else if (mode === 'conveyor') {
    state.totalRounds = 6;
    state.sub.queue = shuffle(IPHONES).slice(0, 6);
    initConveyorRound();
  } else if (mode === 'detective') {
    state.totalRounds = 5;
    state.sub.queue = shuffle(IPHONES).slice(0, 5);
    initDetectiveRound();
  } else if (mode === 'sorter') {
    state.sub.category = 'hz'; // 'hz' | 'diag' | 'battery'
    renderSorterLobby();
  }
  updateHud();
}

function showSummary(title, subtitle) {
  stopTimer();
  saveBest(state.mode, state.score);
  elPlay.innerHTML = `
    <div class="summary-card">
      <div class="eyebrow">Итог игры</div>
      <h2 style="margin:0 0 6px;font-size:28px;">${title}</h2>
      <p class="muted">${subtitle}</p>
      <div class="summary-stats">
        <div class="sum-stat"><span>Очки</span><strong>${state.score}</strong></div>
        <div class="sum-stat"><span>Макс. серия</span><strong>🔥 ${state.maxStreak}</strong></div>
        <div class="sum-stat"><span>Рекорд режима</span><strong>🏆 ${loadBest()[state.mode] || state.score}</strong></div>
      </div>
      <div style="display:flex;justify-content:center;gap:12px;">
        <button id="btn-sum-menu" class="ghost-btn">← Все режимы</button>
        <button id="btn-sum-retry" class="play-btn">↺ Сыграть ещё раз</button>
      </div>
    </div>
  `;
  document.getElementById('btn-sum-menu').addEventListener('click', showMenu);
  document.getElementById('btn-sum-retry').addEventListener('click', () => startMode(state.mode));
}

// =========================================================
// MODE 1: БИТВА ХАРАКТЕРИСТИК (TOP TRUMPS)
// =========================================================
const BATTLE_STATS = [
  { key: 'hours', label: '🔋 Автономность (часы видео)', fmt: (p) => `до ${p.hours} ч`, val: (p) => p.hours },
  { key: 'displayNum', label: '📐 Диагональ экрана', fmt: (p) => p.display, val: (p) => p.displayNum },
  { key: 'hz', label: '⚡ Частота экрана (Гц)', fmt: (p) => `${p.hz} Гц`, val: (p) => p.hz },
  { key: 'ram', label: '🧠 Оперативная память (ОЗУ)', fmt: (p) => `${p.ram} ГБ`, val: (p) => p.ram },
  { key: 'mah', label: '⚡ Ёмкость батареи (мАч)', fmt: (p) => `${p.mah} мАч`, val: (p) => p.mah, filter: (p) => p.mah !== null },
  { key: 'camCount', label: '📸 Количество основных камер', fmt: (p) => `${p.camCount} (${p.camera})`, val: (p) => p.camCount }
];

function nextBattleRound() {
  const stat = pick(BATTLE_STATS);
  const pool = stat.filter ? IPHONES.filter(stat.filter) : IPHONES;
  const shuffled = shuffle(pool);
  const left = shuffled[0];
  const right = shuffled[1];

  state.sub = { stat, left, right, answered: false, ok: false, winner: null };
  updateHud();
  renderBattle();
}

function renderBattle() {
  const { stat, left, right, answered, ok, winner } = state.sub;

  elPlay.innerHTML = `
    <div class="arena-banner">
      <div class="muted">Кто победит в этом раунде? (Кликни по карте или нажми ← / ↓ / →)</div>
      <div class="arena-stat-pill">${stat.label}</div>
    </div>

    <div class="battle-grid">
      <button class="fighter-card ${answered ? (winner === 'left' || winner === 'draw' ? 'winner' : 'loser') : ''}" data-pick="left" ${answered ? 'disabled' : ''}>
        <div>
          <div class="fighter-gen">Поколение iPhone ${left.gen}</div>
          <div class="fighter-name">${left.model}</div>
          <div class="fighter-meta">${left.cpu} · ${left.memory}</div>
        </div>
        <div class="fighter-reveal">${answered ? stat.fmt(left) : '???'}</div>
        <div class="muted" style="font-size:12px;">${answered ? left.batteryText : 'Нажми, если этот сильнее (←)'}</div>
      </button>

      <div class="vs-col">
        <div class="vs-badge">VS</div>
        <button class="draw-btn" data-pick="draw" ${answered ? 'disabled' : ''}>⚖️ Ничья (↓)</button>
      </div>

      <button class="fighter-card ${answered ? (winner === 'right' || winner === 'draw' ? 'winner' : 'loser') : ''}" data-pick="right" ${answered ? 'disabled' : ''}>
        <div>
          <div class="fighter-gen">Поколение iPhone ${right.gen}</div>
          <div class="fighter-name">${right.model}</div>
          <div class="fighter-meta">${right.cpu} · ${right.memory}</div>
        </div>
        <div class="fighter-reveal">${answered ? stat.fmt(right) : '???'}</div>
        <div class="muted" style="font-size:12px;">${answered ? right.batteryText : 'Нажми, если этот сильнее (→)'}</div>
      </button>
    </div>

    ${
      answered
        ? `
      <div class="feedback-bar ${ok ? 'ok' : 'err'}">
        <strong>${ok ? '✅ Победа в раунде!' : '❌ Промах! Минус 1 жизнь'}</strong> —
        ${left.model}: <strong>${stat.fmt(left)}</strong> vs ${right.model}: <strong>${stat.fmt(right)}</strong>.
      </div>
      <div style="text-align:right;margin-top:12px;">
        <button id="btn-battle-next" class="play-btn">${state.lives <= 0 ? 'Смотреть итог →' : 'Следующая дуэль (Enter) →'}</button>
      </div>
    `
        : ''
    }
  `;

  elPlay.querySelectorAll('[data-pick]').forEach((b) => {
    b.addEventListener('click', () => resolveBattle(b.dataset.pick));
  });

  const nxt = document.getElementById('btn-battle-next');
  if (nxt) {
    nxt.addEventListener('click', () => {
      if (state.lives <= 0) {
        showSummary('⚔️ Бой окончен!', `Ты продержался с серией ${state.maxStreak} побед подряд!`);
      } else {
        state.round += 1;
        nextBattleRound();
      }
    });
  }
}

function resolveBattle(choice) {
  if (state.sub.answered) return;
  const { stat, left, right } = state.sub;
  const lv = stat.val(left);
  const rv = stat.val(right);
  const winner = lv > rv ? 'left' : rv > lv ? 'right' : 'draw';
  const ok = choice === winner;

  state.sub.answered = true;
  state.sub.ok = ok;
  state.sub.winner = winner;

  if (ok) {
    sfx.win();
    state.streak += 1;
    state.maxStreak = Math.max(state.maxStreak, state.streak);
    state.score += 100 + Math.min(state.streak - 1, 5) * 25;
  } else {
    sfx.lose();
    state.streak = 0;
    state.lives -= 1;
  }
  updateHud();
  renderBattle();
}

// =========================================================
// MODE 2: КОНВЕЙЕР СБОРКИ ПАСПОРТА МОДЕЛИ
// =========================================================
const DIAG_OPTS = ['6.1"', '6.3"', '6.5"', '6.7"', '6.9"', '5.4" / 7.6"'];
const CPU_OPTS = ['A15 Bionic', 'A16 Bionic', 'A17 Pro', 'A18', 'A18 Pro', 'A19', 'A19 Pro', 'A20 Pro'];
const HZ_OPTS = [60, 120];

function makeHoursOpts(correct) {
  const all = [...new Set(IPHONES.map((p) => p.hours))].filter((h) => h !== correct);
  return shuffle([correct, ...shuffle(all).slice(0, 3)]).sort((a, b) => a - b);
}

function initConveyorRound() {
  const target = state.sub.queue[state.round - 1];
  state.sub.target = target;
  state.sub.hoursOpts = makeHoursOpts(target.hours);
  state.sub.pick = { display: null, cpu: null, hz: null, hours: null };
  state.sub.submitted = false;
  updateHud();
  renderConveyor();
}

function renderConveyor() {
  const { target, hoursOpts, pick: pk, submitted } = state.sub;
  const ready = pk.display && pk.cpu && pk.hz !== null && pk.hours !== null && !submitted;

  const chipClass = (field, val) => {
    const correctVal = target[field];
    if (!submitted) return `part-chip ${pk[field] === val ? 'selected' : ''}`;
    if (val === correctVal) return 'part-chip ok';
    if (pk[field] === val && val !== correctVal) return 'part-chip bad';
    return 'part-chip';
  };

  elPlay.innerHTML = `
    <div class="conveyor-card">
      <div class="conveyor-head">
        <div>
          <div class="eyebrow">🏭 Конвейер · Модель ${state.round} из ${state.totalRounds}</div>
          <h2 style="margin:0;font-size:28px;">${target.model}</h2>
          <p class="muted">Камеры: ${target.camera} · Память: ${target.memory}</p>
        </div>
        <div class="ver-tag" style="font-size:13px;padding:6px 12px;">Собери 4 параметра</div>
      </div>

      <div class="conveyor-slots">
        <div class="slot-box">
          <div class="slot-title">📐 1. Диагональ экрана</div>
          <div class="chip-row">
            ${DIAG_OPTS.map((d) => `<button class="${chipClass('display', d)}" data-f="display" data-v="${d}" ${submitted ? 'disabled' : ''}>${d}</button>`).join('')}
          </div>
        </div>

        <div class="slot-box">
          <div class="slot-title">🧠 2. Процессор</div>
          <div class="chip-row">
            ${CPU_OPTS.map((c) => `<button class="${chipClass('cpu', c)}" data-f="cpu" data-v="${c}" ${submitted ? 'disabled' : ''}>${c}</button>`).join('')}
          </div>
        </div>

        <div class="slot-box">
          <div class="slot-title">⚡ 3. Частота экрана</div>
          <div class="chip-row">
            ${HZ_OPTS.map((h) => `<button class="${chipClass('hz', h)}" data-f="hz" data-v="${h}" ${submitted ? 'disabled' : ''}>${h} Гц</button>`).join('')}
          </div>
        </div>

        <div class="slot-box">
          <div class="slot-title">🔋 4. Автономность (видео)</div>
          <div class="chip-row">
            ${hoursOpts.map((hr) => `<button class="${chipClass('hours', hr)}" data-f="hours" data-v="${hr}" ${submitted ? 'disabled' : ''}>до ${hr} ч</button>`).join('')}
          </div>
        </div>
      </div>

      ${
        !submitted
          ? `<button id="btn-conv-submit" class="play-btn" style="width:100%;" ${ready ? '' : 'disabled'}>Отправить на витрину ✓</button>`
          : `
        <div class="feedback-bar ${state.sub.hits === 4 ? 'ok' : 'err'}">
          <strong>Собрано точно: ${state.sub.hits} из 4</strong> · ${target.model}: ${target.display}, ${target.cpu}, ${target.hz} Гц, ${target.batteryText}.<br>
          <span style="opacity:0.9;">Плюсы: ${target.pros}</span>
        </div>
        <div style="text-align:right;margin-top:12px;">
          <button id="btn-conv-next" class="play-btn">${state.round >= state.totalRounds ? 'Итоги смены →' : 'Следующий iPhone →'}</button>
        </div>
      `
      }
    </div>
  `;

  elPlay.querySelectorAll('[data-f]').forEach((b) => {
    b.addEventListener('click', () => {
      sfx.tap();
      const f = b.dataset.f;
      const v = f === 'hz' || f === 'hours' ? Number(b.dataset.v) : b.dataset.v;
      state.sub.pick[f] = v;
      renderConveyor();
    });
  });

  const subBtn = document.getElementById('btn-conv-submit');
  if (subBtn) {
    subBtn.addEventListener('click', () => {
      let hits = 0;
      if (pk.display === target.display) hits++;
      if (pk.cpu === target.cpu) hits++;
      if (pk.hz === target.hz) hits++;
      if (pk.hours === target.hours) hits++;
      state.sub.hits = hits;
      state.sub.submitted = true;
      state.score += hits * 60;
      if (hits === 4) {
        sfx.win();
        state.streak += 1;
        state.maxStreak = Math.max(state.maxStreak, state.streak);
        state.score += 60;
      } else {
        sfx.lose();
        state.streak = 0;
      }
      updateHud();
      renderConveyor();
    });
  }

  const nxtBtn = document.getElementById('btn-conv-next');
  if (nxtBtn) {
    nxtBtn.addEventListener('click', () => {
      if (state.round >= state.totalRounds) {
        showSummary('🏭 Конвейер завершён!', 'Все 6 моделей собраны и отправлены на витрину!');
      } else {
        state.round += 1;
        initConveyorRound();
      }
    });
  }
}

// =========================================================
// MODE 3: УГАДАЙ IPHONE ПО 3 УЛИКАМ
// =========================================================
function initDetectiveRound() {
  const target = state.sub.queue[state.round - 1];
  state.sub.target = target;
  state.sub.cluesShown = 1;
  state.sub.eliminated = new Set();
  state.sub.solved = false;
  state.sub.clues = [
    `📐 Диагональ: <strong>${target.display}</strong> · ⚡ Экран: <strong>${target.hz} Гц</strong> · 🔋 Батарея: <strong>${target.batteryText}</strong>`,
    `🧠 Чип: <strong>${target.cpu}</strong> · 💾 Память: <strong>${target.memory}</strong> · 📸 Камера: <strong>${target.camera}</strong>`,
    `✨ Фишки: ${target.pros} <br>🎨 Цвета: ${target.colors}`
  ];
  updateHud();
  renderDetective();
}

function renderDetective() {
  const { target, clues, cluesShown, eliminated, solved } = state.sub;
  const reward = cluesShown === 1 ? 300 : cluesShown === 2 ? 200 : 100;

  elPlay.innerHTML = `
    <div class="clues-panel">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div>
          <div class="eyebrow">🕵️ Детектив · Загадка ${state.round} из ${state.totalRounds}</div>
          <h2 style="margin:0;font-size:21px;">Какой iPhone загадан?</h2>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <span class="ver-tag" style="font-size:13px;">Награда: +${reward}</span>
          ${
            !solved && cluesShown < 3
              ? `<button id="btn-more-clue" class="ghost-btn">🔎 Открыть улику ${cluesShown + 1}/3</button>`
              : ''
          }
        </div>
      </div>

      <div class="clue-list">
        ${clues.slice(0, cluesShown).map((c, i) => `<div class="clue-item"><strong>Улика ${i + 1}:</strong> ${c}</div>`).join('')}
      </div>

      ${
        solved
          ? `
        <div class="feedback-bar ok">
          <strong>✅ Найден: ${target.model}!</strong> (${target.display}, ${target.cpu}, ${target.hz} Гц, ${target.batteryText})
        </div>
        <div style="text-align:right;margin-top:12px;">
          <button id="btn-det-next" class="play-btn">${state.round >= state.totalRounds ? 'Итоги →' : 'Следующая загадка →'}</button>
        </div>
      `
          : ''
      }
    </div>

    <div class="wall-grid">
      ${IPHONES.map((p) => {
        let cls = 'wall-btn';
        if (solved && p.id === target.id) cls += ' found';
        else if (eliminated.has(p.id)) cls += ' eliminated';
        return `<button class="${cls}" data-guess="${p.id}" ${solved || eliminated.has(p.id) ? 'disabled' : ''}>${p.model}</button>`;
      }).join('')}
    </div>
  `;

  const moreBtn = document.getElementById('btn-more-clue');
  if (moreBtn) {
    moreBtn.addEventListener('click', () => {
      sfx.tap();
      state.sub.cluesShown += 1;
      renderDetective();
    });
  }

  elPlay.querySelectorAll('[data-guess]').forEach((b) => {
    b.addEventListener('click', () => {
      if (b.dataset.guess === target.id) {
        sfx.win();
        state.sub.solved = true;
        state.score += reward;
        state.streak += 1;
        state.maxStreak = Math.max(state.maxStreak, state.streak);
        updateHud();
        renderDetective();
      } else {
        sfx.lose();
        state.sub.eliminated.add(b.dataset.guess);
        state.score = Math.max(0, state.score - 40);
        state.streak = 0;
        updateHud();
        renderDetective();
      }
    });
  });

  const nxt = document.getElementById('btn-det-next');
  if (nxt) {
    nxt.addEventListener('click', () => {
      if (state.round >= state.totalRounds) {
        showSummary('🕵️ Расследование завершено!', 'Ты отлично ориентируешься во всех 21 моделях iPhone!');
      } else {
        state.round += 1;
        initDetectiveRound();
      }
    });
  }
}

// =========================================================
// MODE 4: СОРТИРОВЩИК НА СКОРОСТЬ (45 СЕК)
// =========================================================
const SORTER_MODES = {
  hz: {
    name: '⚡ 60 Гц vs 120 Гц',
    bins: [
      { id: '60', label: '60 Гц', key: '←', test: (p) => p.hz === 60 },
      { id: '120', label: '120 Гц ProMotion', key: '→', test: (p) => p.hz === 120 }
    ]
  },
  diag: {
    name: '📐 Диагонали экрана',
    bins: [
      { id: 'small', label: '6.1"', key: '←', test: (p) => p.displayNum <= 6.1 },
      { id: 'mid', label: '6.3" – 6.5"', key: '↓', test: (p) => p.displayNum > 6.1 && p.displayNum <= 6.5 },
      { id: 'big', label: '6.7" – 6.9"+', key: '→', test: (p) => p.displayNum >= 6.7 }
    ]
  },
  battery: {
    name: '🔋 Автономность (видео)',
    bins: [
      { id: 'std', label: 'До 26 ч включительно', key: '←', test: (p) => p.hours <= 26 },
      { id: 'long', label: '27 ч и выше (долгожители)', key: '→', test: (p) => p.hours >= 27 }
    ]
  }
};

function renderSorterLobby() {
  stopTimer();
  state.timer = 45;
  state.sub.running = false;
  updateHud();

  elPlay.innerHTML = `
    <div class="sorter-wrap">
      <div class="eyebrow">⚡ Аркада на 45 секунд</div>
      <h2 style="margin:0 0 12px;font-size:26px;">Выбери параметр для скоростной сортировки</h2>
      <div class="sorter-mode-pills">
        ${Object.entries(SORTER_MODES)
          .map(([k, m]) => `<button class="gen-btn ${state.sub.category === k ? 'active' : ''}" data-scat="${k}">${m.name}</button>`)
          .join('')}
      </div>
      <p class="muted" style="margin-bottom:20px;">Управляй кликами или стрелками клавиатуры (← / ↓ / →). Ошибки сбрасывают серию!</p>
      <button id="btn-sorter-go" class="play-btn" style="font-size:16px;padding:13px 28px;">🚀 Поехали (45 сек)!</button>
    </div>
  `;

  elPlay.querySelectorAll('[data-scat]').forEach((b) => {
    b.addEventListener('click', () => {
      state.sub.category = b.dataset.scat;
      renderSorterLobby();
    });
  });

  document.getElementById('btn-sorter-go').addEventListener('click', startSorterRun);
}

function startSorterRun() {
  state.score = 0;
  state.streak = 0;
  state.maxStreak = 0;
  state.timer = 45;
  state.sub.running = true;
  state.sub.current = pick(IPHONES);
  state.sub.flash = '';
  state.sub.lastNote = '';
  updateHud();
  renderSorterPlay();

  state.timerId = setInterval(() => {
    state.timer -= 1;
    updateHud();
    if (state.timer <= 0) {
      state.sub.running = false;
      showSummary('⚡ Время вышло!', `Режим: ${SORTER_MODES[state.sub.category].name}`);
    }
  }, 1000);
}

function renderSorterPlay() {
  const cfg = SORTER_MODES[state.sub.category];
  const p = state.sub.current;

  elPlay.innerHTML = `
    <div class="sorter-wrap">
      <div class="eyebrow">${cfg.name}</div>
      <div class="sorter-card ${state.sub.flash}">
        <div class="muted" style="margin-bottom:6px;">Поколение ${p.gen}</div>
        <div style="font-size:34px;font-weight:900;letter-spacing:-0.02em;">${p.model}</div>
        <div class="muted" style="margin-top:8px;">${p.cpu} · ${p.camera}</div>
      </div>

      <div class="sorter-bins" style="grid-template-columns:repeat(${cfg.bins.length}, 1fr);">
        ${cfg.bins
          .map(
            (b) => `
          <button class="bin-btn" data-bin="${b.id}">
            ${b.label}
            <span class="bin-key">Клавиша ${b.key}</span>
          </button>
        `
          )
          .join('')}
      </div>

      ${state.sub.lastNote ? `<p class="muted" style="margin-top:14px;">${state.sub.lastNote}</p>` : ''}
    </div>
  `;

  elPlay.querySelectorAll('[data-bin]').forEach((b) => {
    b.addEventListener('click', () => handleSorterPick(b.dataset.bin));
  });
}

function handleSorterPick(binId) {
  if (!state.sub.running) return;
  const cfg = SORTER_MODES[state.sub.category];
  const p = state.sub.current;
  const bin = cfg.bins.find((b) => b.id === binId);
  if (!bin) return;

  const ok = bin.test(p);
  if (ok) {
    sfx.win();
    state.streak += 1;
    state.maxStreak = Math.max(state.maxStreak, state.streak);
    state.score += 50 + Math.min(state.streak - 1, 6) * 10;
    state.sub.flash = 'flash-ok';
    state.sub.lastNote = `✅ ${p.model}: ${p.display} · ${p.hz} Гц · ${p.batteryText}`;
  } else {
    sfx.lose();
    state.streak = 0;
    state.sub.flash = 'flash-err';
    state.sub.lastNote = `❌ ${p.model} — на самом деле: ${p.display} · ${p.hz} Гц · ${p.batteryText}`;
  }

  let next = pick(IPHONES);
  if (next.id === p.id) next = pick(IPHONES);
  state.sub.current = next;
  updateHud();
  renderSorterPlay();
}

// =========================================================
// CATALOG MODAL
// =========================================================
function renderCatalog(gen = 'all') {
  document.querySelectorAll('.gen-btn').forEach((b) => b.classList.toggle('active', b.dataset.gen === gen));
  const list = gen === 'all' ? IPHONES : IPHONES.filter((p) => p.gen === gen);
  elCatalogGrid.innerHTML = list
    .map(
      (p) => `
    <div class="cat-card">
      <h4>${p.model}</h4>
      <div class="cat-specs">
        <span class="cat-pill">📐 ${p.display}</span>
        <span class="cat-pill ${p.hz === 120 ? 'hz120' : ''}">⚡ ${p.hz} Гц</span>
        <span class="cat-pill">🧠 ${p.cpu}</span>
        <span class="cat-pill">🔋 ${p.batteryText}</span>
        <span class="cat-pill">💾 ${p.memory}</span>
        <span class="cat-pill">📸 ${p.camera}</span>
      </div>
      <div class="cat-pros"><strong>+:</strong> ${p.pros}</div>
      <div class="cat-cons"><strong>−:</strong> ${p.cons}</div>
    </div>
  `
    )
    .join('');
}

// ===== EVENTS =====
document.querySelectorAll('[data-mode]').forEach((b) => {
  b.addEventListener('click', () => startMode(b.dataset.mode));
});

elBtnHome.addEventListener('click', showMenu);

elSound.addEventListener('click', () => {
  sfx.on = !sfx.on;
  elSound.textContent = sfx.on ? '🔊' : '🔇';
});

document.getElementById('btn-catalog').addEventListener('click', () => {
  renderCatalog('all');
  elCatalogOverlay.classList.remove('hidden');
});
document.getElementById('btn-close-catalog').addEventListener('click', () => {
  elCatalogOverlay.classList.add('hidden');
});
elCatalogOverlay.addEventListener('click', (e) => {
  if (e.target === elCatalogOverlay) elCatalogOverlay.classList.add('hidden');
});
document.querySelectorAll('.gen-btn').forEach((b) => {
  b.addEventListener('click', () => renderCatalog(b.dataset.gen));
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (!elCatalogOverlay.classList.contains('hidden')) {
    if (e.key === 'Escape') elCatalogOverlay.classList.add('hidden');
    return;
  }

  if (state.mode === 'battle') {
    if (!state.sub.answered) {
      if (e.key === 'ArrowLeft') resolveBattle('left');
      else if (e.key === 'ArrowRight') resolveBattle('right');
      else if (e.key === 'ArrowDown') resolveBattle('draw');
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const btn = document.getElementById('btn-battle-next');
      if (btn) btn.click();
    }
  } else if (state.mode === 'sorter' && state.sub.running) {
    const bins = SORTER_MODES[state.sub.category].bins;
    if (e.key === 'ArrowLeft') handleSorterPick(bins[0].id);
    else if (e.key === 'ArrowRight') handleSorterPick(bins[bins.length - 1].id);
    else if (e.key === 'ArrowDown' && bins.length === 3) handleSorterPick(bins[1].id);
  }
});

renderBestBadges();
