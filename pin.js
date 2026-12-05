/* ===== Pin — cánh cụt mặc đồ ông già Noel, vác túi quà. Vẽ vector, cử động bằng JS (60 khung/giây) =====
   Toạ độ SVG: x = 0 ở giữa, mặt đất y = 300. Tự vẽ hoàn toàn, không dùng ảnh ngoài. */

// Viền lông trắng bồng: một hàng hình tròn chạy theo đường cong y = y0 + dip·(1 − (x/w)²)
function pinFur(x0, x1, y0, dip, w, r, step, fill = '#fff4e8') {
  let s = '';
  for (let x = x0; x <= x1 + 0.1; x += step) s += `<circle cx="${x.toFixed(1)}" cy="${(y0 + dip * (1 - (x / w) ** 2)).toFixed(1)}" r="${r}" fill="${fill}"/>`;
  return s;
}
const PIN_SPARK = 'M0 -11 Q1.6 -1.6 11 0 Q1.6 1.6 0 11 Q-1.6 1.6 -11 0 Q-1.6 -1.6 0 -11Z';
const PIN_COAT = 'M-58 132 Q-82 140 -86 196 Q-90 238 -86 258 Q0 278 86 258 Q90 238 86 196 Q82 140 58 132 Q0 150 -58 132Z';
const pinArm = (sleeve, cuff) => `
  <path d="M-13 -10 Q-23 18 -17 40 H17 Q23 18 13 -10 Q0 -18 -13 -10Z" fill="${sleeve}"/>
  <path d="M-6 -6 Q-12 14 -10 30" stroke="#f26a62" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"/>
  <ellipse cx="0" cy="58" rx="13.5" ry="13" fill="#e2403a" stroke="#b42f2a" stroke-width="2.2"/>
  <path d="M-5 51 Q0 48 5 51" stroke="#ff8a80" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <rect x="-19" y="35" width="38" height="12" rx="6" fill="${cuff}"/>${pinFur(-14, 14, 35, 0, 99, 4.5, 7, cuff)}${pinFur(-14, 14, 47, 0, 99, 4, 7, cuff)}`;
const pinLeg = (x, pant) => `
  <rect x="${x - 11}" y="256" width="22" height="26" rx="7" fill="${pant}"/>
  <rect x="${x - 12}" y="276" width="24" height="10" rx="5" fill="#fff4e8"/>${pinFur(x - 8, x + 8, 276, 0, 999, 4, 8)}
  <rect x="${x - 10}" y="283" width="20" height="11" rx="3" fill="#2b2a30"/>
  <g class="toe"><ellipse cx="${x}" cy="294" rx="13.5" ry="6.5" fill="#2b2a30"/><ellipse cx="${x - 3}" cy="291.5" rx="5" ry="1.8" fill="#55535d"/></g>`;

