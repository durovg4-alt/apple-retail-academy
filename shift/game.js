import {
  REGIONS,
  SIM_LABELS,
  CLIENT_AVATARS,
  CLIENT_NAMES,
  IPHONE_ORDERS,
  SHOWCASE_DEVICES,
  SHOWCASE_ORDERS,
  GENIUS_ORDERS,
  SHIFTS
} from './data/knowledge.js?v=4';

const STORAGE_KEY = 'apple_store_shift_records_v2';

// ===== SOUND SYNTHESIZER (WEB AUDIO API) =====
const audio = {
  enabled: true,
  ctx: null,
  ensure() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  tone(freq, dur, type = 'sine', vol = 0.08, delay = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(vol, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + dur);
  },
  playCash() {
    this.tone(880, 0.1, 'triangle', 0.09, 0);
    this.tone(1318, 0.18, 'triangle', 0.1, 0.08);
  },
  playError() {
    this.tone(220, 0.14, 'sawtooth', 0.07, 0);
    this.tone(165, 0.22, 'sawtooth', 0.07, 0.11);
  },
  playBell() {
    this.tone(1046, 0.12, 'sine', 0.06, 0);
    this.tone(784, 0.18, 'sine', 0.05, 0.1);
  },
  playTap() {
    this.tone(520, 0.04, 'sine', 0.04, 0);
  },
  playStamp() {
    this.tone(140, 0.09, 'square', 0.08, 0);
  }
};

// ===== GAME STATE =====
const state = {
  screen: 'menu', // 'menu' | 'game' | 'results'
  shift: null,
  paused: false,
  tickId: null,
  timeLeft: 0,
  spawnCooldown: 0,
  cash: 0,
  rating: 5.0,
  served: 0,
  combo: 0,
  maxCombo: 0,
  activeStation: null, // 'iphone' | 'showcase' | 'genius' | null
  showcaseFilter: 'all', // 'all' | 'MacBook' | 'iPad'
  slots: {
    iphone: null,
    showcase: null,
    genius: null
  },
  usedOrderIds: new Set(),
  log: [], // { name, badge, ok, note }
  toastTimer: null
};

// ===== DOM =====
const elMenu = document.getElementById('screen-menu');
const elGame = document.getElementById('screen-game');
const elResults = document.getElementById('screen-results');
const elShiftsGrid = document.getElementById('shifts-grid');
const elBtnHome = document.getElementById('btn-home');
const elHudBar = document.getElementById('hud-bar');
const elHudCash = document.getElementById('hud-cash');
const elHudRating = document.getElementById('hud-rating');
const elHudServed = document.getElementById('hud-served');
const elHudCombo = document.getElementById('hud-combo');
const elHudTime = document.getElementById('hud-time');
const elBtnSound = document.getElementById('btn-sound');
const elBtnCheat = document.getElementById('btn-cheat');
const elBtnPause = document.getElementById('btn-pause');
const elShiftTitle = document.getElementById('shift-title-label');
const elQueueInfo = document.getElementById('queue-indicator');
const elWorkbench = document.getElementById('workbench');
const elFloatLayer = document.getElementById('float-layer');
const elToast = document.getElementById('manager-toast');
const elPauseOverlay = document.getElementById('pause-overlay');
const elCheatOverlay = document.getElementById('cheat-overlay');
const elCheatContent = document.getElementById('cheat-content');

// ===== HELPERS =====
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const fmtMoney = (n) => n.toLocaleString('ru-RU') + ' ₽';
const fmtTime = (sec) => {
  const s = Math.max(0, Math.ceil(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function loadRecords() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveRecord(shiftId, cash, rating) {
  const rec = loadRecords();
  const prev = rec[shiftId];
  if (!prev || cash > prev.cash) {
    rec[shiftId] = { cash, rating: Number(rating.toFixed(1)) };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rec));
    } catch {}
  }
}

function showToast(ok, text) {
  clearTimeout(state.toastTimer);
  elToast.className = `manager-toast ${ok ? 'ok' : 'err'}`;
  elToast.innerHTML = `<span>${ok ? '✅' : '⚠️'}</span><span>${text}</span>`;
  elToast.classList.remove('hidden');
  state.toastTimer = setTimeout(() => {
    elToast.classList.add('hidden');
  }, 4200);
}

function spawnFloatPopup(stationKey, ok, text) {
  const card = document.getElementById(`station-${stationKey}`);
  const floor = card ? card.closest('.store-floor') : null;
  if (!card || !floor) return;
  const rCard = card.getBoundingClientRect();
  const rFloor = floor.getBoundingClientRect();

  const pop = document.createElement('div');
  pop.className = `float-pop ${ok ? 'ok' : 'err'}`;
  pop.textContent = text;
  pop.style.left = `${rCard.left - rFloor.left + rCard.width / 2}px`;
  pop.style.top = `${rCard.top - rFloor.top + 36}px`;
  elFloatLayer.appendChild(pop);
  setTimeout(() => pop.remove(), 1350);
}

