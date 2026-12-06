/* ===== Nền thị trấn tuyết ban ngày — vẽ vector, tự sáng tác =====
   Hệ toạ độ 1600×900 (16:9). Mặt sân (chỗ nhân vật đứng) quanh y ≈ 790.
   Lớp xa → gần: trời · mây · đồi xa + đu quay · dãy nhà · cây thông/đèn · tiền cảnh.
   setCam(x): lia máy ngang, mỗi lớp trôi theo hệ số riêng (parallax). */

function createBackdrop(host) {
  const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();  // ngẫu nhiên cố định
  const pick = (a, i) => a[i % a.length];
  const BULB = ['#ff5a4e', '#ffd23f', '#3fbf8a', '#5ab8ff', '#ff8fd0'];
  const tw = (x, y, r, c, extra = '') =>
    `<circle class="tw" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c}" style="animation-delay:-${(rnd() * 2.4).toFixed(2)}s" ${extra}/>`;

  /* ---------- Mây ---------- */
  const cloud = (s) => `<g transform="scale(${s})"><ellipse cx="0" cy="0" rx="70" ry="30" fill="#fff"/><ellipse cx="-42" cy="8" rx="44" ry="24" fill="#fff"/>
    <ellipse cx="46" cy="10" rx="50" ry="22" fill="#fff"/><ellipse cx="-8" cy="-22" rx="40" ry="30" fill="#fff"/><ellipse cx="30" cy="-12" rx="32" ry="24" fill="#fff"/>
    <ellipse cx="0" cy="22" rx="96" ry="10" fill="#e6f4fc"/></g>`;
  const CLOUDS = [[180, 150, 1.1, 9], [640, 90, 0.8, 6], [1020, 180, 0.65, 7.5], [1500, 110, 1, 8]];

  /* ---------- Đu quay ---------- */
  const W = { x: 1255, y: 330, r: 205, n: 12 };
  const CAB = ['#ff7a59', '#ffd23f', '#2fa39b', '#7fc8f8', '#ff9ecb', '#ffb02e'];
  let wheelRim = '', cabins = '';
  for (let i = 0; i < W.n; i++) {
    const a = (i / W.n) * Math.PI * 2;
    wheelRim += `<line x1="0" y1="0" x2="${(W.r * Math.cos(a)).toFixed(1)}" y2="${(W.r * Math.sin(a)).toFixed(1)}" stroke="#fff" stroke-width="4"/>`;
    const b = a + Math.PI / W.n;
    wheelRim += `<line x1="${(W.r * Math.cos(a)).toFixed(1)}" y1="${(W.r * Math.sin(a)).toFixed(1)}" x2="${(150 * Math.cos(b)).toFixed(1)}" y2="${(150 * Math.sin(b)).toFixed(1)}" stroke="#fff" stroke-width="2.5" opacity=".8"/>`;
    const c = pick(CAB, i);
    cabins += `<g class="cab"><path d="M0 0 V14" stroke="#5d6b7a" stroke-width="3"/>
      <path d="M-24 18 Q-24 10 0 8 Q24 10 24 18Z" fill="${c}"/><path d="M-21 18 Q-21 13 0 12 Q21 13 21 18Z" fill="#fff" opacity=".5"/>
      <rect x="-22" y="17" width="44" height="34" rx="9" fill="${c}"/><rect x="-16" y="22" width="32" height="15" rx="5" fill="#fff6dc"/>
      <path d="M0 22 V37" stroke="${c}" stroke-width="3"/><rect x="-22" y="42" width="44" height="5" fill="#000" opacity=".1"/></g>`;
  }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    wheelRim += tw(W.r * Math.cos(a), W.r * Math.sin(a), 5, pick(['#fff3a6', '#ffd23f', '#ffb3a1'], i));
  }

  /* ---------- Dãy nhà ---------- */
  const BASE = 650;
  const HOUSES = [
    [-440, 170, 150, '#bfe8de', '#c8553d', 1], [-252, 176, 132, '#ffe08a', '#2f8f8a', 0],
    [-60, 180, 170, '#ffd0c2', '#8a5a44', 0], [130, 150, 130, '#cfe6f7', '#c8553d', 1],
    [330, 170, 150, '#ffe08a', '#c8553d', 1], [500, 150, 196, '#cfe6f7', '#2f8f8a', 0], [652, 186, 128, '#ffb39a', '#8a5a44', 1],
    [840, 160, 176, '#bfe8de', '#c8553d', 0], [1002, 200, 140, '#fff4e0', '#2f8f8a', 1], [1205, 150, 118, '#ffd0c2', '#8a5a44', 0],
    [1356, 176, 162, '#ffe08a', '#c8553d', 1], [1534, 170, 140, '#cfe6f7', '#2f8f8a', 0], [1704, 170, 160, '#ffb39a', '#c8553d', 1],
    [1894, 160, 138, '#fff4e0', '#8a5a44', 0], [2074, 176, 158, '#cfe6f7', '#c8553d', 1],
  ];
  let houses = '';
  HOUSES.forEach(([x, w, h, wall, roof, door], k) => {
    const yb = BASE - h, ax = x + w / 2, ay = yb - w * 0.42;
    let s = `<rect x="${x}" y="${yb}" width="${w}" height="${h}" fill="${wall}"/>`;
    s += `<rect x="${x + w - 18}" y="${yb}" width="18" height="${h}" fill="#000" opacity=".06"/>`;
    if (k % 2) s += `<rect x="${x + w * 0.68}" y="${ay + 10}" width="22" height="${w * 0.3}" fill="${roof}"/><rect x="${x + w * 0.68 - 4}" y="${ay + 2}" width="30" height="12" rx="6" fill="#fff"/>`;
    s += `<path d="M${x - 14} ${yb + 8} L${ax} ${ay} L${x + w + 14} ${yb + 8}Z" fill="${roof}"/>`;
    // tuyết phủ mái: phần trên mái, mép dưới gợn sóng
    const k2 = 0.62, ys = ay + (yb + 8 - ay) * k2, lx = ax - (ax - (x - 14)) * k2 - 4, rx = ax + (x + w + 14 - ax) * k2 + 4;
    let segs = '';
    const nW = 5, step = (rx - lx) / nW;
    for (let i = 0; i < nW; i++) segs += ` Q${(lx + step * (i + 0.5)).toFixed(1)} ${(ys + (i % 2 ? 6 : 13)).toFixed(1)} ${(lx + step * (i + 1)).toFixed(1)} ${ys.toFixed(1)}`;
    s += `<path d="M${ax} ${ay - 7} L${lx.toFixed(1)} ${ys.toFixed(1)}${segs} Z" fill="#fff"/>`;
    s += `<path d="M${lx.toFixed(1)} ${ys.toFixed(1)}${segs}" fill="none" stroke="#dcecf7" stroke-width="3"/>`;
    // cửa sổ
    const cols = Math.max(1, Math.floor((w - 20) / 58)), rows = Math.max(1, Math.floor((h - (door ? 70 : 20)) / 64));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const wx = x + (w - cols * 58) / 2 + c * 58 + 15, wy = yb + 22 + r * 64;
      s += `<rect x="${wx}" y="${wy}" width="28" height="32" rx="4" fill="#ffe9a8" stroke="#fff" stroke-width="4"/><path d="M${wx + 14} ${wy} V${wy + 32} M${wx} ${wy + 16} H${wx + 28}" stroke="#fff" stroke-width="3"/>`;
      s += `<rect x="${wx - 4}" y="${wy + 31}" width="36" height="6" rx="3" fill="#fff"/>`;
    }
    if (door) {
      const dx = x + w / 2 - 18;
      s += `<rect x="${dx}" y="${BASE - 56}" width="36" height="56" rx="16" fill="${pick(['#c8553d', '#2f8f8a', '#6b4434'], k)}"/><circle cx="${dx + 18}" cy="${BASE - 36}" r="9" fill="none" stroke="#2f9e44" stroke-width="5"/><circle cx="${dx + 18}" cy="${BASE - 28}" r="2.6" fill="#e8443f"/>`;
    }
    // đèn dây dọc mép mái
    for (let i = 0; i <= 8; i++) {
      const p = i / 8, bx = x - 10 + (w + 20) * p, by = yb + 12 + Math.sin(p * Math.PI) * 9;
      s += tw(bx, by, 4.2, pick(BULB, i + k));
    }
    houses += s;
  });

  /* ---------- Cây thông ---------- */
  const T = { x: 200, top: 250, base: 760 };
  const f1 = (n) => n.toFixed(1);
  /* 4 tầng "váy" xếp lớp: vẽ từ tầng DƯỚI lên tầng TRÊN để mép váy tầng trên phủ lên vai tầng dưới (không lộ đỉnh nhọn).
     Mỗi tầng: cổ hẹp, sườn hơi cong, đáy gợn sóng, viền đậm; nửa phải tối hơn; dải tuyết gợn sóng lộ ra ngay dưới váy tầng trên. */
  const tiers = [                                  // [y cổ, y đáy, rộng cổ, rộng đáy]
    [T.top - 40, 400, 0, 220], [345, 520, 96, 310], [455, 625, 140, 390], [560, 728, 180, 460],
  ];
  const TFILL = ['#3fb873', '#37aa6a', '#30995f', '#2a8b56'];
  let tree = `<rect x="${T.x - 18}" y="${T.base - 60}" width="36" height="66" rx="4" fill="#8a5a3c"/><rect x="${T.x + 4}" y="${T.base - 60}" width="14" height="66" fill="#000" opacity=".12"/>`;
  let tips = '', deco = '';
  for (let i = tiers.length - 1; i >= 0; i--) {
    const [yt, yb, wt, wb] = tiers[i], n = 5 + i, ht = wt / 2, hb = wb / 2, ym = f1((yt + yb) / 2 + 10);
    let d = `M${f1(T.x - hb)} ${yb} Q${f1(T.x - hb * 0.44 - ht * 0.5)} ${ym} ${f1(T.x - ht)} ${yt}`;
    if (wt) d += ` Q${T.x} ${yt - 10} ${f1(T.x + ht)} ${yt}`;
    d += ` Q${f1(T.x + hb * 0.44 + ht * 0.5)} ${ym} ${f1(T.x + hb)} ${yb}`;
    for (let j = n; j > 0; j--) { const xa = T.x - hb + (wb * j) / n, xb = T.x - hb + (wb * (j - 1)) / n; d += ` Q${f1((xa + xb) / 2)} ${yb + 18} ${f1(xb)} ${yb}`; }
    d += 'Z';
    tree += `<clipPath id="bg-tier${i}"><path d="${d}"/></clipPath><path d="${d}" fill="${TFILL[i]}" stroke="#1f6e45" stroke-width="3" stroke-linejoin="round"/>`;
    tree += `<g clip-path="url(#bg-tier${i})"><path d="M${T.x + 6} ${yt - 20} Q${T.x + 20} ${(yt + yb) / 2} ${f1(T.x + wb * 0.18)} ${yb + 40} H${T.x + wb} V${yt - 20}Z" fill="#14593a" opacity=".22"/>`;
    tree += `<path d="M${f1(T.x - wb * 0.36)} ${yb - 10} Q${f1(T.x - wt * 0.3 - 10)} ${f1((yt + yb) / 2)} ${T.x - 8} ${yt + 14}" stroke="#7fdca4" stroke-width="7" fill="none" stroke-linecap="round" opacity=".45"/>`;
    const yS = i ? tiers[i - 1][1] + 14 : yt + 46, m = 8;
    let sn = `M${T.x - wb} ${yt - 40} H${T.x + wb} V${yS}`;
    for (let j = m; j > 0; j--) { const xa = T.x - hb + (wb * j) / m, xb = T.x - hb + (wb * (j - 1)) / m; sn += ` Q${f1((xa + xb) / 2)} ${yS + (j % 2 ? 20 : 12)} ${f1(xb)} ${yS}`; }
    tree += `<path d="${sn} H${T.x - wb}Z" fill="#fff"/><path d="M${T.x - hb} ${yS + 12} Q${T.x} ${yS + 24} ${T.x + hb} ${yS + 12}" stroke="#d6ebf7" stroke-width="3" fill="none" opacity=".7"/></g>`;
    // tuyết đọng ở hai mũi váy
    tips += `<path d="M${f1(T.x - hb - 6)} ${yb + 2} q12 -18 30 -10 q-6 14 -30 10z M${f1(T.x + hb + 6)} ${yb + 2} q-12 -18 -30 -10 q6 14 30 10z" fill="#fff"/>`;
    // quả châu (tránh mép) + dây đèn võng theo tầng
    const cnt = 3 + i;
    for (let j = 0; j < cnt; j++) {
      const p = (j + 0.5) / cnt, oy = yb - 26 - rnd() * 34, k = (oy - yt) / (yb - yt), wAt = (wt + (wb - wt) * k) / 2;
      const ox = T.x - wAt * 0.75 + wAt * 1.5 * p, c = pick(['#e8443f', '#ffd23f', '#5ab8ff', '#ff8fd0'], i * 3 + j);
      deco += `<circle cx="${f1(ox)}" cy="${f1(oy)}" r="11" fill="${c}" stroke="rgba(0,0,0,.15)" stroke-width="2"/><circle cx="${f1(ox - 3.5)}" cy="${f1(oy - 3.5)}" r="3.5" fill="#fff" opacity=".75"/>`;
    }
    const yA = yt + (yb - yt) * 0.45, wA = (wt + (wb - wt) * 0.45) / 2;
    for (let j = 0; j <= 8; j++) { const p = j / 8; deco += tw(T.x - wA * 0.92 + wA * 1.84 * p, yA + Math.sin(p * Math.PI) * 22, 5, pick(BULB, j + i)); }
  }
  tree += tips + deco;
  tree += `<g id="bg-star" transform="translate(${T.x} ${T.top - 72})"><circle r="46" fill="#fff3a6" opacity=".45" class="tw"/>
    <path d="M0 -34 L9 -11 34 -10 14 6 21 31 0 17 -21 31 -14 6 -34 -10 -9 -11Z" fill="#ffd23f" stroke="#e8a800" stroke-width="3" stroke-linejoin="round"/><circle cx="-6" cy="-6" r="4" fill="#fff" opacity=".8"/></g>`;
  // quà dưới gốc: hộp vuông có nơ, hộp tròn, hộp cao; xếp hai bên gốc, vài hộp chồng lên nhau
  const gift = (x, y, w, h, c, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}"/><rect x="${x + w - 9}" y="${y}" width="9" height="${h}" rx="3" fill="#000" opacity=".1"/><rect x="${x + w / 2 - 5}" y="${y}" width="10" height="${h}" fill="${r}"/><rect x="${x - 3}" y="${y - 2}" width="${w + 6}" height="12" rx="3" fill="${c}"/><rect x="${x + w / 2 - 5}" y="${y - 2}" width="10" height="12" fill="${r}"/><path d="M${x + w / 2} ${y - 1} q-14 -14 -16 -2 q2 6 16 2 q14 4 16 -2 q-2 -12 -16 2z" fill="${r}"/>`;
  const giftRound = (cx, yb, r, c, b) => `<ellipse cx="${cx}" cy="${yb - 4}" rx="${r}" ry="${r * 0.3}" fill="${c}" opacity=".8"/><rect x="${cx - r}" y="${yb - r * 1.1}" width="${r * 2}" height="${r * 1.1 - 4}" fill="${c}"/><ellipse cx="${cx}" cy="${yb - r * 1.1}" rx="${r}" ry="${r * 0.3}" fill="${c}"/><ellipse cx="${cx}" cy="${yb - r * 1.1 - 3}" rx="${r + 2}" ry="${r * 0.32}" fill="${b}"/><path d="M${cx - r} ${yb - r * 0.55} q${r} ${r * 0.3} ${r * 2} 0" stroke="${b}" stroke-width="6" fill="none"/><circle cx="${cx}" cy="${yb - r * 1.1 - 10}" r="7" fill="${b}"/>`;
  tree += gift(T.x - 176, T.base - 30, 46, 36, '#2fa39b', '#ffd23f')
    + giftRound(T.x + 152, T.base + 2, 26, '#ff8fd0', '#fff4e0')
    + gift(T.x - 128, T.base - 66, 54, 78, '#5ab8ff', '#fff4e0')
    + gift(T.x - 110, T.base - 40, 60, 46, '#e8443f', '#ffd23f')
    + gift(T.x + 52, T.base - 32, 52, 40, '#2fa39b', '#fff4e0')
    + gift(T.x + 60, T.base - 62, 36, 28, '#ffd23f', '#e8443f')
    + gift(T.x + 104, T.base - 22, 40, 30, '#e8443f', '#fff4e0')
    + gift(T.x - 30, T.base - 20, 44, 30, '#ffd23f', '#e8443f')
    + gift(T.x - 62, T.base - 8, 30, 22, '#ff8fd0', '#5ab8ff');

  /* cây thông nhỏ phủ tuyết ở hai mép (chỉ thấy trên màn rộng hơn 16:9) */
  const pine = (x, yb, s) => `<g transform="translate(${x} ${yb}) scale(${s})"><ellipse cx="0" cy="4" rx="70" ry="12" fill="#9fc3da" opacity=".35"/><rect x="-10" y="-40" width="20" height="44" fill="#8a5a3c"/>
    <path d="M0 -250 L60 -150 H35 L80 -70 H48 L95 -30 H-95 L-48 -70 H-80 L-35 -150 H-60Z" fill="#2e9a63" stroke="#1f6e45" stroke-width="3" stroke-linejoin="round"/>
    <path d="M0 -250 L60 -150 H35 L80 -70 H48 L95 -30 H0Z" fill="#14593a" opacity=".2"/>
    <path d="M0 -250 L26 -207 Q12 -198 0 -204 Q-12 -198 -26 -207Z M-35 -150 L-24 -168 Q0 -158 24 -168 L35 -150 Q16 -142 0 -148 Q-18 -142 -35 -150Z M-48 -70 L-37 -88 Q0 -78 37 -88 L48 -70 Q22 -62 0 -68 Q-24 -62 -48 -70Z" fill="#fff"/></g>`;

  /* ---------- Đèn đường ---------- */
  const lamp = (x, yb, h) => `<g transform="translate(${x} ${yb})">
    <ellipse cx="0" cy="2" rx="26" ry="7" fill="#9fc3da" opacity=".35"/>
    <rect x="-12" y="-14" width="24" height="16" rx="4" fill="#2e5d6b"/><rect x="-5" y="${-h}" width="10" height="${h}" fill="#2e5d6b"/>
    <path d="M-5 ${-h * 0.62} q-14 -6 -10 -18 M5 ${-h * 0.62} q14 -6 10 -18" stroke="#2e5d6b" stroke-width="4" fill="none"/>
    <circle cx="0" cy="${-h * 0.45}" r="17" fill="none" stroke="#2f9e44" stroke-width="7"/><path d="M-8 ${-h * 0.45 + 12} l8 -6 8 6 -8 10z" fill="#e8443f"/>
    <circle cx="0" cy="${-h - 26}" r="34" fill="#fff3b0" opacity=".35" class="tw"/>
    <path d="M-20 ${-h} h40 l-6 -36 h-28z" fill="#ffefa8" stroke="#2e5d6b" stroke-width="4" stroke-linejoin="round"/>
    <path d="M-24 ${-h - 34} h48 l-10 -14 h-28z" fill="#2e5d6b"/><path d="M-26 ${-h - 36} q26 -14 52 0" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/></g>`;

  /* ---------- Tiền cảnh ---------- */
  const snowman = `<g transform="translate(1418 812)">
    <ellipse cx="0" cy="6" rx="60" ry="10" fill="#9fc3da" opacity=".35"/>
    <circle cx="0" cy="-30" r="44" fill="#fff"/><circle cx="0" cy="-98" r="32" fill="#fff"/><path d="M-30 -20 a40 40 0 0 0 66 18" fill="none" stroke="#dcecf7" stroke-width="6"/>
    <path d="M-30 -74 q30 14 60 0 l2 12 q-32 14 -64 0z" fill="#ff7a59"/><rect x="12" y="-70" width="14" height="34" rx="5" fill="#ff7a59" transform="rotate(10 12 -70)"/>
    <circle cx="-11" cy="-104" r="4" fill="#2a1c15"/><circle cx="11" cy="-104" r="4" fill="#2a1c15"/><path d="M0 -96 l24 4 -24 5z" fill="#ffb02e"/>
    <circle cx="0" cy="-38" r="4" fill="#2a1c15"/><circle cx="0" cy="-20" r="4" fill="#2a1c15"/>
    <path d="M-40 -48 l-36 -22 M-62 -61 l-6 -14 M40 -48 l38 -18 M64 -59 l8 -12" stroke="#7a5233" stroke-width="5" stroke-linecap="round"/>
    <path d="M-28 -124 q28 -12 56 0 l-4 10 q-24 -8 -48 0z" fill="#2fa39b"/><path d="M-20 -122 q20 -40 40 0z" fill="#2fa39b"/><circle cx="0" cy="-146" r="8" fill="#fff"/></g>`;
  const bush = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="60" ry="34" fill="#2e9a63"/><ellipse cx="-30" cy="6" rx="36" ry="24" fill="#36ad70"/>
    <ellipse cx="34" cy="8" rx="34" ry="22" fill="#2e9a63"/><path d="M-62 -6 q30 -40 62 -32 q36 -6 62 30 q-20 -12 -40 -8 q-20 -10 -30 0 q-20 -10 -54 10z" fill="#fff"/>
    <circle cx="-20" cy="8" r="5" fill="#e8443f"/><circle cx="18" cy="14" r="5" fill="#e8443f"/></g>`;

  host.innerHTML = `
