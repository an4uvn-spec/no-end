/* =====================================================
   NỘI DUNG — sửa toàn bộ chữ tại đây
   ===================================================== */
const CONTENT = {
  recipientParam: 'to',          // ?to=Tên → "Gửi Tên"
  themeParam: 'nen',             // ?nen=hoanghon / ?nen=dem → nền hoàng hôn / ban đêm; không có = ban ngày
  defaultRecipient: 'MM',
  // [chữ trong ngoặc vuông] được tô màu nhấn
  gateTitle: 'Merry\n[Christmas]',
  startBtn: 'Are you ready? 🎄',
  envelopeTo: 'Gửi {name}',      // chữ viết tay trên phong bì
  ctaSurprise: 'Hmm...có quên gì ko nhỉ?',
  // màn đầu, dưới nút bắt đầu: Safari để Hide IP Address = "Trackers and Websites" thì trang quà (quỹ) báo 403
  // [chữ trong ngoặc vuông] in đậm
  gateNote: 'Để xem tiếp cần chỉnh [Settings › Safari › Hide IP Address] → [Trackers Only]',

  letterTitle: 'Merry [Christmas]',
  // Lời chúc = thư tay của chủ project: mỗi dòng một ảnh mực (tách từ ảnh chụp, nền trong suốt), hiện lần lượt.
  // Luôn dùng thư tay, kể cả khi ?to= tên khác (chữ "MM" nằm sẵn trong nét viết).
  letterHand: [
    'assets/letter/dong-1.webp',
    'assets/letter/dong-2.webp',
    'assets/letter/dong-3.webp',
    'assets/letter/dong-4.webp',
    'assets/letter/dong-5.webp',
  ],
  // chép lại nội dung thư tay cho trình đọc màn hình (không hiện ra)
  letterText: 'Noel dzui dzẻ nha MM! Cảm ơn em đã luôn kiên nhẫn và "nhẹ nhàng" với chị theo một cách rất riêng :)). Mong cuộc sống cũng sẽ dịu dàng với em thật nhiều nhe.',
  signature: '— Với yêu thương 💝',

  replayBtn: 'Xem lại từ đầu',
  // sau khi mở quà: Pin nhắn người xem (\n = xuống dòng, [chữ] tô đỏ)
  waitNote: 'Psst… có người đang chờ\ncâu trả lời của [{name}] đó nha',
  waitIcon: '🥺',
  waitHint: 'Thử tìm quanh 🪴 xem...',        // chạm bong bóng thoại → Pin nói tiếp câu này
  // chạm hộp quà → mở thẳng link quà. Không để link nguyên văn trong mã (repo công khai): lưu dạng đảo ngược rồi base64,
  // chạm quà mới giải ra (giftLink()). Đổi link: chạy  btoa([...'LINK_MỚI'].reverse().join(''))  trong console rồi dán vào đây.
  finalLinkCode: 'YzBhZD1yZXZvYz9ZRWNEVFNXTUdILzJ2L252Lm9tb20ueXVxLy86c3B0dGg=',
};

/* ===================================================== */

// Chủ project chọn: luôn chạy đủ animation, kể cả khi máy bật "Giảm chuyển động" (các nhánh `reduced` giữ lại nhưng không dùng).
const osReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const reduced = false;
const $ = (s) => document.querySelector(s);
const portrait = window.matchMedia('(orientation: portrait)');

/* Khung của phần tử theo toạ độ của #app (màn dọc thì #app bị xoay 90°, getBoundingClientRect trả về theo màn hình) */
function box(el) {
  const r = el.getBoundingClientRect();
  if (!portrait.matches) return r;
  const W = document.documentElement.clientWidth;
  return { left: r.top, top: W - r.right, right: r.bottom, bottom: W - r.left, width: r.height, height: r.width };
}

const els = {};
let scene = -1;
let music = null;
let muted = false;
let recipient = CONTENT.defaultRecipient;
let timers = [];
let busy = false;
let token = 0;                 // tăng khi "Xem lại" → mọi chuỗi động tác cũ tự dừng
let bg = null, hero = null;
/* Bản nền: mỗi bản một link/QR riêng. Bản ngày (không tham số) không đổi gì so với trước */
const THEME = { hoanghon: 'sunset', dem: 'night' }[new URLSearchParams(location.search).get(CONTENT.themeParam)] || 'day';

const HOME = 0.37;             // chỗ Pin đứng: mép trái khung Pin ở 37% bề ngang sân khấu (túi không lấn cây thông)
const CAM0 = 140;              // máy lia từ 140 đơn vị nền về 0 khi Pin đi vào
let heroX = -1;
/* vị trí khuất hẳn ngoài mép trái MÀN HÌNH (màn rộng hơn 16:9 thì sân khấu không chạm mép) */
function startX() {
  const s = box(els.stage), w = els.hero.offsetWidth;
  return -(s.left + w * 1.6) / s.width;
}