const PIN_SVG = `
<svg class="hero-svg" viewBox="-110 -4 220 316" overflow="visible">
  <defs>
    <clipPath id="p-coatClip"><path d="${PIN_COAT}"/></clipPath>
    <clipPath id="p-giftClip"><rect x="-28" y="184" width="56" height="44"/><rect x="-32" y="172" width="64" height="16"/></clipPath>
    <radialGradient id="p-glowG"><stop offset="0" stop-color="#fff7b8" stop-opacity=".95"/><stop offset=".5" stop-color="#ffe46b" stop-opacity=".6"/><stop offset="1" stop-color="#ffe46b" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse id="p-shadow" cx="0" cy="301" rx="50" ry="7" fill="rgba(40,70,110,.2)"/>
  <g id="p-sack"><g id="p-sackIn">
      <path d="M-4 4 L-14 -44" stroke="#f4efe6" stroke-width="4" stroke-linecap="round"/>
      <circle cx="-16" cy="-56" r="15" fill="#fff" stroke="#e8443f" stroke-width="3"/>
      <path d="M-16 -56 m-8.5 0 a8.5 8.5 0 1 1 8.5 8.5 a5 5 0 1 1 -5 -5 a2 2 0 1 1 2 2" stroke="#e8443f" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M-25 -64 Q-21 -69 -15 -70" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".9"/>
      <path d="M-14 -44 l-6 6 M-14 -44 l7 4" stroke="#3fbf5a" stroke-width="3" stroke-linecap="round"/>
      <path d="M8 4 L15 -32" stroke="#f4efe6" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="16" cy="-40" r="11" fill="#fff" stroke="#3fbf5a" stroke-width="3"/>
      <path d="M16 -40 m-6 0 a6 6 0 1 1 6 6 a3.6 3.6 0 1 1 -3.6 -3.6" stroke="#3fbf5a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <g transform="rotate(-12 -10 -18)"><rect x="-22" y="-32" width="24" height="26" rx="3" fill="#ff6fae" stroke="#d94b8c" stroke-width="2"/><rect x="-13" y="-32" width="6" height="26" fill="#ffd23f"/></g>
      <path d="M-2 -6 Q-14 -16 -24 -10 Q-18 -8 -16 -2 Q-10 -6 -2 -6Z M2 -6 Q12 -18 24 -12 Q18 -10 17 -4 Q10 -7 2 -6Z" fill="#2f9e44" stroke="#22793a" stroke-width="1.2"/>
      <circle cx="-2" cy="-8" r="3.4" fill="#e8443f"/><circle cx="3.5" cy="-10" r="3.4" fill="#e8443f"/>
      <path d="M-10 6 Q-48 18 -46 56 Q-44 91 0 93 Q44 91 46 56 Q48 18 10 6Z" fill="#9a6236" stroke="#6e4220" stroke-width="2.5"/>
      <path d="M22 12 Q48 30 44 60 Q40 88 6 92 Q34 72 22 12Z" fill="#7f4f2a"/>
      <path d="M-30 28 Q-36 46 -29 64" stroke="#b98050" stroke-width="5" fill="none" stroke-linecap="round"/>
      <g transform="rotate(12 22 60)"><rect x="15" y="52" width="15" height="16" rx="2" fill="#6cc3c0" stroke="#3c8f8c" stroke-width="1.6"/><path d="M15 55 h15 M15 65 h15" stroke="#fff" stroke-width="1.2" stroke-dasharray="2 2"/></g>
      <path d="M-15 3 Q-22 -10 -11 -8 Q-6 -17 0 -9 Q6 -17 11 -8 Q22 -10 15 3Z" fill="#9a6236" stroke="#6e4220" stroke-width="2"/>
      <rect x="-15" y="-1" width="30" height="9" rx="4.5" fill="#e0b765" stroke="#b88a3a" stroke-width="1.5"/>
      <path d="M-9 0 l3 7 M-2 0 l3 7 M5 0 l3 7" stroke="#b88a3a" stroke-width="1.3"/>
    </g></g>
  <g id="p-root">
    <g id="p-footL">${pinLeg(-20, '#d93c36')}</g>
    <g id="p-footR">${pinLeg(20, '#c63530')}</g>
    <g id="p-backArm"></g>
    <g id="p-body">
      <path d="M0 40 Q-74 40 -70 160 Q-68 240 -40 262 L40 262 Q68 240 70 160 Q74 40 0 40Z" fill="#2f4f7a"/>
      <path d="${PIN_COAT}" fill="#e8443f"/>
      <g clip-path="url(#p-coatClip)">
        <path d="M46 138 Q78 200 60 280 H100 V128Z" fill="#cf3933"/>
        <path d="M-64 156 Q-78 196 -74 236" stroke="#f26a62" stroke-width="7" fill="none" stroke-linecap="round" opacity=".55"/>
        <rect x="-100" y="200" width="200" height="17" fill="#2d2a2e"/>
      </g>
      <path d="M-88 250 Q0 270 88 250 L88 262 Q0 282 -88 262Z" fill="#fff4e8"/>
      ${pinFur(-84, 84, 250, 10, 88, 8.5, 12)}${pinFur(-84, 84, 262, 10, 88, 8.5, 12)}
      <g id="p-front">
        <rect x="-8" y="148" width="16" height="104" rx="6" fill="#fff4e8"/>
        <rect x="-16" y="196" width="32" height="25" rx="5" fill="#ffcf3a" stroke="#c9951a" stroke-width="2"/><rect x="-8" y="202" width="16" height="13" rx="2" fill="#2d2a2e"/>
      </g>
      <path d="M-60 136 Q0 168 60 136 L60 144 Q0 176 -60 144Z" fill="#fff4e8"/>
      ${pinFur(-60, 60, 134, 18, 62, 9.5, 10)}${pinFur(-54, 54, 144, 18, 62, 8, 12)}
    </g>
    <g id="p-head">
      <path id="p-mask" d="M0 62 Q-56 58 -54 112 Q-50 138 -22 136 Q-6 134 0 122 Q6 134 22 136 Q50 138 54 112 Q56 58 0 62Z" fill="#fffaf2"/>
      <g id="p-face">
        <ellipse id="p-blushL" cx="-34" cy="121" rx="9.5" ry="6" fill="#ff8fa3"/>
        <ellipse id="p-blushR" cx="34" cy="121" rx="9.5" ry="6" fill="#ff8fa3"/>
        <g id="p-eyeL" transform="translate(-20 104)">
          <g class="e-open"><ellipse rx="7.8" ry="10.4" fill="#2a1c15"/><g class="e-hl"><circle cx="2.6" cy="-4" r="3" fill="#fff"/><circle cx="-2.4" cy="3.4" r="1.4" fill="#fff"/></g></g>
          <path class="e-happy" d="M-8.5 3 Q0 -8.5 8.5 3" stroke="#2a1c15" stroke-width="3.6" fill="none" stroke-linecap="round"/>
          <path class="e-soft" d="M-8.5 -1 Q0 7 8.5 -1" stroke="#2a1c15" stroke-width="3.6" fill="none" stroke-linecap="round"/>
        </g>
        <g id="p-eyeR" transform="translate(20 104)">
          <g class="e-open"><ellipse rx="7.8" ry="10.4" fill="#2a1c15"/><g class="e-hl"><circle cx="2.6" cy="-4" r="3" fill="#fff"/><circle cx="-2.4" cy="3.4" r="1.4" fill="#fff"/></g></g>
          <path class="e-happy" d="M-8.5 3 Q0 -8.5 8.5 3" stroke="#2a1c15" stroke-width="3.6" fill="none" stroke-linecap="round"/>
          <path class="e-soft" d="M-8.5 -1 Q0 7 8.5 -1" stroke="#2a1c15" stroke-width="3.6" fill="none" stroke-linecap="round"/>
        </g>
        <path id="p-browL" d="M-28 89 Q-20 85 -12 89" stroke="#2f4f7a" stroke-width="2.8" fill="none" stroke-linecap="round"/>
        <path id="p-browR" d="M12 89 Q20 85 28 89" stroke="#2f4f7a" stroke-width="2.8" fill="none" stroke-linecap="round"/>
        <g id="p-beakF">
          <ellipse class="b-in" cx="0" cy="119" rx="6.5" ry="3.5" fill="#5b2a20"/>
          <path class="b-lo" d="M-8 117 Q0 129 8 117 Q0 121 -8 117Z" fill="#f59a1b"/>
          <path d="M-11.5 116 Q0 105 11.5 116 Q0 121 -11.5 116Z" fill="#ffb02e"/>
        </g>
      </g>
      <g id="p-beakS" opacity="0">
        <path class="b-lo" d="M1 2 Q12 3 22 3 Q12 9 1 8Z" fill="#f59a1b"/>
        <path d="M0 -7 Q15 -8 28 1 Q15 3 0 3Z" fill="#ffb02e"/>
      </g>
      <path d="M-68 76 Q-70 -4 0 -8 Q70 -4 68 76Z" fill="#e8443f"/>
      <path d="M28 0 Q64 14 68 76 H44 Q46 30 28 0Z" fill="#cf3933"/>
      <path d="M-44 14 Q-30 0 -12 -2" stroke="#f47a72" stroke-width="6" fill="none" stroke-linecap="round" opacity=".6"/>
      <g id="p-hatTip">
        <path d="M-24 8 Q6 -20 48 -4 Q76 10 84 44 Q73 48 67 40 Q54 22 34 20 Q12 22 0 28Z" fill="#e8443f"/>
        <path d="M44 4 Q68 16 76 40 Q72 42 68 38 Q58 20 40 14Z" fill="#cf3933"/>
        <circle cx="83" cy="50" r="15" fill="#fff4e8"/>${pinFur(72, 94, 44, 0, 999, 6, 11)}<circle cx="78" cy="45" r="5" fill="#fff"/>
      </g>
      <rect x="-74" y="58" width="148" height="28" rx="14" fill="#fff4e8"/>
      ${pinFur(-66, 66, 58, 0, 999, 8, 12)}${pinFur(-66, 66, 86, 0, 999, 7.5, 12)}
      <path d="M-52 70 h8 M-22 74 h8 M10 70 h8 M40 74 h8" stroke="#eedcc4" stroke-width="3" stroke-linecap="round"/>
      <g id="p-bang" opacity="0"><g transform="translate(-28 0)">
        <path d="M-54 6 h-22 q-8 0 -8 8 v14 q0 8 8 8 h9 l8 7 l-1 -7 h6 q8 0 8 -8 v-14 q0 -8 -8 -8z" fill="#fff"/>
        <path d="M-65 12 v12" stroke="#e8443f" stroke-width="5" stroke-linecap="round"/><circle cx="-65" cy="31" r="2.8" fill="#e8443f"/>
      </g></g>
    </g>
    <g id="p-prop" opacity="0">
      <rect x="-33" y="177" width="66" height="46" rx="5" fill="#fffaf0" stroke="#d9bf94" stroke-width="2.4"/>
      <rect x="-29" y="181" width="58" height="38" rx="3" fill="none" stroke="#e8443f" stroke-width="2" stroke-dasharray="5 5"/>
      <rect x="-29" y="181" width="58" height="38" rx="3" fill="none" stroke="#3a9a52" stroke-width="2" stroke-dasharray="5 5" stroke-dashoffset="5"/>
      <rect x="16" y="184" width="10" height="12" rx="1.5" fill="#e8443f" stroke="#fff" stroke-width="1.2" stroke-dasharray="1.6 1.2"/>
      <path d="M21 186.5 l3 5 h-6z" fill="#fff"/>
      <text id="p-envTo" x="-2" y="209" text-anchor="middle" font-family="'Dancing Script', cursive" font-weight="700" font-size="15.5" fill="#b8322c">Gửi MM</text>
      <path d="M-24 214 q4 -5 9 -2 q-4 4 -9 2z M-24 214 q2 -6 -2 -10 q-3 5 2 10z" fill="#3a9a52"/><circle cx="-23" cy="214" r="1.8" fill="#e8443f"/>
    </g>
    <g id="p-gift" opacity="0">
      <circle id="p-glow" cx="0" cy="198" r="84" fill="url(#p-glowG)"/>
      <rect x="-28" y="184" width="56" height="44" rx="4" fill="#2e9c97" stroke="#16605c" stroke-width="2.6"/>
      <rect x="10" y="186" width="16" height="40" fill="#25847f"/>
      <rect x="-6" y="186" width="12" height="42" fill="#ffd23f" stroke="#c99400" stroke-width="1.6"/>
      <g clip-path="url(#p-giftClip)"><rect id="p-shine" x="-8" y="160" width="12" height="80" fill="#fff" opacity=".55" transform="skewX(-20)"/></g>
      <g id="p-lid">
        <rect x="-32" y="172" width="64" height="16" rx="4" fill="#3cb8b1" stroke="#16605c" stroke-width="2.6"/>
        <rect x="-6" y="172" width="12" height="16" fill="#ffd23f" stroke="#c99400" stroke-width="1.6"/>
        <path d="M-26 176 h14" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
        <path d="M0 172 Q-24 150 -26 164 Q-26 176 0 172Z M0 172 Q24 150 26 164 Q26 176 0 172Z" fill="#ffd23f" stroke="#c99400" stroke-width="2"/>
        <path d="M-3 173 Q-10 186 -14 190 M3 173 Q10 186 14 190" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>
        <circle cx="0" cy="171" r="5.5" fill="#ffe27a" stroke="#c99400" stroke-width="2"/>
      </g>
      <g id="p-sparks" fill="#fff" stroke="#ffb800" stroke-width="2">
        <path d="${PIN_SPARK}"/><path d="${PIN_SPARK}"/><path d="${PIN_SPARK}"/><path d="${PIN_SPARK}"/><path d="${PIN_SPARK}"/>
      </g>
    </g>
    <g id="p-armL">${pinArm('#e8443f', '#fff4e8')}</g>
    <g id="p-armR">${pinArm('#cf3933', '#f4e6d2')}</g>
  </g>
</svg>`;

