/* =====================================================
   NỘI DUNG — sửa toàn bộ chữ tại đây
   ===================================================== */
const CONTENT = {
  recipientParam: 'to',          // ?to=Tên → "Gửi Tên,"
  defaultRecipient: 'bạn',
  startBtn: 'Chạm để bắt đầu 🎄',
  hintContinue: 'Chạm để tiếp tục',
  ctaOpenCard: 'Mở thiệp nhé? 💌',
  ctaSurprise: 'Còn một bất ngờ nữa 🎁',
  ctaTapGift: 'Chạm vào hộp quà',

  letterTitle: 'Merry Christmas',
  letterTo: 'Gửi {name},',
  lines: [
    'Giữa mùa đông lấp lánh ánh đèn,',
    'chúc {name} một mùa Giáng Sinh thật ấm áp,',
    'tràn ngập niềm vui và tiếng cười.',
    '',
    'Mong năm mới mang đến cho {name}',
    'thật nhiều điều tuyệt vời nhé! 🎄✨',
  ],
  signature: '— Với yêu thương 💝',

  resultTitle: 'Quà cho {name}!',
  resultSub: 'Một món quà nhỏ đang chờ bạn mở',
  openBtn: 'Mở ngay ✨',
  replayBtn: 'Xem lại từ đầu',
  resultNote: 'Hoặc chụp màn hình mã QR để mở sau',
  finalLink: 'https://example.com',
};

/* ===================================================== */

const ASSETS = [
  'assets/bg/town.jpg',
  'assets/character/idle.png',
  'assets/character/jump.png',
  'assets/character/giggle.png',
];

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s) => document.querySelector(s);

const els = {};
let scene = -1;
let music = null;
let muted = false;
let recipient = CONTENT.defaultRecipient;
let timers = [];
let busy = false;

function later(fn, ms) {
  const id = setTimeout(fn, reduced ? Math.min(ms, 400) : ms);
  timers.push(id);
  return id;
}
function clearTimers() { timers.forEach(clearTimeout); timers = []; }
const fill = (s) => s.replace(/\{name\}/g, recipient);

/* ===== Khởi động ===== */
document.addEventListener('DOMContentLoaded', init);

function init() {
  Object.assign(els, {
    body: document.body,
    veil: $('#veil'), dim: $('#dim'), loading: $('#loading'), loadingFill: $('#loading-fill'),
    hero: $('#hero'), sprite: $('#hero-sprite'), envelope: $('#envelope'), sack: $('#sack'),
    hint: $('#hint'), cta: $('#cta'),
    letter: $('#letter'), letterBody: $('#letter-body'), letterTo: $('#letter-to'),
    letterSign: $('#letter-sign'), btnSurprise: $('#btn-surprise'),
    gift: $('#gift'), giftHint: $('#gift-hint'), sparkles: $('#gift .sparkles'),
    result: $('#result'), qr: $('#qr'),
    btnStart: $('#btn-start'), btnOpen: $('#btn-open-link'), btnReplay: $('#btn-replay'),
    audio: $('#audio-toggle'), stage: $('#stage'),
  });

  readRecipient();
  fillTexts();
  buildSparkles();
  bindEvents();

  preload().then(() => {
    els.loading.classList.add('done');
    goTo(0);
  });
}

/* Tải trước ảnh nền + nhân vật, có thanh tiến trình */
function preload() {
  let done = 0;
  const total = ASSETS.length + 1;
  const tick = () => { done++; els.loadingFill.style.transform = `scaleX(${Math.max(0.05, done / total)})`; };
  const imgs = ASSETS.map((src) => new Promise((res) => {
    const im = new Image();
    im.onload = im.onerror = () => { tick(); res(); };
    im.src = src;
  }));
  const fonts = (document.fonts ? document.fonts.ready : Promise.resolve()).then(tick);
  const all = Promise.all([...imgs, fonts, new Promise((r) => setTimeout(r, 600))]);
  return Promise.race([all, new Promise((r) => setTimeout(r, 8000))]);
}

function readRecipient() {
  const raw = new URLSearchParams(location.search).get(CONTENT.recipientParam);
  if (raw && raw.trim()) recipient = raw.trim().slice(0, 30);
}

