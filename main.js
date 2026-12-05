/* =====================================================
   NỘI DUNG — sửa toàn bộ chữ tại đây
   ===================================================== */
const CONTENT = {
  recipientParam: 'to',          // ?to=Tên → "Gửi Tên,"
  defaultRecipient: 'bạn',
  // [chữ trong ngoặc vuông] được tô màu nhấn
  gateTitle: 'Giáng Sinh\n[An Lành]',
  startBtn: 'Chạm để bắt đầu',
  ctaSurprise: 'Còn một bất ngờ nữa 🎁',

  letterTitle: 'Merry [Christmas]',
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

  resultTitle: 'Quà cho [{name}]!',
  resultSub: 'Một món quà nhỏ đang chờ bạn mở',
  openBtn: 'Mở ngay ✨',
  replayBtn: 'Xem lại từ đầu',
  resultNote: 'Hoặc chụp màn hình mã QR để mở sau',
  finalLink: 'https://example.com',
};

/* ===================================================== */

const ASSETS = [
  'assets/bg/town.jpg',
  'assets/bg/town-fg.png',
  'assets/character/idle.png',
  'assets/character/jump.png',
  'assets/character/giggle.png',
  'assets/character/walk.png',
  'assets/character/turn.png',
  'assets/character/love.png',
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
  const id = setTimeout(fn, ms);
  timers.push(id);
  return id;
}
function clearTimers() { timers.forEach(clearTimeout); timers = []; }
const fill = (s) => s.replace(/\{name\}/g, recipient);

/* Ghi chữ vào phần tử: [..] → <span class="hl">, \n → <br>; mọi chữ qua textContent (đã escape) */
function setRich(el, str) {
  el.textContent = '';
  str.split('\n').forEach((lineStr, li) => {
    if (li) el.appendChild(document.createElement('br'));
    lineStr.split(/(\[[^\]]*\])/).forEach((part) => {
      if (!part) return;
      if (part[0] === '[' && part[part.length - 1] === ']') {
        const sp = document.createElement('span');
        sp.className = 'hl';
        sp.textContent = part.slice(1, -1);
        el.appendChild(sp);
      } else el.appendChild(document.createTextNode(part));
    });
  });
}

/* ===== Khởi động ===== */
document.addEventListener('DOMContentLoaded', init);

function init() {
  Object.assign(els, {
    body: document.body,
    veil: $('#veil'), dim: $('#dim'), loading: $('#loading'), loadingFill: $('#loading-fill'),
    hero: $('#hero'), sprite: $('#hero-sprite'), envelope: $('#envelope'), sack: $('#sack'),
    pointer: $('#pointer'),
    letter: $('#letter'), letterBody: $('#letter-body'), letterTo: $('#letter-to'),
    letterSign: $('#letter-sign'), btnSurprise: $('#btn-surprise'),
    gift: $('#gift'), sparkles: $('#gift .sparkles'),
    result: $('#result'), qr: $('#qr'),
    btnStart: $('#btn-start'), btnOpen: $('#btn-open-link'), btnReplay: $('#btn-replay'),
    audio: $('#audio-toggle'), stage: $('#stage'),
  });

  if (reduced) document.body.classList.add('reduced');
  readRecipient();
  fillTexts();
  buildSparkles();
  bindEvents();
  startWheel();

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
  setRich($('#gate-title'), CONTENT.gateTitle);
  els.btnStart.textContent = CONTENT.startBtn;
  setRich($('#letter-title'), CONTENT.letterTitle);
  els.letterTo.textContent = fill(CONTENT.letterTo);
  els.letterSign.textContent = fill(CONTENT.signature);
  els.btnSurprise.textContent = CONTENT.ctaSurprise;
  setRich($('#result-title'), fill(CONTENT.resultTitle));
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
    s.style.setProperty('--dx', `calc(${(Math.cos(a) * r).toFixed(1)} * var(--qh))`);
    s.style.setProperty('--dy', `calc(${(Math.sin(a) * r - 4).toFixed(1)} * var(--qh))`);
    s.style.animationDelay = `${(i % 4) * 0.05}s`;
    els.sparkles.appendChild(s);
  }
}