const PIN_EXPR = {
  smile:   { eyes: 'open',  beak: 0,   blush: 0.45, brow: 0 },
  happy:   { eyes: 'happy', beak: 1,   blush: 0.7,  brow: -1 },
  wow:     { eyes: 'wide',  beak: 0.7, blush: 0.45, brow: -4 },
  touched: { eyes: 'soft',  beak: 0,   blush: 0.95, brow: 1.5 },
  curious: { eyes: 'open',  beak: 0.5, blush: 0.4,  brow: -2 },
};

function createPin(host) {
  host.innerHTML = PIN_SVG;
  const svg = host.querySelector('svg');
  const q = (id) => svg.querySelector('#p-' + id);
  const el = {};
  ['root', 'shadow', 'sack', 'sackIn', 'footL', 'footR', 'backArm', 'body', 'front', 'head', 'mask', 'face', 'beakF', 'beakS', 'hatTip',
   'bang', 'prop', 'gift', 'glow', 'shine', 'sparks', 'lid', 'armL', 'armR', 'browL', 'browR', 'blushL', 'blushR'].forEach((k) => (el[k] = q(k)));
  el.eyes = [q('eyeL'), q('eyeR')];
  el.toes = [el.footL.querySelector('.toe'), el.footR.querySelector('.toe')];
  el.spark = [...el.sparks.children];
  const parts = (sel) => el.eyes.map((e) => e.querySelector(sel));
  const eOpen = parts('.e-open'), eHl = parts('.e-hl'), eHappy = parts('.e-happy'), eSoft = parts('.e-soft');
  const bIn = el.beakF.querySelector('.b-in'), bLoF = el.beakF.querySelector('.b-lo'), bLoS = el.beakS.querySelector('.b-lo');

  // Thông số tư thế (giá trị hiện tại trượt mượt về đích).
  // sack: 0 = vác trên vai, 1 = đặt dưới đất bên trái. gift: 0 = trong túi, 1 = ôm trước ngực. giftUp: giơ quà lên cao.
  const v = { armL: 150, armR: 6, tilt: 0, lookX: 0, lookY: 0, facing: 0, blush: 0.45, brow: 0, lean: 0, prop: 0, bang: 0, crouch: 0, beak: 0, sack: 0, gift: 0, giftUp: 0, rummage: 0, giftK: 1, giftOpen: 0 };
  const tgt = { ...v };
  const vel = Object.fromEntries(Object.keys(v).map((k) => [k, 0]));
  const speed = { armL: 7, armR: 7, tilt: 5, lookX: 8, lookY: 8, facing: 5, blush: 3, brow: 8, lean: 4, prop: 6, bang: 10, crouch: 9, beak: 12, sack: 3.2, gift: 4, giftUp: 4, rummage: 5, giftK: 3, giftOpen: 5 };
  let eyes = 'open', eyeWide = 1;
  let walking = 0, walkAmt = 0, walkPh = 0, vxT = -9;
  let waving = false, waveAmt = 0;
  let jumpT = -1, jumpH = 0, thumpT = -1, prevSack = 0;
  let t = 0, nextBlink = 2, blinkT = -1;
  let hatA = 0, hatV = 0, lastHX = 0, sackA = 0, sackV = 0, lastAX = 0, vx = 0;
  let last = 0, raf = 0, profileLayer = false, wig = false, giftBob = false;

  function setEyes() {
    const show = (n, on) => n.setAttribute('opacity', on ? 1 : 0);
    eOpen.forEach((n) => show(n, eyes === 'open' || eyes === 'wide'));
    eHappy.forEach((n) => show(n, eyes === 'happy'));
    eSoft.forEach((n) => show(n, eyes === 'soft'));
  }
  setEyes();

  const api = {
    el: host,
    set(o) { Object.assign(tgt, o); return api; },
    now(o) { Object.assign(tgt, o); Object.assign(v, o); for (const k in o) vel[k] = 0; return api; },
    expr(name) { const e = PIN_EXPR[name]; eyes = e.eyes; tgt.beak = e.beak; tgt.blush = e.blush; tgt.brow = e.brow; setEyes(); return api; },
    walk(on) { walking = on ? 1 : 0; return api; },
    wave(on) { waving = on; return api; },
    jump(h = 34) { jumpT = 0; jumpH = h; return api; },
    say(on) { tgt.bang = on ? 1 : 0; return api; },
    hold(on) { tgt.prop = on ? 1 : 0; return api; },
    wiggle(on) { wig = on; return api; },        // phong bì trên tay rung nhẹ định kỳ (gợi ý chạm)
    giftReady(on) { giftBob = on; return api; },  // hộp quà nhún nhẹ trên tay
    to(text) { svg.querySelector('#p-envTo').textContent = text; return api; },   // chữ trên phong bì
    setVX(x) { vx = x; vxT = t; return api; },          // vận tốc ngang (px/giây): chóp mũ + túi lắc theo quán tính
    start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } return api; },
    stop() { cancelAnimationFrame(raf); raf = 0; return api; },
  };

  const ease = (k, dt) => 1 - Math.exp(-k * dt);
  const f1 = (n) => n.toFixed(2);
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const D = Math.PI / 180, SK = 1.22;   // SK: cỡ túi

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now; t += dt;
    for (const k in v) {
      const w = speed[k] * 1.6;
      vel[k] += (w * w * (tgt[k] - v[k]) - 2 * w * vel[k]) * dt;
      v[k] += vel[k] * dt;
    }

    // Đi lạch bạch: bàn chân bước trước–sau, người lắc nhẹ, nhún
    // Nhịp bước khớp tốc độ thật (không trượt chân): mỗi chu kỳ bước tiến ~56 đơn vị SVG.
    // Đi chậm lại → bước ngắn và thưa dần; dừng → hai chân đặt xuống ngay, không bước tại chỗ.
    const pxU = (host.clientHeight || 316) / 316, driven = t - vxT < 0.3;
    let rate = 0, ampT = 0;
    if (walking && driven) { rate = Math.min(2.8, Math.abs(vx) / pxU / 56); ampT = Math.min(1, rate / 1.1); }
    else if (walking) { rate = 1.9; ampT = 1; }
    walkAmt += (ampT - walkAmt) * ease(8, dt);
    if (rate > 0.05) walkPh += dt * Math.PI * 2 * rate;
    else walkPh += (Math.round(walkPh / Math.PI) * Math.PI - walkPh) * ease(8, dt);
    const s = Math.sin(walkPh), c = Math.cos(walkPh);
    const stepL = 14 * s * walkAmt, stepR = -14 * s * walkAmt;
    // chân nhấc lên khi đang đưa về phía trước (vận tốc bàn chân ∝ cos)
    const liftL = Math.max(0, c) * 7 * walkAmt, liftR = Math.max(0, -c) * 7 * walkAmt;
    const bob = -4 * Math.abs(c) * walkAmt;

    waveAmt += ((waving ? 1 : 0) - waveAmt) * ease(6, dt);
    const waveSwing = Math.sin(t * Math.PI * 2 * 2.1) * 22 * waveAmt;

    let jy = 0, squash = 0;
    if (jumpT >= 0) {
      jumpT += dt;
      const T0 = 0.16, T1 = 0.5, T2 = 0.2;
      if (jumpT < T0) squash = Math.sin((jumpT / T0) * Math.PI / 2) * 0.09;
      else if (jumpT < T0 + T1) { const p = (jumpT - T0) / T1; jy = -jumpH * 4 * p * (1 - p); squash = -0.05 * Math.sin(p * Math.PI); }
      else if (jumpT < T0 + T1 + T2) { const p = (jumpT - T0 - T1) / T2; squash = Math.sin(p * Math.PI) * 0.07; }
      else jumpT = -1;
    }
    squash += v.crouch * 0.08;

    const breath = Math.sin(t * Math.PI * 2 * 0.33);
    let blink = 1;
    if (t > nextBlink && blinkT < 0) blinkT = 0;
    if (blinkT >= 0) {
      blinkT += dt;
      const p = blinkT / 0.16;
      blink = p < 1 ? Math.abs(1 - 2 * p) * 0.9 + 0.1 : 1;
      if (p >= 1) { blinkT = -1; nextBlink = t + 2.2 + Math.random() * 2.6; }
    }
    eyeWide += ((eyes === 'wide' ? 1.22 : 1) - eyeWide) * ease(10, dt);

    // Hướng quay: f = 0 nhìn thẳng, 1 nghiêng hẳn sang phải (thấy hông phải, một mắt, mỏ chĩa ra trước)
    const f = Math.min(1, Math.abs(v.facing)), mir = v.facing < 0 ? -1 : 1;
    if ((f > 0.5) !== profileLayer) {
      profileLayer = f > 0.5;
      if (profileLayer) { el.backArm.appendChild(el.armR); el.root.insertBefore(el.footR, el.footL); }
      else { el.root.appendChild(el.armR); el.root.insertBefore(el.footL, el.footR); }
    }

    const sy = 1 - squash + breath * 0.006, sx = 1 + squash * 0.7;
    const waddle = 4 * s * walkAmt * (1 - 0.6 * f);
    const lean = v.lean + waddle + 3 * walkAmt * f;
    el.root.setAttribute('transform', `translate(0 ${f1(jy + bob)}) translate(0 300) scale(${f1(sx)} ${sy.toFixed(3)}) rotate(${f1(lean)}) translate(0 -300)` + (mir < 0 ? ' scale(-1 1)' : ''));
    el.shadow.setAttribute('transform', `translate(0 301) scale(${(1 - Math.min(0.5, -jy / 90)).toFixed(3)}) translate(0 -301)`);

    el.body.setAttribute('transform', `scale(${(1 - 0.16 * f).toFixed(3)} 1)`);
    el.front.setAttribute('transform', `translate(${f1(44 * f)} 0) scale(${(1 - 0.55 * f).toFixed(3)} 1)`);
    el.footL.setAttribute('transform', `translate(${f1(24 * f + 6 * f + stepL)} ${f1(-liftL)})`);
    el.footR.setAttribute('transform', `translate(${f1(-14 * f + 6 * f + stepR)} ${f1(-liftR)})`);
    el.toes.forEach((n) => n.setAttribute('transform', `translate(${f1(8 * f)} 0)`));   // mũi ủng chĩa ra trước khi nghiêng

    // Vây tay: vây gần (trái) vác túi; vây xa vung theo bước
    const swing = 16 * s * walkAmt;
    const rum = Math.sin(t * 13) * 8 * v.rummage;
    const aL = v.armL + swing * 0.25 + rum, aR = v.armR - swing + waveSwing;
    const shLX = -62 + 60 * f, shRX = 62 - 50 * f, shY = 156;
    el.armL.setAttribute('transform', `translate(${f1(shLX)} ${shY}) rotate(${f1(aL)})`);
    el.armR.setAttribute('transform', `translate(${f1(shRX)} ${shY}) rotate(${f1(-aR)})`);

    // Đầu
    const tilt = v.tilt + 1.6 * s * walkAmt * (1 - f) + breath * 0.5;
    el.head.setAttribute('transform', `translate(0 ${f1(breath * 0.7)}) rotate(${f1(tilt)} 0 150)`);
    el.mask.setAttribute('transform', `translate(${f1(24 * f)} 0) scale(${(1 - 0.3 * f).toFixed(3)} 1)`);
    el.face.setAttribute('transform', `translate(${f1(v.lookX * 4)} ${f1(v.lookY * 5)})`);
    const farOp = (1 - sm(0.5, 0.85, f)).toFixed(2);
    el.eyes.forEach((e, i) => {
      const bx = i ? 20 + 30 * f : -20 + 52 * f;
      const ex = i ? 1 - 0.7 * f : 1 - 0.2 * f;
      e.setAttribute('transform', `translate(${f1(bx)} 104) scale(${(eyeWide * ex).toFixed(3)} ${eyeWide.toFixed(3)})`);
      if (i) e.setAttribute('opacity', farOp);
      eOpen[i].setAttribute('transform', `scale(1 ${blink.toFixed(3)})`);
      eHl[i].setAttribute('transform', `translate(${f1(v.lookX * 1.6)} ${f1(v.lookY * 1.6)})`);
    });
    el.browL.setAttribute('transform', `translate(${f1(52 * f)} ${f1(v.brow)})`);
    el.browR.setAttribute('transform', `translate(${f1(30 * f)} ${f1(v.brow)})`);
    el.browR.setAttribute('opacity', farOp);
    el.blushL.setAttribute('transform', `translate(${f1(50 * f)} 0)`);
    el.blushL.setAttribute('opacity', v.blush.toFixed(2));
    el.blushR.setAttribute('opacity', (v.blush * (1 - f)).toFixed(2));
    // Mỏ: mỏ thẳng mờ dần, mỏ nghiêng (chĩa sang phải) hiện dần
    const sideK = sm(0.35, 0.7, f);
    el.beakF.setAttribute('transform', `translate(${f1(46 * f)} 0)`);
    el.beakF.setAttribute('opacity', (1 - sideK).toFixed(2));
    bIn.setAttribute('transform', `translate(0 119) scale(1 ${(v.beak * 1.3).toFixed(3)}) translate(0 -119)`);
    bLoF.setAttribute('transform', `translate(0 ${f1(v.beak * 6)})`);
    el.beakS.setAttribute('opacity', sideK.toFixed(2));
    el.beakS.setAttribute('transform', `translate(${f1(50 + v.lookX * 3)} ${f1(113 + v.lookY * 4)})`);
    bLoS.setAttribute('transform', `rotate(${f1(v.beak * 22)} 1 3)`);
    el.bang.setAttribute('opacity', v.bang.toFixed(2));
    el.bang.setAttribute('transform', `translate(-54 36) scale(${(0.6 + 0.4 * v.bang).toFixed(3)}) translate(54 -36)`);

    // Chóp mũ Noel: lò xo, rủ về sau khi đi, lật sang trái khi quay nghiêng
    const flip = 1 - 2 * sm(0.35, 0.75, f);
    const hx = tilt * 1.2 + v.facing * 4;
    const hAcc = (hx - lastHX) / dt; lastHX = hx;
    const hatTgt = -Math.abs(vx) * 0.025 - tilt * 0.5 * flip - jy * 0.15;
    hatV += (-(hatA - hatTgt) * 70 - hatV * 6 - hAcc * 0.8 + (bob + jy) * 0.6) * dt;
    hatA = Math.max(-40, Math.min(30, hatA + hatV * dt));
    el.hatTip.setAttribute('transform', `scale(${flip.toFixed(3)} 1) rotate(${f1(hatA)} 0 16)`);

    // Túi quà: treo ở chóp vây trái khi vác (đung đưa theo quán tính), trượt xuống đất khi đặt
    const tipX = shLX - 62 * Math.sin(aL * D), tipY = shY + 62 * Math.cos(aL * D);
    const sk = Math.min(1, Math.max(0, v.sack));
    // điểm chóp găng (hệ toạ độ thân) → hệ toạ độ chung, theo đúng biến đổi của p-root
    const toWorld = (x, y) => {
      const lx = x * mir, ly = y - 300, r = lean * D;
      const rx = lx * Math.cos(r) - ly * Math.sin(r), ry = lx * Math.sin(r) + ly * Math.cos(r);
      return [rx * sx, ry * sy + 300 + jy + bob];
    };
    const [wx, wy] = toWorld(tipX, tipY + 4);
    const ax = lerp(wx, -100, sk), ay = lerp(wy, 300 - 90 * SK, sk);
    const aAcc = (ax - lastAX) / dt; lastAX = ax;
    const sackTgt = (vx * 0.03 + 5 * s * walkAmt * mir) * (1 - sk);
    sackV += (-(sackA - sackTgt) * 40 - sackV * 5 + aAcc * 0.5 * (1 - sk)) * dt;
    sackA = Math.max(-30, Math.min(30, sackA + sackV * dt)) * (1 - sk * 0.2);
    if (prevSack < 0.96 && v.sack >= 0.96) thumpT = 0;
    prevSack = v.sack;
    let thump = 0;
    if (thumpT >= 0) { thumpT += dt; const p = thumpT / 0.32; thump = p < 1 ? Math.sin(p * Math.PI) * 0.12 : (thumpT = -1, 0); }
    el.sack.setAttribute('transform', `translate(${f1(ax)} ${f1(ay)}) rotate(${f1(sackA)})`);
    el.sackIn.setAttribute('transform', `scale(${SK}) rotate(${f1(Math.sin(t * 13 + 1.2) * 3 * v.rummage)} 0 90) translate(0 90) scale(${(1 + thump * 0.6).toFixed(3)} ${(1 - thump).toFixed(3)}) translate(0 -90)`);

    // Đồ vật trước ngực
    el.prop.setAttribute('opacity', v.prop.toFixed(2));
    let wa = 0, ws = 1;
    if (wig) { const u = (t % 2.6) / 2.6; if (u > 0.62) { const k = (u - 0.62) / 0.38; wa = 8 * Math.sin(k * Math.PI * 3) * (1 - k); ws = 1 + 0.07 * Math.sin(k * Math.PI); } }
    el.prop.setAttribute('transform', `translate(0 ${f1((1 - v.prop) * -12)}) translate(0 200) rotate(${f1(wa)}) scale(${ws.toFixed(3)}) translate(0 -200)`);
    const g = v.gift;
    el.gift.setAttribute('opacity', Math.min(1, Math.max(0, g) * 2.5).toFixed(2));
    // Hộp quà lấp lánh: quầng sáng thở, vệt sáng lướt qua, sao nhấp nháy quanh hộp
    const shown = sm(0.6, 1, g);
    el.glow.setAttribute('opacity', (shown * (0.55 + 0.35 * Math.sin(t * 3.2))).toFixed(2));
    el.glow.setAttribute('transform', `translate(0 198) scale(${(0.92 + 0.1 * Math.sin(t * 3.2)).toFixed(3)}) translate(0 -198)`);
    const sp = (t % 2.4) / 0.7;
    el.shine.setAttribute('transform', `translate(${f1(sp < 1 ? -50 + sp * 150 : 140)} 0) skewX(-20)`);
    const SP = [[-50, 170, 0], [48, 156, 1.3], [54, 224, 2.6], [-46, 236, 3.7], [10, 140, 5]];
    el.spark.forEach((n, i) => {
      const [sx0, sy0, ph] = SP[i], w = Math.max(0, Math.sin(t * 3 + ph));
      n.setAttribute('transform', `translate(${sx0} ${sy0}) rotate(${f1(t * 40 + ph * 30)}) scale(${(shown * w * w * 1.6).toFixed(3)})`);
    });
    // Vị trí quà: bám theo găng trái khi rút ra khỏi túi, rồi trượt về giữa ngực khi hai tay ôm
    const gk = Math.min(1, Math.max(0, v.giftK));
    const gx = lerp(tipX, 0, gk), gy = lerp(tipY - 24, 200, gk) - v.giftUp * 18 - (giftBob ? 5 * (0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 1.6)) : 0);
    const go = v.giftOpen;
    el.lid.setAttribute('transform', `translate(${f1(-14 * go)} ${f1(-46 * go)}) rotate(${f1(-28 * go)} 0 180)`);
    el.lid.setAttribute('opacity', (1 - Math.max(0, go - 0.5) * 2).toFixed(2));
    el.gift.setAttribute('transform', `translate(${f1(gx)} ${f1(gy - 198)}) translate(0 198) scale(${(0.5 + 0.65 * Math.max(0, g) + 0.12 * v.giftUp).toFixed(3)}) translate(0 -198)`);
  }

  return api;
}
