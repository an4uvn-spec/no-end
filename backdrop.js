/* ===== Nền thị trấn tuyết ban ngày — vẽ vector, tự sáng tác =====
   Hệ toạ độ 1600×900 (16:9). Mặt sân (chỗ nhân vật đứng) quanh y ≈ 790.
   Lớp xa → gần: trời · mây · đồi xa + đu quay · dãy nhà · cây thông/đèn · tiền cảnh.
   Nhà nhiều kiểu (mái nhọn, mái bậc thang, tiệm mái hiên, tháp đồng hồ, nhà bánh gừng); thông nhỏ xếp lớp như cây lớn.
   Bất ngờ ở hai mép (chỉ thấy khi màn rộng hơn 16:9): trái — hồ băng có cánh cụt con trượt; phải — tuần lộc bước ra từ sau cây thông, hòm thư đỏ.
   setCam(x): lia máy ngang, mỗi lớp trôi theo hệ số riêng (parallax). fly()/stopSleigh(): xe tuần lộc bay từng lượt theo lệnh của main.js.
   opt.theme: 'day' (mặc định, giữ nguyên) · 'sunset' · 'night' — xem applyTheme() cuối file. */

function createBackdrop(host, opt = {}) {
  let uid = 0; const nid = (p) => `${p}${++uid}`;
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
  // [x, rộng, cao, tường, mái, cửa, kiểu]  kiểu: gable mái nhọn · step mái bậc thang · tower tháp đồng hồ · shop tiệm mái bằng có mái hiên · ginger nhà bánh gừng
  const HOUSES = [
    [-480, 170, 150, '#bfe8de', '#c8553d', 1, 'gable'], [-300, 186, 140, '#c98a55', '#7a4428', 1, 'ginger'],
    [-50, 112, 214, '#fff4e0', '#2f8f8a', 1, 'tower'], [130, 150, 136, '#cfe6f7', '#c8553d', 1, 'step'],
    [330, 170, 150, '#ffe08a', '#c8553d', 1, 'gable'], [500, 150, 176, '#cfe6f7', '#c8553d', 1, 'shop'], [652, 186, 128, '#ffb39a', '#8a5a44', 1, 'gable'],
    [840, 160, 176, '#bfe8de', '#c8553d', 0, 'gable'], [1002, 200, 140, '#fff4e0', '#2f8f8a', 1, 'step'], [1205, 150, 118, '#ffd0c2', '#8a5a44', 0, 'gable'],
    [1356, 176, 162, '#ffe08a', '#c8553d', 1, 'gable'], [1534, 170, 140, '#cfe6f7', '#2f8f8a', 0, 'gable'], [1712, 112, 220, '#ffe08a', '#c8553d', 1, 'tower'],
    [1846, 170, 150, '#ffd0c2', '#2f8f8a', 1, 'shop'], [2036, 190, 140, '#c98a55', '#7a4428', 1, 'ginger'],
  ];
  const f = (n) => n.toFixed(1);
  const smoke = (x, y) => [0, 1, 2].map((i) => `<circle class="smk" cx="${x}" cy="${y}" r="${9 + i * 2}" fill="#fff" style="animation-delay:-${(i * 1.4).toFixed(1)}s"/>`).join('');
  // tuyết phủ mái nhọn: phần trên mái, mép dưới gợn sóng
  const roofSnow = (ax, ay, lx0, rx0, yb, k2 = 0.62) => {
    const ys = ay + (yb - ay) * k2, lx = ax - (ax - lx0) * k2 - 4, rx = ax + (rx0 - ax) * k2 + 4, nW = 5, step = (rx - lx) / nW;
    let segs = '';
    for (let i = 0; i < nW; i++) segs += ` Q${f(lx + step * (i + 0.5))} ${f(ys + (i % 2 ? 6 : 13))} ${f(lx + step * (i + 1))} ${f(ys)}`;
    return `<path d="M${ax} ${ay - 7} L${f(lx)} ${f(ys)}${segs} Z" fill="#fff"/><path d="M${f(lx)} ${f(ys)}${segs}" fill="none" stroke="#dcecf7" stroke-width="3"/>`;
  };
  const windows = (x, yb, w, h, door, frame = '#fff') => {
    let s = '';
    const cols = Math.max(1, Math.floor((w - 20) / 58)), rows = Math.max(1, Math.floor((h - (door ? 70 : 20)) / 64));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const wx = x + (w - cols * 58) / 2 + c * 58 + 15, wy = yb + 22 + r * 64;
      s += `<rect x="${wx}" y="${wy}" width="28" height="32" rx="4" fill="#ffe9a8" stroke="${frame}" stroke-width="4"/><path d="M${wx + 14} ${wy} V${wy + 32} M${wx} ${wy + 16} H${wx + 28}" stroke="${frame}" stroke-width="3"/>`;
      s += `<rect x="${wx - 4}" y="${wy + 31}" width="36" height="6" rx="3" fill="#fff"/>`;
    }
    return s;
  };
  let houses = '';
  HOUSES.forEach(([x, w, h, wall, roof, door, type], k) => {
    const yb = BASE - h, ax = x + w / 2;
    let s = `<rect x="${x}" y="${yb}" width="${w}" height="${h}" fill="${wall}"/>`;
    s += `<rect x="${x + w - 18}" y="${yb}" width="18" height="${h}" fill="#000" opacity=".06"/>`;
    let win = windows(x, yb, w, h, door);
    if (type === 'gable' || type === 'ginger') {
      const ay = yb - w * 0.42;
      if (k % 2 || type === 'ginger') { const cx = x + w * 0.68; s = `<rect x="${cx}" y="${ay + 10}" width="22" height="${w * 0.3}" fill="${type === 'ginger' ? '#8a4f2c' : roof}"/><rect x="${cx - 4}" y="${ay + 2}" width="30" height="12" rx="6" fill="#fff"/>${smoke(cx + 11, ay - 4)}` + s; }
      s += `<path d="M${x - 14} ${yb + 8} L${ax} ${ay} L${x + w + 14} ${yb + 8}Z" fill="${roof}"/>`;
      if (type === 'ginger') {
        // nhà bánh gừng: mái sô-cô-la, viền kem đường gợn, kẹo màu trên mái, khung cửa sổ kem, gậy kẹo hai bên cửa
        s += [0.3, 0.5, 0.7].map((p, i) => `<circle cx="${f(ax + (i - 1) * w * 0.18)}" cy="${f(ay + (yb - ay) * (0.55 + (i % 2) * 0.18))}" r="7" fill="${pick(['#ff5a8a', '#5ab8ff', '#ffd23f'], i)}" stroke="#fff" stroke-width="2"/>`).join('');
        let ic = `M${x - 14} ${yb + 8}`;
        for (let i = 0; i < 6; i++) ic += ` q${f(w * 0.04)} 14 ${f(w * 0.08)} 0`;
        s += `<path d="M${x - 14} ${yb + 8} L${ax} ${ay} L${x + w + 14} ${yb + 8}" stroke="#fffaf0" stroke-width="9" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
        s += `<path d="M${x - 10} ${yb + 12}` + Array.from({ length: 9 }, () => ` q${f((w + 20) / 18)} 16 ${f((w + 20) / 9)} 0`).join('') + `" stroke="#fffaf0" stroke-width="6" fill="none" stroke-linecap="round"/>`;
        s += roofSnow(ax, ay, x - 14, x + w + 14, yb + 8, 0.34);
        win = windows(x, yb + 8, w, h - 8, door, '#fffaf0');
      } else s += roofSnow(ax, ay, x - 14, x + w + 14, yb + 8);
    } else if (type === 'step') {
      // mái bậc thang kiểu châu Âu: mặt tiền xây bậc, tuyết đọng trên từng bậc, cửa sổ tròn ở đỉnh
      const n = 3, sw = w / (2 * n + 1), sh = 30;
      let d = `M${x} ${yb}`;
      for (let i = 0; i < n; i++) d += ` V${yb - sh * (i + 1)} H${x + sw * (i + 1)}`;
      d += ` V${yb - sh * (n + 1)} H${x + w - sw * n}`;
      for (let i = n - 1; i >= 0; i--) d += ` V${yb - sh * (i + 1)} H${x + w - sw * i}`;
      s += `<path d="${d} V${yb}Z" fill="${wall}"/><rect x="${x - 6}" y="${yb - 4}" width="${w + 12}" height="10" rx="4" fill="${roof}"/>`;
      for (let i = 0; i < n; i++) s += `<rect x="${x + sw * i - 4}" y="${yb - sh * (i + 1) - 7}" width="${sw + 8}" height="12" rx="6" fill="#fff"/><rect x="${x + w - sw * (i + 1) - 4}" y="${yb - sh * (i + 1) - 7}" width="${sw + 8}" height="12" rx="6" fill="#fff"/>`;
      s += `<rect x="${x + sw * n - 4}" y="${yb - sh * (n + 1) - 8}" width="${sw + 8}" height="14" rx="7" fill="#fff"/>`;
      s += `<circle cx="${ax}" cy="${yb - sh * 1.9}" r="15" fill="#ffe9a8" stroke="${roof}" stroke-width="5"/><path d="M${ax - 15} ${yb - sh * 1.9} H${ax + 15} M${ax} ${yb - sh * 1.9 - 15} V${yb - sh * 1.9 + 15}" stroke="${roof}" stroke-width="3"/>`;
    } else if (type === 'tower') {
      // tháp đồng hồ: mái chóp cao, mặt đồng hồ, cờ đuôi nheo trên đỉnh
      const ay = yb - w * 1.25;
      s += `<path d="M${ax} ${ay} V${ay - 34}" stroke="#5d6b7a" stroke-width="3"/><path d="M${ax} ${ay - 34} l26 7 -26 7z" fill="#e8443f"/>`;
      s += `<path d="M${x - 12} ${yb + 6} L${ax} ${ay} L${x + w + 12} ${yb + 6}Z" fill="${roof}"/><path d="M${ax} ${ay} L${x + w + 12} ${yb + 6} H${ax}Z" fill="#000" opacity=".1"/>`;
      s += roofSnow(ax, ay, x - 12, x + w + 12, yb + 6, 0.4);
      s += `<rect x="${x - 8}" y="${yb}" width="${w + 16}" height="12" rx="5" fill="#fff"/>`;
      s += `<circle cx="${ax}" cy="${yb + 48}" r="30" fill="#fffdf6" stroke="${roof}" stroke-width="6"/>${[0, 1, 2, 3].map((i) => `<circle cx="${f(ax + 21 * Math.cos(i * Math.PI / 2))}" cy="${f(yb + 48 + 21 * Math.sin(i * Math.PI / 2))}" r="2.6" fill="#5a4636"/>`).join('')}`;
      s += `<g class="clock" data-cx="${ax}" data-cy="${yb + 48}"><path class="hm" d="M${ax} ${yb + 48} V${yb + 32}" stroke="#5a4636" stroke-width="4" stroke-linecap="round"/><path class="hh" d="M${ax} ${yb + 48} H${ax + 12}" stroke="#5a4636" stroke-width="5" stroke-linecap="round"/></g><circle cx="${ax}" cy="${yb + 48}" r="3.5" fill="#e8443f"/>`;
      win = windows(x, yb + 90, w, h - 90, door);
    } else if (type === 'shop') {
      // tiệm mái bằng: gờ mái phủ tuyết, bảng hiệu hình hộp quà, mái hiên sọc đỏ trắng trên cửa sổ lớn
      s += `<rect x="${x - 10}" y="${yb - 16}" width="${w + 20}" height="22" rx="4" fill="${roof}"/>`;
      s += `<path d="M${x - 14} ${yb - 12} Q${x - 14} ${yb - 30} ${x + 10} ${yb - 28} H${x + w - 10} Q${x + w + 14} ${yb - 30} ${x + w + 14} ${yb - 12}` + Array.from({ length: 6 }, (_, i) => ` q${f(-(w + 28) / 12)} ${i % 2 ? 8 : 14} ${f(-(w + 28) / 6)} 0`).join('') + 'Z" fill="#fff"/>';
      s += `<g transform="translate(${ax} ${yb - 56})"><rect x="-30" y="-20" width="60" height="40" rx="6" fill="#fff8ea" stroke="${roof}" stroke-width="4"/><rect x="-12" y="-8" width="24" height="20" rx="2" fill="#e8443f"/><rect x="-3" y="-8" width="6" height="20" fill="#ffd23f"/><path d="M0 -8 q-10 -10 -12 -1 q2 4 12 1 q10 3 12 -1 q-2 -9 -12 1z" fill="#ffd23f"/></g><path d="M${ax - 22} ${yb - 36} V${yb - 16} M${ax + 22} ${yb - 36} V${yb - 16}" stroke="${roof}" stroke-width="4"/>`;
      const awY = BASE - 104, n = 6;
      s += `<rect x="${x + 14}" y="${awY + 20}" width="${w - 28}" height="${46}" rx="4" fill="#ffe9a8" stroke="#fff" stroke-width="4"/>`;
      s += `<path d="M${x + 14} ${awY + 44} H${x + w - 14}" stroke="#fff" stroke-width="3"/>`;
      s += Array.from({ length: n }, (_, i) => { const sx = x + 4 + ((w - 8) / n) * i, sw2 = (w - 8) / n; return `<path d="M${f(sx)} ${awY} H${f(sx + sw2)} V${awY + 16} q${f(-sw2 / 2)} 12 ${f(-sw2)} 0Z" fill="${i % 2 ? '#fff' : '#e8443f'}"/>`; }).join('');
      s += `<rect x="${x}" y="${awY - 6}" width="${w}" height="8" rx="3" fill="#c7322d"/>`;
      win = windows(x, yb, w, h - 112, 0);
    }
    s += win;
    if (door) {
      const dx = type === 'shop' ? x + w - 52 : x + w / 2 - 18;
      if (type === 'shop') s = s.replace(`<rect x="${x + 14}" y="${BASE - 84}"`, `<rect x="${x + 14}" y="${BASE - 84}"`);
      s += `<rect x="${dx}" y="${BASE - 56}" width="36" height="56" rx="16" fill="${type === 'ginger' ? '#e8443f' : pick(['#c8553d', '#2f8f8a', '#6b4434'], k)}"/><circle cx="${dx + 18}" cy="${BASE - 36}" r="9" fill="none" stroke="#2f9e44" stroke-width="5"/><circle cx="${dx + 18}" cy="${BASE - 28}" r="2.6" fill="#e8443f"/>`;
      if (type === 'ginger') for (const cx of [dx - 12, dx + 44]) s += `<rect x="${cx}" y="${BASE - 52}" width="8" height="52" rx="4" fill="#fff"/><path d="M${cx} ${BASE - 46} l8 -6 M${cx} ${BASE - 34} l8 -6 M${cx} ${BASE - 22} l8 -6 M${cx} ${BASE - 10} l8 -6" stroke="#e8443f" stroke-width="3.4"/><path d="M${cx + 4} ${BASE - 52} q0 -10 9 -10" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>`;
    }
    // đèn dây dọc mép mái
    if (type !== 'shop') for (let i = 0; i <= 8; i++) {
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

  /* cây thông nhỏ ở hai mép: cùng kiểu xếp lớp "váy" như cây lớn (tầng trên phủ vai tầng dưới, tuyết đọng thành dải gợn dưới mỗi tầng).
     v = 0: 4 tầng xanh lá · v = 1: 3 tầng, xanh ngả lam, mập hơn */
  const pine = (x, yb, s, v = 0) => {
    const TI = v ? [[-250, -168, 0, 120], [-196, -104, 54, 176], [-136, -30, 80, 232]]
                 : [[-268, -192, 0, 96], [-222, -142, 40, 140], [-170, -90, 60, 186], [-118, -30, 80, 228]];
    const FL = v ? ['#46b08e', '#3aa080', '#319172'] : ['#3fb873', '#37aa6a', '#30995f', '#2a8b56'];
    const ED = v ? '#20684f' : '#1f6e45';
    let g = '', tips = '';
    for (let i = TI.length - 1; i >= 0; i--) {
      const [yt, yb2, wt, wb] = TI[i], ht = wt / 2, hb = wb / 2, n = v ? 4 : 4 + (i % 2) * 2, my = (yt + yb2) / 2 + 6, id = nid('pn');
      let d = `M${-hb} ${yb2} Q${f(-hb * 0.44 - ht * 0.5)} ${my} ${-ht} ${yt}` + (wt ? ` Q0 ${yt - 6} ${ht} ${yt}` : '') + ` Q${f(hb * 0.44 + ht * 0.5)} ${my} ${hb} ${yb2}`;
      for (let j = n; j > 0; j--) { const xa = -hb + (wb * j) / n, xb = -hb + (wb * (j - 1)) / n; d += ` Q${f((xa + xb) / 2)} ${yb2 + 12} ${f(xb)} ${yb2}`; }
      d += 'Z';
      g += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${FL[i]}" stroke="${ED}" stroke-width="3" stroke-linejoin="round"/>`;
      // nửa phải tối hơn, vệt sáng bên trái, tuyết đọng trên vai (lộ ra thành dải gợn ngay dưới tầng trên)
      const yTop = i ? TI[i - 1][1] + 9 : yt + 22, m = 6;
      let sn = `M${-wb} ${yt - 30} H${wb} V${yTop}`;
      for (let j = m; j > 0; j--) { const xa = -wb / 2 + (wb * j) / m, xb = -wb / 2 + (wb * (j - 1)) / m; sn += ` Q${f((xa + xb) / 2)} ${yTop + (j % 2 ? 13 : 7)} ${f(xb)} ${yTop}`; }
      g += `<g clip-path="url(#${id})"><path d="M4 ${yt - 20} Q14 ${my} ${f(wb * 0.18)} ${yb2 + 30} H${wb} V${yt - 20}Z" fill="#14593a" opacity=".22"/>
        <path d="M${f(-wb * 0.34)} ${yb2 - 8} Q${f(-wt * 0.3 - 8)} ${my} -6 ${yt + 10}" stroke="#8fe0b0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".4"/>
        <path d="${sn} H${-wb}Z" fill="#fff"/></g>`;
      tips += `<path d="M${f(-hb - 4)} ${yb2 + 2} q8 -12 20 -7 q-4 9 -20 7z M${f(hb + 4)} ${yb2 + 2} q-8 -12 -20 -7 q4 9 20 7z" fill="#fff"/>`;
    }
    return `<g transform="translate(${x} ${yb}) scale(${s})"><ellipse cx="0" cy="4" rx="${v ? 92 : 80}" ry="12" fill="#9fc3da" opacity=".35"/><rect x="-11" y="-44" width="22" height="48" rx="3" fill="#8a5a3c"/><rect x="0" y="-44" width="11" height="48" fill="#000" opacity=".12"/>${g}${tips}</g>`;
  };

  /* ---------- Bất ngờ ở hai mép (chỉ thấy khi màn rộng hơn 16:9) ---------- */
  // mép trái: hồ băng nhỏ, một chú cánh cụt con quàng khăn xanh trượt vòng quanh
  const pond = `<g transform="translate(-170 872)"><ellipse rx="150" ry="30" fill="#fff"/><ellipse rx="132" ry="23" fill="#cfe9f7"/><ellipse cx="0" cy="-3" rx="122" ry="18" fill="#e3f4fc"/>
    <path d="M-80 -6 l30 -4 M-30 6 l44 -6 M40 -8 l36 -4" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/></g>`;
  const skater = `<g id="bg-skater"><g class="sk-flip"><ellipse cx="0" cy="2" rx="18" ry="4" fill="#9fc3da" opacity=".5"/>
    <path d="M-12 0 h10 M2 0 h10" stroke="#ff9f1c" stroke-width="5" stroke-linecap="round"/><path d="M-14 3 h14 M2 3 h14" stroke="#9cb4c6" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse cx="0" cy="-24" rx="17" ry="23" fill="#2b3a55"/><ellipse cx="3" cy="-20" rx="11" ry="17" fill="#fff"/>
    <path d="M-15 -30 q-14 8 -16 20" stroke="#2b3a55" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M15 -30 q14 6 18 18" stroke="#2b3a55" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="6" cy="-38" r="2.6" fill="#2a1c15"/><path d="M12 -36 l10 3 -10 3z" fill="#ff9f1c"/><circle cx="10" cy="-31" r="3" fill="#ff9ecb" opacity=".7"/>
    <path d="M-15 -30 q15 7 30 0 v6 q-15 7 -30 0z" fill="#2fa39b"/><path class="sk-tail" d="M-12 -26 q-14 2 -22 -4 l2 8 q10 4 20 0z" fill="#2fa39b"/>
    <path d="M-15 -42 q15 -24 30 0z" fill="#e8443f"/><rect x="-16" y="-45" width="32" height="7" rx="3.5" fill="#fff"/><circle cx="-2" cy="-58" r="5" fill="#fff"/></g></g>`;
  // mép phải: tuần lộc cả thân, đứng nấp sau cây thông; định kỳ bước ra, quay mặt nhìn người xem, chớp mắt, rồi quay lưng bước vào lại.
  // hòm thư đỏ "gửi ông già Noel" ở tiền cảnh. Toạ độ: gốc = mặt đất giữa bốn chân, mặt hướng sang trái.
  const deerLegs = [[22, -46, '#7a4a2a'], [-26, -46, '#7a4a2a'], [14, -46, '#8a5a3c'], [-18, -46, '#8a5a3c']]   // chân xa (tối) vẽ trước
    .map(([hx, hy, c]) => `<g class="wk-leg" data-hx="${hx}" data-hy="${hy}" transform="translate(${hx} ${hy})"><path d="M0 0 L2 24 L0 44" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="-6" y="40" width="12" height="7" rx="3" fill="#4a3022"/></g>`).join('');
  const deer = `<g id="bg-deer"><ellipse cx="0" cy="3" rx="50" ry="8" fill="#9fc3da" opacity=".4"/><g class="dr-flip"><g class="dr-bob">
    ${deerLegs}
    <ellipse cx="46" cy="-76" rx="8" ry="6" fill="#fff"/>
    <ellipse cx="2" cy="-62" rx="46" ry="24" fill="#b07a4f"/><ellipse cx="-2" cy="-50" rx="30" ry="10" fill="#e8c9a0" opacity=".85"/><path d="M14 -84 q20 2 30 14" stroke="#c99466" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>
    <path d="M-40 -66 Q-46 -96 -50 -112 L-30 -116 Q-26 -92 -14 -76Z" fill="#b07a4f"/>
    <path d="M-44 -82 q12 6 26 -2 l2 9 q-14 8 -28 1z" fill="#e8443f"/><circle cx="-31" cy="-74" r="5" fill="#ffd23f" stroke="#c99400" stroke-width="2"/>
    <g class="dr-tilt" transform="translate(-40 -108)"><g transform="scale(.85)"><path d="M-9 -44 q-6 -22 -24 -30 M-17 -60 l-14 -2 M-25 -68 l-4 -12 M9 -44 q6 -22 24 -30 M17 -60 l14 -2 M25 -68 l4 -12" stroke="#8a5a3c" stroke-width="6" fill="none" stroke-linecap="round"/>
    <ellipse cx="-22" cy="-34" rx="11" ry="6" fill="#b07a4f" transform="rotate(-25 -22 -34)"/><ellipse cx="22" cy="-34" rx="11" ry="6" fill="#b07a4f" transform="rotate(25 22 -34)"/>
    <ellipse cx="0" cy="-24" rx="19" ry="22" fill="#c08a5c"/><ellipse cx="0" cy="-8" rx="14" ry="10" fill="#f0d8b4"/>
    <circle cx="0" cy="-13" r="6.5" fill="#e8443f"/><circle cx="-2" cy="-15" r="2" fill="#fff" opacity=".8"/>
    <g class="dr-eye"><circle cx="-7" cy="-28" r="3.4" fill="#2a1c15"/><circle cx="7" cy="-28" r="3.4" fill="#2a1c15"/></g>
    </g></g>
  </g></g></g>`;
  const mailbox = `<g transform="translate(1772 880)"><ellipse cx="0" cy="4" rx="40" ry="8" fill="#9fc3da" opacity=".4"/><rect x="-6" y="-60" width="12" height="62" fill="#5d6b7a"/>
    <path d="M-30 -60 V-112 Q-30 -136 0 -136 Q30 -136 30 -112 V-60Z" fill="#e8443f" stroke="#a52a25" stroke-width="3"/><rect x="18" y="-128" width="10" height="68" fill="#000" opacity=".08"/>
    <rect x="-18" y="-112" width="36" height="6" rx="3" fill="#7a1f1c"/><g transform="rotate(-10 0 -112)"><rect x="-12" y="-128" width="24" height="17" rx="2" fill="#fffdf6" stroke="#e0d3b8" stroke-width="1.5"/><path d="M-12 -128 l12 9 12 -9" stroke="#e0d3b8" stroke-width="1.5" fill="none"/><path d="M0 -118 c-3 -4 -7 0 0 4 c7 -4 3 -8 0 -4z" fill="#e8443f"/></g>
    <rect x="-20" y="-96" width="40" height="22" rx="4" fill="#fff8ea"/><path d="M-12 -88 l4 4 4 -4 4 4 4 -4 4 4" stroke="#e8443f" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M-34 -118 Q-32 -142 0 -142 Q32 -142 34 -118 q-8 6 -14 0 q-8 7 -14 0 q-6 6 -12 0 q-8 6 -14 0 q-6 7 -14 0z" fill="#fff"/></g>`;
  // trên trời (ai cũng thấy): thỉnh thoảng một cỗ xe tuần lộc bay ngang
  const sleigh = `<g id="bg-sleigh" style="display:none"><g transform="scale(.7)">
    ${[0, 64].map((dx, n) => `<g transform="translate(${dx} 0)"><g class="dr-body">
      ${[[-10, 3, 0], [-3, 4, 1], [16, 2, 2], [22, 1, 3]].map(([hx, hy, i]) => `<path class="dr-leg" data-hx="${hx}" data-hy="${hy}" transform="translate(${hx} ${hy})" d="M0 0 L1 8 L-2 15" stroke="${i % 2 ? '#7a4a2a' : '#8f5a33'}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
      <path d="M-16 -4 q14 -10 30 -4 q6 2 10 -6 l6 2 q-2 10 -10 14 q-18 6 -36 2z" fill="#a8693e"/><path d="M-16 -2 q-6 -6 -2 -10 q2 4 6 4z" fill="#f0d8b4"/>
      <path d="M30 -12 l4 -14 M34 -20 l8 -4 M28 -10 l-4 -12 M26 -16 l-6 -4" stroke="#7a4a2a" stroke-width="3" stroke-linecap="round"/><circle cx="34" cy="-11" r="1.6" fill="#2a1c15"/><circle cx="38" cy="-7" r="3.4" fill="${n ? '#e8443f' : '#c9875a'}"/>
      <path d="M2 -6 q8 4 14 0" stroke="#e8443f" stroke-width="3" fill="none"/><circle cx="9" cy="-3" r="2.4" fill="#ffd23f"/></g></g>`).join('')}
    <path d="M-80 4 Q-40 -8 -10 -2 M-80 4 Q-20 10 54 -4" stroke="#c99400" stroke-width="1.8" fill="none"/>
    <path d="M-150 -6 Q-150 -26 -130 -26 H-82 Q-76 -26 -76 -16 V0 Q-76 10 -96 10 H-140 Q-150 10 -150 -6z" fill="#e8443f" stroke="#a52a25" stroke-width="2.5"/><path d="M-150 -14 Q-118 -20 -76 -14" stroke="#ffd23f" stroke-width="4" fill="none"/>
    <path d="M-158 18 H-84 q12 0 14 -10" stroke="#ffd23f" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-140 10 v8 M-100 10 v8" stroke="#ffd23f" stroke-width="3"/>
    <path d="M-142 -26 q6 -26 30 -20 q8 -12 20 -2 q-4 14 -50 22z" fill="#a0703f"/><rect x="-126" y="-40" width="16" height="14" rx="2" fill="#2fa39b"/><rect x="-104" y="-36" width="12" height="11" rx="2" fill="#ffd23f"/></g></g>`;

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

  host.innerHTML = applyTheme(opt.theme || 'day', `
<svg class="bg-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" overflow="hidden">
  <style>.smk{transform-box:fill-box;transform-origin:center;animation:smk 4.2s linear infinite;opacity:0}@keyframes smk{0%{transform:translate(0,0) scale(.5);opacity:0}25%{opacity:.85}100%{transform:translate(16px,-80px) scale(1.5);opacity:0}}</style>
  <defs>
    <linearGradient id="bg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ccaf4"/><stop offset=".55" stop-color="#bfe6fa"/><stop offset=".72" stop-color="#e8f6fd"/></linearGradient>
    <radialGradient id="bg-sun"><stop offset="0" stop-color="#fffbe8"/><stop offset=".35" stop-color="#fff3c4" stop-opacity=".8"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
    <linearGradient id="bg-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3f0f8"/><stop offset=".35" stop-color="#f4faff"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
  </defs>
  <rect x="-900" y="-200" width="3400" height="1300" fill="url(#bg-sky)"/>
  <circle cx="300" cy="120" r="170" fill="url(#bg-sun)"/>
  <g id="bg-clouds">${CLOUDS.map(([x, y, s]) => `<g class="cloud" data-x="${x}" data-y="${y}">${cloud(s)}</g>`).join('')}</g>
  <g id="bg-sky2">${sleigh}<g id="bg-burst" style="display:none"><path d="M0 -7 L2 -2 7 0 2 2 0 7 -2 2 -7 0 -2 -2Z" fill="#ffd23f"/><path d="M0 -7 L2 -2 7 0 2 2 0 7 -2 2 -7 0 -2 -2Z" fill="#fff3a6"/><path d="M0 -7 L2 -2 7 0 2 2 0 7 -2 2 -7 0 -2 -2Z" fill="#ffffff"/><path d="M0 -7 L2 -2 7 0 2 2 0 7 -2 2 -7 0 -2 -2Z" fill="#ffd23f"/><path d="M0 -7 L2 -2 7 0 2 2 0 7 -2 2 -7 0 -2 -2Z" fill="#ffb3a1"/><path d="M0 -7 L2 -2 7 0 2 2 0 7 -2 2 -7 0 -2 -2Z" fill="#fff3a6"/><path d="M0 -7 L2 -2 7 0 2 2 0 7 -2 2 -7 0 -2 -2Z" fill="#ffffff"/><path d="M0 -7 L2 -2 7 0 2 2 0 7 -2 2 -7 0 -2 -2Z" fill="#ffd23f"/></g></g>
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
    ${pine(-330, 740, 0.78, 1)}
    ${pine(-150, 772, 0.95)}
    ${tree}
    ${lamp(1560, 740, 230)}
    ${pine(1960, 745, 0.72)}
    <g transform="translate(1660 772)">${deer}</g>
    ${pine(1800, 770, 0.95, 1)}
  </g>
  <g id="bg-fore">
    <path d="M-700 1000 V830 Q-460 790 -200 800 Q-60 770 80 812 Q180 840 260 900 V1000Z" fill="#fff"/><path d="M-200 820 Q-60 790 80 826" stroke="#dcecf7" stroke-width="6" fill="none"/>
    ${bush(40, 820, 0.9)}
    <path d="M1250 900 Q1360 850 1500 845 Q1640 840 1800 870 Q2000 830 2300 850 V1000 H1250Z" fill="#fff"/>
    ${pond}${skater}
    ${snowman}
    ${mailbox}
    ${bush(1570, 852, 0.8)}
    ${bush(-440, 850, 0.85)}${bush(1880, 860, 0.85)}
  </g>
</svg>`);

  const svg = host.querySelector('svg');
  const L = { sky2: svg.querySelector('#bg-sky2'), clouds: svg.querySelector('#bg-clouds'), far: svg.querySelector('#bg-far'), mid: svg.querySelector('#bg-mid'), near: svg.querySelector('#bg-near'), fore: svg.querySelector('#bg-fore') };
  const skEl = svg.querySelector('#bg-skater'), skFlip = svg.querySelector('#bg-skater .sk-flip'), skTail = svg.querySelector('#bg-skater .sk-tail');
  const drEl = svg.querySelector('#bg-deer'), drFlip = svg.querySelector('#bg-deer .dr-flip'), drBob = svg.querySelector('#bg-deer .dr-bob'), drTilt = svg.querySelector('#bg-deer .dr-tilt'), drEye = svg.querySelector('#bg-deer .dr-eye');
  const wkLegs = [...svg.querySelectorAll('#bg-deer .wk-leg')];
  const slEl = svg.querySelector('#bg-sleigh'), clocks = [...svg.querySelectorAll('.clock')];
  const drLegs = [...svg.querySelectorAll('#bg-sleigh .dr-leg')], drBodies = [...svg.querySelectorAll('#bg-sleigh .dr-body')];
  // xe tuần lộc: main.js ra lệnh từng lượt bay bằng fly() (giao thư cuối cảnh 1, vòng lại ở cảnh 2, chúc mừng ở cảnh 4).
  // Một lượt: bay ngang từ mép này sang mép kia trong `dur` giây ở độ cao `y`; nếu có dropX thì khi túi quà trên xe
  // bay qua toạ độ đó, lấp lánh một chút và gọi onDrop({x, y}) (toạ độ khung 1600×900) để main.js thả phong bì.
  const burstEl = svg.querySelector('#bg-burst'), burstStars = [...burstEl.children];
  let pass = null, burst = null;
  const SACK = { x: -77, y: -25 };                                          // túi quà trên xe, so với gốc xe (đã nhân tỉ lệ .7)
  const rim = svg.querySelector('#bg-rim'), cabEls = [...svg.querySelectorAll('.cab')], cloudEls = [...svg.querySelectorAll('.cloud')];
  const K = { sky2: 0.05, clouds: 0.08, far: 0.18, mid: 0.45, near: 0.75, fore: 1 };   // hệ số parallax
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
    // cánh cụt con trượt băng: vòng elip quanh hồ, quay mặt theo hướng trượt, khăn bay
    { const a = t * 0.55, x = -170 + 100 * Math.cos(a), y = 874 + 14 * Math.sin(a), dir = -Math.sin(a) >= 0 ? 1 : -1;
      skEl.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      skFlip.setAttribute('transform', `scale(${dir} 1) rotate(${(8 + Math.sin(t * 2.2) * 3).toFixed(1)})`);
      skTail.setAttribute('transform', `rotate(${(Math.sin(t * 6) * 10).toFixed(1)} -12 -26)`); }
    // tuần lộc mép phải, chu kỳ 13 giây: nấp (0–3) · bước ra (3–5) · đứng nhìn, nghiêng đầu, chớp mắt (5–9) · quay lưng bước vào (9–11) · nấp (11–13)
    { const p = t % 13, OUT = 140, sm = (k) => k * k * (3 - 2 * k);
      let off = OUT, dir = 1, walk = false;
      if (p >= 3 && p < 5) { off = OUT * (1 - sm((p - 3) / 2)); walk = true; }
      else if (p >= 5 && p < 9) off = 0;
      else if (p >= 9 && p < 11) { off = OUT * sm((p - 9) / 2); dir = -1; walk = true; }
      drEl.setAttribute('transform', `translate(${off.toFixed(1)} 0)`);
      drEl.style.opacity = off > 110 ? Math.max(0, (OUT - off) / 30).toFixed(2) : 1;   // khuất hẳn sau cây
      drFlip.setAttribute('transform', `scale(${dir} 1)`);
      const ph = t * 7.5;
      wkLegs.forEach((l, i) => l.setAttribute('transform', `translate(${l.dataset.hx} ${l.dataset.hy}) rotate(${walk ? (Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 22).toFixed(1) : 0})`));
      drBob.setAttribute('transform', `translate(0 ${walk ? (Math.abs(Math.sin(ph)) * -3).toFixed(1) : 0})`);
      const look = p >= 5 && p < 9 ? Math.sin(((p - 5) / 4) * Math.PI) : 0;
      drTilt.setAttribute('transform', `translate(-40 -108) rotate(${(-12 * look + Math.sin(t * 1.6) * 3 * look).toFixed(1)})`);
      drEye.setAttribute('transform', `translate(0 -28) scale(1 ${(t % 3.3) < 0.14 ? 0.1 : 1}) translate(0 28)`); }
    // xe tuần lộc: một lượt bay theo lệnh fly()
    if (pass) {
      const p = (t - pass.t0) / pass.dur, dir = pass.dir;
      if (p > 1) { pass = null; slEl.style.display = 'none'; }
      else {
        const x = dir > 0 ? -400 + p * 2500 : 2100 - p * 2500, y = pass.y - p * 40 + Math.sin(p * 18) * 8, rot = dir * (-4 + Math.cos(p * 18) * 2);
        slEl.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${dir} 1)`); slEl.style.display = '';
        // phi nước đại: cặp chân trước và cặp chân sau đạp ngược pha nhau, thân nhún theo nhịp; hai con lệch nhịp một chút
        drLegs.forEach((l, j) => { const i = j % 4, n = j >> 2, ph = t * 9 + n * 1.3 + (i < 2 ? 0 : Math.PI) + (i % 2) * 0.5, base = i < 2 ? 10 : -10;
          l.setAttribute('transform', `translate(${l.dataset.hx} ${l.dataset.hy}) rotate(${(base + Math.sin(ph) * 38).toFixed(1)})`); });
        drBodies.forEach((b, n) => b.setAttribute('transform', `translate(0 ${(Math.sin(t * 9 + n * 1.3) * 1.8).toFixed(2)}) rotate(${(Math.cos(t * 9 + n * 1.3) * 3).toFixed(1)})`));
        const off = -cam * K.sky2, sx = x + dir * SACK.x, sy = y + SACK.y;
        pass.pos = { x: sx + off, y: sy };
        if (pass.dropX != null && !pass.dropped && (dir > 0 ? sx + off >= pass.dropX : sx + off <= pass.dropX)) {
          pass.dropped = true; burst = { t0: t, x: sx, y: sy };
          if (pass.onDrop) pass.onDrop({ x: sx + off, y: sy });
        }
      }
    }
    // lấp lánh khi thả thư: 8 ngôi sao nhỏ toả ra rồi mờ dần trong 1 giây
    if (burst) {
      const k = (t - burst.t0) / 1;
      if (k > 1) { burst = null; burstEl.style.display = 'none'; }
      else { burstEl.style.display = ''; burstStars.forEach((st, i) => { const a = (i / 8) * Math.PI * 2 + 0.3, r = 8 + 46 * k;
        st.setAttribute('transform', `translate(${(burst.x + Math.cos(a) * r).toFixed(1)} ${(burst.y + Math.sin(a) * r).toFixed(1)}) scale(${(1.3 - k).toFixed(2)})`); st.style.opacity = (1 - k).toFixed(2); }); }
    }
    // đồng hồ trên tháp chạy (chậm)
    clocks.forEach((c) => { const cx = c.dataset.cx, cy = c.dataset.cy;
      c.children[0].setAttribute('transform', `rotate(${((t * 6) % 360).toFixed(1)} ${cx} ${cy})`); c.children[1].setAttribute('transform', `rotate(${((t * 0.5) % 360).toFixed(1)} ${cx} ${cy})`); });
    cloudEls.forEach((c, i) => {                                            // mây trôi chậm, vòng lại khi ra khỏi khung
      const [, , , sp] = CLOUDS[i];
      const x = ((+c.dataset.x + t * sp + 300) % 2200) - 300;
      c.setAttribute('transform', `translate(${x.toFixed(1)} ${c.dataset.y})`);
    });
  }

  return {
    svg,
    setCam(x) { cam = x; },
    // một lượt xe tuần lộc: {dir: 1 trái→phải | -1 phải→trái, dur giây, y độ cao, dropX, onDrop}
    fly(o = {}) { pass = { dir: o.dir || 1, dur: o.dur || 13, y: o.y ?? 200, dropX: o.dropX, onDrop: o.onDrop, dropped: false, t0: t, pos: null }; },
    sleighPos() { return pass && pass.pos; },                                // vị trí túi quà trên xe (khung 1600×900) hoặc null
    stopSleigh() { pass = null; burst = null; slEl.style.display = 'none'; burstEl.style.display = 'none'; },
    start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } return this; },
    stop() { cancelAnimationFrame(raf); raf = 0; },
  };
}