/* ===== Sự kiện ===== */
function bindEvents() {
  els.btnStart.addEventListener('click', onStart);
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

  window.addEventListener('resize', () => { resizeSnow(); sizeWheel(); if (pointTarget) placePointer(pointTarget); });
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
  if (n === scene) return;          // tránh chạm 2 lần vào cùng một cảnh
  scene = n;
  els.body.dataset.scene = String(n);
  ({ 0: enter0, 1: enter1, 2: enter2, 3: enter3, 4: enter4 })[n]();
}

/* ===== Nhân vật: phát sprite sheet bằng JS (chạy ổn định trên mọi iOS) =====
   Mỗi file là 1 hàng khung 140×330, nhịp cơ bản 10 khung/giây.
   rate: số nhịp cho mỗi khung (2 = 5 khung/giây). */
const SPRITES = {
  idle:   { n: 20, pingpong: true },
  jump:   { n: 9 },
  giggle: { n: 12, pingpong: true },
  walk:   { n: 2, rate: 2 },      // dáng nghiêng (từ clip xoay)
  turn:   { n: 11 },               // từ nghiêng quay mặt ra người xem
  love:   { n: 24 },               // chắp tay, thả tim
};
let spr = null;
let sprTimer = 0;
/* anim(tên) lặp mãi; anim(tên, xong) chạy 1 lần rồi gọi xong() */
function anim(name, done) {
  if (spr && spr.name === name && !done) return;
  const def = SPRITES[name];
  spr = { name, n: def.n, pingpong: !!def.pingpong, rate: def.rate || 1, tick: 0, f: 0, dir: 1, done: done || null };
  els.sprite.style.backgroundImage = `url(assets/character/${name}.png)`;
  els.sprite.style.backgroundSize = `${def.n * 100}% 100%`;
  drawFrame();
  if (!sprTimer) sprTimer = setInterval(stepFrame, 100);
}
function drawFrame() {
  els.sprite.style.backgroundPosition = `${spr.n > 1 ? (spr.f / (spr.n - 1)) * 100 : 0}% 0`;
}
function stepFrame() {
  if (!spr) return;
  if (++spr.tick < spr.rate) return;
  spr.tick = 0;
  if (spr.done) {
    if (spr.f >= spr.n - 1) { const d = spr.done; spr.done = null; d(); return; }
    spr.f++;
  } else if (spr.pingpong) {
    if (spr.f + spr.dir >= spr.n || spr.f + spr.dir < 0) spr.dir *= -1;
    spr.f += spr.dir;
  } else spr.f = (spr.f + 1) % spr.n;
  drawFrame();
}

/* ===== Tay chỉ trỏ vào vật cần chạm (không kèm chữ) ===== */
let pointTarget = null;
function placePointer(target) {
  const s = els.stage.getBoundingClientRect();
  const r = target.getBoundingClientRect();
  const cy = r.top + r.height / 2 - s.top;
  els.pointer.style.left = `${r.left + r.width / 2 - s.left}px`;
  els.pointer.style.top = `${cy}px`;
  els.pointer.classList.toggle('from-top', cy > s.height * 0.6);
}
function pointAt(target) {
  pointTarget = target;
  placePointer(target);
  show(els.pointer);
}
function hidePointer() {
  pointTarget = null;
  show(els.pointer, false);
}
function show(el, on = true) { el.classList.toggle('show', on); }

/* Cảnh 0 — Cổng */
function enter0() { els.veil.classList.remove('off'); }

function onStart(e) {
  e.stopPropagation();
  startMusic();              // phải nằm trong handler chạm (iOS)
  goTo(1);
}

/* Cảnh 1 — Chào hỏi: đi từ mép trái vào, quay mặt ra, chắp tay thả tim.
   Tuyết bắt đầu rơi, ~1,5 giây sau thiệp rơi (cảnh 2) — tự chạy, không cần chạm. */