/* Mọi chữ đưa vào DOM qua textContent → đã được escape */
function fillTexts() {
  els.btnStart.textContent = CONTENT.startBtn;
  $('#letter-title').textContent = CONTENT.letterTitle;
  els.letterTo.textContent = fill(CONTENT.letterTo);
  els.letterSign.textContent = fill(CONTENT.signature);
  els.btnSurprise.textContent = CONTENT.ctaSurprise;
  els.giftHint.textContent = CONTENT.ctaTapGift;
  $('#result-title').textContent = fill(CONTENT.resultTitle);
  $('#result-sub').textContent = fill(CONTENT.resultSub);
  $('#result-note').textContent = CONTENT.resultNote;
  els.btnOpen.textContent = CONTENT.openBtn;
  els.btnOpen.href = CONTENT.finalLink;
  els.btnReplay.textContent = CONTENT.replayBtn;

  els.letterBody.innerHTML = '';
  CONTENT.lines.forEach((t) => {
    const d = document.createElement('div');
    d.className = 'line' + (t ? '' : ' blank');
    d.textContent = fill(t);
    els.letterBody.appendChild(d);
  });
}

function buildSparkles() {
  const cols = ['#f6b83b', '#ee6248', '#3fa7a9', '#ffffff', '#ff9e80'];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r = 9 + (i % 3) * 3;
    const s = document.createElement('i');
    s.style.background = cols[i % cols.length];
    s.style.setProperty('--dx', `${(Math.cos(a) * r).toFixed(1)}cqh`);
    s.style.setProperty('--dy', `${(Math.sin(a) * r - 4).toFixed(1)}cqh`);
    s.style.animationDelay = `${(i % 4) * 0.05}s`;
    els.sparkles.appendChild(s);
  }
}

/* ===== Sự kiện ===== */
function bindEvents() {
  els.btnStart.addEventListener('click', onStart);
  els.stage.addEventListener('click', () => { if (scene === 1 && els.hint.classList.contains('show')) goTo(2); });
  els.cta.addEventListener('click', (e) => { e.stopPropagation(); if (scene === 2) goTo(3); });
  els.envelope.addEventListener('click', (e) => { e.stopPropagation(); if (scene === 2 && els.envelope.classList.contains('landed')) goTo(3); });
  els.btnSurprise.addEventListener('click', (e) => { e.stopPropagation(); if (scene === 3) goTo(4); });
  els.gift.addEventListener('click', (e) => { e.stopPropagation(); onGiftTap(); });
  els.btnReplay.addEventListener('click', (e) => { e.stopPropagation(); replay(); });
  els.audio.addEventListener('click', toggleMute);

  document.addEventListener('visibilitychange', () => {
    if (!music) return;
    if (document.hidden) music.pause();
    else if (!muted) music.play().catch(() => {});
  });

  window.addEventListener('resize', resizeSnow);
}

/* ===== Âm thanh ===== */
function startMusic() {
  if (!music) {
    music = new Audio('assets/audio/bgm.mp3');
    music.loop = true;
    music.volume = 0.55;
  }
  music.muted = muted;
  music.play().catch(() => {});
  els.audio.classList.add('show');
}

function toggleMute(e) {
  e.stopPropagation();
  muted = !muted;
  if (music) {
    music.muted = muted;
    if (!muted && music.paused) music.play().catch(() => {});
  }
  els.audio.classList.toggle('muted', muted);
  els.audio.setAttribute('aria-label', muted ? 'Bật nhạc' : 'Tắt nhạc');
}

/* ===== State machine ===== */
function goTo(n) {
  scene = n;
  els.body.dataset.scene = String(n);
  ({ 0: enter0, 1: enter1, 2: enter2, 3: enter3, 4: enter4 })[n]();
}

/* idle | jump | giggle */
function anim(name) { els.sprite.dataset.anim = name; }
function show(el, on = true) { el.classList.toggle('show', on); }

/* Cảnh 0 — Cổng */
function enter0() { els.veil.classList.remove('off'); }

function onStart(e) {
  e.stopPropagation();
  startMusic();              // phải nằm trong handler chạm (iOS)
  goTo(1);
}

/* Cảnh 1 — Chào hỏi: xuất hiện, nhảy mừng, rồi đứng thở */
function enter1() {
  els.veil.classList.add('off');
  anim('idle');
  later(() => els.hero.classList.add('in'), 900);
  later(() => { els.hero.classList.add('shown'); els.hero.classList.remove('in'); }, 2200);
  later(() => anim('jump'), 2300);
  later(() => anim('idle'), 2300 + 900 * 3);
  later(() => { els.hint.textContent = CONTENT.hintContinue; show(els.hint); }, 2300 + 900 * 3 + 400);
}