<svg class="bg-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" overflow="hidden">
  <defs>
    <linearGradient id="bg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ccaf4"/><stop offset=".55" stop-color="#bfe6fa"/><stop offset=".72" stop-color="#e8f6fd"/></linearGradient>
    <radialGradient id="bg-sun"><stop offset="0" stop-color="#fffbe8"/><stop offset=".35" stop-color="#fff3c4" stop-opacity=".8"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
    <linearGradient id="bg-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3f0f8"/><stop offset=".35" stop-color="#f4faff"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
  </defs>
  <rect x="-900" y="-200" width="3400" height="1300" fill="url(#bg-sky)"/>
  <circle cx="300" cy="120" r="170" fill="url(#bg-sun)"/>
  <g id="bg-clouds">${CLOUDS.map(([x, y, s]) => `<g class="cloud" data-x="${x}" data-y="${y}">${cloud(s)}</g>`).join('')}</g>
  <g id="bg-far">
    <path d="M-900 540 Q-650 470 -400 530 Q-200 470 0 520 Q180 450 380 510 Q560 440 760 500 Q960 430 1160 495 Q1380 440 1560 505 Q1760 450 2000 520 Q2220 460 2500 530 V1000 H-900Z" fill="#dcedf8"/>
    <path d="M-900 590 Q-640 545 -400 600 Q-120 540 200 575 Q520 520 860 570 Q1200 525 1520 575 Q1780 540 2000 580 Q2240 545 2500 590 V1000 H-900Z" fill="#cfe5f4"/>
    ${Array.from({ length: 38 }, (_, i) => { const x = -800 + i * 88 + rnd() * 40, y = 585 - rnd() * 30, s = 0.7 + rnd() * 0.5; return `<path d="M${x} ${y - 70 * s} l${22 * s} ${70 * s} h${-44 * s}z" fill="#b5d3e6"/><path d="M${x} ${y - 70 * s} l${9 * s} ${28 * s} q${-9 * s} ${6 * s} ${-18 * s} 0z" fill="#fff"/>`; }).join('')}
    <g id="bg-wheel">
      <path d="M${W.x} ${W.y} L${W.x - 120} 660 M${W.x} ${W.y} L${W.x + 120} 660" stroke="#e9f3f9" stroke-width="16" stroke-linecap="round"/>
      <path d="M${W.x} ${W.y} L${W.x - 120} 660 M${W.x} ${W.y} L${W.x + 120} 660" stroke="#9cb4c6" stroke-width="5"/>
      <g id="bg-rim" transform="translate(${W.x} ${W.y})">
        <circle r="${W.r}" fill="none" stroke="#fff" stroke-width="9"/><circle r="${W.r - 14}" fill="none" stroke="#ff7a59" stroke-width="4"/>
        <circle r="150" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>${wheelRim}
      </g>
      <g id="bg-cabs">${cabins}</g>
      <circle cx="${W.x}" cy="${W.y}" r="24" fill="#ffd23f" stroke="#fff" stroke-width="5"/><circle cx="${W.x}" cy="${W.y}" r="9" fill="#ff7a59"/>
    </g>
  </g>
  <g id="bg-mid">
    <path d="M-900 652 Q800 628 2500 652 V1000 H-900Z" fill="url(#bg-ground)"/>
    ${houses}
    <path d="M-900 646 Q800 640 2500 646 L2500 662 Q800 656 -900 662Z" fill="#fff"/>
    ${lamp(1060, 690, 190)}
  </g>
  <g id="bg-near">
    <ellipse cx="${T.x}" cy="${T.base + 8}" rx="215" ry="24" fill="#9fc3da" opacity=".35"/>
    ${pine(-170, 770, 1)}${pine(-330, 740, 0.75)}
    ${tree}
    ${lamp(1560, 740, 230)}
    ${pine(1800, 770, 0.95)}${pine(1960, 745, 0.7)}
  </g>
  <g id="bg-fore">
    <path d="M-700 1000 V830 Q-460 790 -200 800 Q-60 770 80 812 Q180 840 260 900 V1000Z" fill="#fff"/><path d="M-200 820 Q-60 790 80 826" stroke="#dcecf7" stroke-width="6" fill="none"/>
    ${bush(40, 820, 0.9)}
    <path d="M1250 900 Q1360 850 1500 845 Q1640 840 1800 870 Q2000 830 2300 850 V1000 H1250Z" fill="#fff"/>
    ${snowman}
    ${bush(1570, 852, 0.8)}
    ${bush(-300, 850, 0.85)}${bush(1880, 860, 0.85)}
  </g>