// ===== MENU RENDER =====
function renderMenu() {
  const records = loadRecords();
  elShiftsGrid.innerHTML = SHIFTS.map((s) => {
    const rec = records[s.id];
    const isRush = s.id === 'rush';
    return `
      <article class="shift-card ${isRush ? 'rush' : ''}">
        <div class="shift-top">
          <span class="shift-icon">${s.icon}</span>
          <h2>${s.name}</h2>
        </div>
        <p>${s.subtitle}</p>
        <div class="shift-meta">
          <span>🎯 Цель: ${s.targetClients} клиентов · ⏱ ${fmtTime(s.duration)}</span>
          <span class="shift-best">${rec ? `Рекорд: ${fmtMoney(rec.cash)} (⭐ ${rec.rating})` : 'Новая смена'}</span>
        </div>
        <button class="primary-btn" data-shift="${s.id}" style="${isRush ? 'background:#1d1d1f;' : ''}">
          Выйти на смену →
        </button>
      </article>
    `;
  }).join('');

  elShiftsGrid.querySelectorAll('[data-shift]').forEach((btn) => {
    btn.addEventListener('click', () => startShift(btn.dataset.shift));
  });
}

function setScreen(name) {
  state.screen = name;
  elMenu.classList.toggle('hidden', name !== 'menu');
  elGame.classList.toggle('hidden', name !== 'game');
  elResults.classList.toggle('hidden', name !== 'results');

  const inGame = name === 'game';
  elBtnHome.classList.toggle('hidden', name === 'menu');
  elHudBar.classList.toggle('hidden', !inGame);
  elBtnPause.classList.toggle('hidden', !inGame);

  const lockCheat = inGame && state.shift && state.shift.noCheat;
  elBtnCheat.disabled = Boolean(lockCheat);
  elBtnCheat.title = lockCheat ? 'В Час пик шпаргалка недоступна!' : 'Открыть шпаргалку';
}

// ===== SHIFT LIFECYCLE =====
function startShift(shiftId) {
  const shift = SHIFTS.find((s) => s.id === shiftId);
  if (!shift) return;

  stopLoop();
  state.shift = shift;
  state.paused = false;
  state.timeLeft = shift.duration;
  state.spawnCooldown = 0.5;
  state.cash = 0;
  state.rating = 5.0;
  state.served = 0;
  state.combo = 0;
  state.maxCombo = 0;
  state.activeStation = null;
  state.showcaseFilter = shift.defaultFilter || 'all';
  state.slots = { iphone: null, showcase: null, genius: null };
  state.usedOrderIds = new Set();
  state.log = [];

  elShiftTitle.textContent = shift.name;
  elPauseOverlay.classList.add('hidden');
  elToast.classList.add('hidden');

  setScreen('game');
  updateStationLocks();
  updateHud();
  renderAllSlots();
  renderWorkbench();

  // Сразу запускаем первого клиента
  spawnCustomer();
  // Авто-выбираем первого клиента, чтобы игрок сразу понял, что делать
  const firstOccupied = ['iphone', 'showcase', 'genius'].find((k) => state.slots[k]);
  if (firstOccupied) selectStation(firstOccupied);

  state.tickId = setInterval(gameTick, 200);
}

function stopLoop() {
  if (state.tickId) {
    clearInterval(state.tickId);
    state.tickId = null;
  }
}

function updateStationLocks() {
  for (const key of ['iphone', 'showcase', 'genius']) {
    const el = document.getElementById(`station-${key}`);
    const unlocked = state.shift && state.shift.pool.includes(key);
    el.classList.toggle('locked', !unlocked);
  }
}

function updateHud() {
  elHudCash.textContent = fmtMoney(state.cash);
  elHudRating.textContent = state.rating.toFixed(1);
  elHudServed.textContent = `${state.served} / ${state.shift.targetClients}`;
  elHudCombo.textContent = `x${Math.max(1, state.combo)}`;
  elHudTime.textContent = fmtTime(state.timeLeft);
}

function getOrderPool(station) {
  if (station === 'iphone') return IPHONE_ORDERS;
  if (station === 'showcase') {
    const grp = state.shift && state.shift.showcaseGroup;
    if (grp === 'airpods') return SHOWCASE_ORDERS.filter((o) => o.id.startsWith('sh-ap-'));
    if (grp === 'watch') return SHOWCASE_ORDERS.filter((o) => o.id.startsWith('sh-aw-'));
    if (grp === 'macipad') return SHOWCASE_ORDERS.filter((o) => !o.id.startsWith('sh-ap-') && !o.id.startsWith('sh-aw-'));
    return SHOWCASE_ORDERS;
  }
  if (station === 'genius') return GENIUS_ORDERS;
  return [];
}

function spawnCustomer() {
  const openStations = state.shift.pool.filter((st) => !state.slots[st]);
  if (openStations.length === 0) return false;

  const station = pick(openStations);
  const pool = getOrderPool(station);
  let candidates = pool.filter((o) => !state.usedOrderIds.has(o.id));
  if (candidates.length === 0) {
    pool.forEach((o) => state.usedOrderIds.delete(o.id));
    candidates = pool;
  }
  const order = pick(candidates);
  state.usedOrderIds.add(order.id);

  const maxPatience = station === 'genius' ? 75 : 48;
  state.slots[station] = {
    station,
    name: pick(CLIENT_NAMES),
    avatar: pick(CLIENT_AVATARS),
    order: station === 'iphone' ? { ...order, boxes: shuffle(order.boxes) } : order,
    patience: maxPatience,
    maxPatience,
    // Genius Bar state
    iosScreen: 'root',
    setupStep: 0,
    hadMistake: false
  };

  audio.playBell();
  renderSlot(station);
  updateQueueBanner();
  return true;
}