/* Cảnh 2 — Thiệp rơi vào tay */
function enter2() {
  show(els.hint, false);
  startSnow();
  anim('idle');
  const env = els.envelope;
  later(() => env.classList.add('falling'), 700);
  const land = () => {
    env.classList.remove('falling');
    env.classList.add('landed');
    anim('giggle');
    later(() => {
      env.classList.add('ready');
      els.cta.textContent = CONTENT.ctaOpenCard;
      show(els.cta);
    }, 900);
  };
  if (reduced) later(land, 1200);
  else env.addEventListener('animationend', function h(ev) {
    if (ev.animationName !== 'fall') return;
    env.removeEventListener('animationend', h);
    if (scene === 2) land();
  });
}

/* Thẻ phóng ra phía còn trống so với nhân vật */
function pickSide(panel) {
  const h = els.hero.getBoundingClientRect();
  const s = els.stage.getBoundingClientRect();
  panel.classList.toggle('side-left', (h.left + h.width / 2 - s.left) / s.width > 0.5);
}

/* Cảnh 3 — Lời chúc */
function enter3() {
  show(els.cta, false);
  const env = els.envelope;
  env.classList.remove('ready');
  env.classList.add('open');
  els.dim.classList.add('on');
  anim('idle');
  pickSide(els.letter);

  later(() => {
    env.classList.add('emptied');
    zoomFrom(els.letter, env, 1300);
  }, 1900);

  const start = 1900 + 1200;
  const step = 1100;
  later(() => els.letterTo.classList.add('on'), start);
  const lines = [...els.letterBody.children];
  lines.forEach((l, i) => later(() => l.classList.add('on'), start + step * (i + 1)));
  const after = start + step * (lines.length + 1);
  later(() => els.letterSign.classList.add('on'), after);
  later(() => show(els.btnSurprise), after + 1200);
}

/* Phóng `el` từ vị trí của `from` ra chỗ của nó (FLIP) */
function zoomFrom(el, from, dur) {
  el.style.transition = 'none';
  el.style.transform = '';
  show(el);
  if (reduced) {
    el.style.opacity = '0';
    void el.offsetWidth;
    el.style.transition = 'opacity .8s ease';
    el.style.opacity = '';
    return;
  }
  const a = from.getBoundingClientRect();
  const b = el.getBoundingClientRect();
  const s = (a.width * 0.85) / b.width;
  const dx = a.left + a.width / 2 - (b.left + b.width / 2);
  const dy = a.top + a.height / 2 - (b.top + b.height / 2) - a.height * 0.3;
  el.style.transform = `translate(${dx}px, ${dy}px) scale(${s}) rotate(-6deg)`;
  el.style.opacity = '0.4';
  void el.offsetWidth;
  el.style.transition = `transform ${dur}ms cubic-bezier(.25,.9,.3,1), opacity ${dur * 0.5}ms ease`;
  el.style.transform = '';
  el.style.opacity = '';
}

function zoomTo(el, to, dur, done) {
  if (reduced) {
    el.style.transition = 'opacity .6s ease';
    el.style.opacity = '0';
    later(() => { show(el, false); el.style.opacity = ''; done && done(); }, 600);
    return;
  }
  const a = to.getBoundingClientRect();
  const b = el.getBoundingClientRect();
  const s = (a.width * 0.6) / b.width;
  const dx = a.left + a.width / 2 - (b.left + b.width / 2);
  const dy = a.top + a.height / 2 - (b.top + b.height / 2);
  el.style.transition = `transform ${dur}ms cubic-bezier(.5,0,.7,.4), opacity ${dur}ms ease`;
  el.style.transform = `translate(${dx}px, ${dy}px) scale(${s}) rotate(-6deg)`;
  el.style.opacity = '0';
  later(() => {
    show(el, false);
    el.style.transition = 'none';
    el.style.transform = '';
    el.style.opacity = '';
    done && done();
  }, dur);
}

/* Cảnh 4 — Quà */
function enter4() {
  show(els.btnSurprise, false);
  const env = els.envelope;
  zoomTo(els.letter, env, 1000, () => {
    els.dim.classList.remove('on');
    env.classList.add('away');
  });
  later(() => { els.sack.classList.add('in'); anim('giggle'); }, 2000);
  later(() => els.sack.classList.add('shake'), 3000);
  later(flyGift, 4600);
}

