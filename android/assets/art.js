// 餓獸夜市：所有圖都用程式畫，沒有外部圖檔
const Art = (() => {
  const INK = '#33202b';
  const el = (g, x, y, rx, ry, c, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
  const box = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const line = (g, pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const at = (g, x, y, m, fn, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(m, m); fn(g); g.restore(); };

  /* ---------- 食物，約 ±10 ---------- */
  const FOOD = {
    boba(g) { line(g, [[2, -4], [5, -14]], '#d93a2f', 2.6); g.fillStyle = '#d9a26a'; g.beginPath(); g.moveTo(-7, -7); g.lineTo(7, -7); g.lineTo(5, 10); g.lineTo(-5, 10); g.fill(); box(g, -8.5, -9.5, 17, 4, 2, '#fff7e6'); for (const [x, y] of [[-3, 7], [0.5, 8], [3.6, 6.4], [-1.4, 4], [2, 3.6]]) el(g, x, y, 1.9, 1.9, '#3a1f16'); g.fillStyle = '#ffffff55'; g.fillRect(-5, -4, 2, 9); },
    chicken(g) { g.fillStyle = '#fff7e6'; g.beginPath(); g.moveTo(-9, -3); g.lineTo(9, -3); g.lineTo(6, 11); g.lineTo(-6, 11); g.fill(); g.fillStyle = '#d93a2f'; g.fillRect(-7.4, 2, 14.8, 3.4); for (const [x, y, r] of [[-5, -5, 4], [1, -7.5, 4.6], [6, -4.6, 3.8], [-1, -3.4, 4]]) { el(g, x, y, r, r * .9, '#b8651f'); el(g, x - .8, y - 1, r * .65, r * .5, '#e59a3e'); } line(g, [[-7, -10], [-5, -6]], '#4f9a4a', 1.8); },
    ice(g) { el(g, 0, -2, 9.5, 8.5, '#eaf9ff'); el(g, -3, -5, 4, 3.4, '#ffffff'); g.fillStyle = '#f0506a'; g.beginPath(); g.moveTo(-7, -5); g.quadraticCurveTo(0, -16, 7, -5); g.quadraticCurveTo(5, 0, 3, -3); g.quadraticCurveTo(0, 2, -3, -3); g.quadraticCurveTo(-5, 0, -7, -5); g.fill(); g.fillStyle = '#2c5fb3'; g.beginPath(); g.moveTo(-11, 1); g.lineTo(11, 1); g.quadraticCurveTo(8, 11, 0, 11); g.quadraticCurveTo(-8, 11, -11, 1); g.fill(); line(g, [[-8, 4], [8, 4]], '#8fc0f0', 1.6); },
    sausage(g) { line(g, [[-9, 11], [8, -9]], '#e8c48c', 2.6); g.save(); g.rotate(-.87); box(g, -10.5, -4.6, 22, 9.2, 4.6, '#b93224'); box(g, -8, -3.6, 17, 3, 1.5, '#e4634c'); for (const x of [-5, 0, 5]) line(g, [[x - 1, 3], [x + 1.4, -3]], '#6d160f', 1.6); g.restore(); },
    tofu(g) { el(g, 0, 7, 12, 4, '#fff7e6'); for (const [x, y] of [[-5, 1], [5, 1], [0, -5]]) { box(g, x - 5, y - 3, 10, 8, 1.6, '#a8742c'); box(g, x - 5, y - 3, 10, 3.4, 1.4, '#e0ac56'); } for (const x of [-6, 0, 6]) { g.strokeStyle = '#7f9b3a'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x, -9); g.quadraticCurveTo(x + 3, -11, x, -13); g.quadraticCurveTo(x - 2, -15, x + 1, -16.5); g.stroke(); } },
    fish(g) { g.lineWidth = 2.6; g.strokeStyle = '#2c5fb3'; el(g, -1, -2, 9, 9, '#ffffffb0'); g.beginPath(); g.ellipse(-1, -2, 9, 9, 0, 0, 7); g.stroke(); line(g, [[5, 5], [11, 11]], '#2c5fb3', 3.4); el(g, -2, -2, 5.4, 3.4, '#ff6a2b'); g.fillStyle = '#ff6a2b'; g.beginPath(); g.moveTo(2, -2); g.lineTo(7, -6); g.lineTo(6.4, 2); g.fill(); el(g, -4.6, -2.8, .9, .9, INK); },
    wheel(g) { el(g, 0, 1.5, 11, 10.5, '#8d4f1c'); el(g, 0, 0, 11, 10.5, '#d98f3e'); el(g, 0, 0, 7.6, 7.2, '#f2bd6c'); g.strokeStyle = '#b36a26'; g.lineWidth = 1.8; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * 6.4, Math.sin(a) * 6); g.lineTo(-Math.cos(a) * 6.4, -Math.sin(a) * 6); g.stroke(); } el(g, 0, 0, 2.4, 2.3, '#7c2f22'); },
    claw(g) { box(g, -10, -12, 20, 23, 3, '#e0559a'); box(g, -8, -9, 16, 13, 1.5, '#d8f4ff'); line(g, [[0, -9], [0, -5]], INK, 1.6); line(g, [[-3, -1.6], [0, -5], [3, -1.6]], INK, 1.6); el(g, -4, 1.6, 2.8, 2.6, '#ffc233'); el(g, 3.6, 1.8, 2.9, 2.5, '#5fb85a'); box(g, -7, 6, 8, 3, 1, '#8e2a5c'); el(g, 5.4, 7.4, 1.8, 1.8, '#ffc233'); },
  };
  const AWN = { boba: ['#c98a4b', '#fff3dc'], chicken: ['#d93a2f', '#fff7e6'], ice: ['#3f8fd6', '#ffffff'], sausage: ['#a32a4a', '#ffd9b0'], tofu: ['#5d8a3a', '#fff3c4'], fish: ['#ff7a2e', '#fff7e6'], wheel: ['#ffb01f', '#8d3b1c'], claw: ['#e0559a', '#fff0f7'] };

  /* ---------- 攤位，約 ±20 ---------- */
  function stall(g, k, lv = 0) {
    const [a, b] = AWN[k];
    if (k === 'fish') { el(g, 0, 15, 21, 6, '#0d5f6b66'); for (let i = 0; i < 4; i++) box(g, -18, 3 + i * 3.4, 36, 3, 1.4, i % 2 ? '#a86a38' : '#c58348'); } else {
      el(g, 0, 16, 19, 4.6, '#33202b44'); el(g, -10, 14.5, 3.4, 3.4, INK); el(g, 10, 14.5, 3.4, 3.4, INK); el(g, -10, 14.5, 1.3, 1.3, '#d9c2a0'); el(g, 10, 14.5, 1.3, 1.3, '#d9c2a0');
      box(g, -16, -2, 32, 15, 2.5, '#8a4a2c'); box(g, -14, 3.4, 28, 7, 1.5, a); box(g, -14, 3.4, 28, 2, 1, '#ffffff44');
    }
    line(g, [[-15, 0], [-15, -15]], '#6b3a24', 2); line(g, [[15, 0], [15, -15]], '#6b3a24', 2);
    box(g, -18, -3.6, 36, 4.6, 2, '#e8b678');
    // 遮陽棚
    const n = 6, w = 40 / n; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; const x = -20 + i * w, t = -17 + i * 34 / n; g.beginPath(); g.moveTo(t, -23); g.lineTo(t + 34 / n, -23); g.lineTo(x + w, -14); g.arc(x + w / 2, -14, w / 2, 0, Math.PI); g.closePath(); g.fill(); }
    g.fillStyle = '#33202b22'; g.fillRect(-20, -15, 40, 1.4);
    at(g, 0, -1.5, .86, FOOD[k]);
    for (let i = 0; i < lv; i++) { const x = lv === 2 ? (i ? 17 : -17) : 17; line(g, [[x, -14], [x, -11]], INK, 1); el(g, x, -7.4, 3.6, 4.2, '#e8372b'); box(g, x - 1.8, -12, 3.6, 1.4, .5, '#ffc233'); box(g, x - 1.8, -3.9, 3.6, 1.4, .5, '#ffc233'); }
    if (lv === 2) { box(g, -10, -30, 20, 8.5, 2, '#ffc233'); box(g, -8.6, -28.7, 17.2, 5.9, 1.2, '#d93a2f'); for (const x of [-5, 0, 5]) el(g, x, -25.7, 1.5, 1.5, '#fff7e6'); }
  }

  /* ---------- 餓獸，原點在腳底附近 ---------- */
  const eye = (g, x, y, r, dx = .5) => { el(g, x, y, r, r * 1.1, '#fffdf6'); el(g, x + dx, y + .3, r * .55, r * .65, INK); el(g, x + dx - r * .2, y - r * .25, r * .2, r * .2, '#fff'); };
  const mouth = (g, x, y, w, h, tooth = 1) => { g.fillStyle = '#7a1c2b'; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y - h * .25, x + w, y); g.quadraticCurveTo(x + w * .8, y + h, x, y + h); g.quadraticCurveTo(x - w * .8, y + h, x - w, y); g.fill(); el(g, x, y + h * .72, w * .5, h * .25, '#ff8a8a'); if (tooth) { g.fillStyle = '#fffdf6'; g.beginPath(); g.moveTo(x - w * .5, y - .3); g.lineTo(x - w * .1, y - .6); g.lineTo(x - w * .3, y + h * .32); g.fill(); } };
  function foe(g, f, step = 0, happy = false) {
    const s = Math.sin(step * 6.283), hop = Math.abs(s) * 1.6, body = (rx, ry, c, c2, y = -ry) => { el(g, 0, y - hop, rx, ry, c); g.save(); g.beginPath(); g.ellipse(0, y - hop, rx, ry, 0, 0, 7); g.clip(); el(g, 0, y - hop + ry * .95, rx * .95, ry * .55, c2); el(g, -rx * .4, y - hop - ry * .55, rx * .35, ry * .22, '#ffffff66', -.5); g.restore(); };
    const feet = (d, c, r = 2.8) => { el(g, -d + s * 1.6, .4, r, r * .62, c); el(g, d - s * 1.6, .4, r, r * .62, c); };
    const face = (y, e, m, w = 4.4, h = 5) => { if (happy) { for (const x of [-e, e]) { g.strokeStyle = INK; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.arc(x, y - hop, 2.2, 3.4, 6); g.stroke(); } g.beginPath(); g.arc(0, y - hop + 3, 3.4, .3, 2.84); g.stroke(); } else { eye(g, -e, y - hop, m); eye(g, e, y - hop, m); mouth(g, 0, y - hop + m + 1, w, h); } };
    if (f !== 'drift') el(g, 0, 1.4, { king: 22, plump: 15, mini: 7 }[f] || 10.5, { king: 5, plump: 4 }[f] || 3, '#33202b55');
    if (f === 'nibble') { feet(4.4, '#3b9a6a'); body(10.5, 11, '#7fdba4', '#b9f0cd'); for (const x of [-2.6, 0, 2.6]) line(g, [[x, -21 - hop], [x * 1.7, -25.5 - hop]], '#3b9a6a', 1.8); face(-13.5, 4, 3); }
    if (f === 'dash') { feet(4.6 + s, '#c98a00'); for (const m of [-1, 1]) { g.save(); g.translate(m * 4, -17 - hop); g.rotate(m * .75 + s * .15); el(g, 0, -7, 2.8, 8, '#ffcf33'); el(g, 0, -7, 1.3, 5.4, '#ff9d5c'); g.restore(); } body(9, 9.6, '#ffcf33', '#fff0a8'); box(g, -8, -6.4 - hop, 16, 3.4, 1.7, '#d93a2f'); line(g, [[8, -5 - hop], [13, -7 - hop + s * 2]], '#d93a2f', 2.8); face(-12.6, 3.6, 2.7, 3, 3); }
    if (f === 'wok') { feet(5, '#3a5c96'); body(12, 11, '#86aeea', '#c6dcff'); face(-10.4, 4.4, 2.9); el(g, 0, -17 - hop, 14.5, 3.4, '#2b2f38'); g.fillStyle = '#4c535f'; g.beginPath(); g.moveTo(-13.4, -17.4 - hop); g.quadraticCurveTo(-11, -28 - hop, 0, -28 - hop); g.quadraticCurveTo(11, -28 - hop, 13.4, -17.4 - hop); g.fill(); line(g, [[-7, -23 - hop], [-2, -25.6 - hop]], '#9aa4b3', 2); for (const m of [-1, 1]) { g.strokeStyle = '#2b2f38'; g.lineWidth = 2.4; g.beginPath(); g.arc(m * 15, -18 - hop, 2.6, 0, 7); g.stroke(); } }
    if (f === 'mochi' || f === 'mini') { const m = f === 'mini' ? .62 : 1; g.save(); g.scale(m, m); feet(5, '#d9b8a6'); body(13.4, 10, '#fff8ee', '#ffe1d8'); for (const [x, y] of [[-7, -15], [6, -16.4], [9, -11]]) el(g, x, y - hop, .9, .9, '#e8c9b0'); if (f === 'mochi') line(g, [[0, -20 - hop], [-1.4, -17.4 - hop], [1, -16 - hop]], '#e0b8a0', 1.3); el(g, -8, -7 - hop, 2.4, 1.5, '#ffa7a0'); el(g, 8, -7 - hop, 2.4, 1.5, '#ffa7a0'); face(-10.6, 4.4, 2.6, 3.4, 4); g.restore(); }
    if (f === 'drift') { const y = -7 + s * 2; el(g, 0, 2, 7, 2.2, '#33202b33'); g.save(); g.translate(0, y); g.fillStyle = '#cfeaff'; g.beginPath(); g.moveTo(-9, -8); g.quadraticCurveTo(-9, -20, 0, -20); g.quadraticCurveTo(9, -20, 9, -8); g.lineTo(9, 1); g.quadraticCurveTo(6 + s, -3, 4, 1); g.quadraticCurveTo(1 + s, 4, -1, 0); g.quadraticCurveTo(-4, -3, -5, 2); g.quadraticCurveTo(-8, 0, -9, -3); g.fill(); el(g, 0, -21, 6.5, 5, '#e8372b'); line(g, [[-3, -25], [-3.8, -21], [-3, -17.4]], '#a3221a', 1); line(g, [[3, -25], [3.8, -21], [3, -17.4]], '#a3221a', 1); box(g, -3.4, -27, 6.8, 2, .8, '#ffc233'); hopless(); g.restore(); }
    if (f === 'plump') { feet(7, '#b3502f', 3.8); body(16, 15.4, '#ff9468', '#ffd0a8'); g.fillStyle = '#fffdf6'; g.beginPath(); g.moveTo(-9, -11 - hop); g.quadraticCurveTo(0, -7 - hop, 9, -11 - hop); g.quadraticCurveTo(8, -1 - hop, 0, -1 - hop); g.quadraticCurveTo(-8, -1 - hop, -9, -11 - hop); g.fill(); at(g, 0, -4.6 - hop, .32, FOOD.chicken); face(-21, 5.4, 3.1, 5.4, 6); el(g, 6.6, -12 - hop, 1.4, 2.2, '#9fdcff'); }
    if (f === 'cheer') { feet(4.4, '#7a4fc2'); body(10.4, 11, '#c39bff', '#ead9ff'); for (const m of [-1, 1]) { const y = -14 - hop - (m * s > 0 ? 5 : 0); line(g, [[m * 9, -10 - hop], [m * 13, y]], '#c39bff', 3); for (let i = 0; i < 7; i++) el(g, m * 14 + Math.cos(i * .9) * 3.2, y - 2 + Math.sin(i * .9) * 3.2, 2, 2, i % 2 ? '#ff5c7a' : '#ffd0da'); } line(g, [[-6, -20.6 - hop], [0, -23 - hop], [6, -20.6 - hop]], '#ff5c7a', 2.6); face(-13.5, 3.8, 2.9, 3.6, 4.4); }
    if (f === 'king') { feet(10, '#8e2318', 5.4); body(23, 21, '#e4553f', '#ff9d78'); g.fillStyle = '#fffdf6'; g.beginPath(); g.moveTo(-14, -14 - hop); g.lineTo(14, -14 - hop); g.lineTo(0, 0 - hop); g.fill(); for (let i = 0; i < 4; i++) el(g, -6 + i * 4, -10.6 - hop + Math.abs(i - 1.5), 1.1, 1.1, '#d93a2f'); face(-28, 7.6, 4.3, 9, 9.5); g.fillStyle = '#fff7e6'; g.beginPath(); g.moveTo(-14, -39 - hop); g.lineTo(14, -39 - hop); g.quadraticCurveTo(11, -50 - hop, 0, -50 - hop); g.quadraticCurveTo(-11, -50 - hop, -14, -39 - hop); g.fill(); box(g, -15, -41 - hop, 30, 3.4, 1.7, '#2c5fb3'); box(g, -6, -52 - hop, 12, 3, 1.4, '#2c5fb3'); line(g, [[4, -46 - hop], [17, -58 - hop]], '#c58348', 2); line(g, [[7, -45 - hop], [21, -54 - hop]], '#a86a38', 2); for (const m of [-1, 1]) line(g, [[m * 20, -17 - hop], [m * 26, -12 - hop + m * s * 2]], '#e4553f', 6); }
    function hopless() { const h = hop; if (happy) { for (const x of [-3.6, 3.6]) { g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.arc(x, -11, 2, 3.4, 6); g.stroke(); } } else { eye(g, -3.6, -12, 2.7); eye(g, 3.6, -12, 2.7); el(g, 0, -6, 2.2, 2.8, '#7a1c2b'); } return h; }
  }

  /* ---------- 地圖 ---------- */
  function deco(g, n) {
    if (n === 1) { el(g, 1, 13, 14, 4, '#33202b33'); box(g, -8, 2, 16, 11, 2.5, '#2c5fb3'); box(g, -9.5, 0, 19, 4, 2, '#4b82d6'); el(g, 0, -7, 13, 10, '#3f8a4c'); el(g, -5, -11, 7, 6, '#62ad5b'); el(g, 6, -6, 6, 5, '#54a052'); for (const [x, y] of [[-7, -6], [3, -13], [8, -8]]) el(g, x, y, 1.7, 1.7, '#ff6d7f'); }
    if (n === 2) { for (const [x, y] of [[-14, 2], [14, 2], [0, 13]]) { el(g, x, y + 2, 5, 2.4, '#33202b33'); box(g, x - 4, y - 4, 8, 6, 1.4, '#a3221a'); el(g, x, y - 4, 4.6, 2.6, '#e8483b'); } el(g, 1, 3, 13, 7, '#33202b33'); el(g, 0, 0, 13, 7.4, '#b9c2c9'); el(g, 0, -1.4, 13, 7.4, '#e6ecef'); el(g, -3, -2.4, 4, 2.2, '#fff7e6'); el(g, -3, -2.8, 2.4, 1.2, '#d98f3e'); el(g, 5, -1, 2, 1.4, '#5fb85a'); }
    if (n === 3) { el(g, 1, 13, 15, 4, '#33202b33'); for (const [x, y, c] of [[-13, 1, '#4f9a4a'], [1, 1, '#d93a2f'], [-6, -11, '#2c5fb3']]) { box(g, x, y, 13, 12, 1.6, c); for (let i = 0; i < 3; i++) { g.fillStyle = '#ffffff55'; g.fillRect(x + 2, y + 2.4 + i * 3.2, 9, 1.4); } } }
  }
  function altar(g, left = 1) { // 廟口供桌
    el(g, 0, 17, 27, 6, '#33202b44'); box(g, -24, -4, 48, 20, 3, '#8e2318'); g.fillStyle = '#d93a2f'; g.beginPath(); g.moveTo(-24, -4); g.lineTo(24, -4); g.lineTo(24, 9); for (let i = 0; i < 6; i++) g.arc(20 - i * 8, 9, 4, 0, Math.PI); g.closePath(); g.fill(); line(g, [[-22, 7], [22, 7]], '#ffc233', 1.8); box(g, -26, -8, 52, 6, 2, '#6b2a1c');
    const n = Math.ceil(5 * left); const at5 = [[-17, -11], [17, -11], [-9, -11], [9, -11], [-13, -17]]; for (let i = 0; i < n; i++) { el(g, at5[i][0], at5[i][1], 4.4, 4.2, i % 2 ? '#ff8a3c' : '#e8483b'); el(g, at5[i][0] - 1.2, at5[i][1] - 1.4, 1.2, 1, '#ffffff88'); } box(g, -4.6, -15, 9.2, 8, 2, '#ffc233'); for (const x of [-2, 0, 2]) line(g, [[x, -15], [x * 1.4, -23]], '#c0392b', 1.1);
  }
  function scene(g, k, w, h, map) { // 地面、馬路、水，畫一次就好；map：地圖座標轉換
    const M = Market, T = M.track(k), C = M.CELL; let r = k * 13 + 5; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
    g.fillStyle = '#e0a06c'; g.fillRect(0, 0, w, h); g.save(); map(g);
    for (let y = -8; y < M.ROWS + 8; y++) for (let x = -8; x < M.COLS + 8; x++) { const c = ['#e6a873', '#dd9b66', '#e2a36d', '#d9965f'][Math.floor(R() * 4)]; g.fillStyle = c; g.fillRect(x * C + .8, y * C + .8, C / 2 - 1.4, C - 1.6); g.fillStyle = ['#e2a36d', '#e8ac78', '#dc9964'][Math.floor(R() * 3)]; g.fillRect(x * C + C / 2 + .6, y * C + .8, C / 2 - 1.4, C / 2 - 1.4); g.fillRect(x * C + C / 2 + .6, y * C + C / 2 + .6, C / 2 - 1.4, C / 2 - 1.4); }
    // 水
    const wet = (ins, c) => { g.fillStyle = c; for (const q of T.water) { const [x, y] = q.split(',').map(Number), n = (a, b) => T.water.has((x + a) + ',' + (y + b)); g.beginPath(); g.roundRect(x * C + (n(-1, 0) ? -1 : ins), y * C + (n(0, -1) ? -1 : ins), C - (n(-1, 0) ? -1 : ins) - (n(1, 0) ? -1 : ins), C - (n(0, -1) ? -1 : ins) - (n(0, 1) ? -1 : ins), [!n(-1, 0) && !n(0, -1) ? 11 : 0, !n(1, 0) && !n(0, -1) ? 11 : 0, !n(1, 0) && !n(0, 1) ? 11 : 0, !n(-1, 0) && !n(0, 1) ? 11 : 0]); g.fill(); } };
    if (T.water.size) { wet(0, '#8a6a58'); wet(3, '#c9b39a'); wet(6, '#1f97a3'); for (const q of T.water) { const [x, y] = q.split(',').map(Number); for (let i = 0; i < 3; i++) { const a = x * C + 8 + R() * 18, b = y * C + 9 + R() * 24; line(g, [[a, b], [a + 5, b - 2], [a + 10, b]], '#8fe0e2aa', 1.6); } } }
    // 馬路
    const road = (lw, c, dash) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = c; g.setLineDash(dash || []); for (const p of T.paths) { g.beginPath(); const a = p.pts[0], b = p.pts[1]; g.moveTo(a.x - (b.x - a.x) * 60, a.y - (b.y - a.y) * 60); p.pts.forEach(q => g.lineTo(q.x, q.y)); g.stroke(); } g.setLineDash([]); };
    road(39, '#b07a4f'); road(36, '#f3dcb6'); road(31, '#5d4653'); road(25, '#664d5b'); road(1.8, '#f7c95a', [7, 11]);
    for (const p of T.paths) { for (let d = 90; d < p.len - 60; d += 230) { const q = M.at(p, d + R() * 60); el(g, q.x, q.y + 6, 5, 4, '#4b3743'); el(g, q.x, q.y + 5.4, 4.2, 3.2, '#7b6170'); } const q = M.at(p, 26); for (let i = 0; i < 3; i++) at(g, q.x + Math.cos(q.a) * i * 9, q.y + Math.sin(q.a) * i * 9, 1, h => line(h, [[-3, -5], [2, 0], [-3, 5]], '#fff7e6', 2.4), q.a); }
    for (const q in T.deco) { const [x, y] = q.split(',').map(Number); at(g, M.mid(x), M.mid(y), 1, h => deco(h, T.deco[q])); }
    g.restore();
  }
  return { INK, el, box, line, at, FOOD, AWN, stall, foe, deco, altar, scene };
})();
