{
const $ = i => document.getElementById(i), M = Market, A = Art, app = $('app'), cv = $('c'), ctx = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const { STALLS, FOES, KINDS } = M;

/* ---------- 存檔 ---------- */
const KEY = 'ehshou.v1', RUN = 'ehshou.run';
let save = { stars: [], rep: 0, up: { dmg: 0, rate: 0, money: 0, food: 0 }, seen: {}, best: [], mute: false };
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && Array.isArray(o.stars)) save = { ...save, ...o, up: { ...save.up, ...o.up } }; } catch (e) {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
const stash = () => { try { if (s && !s.over && s.wave) localStorage.setItem(RUN, JSON.stringify({ ...s, ev: [] })); } catch (e) {} };
const drop = () => { try { localStorage.removeItem(RUN); } catch (e) {} };
const stashed = () => { try { const o = JSON.parse(localStorage.getItem(RUN)); return o && M.MAPS[o.k - 1] && Array.isArray(o.foes) && Array.isArray(o.stalls) && !o.over ? o : null; } catch (e) { return null; } };
const reached = () => { let n = 1; while (n < 12 && save.stars[n - 1] > 0) n++; return n; };

/* ---------- 聲音：全部即時合成 ---------- */
let ac = null, out = null, noise = null, beat = 0, bar = 0, nextT = 0, riff = [];
function wake() { if (!ac) try { ac = new (window.AudioContext || webkitAudioContext)(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) {} ac?.resume?.(); }
function tone(f, t, len, vol, type = 'triangle', to) { if (!ac || save.mute) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02); }
function hiss(t, len, vol, hz) { if (!ac || save.mute) return; const b = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); b.buffer = noise; f.type = 'bandpass'; f.frequency.value = hz; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); b.connect(f).connect(g).connect(out); b.start(t); b.stop(t + len); }
const N5 = [262, 294, 330, 392, 440, 523, 587, 659, 784], quiet = {};
function sfx(k) {
  if (!ac || save.mute) return; const t = ac.currentTime; if (t < (quiet[k] || 0)) return; quiet[k] = t + ({ boba: .09, bite: .07, full: .06, chicken: .15 }[k] || .05); const run = (a, d, l, v, m = 1, y) => a.forEach((n, i) => tone(N5[n] * m, t + i * d, l, v, y));
  if (k === 'boba') tone(720, t, .06, .05, 'sine', 420); if (k === 'chicken') hiss(t, .09, .08, 3200); if (k === 'ice') tone(1500, t, .12, .05, 'sine', 2100); if (k === 'sausage') { tone(190, t, .16, .16, 'square', 70); hiss(t, .1, .1, 900); } if (k === 'wheel') tone(150, t, .3, .14, 'triangle', 230);
  if (k === 'bite') tone(330 + Math.random() * 120, t, .05, .035, 'square'); if (k === 'full') run([4, 7], .05, .14, .08); if (k === 'scoop') tone(300, t, .25, .12, 'sine', 900); if (k === 'eat') { tone(200, t, .3, .22, 'sawtooth', 80); }
  if (k === 'build') { tone(180, t, .12, .2, 'triangle', 120); hiss(t, .06, .12, 1500); } if (k === 'up') run([3, 5, 7], .06, .25, .14); if (k === 'sell') run([5, 7], .06, .15, .12, 1.5); if (k === 'wave') { tone(98, t, .7, .22, 'triangle', 92); tone(147, t + .03, .6, .12); } if (k === 'coin') run([7, 8], .06, .2, .09, 1.5, 'sine');
  if (k === 'item') run([2, 4, 5, 7], .04, .4, .12, 1, 'sine'); if (k === 'win') run([0, 2, 3, 5, 7, 8], .1, .6, .2); if (k === 'lose') run([4, 3, 1, 0], .2, .7, .2, .5); if (k === 'tap') tone(520, t, .05, .08, 'sine'); if (k === 'no') tone(170, t, .12, .1, 'square', 130);
}
function music() { // 每四小節重新編一段，不會重複同一首
  if (!ac || save.mute || document.hidden) return; const t = ac.currentTime, q = .27; if (nextT < t) nextT = t + .05;
  while (nextT < t + .4) {
    const i = beat % 8; if (i === 0) { if (bar % 4 === 0) { let p = 3; riff = Array.from({ length: 8 }, () => { p = Math.max(0, Math.min(8, p + Math.floor(Math.random() * 5) - 2)); return Math.random() < .3 ? -1 : p; }); } bar++; }
    if (i % 4 === 0) tone([131, 98, 110, 98][bar % 4], nextT, .32, .1); if (i % 4 === 2) hiss(nextT, .05, .03, 6000); let n = riff[(i + (bar % 2 ? 0 : 3)) % 8]; if (n >= 0) tone(N5[n], nextT, .22, .04, 'triangle'); beat++; nextT += q;
  }
}
setInterval(music, 150); addEventListener('pointerdown', wake, true);

