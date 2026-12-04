/* ===== CONTENT — edit all text here ===== */
const CONTENT = {
  recipientParam: 'to',
  defaultRecipient: 'ban',
  greeting: 'Merry Christmas 2026',
  startBtn: 'Cham de bat dau 🎄',
  ctaOpenCard: 'Mo thiep nhe? 💌',
  ctaSurprise: 'Con mot bat ngo nua 🎁',
  ctaTapGift: 'Cham vao hop qua',
  lines: [
    'Giu mua dong nhon nhip nay,',
    'chuc {name} mot mua Giang Sinh that am ap,',
    'tran ngap niem vui va tieng cuoi.',
    '',
    'Mong rang nam moi se mang den',
    'thiet nhieu dieu tuyet voi nhe! 🎄✨',
  ],
  signature: '— Voi yeu thuong 💝',
  resultTitle: '🎄 Qua cho {name}! 🎄',
  openBtn: 'Mo ngay',
  replayBtn: 'Xem lai tu dau',
  finalLink: 'https://example.com',
};

/* Character crop bounds as fraction of original image (1920x1079) */
const CHAR_BOUNDS = { x: 0.32, y: 0.30, w: 0.27, h: 0.68 };
const IMG_W = 1920;
const IMG_H = 1079;

/* ===== STATE ===== */
let currentScene = -1;
let bgMusic = null;
let isMuted = false;
let snowAnimId = null;
let recipientName = '';
let bgImage = null;

/* ===== DOM REFS ===== */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);
const els = {};

function cacheDom() {
  els.loading = $('#loading-screen');
  els.bgCity = $('#bg-city');
  els.snowCanvas = $('#snow-canvas');
  els.charLayer = $('#character-layer');
  els.charCanvas = $('#character-canvas');
  els.audioToggle = $('#audio-toggle');
  els.audioIcon = $('#audio-icon');
  els.sceneOverlay = $('#scene-overlay');
  els.scenes = $$('.scene');
  els.btnStart = $('#btn-start');
  els.fallingCard = $('#falling-card');
  els.btnOpenCard = $('#btn-open-card');
  els.cardDisplay = $('#card-display');
  els.typewriterText = $('#typewriter-text');
  els.btnSurprise = $('#btn-surprise');
  els.giftBox = $('#gift-box');
  els.giftHint = $('#gift-hint');
  els.giftArea = $('#gift-area');
  els.resultCard = $('#result-card');
  els.qrContainer = $('#qr-container');
  els.btnOpenLink = $('#btn-open-link');
  els.btnReplay = $('#btn-replay');
}

/* ===== INIT ===== */
function init() {
  cacheDom();
  parseRecipient();
  preloadAssets().then(() => {
    els.loading.classList.add('done');
    goToScene(0);
  });
  bindEvents();
  window.addEventListener('resize', positionCharacter);
}

function parseRecipient() {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get(CONTENT.recipientParam);
  if (raw) {
    const el = document.createElement('span');
    el.textContent = raw;
    recipientName = el.textContent.slice(0, 30);
  } else {
    recipientName = CONTENT.defaultRecipient;
  }
}

function fillTemplate(str) {
  return str.replace(/\{name\}/g, recipientName);
}

/* ===== ASSET PRELOAD ===== */
function preloadAssets() {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      bgImage = img;
      els.bgCity.classList.add('city-loaded');
      extractCharacter();
      resolve();
    };
    img.onerror = () => resolve();
    img.src = 'assets/bg/city.jpg';
  });
}

/* ===== CHARACTER EXTRACTION ===== */
function extractCharacter() {
  if (!bgImage) return;

  const sx = Math.round(CHAR_BOUNDS.x * IMG_W);
  const sy = Math.round(CHAR_BOUNDS.y * IMG_H);
  const sw = Math.round(CHAR_BOUNDS.w * IMG_W);
  const sh = Math.round(CHAR_BOUNDS.h * IMG_H);

  const canvas = els.charCanvas;
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(bgImage, sx, sy, sw, sh, 0, 0, sw, sh);

  positionCharacter();
}

function positionCharacter() {
  if (!bgImage) return;

  const vw = window.innerWidth;
  const vh = window.innerHeight;

  const scaleW = vw / IMG_W;
  const scaleH = vh / IMG_H;
  const scale = Math.max(scaleW, scaleH);

  const dispW = IMG_W * scale;
  const dispH = IMG_H * scale;

  const offsetX = (vw - dispW) / 2;
  const offsetY = vh - dispH;

  const charX = offsetX + CHAR_BOUNDS.x * IMG_W * scale;
  const charY = offsetY + CHAR_BOUNDS.y * IMG_H * scale;
  const charW = CHAR_BOUNDS.w * IMG_W * scale;
  const charH = CHAR_BOUNDS.h * IMG_H * scale;

  const layer = els.charLayer;
  layer.style.left = charX + 'px';
  layer.style.top = charY + 'px';
  layer.style.width = charW + 'px';
  layer.style.height = charH + 'px';
}