function updateQueueBanner() {
  const activeCount = Object.values(state.slots).filter(Boolean).length;
  const remaining = Math.max(0, state.shift.targetClients - state.served);
  elQueueInfo.textContent =
    activeCount > 0
      ? `👥 В зале: ${activeCount} · Осталось обслужить: ${remaining}`
      : `🚪 Вход: скоро зайдёт клиент...`;
}

function gameTick() {
  if (state.paused || state.screen !== 'game') return;

  const dt = 0.2;
  state.timeLeft -= dt;

  // Проверяем, нужно ли запустить нового клиента
  const activeCount = Object.values(state.slots).filter(Boolean).length;
  state.spawnCooldown -= dt;
  if (activeCount === 0 && state.served < state.shift.targetClients) {
    spawnCustomer();
    state.spawnCooldown = state.shift.spawnInterval;
  } else if (state.spawnCooldown <= 0 && activeCount < state.shift.pool.length) {
    spawnCustomer();
    state.spawnCooldown = state.shift.spawnInterval;
  }

  // Тикаем терпение клиентов
  for (const key of ['iphone', 'showcase', 'genius']) {
    const client = state.slots[key];
    if (!client) continue;
    // Пока ты работаешь с клиентом, его терпение убывает в 2 раза медленнее
    const speed = state.activeStation === key ? 0.45 : 1.0;
    client.patience -= dt * speed;
    updatePatienceBar(key);

    if (client.patience <= 0) {
      handleClientTimeout(key);
    }
  }

  updateHud();

  // Условия окончания смены
  if (state.timeLeft <= 0 || state.rating <= 2.0 || state.served >= state.shift.targetClients) {
    finishShift();
  }
}

function handleClientTimeout(stationKey) {
  const client = state.slots[stationKey];
  if (!client) return;

  audio.playError();
  state.rating = Math.max(1.0, state.rating - 0.5);
  state.combo = 0;
  state.log.push({
    name: `${client.avatar} ${client.name}`,
    badge: client.order.shortBadge,
    ok: false,
    note: 'Клиент не дождался обслуживания и ушёл! Следи за полоской терпения.'
  });
  spawnFloatPopup(stationKey, false, '😠 Ушёл! -0.5 ⭐');
  showToast(false, `${client.name} не дождался и ушёл из магазина! Рейтинг -0.5 ⭐`);

  state.slots[stationKey] = null;
  if (state.activeStation === stationKey) {
    state.activeStation = null;
    renderWorkbench();
  }
  renderSlot(stationKey);
  updateQueueBanner();
}

// ===== RENDER STORE SLOTS =====
function renderAllSlots() {
  for (const k of ['iphone', 'showcase', 'genius']) renderSlot(k);
  updateQueueBanner();
}

function renderSlot(stationKey) {
  const card = document.getElementById(`station-${stationKey}`);
  const slotEl = document.getElementById(`slot-${stationKey}`);
  const client = state.slots[stationKey];

  card.classList.toggle('has-client', Boolean(client));
  card.classList.toggle('active', state.activeStation === stationKey && Boolean(client));

  if (!client) {
    const unlocked = state.shift && state.shift.pool.includes(stationKey);
    slotEl.innerHTML = `<div class="empty-slot">${unlocked ? 'Свободно · ждём клиента' : '🔒 Откроется в следующих днях'}</div>`;
    return;
  }

  const pct = Math.max(0, Math.min(100, (client.patience / client.maxPatience) * 100));
  const color = pct > 50 ? '#1e9e4a' : pct > 25 ? '#d98200' : '#d93025';

  slotEl.innerHTML = `
    <div class="client-widget">
      <div class="client-widget-top">
        <span class="client-avatar">${client.avatar}</span>
        <div>
          <div class="client-name">${client.name}</div>
          <div class="client-badge">${client.order.shortBadge}</div>
        </div>
      </div>
      <div class="patience-track">
        <div id="pat-${stationKey}" class="patience-fill" style="width:${pct}%;background:${color};"></div>
      </div>
    </div>
  `;
}

function updatePatienceBar(stationKey) {
  const client = state.slots[stationKey];
  const bar = document.getElementById(`pat-${stationKey}`);
  if (!client || !bar) return;
  const pct = Math.max(0, Math.min(100, (client.patience / client.maxPatience) * 100));
  bar.style.width = `${pct}%`;
  bar.style.background = pct > 50 ? '#1e9e4a' : pct > 25 ? '#d98200' : '#d93025';
}

function selectStation(stationKey) {
  if (!state.slots[stationKey]) return;
  audio.playTap();
  state.activeStation = stationKey;
  renderAllSlots();
  renderWorkbench();
}

