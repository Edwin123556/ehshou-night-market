// 圖示：大胃王從遮陽棚下探出頭，用遊戲自己的畫筆畫
const { chromium } = require('playwright'), fs = require('fs'), D = __dirname + '/../game/';
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] }), p = await b.newPage(); await p.setContent('<body></body>'); await p.addScriptTag({ content: fs.readFileSync(D + 'engine.js', 'utf8') + ';' + fs.readFileSync(D + 'art.js', 'utf8') + ';window.A=Art' });
  const r = await p.evaluate(() => {
    const url = c => c.toDataURL('image/png').split(',')[1], mk = (px, fn) => { const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'); g.scale(px / 108, px / 108); fn(g); return url(c); };
    const bg = g => { const w = g.createLinearGradient(0, 0, 0, 108); w.addColorStop(0, '#1c8a84'); w.addColorStop(1, '#0d5b60'); g.fillStyle = w; g.fillRect(0, 0, 108, 108); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#fff7e6' : '#d93a2f'; const x = i * 12; g.fillRect(x, 0, 12.2, 25); g.beginPath(); g.arc(x + 6, 25, 6, 0, 3.15); g.fill(); } };
    const fg = g => A.at(g, 53, 90, 1.12, h => A.foe(h, 'king', 0));
    const old = px => { const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'); g.beginPath(); g.roundRect(0, 0, px, px, px * .24); g.clip(); g.scale(px / 76, px / 76); g.translate(-16, -16); bg(g); fg(g); return url(c); };
    return { bg: mk(432, bg), fg: mk(432, fg), x3: old(192), x2: old(144), big: old(512) };
  });
  const w = (f, d) => fs.writeFileSync(f, Buffer.from(d, 'base64')); w('res/drawable-xxxhdpi/icon_bg.png', r.bg); w('res/drawable-xxxhdpi/icon_fg.png', r.fg); w('res/mipmap-xxxhdpi/icon.png', r.x3); w('res/mipmap-xxhdpi/icon.png', r.x2); w('icon_preview.png', r.big); await b.close();
})();
