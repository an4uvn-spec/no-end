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
    veil: $('#veil'), dim: $('#dim'), loading: $('#loading'),
    pin: $('#pin'), envelope: $('#envelope'), sack: $('#sack'),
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
  buildScenery();
  buildSparkles();
  bindEvents();

  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  const minWait = new Promise((r) => setTimeout(r, 700));
  Promise.race([Promise.all([fontsReady, minWait]), new Promise((r) => setTimeout(r, 4000))])
    .then(() => {
      els.loading.classList.add('done');
      goTo(0);
    });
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

/* ===== Chi tiết lặp lại của nền (sinh bằng JS cho gọn) ===== */
const SVGNS = 'http://www.w3.org/2000/svg';
function svgEl(tag, attrs, parent) {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

function buildScenery() {
  // Rừng thông xa
  const pines = $('#far-pines');
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let x = -20; x < 1640; x += 46 + rnd() * 30) {
    const s = 0.55 + rnd() * 0.5;
    svgEl('use', { href: '#pine', transform: `translate(${x.toFixed(0)} ${(548 + rnd() * 14).toFixed(0)}) scale(${s.toFixed(2)})` }, pines);
  }

  // Trang trí cây thông lớn: quả châu + dây đèn
  const deco = $('#tree-deco');
  const colors = ['#e04a55', '#ffd166', '#6c8fe0', '#f28cc0', '#fff'];
  const balls = [[-40, -280], [30, -300], [-70, -190], [60, -200], [0, -230], [-110, -90], [100, -100], [-30, -110], [50, -60], [-80, -50], [130, -50], [10, -160]];
  balls.forEach(([x, y], i) => svgEl('circle', { cx: x, cy: y, r: 10, fill: colors[i % 4] }, deco));
  const garlands = [[-60, -330, 60, -300], [-100, -230, 100, -200], [-140, -130, 140, -100], [-150, -60, 150, -20]];
  garlands.forEach(([x1, y1, x2, y2], gi) => {
    for (let t = 0; t <= 1.001; t += 0.125) {
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * 14;
      const b = svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 4.5, fill: gi % 2 ? '#fff3b0' : '#ffd166', class: 'bulb' }, deco);
      b.style.animationDelay = `${((t * 8 + gi) % 4) * 0.8}s`;
    }
  });

  // Dây đèn dưới mái hai quầy
  const lights = $('#stall-lights');
  [330, 570].forEach((ox) => {
    for (let i = 0; i <= 10; i++) {
      const b = svgEl('circle', { cx: ox + i * 22, cy: 602 - 206 + Math.sin(i / 10 * Math.PI) * 8, r: 5, fill: colors[i % 4], class: 'bulb' }, lights);
      b.style.animationDelay = `${(i % 4) * 0.8}s`;
    }
  });

  // Hàng rào
  const fence = $('#fence');
  svgEl('rect', { x: 0, y: 590, width: 1600, height: 14, rx: 7, fill: '#3e9c95' }, fence);
  svgEl('rect', { x: 0, y: 620, width: 1600, height: 14, rx: 7, fill: '#3e9c95' }, fence);
  for (let x = 20; x < 1600; x += 110) {
    svgEl('rect', { x, y: 568, width: 26, height: 82, rx: 7, fill: '#48b0a8' }, fence);
    svgEl('ellipse', { cx: x + 13, cy: 569, rx: 16, ry: 7, fill: '#fff' }, fence);
  }
}