/* ---------- 版面與圖塊 ---------- */
let sat = 0, dpr = 1, k = 1, ox = 0, oy = 0, S = 1, cw = 0, ch = 0, bg = null, bgK = 0; const cache = new Map(), pics = new Map();
function fit() {
  cw = app.clientWidth; ch = app.clientHeight; dpr = Math.min(2.5, devicePixelRatio || 1); cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  const top = $('hud').hidden ? 70 + sat : $('hud').offsetHeight + 2, bot = $('dock').hidden ? 180 : $('dock').offsetHeight; k = Math.min(cw / M.W, (ch - top - bot) / M.H); ox = (cw - M.W * k) / 2; oy = top + (ch - top - bot - M.H * k) / 2; S = k * dpr; cache.clear(); bg = null;
  $('next').style.top = $('tip').style.top = top + 8 + 'px'; $('toast').style.bottom = bot + 10 + 'px';
}
function spr(key, l, t, w, h, fn, m = 1) { let c = cache.get(key); if (c) return c; c = document.createElement('canvas'); c.width = Math.ceil(w * S * m); c.height = Math.ceil(h * S * m); const g = c.getContext('2d'); g.scale(S * m, S * m); g.translate(-l, -t); fn(g); c.b = [l, t, w, h]; cache.set(key, c); return c; }
const put = (c, x, y, m = 1) => ctx.drawImage(c, x + c.b[0] * m, y + c.b[1] * m, c.b[2] * m, c.b[3] * m);
const field = () => ctx.setTransform(S, 0, 0, S, ox * dpr, oy * dpr);
function pic(key, fn) { let u = pics.get(key); if (u) return u; const c = document.createElement('canvas'); c.width = c.height = 180; const g = c.getContext('2d'); g.translate(90, 90); fn(g); u = c.toDataURL(); pics.set(key, u); return u; }
const stallPic = (q, lv = 0) => pic('s' + q + lv, g => { g.scale(3.5, 3.5); g.translate(0, lv === 2 ? 6 : 4); A.stall(g, q, lv); });
const foodPic = q => pic('d' + q, g => { g.scale(6, 6); g.translate(0, 1.5); A.FOOD[q](g); });
const foePic = f => pic('f' + f, g => { const m = { king: 2.6, plump: 4, mini: 5.4, wok: 4.8 }[f] || 5; g.scale(m, m); g.translate(0, { king: 27, plump: 15, wok: 13.5, mini: 6, drift: 15, dash: 13 }[f] || 12); A.foe(g, f, 0); });

/* ---------- 遊戲流程 ---------- */
let s = null, held = true, rate = 1, fx = [], pick = null, sel = 0, cell = null, ptr = null, clock = 0, last = 0, acc = 0, shown = 0, toastT = 0, tipT = 0, shake = 0, tips = [];
const ITEM = {
  cash:  ['紅包', '+200 元', '<rect x="4" y="2.5" width="16" height="19" rx="2.5" fill="#d93a2f"/><path d="M4 8c5 4 11 4 16 0" fill="none" stroke="#96231b" stroke-width="1.8"/><circle cx="12" cy="12" r="3.6" fill="#ffe08a"/>'],
  stop:  ['定身', '全部定住 5 秒', '<circle cx="12" cy="13" r="9" fill="#fff7e6" stroke="#33202b" stroke-width="2.4"/><path d="M12 8v5l3.5 2M9 1.800h6" fill="none" stroke="#33202b" stroke-width="2.4" stroke-linecap="round"/>'],
  feast: ['辦桌', '場上全部餵一大口', '<ellipse cx="12" cy="17" rx="10.5" ry="4" fill="#d93a2f"/><path d="M4 15a8 8 0 0 1 16 0z" fill="#fff7e6" stroke="#33202b" stroke-width="1.8"/><circle cx="12" cy="5.5" r="1.9" fill="#33202b"/>'],
  offer: ['補供品', '供品 +5', '<circle cx="8" cy="16" r="5.5" fill="#ff8a3c"/><circle cx="16" cy="16" r="5.5" fill="#d93a2f"/><circle cx="12" cy="8.5" r="5.5" fill="#ffb01f"/><path d="M12 4c0-2 1.5-3 4-3-.800 2-2 3-4 3z" fill="#4f9a4a"/>'],
};
$('items').innerHTML = Object.entries(ITEM).map(([i, [n, , g]]) => `<button class="it" id="it-${i}"><svg viewBox="0 0 24 24">${g}</svg>${n}</button>`).join('');
for (const i in ITEM) $('it-' + i).onclick = () => { if (s && !held && !s.over) M.item(s, i); };
$('shop').innerHTML = KINDS.map(q => `<button class="st" id="st-${q}" data-q="${q}"><img alt="" src="${foodPic(q)}"><span><i style="font-style:normal"></i><b></b></span></button>`).join('');