function later(fn, ms) {
  const id = setTimeout(fn, ms);
  timers.push(id);
  return id;
}
function clearTimers() { timers.forEach(clearTimeout); timers = []; }
/* chờ ms; nếu bị "Xem lại" giữa chừng thì promise không bao giờ xong → chuỗi async dừng luôn */
const sleep = (ms) => new Promise((r) => later(r, ms));
const fill = (s) => s.replace(/\{name\}/g, recipient);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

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
    hero: $('#hero'), hit: $('#hit'), envelope: $('#envelope'), envSvg: $('#env-svg'),
    sparkles: $('#hero .sparkles'), pointer: $('#pointer'),
    letter: $('#letter'), letterBody: $('#letter-body'),
    letterSign: $('#letter-sign'), btnSurprise: $('#btn-surprise'),
    btnStart: $('#btn-start'), btnReplay: $('#btn-replay'), say: $('#pin-say'),
    audio: $('#audio-toggle'), stage: $('#stage'), app: $('#app'), view: $('#view'), world: $('#world'),
  });

  if (reduced) document.body.classList.add('reduced');
  readRecipient();
  fillTexts();
  buildSparkles();

  if (THEME !== 'day') {
    document.body.dataset.theme = THEME;                 // CSS chỉnh lớp phủ/nền cho trời tối
    document.querySelector('meta[name="theme-color"]').content = THEME === 'night' ? '#0b1438' : '#4f4a9c';
  }
  bg = createBackdrop($('#bg-box'), { theme: THEME }).start();
  buildDepth();
  hero = createPin($('#pin')).start();
  if (THEME !== 'day') tintForTheme($('#pin svg'), THEME);   // Pin ngả nhẹ theo ánh sáng (trước khi chép phong bì rơi)
  hero.to(fill(CONTENT.envelopeTo));
  els.envSvg.innerHTML = $('#p-prop').innerHTML;        // phong bì rơi = đúng hình phong bì Pin cầm
  resetHero();

  bindEvents();
  if (/[?&]debug=1/.test(location.search)) debugOverlay();
  preload().then(() => {
    els.loading.classList.add('done');
    if (giftOpened()) showEnd();          // đã mở quà ở tab này rồi mà Safari tải lại trang → vào thẳng cảnh cuối
    else goTo(0);
  });
}

/* Chờ font (chữ "Gửi …" trên phong bì dùng Dancing Script), có thanh tiến trình */
function preload() {
  let done = 0;
  const jobs = [
    document.fonts ? document.fonts.load('700 20px "Dancing Script"') : Promise.resolve(),
    document.fonts ? document.fonts.load('800 20px "Baloo 2"') : Promise.resolve(),
    document.fonts ? document.fonts.ready : Promise.resolve(),
    new Promise((r) => setTimeout(r, 700)),
    ...[...els.letterBody.querySelectorAll('img')].map((img) => (img.decode ? img.decode() : Promise.resolve())),   // ảnh thư tay
  ];
  const tick = () => { done++; els.loadingFill.style.transform = `scaleX(${Math.max(0.05, done / jobs.length)})`; };
  const all = Promise.all(jobs.map((p) => p.catch(() => {}).then(tick)));
  return Promise.race([all, new Promise((r) => setTimeout(r, 6000))]);
}

function readRecipient() {
  const raw = new URLSearchParams(location.search).get(CONTENT.recipientParam);
  if (raw && raw.trim()) recipient = raw.trim().slice(0, 30);
}

/* Mọi chữ đưa vào DOM qua textContent → đã được escape */
function fillTexts() {
  // tiêu đề màn đầu: dòng 1 nhỏ, dòng 2 lớn (dấu [..] chỉ để đánh dấu, bỏ đi)
  const [t1, t2 = ''] = CONTENT.gateTitle.replace(/[\[\]]/g, '').split('\n');
  document.querySelectorAll('#gate-title .gt-1').forEach((n) => (n.textContent = t1));
  document.querySelectorAll('#gate-title .gt-2').forEach((n) => (n.textContent = t2));
  $('#gate-title').setAttribute('aria-label', `${t1} ${t2}`.trim());
  els.btnStart.textContent = CONTENT.startBtn;
  CONTENT.gateNote.split(/(\[[^\]]*\])/).forEach((part) => {   // [..] → <b>, phần còn lại là chữ thường
    if (!part) return;
    const bold = /^\[.*\]$/.test(part);
    const n = bold ? document.createElement('b') : document.createTextNode(part);
    if (bold) n.textContent = part.slice(1, -1);
    $('#gate-note').appendChild(n);
  });
  setRich($('#letter-title'), CONTENT.letterTitle);
  els.letterSign.textContent = fill(CONTENT.signature);
  els.btnSurprise.querySelector('.tag-text').textContent = CONTENT.ctaSurprise;
  els.btnReplay.textContent = CONTENT.replayBtn;
  setSay(CONTENT.waitNote, CONTENT.waitIcon);

  // thư tay: mỗi dòng một lớp ảnh phủ kín khung (cùng toạ độ với ảnh gốc), hiện bằng cách "viết dần" từ trái sang
  els.letterBody.innerHTML = '';
  els.letterBody.setAttribute('aria-label', CONTENT.letterText);
  CONTENT.letterHand.forEach((src) => {
    const d = document.createElement('div');
    d.className = 'hw-line';
    const img = new Image();
    img.onload = () => setInkEnd(d, img);
    img.src = src; img.alt = ''; img.decoding = 'async'; img.draggable = false;
    d.appendChild(img);
    els.letterBody.appendChild(d);
  });
}

/* "Viết dần" chỉ chạy tới chỗ hết mực của dòng (dòng ngắn xong sớm, cùng tốc độ viết 1,75 s cho cả bề ngang):
   đo cột cuối có mực trong ảnh → --f (0–1) cho CSS, thời gian = 1,75 s × f */
const HW_MS = 1750;
function setInkEnd(line, img) {
  let f = 1;
  try {
    const w = 256, h = Math.max(1, Math.round(w * img.naturalHeight / img.naturalWidth));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0, w, h);
    const a = g.getImageData(0, 0, w, h).data;
    search: for (let x = w - 1; x >= 0; x--) for (let y = 0; y < h; y++) if (a[(y * w + x) * 4 + 3] > 20) { f = Math.min(1, (x + 2) / w); break search; }
  } catch (e) { f = 1; }
  line.style.setProperty('--f', f.toFixed(3));
  line.dataset.ms = Math.round(HW_MS * f);
  line.style.transitionDuration = `${(HW_MS * f / 1000).toFixed(2)}s, .3s`;
  img.style.transitionDuration = `${(HW_MS * f / 1000).toFixed(2)}s`;
}

function buildSparkles() {
  const cols = ['#ffd23f', '#e8443f', '#2fa39b', '#ffffff', '#ff8fd0', '#5ab8ff'];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const r = 10 + (i % 3) * 4;
    const s = document.createElement('i');
    s.style.background = cols[i % cols.length];
    s.style.setProperty('--dx', `calc(${(Math.cos(a) * r).toFixed(1)} * var(--qh))`);
    s.style.setProperty('--dy', `calc(${(Math.sin(a) * r - 6).toFixed(1)} * var(--qh))`);
    s.style.animationDelay = `${(i % 4) * 0.05}s`;
    els.sparkles.appendChild(s);
  }
}