// ===== COMPLETE CLIENT SERVICE =====
function resolveClient(stationKey, ok, message) {
  const client = state.slots[stationKey];
  if (!client) return;

  state.served += 1;
  if (ok) {
    audio.playCash();
    state.combo += 1;
    state.maxCombo = Math.max(state.maxCombo, state.combo);
    const bonus = Math.round(client.order.reward * (1 + Math.min(state.combo - 1, 4) * 0.1));
    state.cash += bonus;
    state.rating = Math.min(5.0, state.rating + 0.1);
    spawnFloatPopup(stationKey, true, `+${fmtMoney(bonus)}${state.combo > 1 ? ` 🔥x${state.combo}` : ''}`);
    showToast(true, `${client.name} доволен! ${message}`);
  } else {
    audio.playError();
    state.combo = 0;
    state.rating = Math.max(1.0, state.rating - 0.4);
    spawnFloatPopup(stationKey, false, '❌ Ошибка! -0.4 ⭐');
    showToast(false, message);
  }

  state.log.push({
    name: `${client.avatar} ${client.name}`,
    badge: client.order.shortBadge,
    ok,
    note: message
  });

  state.slots[stationKey] = null;
  state.activeStation = null;
  renderSlot(stationKey);
  updateHud();
  updateQueueBanner();

  if (state.served >= state.shift.targetClients || state.rating <= 2.0) {
    finishShift();
    return;
  }

  // Автоматически переключаемся на следующего ждущего клиента, если он есть
  const nextWaiting = ['iphone', 'showcase', 'genius'].find((k) => state.slots[k]);
  if (nextWaiting) {
    state.activeStation = nextWaiting;
    renderAllSlots();
  }
  renderWorkbench();
}

// ===== RENDER ACTIVE WORKBENCH =====
function renderWorkbench() {
  if (!state.activeStation || !state.slots[state.activeStation]) {
    elWorkbench.innerHTML = `
      <div class="workbench-idle">
        <div class="idle-icon">👆</div>
        <h3>Выбери клиента в зале выше</h3>
        <p class="muted">Кликни по любой занятой стойке (или нажми <strong>1</strong>, <strong>2</strong>, <strong>3</strong>), чтобы обслужить клиента.</p>
      </div>
    `;
    return;
  }

  const client = state.slots[state.activeStation];
  if (client.station === 'iphone') renderIphoneWorkbench(client);
  else if (client.station === 'showcase') renderShowcaseWorkbench(client);
  else if (client.station === 'genius') renderGeniusWorkbench(client);
}

// 1) СТОЙКА IPHONE — ПОЛКА СКЛАДА С КОРОБКАМИ
function renderIphoneWorkbench(client) {
  const o = client.order;
  elWorkbench.innerHTML = `
    <div class="wb-client-bar">
      <div class="wb-client-left">
        <span class="wb-avatar">${client.avatar}</span>
        <div>
          <small class="muted">${client.name} · Стойка iPhone</small>
          <p class="wb-quote">«${o.quote}»</p>
        </div>
      </div>
      <span class="hud-pill cash">Чек: ${fmtMoney(o.reward)}</span>
    </div>

    <p class="muted" style="margin-bottom:12px;">📦 <strong>Полка склада:</strong> изучи наклейки и код партии на коробках — кликни по нужной, чтобы выдать клиенту:</p>

    <div class="shelf-grid">
      ${o.boxes
        .map(
          (b, idx) => `
        <button class="box-card" data-box-idx="${idx}">
          <div>
            <div class="box-card-title">${b.model}</div>
            <div class="box-card-cap">${b.cap}</div>
          </div>
          <div class="box-sticker">
            <div>Part No. <span class="part-pill">${b.part}</span></div>
            <div style="color:#6e6e73;margin-top:4px;font-size:11px;">Designed by Apple in California</div>
            <div class="barcode-mini"></div>
          </div>
          <div class="box-give-cta">Выдать эту коробку →</div>
        </button>
      `
        )
        .join('')}
    </div>
  `;

  elWorkbench.querySelectorAll('[data-box-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const box = o.boxes[Number(btn.dataset.boxIdx)];
      resolveClient('iphone', box.ok, box.why);
    });
  });
}

// 2) ВИТРИНА MACBOOK И IPAD
function renderShowcaseWorkbench(client) {
  const o = client.order;
  const devices =
    state.showcaseFilter === 'all'
      ? SHOWCASE_DEVICES
      : SHOWCASE_DEVICES.filter((d) => d.cat === state.showcaseFilter);

  elWorkbench.innerHTML = `
    <div class="wb-client-bar">
      <div class="wb-client-left">
        <span class="wb-avatar">${client.avatar}</span>
        <div>
          <small class="muted">${client.name} · Витрина Mac, iPad и AirPods</small>
          <p class="wb-quote">«${o.quote}»</p>
        </div>
      </div>
      <span class="hud-pill cash">Чек: ${fmtMoney(o.reward)}</span>
    </div>

    <div class="showcase-tabs">
      ${['all', 'MacBook', 'iPad', 'AirPods', 'Watch']
        .map(
          (f) =>
            `<button class="filter-tab ${state.showcaseFilter === f ? 'active' : ''}" data-filter="${f}">${f === 'all' ? 'Все' : f}</button>`
        )
        .join('')}
    </div>

    <div class="showcase-grid">
      ${devices
        .map(
          (d) => `
        <button class="device-card" data-dev-id="${d.id}">
          <div class="device-icon">${d.icon}</div>
          <div class="device-name">${d.name}</div>
          <div class="device-specs">
            <span class="spec-badge">${d.diag}</span>
            <span class="spec-badge chip">${d.chip}</span>
          </div>
          <div class="device-tag">${d.tag}</div>
        </button>
      `
        )
        .join('')}
    </div>
  `;

  elWorkbench.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.playTap();
      state.showcaseFilter = btn.dataset.filter;
      renderShowcaseWorkbench(client);
    });
  });

  elWorkbench.querySelectorAll('[data-dev-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = SHOWCASE_DEVICES.find((d) => d.id === btn.dataset.devId);
      const ok = chosen.id === o.correctId;
      resolveClient(
        'showcase',
        ok,
        ok ? o.tip : `Ты выдал ${chosen.name} ${chosen.diag} (${chosen.chip}). ${o.tip}`
      );
    });
  });
}