const T_WALK = 3200, T_TURN = 1100, T_LOVE = 2400, T_SNOW_LEAD = 1500;
function enter1() {
  els.veil.classList.add('off');
  els.body.classList.add('moving');
  els.hero.classList.add('walking');
  anim(reduced ? 'idle' : 'walk');
  const turnAt = reduced ? 1000 : T_WALK;
  later(() => {
    els.hero.classList.remove('walking');
    els.hero.classList.add('shown');
    anim('turn', () => anim('love', () => anim('idle')));
  }, turnAt);
  const snowAt = turnAt + T_TURN + T_LOVE * 0.6;
  later(startSnow, snowAt);
  later(() => goTo(2), snowAt + T_SNOW_LEAD);
}

/* Cảnh 2 — Thiệp rơi như chiếc lá, đáp vào tay */
function enter2() {
  const env = els.envelope;
  const land = () => {
    env.classList.remove('falling');
    env.classList.add('landed');
    els.hero.classList.add('catch');
    later(() => els.hero.classList.remove('catch'), 700);
    later(() => env.classList.add('ready'), 900);          // rung nhẹ để gợi ý
    later(() => { if (scene === 2) pointAt(env); }, 3400); // chưa chạm thì hiện tay chỉ
  };
  env.classList.add('falling');
  if (reduced || !env.animate) {
    env.style.transition = 'opacity 1.2s ease';
    env.style.opacity = '0';
    void env.offsetWidth;
    env.style.opacity = '';
    later(() => { env.style.transition = ''; land(); }, 1300);
    return;
  }
  const fall = env.animate(leafFrames(env), { duration: 6500, easing: 'linear', fill: 'both' });
  fall.onfinish = () => { if (scene === 2) { fall.cancel(); land(); } };
  leafAnim = fall;
}

/* Quỹ đạo lá rơi: lắc qua lại, nghiêng theo hướng lượn, hơi bổng lên ở cuối mỗi nhịp,
   biên độ giảm dần và chậm lại khi tới tay. */
