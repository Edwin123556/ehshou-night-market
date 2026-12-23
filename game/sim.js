// 讓電腦扮演普通玩家打完 12 關（不用道具），看難度曲線
const M = require('./engine.js'), RUNS = +process.argv[2] || 6;
function cover(k, x, y, r) { let n = 0; for (const p of M.track(k).paths) for (const q of p.pts) if (Math.hypot(q.x - x, q.y - y) < r) n++; return n; }
function play(k, seed, noise = .35) {
  const u = Math.min(10, Math.round((k - 1) * .7)), s = M.create(k, { dmg: u, money: u >> 1, rate: u >> 1, food: u >> 1 }); s.rs = seed * 7919 + 1; let rs = seed + 3; const R = () => (rs = (rs * 48271) % 2147483647) / 2147483647;
  const have = M.KINDS.filter(q => M.UNLOCK[q] <= k), spots = []; for (let x = 0; x < 10; x++) for (let y = 0; y < 14; y++) { const g = M.ground(s, x, y); if (g) spots.push({ x, y, g }); }
  const want = { boba: 3, chicken: 3, ice: 2, sausage: 3, tofu: 3, fish: 1, wheel: 2, claw: 1 }; let goal = null, cd = 1, maxFoes = 0;
  const choose = () => { // 想好下一步：擺新攤或升級
    const cnt = {}; s.stalls.forEach(q => cnt[q.k] = (cnt[q.k] || 0) + 1); const ups = s.stalls.filter(q => q.lv < 2 && q.k !== 'claw');
    if (s.stalls.length > 3 && ups.length && R() < .5) return { up: ups[Math.floor(R() * ups.length)] };
    const p = have.filter(q => (cnt[q] || 0) < want[q] * (1 + s.wave / 8) && (q !== 'claw' || s.stalls.length > 4) && spots.some(c => c.g === (q === 'fish' ? 2 : 1) && M.ground(s, c.x, c.y))); if (!p.length) return ups.length ? { up: ups[Math.floor(R() * ups.length)] } : null;
    const kind = s.stalls.length < 2 ? (s.stalls.length ? 'chicken' : 'boba') : p[Math.floor(R() * p.length)], r = M.STALLS[kind].range[0];
    const c = spots.filter(c => c.g === (kind === 'fish' ? 2 : 1) && M.ground(s, c.x, c.y)).map(c => ({ ...c, v: cover(k, M.mid(c.x), M.mid(c.y), r) * (1 + (R() - .5) * noise * 2) })).sort((a, b) => b.v - a.v)[0]; return c ? { kind, c } : null;
  };
  M.next(s);
  while (!s.over && s.t < 1500) {
    M.step(s, 1 / 30); s.ev.length = 0; maxFoes = Math.max(maxFoes, s.foes.length); if ((cd -= 1 / 30) > 0) continue; cd = .8;
    goal = goal || choose(); if (!goal) continue;
    if (goal.up) { if (!s.stalls.includes(goal.up) || goal.up.lv > 1) goal = null; else if (M.upgrade(s, goal.up)) goal = null; }
    else if (s.money >= M.STALLS[goal.kind].cost) { M.build(s, goal.kind, goal.c.x, goal.c.y); goal = null; }
  }
  return { win: s.over === 1, food: s.food / s.max, wave: s.wave, t: s.t, n: s.stalls.length, maxFoes, money: s.money };
}
if (require.main === module) for (const m of M.MAPS) {
  const r = Array.from({ length: RUNS }, (_, i) => play(m.k, i + 1)), a = f => r.reduce((x, y) => x + f(y), 0) / RUNS;
  console.log(m.k, m.name, 'len ' + M.track(m.k).paths.map(p => Math.round(p.len)).join('/'), 'win ' + Math.round(a(q => q.win) * 100) + '%', 'food ' + Math.round(a(q => q.food) * 100) + '%', 'wave ' + a(q => q.wave).toFixed(1) + '/' + m.waves, 'min ' + (a(q => q.t) / 60).toFixed(1), 'stalls ' + a(q => q.n).toFixed(0), 'foes ' + Math.max(...r.map(q => q.maxFoes)));
}
module.exports = { play };