// 3) GENIUS BAR: TRADE-IN (НАСТРОЙКИ + ШТАМПЫ) И АКТИВАЦИЯ
function renderIosSettings(client) {
  const p = client.order.phoneData;
  const s = client.iosScreen;

  if (s === 'root') {
    return {
      title: 'Настройки',
      back: null,
      html: `
        <div class="ios-group">
          <button class="ios-row tap" data-ios="cellular"><span>📡 Сотовая связь</span><span class="ios-val">${p.esimCount ? 'Вкл.' : 'Нет SIM'} ›</span></button>
          <button class="ios-row tap" data-ios="general"><span>⚙️ Основные</span><span class="ios-val">›</span></button>
          <button class="ios-row tap" data-ios="battery"><span>🔋 Аккумулятор</span><span class="ios-val">›</span></button>
        </div>
      `
    };
  }
  if (s === 'general') {
    return {
      title: 'Основные',
      back: 'root',
      html: `
        <div class="ios-group">
          <button class="ios-row tap" data-ios="about"><span>Об этом устройстве</span><span class="ios-val">›</span></button>
          <div class="ios-row"><span>Обновление ПО</span><span class="ios-val">${p.ios}</span></div>
        </div>
      `
    };
  }
  if (s === 'about') {
    const locked = p.carrierLock !== 'Без ограничений SIM';
    const parts =
      p.partsHistory && p.partsHistory.length
        ? `<div class="ios-sec">История деталей и обслуживания</div>
           <div class="ios-group">${p.partsHistory
             .map((pt) => `<div class="ios-row"><span>${pt.part}</span><span class="ios-val ${pt.isWarning ? 'warn' : 'good'}">${pt.status}</span></div>`)
             .join('')}</div>`
        : '';
    return {
      title: 'Об этом устройстве',
      back: 'general',
      html: `
        <div class="ios-group">
          <div class="ios-row"><span>Название</span><span class="ios-val">${p.name}</span></div>
          <div class="ios-row"><span>Номер модели</span><span class="ios-val"><strong>${p.modelNumber}</strong></span></div>
          <div class="ios-row"><span>Серийный номер</span><span class="ios-val">${p.serial}</span></div>
        </div>
        ${parts}
        <div class="ios-group">
          <div class="ios-row"><span>Блокировка оператором</span><span class="ios-val ${locked ? 'warn' : 'good'}">${p.carrierLock}</span></div>
        </div>
      `
    };
  }
  if (s === 'battery') {
    return {
      title: 'Аккумулятор',
      back: 'root',
      html: `
        <div class="ios-group">
          <button class="ios-row tap" data-ios="battery-health"><span>Состояние аккумулятора</span><span class="ios-val">Обычная ›</span></button>
          <div class="ios-row"><span>Зарядка</span><span class="ios-val">Оптимизированная</span></div>
        </div>
      `
    };
  }
  if (s === 'battery-health') {
    const cap = parseInt(p.batteryMaxCapacity, 10);
    return {
      title: 'Состояние аккумулятора',
      back: 'battery',
      html: `
        <div class="ios-group">
          <div class="ios-row"><span>Максимальная ёмкость</span><span class="ios-val ${cap < 88 ? 'warn' : 'good'}">${p.batteryMaxCapacity}</span></div>
          <div class="ios-row"><span>Количество циклов</span><span class="ios-val ${p.batteryCycles > 400 ? 'warn' : ''}"><strong>${p.batteryCycles}</strong></span></div>
        </div>
        <div class="ios-group">
          <div class="ios-row"><span>Дата производства</span><span class="ios-val">${p.batteryManufactured}</span></div>
          <div class="ios-row"><span>Первое использование</span><span class="ios-val">${p.batteryFirstUse}</span></div>
        </div>
      `
    };
  }
  if (s === 'cellular') {
    return {
      title: 'Сотовая связь',
      back: 'root',
      html: `
        <div class="ios-group">
          <div class="ios-row"><span>SIM-карты</span><span class="ios-val">${p.esimCount ? 'Активна' : 'Нет'}</span></div>
          <div class="ios-row"><span style="color:#0071e3;font-weight:600;">+ Добавить eSIM (QR / перенос)</span></div>
        </div>
      `
    };
  }
  return { title: 'Настройки', back: null, html: '' };
}