/* ===== CHARACTER ANIMATION ===== */
const ANIM_CLASSES = ['anim-enter', 'anim-idle', 'anim-wave', 'anim-look-up', 'anim-nod', 'anim-excited'];

function setCharAnim(animClass) {
  const layer = els.charLayer;
  ANIM_CLASSES.forEach((c) => layer.classList.remove(c));
  void layer.offsetHeight;
  if (animClass) {
    layer.classList.add(animClass);
  }
}

function showCharacter(animClass) {
  els.charLayer.classList.add('visible');
  if (animClass) setCharAnim(animClass);
}

function hideCharacter() {
  els.charLayer.classList.remove('visible');
  setCharAnim('');
}

/* ===== EVENTS ===== */
function bindEvents() {
  els.btnStart.addEventListener('click', onStart);
  els.btnOpenCard.addEventListener('click', () => goToScene(3));
  els.btnSurprise.addEventListener('click', () => goToScene(4));
  els.giftBox.addEventListener('click', onGiftTap);
  els.btnReplay.addEventListener('click', onReplay);
  els.audioToggle.addEventListener('click', toggleMute);

  document.addEventListener('visibilitychange', () => {
    if (!bgMusic) return;
    if (document.hidden) {
      bgMusic.pause();
    } else if (!isMuted && currentScene >= 1) {
      bgMusic.play().catch(() => {});
    }
  });

  $('#scene-1').addEventListener('click', () => {
    if (currentScene === 1) goToScene(2);
  });
}

/* ===== AUDIO ===== */
function initAudio() {
  bgMusic = new Audio('assets/audio/bgm.mp3');
  bgMusic.loop = true;
  bgMusic.volume = 0.5;
  bgMusic.play().catch(() => {});
  els.audioToggle.classList.add('visible');
}

function toggleMute() {
  isMuted = !isMuted;
  if (bgMusic) bgMusic.muted = isMuted;
  els.audioIcon.textContent = isMuted ? '🔇' : '🔊';
}

/* ===== SCENE TRANSITIONS ===== */
function goToScene(n) {
  els.scenes.forEach((s, i) => s.classList.toggle('active', i === n));
  currentScene = n;

  switch (n) {
    case 0: enterScene0(); break;
    case 1: enterScene1(); break;
    case 2: enterScene2(); break;
    case 3: enterScene3(); break;
    case 4: enterScene4(); break;
  }
}

/* -- Scene 0: Start gate -- */
function enterScene0() {
  els.bgCity.classList.remove('clear');
  hideCharacter();
}

function onStart() {
  initAudio();
  goToScene(1);
}

/* -- Scene 1: Greeting — character pops in, waves, then idles -- */
function enterScene1() {
  els.bgCity.classList.add('clear');

  setTimeout(() => showCharacter('anim-enter'), 600);

  setTimeout(() => {
    setCharAnim('anim-wave');
    els.charLayer.classList.add('visible');
  }, 1800);

  setTimeout(() => {
    setCharAnim('anim-idle');
    els.charLayer.classList.add('visible');
  }, 4500);
}

/* -- Scene 2: Falling card — character looks up at envelope -- */
function enterScene2() {
  startSnow();

  setCharAnim('anim-look-up');
  els.charLayer.classList.add('visible');

  setTimeout(() => {
    els.fallingCard.style.opacity = '1';
    els.fallingCard.classList.add('falling');
  }, 500);

  setTimeout(() => {
    setCharAnim('anim-idle');
    els.charLayer.classList.add('visible');
  }, 2000);

  setTimeout(() => {
    els.btnOpenCard.classList.remove('hidden');
    els.btnOpenCard.style.animation = 'btn-glow 2s ease-in-out infinite';
  }, 4200);
}

/* -- Scene 3: Card + typewriter — character nods along -- */
function enterScene3() {
  els.sceneOverlay.classList.remove('hidden');
  els.sceneOverlay.classList.add('visible');

  setCharAnim('anim-nod');
  els.charLayer.classList.add('visible');

  setTimeout(() => {
    els.cardDisplay.classList.add('open');
    typewriteLines();
  }, 400);
}