/* ===== Chế độ màu nền: ngày · hoàng hôn · đêm =====
   Vẽ một lần bản ban ngày rồi đổi màu cả chuỗi SVG: màu thường nhân với "ánh sáng" của giờ đó (giữ sáng cho tuyết),
   còn nguồn sáng (cửa sổ, đèn dây, đèn đường, sao trên cây, cabin đu quay) giữ nguyên và có thêm quầng sáng.
   Trời, mặt trời / trăng, sao thay riêng. Không dùng filter (Safari iOS vẽ lại mỗi khung hình). */
const BG_THEMES = {
  sunset: {
    mul: [0.96, 0.74, 0.74], keep: 0.5,                          // keep: phần giữ lại màu gốc ở vùng sáng (tuyết hồng nhạt chứ không cam đậm)
    sky: ['#4f4a9c', '#b8659a', '#f08a72', '#ffc98a'], skyAt: [0, 0.34, 0.56, 0.72],
    halo: 0.22, lampGlow: 0.5,
    bulbHalo: [3.1, 0.42], ornaments: true, treeGlow: 0.18,       // đèn trên cây sáng như bản đêm (chủ project chốt 2026-12-14)
    extra: `<radialGradient id="bg-sunset-sun"><stop offset="0" stop-color="#fff1c2"/><stop offset=".22" stop-color="#ffd27a"/><stop offset=".5" stop-color="#ff9d6b" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a6b" stop-opacity="0"/></radialGradient>`,
    sun: `<circle cx="840" cy="440" r="330" fill="url(#bg-sunset-sun)"/><circle cx="840" cy="440" r="78" fill="#ffd98a"/><circle cx="840" cy="440" r="78" fill="none" stroke="#fff1c2" stroke-width="6" opacity=".7"/>
      <path d="M640 400 H1040 M700 420 H980" stroke="#ff9d7a" stroke-width="6" stroke-linecap="round" opacity=".45"/>`,
    stars: 8,
  },
  night: {
    mul: [0.40, 0.47, 0.70], keep: 0.66,
    sky: ['#101b45', '#22326f', '#3d4b94', '#6468b0'], skyAt: [0, 0.4, 0.62, 0.74],
    halo: 0.34, lampGlow: 0.85,
    bulbHalo: [3.1, 0.42],                                        // đèn dây / đèn trên cây: quầng to, rõ hơn (mặc định [2.6, 0.9 × halo])
    ornaments: true, treeGlow: 0.18,                              // quả châu trên cây giữ màu (được đèn cây chiếu sáng) + quầng ấm quanh cây
    extra: `<radialGradient id="bg-moon-halo"><stop offset="0" stop-color="#fff6d8" stop-opacity=".55"/><stop offset=".35" stop-color="#c9d4ff" stop-opacity=".22"/><stop offset="1" stop-color="#c9d4ff" stop-opacity="0"/></radialGradient>`,
    sun: `<circle cx="330" cy="140" r="190" fill="url(#bg-moon-halo)"/>
      <path d="M330 84 A56 56 0 1 0 386 140 A44 44 0 1 1 330 84Z" fill="#fff6d8"/><circle cx="312" cy="160" r="7" fill="#f0e2b8"/><circle cx="296" cy="130" r="4.5" fill="#f0e2b8"/>`,
    stars: 60,
  },
};
const BG_LIGHTS = new Set(['#ffe9a8', '#ffefa8', '#fff3b0', '#fff3a6', '#ffd23f', '#fff6dc', '#ff5a4e', '#3fbf8a', '#5ab8ff', '#ff8fd0', '#ffb3a1']);
function applyTheme(name, svg) {
  const T = BG_THEMES[name];
  if (!T) return svg;
  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const toHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const shade = (h) => {
    if (BG_LIGHTS.has(h)) return h;
    const c = hx(h), L = (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255, k = T.keep * L * L * L;
    return toHex(c.map((v, i) => v * (T.mul[i] + (1 - T.mul[i]) * k)));
  };
  let rnd = 3; const r = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647);
  // quả châu trên cây: đánh dấu để bước 1 bỏ qua (giữ màu gốc)
  if (T.ornaments) svg = svg.replace(/r="11" fill="#([0-9a-f]{6})" stroke="rgba\(0,0,0,\.15\)"/g, 'r="11" fill="@$1" stroke="rgba(0,0,0,.15)"');
  // 1) đổi màu mọi fill/stroke/stop-color thường
  const full = (h) => (h.length === 4 ? '#' + [...h.slice(1)].map((c) => c + c).join('') : h).toLowerCase();   // #fff → #ffffff
  svg = svg.replace(/(fill|stroke|stop-color)="(#[0-9a-f]{6}|#[0-9a-f]{3})"/gi, (m, a, h) => `${a}="${shade(full(h))}"`);
  // 2) trời mới + quầng sáng dùng chung
  svg = svg.replace(/<linearGradient id="bg-sky"[\s\S]*?<\/linearGradient>/, `<linearGradient id="bg-sky" x1="0" y1="0" x2="0" y2="1">${T.sky.map((c, i) => `<stop offset="${T.skyAt[i]}" stop-color="${c}"/>`).join('')}</linearGradient>
    <radialGradient id="bg-glow"><stop offset="0" stop-color="#ffe7a0" stop-opacity=".9"/><stop offset=".4" stop-color="#ffd27a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>${T.extra}`);
  // 3) sao + mặt trời lặn / trăng thay cho mặt trời ban ngày
  const stars = Array.from({ length: T.stars }, (_, i) => { const x = -800 + r() * 3200, y = 20 + Math.pow(r(), 1.4) * (name === 'night' ? 380 : 160), s = 0.6 + r() * 1.2, d = (r() * 2.4).toFixed(2);
    if (i % 5) return `<circle class="tw" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1.6 * s).toFixed(1)}" fill="#fff8e0" style="animation-delay:-${d}s"/>`;
    const a = (5.4 * s).toFixed(1), q = (1.6 * s).toFixed(1);
    return `<path class="tw" transform="translate(${x.toFixed(0)} ${y.toFixed(0)})" d="M0 -${a} L${q} -${q} ${a} 0 ${q} ${q} 0 ${a} -${q} ${q} -${a} 0 -${q} -${q}Z" fill="#fff8e0" style="animation-delay:-${d}s"/>`; }).join('');
  svg = svg.replace('<circle cx="300" cy="120" r="170" fill="url(#bg-sun)"/>', `<g id="bg-stars">${stars}</g>${T.sun}`);
  // quầng sáng: cửa sổ, đèn dây/đèn trên cây/đu quay, đèn đường
  svg = svg.replace(/<rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="4" fill="#ffe9a8"/g, (m, x, y, w, h) =>
    `<rect x="${+x - 9}" y="${+y - 9}" width="${+w + 18}" height="${+h + 18}" rx="16" fill="#ffd27a" opacity="${T.halo}"/>` + m);
  const [bR, bO] = T.bulbHalo || [2.6, T.halo * 0.9];
  svg = svg.replace(/<circle class="tw" cx="([-\d.]+)" cy="([-\d.]+)" r="([\d.]+)" fill="(#[0-9a-f]{6})"/g, (m, x, y, rr, c) =>
    BG_LIGHTS.has(c) && +rr < 8 ? `<circle cx="${x}" cy="${y}" r="${(+rr * bR).toFixed(1)}" fill="${c}" opacity="${bO.toFixed(2)}"/>` + m : m);
  if (T.ornaments) svg = svg.replace(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="11" fill="@([0-9a-f]{6})"/g, (m, x, y, c) =>
    `<circle cx="${x}" cy="${y}" r="16" fill="#${c}" opacity=".18"/><circle cx="${x}" cy="${y}" r="11" fill="#${c}"`);
  if (T.treeGlow) svg = svg.replace('<g id="bg-star"', `<ellipse cx="200" cy="520" rx="250" ry="300" fill="url(#bg-glow)" opacity="${T.treeGlow}"/><g id="bg-star"`);
  svg = svg.replace(/<circle cx="0" cy="([-\d.]+)" r="34" fill="#fff3b0" opacity="\.35" class="tw"\/>/g, (m, cy) =>
    `<circle cx="0" cy="${cy}" r="130" fill="url(#bg-glow)" opacity="${T.lampGlow}"/><circle cx="0" cy="${cy}" r="34" fill="#fff3b0" opacity=".7" class="tw"/>`);
  return svg;
}

/* Ngả màu nhẹ cho hình vẽ đứng trước nền (Pin, phong bì, hộp quà): bằng khoảng nửa mức của nền. Bản ngày không đổi gì. */
function tintForTheme(root, name) {
  const T = BG_THEMES[name];
  if (!T) return;
  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const toHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mul = T.mul.map((m) => 0.5 + m * 0.5);
  root.querySelectorAll('[fill],[stroke],stop').forEach((e) => ['fill', 'stroke', 'stop-color'].forEach((a) => {
    const v = (e.getAttribute(a) || '').toLowerCase();   // chỉ mã 6 số (như mẫu đã duyệt: #fff giữ trắng)
    if (!/^#[0-9a-f]{6}$/.test(v)) return;
    const c = hx(v), L = (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255, k = 0.7 * L * L;
    e.setAttribute(a, toHex(c.map((x, i) => x * (mul[i] + (1 - mul[i]) * k))));
  }));
}