let leafAnim = null;
function leafFrames(el) {
  const st = els.stage.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const W = st.width, H = st.height;
  const x0 = W * 0.16;                                    // bắt đầu lệch phải
  const y0 = -(r.top - st.top + r.height + H * 0.08);     // từ trên mép sân khấu
  const swings = 2.75;
  const frames = [];
  const N = 80;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const decay = Math.pow(1 - t, 0.9);
    const ph = 2 * Math.PI * swings * t;
    const fy = 1 - Math.pow(1 - t, 1.6);                  // chậm dần khi gần tay
    const x = x0 * (1 - t) + W * 0.075 * Math.sin(ph) * decay;
    const y = y0 * (1 - fy) - H * 0.025 * Math.pow(Math.sin(ph), 2) * decay;
    const rot = 26 * Math.cos(ph) * decay;
    const flip = 1 - 0.22 * Math.abs(Math.sin(ph)) * decay;   // lật nhẹ như lá
    frames.push({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scaleY(${flip.toFixed(3)})`,
                  opacity: t < 0.04 ? t / 0.04 : 1 });
  }
  return frames;
}

/* Thẻ phóng ra phía còn trống so với nhân vật */
function pickSide(panel) {
  const h = els.hero.getBoundingClientRect();
  const s = els.stage.getBoundingClientRect();
  panel.classList.toggle('side-left', (h.left + h.width / 2 - s.left) / s.width > 0.5);
}

/* Cảnh 3 — Lời chúc */
function enter3() {
  hidePointer();
  if (leafAnim) { leafAnim.cancel(); leafAnim = null; }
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
  later(() => { els.sack.classList.add('in'); anim('giggle'); }, 1600);
  later(() => els.sack.classList.add('shake'), 2600);
  later(flyGift, 4200);
}

function flyGift() {
  const g = els.gift;
  show(g);
  anim('jump');
  later(() => els.sack.classList.add('out'), 900);
  later(() => anim('idle'), 900 * 3);

  const ready = () => { g.classList.add('ready'); later(() => { if (!busy) pointAt(g); }, 2200); };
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
  hidePointer();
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
  if (leafAnim) { leafAnim.cancel(); leafAnim = null; }
  els.dim.classList.remove('on');
  hidePointer();
  [els.btnSurprise, els.letter, els.result, els.gift].forEach((e) => show(e, false));
  els.letter.removeAttribute('style');
  els.gift.className = 'gift';
  if (els.gift.getAnimations) els.gift.getAnimations().forEach((a) => a.cancel());
  els.envelope.className = 'envelope';
  els.sack.className = 'sack';
  els.hero.className = 'hero';
  void els.hero.offsetWidth;      // để animation đi vào chạy lại từ đầu
  [els.letterTo, els.letterSign, ...els.letterBody.children].forEach((e) => e.classList.remove('on'));
  if (music && !muted && music.paused) music.play().catch(() => {});
  scene = -1;
  goTo(1);
}

/* ===== Đu quay: vẽ bằng canvas đè lên ảnh nền (đu quay gốc đã được xoá khỏi ảnh),
   toạ độ theo ảnh gốc 1000×572. Cabin luôn treo thẳng đứng. ===== */
const WHEEL = {
  box: { x: 415, y: 30, w: 360, h: 395 },          // vùng canvas trên ảnh nền
  F: [548, 237], d: [70, -14],                      // tâm mặt trước, độ lệch mặt sau
  u: [118, 6], v: [24, -183],                        // trục elip (bán kính vành ngoài)
  spokes: 16, cabins: 12, inner: .62, hub: .22, hubLen: .75,
  speed: 2 * Math.PI / 80,                           // 80 giây một vòng
  c: { rim: '#e48f59', rimLit: '#f3ab6c', rimBack: '#d9844f', spoke: '#f2b263', hubFace: '#f0b955', hubSide: '#f7d877',
       hubEdge: '#d9973f', blue: '#2f63b5', blueDark: '#24478a', cream: '#fff6e4', bulb: '#ffffff' }
};
function drawWheel(g, phase, scale) {
  const W = WHEEL, b = W.box, c = W.c;
  g.save(); g.scale(scale, scale); g.translate(-b.x, -b.y);
  g.lineCap = 'round'; g.lineJoin = 'round';
  const P = (back, r, t) => [W.F[0] + (back ? W.d[0] : 0) + r * (Math.cos(t) * W.u[0] + Math.sin(t) * W.v[0]),
                             W.F[1] + (back ? W.d[1] : 0) + r * (Math.cos(t) * W.u[1] + Math.sin(t) * W.v[1])];
  const ang = i => phase + i * 2 * Math.PI / W.spokes;
  const line = (a, z, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(z[0], z[1]); g.stroke(); };
  const poly = (back, r, w, col, dy = 0) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath();
    for (let i = 0; i <= W.spokes; i++) { const q = P(back, r, ang(i)); i ? g.lineTo(q[0], q[1] + dy) : g.moveTo(q[0], q[1] + dy); }
    g.stroke(); };
  const face = (back) => {
    const col = back ? c.rimBack : c.rim;
    for (let i = 0; i < W.spokes; i++) {
      const t = ang(i);
      line(P(back, W.hub, t), P(back, 1, t), 2.4, back ? c.rimBack : c.spoke);
    }
    poly(back, W.inner, 3, col);
    poly(back, 1, 5.2, col);
    if (!back) { poly(back, 1, 2, c.rimLit, -1.2); poly(back, W.inner, 1.2, c.rimLit, -.8); }
  };
  // Chân đế mặt sau
  const H0 = W.F, H1 = [W.F[0] + W.d[0], W.F[1] + W.d[1]];
  line(H1, [H1[0] - 40, 430], 5.5, c.rimBack); line(H1, [H1[0] + 36, 430], 5.5, c.rimBack);
  face(true);
  // Thanh nối hai mặt ở mỗi đỉnh vành
  for (let i = 0; i < W.spokes; i++) { const t = ang(i); line(P(false, 1, t), P(true, 1, t), 2.2, c.rimBack); }
  // Trục (hình trụ)
  const hubPts = (back) => { const a = []; for (let i = 0; i < 24; i++) a.push(P(back, W.hub * 1.15, i * Math.PI / 12)); return a; };
  const hf = hubPts(false), hb = hubPts(true).map((p, i) => [hf[i][0] + (p[0] - hf[i][0]) * W.hubLen, hf[i][1] + (p[1] - hf[i][1]) * W.hubLen]);
  g.fillStyle = c.hubSide; g.beginPath();
  // bao lồi đơn giản: nối điểm hai đáy theo thứ tự
  const all = hf.concat(hb).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const cross = (o, a, z) => (a[0] - o[0]) * (z[1] - o[1]) - (a[1] - o[1]) * (z[0] - o[0]);
  const lo = [], up = [];
  for (const p of all) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of all.slice().reverse()) { while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  const hull = lo.slice(0, -1).concat(up.slice(0, -1));
  hull.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill();
  g.fillStyle = c.hubFace; g.beginPath(); hf.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill();
  g.strokeStyle = c.hubEdge; g.lineWidth = 2; g.stroke();
  // viền chấm trắng quanh mặt trục (quay theo)
  for (let i = 0; i < 12; i++) { const t = phase + i * Math.PI / 6; const a = P(false, W.hub * 1.02, t), z = P(false, W.hub * 1.02, t + .22); line(a, z, 2.4, c.cream); }
  // Cabin: treo giữa hai mặt, luôn thẳng đứng
  const cab = [];
  for (let i = 0; i < W.cabins; i++) {
    const t = phase + (i + .5) * 2 * Math.PI / W.cabins;
    const a = P(false, 1, t), z = P(true, 1, t);
    cab.push([(a[0] + z[0]) / 2, (a[1] + z[1]) / 2]);
  }
  cab.sort((p, q) => p[1] - q[1]).forEach(p => drawCabin(g, p[0], p[1], c, 1.3));
  face(false);
  // Bóng đèn
  g.fillStyle = c.bulb;
  for (let i = 0; i < W.spokes; i++) {
    const t = ang(i);
    for (const r of [1, W.inner]) { const q = P(false, r, t); g.beginPath(); g.arc(q[0], q[1] - 1, r === 1 ? 2.3 : 1.7, 0, 7); g.fill(); }
  }
  // Chân đế mặt trước
  line(H0, [H0[0] - 40, 432], 6, c.rim); line(H0, [H0[0] + 34, 432], 6, c.rim);
  g.restore();
}
function drawCabin(g, x, y, c, k) {
  g.save(); g.translate(x, y); g.scale(k, k);
  // thanh treo
  g.strokeStyle = c.cream; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(-11, 3); g.lineTo(-11, 15); g.moveTo(11, 3); g.lineTo(11, 15); g.moveTo(0, 3); g.lineTo(0, 13); g.stroke();
  // mái
  g.fillStyle = c.rim; g.beginPath(); g.moveTo(-17, 2); g.lineTo(17, 2); g.lineTo(15, 5.5); g.lineTo(-15, 5.5); g.closePath(); g.fill();
  g.fillStyle = c.blue; g.fillRect(-17, -1.2, 34, 3.4);
  g.fillStyle = c.cream; for (let i = -14; i <= 14; i += 7) { g.beginPath(); g.arc(i, .5, .9, 0, 7); g.fill(); }
  // gầu
  g.fillStyle = c.blueDark; g.beginPath(); g.moveTo(-15, 15); g.lineTo(-4, 15); g.quadraticCurveTo(-4, 24, -15, 24); g.closePath(); g.fill();
  g.fillStyle = c.rim; g.beginPath(); g.moveTo(-6, 13.5); g.lineTo(15, 13.5); g.lineTo(15, 20); g.quadraticCurveTo(14, 31, 2, 31); g.lineTo(-6, 31);
  g.quadraticCurveTo(-15, 30, -15, 24); g.quadraticCurveTo(-5, 25, -6, 13.5); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.08)'; g.beginPath(); g.moveTo(8, 13.5); g.lineTo(15, 13.5); g.lineTo(15, 20); g.quadraticCurveTo(14, 31, 2, 31); g.lineTo(8, 31); g.closePath(); g.fill();
  g.fillStyle = c.cream; for (const [px, py] of [[-12, 23.5], [-8, 18], [-5.5, 14]]) { g.beginPath(); g.arc(px, py, .9, 0, 7); g.fill(); }
  g.restore();
}

let wheelCtx = null, wheelScale = 1, wheelLast = 0;
const wheelStart = performance.now();
function sizeWheel() {
  const c = $('#wheel');
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const w = c.clientWidth;
  c.width = Math.round(w * dpr);
  c.height = Math.round(c.clientHeight * dpr);
  wheelScale = c.width / WHEEL.box.w;
  wheelCtx = c.getContext('2d');
}
function wheelTick(t) {
  requestAnimationFrame(wheelTick);
  if (t - wheelLast < 33) return;            // ~30 khung/giây là đủ cho chuyển động chậm
  wheelLast = t;
  const g = wheelCtx;
  g.clearRect(0, 0, g.canvas.width, g.canvas.height);
  drawWheel(g, ((t - wheelStart) / 1000) * WHEEL.speed, wheelScale);
}
function startWheel() { sizeWheel(); requestAnimationFrame(wheelTick); }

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

let snowFade = 0;
function startSnow() {
  if (snowRAF) return;                    // đã rơi thì rơi tiếp, không bao giờ dừng
  snowCtx = $('#snow').getContext('2d');
  resizeSnow();
  flakes.length = 0;
  const n = reduced ? 35 : FLAKE_COUNT;
  const speed = reduced ? 0.6 : 1;
  for (let i = 0; i < n; i++) {
    flakes.push({
      x: Math.random() * innerWidth,
      y: -innerHeight * 0.1 + Math.random() * innerHeight * 1.1,   // phủ sẵn cả màn, hiện dần
      r: 1.2 + Math.random() * 2.8,
      vy: (10 + Math.random() * 22) * speed,                       // px/giây — chậm
      sway: 6 + Math.random() * 14,
      ph: Math.random() * Math.PI * 2,
      a: 0.6 + Math.random() * 0.4,
    });
  }
  snowFade = 0;
  lastT = performance.now();
  snowRAF = requestAnimationFrame(tick);
}

function tick(t) {
  const dt = Math.min((t - lastT) / 1000, 0.05);
  lastT = t;
  snowFade = Math.min(1, snowFade + dt / 1.5);       // hiện dần trong 1,5 giây
  const w = innerWidth, h = innerHeight;
  snowCtx.clearRect(0, 0, w, h);
  for (const f of flakes) {
    f.y += f.vy * dt;
    f.ph += dt * 0.6;
    const x = f.x + Math.sin(f.ph) * f.sway;
    if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
    // viền xanh rất nhạt để bông tuyết vẫn thấy trên mây trắng
    snowCtx.globalAlpha = f.a * 0.35 * snowFade;
    snowCtx.fillStyle = '#7fb6d8';
    snowCtx.beginPath();
    snowCtx.arc(x, f.y + 0.6, f.r + 0.6, 0, Math.PI * 2);
    snowCtx.fill();
    snowCtx.globalAlpha = f.a * snowFade;
    snowCtx.fillStyle = '#fff';
    snowCtx.beginPath();
    snowCtx.arc(x, f.y, f.r, 0, Math.PI * 2);
    snowCtx.fill();
  }
  snowCtx.globalAlpha = 1;
  snowRAF = requestAnimationFrame(tick);
}