function flyGift() {
  const g = els.gift;
  show(g);
  anim('jump');
  later(() => els.sack.classList.add('out'), 900);
  later(() => anim('idle'), 900 * 3);

  const ready = () => g.classList.add('ready');
  if (reduced || !g.animate) { ready(); return; }

  const a = els.sack.getBoundingClientRect();
  const b = g.getBoundingClientRect();
  const dx = a.left + a.width / 2 - (b.left + b.width / 2);
  const dy = a.top + a.height * 0.3 - (b.top + b.height / 2);
  const lift = b.height * 1.6;
  const fly = g.animate([
    { transform: `translate(${dx}px, ${dy}px) scale(.25) rotate(0deg)`, opacity: 0 },
    { offset: 0.15, opacity: 1 },
    { offset: 0.5, transform: `translate(${dx * 0.5}px, ${dy - lift}px) scale(.8) rotate(-14deg)` },
    { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 1 },
  ], { duration: 1800, easing: 'cubic-bezier(.4,.1,.3,1)' });
  fly.onfinish = ready;
}

function onGiftTap() {
  if (scene !== 4 || !els.gift.classList.contains('ready') || busy) return;
  busy = true;
  els.gift.classList.add('opened');
  anim('jump');
  later(() => els.gift.classList.add('gone'), 900);
  later(showResult, 1500);
  later(() => anim('idle'), 900 * 4);
}

function showResult() {
  makeQR(CONTENT.finalLink);
  pickSide(els.result);
  show(els.result);
}

function makeQR(url) {
  if (typeof qrcode === 'undefined') { els.qr.textContent = 'QR'; return; }
  const q = qrcode(0, 'M');
  q.addData(url);
  q.make();
  els.qr.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
}

/* Xem lại: reset mọi thứ, quay về cảnh 1 (nhạc vẫn chạy) */
function replay() {
  clearTimers();
  busy = false;
  stopSnow();
  els.dim.classList.remove('on');
  [els.hint, els.cta, els.btnSurprise, els.letter, els.result, els.gift].forEach((e) => show(e, false));
  els.letter.removeAttribute('style');
  els.gift.className = 'gift';
  if (els.gift.getAnimations) els.gift.getAnimations().forEach((a) => a.cancel());
  els.envelope.className = 'envelope';
  els.sack.className = 'sack';
  els.hero.className = 'hero';
  anim('idle');
  [els.letterTo, els.letterSign, ...els.letterBody.children].forEach((e) => e.classList.remove('on'));
  if (music && !muted && music.paused) music.play().catch(() => {});
  goTo(1);
}

/* ===== Tuyết (canvas, chậm & nhẹ) ===== */
const flakes = [];
const FLAKE_COUNT = 70;
let snowRAF = 0;
let lastT = 0;
let snowCtx = null;

function resizeSnow() {
  const c = $('#snow');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = innerWidth * dpr;
  c.height = innerHeight * dpr;
  if (snowCtx) snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function startSnow() {
  if (reduced || snowRAF) return;
  snowCtx = $('#snow').getContext('2d');
  resizeSnow();
  flakes.length = 0;
  for (let i = 0; i < FLAKE_COUNT; i++) {
    flakes.push({
      x: Math.random() * innerWidth,
      y: -Math.random() * innerHeight,
      r: 1.2 + Math.random() * 2.8,
      vy: 10 + Math.random() * 22,          // px/giây — chậm
      sway: 6 + Math.random() * 14,
      ph: Math.random() * Math.PI * 2,
      a: 0.6 + Math.random() * 0.4,
    });
  }
  lastT = performance.now();
  snowRAF = requestAnimationFrame(tick);
}

function tick(t) {
  const dt = Math.min((t - lastT) / 1000, 0.05);
  lastT = t;
  const w = innerWidth, h = innerHeight;
  snowCtx.clearRect(0, 0, w, h);
  for (const f of flakes) {
    f.y += f.vy * dt;
    f.ph += dt * 0.6;
    const x = f.x + Math.sin(f.ph) * f.sway;
    if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
    // viền xanh rất nhạt để bông tuyết vẫn thấy trên mây trắng
    snowCtx.globalAlpha = f.a * 0.35;
    snowCtx.fillStyle = '#7fb6d8';
    snowCtx.beginPath();
    snowCtx.arc(x, f.y + 0.6, f.r + 0.6, 0, Math.PI * 2);
    snowCtx.fill();
    snowCtx.globalAlpha = f.a;
    snowCtx.fillStyle = '#fff';
    snowCtx.beginPath();
    snowCtx.arc(x, f.y, f.r, 0, Math.PI * 2);
    snowCtx.fill();
  }
  snowCtx.globalAlpha = 1;
  snowRAF = requestAnimationFrame(tick);
}

function stopSnow() {
  cancelAnimationFrame(snowRAF);
  snowRAF = 0;
  if (snowCtx) snowCtx.clearRect(0, 0, innerWidth, innerHeight);
}