const ALL = ['home', 'map', 'ups', 'book', 'veil', 'hud', 'dock'], show = (...id) => { for (const n of ALL) $(n).hidden = !id.includes(n); $('next').hidden = $('tip').hidden = $('toast').hidden = true; fit(); };
function toast(t, ms = 1900) { $('toast').textContent = t; $('toast').hidden = false; toastT = performance.now() + ms; }
function home() { s = null; held = true; show('home'); const n = reached(), st = save.stars.reduce((a, b) => a + (b || 0), 0), o = stashed(); $('go').textContent = st ? `第 ${n} 晚　${M.MAPS[n - 1].name}` : '開始擺攤'; $('cont').hidden = !o; if (o) $('cont').textContent = `接著玩${M.MAPS[o.k - 1].name}第 ${o.wave} 波`; $('prog').textContent = st ? `口碑星 ${st} / 36` : ''; $('snd').textContent = '聲音：' + (save.mute ? '關' : '開'); }
function begin(state) {
  s = state; fx = []; pick = null; sel = 0; cell = null; ptr = null; acc = 0; tips = []; shake = 0; held = false; show('hud', 'dock'); panel();
  for (const q of KINDS) { const b = $('st-' + q), ok = M.UNLOCK[q] <= Math.max(s.k, reached()); b.classList.toggle('lock', !ok); b.querySelector('i').textContent = STALLS[q].name; b.querySelector('b').textContent = ok ? STALLS[q].cost : `第${M.UNLOCK[q]}晚`; } hud();
}
const open = q => M.UNLOCK[q] <= Math.max(s.k, reached());
function start(n, endless = false) { drop(); begin(M.create(n, save.up, endless)); const w = M.NEWS[n]; if (w && !save.stars[n - 1] && !endless) news(n, w); }
function card(html) { held = true; $('card').innerHTML = html; $('veil').hidden = false; }
const shut = () => { $('veil').hidden = true; held = false; };
function news(n, [a, b]) { const q = { 1: 'boba', 2: 'ice', 3: 'sausage', 4: 'tofu', 5: 'fish', 6: 'wheel', 7: 'claw' }[n]; card(`<img class="art" alt="" src="${stallPic(q, 1)}"><h2>${a}</h2><p>${b}</p><button class="big" id="ok">知道了</button>`); $('ok').onclick = () => { sfx('tap'); shut(); }; }
function pauseBox() {
  if (!s || s.over || held) return; stash(); pick = null; panel();
  card(`<h2>休息一下</h2><button class="big" id="p1">繼續擺攤</button><div class="row"><button class="alt" id="p2">重來</button><button class="alt" id="p3">離開</button></div><button class="alt" id="p4">聲音：${save.mute ? '關' : '開'}</button>`);
  $('p1').onclick = shut; $('p2').onclick = () => start(s.k, s.endless); $('p3').onclick = home; $('p4').onclick = e => { save.mute = !save.mute; keep(); e.target.textContent = '聲音：' + (save.mute ? '關' : '開'); };
}
function finish() {
  const win = s.over === 1, n = s.k; let st = 0, got = 3, note; drop();
  if (win) { st = s.food >= s.max * .9 ? 3 : s.food >= s.max * .5 ? 2 : 1; const old = save.stars[n - 1] | 0; got = 8 + Math.max(0, st - old) * 15; for (let i = 0; i < n; i++) save.stars[i] = save.stars[i] | 0; save.stars[n - 1] = Math.max(old, st); note = `餵飽 ${s.fed} 隻，供品剩 ${s.food} 份` + (st < 3 ? `。留住 ${Math.ceil(s.max * .9)} 份就有三顆星` : ''); }
  else if (s.endless) { const old = save.best[n - 1] | 0; save.best[n - 1] = Math.max(old, s.wave); got = 3 + Math.floor(s.wave * 1.2); note = `撐到第 ${s.wave} 波，餵飽 ${s.fed} 隻` + (s.wave > old ? '，新紀錄！' : `。最高紀錄第 ${old} 波`); }
  else note = `撐到第 ${s.wave} 波。試試把攤位集中在轉彎處，再升級幾個。`;
  save.rep += got; keep(); sfx(win ? 'win' : 'lose'); const next = win && n < 12;
  const lamp = y => `<svg viewBox="-20 -24 40 48" width="58" height="70"><path d="M0-22v6M0 17v5" stroke="#33202b" stroke-width="2"/><ellipse rx="16" ry="15" fill="${y ? '#e8372b' : '#e3cba6'}"/><path d="M-6-14q-5 14 0 28M6-14q5 14 0 28" fill="none" stroke="${y ? '#a3221a' : '#cdb088'}" stroke-width="1.8"/><rect x="-7" y="-18" width="14" height="4.5" rx="1.5" fill="${y ? '#ffc233' : '#cdb088'}"/><rect x="-7" y="13.5" width="14" height="4.5" rx="1.5" fill="${y ? '#ffc233' : '#cdb088'}"/></svg>`;
  card(`${win ? `<div role="img" aria-label="${st} 顆星" style="display:flex;justify-content:center;gap:6px">${[1, 2, 3].map(i => lamp(i <= st)).join('')}</div>` : `<img class="art" alt="" src="${foePic('king')}">`}<h2>${win ? (n === 12 ? '十二個晚上，全部收工' : '收攤，生意真好') : '供品被吃光了'}</h2><p>${note}</p><div class="rep">+${got}</div><button class="big" id="e1">${next ? '下一晚' : win ? '回首頁' : '再試一次'}</button><div class="row">${win ? '<button class="alt" id="e2">重玩</button>' : ''}<button class="alt" id="e3">強化</button><button class="alt" id="e4">選晚上</button></div>`);
  const [nk, ne] = [s.k, s.endless]; $('e1').onclick = () => next ? start(nk + 1) : win ? home() : start(nk, ne); if ($('e2')) $('e2').onclick = () => start(nk, ne); $('e3').onclick = () => { s = null; shop(); }; $('e4').onclick = () => { s = null; pickMap(); };
}
function pickMap() {
  held = true; s = null; const r = reached(); $('lvs').innerHTML = M.MAPS.map(m => { const st = save.stars[m.k - 1] | 0, T = M.track(m.k), lock = m.k > r;
    const w = [...T.water].map(q => { const [x, y] = q.split(','); return `<rect x="${x * 40 - 1}" y="${y * 40 - 1}" width="42" height="42" fill="#1f97a3"/>`; }).join(''), p = T.paths.map(p => { const d = p.pts.filter((_, i) => i % 4 === 0 || i === p.pts.length - 1).map(q => q.x.toFixed(0) + ' ' + q.y.toFixed(0)).join('L'); return `<path d="M${d}" stroke="#f3dcb6" stroke-width="38"/><path d="M${d}" stroke="#5d4653" stroke-width="30"/>`; }).join('');
    return `<div class="lv ${lock ? 'lock' : ''}"><button class="m" data-k="${m.k}" ${lock ? 'disabled' : ''} aria-label="第 ${m.k} 晚 ${m.name}，${st} 顆星"><svg class="map" viewBox="-60 0 520 560" preserveAspectRatio="xMidYMid meet">${w}<g fill="none" stroke-linecap="round" stroke-linejoin="round">${p}</g><circle cx="${T.end.x}" cy="${T.end.y}" r="26" fill="#d93a2f" stroke="#fff7e6" stroke-width="8"/></svg><span class="n"><span>${m.k} ${m.name}</span><span>${[1, 2, 3].map(i => `<i class="${i <= st ? 'y' : ''}"></i>`).join('')}</span></span></button>${st ? `<button class="en" data-e="${m.k}">無盡${save.best[m.k - 1] ? `　最高 ${save.best[m.k - 1]} 波` : '模式'}</button>` : ''}</div>`; }).join('');
  show('map'); $('lvs').children[r - 1].scrollIntoView({ block: 'center' });
}
$('lvs').onclick = e => { const b = e.target.closest('[data-k],[data-e]'); if (!b || b.disabled) return; sfx('tap'); b.dataset.k ? start(+b.dataset.k) : start(+b.dataset.e, true); };
const UPS = { dmg: ['份量', n => `每口多餵 ${n * 6}%`], rate: ['手腳', n => `出餐快 ${n * 4}%`], money: ['本錢', n => `開局多 ${n * 25} 元`], food: ['供品', n => `供品多 ${n * 2} 份`] }, price = n => 10 + n * 8;
function shop() { s = null; held = true; $('rep').textContent = save.rep; $('upl').innerHTML = Object.entries(UPS).map(([i, [a, f]]) => { const n = save.up[i] | 0, c = price(n); return `<div class="up"><b>${a}</b><p>${n ? '' : '下一級：'}${f(n || 1)}</p><div class="lvl">${Array.from({ length: 10 }, (_, j) => `<i class="${j < n ? 'y' : ''}"></i>`).join('')}</div><button id="buy-${i}" data-u="${i}" ${n > 9 || save.rep < c ? 'disabled' : ''}>${n > 9 ? '滿級' : `<span class="rep">${c}</span>`}</button></div>`; }).join(''); show('ups'); }
$('upl').onclick = e => { const b = e.target.closest('[data-u]'); if (!b || b.disabled) return; const i = b.dataset.u, c = price(save.up[i]); if (save.rep < c || save.up[i] > 9) return; save.rep -= c; save.up[i]++; keep(); sfx('up'); shop(); };
function book() { $('bk').innerHTML = `<h3>攤位</h3><div class="li">${KINDS.map(q => `<div class="al"><img alt="" src="${stallPic(q)}"><div><b>${STALLS[q].name}</b><p>${STALLS[q].say}。${STALLS[q].top}</p></div></div>`).join('')}</div><h3>餓獸</h3><div class="li">${Object.entries(FOES).map(([f, b]) => `<div class="al"><img alt="" src="${foePic(f)}"><div><b>${b.name}</b><p>${b.say}</p></div></div>`).join('')}</div>`; show('book'); $('bk').scrollTop = 0; }
$('go').onclick = () => { sfx('tap'); start(reached()); }; $('cont').onclick = () => { const o = stashed(); if (o) { begin(o); pauseBox(); } }; $('toMap').onclick = pickMap; $('toUp').onclick = shop; $('toBook').onclick = book; $('snd').onclick = () => { save.mute = !save.mute; keep(); home(); sfx('tap'); };
document.querySelectorAll('[data-home]').forEach(b => b.onclick = home); $('pause').onclick = pauseBox; $('fast').onclick = () => { rate = rate % 3 + 1; $('fast').textContent = rate + '×'; }; $('next').onclick = () => { if (s && !held) M.next(s); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { stash(); pauseBox(); ac?.suspend?.(); } else ac?.resume?.(); });
addEventListener('keydown', e => { if (e.key === ' ' && e.target.closest?.('button')) return; if (e.key === ' ' || e.key === 'Escape') { e.preventDefault(); pauseBox(); } });