function renderGeniusWorkbench(client) {
  const o = client.order;

  if (o.subType === 'setup') {
    const step = o.steps[client.setupStep];
    elWorkbench.innerHTML = `
      <div class="wb-client-bar">
        <div class="wb-client-left">
          <span class="wb-avatar">${client.avatar}</span>
          <div>
            <small class="muted">${client.name} · Genius Bar (Активация и перенос)</small>
            <p class="wb-quote">«${o.quote}»</p>
          </div>
        </div>
        <span class="hud-pill">Шаг ${client.setupStep + 1} / ${o.steps.length}</span>
      </div>

      <div class="genius-layout">
        <div class="iphone-frame">
          <div class="iphone-screen">
            <div class="ios-status"><span>09:41</span><div class="island"></div><span>5G 🔋</span></div>
            <div class="ios-content" style="display:flex;flex-direction:column;justify-content:space-between;text-align:center;padding:18px 14px;">
              <div>
                <div style="font-size:38px;margin-bottom:6px;">${client.setupStep === 0 ? '👋' : client.setupStep === 1 ? '📶' : '📲'}</div>
                <h3 style="margin:0 0 6px;font-size:17px;">${step.title}</h3>
                <p class="muted" style="font-size:12.5px;">${step.desc}</p>
              </div>
              <div>
                ${step.buttons
                  .map((b, i) => `<button class="setup-btn" data-setup-btn="${i}">${b.label}</button>`)
                  .join('')}
              </div>
            </div>
          </div>
        </div>

        <div class="stamps-panel">
          <div class="rules-card">
            <strong>📲 Задача на Genius Bar</strong>
            <p class="muted" style="margin-top:6px;">Выбирай правильные пункты прямо на экране iPhone слева. Если ошибёшься — менеджер подскажет, но бонус за комбо сгорит.</p>
          </div>
        </div>
      </div>
    `;

    elWorkbench.querySelectorAll('[data-setup-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = step.buttons[Number(btn.dataset.setupBtn)];
        if (b.ok) {
          audio.playTap();
          if (client.setupStep + 1 < o.steps.length) {
            client.setupStep += 1;
            renderGeniusWorkbench(client);
          } else {
            resolveClient('genius', !client.hadMistake, o.tip);
          }
        } else {
          audio.playError();
          client.hadMistake = true;
          showToast(false, b.err);
        }
      });
    });
    return;
  }

  // Trade-In Diagnostics + Rubber Stamps
  const ios = renderIosSettings(client);
  elWorkbench.innerHTML = `
    <div class="wb-client-bar">
      <div class="wb-client-left">
        <span class="wb-avatar">${client.avatar}</span>
        <div>
          <small class="muted">${client.name} · Genius Bar (Приёмка Trade-In)</small>
          <p class="wb-quote">«${o.quote}»</p>
        </div>
      </div>
      <span class="hud-pill cash">Услуга: ${fmtMoney(o.reward)}</span>
    </div>

    <div class="genius-layout">
      <div class="iphone-frame">
        <div class="iphone-screen">
          <div class="ios-status"><span>09:41</span><div class="island"></div><span>5G 🔋</span></div>
          <div class="ios-nav">
            ${ios.back ? `<button class="ios-back" data-ios="${ios.back}">‹ Назад</button>` : `<span style="width:52px;"></span>`}
            <span>${ios.title}</span>
            <span style="width:52px;"></span>
          </div>
          <div class="ios-content">${ios.html}</div>
        </div>
      </div>

      <div class="stamps-panel">
        <div class="rules-card">
          <strong>📋 Регламент приёмки Trade-In:</strong>
          <ul>
            <li><strong>🟢 Принять по полной:</strong> без SIM-лока, без «Неизвестных деталей», батарея ≥ 88% (и &lt; 400 циклов).</li>
            <li><strong>🟡 Принять с уценкой:</strong> всё оригинальное и без SIM-лока, но батарея изношена (&lt; 88% или &gt; 400 циклов).</li>
            <li><strong>🔴 Отказать:</strong> есть «Неизвестная деталь» ИЛИ «SIM заблокирована» (Carrier Lock).</li>
          </ul>
          <p class="muted" style="margin-top:8px;">Проверь iPhone слева (Основные → Об этом устройстве и Аккумулятор → Состояние) и поставь штамп:</p>
        </div>

        <button class="stamp-btn approve" data-stamp="approve">
          <span>🟢 ПРИНЯТЬ ПО ПОЛНОЙ</span>
          <span>ШТАМП ✓</span>
        </button>
        <button class="stamp-btn discount" data-stamp="discount">
          <span>🟡 ПРИНЯТЬ С УЦЕНКОЙ</span>
          <span>ШТАМП %</span>
        </button>
        <button class="stamp-btn reject" data-stamp="reject">
          <span>🔴 ОТКАЗАТЬ В TRADE-IN</span>
          <span>ШТАМП ✕</span>
        </button>
      </div>
    </div>
  `;

  elWorkbench.querySelectorAll('[data-ios]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.playTap();
      client.iosScreen = btn.dataset.ios;
      renderGeniusWorkbench(client);
    });
  });

  elWorkbench.querySelectorAll('[data-stamp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.playStamp();
      const verdict = btn.dataset.stamp;
      resolveClient('genius', verdict === o.correctVerdict, o.tip);
    });
  });
}