</svg>`;

  const svg = host.querySelector('svg');
  const L = { clouds: svg.querySelector('#bg-clouds'), far: svg.querySelector('#bg-far'), mid: svg.querySelector('#bg-mid'), near: svg.querySelector('#bg-near'), fore: svg.querySelector('#bg-fore') };
  const rim = svg.querySelector('#bg-rim'), cabEls = [...svg.querySelectorAll('.cab')], cloudEls = [...svg.querySelectorAll('.cloud')];
  const K = { clouds: 0.08, far: 0.18, mid: 0.45, near: 0.75, fore: 1 };   // hệ số parallax
  let cam = 0, t = 0, last = 0, raf = 0;
  const PERIOD = 80;                                                        // đu quay: 80 giây một vòng

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05); last = now; t += dt;
    for (const k in L) L[k].setAttribute('transform', `translate(${(-cam * K[k]).toFixed(2)} 0)`);
    const th = (t / PERIOD) * 360;
    rim.setAttribute('transform', `translate(${W.x} ${W.y}) rotate(${th.toFixed(3)})`);
    cabEls.forEach((c, i) => {                                              // cabin luôn treo thẳng, đung đưa rất nhẹ
      const a = ((i / W.n) * 360 + th) * Math.PI / 180;
      c.setAttribute('transform', `translate(${(W.x + W.r * Math.cos(a)).toFixed(2)} ${(W.y + W.r * Math.sin(a)).toFixed(2)}) rotate(${(Math.sin(t * 0.9 + i) * 2.5).toFixed(2)})`);
    });
    cloudEls.forEach((c, i) => {                                            // mây trôi chậm, vòng lại khi ra khỏi khung
      const [, , , sp] = CLOUDS[i];
      const x = ((+c.dataset.x + t * sp + 300) % 2200) - 300;
      c.setAttribute('transform', `translate(${x.toFixed(1)} ${c.dataset.y})`);
    });
  }

  return {
    svg,
    setCam(x) { cam = x; },
    start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } return this; },
    stop() { cancelAnimationFrame(raf); raf = 0; },
  };
}
