// 餓獸夜市：遊戲規則（純邏輯，不碰畫面）
// 地圖 10 x 14 格，每格 40。狀態全是可以存成 JSON 的資料。
const Market = (() => {
  const CELL = 40, COLS = 10, ROWS = 14, W = 400, H = 560, STEP = 4;

  /* ---------- 攤位 ---------- */
  // 每項數值依等級排列：[一級, 二級, 招牌]
  const STALLS = {
    boba:    { name: '珍奶攤', cost: 50,  range: [92, 98, 106],   rate: [.48, .44, .4],  dmg: [8, 15, 24],    say: '射得快，一次餵一隻', top: '招牌：一次射兩顆' },
    chicken: { name: '鹽酥雞', cost: 80,  range: [74, 80, 88],    rate: [.95, .9, .85],  dmg: [11, 20, 32],   say: '近距離一次餵三隻', top: '招牌：一次餵五隻' },
    ice:     { name: '剉冰店', cost: 70,  range: [84, 90, 98],    rate: [1.1, 1, .9],    dmg: [4, 8, 14],     say: '冰得牠們走不動', top: '招牌：偶爾直接凍住' },
    sausage: { name: '烤香腸', cost: 120, range: [170, 185, 205], rate: [1.9, 1.8, 1.65], dmg: [48, 92, 165], say: '射程最遠，不怕鐵鍋', top: '招牌：四次有一次加倍' },
    tofu:    { name: '臭豆腐', cost: 110, range: [66, 72, 80],    rate: [.5, .5, .5],    dmg: [5, 9.5, 16],   say: '香味範圍內全部餵到', top: '招牌：聞到還會變慢' },
    fish:    { name: '撈金魚', cost: 100, range: [112, 120, 132], rate: [4, 3.7, 3.4],   dmg: [12, 24, 40],   say: '只能擺水上，把牠撈回後面', top: '招牌：一次撈兩隻', water: 1 },
    wheel:   { name: '車輪餅', cost: 140, range: [100, 108, 118], rate: [3.2, 3, 2.7],   dmg: [32, 60, 100],  say: '沿路滾過去，一路餵', top: '招牌：前後各滾一個' },
    claw:    { name: '娃娃機', cost: 130, range: [62, 62, 62],    rate: [9, 9, 9],       dmg: [30, 52, 85],   say: '不餵食，每波過後進帳', top: '招牌：旁邊攤位快兩成' },
  };
  const KINDS = Object.keys(STALLS);
  const UNLOCK = { boba: 1, chicken: 1, ice: 2, sausage: 3, tofu: 4, fish: 5, wheel: 6, claw: 7 };
  const upCost = (k, lv) => Math.round(STALLS[k].cost * [.9, 1.7][lv] / 5) * 5;

  /* ---------- 餓獸 ---------- */
  const FOES = {
    nibble: { name: '小餓',   hp: 26,  v: 34, gold: 7,   eat: 1,  r: 11, say: '最常見的客人，成群結隊' },
    dash:   { name: '衝衝',   hp: 20,  v: 64, gold: 8,   eat: 1,  r: 10, say: '跑得飛快，用剉冰拖住牠' },
    wok:    { name: '鐵鍋獸', hp: 46,  v: 28, gold: 12,  eat: 1,  r: 13, armor: 7, say: '頭頂鐵鍋，擋掉小份量。用香腸或臭豆腐' },
    mochi:  { name: '麻糬',   hp: 46,  v: 32, gold: 7,   eat: 1,  r: 13, split: 2, say: '餵飽會裂成兩顆小麻糬' },
    mini:   { name: '小麻糬', hp: 17,  v: 46, gold: 3,   eat: 1,  r: 8,  say: '從麻糬裂出來的，跑得比較快' },
    drift:  { name: '飄飄',   hp: 38,  v: 40, gold: 10,  eat: 1,  r: 11, air: 1, say: '飄在半空，不怕冰，車輪餅也滾不到' },
    plump:  { name: '胖胖',   hp: 135, v: 22, gold: 18,  eat: 2,  r: 16, say: '走得慢，胃口很大' },
    cheer:  { name: '啦啦',   hp: 62,  v: 30, gold: 14,  eat: 1,  r: 12, heal: 1, say: '會讓身邊的同伴又餓起來，先餵牠' },
    king:   { name: '大胃王', hp: 780, v: 17, gold: 120, eat: 10, r: 23, boss: 1, say: '頭目。一到供桌就吃掉 10 份' },
  };
  const MEET = { nibble: 1, dash: 1, wok: 3, mochi: 4, plump: 2, drift: 6, cheer: 7 };

  /* ---------- 12 個晚上 ---------- */
  // p：路線轉折（格子座標），水：w [x1,y1,x2,y2]
  const MAPS = [
    { name: '廟口',   p: [[[2, -1], [2, 3], [7, 3], [7, 7], [2, 7], [2, 11], [7, 11]]] },
    { name: '巷仔內', p: [[[-1, 1], [8, 1], [8, 5], [1, 5], [1, 9], [8, 9], [8, 12], [4, 12]]] },
    { name: '轉角',   p: [[[5, -1], [5, 2], [1, 2], [1, 7], [4, 7], [4, 4], [8, 4], [8, 10], [2, 10], [2, 12], [6, 12]]] },
    { name: '樓梯口', p: [[[1, -1], [1, 2], [4, 2], [4, 5], [8, 5], [8, 8], [2, 8], [2, 11], [7, 11]]] },
    { name: '河邊',   p: [[[-1, 2], [4, 2], [4, 6], [1, 6], [1, 11], [7, 11]]], w: [[6, 3, 8, 7], [3, 8, 5, 9]] },
    { name: '圓環',   p: [[[1, -1], [1, 12], [8, 12], [8, 2], [3, 2], [3, 10], [6, 10], [6, 5]]] },
    { name: '雙口',   p: [[[1, -1], [1, 4], [4, 4], [4, 8], [1, 8], [1, 11], [5, 11]], [[8, -1], [8, 6], [6, 6], [6, 9], [8, 9], [8, 11], [5, 11]]] },
    { name: '橋下',   p: [[[8, -1], [8, 3], [1, 3], [1, 6], [8, 6], [8, 10], [3, 10], [3, 12], [6, 12]]], w: [[3, 4, 6, 5], [3, 8, 6, 8]] },
    { name: '長街',   p: [[[-1, 1], [8, 1], [8, 3], [1, 3], [1, 5], [8, 5], [8, 7], [1, 7], [1, 9], [8, 9], [8, 11], [3, 11]]] },
    { name: '車站前', p: [[[-1, 3], [2, 3], [2, 8], [4, 8], [4, 12], [5, 12]], [[10, 2], [5, 2], [5, 5], [8, 5], [8, 10], [6, 10], [6, 12], [5, 12]]] },
    { name: '水圳',   p: [[[2, -1], [2, 2], [7, 2], [7, 5], [2, 5], [2, 9], [6, 9], [6, 12], [3, 12]]], w: [[3, 3, 5, 4], [4, 10, 5, 11], [8, 6, 8, 9]] },
    { name: '除夕夜', p: [[[-1, 1], [3, 1], [3, 4], [1, 4], [1, 8], [4, 8], [4, 11], [5, 11]], [[10, 1], [6, 1], [6, 4], [8, 4], [8, 8], [6, 8], [6, 11], [5, 11]]] },
  ].map((m, i) => ({ k: i + 1, waves: [8, 10, 12, 12, 13, 14, 14, 15, 16, 16, 18, 20][i], money: [220, 230, 240, 250, 260, 270, 340, 300, 300, 380, 330, 420][i], ...m }));

  const NEWS = {
    1: ['第一次擺攤', '點下面的攤位，再點路邊的空地。把餓獸餵飽，牠就不會去吃供品。'],
    2: ['學會「剉冰」', '被冰到的餓獸會走很慢，擺在轉彎處最划算。'],
    3: ['學會「烤香腸」', '射程很遠，份量又大。頭戴鐵鍋的客人就靠它。'],
    4: ['學會「臭豆腐」', '香味飄到的地方全部餵得到，擺在兩條路中間最好。'],
    5: ['學會「撈金魚」', '只能擺在水上，會把餓獸撈回後面，讓牠重走一段。'],
    6: ['學會「車輪餅」', '沿著路往回滾，一整排都餵得到，但飄在空中的滾不到。'],
    7: ['兩個入口', '今晚有兩條路。「娃娃機」也開張了，每波過後會進帳。'],
  };

  /* ---------- 路線 ---------- */
  const mid = c => (c + .5) * CELL, memo = new Map();
  function track(k) { // 把轉折磨圓，每 4 單位取一點
    if (memo.has(k)) return memo.get(k);
    const m = MAPS[k - 1], road = new Set(), water = new Set();
    const paths = m.p.map(w => {
      const q = w.map(([x, y]) => ({ x: mid(x), y: mid(y) })), raw = [q[0]];
      for (let i = 1; i < q.length - 1; i++) {
        const a = q[i - 1], b = q[i], c = q[i + 1], r = 17, l1 = Math.hypot(a.x - b.x, a.y - b.y), l2 = Math.hypot(c.x - b.x, c.y - b.y);
        const s = { x: b.x + (a.x - b.x) / l1 * r, y: b.y + (a.y - b.y) / l1 * r }, e = { x: b.x + (c.x - b.x) / l2 * r, y: b.y + (c.y - b.y) / l2 * r };
        for (let j = 0; j <= 6; j++) { const t = j / 6, u = 1 - t; raw.push({ x: u * u * s.x + 2 * u * t * b.x + t * t * e.x, y: u * u * s.y + 2 * u * t * b.y + t * t * e.y }); }
      }
      raw.push(q[q.length - 1]);
      const pts = [{ ...raw[0] }]; let need = STEP;
      for (let i = 1; i < raw.length; i++) { let a = raw[i - 1]; const b = raw[i]; let l = Math.hypot(b.x - a.x, b.y - a.y); while (l >= need) { const t = need / l; a = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; pts.push(a); l = Math.hypot(b.x - a.x, b.y - a.y); need = STEP; } need -= l; }
      for (let i = 1; i < w.length; i++) { const [x1, y1] = w[i - 1], [x2, y2] = w[i], n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)); for (let j = 0; j <= n; j++) road.add((x1 + Math.sign(x2 - x1) * j) + ',' + (y1 + Math.sign(y2 - y1) * j)); }
      return { pts, len: (pts.length - 1) * STEP };
    });
    for (const [x1, y1, x2, y2] of m.w || []) for (let x = x1; x <= x2; x++) for (let y = y1; y <= y2; y++) if (!road.has(x + ',' + y)) water.add(x + ',' + y);
    const end = m.p[0][m.p[0].length - 1], deco = {}; let rs = m.k * 97; const R = () => (rs = (rs * 16807 + 11) % 2147483647) / 2147483647;
    let tries = 0, n = 0; while (n < 7 && tries++ < 300) { // 不能擺攤的擺設，只放在離路遠的角落
      const x = Math.floor(R() * COLS), y = Math.floor(R() * ROWS), key = x + ',' + y; if (road.has(key) || water.has(key) || deco[key]) continue;
      let near = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) near += road.has((x + i) + ',' + (y + j)); if (near > (tries > 180 ? 2 : 0)) continue; deco[key] = 1 + Math.floor(R() * 3); n++;
    }
    const t = { paths, road, water, deco, end: { x: mid(end[0]), y: mid(end[1]) } }; memo.set(k, t); return t;
  }
  function at(path, d) { const i = Math.max(0, Math.min(path.pts.length - 2, Math.floor(d / STEP))), a = path.pts[i], b = path.pts[i + 1], t = Math.max(0, Math.min(1, d / STEP - i)); return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, a: Math.atan2(b.y - a.y, b.x - a.x) }; }
  // 這格能不能擺：0 不行、1 地面、2 水面
  function ground(s, cx, cy) { const t = track(s.k), key = cx + ',' + cy; if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS || t.road.has(key) || t.deco[key] || s.stalls.some(q => q.cx === cx && q.cy === cy)) return 0; return t.water.has(key) ? 2 : 1; }

  /* ---------- 波次 ---------- */
  function rnd(s) { s.rs = (s.rs + 0x6D2B79F5) | 0; let t = Math.imul(s.rs ^ (s.rs >>> 15), 1 | s.rs); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const COST = { nibble: 1, dash: 1.1, wok: 1.9, mochi: 1.9, plump: 3.6, drift: 1.6, cheer: 2.4 };
  function wave(k, w) { // 同一關同一波永遠一樣，才能預告
    const r = { rs: k * 1000 + w * 37 }, list = [], two = MAPS[k - 1].p.length > 1; let t = 0;
    const pool = Object.keys(MEET).filter(f => MEET[f] <= k && (f === 'nibble' || w >= { dash: 2, wok: 3, mochi: 3, plump: 4, drift: 3, cheer: 5 }[f]));
    let left = 6 + w * 2.1 + k * .5; const groups = 1 + (w > 3) + (w > 8);
    for (let g = 0; g < groups; g++) {
      const f = w === 1 ? 'nibble' : pool[Math.floor(rnd(r) * pool.length)], n = Math.max(2, Math.round(left / groups / COST[f])), gap = f === 'dash' || f === 'nibble' ? .62 : f === 'plump' ? 1.5 : .95;
      for (let i = 0; i < n; i++) { list.push({ t: +t.toFixed(2), f, p: two ? (g + i) % 2 : 0 }); t += gap * (two ? .75 : 1); } t += 1.2;
    }
    if (w % 10 === 0 || w === MAPS[k - 1].waves) { list.push({ t, f: 'king', p: 0 }); if (k > 9 && w >= 15 && two) list.push({ t: t + 1, f: 'king', p: 1 }); }
    return list;
  }
  const HARD = [1.7, 1.95, 2.75, 3.2, 2.5, 3.7, 1.85, 2.2, 3.1, 1.75, 2.5, 2.5]; // 每關強度，由 tune.js 模擬挑出
  const tough = (k, w) => (1 + .15 * (w - 1) + .017 * (w - 1) * (w - 1)) * HARD[k - 1];

  function create(k, up = {}, endless = false) {
    const m = MAPS[k - 1], food = 20 + 2 * (up.food || 0);
    return { k, endless, t: 0, rs: k * 31 + 7, money: m.money + 25 * (up.money || 0), food, max: food, wave: 0, total: endless ? 0 : m.waves, q: [], wt: 0, rest: 0, foes: [], stalls: [], shots: [], id: 1, fed: 0, stop: 0, over: 0, ev: [], used: 0,
      mods: { dmg: 1 + .06 * (up.dmg || 0), rate: 1 + .04 * (up.rate || 0) } };
  }
  function next(s) { // 開下一波；提早開有獎金
    if (s.over || s.q.length || (s.total && s.wave >= s.total)) return false;
    if (s.rest > 0 && s.wave) { const b = Math.round(s.rest * 2); s.money += b; if (b) s.ev.push({ k: 'bonus', n: b }); }
    s.wave++; s.q = wave(s.k, s.wave); s.wt = 0; s.rest = 0; s.live = 1; s.ev.push({ k: 'wave', n: s.wave }); return true;
  }
  function build(s, k, cx, cy) {
    const g = ground(s, cx, cy), d = STALLS[k]; if (!g || (d.water ? g !== 2 : g !== 1) || s.money < d.cost) return null;
    s.money -= d.cost; const q = { id: s.id++, k, cx, cy, x: mid(cx), y: mid(cy), lv: 0, cd: .3, mode: 0, spent: d.cost, pop: 1, a: 0 }; s.stalls.push(q); s.ev.push({ k: 'build', x: q.x, y: q.y }); return q;
  }
  function upgrade(s, q) { if (q.lv > 1) return false; const c = upCost(q.k, q.lv); if (s.money < c) return false; s.money -= c; q.spent += c; q.lv++; q.pop = 1; s.ev.push({ k: 'up', x: q.x, y: q.y, top: q.lv === 2 }); return true; }
  const refund = q => Math.floor(q.spent * .7);
  function sell(s, q) { s.money += refund(q); s.stalls.splice(s.stalls.indexOf(q), 1); s.ev.push({ k: 'sell', x: q.x, y: q.y }); }

  function spawn(s, f, p, d = -12, scale) { const b = FOES[f], hp = Math.round(b.hp * (scale || tough(s.k, s.wave))); const e = { id: s.id++, f, p, d, hp, max: hp, slow: 0, st: 0, ice: 0, back: 0, x: -50, y: -50, a: 0, hit: 0, off: (rnd(s) - .5) * 10 }; s.foes.push(e); place(s, e); return e; }
  function place(s, e) { const q = at(track(s.k).paths[e.p], e.d); e.x = q.x - Math.sin(q.a) * e.off; e.y = q.y + Math.cos(q.a) * e.off; e.a = q.a; if (e.d < 0) { e.x += Math.cos(q.a) * e.d; e.y += Math.sin(q.a) * e.d; } }
  function feed(s, e, n, raw) { // 餵食；鐵鍋會擋掉小份量
    if (e.gone) return; const b = FOES[e.f], ar = raw ? 0 : (b.armor || 0) * (1 + s.wave * .08); n = Math.max(n * .25, n - ar); e.hp -= n; e.hit = 1;
    if (e.hp <= 0) {
      e.gone = 1; s.fed++; const g = Math.round(b.gold * (s.wave > 20 ? .7 : 1)); s.money += g; s.ev.push({ k: 'full', x: e.x, y: e.y, f: e.f, g });
      if (b.split) for (let i = 0; i < b.split; i++) spawn(s, 'mini', e.p, Math.max(0, e.d - 6 + i * 14));
    }
  }
  function chill(e, k, t) { if (FOES[e.f].air) return; k *= FOES[e.f].boss ? .5 : 1; if (k >= e.slow || e.st <= 0) { e.slow = k; e.st = t; } }
  function aim(s, q, range, n) {
    const r = s.foes.filter(e => !e.gone && e.d > 0 && Math.hypot(e.x - q.x, e.y - q.y) < range + FOES[e.f].r * .5);
    const len = e => track(s.k).paths[e.p].len - e.d; r.sort(q.mode === 1 ? (a, b) => b.hp - a.hp : q.mode === 2 ? (a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y) : (a, b) => len(a) - len(b));
    return r.slice(0, n);
  }
  const boost = (s, q) => s.stalls.some(c => c.k === 'claw' && c.lv === 2 && c !== q && Math.max(Math.abs(c.cx - q.cx), Math.abs(c.cy - q.cy)) <= 1) ? 1.2 : 1;

  function fire(s, q) {
    const d = STALLS[q.k], lv = q.lv, dmg = d.dmg[lv] * s.mods.dmg, range = d.range[lv], shot = (e, o) => { q.a = Math.atan2(e.y - q.y, e.x - q.x); q.kick = 1; s.shots.push({ k: q.k, x: q.x, y: q.y - 8, to: e.id, tx: e.x, ty: e.y, dmg, v: 330, lv, ...o }); };
    if (q.k === 'claw') return false;
    if (q.k === 'tofu') { const r = aim(s, q, range, 99); if (!r.length) return false; r.forEach(e => { feed(s, e, dmg, 1); if (lv === 2) chill(e, .25, .7); }); q.kick = .4; return true; }
    if (q.k === 'chicken') { const r = aim(s, q, range, lv === 2 ? 5 : 3); r.forEach(e => shot(e, { v: 290 })); if (r.length) s.ev.push({ k: 'shot', s: q.k }); return r.length > 0; }
    if (q.k === 'fish') { const r = aim(s, q, range, 99).filter(e => e.d > 40 && e.back <= 0).slice(0, lv === 2 ? 2 : 1); r.forEach(e => { q.kick = 1; e.back = [48, 68, 92][lv] * (FOES[e.f].boss ? .3 : 1); s.ev.push({ k: 'scoop', x: e.x, y: e.y, qx: q.x, qy: q.y }); feed(s, e, dmg, 1); }); return r.length > 0; }
    if (q.k === 'wheel') {
      const r = aim(s, q, range, 99).filter(e => !FOES[e.f].air)[0]; if (!r) return false; q.kick = 1; s.ev.push({ k: 'shot', s: q.k });
      const path = track(s.k).paths[r.p]; let best = 0, bd = 1e9; path.pts.forEach((p, i) => { const l = Math.hypot(p.x - q.x, p.y - q.y); if (l < bd) { bd = l; best = i * STEP; } });
      for (const dir of lv === 2 ? [-1, 1] : [r.d > best + 20 ? 1 : -1]) s.shots.push({ k: 'wheel', roll: 1, p: r.p, d: best, dir, left: 190, dmg, x: q.x, y: q.y, sx: q.x, sy: q.y, in: 0, hits: [] }); return true;
    }
    const e = aim(s, q, range, 1)[0]; if (!e) return false; s.ev.push({ k: 'shot', s: q.k });
    if (q.k === 'boba') { shot(e); if (lv === 2) { const e2 = aim(s, q, range, 2)[1] || e; shot(e2, { x: q.x + 5, y: q.y - 3 }); } }
    if (q.k === 'ice') shot(e, { v: 260 });
    if (q.k === 'sausage') { const big = lv === 2 && rnd(s) < .25; shot(e, { v: 520, dmg: dmg * (big ? 2 : 1), big }); }
    return true;
  }
  function land(s, h, e) {
    if (h.k === 'ice') { for (const f of s.foes) if (!f.gone && Math.hypot(f.x - h.x, f.y - h.y) < 30) { feed(s, f, h.dmg); chill(f, [.4, .5, .6][h.lv], 1.7); if (h.lv === 2 && !FOES[f.f].boss && !FOES[f.f].air && rnd(s) < .15) f.ice = .9; } s.ev.push({ k: 'splash', x: h.x, y: h.y }); return; }
    if (e) { feed(s, e, h.dmg, h.k === 'sausage'); s.ev.push({ k: 'bite', x: h.x, y: h.y, s: h.k, big: h.big }); }
  }

  function step(s, dt) {
    if (s.over) return; s.t += dt; s.stop = Math.max(0, s.stop - dt); const tr = track(s.k);
    if (s.q.length) { if (!s.stop) s.wt += dt; while (s.q.length && s.q[0].t <= s.wt) { const n = s.q.shift(); spawn(s, n.f, n.p); } }
    for (const e of s.foes) {
      if (e.gone) continue; const b = FOES[e.f]; e.hit = Math.max(0, e.hit - dt * 6); e.st -= dt; e.ice = Math.max(0, e.ice - dt);
      if (e.back > 0) { const m = Math.min(e.back, 260 * dt); e.back -= m; e.d = Math.max(4, e.d - m); }
      else if (!s.stop && !e.ice) e.d += b.v * (e.st > 0 ? 1 - e.slow : 1) * dt;
      if (b.heal && !s.stop) for (const o of s.foes) if (o !== e && !o.gone && Math.hypot(o.x - e.x, o.y - e.y) < 54) o.hp = Math.min(o.max, o.hp + o.max * .035 * dt);
      place(s, e);
      if (e.d >= tr.paths[e.p].len - 14) { e.gone = 1; s.food = Math.max(0, s.food - b.eat); s.ev.push({ k: 'eat', x: e.x, y: e.y, n: b.eat }); if (!s.food) { s.over = 2; return; } }
    }
    for (const q of s.stalls) { q.pop = Math.max(0, q.pop - dt * 3); q.kick = Math.max(0, (q.kick || 0) - dt * 5); q.cd -= dt * s.mods.rate * boost(s, q); if (q.cd <= 0) q.cd = fire(s, q) ? STALLS[q.k].rate[q.lv] : .08; }
    const by = new Map(s.foes.map(e => [e.id, e]));
    for (const h of s.shots) {
      if (h.roll) { // 車輪餅沿路滾
        if (h.in < 1) { h.in = Math.min(1, h.in + dt * 5); const p = at(tr.paths[h.p], h.d); h.x = h.sx + (p.x - h.sx) * h.in; h.y = h.sy + (p.y - h.sy) * h.in; continue; }
        const m = 130 * dt; h.d += m * h.dir; h.left -= m; const p = at(tr.paths[h.p], h.d); h.x = p.x; h.y = p.y; if (h.left <= 0 || h.d < 0 || h.d > tr.paths[h.p].len - 10) h.gone = 1;
        for (const e of s.foes) if (!e.gone && !FOES[e.f].air && !h.hits.includes(e.id) && Math.hypot(e.x - h.x, e.y - h.y) < 17 + FOES[e.f].r * .5) { h.hits.push(e.id); feed(s, e, h.dmg); s.ev.push({ k: 'bite', x: e.x, y: e.y, s: 'wheel' }); }
        continue;
      }
      const e = by.get(h.to); if (e && !e.gone) { h.tx = e.x; h.ty = e.y; } const l = Math.hypot(h.tx - h.x, h.ty - h.y), m = h.v * dt;
      if (l <= m + 3) { h.x = h.tx; h.y = h.ty; h.gone = 1; land(s, h, e && !e.gone ? e : null); } else { h.x += (h.tx - h.x) / l * m; h.y += (h.ty - h.y) / l * m; }
    }
    s.foes = s.foes.filter(e => !e.gone); s.shots = s.shots.filter(h => !h.gone);
    if (s.live && !s.q.length && !s.foes.length) {
      s.live = 0; let inc = 18 + s.wave * 2; for (const q of s.stalls) if (q.k === 'claw') { const n = STALLS.claw.dmg[q.lv]; inc += n; s.ev.push({ k: 'coin', x: q.x, y: q.y, g: n }); q.kick = 1; } s.money += inc; s.ev.push({ k: 'clear', n: inc });
      if (s.total && s.wave >= s.total) { s.over = 1; return; } s.rest = 14;
    }
    if (s.rest > 0) { s.rest -= dt; if (s.rest <= 0) { s.rest = 0; next(s); } }
  }

  /* ---------- 四種道具：不限次數、沒有冷卻 ---------- */
  const ITEMS = {
    cash:  s => { s.money += 200; },
    stop:  s => { s.stop = 5; },
    feast: s => { for (const e of s.foes.slice()) if (e.d > -5) feed(s, e, 40 + e.max * (FOES[e.f].boss ? .15 : .5), 1); s.foes = s.foes.filter(e => !e.gone); },
    offer: s => { s.food = Math.min(99, s.food + 5); },
  };
  const item = (s, k) => { if (s.over) return; s.used++; ITEMS[k](s); s.ev.push({ k: 'item', id: k }); };

  return { HARD, CELL, COLS, ROWS, W, H, STALLS, KINDS, UNLOCK, FOES, MEET, MAPS, NEWS, upCost, refund, track, at, ground, wave, create, next, build, upgrade, sell, step, item, spawn, mid };
})();
if (typeof module !== 'undefined') module.exports = Market;