// ===== END OF SHIFT =====
function finishShift() {
  stopLoop();
  const okCount = state.log.filter((x) => x.ok).length;
  const total = state.log.length;
  const acc = total > 0 ? Math.round((okCount / total) * 100) : 0;

  if (state.rating > 2.0 && state.served > 0) {
    saveRecord(state.shift.id, state.cash, state.rating);
  }

  let verdict = 'Смена завершена!';
  if (state.rating <= 2.0) verdict = '🚨 Рейтинг упал — смена остановлена';
  else if (acc >= 85 && state.rating >= 4.5) verdict = '🏆 Блестящая смена · Apple Genius!';
  else if (acc >= 65) verdict = '⭐ Хорошая смена · Консультант';

  elResults.innerHTML = `
    <div class="receipt-card">
      <div class="eyebrow">${state.shift.name} · Чек смены</div>
      <h2 style="margin:0 0 6px;font-size:26px;">${verdict}</h2>
      <p class="muted">Обслужено клиентов: ${state.served} из ${state.shift.targetClients} · Точность: ${acc}%</p>

      <div class="receipt-grid">
        <div class="receipt-stat"><span>Выручка смены</span><strong>${fmtMoney(state.cash)}</strong></div>
        <div class="receipt-stat"><span>Рейтинг магазина</span><strong>⭐ ${state.rating.toFixed(1)}</strong></div>
        <div class="receipt-stat"><span>Макс. комбо</span><strong>🔥 x${Math.max(1, state.maxCombo)}</strong></div>
      </div>

      <h3 style="margin:0 0 10px;font-size:15px;">Журнал клиентов</h3>
      <div>
        ${state.log
          .map(
            (item) => `
          <div class="log-item ${item.ok ? 'ok' : 'err'}">
            <strong>${item.ok ? '✅' : '❌'} ${item.name} — ${item.badge}</strong>
            <div style="margin-top:3px;">${item.note}</div>
          </div>
        `
          )
          .join('')}
      </div>

      <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px;">
        <button id="btn-end-menu" class="ghost-btn">← Выбор смены</button>
        <button id="btn-end-retry" class="primary-btn">↺ Ещё раз</button>
      </div>
    </div>
  `;

  setScreen('results');
  renderMenu();

  document.getElementById('btn-end-menu').addEventListener('click', () => setScreen('menu'));
  document.getElementById('btn-end-retry').addEventListener('click', () => startShift(state.shift.id));
}