function buildSparkles() {
  const cols = ['#ffd166', '#e04a55', '#6c8fe0', '#4fb276', '#f28cc0'];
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
  els.stage.addEventListener('click', onStageTap);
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

function onStageTap() {
  if (scene === 1 && els.hint.classList.contains('show')) goTo(2);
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

function setPose(p) { els.pin.dataset.pose = p; }
function show(el, on = true) { el.classList.toggle('show', on); }

/* Cảnh 0 — Cổng */
function enter0() {
  els.veil.classList.remove('off');
}

function onStart(e) {
  e.stopPropagation();
  startMusic();              // phải nằm trong handler chạm (iOS)
  goTo(1);
}

/* Cảnh 1 — Chào hỏi */
function enter1() {
  els.veil.classList.add('off');
  setPose('idle');
  later(() => els.pin.classList.add('in'), 900);
  later(() => { els.pin.classList.add('shown'); els.pin.classList.remove('in'); }, 2300);
  later(() => setPose('wave'), 2400);
  later(() => setPose('idle'), 2400 + 1100 * 3);
  later(() => { els.hint.textContent = CONTENT.hintContinue; show(els.hint); }, 2400 + 1100 * 3 + 300);
}

/* Cảnh 2 — Thiệp rơi */
function enter2() {
  show(els.hint, false);
  startSnow();
  setPose('look');
  const env = els.envelope;
  later(() => env.classList.add('falling'), 700);
  later(() => setPose('hold'), 700 + 3600);
  const land = () => {
    env.classList.remove('falling');
    env.classList.add('landed');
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

/* Cảnh 3 — Lời chúc */
function enter3() {
  show(els.cta, false);
  const env = els.envelope;
  env.classList.remove('ready');
  env.classList.add('open');
  els.dim.classList.add('on');
  setPose('hold');

  // Thiệp phóng ra phía còn trống (trái/phải) so với nhân vật
  const pinBox = els.pin.getBoundingClientRect();
  const stageBox = els.stage.getBoundingClientRect();
  const pinCenter = (pinBox.left + pinBox.width / 2 - stageBox.left) / stageBox.width;
  els.letter.classList.toggle('side-left', pinCenter > 0.5);

  later(() => {
    env.classList.add('emptied');
    zoomFrom(els.letter, env, 1300);
  }, 1900);

  // Lời chúc hiện từng dòng, chậm rãi
  const start = 1900 + 1200;
  const step = 1100;
  later(() => els.letterTo.classList.add('on'), start);
  const lines = [...els.letterBody.children];
  lines.forEach((l, i) => later(() => l.classList.add('on'), start + step * (i + 1)));
  const after = start + step * (lines.length + 1);
  later(() => els.letterSign.classList.add('on'), after);
  later(() => show(els.btnSurprise), after + 1200);
}

/* Phóng phần tử `el` từ vị trí của `from` ra vị trí của nó (FLIP) */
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

  later(() => els.sack.classList.add('in'), 2000);
  later(() => els.sack.classList.add('shake'), 3000);
  later(() => flyGift(), 4600);
}

function flyGift() {
  const g = els.gift;
  show(g);
  setPose('happy');
  later(() => { els.sack.classList.add('out'); }, 900);
  later(() => setPose('idle'), 3200);

  const ready = () => { g.classList.add('ready'); };
  if (reduced || !g.animate) { ready(); return; }

  const a = els.sack.getBoundingClientRect();
  const b = g.getBoundingClientRect();
  const dx = a.left + a.width / 2 - (b.left + b.width / 2);
  const dy = a.top + a.height * 0.3 - (b.top + b.height / 2);
  const lift = b.height * 1.6;
  const anim = g.animate([
    { transform: `translate(${dx}px, ${dy}px) scale(.25) rotate(0deg)`, opacity: 0 },
    { offset: 0.15, opacity: 1 },
    { offset: 0.5, transform: `translate(${dx * 0.5}px, ${dy - lift}px) scale(.8) rotate(-14deg)` },
    { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 1 },
  ], { duration: 1800, easing: 'cubic-bezier(.4,.1,.3,1)' });
  anim.onfinish = ready;
}

function onGiftTap() {
  if (scene !== 4 || !els.gift.classList.contains('ready') || busy) return;
  busy = true;
  els.gift.classList.add('opened');
  setPose('happy');
  later(() => els.gift.classList.add('gone'), 900);
  later(showResult, 1500);
  later(() => setPose('idle'), 3800);
}

function showResult() {
  makeQR(CONTENT.finalLink);
  const pinBox = els.pin.getBoundingClientRect();
  const stageBox = els.stage.getBoundingClientRect();
  els.result.classList.toggle('side-left', (pinBox.left + pinBox.width / 2 - stageBox.left) / stageBox.width > 0.5);
  show(els.result);
}

function makeQR(url) {
  if (typeof qrcode === 'undefined') {
    els.qr.textContent = 'QR';
    return;
  }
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
  els.gift.getAnimations && els.gift.getAnimations().forEach((a) => a.cancel());
  els.envelope.className = 'envelope';
  els.sack.className = 'sack';
  els.pin.className = 'pin';
  setPose('idle');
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
let dpr = 1;

function resizeSnow() {
  const c = $('#snow');
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = innerWidth * dpr;
  c.height = innerHeight * dpr;
  if (snowCtx) snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function startSnow() {
  if (reduced || snowRAF) return;
  const c = $('#snow');
  snowCtx = c.getContext('2d');
  resizeSnow();
  flakes.length = 0;
  for (let i = 0; i < FLAKE_COUNT; i++) {
    flakes.push({
      x: Math.random() * innerWidth,
      y: -Math.random() * innerHeight,     // bắt đầu trên đỉnh, rơi xuống dần
      r: 1 + Math.random() * 2.6,
      vy: 10 + Math.random() * 22,          // px/giây — chậm
      sway: 6 + Math.random() * 14,
      ph: Math.random() * Math.PI * 2,
      a: 0.45 + Math.random() * 0.5,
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
  snowCtx.fillStyle = '#fff';
  for (const f of flakes) {
    f.y += f.vy * dt;
    f.ph += dt * 0.6;
    const x = f.x + Math.sin(f.ph) * f.sway;
    if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
    snowCtx.globalAlpha = f.a;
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