function typewriteLines() {
  els.typewriterText.innerHTML = '';
  const lines = CONTENT.lines.map(fillTemplate);
  const sig = fillTemplate(CONTENT.signature);

  lines.forEach((line, i) => {
    const div = document.createElement('div');
    div.className = 'line';
    div.textContent = line || ' ';
    els.typewriterText.appendChild(div);
    setTimeout(() => div.classList.add('visible'), 600 + i * 800);
  });

  const sigDiv = document.createElement('div');
  sigDiv.className = 'line signature';
  sigDiv.textContent = sig;
  els.typewriterText.appendChild(sigDiv);
  setTimeout(() => sigDiv.classList.add('visible'), 600 + lines.length * 800 + 400);
  setTimeout(() => els.btnSurprise.classList.remove('hidden'), 600 + (lines.length + 1) * 800 + 600);
}

/* -- Scene 4: Gift — character bounces excitedly -- */
function enterScene4() {
  els.sceneOverlay.classList.remove('visible');
  els.sceneOverlay.classList.add('hidden');
  els.cardDisplay.classList.remove('open');

  setCharAnim('anim-excited');
  els.charLayer.classList.add('visible');

  setTimeout(() => {
    setCharAnim('anim-idle');
    els.charLayer.classList.add('visible');
  }, 3000);
}

function onGiftTap() {
  els.giftBox.classList.add('opened');
  els.giftHint.style.display = 'none';

  setCharAnim('anim-excited');
  els.charLayer.classList.add('visible');

  setTimeout(() => {
    els.giftArea.classList.add('hidden');
    showResult();
  }, 600);
}

function showResult() {
  generateQR(CONTENT.finalLink);
  els.btnOpenLink.href = CONTENT.finalLink;
  els.btnOpenLink.textContent = CONTENT.openBtn;
  els.resultCard.classList.remove('hidden');
  setTimeout(() => els.resultCard.classList.add('visible'), 50);
  setTimeout(() => {
    setCharAnim('anim-idle');
    els.charLayer.classList.add('visible');
  }, 2000);
}

function generateQR(url) {
  if (typeof qrcode === 'undefined') {
    els.qrContainer.innerHTML = '<p style="font-size:0.8rem;color:#999;">[QR placeholder]</p>';
    return;
  }
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  els.qrContainer.innerHTML = qr.createSvgTag(4, 0);
  const svg = els.qrContainer.querySelector('svg');
  if (svg) {
    svg.style.width = '120px';
    svg.style.height = '120px';
  }
}

function onReplay() {
  els.resultCard.classList.remove('visible');
  els.resultCard.classList.add('hidden');
  els.giftArea.classList.remove('hidden');
  els.giftBox.classList.remove('opened');
  els.giftHint.style.display = '';
  els.fallingCard.classList.remove('falling');
  els.fallingCard.style.opacity = '0';
  els.btnOpenCard.classList.add('hidden');
  els.btnSurprise.classList.add('hidden');
  stopSnow();
  hideCharacter();
  goToScene(0);
}

/* ===== SNOW ===== */
const snowflakes = [];
const SNOW_COUNT = 70;

function startSnow() {
  if (snowAnimId) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = els.snowCanvas;
  const ctx = canvas.getContext('2d');
  resizeCanvas(canvas);
  window.addEventListener('resize', () => resizeCanvas(canvas));

  for (let i = 0; i < SNOW_COUNT; i++) {
    snowflakes.push(createFlake(canvas));
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    snowflakes.forEach((f) => {
      f.y += f.speed;
      f.x += Math.sin(f.angle) * 0.4;
      f.angle += 0.006;
      if (f.y > canvas.height) {
        f.y = -5;
        f.x = Math.random() * canvas.width;
      }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
      ctx.fill();
    });
    snowAnimId = requestAnimationFrame(animate);
  }
  animate();
}

function stopSnow() {
  if (snowAnimId) {
    cancelAnimationFrame(snowAnimId);
    snowAnimId = null;
  }
  snowflakes.length = 0;
  const ctx = els.snowCanvas.getContext('2d');
  ctx.clearRect(0, 0, els.snowCanvas.width, els.snowCanvas.height);
}

function createFlake(canvas) {
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    radius: Math.random() * 2.5 + 1,
    speed: Math.random() * 0.8 + 0.3,
    opacity: Math.random() * 0.5 + 0.2,
    angle: Math.random() * Math.PI * 2,
  };
}

function resizeCanvas(canvas) {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

/* ===== BOOT ===== */
document.addEventListener('DOMContentLoaded', init);