/* ===== Sự kiện ===== */
function bindEvents() {
  els.btnStart.addEventListener('click', onStart);
  els.hit.addEventListener('click', (e) => {
    e.stopPropagation();
    if (scene === 2) goTo(3);
    else if (scene === 4) onGiftTap();
  });
  els.btnSurprise.addEventListener('click', (e) => { e.stopPropagation(); if (scene === 3) goTo(4); });
  els.btnReplay.addEventListener('click', (e) => { e.stopPropagation(); replay(); });
  els.say.addEventListener('click', onSayTap);
  els.audio.addEventListener('click', toggleMute);

  document.addEventListener('visibilitychange', () => {
    if (!music) return;
    if (document.hidden) music.pause();
    else if (!muted) music.play().catch(() => {});
  });

  window.addEventListener('resize', () => {
    layoutDepth();
    resizeSnow();
    // chưa vào cảnh 1: Pin đứng chờ ngoài mép trái MÀN HÌNH → tính lại theo khung mới (xoay máy, thanh Safari co giãn)
    placeHero(scene < 1 ? startX() : heroX);
    if (pointTarget) placePointer(pointTarget);
    if (els.say.classList.contains('show')) placeSay();
  });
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

/* ===== Pin: vị trí + tư thế ===== */
function placeHero(x) {
  heroX = x;
  els.hero.style.transform = `translateX(${(x * els.stage.clientWidth).toFixed(1)}px)`;
}
/* tư thế đầu phim: vác túi, nghiêng người, đứng ngoài mép trái */
function resetHero() {
  hero.walk(false).wave(false).say(false).wiggle(false).giftReady(false).setVX(0)
    .now({ prop: 0, gift: 0, giftK: 1, giftOpen: 0, giftUp: 0, sack: 0, armL: 116, armR: 6, facing: 1,
      crouch: 0, tilt: 0, lean: 0, lookX: 0, lookY: 0, rummage: 0, bang: 0 }).expr('smile');
  placeHero(startX());
  bg.setCam(CAM0);
}
/* đi tới x (tỉ lệ bề ngang sân khấu): đi đều rồi chậm dần ở cuối; máy lia theo */
function walkTo(x1, dur) {
  const tk = token, x0 = heroX, cam0 = CAM0;
  return new Promise((res) => {
    const t0 = performance.now();
    let lx = x0, lt = t0;
    (function f(now) {
      if (tk !== token) return;
      const p = Math.min(1, (now - t0) / dur);
      const e = p < 0.75 ? (p / 0.75) * 0.85 : 0.85 + 0.15 * (1 - Math.pow(1 - (p - 0.75) / 0.25, 2));
      placeHero(x0 + (x1 - x0) * e);
      bg.setCam(cam0 * (1 - e));
      hero.setVX(((heroX - lx) * els.stage.clientWidth) / Math.max(0.001, (now - lt) / 1000));
      lx = heroX; lt = now;
      if (p < 1) requestAnimationFrame(f); else { hero.setVX(0); res(); }
    })(t0);
  });
}
/* tâm món đồ trên tay (y = 200 trong khung Pin), toạ độ trong lớp Pin (cùng khung với sân khấu, không phụ thuộc máy quay) */
function handPoint() {
  const h = els.hero;
  return { x: h.offsetLeft + heroX * els.stage.clientWidth + h.offsetWidth / 2, y: h.offsetTop + h.offsetHeight * (204 / 316) };
}

/* ===== Tay chỉ trỏ vào vật cần chạm (không kèm chữ) ===== */
let pointTarget = null;
function placePointer(target) {
  const s = box(els.stage);
  const r = box(target);
  const cy = r.top + r.height / 2 - s.top;
  els.pointer.style.left = `${r.left + r.width / 2 - s.left}px`;
  els.pointer.style.top = `${cy}px`;
  // mũi tên chỉ chéo từ dưới-phải (phía trống); nếu bên phải chật thì chỉ từ dưới-trái
  const left = r.left + r.width / 2 - s.left > s.width * 0.75;
  els.pointer.classList.toggle('from-left', left);
  // đầu mũi tên chạm mép dưới-phải (hoặc dưới-trái) món đồ, thân mũi tên nằm ngoài người Pin
  els.pointer.style.setProperty('--tx', `${(left ? -1 : 1) * r.width * 0.4}px`);
  els.pointer.style.setProperty('--ty', `${r.height * 0.22}px`);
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
function enter0() { els.veil.classList.remove('off'); startSnow(); }   // tuyết rơi từ cảnh 0 tới hết

function onStart(e) {
  e.stopPropagation();
  startMusic();              // phải nằm trong handler chạm (iOS)
  goTo(1);
}

/* Cảnh 1 — Pin vác túi đi vào (dáng nghiêng), dừng, quay mặt ra, đặt túi xuống, vẫy tay.
   Bông tuyết đầu tiên → ngước nhìn, đưa tay hứng; tuyết rơi từ đây tới hết. Tự sang cảnh 2. */
async function enter1() {
  const tk = token;
  els.veil.classList.add('off');
  if (reduced) {
    hero.now({ facing: 0, armL: 150 });
    placeHero(HOME); bg.setCam(0);
    els.hero.classList.add('fade');
    void els.hero.offsetWidth;
    els.hero.classList.add('in');
    await sleep(1300);
  } else {
    await sleep(500);
    hero.walk(true);
    await walkTo(HOME, 5200);
    hero.walk(false);
    await sleep(350);
    hero.set({ facing: 0, armL: 150, lookX: -0.3 });          // quay mặt ra, túi lên vai
    await sleep(900);
  }
  // đặt túi xuống cạnh mình
  hero.set({ armL: 28, crouch: 0.6, tilt: -5, lookX: -0.8, lookY: 0.6 }); await sleep(250);
  hero.set({ sack: 1 }); await sleep(800);
  hero.set({ armL: 6, crouch: 0, tilt: 0, lookX: 0, lookY: 0 }).expr('happy').jump(10); await sleep(800);
  // vẫy chào người xem
  hero.set({ armR: 150, tilt: -4 }).wave(true); await sleep(2300);
  hero.wave(false).set({ armR: 6, tilt: 0 }).expr('smile');
  // xe tuần lộc bay tới từ mép trái (còn khuất ~1 giây); Pin ngước nhìn tuyết, đưa tay hứng, rồi dõi mắt theo xe.
  // Khi túi quà trên xe bay qua chỗ thả, phong bì bật ra → cảnh 2 (thư rơi từ đúng chỗ chiếc xe).
  const drop = deliver(tk);
  await sleep(500);
  hero.set({ lookY: -1, lookX: 0.4, tilt: 5 }).expr('wow'); await sleep(700);
  hero.set({ armR: 70 });
  dropPt = await drop;
  goTo(2);
}
/* Lượt giao thư: xe bay trái → phải; trả về điểm thả (toạ độ sân khấu) khi túi quà trên xe tới phía trên chỗ thư sẽ rơi */
let dropPt = null;
function deliver(tk) {
  const W = els.stage.clientWidth, { x: tx } = handPoint();
  return new Promise((res) => {
    let done = false, seen = false;
    // xe ở lớp trời xa, phong bì ở lớp Pin: đổi toạ độ qua màn hình để thư bật ra đúng chỗ chiếc xe
    bg.fly({ dir: 1, dur: 8, y: 190, dropX: pinToSky(tx + W * 0.16, 0).x,
      onDrop: (p) => { done = true; if (tk === token) res(skyToPin(p)); } });
    (function follow() {                                  // mắt Pin dõi theo xe
      if (done || tk !== token) return;
      const p = bg.sleighPos();
      if (p && p.x > -60) {
        if (!seen) { seen = true; hero.set({ armR: 6 }).expr('wow'); }
        hero.set({ lookX: clamp((skyToPin(p).x - tx) / (W * 0.22), -1, 1), lookY: -1 });
      }
      requestAnimationFrame(follow);
    })();
  });
}

/* Cảnh 2 — Phong bì rơi như chiếc lá; Pin dõi mắt theo, giơ tay đón, ôm vào lòng */
async function enter2() {
  const env = els.envelope, tk = token;
  hero.set({ armR: 6 }).expr('curious');
  const { x: tx, y: ty } = handPoint();
  const W = els.stage.clientWidth, H = els.stage.clientHeight;
  const ew = env.offsetWidth, eh = env.offsetHeight;
  // sc: phong bì bật ra từ xe nhỏ rồi to dần
  const put = (x, y, rot = 0, sy = 1, sc = 1) => { env.style.transform = `translate(${(x - ew / 2).toFixed(1)}px, ${(y - eh / 2).toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)}, ${(sc * sy).toFixed(3)})`; };

  if (reduced) {
    put(tx, ty);
    env.style.transition = 'opacity 1.2s ease';
    env.style.opacity = '1';
    hero.set({ lookY: 0.3, lookX: 0 });
    await sleep(1300);
  } else {
    env.style.transition = 'none';
    const D = 6000, t0 = performance.now(), sx = dropPt ? dropPt.x : tx + W * 0.16, y0 = dropPt ? dropPt.y : -eh;
    await new Promise((res) => (function f(now) {
      if (tk !== token) return;
      const p = Math.min(1, (now - t0) / D);
      const decay = Math.pow(1 - p, 0.9), ph = 2 * Math.PI * 2.75 * p, fy = 1 - Math.pow(1 - p, 1.6);
      const x = tx + (sx - tx) * (1 - p) + W * 0.075 * Math.sin(ph) * decay;
      const y = y0 + (ty - y0) * fy - H * 0.025 * Math.pow(Math.sin(ph), 2) * decay;
      put(x, y, 26 * Math.cos(ph) * decay, 1 - 0.22 * Math.abs(Math.sin(ph)) * decay, Math.min(1, 0.35 + p / 0.08 * 0.65));
      env.style.opacity = String(Math.min(1, p / 0.03));
      // mắt dõi theo phong bì; gần tới thì giơ hai tay đón
      hero.set({ lookX: clamp((x - tx) / (W * 0.12), -1, 1), lookY: clamp(-1 + p * 1.5, -1, 0.4) });
      if (p > 0.7) hero.set({ armL: 150, armR: 150 });
      if (p < 1) requestAnimationFrame(f); else res();
    })(t0));
  }
  // đáp vào tay: Pin ôm phong bì trước ngực
  env.style.transition = 'none';
  env.style.opacity = '0';
  hero.now({ prop: 1 }).set({ armL: -22, armR: -22, lookY: 0.3, lookX: 0, tilt: 0 }).expr('happy').jump(12);
  await sleep(900);
  hero.expr('touched').set({ tilt: -5, crouch: 0.3 }); await sleep(500);
  hero.set({ tilt: 4, crouch: 0 }); await sleep(500);
  hero.set({ tilt: 0 }).expr('smile');
  camPush(0.09);                                         // máy nhích lại gần Pin đang ôm thư
  hero.wiggle(true);                                     // phong bì rung nhẹ định kỳ
  els.hit.classList.add('on');
  later(() => { if (scene === 2) pointAt(els.hit); }, 3000);   // chưa chạm thì hiện tay chỉ
  // ~8 giây sau xe vòng lại từ phải sang trái (như ông già Noel ngó xem thư tới tay chưa);
  // nếu người xem vẫn chưa chạm phong bì thì cứ ~10 giây bay ngang một lượt, đổi chiều mỗi lần. Cảnh 3 (đọc thư) không bay.
  const again = (dir, ms) => later(() => { if (scene !== 2) return; bg.fly({ dir, dur: 13, y: dir < 0 ? 150 : 210 }); again(-dir, 13000 + 10000); }, ms);   // nghỉ ~10 giây sau khi lượt trước bay hết (13 giây)
  again(-1, 8000);
}

/* Thẻ phóng ra phía còn trống so với nhân vật */
function pickSide(panel) {
  const h = box(els.hero);
  const s = box(els.stage);
  const left = (h.left + h.width / 2 - s.left) / s.width > 0.5;
  panel.classList.toggle('side-left', left);
  return left ? -1 : 1;                  // hướng Pin cần nhìn để đọc
}

/* Cảnh 3 — Lời chúc: thiệp bung ra từ phong bì trên tay, Pin đọc từng dòng */
async function enter3() {
  hidePointer();
  els.hit.classList.remove('on');
  hero.wiggle(false).expr('wow').set({ lookY: 0.4 });
  camPush(0);                                            // lùi máy ra để bảng thư không che Pin
  await sleep(450);
  const dir = pickSide(els.letter);
  els.dim.classList.add('on');
  zoomFrom(els.letter, els.hit, 1300);
  hero.hold(false).set({ armL: -18, armR: -10, tilt: 5 * dir, lookX: 0.8 * dir, lookY: -0.2 }).expr('smile');

  await sleep(1200);
  // nhịp chữ (chủ project chốt 2026-12-14: chậm hơn 25%): mỗi dòng thư tay "viết dần" ~1,75 giây; chữ ký, nút CTA mờ dần hiện ra
  const lines = [...els.letterBody.children];
  for (let i = 0; i < lines.length; i++) {
    const ms = +lines[i].dataset.ms || HW_MS, last = i === lines.length - 1;
    await sleep(530);
    hero.set({ lookX: 0.3 * dir, lookY: -0.3 + i * 0.12, tilt: 4 * dir });      // mắt về đầu dòng
    await sleep(270);
    lines[i].classList.add('on');
    hero.set({ lookX: 0.65 * dir, tilt: 5 * dir });                             // đọc theo nét chữ
    await sleep(ms / 2);
    hero.set({ lookX: 1 * dir, tilt: 6 * dir });                                // tới cuối dòng
    await sleep(last ? ms / 2 : Math.max(0, ms / 2 - 550));                     // dòng sau bắt đầu khi dòng này sắp xong
  }
  els.letterSign.classList.add('on');                                          // dòng cuối vừa viết xong → chữ ký hiện ngay
  await sleep(1800);
  hero.set({ armR: -50, armL: -8, tilt: -7, lookX: 0, lookY: 0.2 }).expr('touched');   // tay đặt lên ngực, xúc động
  await sleep(1870);
  show(els.btnSurprise);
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
  const a = box(from);
  const b = box(el);
  const s = (a.width * 0.85) / b.width;
  const dx = a.left + a.width / 2 - (b.left + b.width / 2);
  const dy = a.top + a.height / 2 - (b.top + b.height / 2);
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
  const a = box(to);
  const b = box(el);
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

/* Cảnh 4 — Quà: thiệp thu nhỏ biến mất; Pin chợt nhớ ra, lục túi lấy hộp quà, ôm trước ngực */
async function enter4() {
  show(els.btnSurprise, false);
  zoomTo(els.letter, els.hit, 1000, () => els.dim.classList.remove('on'));
  hero.set({ armR: 6, armL: 6, tilt: 0, lookX: 0, lookY: 0 }).expr('smile');
  await sleep(1100);
  // "À!" — chợt nhớ ra
  hero.say(true).expr('wow').set({ armR: -40, tilt: 3 }).jump(10); await sleep(1300);
  hero.say(false).set({ armR: 6, tilt: 0 });
  // nhìn sang túi, khuỵu xuống, thò tay vào lục
  hero.now({ gift: 0, giftK: 0, giftOpen: 0 });
  hero.set({ lookX: -1, lookY: 0.7, tilt: -7, lean: -5, crouch: 0.6 }).expr('curious'); await sleep(450);
  hero.set({ armL: 50 }); await sleep(550);
  hero.set({ rummage: 1 }); await sleep(900);
  // rút quà ra khỏi miệng túi (quà bám theo găng)
  hero.set({ rummage: 0, gift: 1, armL: 95, lookY: -0.2, lookX: -0.6, tilt: -3, lean: -2, crouch: 0.2 }).expr('wow'); await sleep(650);
  // ôm quà trước ngực, khoe với người xem
  hero.set({ giftK: 1, armL: -22, armR: -22, lean: 0, crouch: 0, tilt: 0, lookX: 0, lookY: 0.4 }); await sleep(800);
  hero.set({ giftUp: 1, armL: 2, armR: 2, lookY: 0.1 }).expr('happy').jump(14); await sleep(1300);
  hero.set({ giftUp: 0, armL: -22, armR: -22, lookY: 0.2 }).expr('smile').giftReady(true);   // quà nhún nhẹ, lấp lánh
  camPush(0.17);                                         // đẩy máy vào Pin đang khoe quà
  els.hit.classList.add('on');
  later(() => { if (scene === 4 && !busy) pointAt(els.hit); }, 2000);   // chưa chạm thì hiện tay chỉ
}

/* Chạm hộp quà → mở thẳng link đích ngay trong lần chạm (để Universal Link mở được app).
   Nắp bật + pháo giấy chạy cùng lúc; nếu người xem quay lại trang thì Pin đang nhảy mừng
   và có nút "Xem lại từ đầu". */
function onGiftTap() {
  if (scene !== 4 || busy || !els.hit.classList.contains('on')) return;
  busy = true;
  hidePointer();
  els.hit.classList.remove('on');
  hero.giftReady(false).set({ giftOpen: 1 }).expr('wow');
  camPush(0);                                            // lùi máy ra để thấy xe tuần lộc bay chúc mừng
  els.hero.classList.remove('burst'); void els.hero.offsetWidth; els.hero.classList.add('burst');
  rememberGift(true);
  window.location.href = giftLink();
  celebrate();
}
async function celebrate() {
  await sleep(500);
  hero.set({ gift: 0, armL: 160, armR: 160 }).expr('happy').jump(40);
  bg.fly({ dir: 1, dur: 11, y: 170 });                    // xe tuần lộc bay ngang chúc mừng
  await sleep(900);
  hero.jump(30); await sleep(900);
  hero.set({ armL: 6, armR: 6 }).expr('smile');
  await sleep(500);
  pinSays();
}

/* Chữ trong bong bóng thoại: \n = xuống dòng, [chữ] tô màu mint (dựng bằng DOM, không innerHTML) */
function setSay(text, icon) {
  const say = $('#pin-say-text');
  say.textContent = '';
  fill(text).split('\n').forEach((ln, i) => {
    if (i) say.appendChild(document.createElement('br'));
    ln.split(/(\[[^\]]*\])/).forEach((part) => {
      if (!part) return;
      if (/^\[.*\]$/.test(part)) { const b = document.createElement('b'); b.textContent = part.slice(1, -1); say.appendChild(b); }
      else say.appendChild(document.createTextNode(part));
    });
  });
  if (icon) { const ic = document.createElement('span'); ic.className = 'ic'; ic.textContent = icon; say.appendChild(ic); }
}
/* bong bóng phồng ra lại (đổi lời thoại) */
function popSay() { show(els.say, false); void els.say.offsetWidth; placeSay(); show(els.say); }

/* Pin nghiêng đầu nhìn người xem, bong bóng mây hiện cạnh đầu; đọc xong thì bong bóng rung mời chạm,
   chưa chạm sau ~3 giây thì hiện tay chỉ. Chạm → Pin nói tiếp CONTENT.waitHint. */
function pinSays() {
  hero.set({ tilt: 7, lookX: 0.25, lookY: 0.15, armR: -30 }).expr('smile');
  setSay(CONTENT.waitNote, CONTENT.waitIcon);
  els.say.classList.remove('tap');
  popSay();
  later(() => {
    els.say.classList.add('tap');
    later(() => { if (els.say.classList.contains('tap')) pointAt(els.say); }, 3000);
  }, 2200);
}
function onSayTap(e) {
  e.stopPropagation();
  if (!els.say.classList.contains('tap')) return;
  els.say.classList.remove('tap');
  hidePointer();
  setSay(CONTENT.waitHint);
  popSay();
  hero.set({ tilt: -6, lookX: -0.5, lookY: 0.3 }).jump(10);     // Pin nghiêng đầu ra hiệu "tìm thử đi"
  later(() => show(els.btnReplay), 1400);                         // "Xem lại từ đầu" hiện sau cùng, khi thoại cuối đã phồng ra xong
}
/* đặt bong bóng phía trên bên phải đầu Pin, đuôi chĩa xuống mũ (toạ độ trong #stage) */
function placeSay() {
  const s = box(els.stage), h = box(els.hero);
  els.say.style.left = `${(h.left - s.left + h.width * 0.62).toFixed(1)}px`;
  els.say.style.bottom = `${(s.bottom - h.top - h.height * 0.02).toFixed(1)}px`;
}

/* link quà: giải từ CONTENT.finalLinkCode (đảo ngược + base64) chỉ lúc chạm quà */
function giftLink() {
  try { return [...atob(CONTENT.finalLinkCode)].reverse().join(''); } catch (e) { return '#'; }
}

/* Nhớ "đã mở quà" trong tab này (sessionStorage: chỉ nằm trên máy, đóng tab là mất).
   Safari đôi khi tải lại trang khi người xem quay về từ link quà → khỏi phải xem lại từ đầu. */
const GIFT_KEY = 'thiep-noel-da-mo-qua';
function rememberGift(on) {
  try { if (on) sessionStorage.setItem(GIFT_KEY, '1'); else sessionStorage.removeItem(GIFT_KEY); } catch (e) { /* chế độ riêng tư cũ: bỏ qua */ }
}
function giftOpened() {
  try { return sessionStorage.getItem(GIFT_KEY) === '1'; } catch (e) { return false; }
}
/* Cảnh cuối dựng ngay (không chạy lại cảnh 0–4): Pin đứng cạnh túi, quà đã mở, bong bóng thoại + nút "Xem lại từ đầu".
   iOS chưa cho phát nhạc khi chưa chạm → lần chạm đầu tiên bật nhạc. */
function showEnd() {
  scene = 4; busy = true;
  els.body.dataset.scene = '4';
  els.veil.classList.add('off');
  startSnow();
  hero.now({ facing: 0, sack: 1, armL: 6, armR: 6, gift: 0, giftOpen: 1 }).expr('smile');
  placeHero(HOME); bg.setCam(0);
  later(pinSays, 600);
  document.addEventListener('pointerdown', () => { if (!muted) startMusic(); }, { once: true, capture: true });
}

/* Xem lại: reset mọi thứ, quay về cảnh 1 (nhạc và tuyết vẫn chạy) */
function replay() {
  clearTimers();
  token++;
  bg.stopSleigh(); dropPt = null;
  camPush(0);
  busy = false;
  els.dim.classList.remove('on');
  hidePointer();
  [els.btnSurprise, els.letter, els.btnReplay, els.say].forEach((e) => show(e, false));
  els.say.classList.remove('tap');
  rememberGift(false);
  els.letter.removeAttribute('style');
  els.hit.classList.remove('on');
  els.hero.classList.remove('burst', 'fade', 'in');
  els.envelope.removeAttribute('style');
  [els.letterSign, ...els.letterBody.children].forEach((e) => e.classList.remove('on'));
  resetHero();
  if (music && !muted && music.paused) music.play().catch(() => {});
  scene = -1;
  goTo(1);
}


/* ===== Chiều sâu: lớp 3D + máy quay =====
   Lớp hệ số f đặt ở độ sâu z = P(1/f − 1) rồi phóng to 1/f → khi máy đứng yên trông y như bản phẳng,
   máy dịch đi thì lớp xa trôi ít, lớp gần trôi nhiều (thị sai thật). Chỉ dùng transform. */
const DEPTH_BG = [['clouds', 0.09], ['sky2', 0.12], ['far', 0.2], ['mid', 0.46, 1], ['near', 0.74, 1], ['fore', 1, 1]];   // [nhóm, hệ số f, có bóng]
const F_SKY2 = 0.12, F_PIN = 1.1;          // Pin đứng trước mọi lớp nền (như bản phẳng), chỉ tuyết gần ở trước Pin
let depthLayers = [], P = 0;
const cam = { x: 0, y: 0, z: 0, rx: 0, ry: 0 };
function buildDepth() {
  const root = $('#bg-box svg'), NS = 'http://www.w3.org/2000/svg';
  root.setAttribute('overflow', 'visible');
  for (const [id, f, shadow] of DEPTH_BG) {                 // tách từng nhóm của nền sang một tấm riêng (chuyển node, setCam vẫn chạy)
    const el = document.createElement('div'), sv = document.createElementNS(NS, 'svg');
    el.className = shadow ? 'ly shadow' : 'ly'; el.dataset.f = f; el.setAttribute('aria-hidden', 'true');
    sv.setAttribute('viewBox', '0 0 1600 900'); sv.setAttribute('preserveAspectRatio', 'xMidYMid slice'); sv.setAttribute('overflow', 'visible');
    sv.appendChild(root.querySelector('#bg-' + id));
    el.appendChild(sv); els.world.appendChild(el);
  }
  // sao (bản hoàng hôn / đêm): nếu nằm chung lớp trời thì mỗi lần một ngôi sao nhấp nháy Safari phải vẽ lại cả lớp trời
  // (trời + mặt trời lặn / trăng, phóng ×16 trong khung 3D) → giật, nhất là khi xe tuần lộc bay. Tách sao ra 3 tấm riêng
  // cùng độ sâu, sao đứng yên, cả tấm nhấp nháy bằng opacity (chỉ ghép lớp, không vẽ lại).
  const stars = root.querySelector('#bg-stars');
  if (stars) {
    const groups = [0, 1, 2].map((i) => {
      const el = document.createElement('div'), sv = document.createElementNS(NS, 'svg'), g = document.createElementNS(NS, 'g');
      el.className = `ly stars s${i}`; el.dataset.f = '.06'; el.setAttribute('aria-hidden', 'true');
      sv.setAttribute('viewBox', '0 0 1600 900'); sv.setAttribute('preserveAspectRatio', 'xMidYMid slice'); sv.setAttribute('overflow', 'visible');
      sv.appendChild(g); el.appendChild(sv); els.world.appendChild(el);
      return g;
    });
    [...stars.children].forEach((s, i) => { s.classList.remove('tw'); s.removeAttribute('style'); groups[i % 3].appendChild(s); });
    stars.remove();
  }
  // xếp theo thứ tự xa → gần (Safari vẫn tự sắp theo độ sâu, đây là thứ tự dự phòng)
  depthLayers = [...els.world.children].map((el) => ({ el, f: +el.dataset.f })).sort((a, b) => a.f - b.f);
  depthLayers.forEach((L) => els.world.appendChild(L.el));
  layoutDepth();
  camStart();
  paperGrain();
}
/* hạt giấy: vẽ một lần ra ảnh 220×220 lặp lại */
function paperGrain() {
  const c = document.createElement('canvas'); c.width = c.height = 220;
  const g = c.getContext('2d'), im = g.createImageData(220, 220);
  let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < im.data.length; i += 4) { const v = 200 + r() * 55 - (r() < 0.04 ? 60 : 0); im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
  g.globalAlpha = 0.08; g.strokeStyle = '#7a6a55';
  for (let i = 0; i < 70; i++) { g.beginPath(); const x = r() * 220, y = r() * 220, a = r() * 6.28, l = 4 + r() * 14; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  $('#grain').style.backgroundImage = `url(${c.toDataURL()})`;
}
function layoutDepth() {
  P = els.stage.clientWidth * 1.15;
  els.view.style.perspective = `${P.toFixed(1)}px`;
  for (const L of depthLayers) L.el.style.transform = `translate3d(0, 0, ${(-P * (1 / L.f - 1)).toFixed(1)}px) scale(${(1 / L.f).toFixed(4)})`;
}
/* đổi toạ độ giữa các lớp qua màn hình (bỏ qua góc nghiêng ≤ 2° của máy). dx, dy tính từ tâm lớp */
function toScreen(f, dx, dy) { const k = P / (P * (1 / f) - cam.z); return { x: (dx / f - cam.x) * k, y: (dy / f - cam.y) * k }; }
function fromScreen(f, sx, sy) { const k = P / (P * (1 / f) - cam.z); return { x: (sx / k + cam.x) * f, y: (sy / k + cam.y) * f }; }
/* điểm trên lớp trời có xe (khung 1600×900) ↔ điểm trong lớp Pin (px, gốc trên-trái sân khấu) */
function skyToPin(p) {
  const W = els.stage.clientWidth, H = els.stage.clientHeight;
  const s = toScreen(F_SKY2, (p.x / 1600 - 0.5) * W, (p.y / 900 - 0.5) * H), q = fromScreen(F_PIN, s.x, s.y);
  return { x: q.x + W / 2, y: q.y + H / 2 };
}
function pinToSky(x, y) {
  const W = els.stage.clientWidth, H = els.stage.clientHeight;
  const s = toScreen(F_PIN, x - W / 2, y - H / 2), q = fromScreen(F_SKY2, s.x, s.y);
  return { x: (q.x / W + 0.5) * 1600, y: (q.y / H + 0.5) * 900 };
}
/* đẩy máy vào gần Pin (z: tỉ lệ của P, vd 0.3) hoặc lùi ra (0); máy trượt tới trong ~2 giây */
let push = 0, pushT = 0, pushZ = 0;
function camPush(z) { pushT = z ? 1 : 0; if (z) pushZ = z; }
/* máy quay: trôi rất chậm (chu kỳ ~18 giây), nghiêng tối đa khoảng 1°; khi đẩy vào thì dịch về phía món đồ trên tay Pin */
function camStart() {
  let last = performance.now(), t = 0;
  (function f(now) {
    requestAnimationFrame(f);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    const W = els.stage.clientWidth, H = els.stage.clientHeight, k = Math.min(1, dt * 2.2);
    push += (pushT - push) * Math.min(1, dt * 1.2);
    const pp = push * push * (3 - 2 * push), hp = handPoint();
    const ax = 0.45 * Math.sin(t * 0.35) * (1 - 0.6 * pp), ay = 0.3 * Math.sin(t * 0.27 + 1) * (1 - 0.6 * pp);
    cam.x += (ax * W * 0.07 + pp * ((hp.x - W / 2) / F_PIN) * 0.5 - cam.x) * k;
    cam.y += (ay * H * 0.04 + pp * ((hp.y - H / 2) / F_PIN) * 0.4 - cam.y) * k;
    cam.z += (pp * pushZ * P - cam.z) * k;
    cam.ry += (-ax * 2.2 - cam.ry) * k;
    cam.rx += (ay * 1.2 - cam.rx) * k;
    els.world.style.transform = `translate3d(${(-cam.x).toFixed(2)}px, ${(-cam.y).toFixed(2)}px, ${cam.z.toFixed(2)}px) rotateX(${cam.rx.toFixed(3)}deg) rotateY(${cam.ry.toFixed(3)}deg)`;
    if (pointTarget) placePointer(pointTarget);      // tay chỉ (phẳng) bám theo món đồ khi máy trôi
  })(last);
}


/* ===== Tuyết 3 tầng (canvas, chậm & nhẹ) =====
   Mỗi tầng một canvas nằm ở độ sâu riêng trong #world: xa (hạt nhỏ, rơi chậm), giữa, gần (hạt to, nhanh hơn, trước Pin).
   Tổng ~78 hạt. Toạ độ hạt tính theo tỉ lệ khung lớp nên đổi cỡ màn không phải sinh lại. */
const SNOW_TIERS = [
  { n: 40, r: [1.0, 1.9], v: [8, 15] },     // xa
  { n: 28, r: [1.8, 3.0], v: [14, 24] },    // giữa
  { n: 10, r: [3.4, 5.2], v: [24, 38] },    // gần
];
let snowRAF = 0, lastT = 0, snowFade = 0, snowLayers = [];

function resizeSnow() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), k = els.stage.clientHeight / 390;   // cỡ hạt theo chiều cao sân khấu (iPhone ngang ≈ 390)
  snowLayers.forEach((L) => {
    L.w = L.c.clientWidth; L.h = L.c.clientHeight; L.k = k;
    L.c.width = Math.round(L.w * dpr); L.c.height = Math.round(L.h * dpr);
    L.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  });
}

function startSnow() {
  if (snowRAF) return;                    // đã rơi thì rơi tiếp, không bao giờ dừng
  const R = (a) => a[0] + Math.random() * (a[1] - a[0]);
  snowLayers = [...document.querySelectorAll('.ly.snow canvas')].map((c, i) => {
    const T = SNOW_TIERS[i];
    return { c, ctx: c.getContext('2d'), flakes: Array.from({ length: T.n }, () => ({
      x: Math.random(), y: -0.1 + Math.random() * 1.1,   // phủ sẵn cả màn, hiện dần
      r: R(T.r), vy: R(T.v), sway: 4 + Math.random() * 12, ph: Math.random() * Math.PI * 2, a: 0.6 + Math.random() * 0.4,
    })) };
  });
  resizeSnow();
  snowFade = 0;
  lastT = performance.now();
  snowRAF = requestAnimationFrame(tick);
}

function tick(t) {
  const dt = Math.min((t - lastT) / 1000, 0.05);
  lastT = t;
  snowFade = Math.min(1, snowFade + dt / 1.5);       // hiện dần trong 1,5 giây
  for (const L of snowLayers) {
    const { ctx, w, h, k } = L;
    ctx.clearRect(0, 0, w, h);
    for (const f of L.flakes) {
      f.y += (f.vy * k * dt) / h;
      f.ph += dt * 0.6;
      if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
      const x = f.x * w + Math.sin(f.ph) * f.sway * k, y = f.y * h, r = f.r * k;
      // viền xanh rất nhạt để bông tuyết vẫn thấy trên mây trắng
      ctx.globalAlpha = f.a * 0.35 * snowFade;
      ctx.fillStyle = '#7fb6d8';
      ctx.beginPath(); ctx.arc(x, y + 0.6, r + 0.6, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = f.a * snowFade;
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  snowRAF = requestAnimationFrame(tick);
}

/* ?debug=1: góc dưới trái hiện số khung hình/giây + lỗi JS — để dò lỗi trên điện thoại thật */
function debugOverlay() {
  const d = document.createElement('pre');
  d.style.cssText = 'position:fixed;left:4px;bottom:4px;z-index:999;margin:0;padding:4px 6px;font:11px/1.3 monospace;color:#fff;background:rgba(0,0,0,.6);border-radius:6px;pointer-events:none;white-space:pre-wrap;max-width:60vw';
  document.body.appendChild(d);
  const errs = [];
  window.addEventListener('error', (e) => errs.push(`${e.message} @${(e.filename || '').split('/').pop()}:${e.lineno}`));
  window.addEventListener('unhandledrejection', (e) => errs.push('promise: ' + (e.reason && e.reason.message || e.reason)));
  let n = 0, t0 = performance.now();
  (function f(now) {
    n++;
    if (now - t0 >= 1000) {
      d.textContent = `fps ${Math.round(n * 1000 / (now - t0))} · cảnh ${document.body.dataset.scene} · ${portrait.matches ? 'dọc' : 'ngang'} · giảm chuyển động (máy): ${osReduced ? 'BẬT' : 'tắt'}\n${navigator.userAgent.replace(/^.*?\(/, '(').slice(0, 90)}${errs.length ? '\n' + errs.slice(-4).join('\n') : ''}`;
      n = 0; t0 = now;
    }
    requestAnimationFrame(f);
  })(t0);
}