/* ---------- 擺攤：先選攤位再點空地、先點空地再選攤位，或直接拖過去 ---------- */
const chosen = () => s?.stalls.find(q => q.id === sel);
function panel() {
  const q = s && chosen(); $('panel').hidden = !q; $('shop').hidden = !!q; if (!q) return; const d = STALLS[q.k], c = q.lv < 2 ? M.upCost(q.k, q.lv) : 0, v = a => +(a[q.lv]).toFixed(0), to = a => q.lv < 2 ? ` → ${+(a[q.lv + 1]).toFixed(0)}` : '';
  $('panel').innerHTML = `<img alt="" src="${stallPic(q.k, q.lv)}"><div><h3>${d.name}　${['一級', '二級', '招牌'][q.lv]}</h3><p>${q.k === 'claw' ? '每波進帳' : '份量'} ${v(d.dmg)}${to(d.dmg)}${q.k === 'claw' ? '' : `　射程 ${v(d.range)}${to(d.range)}`}<br>${q.lv === 1 ? '下一級' : ''}${q.lv ? d.top : d.say}</p></div><button id="px" aria-label="關閉">×</button><div class="bt"><button class="go" id="pu" ${c && s.money >= c ? '' : 'disabled'}>${c ? `升級 ${c}` : '已是招牌'}</button>${['claw', 'tofu'].includes(q.k) ? '<button disabled>不用瞄準</button>' : `<button id="pm">${['先餵最前面', '先餵最餓的', '先餵最近的'][q.mode]}</button>`}<button id="ps">收攤 +${M.refund(q)}</button></div>`;
  $('px').onclick = () => { sel = 0; panel(); }; $('pu').onclick = () => { if (M.upgrade(s, q)) { if (q.lv === 2) toast(d.top); panel(); } }; if ($('pm')) $('pm').onclick = () => { q.mode = (q.mode + 1) % 3; sfx('tap'); panel(); }; $('ps').onclick = () => { M.sell(s, q); sel = 0; panel(); };
}
function choose(q) { // 點了攤位卡
  if (!s || held) return; if (!open(q)) { toast(`第 ${M.UNLOCK[q]} 晚學會`); sfx('no'); return; } const d = STALLS[q]; if (s.money < d.cost) { toast(`還差 ${d.cost - Math.floor(s.money)} 元`); sfx('no'); return; }
  if (cell && M.ground(s, cell.x, cell.y) === (d.water ? 2 : 1)) { M.build(s, q, cell.x, cell.y); cell = null; pick = null; return; } if (cell && d.water) toast('撈金魚只能擺在水上'); cell = null; pick = pick === q ? null : q; sfx('tap'); if (pick) toast(`${d.name}：${d.say}`, 2600);
}
function lay(p) { const g = M.ground(s, p.x, p.y), d = STALLS[pick]; if (!g || g !== (d.water ? 2 : 1)) { toast(d.water ? '撈金魚只能擺在水上' : g === 2 ? '水上只能擺撈金魚' : '這裡不能擺'); sfx('no'); return false; } if (s.money < d.cost) { toast(`還差 ${d.cost - Math.floor(s.money)} 元`); return false; } M.build(s, pick, p.x, p.y); if (s.money < d.cost) pick = null; return true; }
const where = (e, up = 0) => { const b = cv.getBoundingClientRect(), x = (e.clientX - b.left - ox) / k, y = (e.clientY - b.top - oy - up) / k; return { px: x, py: y, x: Math.floor(x / M.CELL), y: Math.floor(y / M.CELL) }; };
cv.addEventListener('pointerdown', e => { if (!s || held || s.over) return; e.preventDefault(); ptr = where(e); if (pick) try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
cv.addEventListener('pointermove', e => { if (ptr && pick) ptr = where(e); });
cv.addEventListener('pointerup', e => {
  if (!ptr || !s || held) { ptr = null; return; } const p = where(e); ptr = null; const q = s.stalls.find(q => q.cx === p.x && q.cy === p.y);
  if (q) { pick = null; cell = null; sel = sel === q.id ? 0 : q.id; sfx('tap'); panel(); return; } if (sel) { sel = 0; panel(); } if (pick) { lay(p); return; }
  const f = s.foes.find(f => Math.hypot(f.x - p.px, f.y - 8 - p.py) < FOES[f.f].r + 8); if (f) { toast(`${FOES[f.f].name}：${FOES[f.f].say}`, 2600); return; }
  if (M.ground(s, p.x, p.y)) { cell = cell && cell.x === p.x && cell.y === p.y ? null : { x: p.x, y: p.y }; if (cell) { sfx('tap'); toast('選一個攤位擺在這裡'); } } else cell = null;
});
cv.addEventListener('pointercancel', () => ptr = null); cv.addEventListener('contextmenu', e => e.preventDefault());
let drag = null; // 從卡片拖到地圖
for (const b of $('shop').children) {
  b.onclick = () => { if (b.skip) { b.skip = false; return; } choose(b.dataset.q); };
  b.addEventListener('pointerdown', e => { if (!s || held) return; b.skip = false; drag = { q: b.dataset.q, y: e.clientY, x: e.clientX, on: false }; try { b.setPointerCapture(e.pointerId); } catch (x) {} });
  b.addEventListener('pointermove', e => { if (!drag) return; if (!drag.on && drag.y - e.clientY > 14) { if (!open(drag.q) || s.money < STALLS[drag.q].cost) { drag = null; b.skip = true; choose(b.dataset.q); return; } drag.on = true; pick = drag.q; cell = null; } if (drag.on) ptr = where(e, 34); });
  const end = e => { if (!drag) return; const d = drag; drag = null; if (d.on) { b.skip = true; setTimeout(() => b.skip = false, 60); const p = where(e, 34); ptr = null; if (e.type === 'pointerup' && p.py < M.H) lay(p); pick = null; } };
  b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
}

/* ---------- 畫面 ---------- */
const spark = (x, y, c, n, v = 40) => { if (fx.length > 220) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, q = v * (.4 + Math.random()); fx.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, l: 1, c, z: 1.2 + Math.random() * 1.8 }); } }, word = (t, x, y, c = '#fff7e6', z = 15, l = 1.1) => fx.push({ txt: t, x, y, vx: 0, vy: -20, l, c, z });
const COLOR = { boba: '#3a1f16', chicken: '#e59a3e', sausage: '#e4634c', ice: '#dff6ff', wheel: '#f2bd6c' };
function hear() {
  for (const e of s.ev) {
    if (e.k === 'shot') sfx(e.s); if (e.k === 'bite') { spark(e.x, e.y - 8, COLOR[e.s] || '#fff', e.big ? 9 : 2, 45); if (e.big) word('加倍！', e.x, e.y - 24, '#ffd95a', 14); sfx('bite'); }
    if (e.k === 'splash') { spark(e.x, e.y, '#dff6ff', 6, 55); sfx('ice'); } if (e.k === 'full') { fx.push({ foe: e.f, x: e.x, y: e.y, vx: 0, vy: -26, l: 1 }); word('+' + e.g, e.x + 12, e.y - 18, '#ffd95a', 14); spark(e.x, e.y - 8, '#ff6d7f', 5, 45); sfx('full'); }
    if (e.k === 'eat') { word('−' + e.n, e.x, e.y - 26, '#ff5a4a', 24, 1.4); shake = calm ? 0 : .35; sfx('eat'); navigator.vibrate?.(40); } if (e.k === 'scoop') { fx.push({ net: 1, x: e.qx, y: e.qy, tx: e.x, ty: e.y, l: .7 }); spark(e.x, e.y, '#9fe8ee', 8, 60); sfx('scoop'); }
    if (e.k === 'build' || e.k === 'up') { if (e.k === 'build') toastT = 0; spark(e.x, e.y, e.k === 'up' ? '#ffd95a' : '#fff1d6', 12, 70); sfx(e.k); navigator.vibrate?.(12); } if (e.k === 'sell') sfx('sell'); if (e.k === 'coin') { word('+' + e.g, e.x, e.y - 22, '#ffd95a'); sfx('coin'); }
    if (e.k === 'bonus') word(`提早獎金 +${e.n}`, 200, 90, '#ffd95a', 18, 1.6); if (e.k === 'clear') { if (!s.over) toast(`第 ${s.wave} 波餵飽，進帳 ${e.n} 元`); stash(); }
    if (e.k === 'wave') { word(`第 ${e.n} 波`, 200, 250, '#fff7e6', 38, 1.5); sfx('wave'); for (const f of new Set(s.q.map(q => q.f))) if (!save.seen[f]) { save.seen[f] = 1; tips.push(f); } keep(); }
    if (e.k === 'item') { word(ITEM[e.id][1], 200, 500, '#fff7e6', 20, 1.3); sfx('item'); navigator.vibrate?.(10); if (e.id === 'cash') spark(200, 510, '#ffd95a', 14, 120); if (e.id === 'offer') { const t = M.track(s.k).end; spark(t.x, t.y - 10, '#ff8a3c', 14, 70); } if (e.id === 'feast') s.foes.forEach(f => spark(f.x, f.y - 8, '#e59a3e', 5, 60)); }
  }
  s.ev.length = 0;
}
function text(t, x, y, z, c) { ctx.font = `600 ${z}px "Baloo 2","LXGW Marker Gothic","Noto Sans TC",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#33202b'; ctx.lineWidth = z * .28; ctx.strokeText(t, x, y); ctx.fillStyle = c; ctx.fillText(t, x, y); }
function ring(x, y, r, ok = true) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = ok ? '#fff7e633' : '#d93a2f33'; ctx.fill(); ctx.strokeStyle = ok ? '#fff7e6' : '#d93a2f'; ctx.lineWidth = 2.4; ctx.setLineDash([7, 6]); ctx.stroke(); ctx.setLineDash([]); }
function drawFoe(e) {
  const b = FOES[e.f], still = s.stop || e.ice, fr = still || calm ? 0 : Math.floor((clock * b.v / 13 + e.id * .37) % 1 * 8), big = e.f === 'king', c = spr('f' + e.f + fr, big ? -32 : -21, big ? -64 : -36, big ? 64 : 42, big ? 72 : 43, g => A.foe(g, e.f, fr / 8)), sh = still && s.stop ? 0 : e.hit * Math.sin(clock * 60) * 1.2; put(c, e.x + sh, e.y + 6);
  const h = big ? 60 : { plump: 40, wok: 31, dash: 34, mini: 18, drift: 37 }[e.f] || 30;
  if (e.ice || (e.st > 0 && e.slow) || s.stop) { ctx.globalAlpha = e.ice || s.stop ? .55 : .32; A.el(ctx, e.x, e.y - h * .3, b.r + 3, h * .46, s.stop && !e.ice ? '#ffe9a8' : '#bfeaff'); ctx.globalAlpha = 1; }
  if (e.hp < e.max || big) { const w = big ? 44 : 22, y = e.y - h - 1; A.box(ctx, e.x - w / 2 - 1.5, y - 1.5, w + 3, big ? 8 : 6, 3, '#33202b'); A.box(ctx, e.x - w / 2, y, Math.max(2, w * (1 - e.hp / e.max)), big ? 5 : 3, 1.5, '#8be05a'); }
}
function drawStall(q) {
  const m = 1 + .2 * q.pop + .07 * (q.kick || 0), fishy = q.k === 'fish', c = spr('s' + q.k + q.lv, -24, -34, 48, 56, g => A.stall(g, q.k, q.lv)); put(c, q.x, q.y + (fishy && !calm ? Math.sin(clock * 2 + q.id) * 1.2 : 0) + 3 * (m - 1) * 10, m);
}
function drawGame() {
  const T = M.track(s.k), t = clock;
  if (pick || cell) { const w = pick && STALLS[pick].water; for (let y = 0; y < M.ROWS; y++) for (let x = 0; x < M.COLS; x++) { const g = M.ground(s, x, y); if (cell ? cell.x === x && cell.y === y : g === (w ? 2 : 1)) A.box(ctx, x * 40 + 4, y * 40 + 4, 32, 32, 8, cell ? '#fff7e6cc' : '#fff7e673'); } if (cell) { ctx.strokeStyle = '#d93a2f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(cell.x * 40 + 3, cell.y * 40 + 3, 34, 34, 8); ctx.stroke(); } }
  for (const q of s.stalls) if (q.k === 'tofu') { const r = STALLS.tofu.range[q.lv]; ctx.globalAlpha = .13 + (q.kick || 0) * .22; A.el(ctx, q.x, q.y, r, r, '#c3d64a'); ctx.globalAlpha = .5; ctx.strokeStyle = '#dfe98a'; ctx.lineWidth = 2; if (!calm) for (let i = 0; i < 5; i++) { const a = i * 1.257 + t * .4, z = r * (.45 + .4 * ((t * .35 + i * .2) % 1)), x = q.x + Math.cos(a) * z, y = q.y + Math.sin(a) * z; ctx.beginPath(); ctx.moveTo(x, y + 5); ctx.quadraticCurveTo(x + 4, y + 2, x, y); ctx.quadraticCurveTo(x - 4, y - 3, x, y - 6); ctx.stroke(); } ctx.globalAlpha = 1; }
  const on = chosen(); if (on) ring(on.x, on.y, STALLS[on.k].range[on.lv]);
  put(spr('altar' + Math.ceil(5 * Math.min(1, s.food / s.max)), -30, -30, 60, 56, g => A.altar(g, Math.min(1, s.food / s.max))), T.end.x, T.end.y - 2);
  for (const h of s.shots) if (h.roll) { ctx.save(); ctx.translate(h.x, h.y - 5); A.el(ctx, 1, 9, 9, 3, '#33202b55'); ctx.rotate(h.d * h.dir * .09); A.FOOD.wheel(ctx); ctx.restore(); }
  const all = [...s.stalls.map(q => [q.y + 12, drawStall, q]), ...s.foes.map(e => [e.y + 6, drawFoe, e])].sort((a, b) => a[0] - b[0]); for (const [, f, o] of all) f(o);
  for (const h of s.shots) { if (h.roll) continue; const y = h.y - 4; if (h.k === 'boba') { A.el(ctx, h.x, y, 3.6, 3.6, '#3a1f16'); A.el(ctx, h.x - 1, y - 1.1, 1.1, 1.1, '#c98a4b'); } else if (h.k === 'chicken') { A.el(ctx, h.x, y, 4, 3.4, '#b8651f'); A.el(ctx, h.x - .8, y - .9, 2.4, 1.8, '#f0ab4f'); } else if (h.k === 'ice') { A.el(ctx, h.x, y, 5, 5, '#ffffff'); A.el(ctx, h.x + 1, y + 1, 3, 3, '#9fdcff'); } else if (h.k === 'sausage') A.at(ctx, h.x, y, h.big ? 1.15 : .8, g => { A.box(g, -10, -4, 20, 8, 4, '#b93224'); A.box(g, -7, -3, 14, 2.6, 1.3, '#ff8a6c'); }, Math.atan2(h.ty - h.y, h.tx - h.x)); }
  if (pick && ptr) { const g = M.ground(s, ptr.x, ptr.y), d = STALLS[pick], ok = g === (d.water ? 2 : 1), x = M.mid(ptr.x), y = M.mid(ptr.y); ring(x, y, d.range[0], ok); ctx.globalAlpha = ok ? .9 : .45; put(spr('s' + pick + 0, -24, -34, 48, 56, h => A.stall(h, pick, 0)), x, y); ctx.globalAlpha = 1; }
  if (s.stop) { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = .16; ctx.fillStyle = '#ffe9a8'; ctx.fillRect(0, 0, cw, ch); ctx.globalAlpha = 1; field(); }
  if (s.k === 1 && !s.stalls.length && !held && !pick) { const x = M.mid(5), y = M.mid(4), b = 1 + Math.sin(t * 5) * .08; ctx.strokeStyle = '#d93a2f'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.roundRect(x - 18 * b, y - 18 * b, 36 * b, 36 * b, 9); ctx.stroke(); text('擺在這附近', x, y + 32, 16, '#fff7e6'); }
}
/* 首頁：頭目帶著一隊餓獸排隊 */
function drawHome() {
  const t = calm ? .2 : clock, g = ctx; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); const w = cw, h = ch, sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#0d5b60'); sky.addColorStop(.55, '#1c8a84'); sky.addColorStop(1, '#0f6a69'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  const gy = h * .64, u = Math.min(w / 390, h / 760); for (let i = 0; i < 7; i++) { const x = (i - .3) * w / 5.6, bh = (90 + i * 37 % 80) * u; g.fillStyle = i % 2 ? '#0b4d52' : '#0a565a'; g.fillRect(x, gy - bh - 40 * u, w / 6.4, bh + 60 * u); for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) if ((i * 7 + r * 3 + c) % 3) A.box(g, x + 9 * u + c * 22 * u, gy - bh - 28 * u + r * 24 * u, 12 * u, 13 * u, 2, '#ffd98a'); }
  A.el(g, w / 2, gy + 190 * u, w * .95, 215 * u, '#d9965f'); A.el(g, w / 2, gy + 214 * u, w * .9, 215 * u, '#e2a36d');
  for (const [y0, sag] of [[.255, 34], [.3, 46]]) { const y = h * y0; g.strokeStyle = '#33202b'; g.lineWidth = 2; g.beginPath(); g.moveTo(-5, y); g.quadraticCurveTo(w / 2, y + sag * 2 * u, w + 5, y); g.stroke(); for (let i = 1; i < 8; i++) { const q = i / 8, x = q * w, yy = y + 4 * q * (1 - q) * sag * u; A.at(g, x, yy + 11 * u, u * 1.15 * (sag > 40 ? 1.1 : .85), f => { A.el(f, 0, 0, 9, 8, (i + sag) % 2 ? '#e8372b' : '#ffb01f'); A.box(f, -4, -10, 8, 3, 1, '#fff7e6'); A.box(f, -4, 7, 8, 3, 1, '#fff7e6'); }, Math.sin(t * 1.5 + i) * .08); } }
  A.at(g, w * .17, gy - 8 * u, 2.5 * u, f => A.stall(f, 'chicken', 1)); A.at(g, w * .84, gy - 4 * u, 2.5 * u, f => A.stall(f, 'boba', 1));
  A.at(g, w / 2, gy + 62 * u, 3.5 * u, f => A.foe(f, 'king', t * .5 % 1));
  [['nibble', .13, 78, 2.1], ['mochi', .31, 98, 2], ['wok', .7, 98, 2.1], ['dash', .87, 80, 2.1]].forEach(([f, x, y, m], i) => A.at(g, w * x, gy + y * u, m * u, q => A.foe(q, f, (t * .8 + i * .23) % 1)));
}
function hud() {
  $('nf').textContent = s.food; $('nm').textContent = Math.floor(s.money); $('nw').textContent = `第 ${s.wave}${s.total ? '/' + s.total : ''} 波`;
  for (const q of KINDS) { const b = $('st-' + q), o = !b.classList.contains('lock'); b.classList.toggle('no', o && s.money < STALLS[q].cost); b.classList.toggle('on', pick === q); }
  const q = chosen(); if (q && $('pu')) $('pu').disabled = q.lv > 1 || s.money < M.upCost(q.k, q.lv); else if (sel && !q) { sel = 0; panel(); }
  const n = performance.now(), can = !s.over && !held && !s.q.length && (!s.total || s.wave < s.total); if (n > toastT) $('toast').hidden = true;
  if (tips.length && $('tip').hidden) { const f = tips.shift(); $('tip').innerHTML = `<img alt="" src="${foePic(f)}"><div><b>${FOES[f].name}來了</b>${FOES[f].say}</div>`; $('tip').hidden = false; tipT = n + 4200; } else if (n > tipT) $('tip').hidden = true;
  const b = $('next'); b.hidden = !can || !$('tip').hidden; if (can) { const c = {}; M.wave(s.k, s.wave + 1).forEach(q => c[q.f] = (c[q.f] || 0) + 1); const h = `${s.wave ? (s.rest ? `下一波 ${Math.ceil(s.rest)} 秒` : '提早下一波') : '開始營業'}<small>${Object.entries(c).slice(0, 4).map(([f, n]) => `<span style="display:flex;align-items:center"><img alt="${FOES[f].name}" src="${foePic(f)}">${n}</span>`).join('')}</small>`; if (b.h !== h) b.innerHTML = b.h = h; }
}
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; clock += dt;
  if (s && !held && !s.over) { acc += dt * rate; while (acc >= 1 / 60 && !s.over) { M.step(s, 1 / 60); acc -= 1 / 60; if (s.ev.length > 40) hear(); } hear(); if (s.over) { held = true; const me = s; setTimeout(() => { if (s === me) finish(); }, 800); } }
  if (s) {
    if (!bg || bgK !== s.k) { bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height; A.scene(bg.getContext('2d'), s.k, cv.width, cv.height, g => { g.translate(ox * dpr, oy * dpr); g.scale(S, S); }); bgK = s.k; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(bg, 0, 0); field(); if (shake > 0) { shake -= dt; ctx.translate(Math.sin(clock * 70) * 4 * shake, 0); } drawGame();
    fx = fx.filter(p => (p.l -= dt * (p.txt || p.foe || p.net ? 1 : 2.2)) > 0); for (const p of fx) {
      p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt; ctx.globalAlpha = Math.min(1, p.l * 1.6); if (p.txt) text(p.txt, p.x, p.y, p.z, p.c); else if (p.foe) { const b = p.foe === 'king'; put(spr('h' + p.foe, b ? -32 : -21, b ? -64 : -36, b ? 64 : 42, b ? 72 : 43, g => A.foe(g, p.foe, 0, true)), p.x, p.y + 6, .75 + p.l * .25); }
      else if (p.net) { const q = Math.sin(Math.min(1, (.7 - p.l) / .5) * 3.14), x = p.x + (p.tx - p.x) * q, y = p.y + (p.ty - p.y) * q; A.line(ctx, [[p.x, p.y - 6], [x, y]], '#2c5fb3', 3); ctx.lineWidth = 3; A.el(ctx, x, y, 13, 12, '#ffffff88'); ctx.beginPath(); ctx.ellipse(x, y, 13, 12, 0, 0, 7); ctx.stroke(); } else A.el(ctx, p.x, p.y, p.z, p.z, p.c); } ctx.globalAlpha = 1;
    if (now - shown > 150) { shown = now; hud(); }
  } else if (!$('home').hidden) drawHome();
  requestAnimationFrame(frame);
}
const ro = new ResizeObserver(fit); ro.observe(app); home(); requestAnimationFrame(frame); document.fonts?.ready.then(() => fit());
// 給 App 外殼用：鏡頭孔高度、返回鍵
window.setTop = px => { sat = Math.max(0, Math.min(90, +px || 0)); document.documentElement.style.setProperty('--sat', sat + 'px'); fit(); };
window.goBack = () => { if (!$('veil').hidden) { ($('p1') || $('ok') || $('e4'))?.click(); return 'stay'; } if (s && !$('hud').hidden) { if (pick || cell || sel) { pick = cell = null; sel = 0; panel(); } else pauseBox(); return 'stay'; } if ($('home').hidden) { home(); return 'stay'; } return 'exit'; };
if (location.hostname === '127.0.0.1') window.__t = { get s() { return s; }, set s(v) { s = v; }, start, hold: v => held = v, map: () => ({ k, ox, oy }), rate: v => rate = v, save: () => save };
}