// ===== CHEAT SHEET =====
function renderCheat(tab) {
  document.querySelectorAll('.cheat-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === tab));

  if (tab === 'regions') {
    elCheatContent.innerHTML = `
      <table class="cheat-table">
        <thead><tr><th>Код</th><th>Регион</th><th>iPhone 14–16</th><th>iPhone 17–18</th></tr></thead>
        <tbody>
          ${Object.values(REGIONS)
            .map(
              (r) => `<tr><td><strong>${r.code}</strong></td><td>${r.flag} ${r.country}</td><td>${SIM_LABELS[r.sim14to16]}</td><td>${SIM_LABELS[r.sim17plus]}</td></tr>`
            )
            .join('')}
        </tbody>
      </table>
      <p class="muted"><strong>Важно:</strong> iPhone 14 — последний с Lightning. USB-C и счётчик циклов батареи — с iPhone 15. Camera Control — с iPhone 16 (кроме 16e). <strong>iPhone Air</strong> — строго eSIM-only во всём мире.</p>
    `;
  } else if (tab === 'macs') {
    elCheatContent.innerHTML = `
      <table class="cheat-table">
        <thead><tr><th>Устройство</th><th>Диагонали</th><th>Актуальный процессор</th></tr></thead>
        <tbody>
          <tr><td><strong>MacBook Neo</strong> (базовый)</td><td>13"</td><td>A18 Pro</td></tr>
          <tr><td><strong>MacBook Air</strong></td><td>13", 15"</td><td>M5</td></tr>
          <tr><td><strong>MacBook Pro</strong></td><td>14", 16"</td><td>M6 (баз. 14"), M5 Pro, M5 Max</td></tr>
          <tr><td><strong>iPad (базовый)</strong></td><td>11"</td><td>A16</td></tr>
          <tr><td><strong>iPad Air</strong></td><td>11", 13"</td><td>M4</td></tr>
          <tr><td><strong>iPad Pro</strong> (OLED)</td><td>11", 13"</td><td>M5</td></tr>
        </tbody>
      </table>
    `;
  } else if (tab === 'airpods') {
    elCheatContent.innerHTML = `
      <table class="cheat-table">
        <thead><tr><th>Модель AirPods</th><th>Статус продаж</th><th>Главные особенности</th></tr></thead>
        <tbody>
          <tr><td><strong>AirPods 4 (без ANC)</strong></td><td>🟢 В наличии</td><td>Вкладыши, самые доступные, USB-C, нет шумодава и перевода</td></tr>
          <tr><td><strong>AirPods 4 (с ANC)</strong></td><td>🟢 В наличии</td><td>Вкладыши, есть активный шумодав, прозрачность, перевод в реальном времени</td></tr>
          <tr><td><strong>AirPods Pro 3</strong></td><td>🟢 В наличии</td><td>Амбушюры, топ ANC, чип H3, IP57, до 8 ч, <strong>считывают пульс</strong>, перевод</td></tr>
          <tr><td><strong>AirPods 5 (базовые)</strong></td><td>🟡 Под заказ</td><td>Новейшие вкладыши с улучшенным открытым ANC (+50%) и переводом</td></tr>
          <tr><td><strong>AirPods Max (USB-C)</strong></td><td>🟡 Под заказ</td><td>Полноразмерные накладные, премиальное ANC, Digital Crown</td></tr>
          <tr><td><strong>AirPods Pro 2 / 3 / 2</strong></td><td>🔴 НЕ продаём</td><td>Прошлые поколения сняты с продаж — переводим на AirPods Pro 3 или AirPods 4!</td></tr>
        </tbody>
      </table>
    `;
  } else if (tab === 'watch') {
    elCheatContent.innerHTML = `
      <table class="cheat-table">
        <thead><tr><th>Модель Apple Watch</th><th>Чип / мм</th><th>Главные отличия</th></tr></thead>
        <tbody>
          <tr><td><strong>Watch SE 2024</strong></td><td>S8 · 40/44 мм</td><td>Самые доступные базовые часы (Миднайт, Старлайт, Серебро)</td></tr>
          <tr><td><strong>Watch SE 3 (2025)</strong></td><td>S10 · 41/45 мм</td><td>Always-On дисплей, апноэ, 5G, сигнал SOS</td></tr>
          <tr><td><strong>Watch Series 10</strong></td><td>S10 · 42/46 мм</td><td>ЭКГ, кислород в крови, апноэ, сон, пульс, <strong>заряд 18 ч</strong></td></tr>
          <tr><td><strong>Watch Series 11</strong></td><td>S10 · 42/46 мм</td><td><strong>Сигнал о давлении</strong>, 5G, ярче дисплей, <strong>заряд 24 ч</strong></td></tr>
          <tr><td><strong>Watch Ultra 2</strong></td><td>S9 · 49 мм</td><td>Титан (натуральный/чёрный), <strong>заряд 36 ч</strong>, оффлайн Siri</td></tr>
          <tr><td><strong>Watch Ultra 3</strong></td><td>S10 · 49 мм</td><td><strong>Заряд до 42 ч</strong>, 5G + спутниковый SOS, 100 м вода (погружение 40 м)</td></tr>
        </tbody>
      </table>
    `;
  } else {
    elCheatContent.innerHTML = `
      <table class="cheat-table">
        <thead><tr><th>Что проверить</th><th>Путь в iOS</th><th>На что смотреть</th></tr></thead>
        <tbody>
          <tr><td><strong>Циклы и батарея</strong></td><td>Аккумулятор → Состояние аккумулятора</td><td>Доступно с iPhone 15. &lt; 88% или &gt; 400 циклов = уценка</td></tr>
          <tr><td><strong>Заменённые детали</strong></td><td>Основные → Об этом устройстве</td><td>Блок «История деталей и обслуживания»: Неизвестная деталь = отказ</td></tr>
          <tr><td><strong>SIM-лок и статус</strong></td><td>Основные → Об этом устройстве</td><td>«Без ограничений SIM». Первая буква модели: M (новый), F (Refurbished), N (замена)</td></tr>
          <tr><td><strong>Перенос / Сброс</strong></td><td>Quick Start / Move to iOS / Сотовая связь</td><td>eSIM не удалять со старого до переноса! При сбросе своего iPhone → «Сохранить eSIM»</td></tr>
        </tbody>
      </table>
    `;
  }
}

// ===== EVENTS =====
['iphone', 'showcase', 'genius'].forEach((key) => {
  document.getElementById(`station-${key}`).addEventListener('click', () => selectStation(key));
});

elBtnHome.addEventListener('click', () => {
  stopLoop();
  state.paused = false;
  elPauseOverlay.classList.add('hidden');
  setScreen('menu');
});

elBtnSound.addEventListener('click', () => {
  audio.enabled = !audio.enabled;
  elBtnSound.textContent = audio.enabled ? '🔊' : '🔇';
});

elBtnPause.addEventListener('click', () => {
  state.paused = true;
  elPauseOverlay.classList.remove('hidden');
});

document.getElementById('btn-resume').addEventListener('click', () => {
  state.paused = false;
  elPauseOverlay.classList.add('hidden');
});

document.getElementById('btn-restart').addEventListener('click', () => {
  startShift(state.shift.id);
});

document.getElementById('btn-to-menu').addEventListener('click', () => {
  stopLoop();
  state.paused = false;
  elPauseOverlay.classList.add('hidden');
  setScreen('menu');
});

elBtnCheat.addEventListener('click', () => {
  if (elBtnCheat.disabled) return;
  if (state.screen === 'game') state.paused = true;
  renderCheat('regions');
  elCheatOverlay.classList.remove('hidden');
});

function closeCheat() {
  elCheatOverlay.classList.add('hidden');
  if (state.screen === 'game' && elPauseOverlay.classList.contains('hidden')) {
    state.paused = false;
  }
}

document.getElementById('btn-close-cheat').addEventListener('click', closeCheat);
elCheatOverlay.addEventListener('click', (e) => {
  if (e.target === elCheatOverlay) closeCheat();
});

document.querySelectorAll('.cheat-tab').forEach((tab) => {
  tab.addEventListener('click', () => renderCheat(tab.dataset.tab));
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!elCheatOverlay.classList.contains('hidden')) {
      closeCheat();
    } else if (state.screen === 'game') {
      state.paused = !state.paused;
      elPauseOverlay.classList.toggle('hidden', !state.paused);
    }
  } else if (state.screen === 'game' && !state.paused) {
    if (e.key === '1') selectStation('iphone');
    if (e.key === '2') selectStation('showcase');
    if (e.key === '3') selectStation('genius');
  }
});

renderMenu();
setScreen('menu');
