// Gambar Engklek: halaman aspal yang naik terus, kotak kapur, gaco, dan hujan yang mengejar dari bawah.
(function (root) {
'use strict';
const { random, clamp } = root.Alat, { TAU, Panggung, bulat, lonjong, kotak, tulis, orang, mix2 } = root.Kampung, { TRIP } = root.Sim;
const LX = [260, 500, 740], STEP = 152, FOOT = 880, CHALK = ['#ffffff', '#ffe45c', '#ff9ec4', '#9be7ff'], ME = { shirt: '#e6266e', skin: '#b9794a', hair: '#241a1c', style: 'kuncir', motif: 'kilat', pants: '#ffd23f' };

function garis(c, x, y, w, h, seed) { // kotak dengan garis tangan
  const r = random(seed + 3), j = () => (r() - 0.5) * 8; c.beginPath(); c.moveTo(x - w / 2 + j(), y - h / 2 + j()); c.lineTo(x + w / 2 + j(), y - h / 2 + j()); c.lineTo(x + w / 2 + j(), y + h / 2 + j()); c.lineTo(x - w / 2 + j(), y + h / 2 + j()); c.closePath(); c.stroke();
}
function gaco(c, x, y) { lonjong(c, x - 8, y + 12, 38, 24, 'rgba(12,14,50,.4)'); c.save(); c.translate(x, y); c.rotate(-0.3); c.fillStyle = '#8d3a22'; c.beginPath(); c.moveTo(-36, 8); c.lineTo(-22, -22); c.lineTo(18, -26); c.lineTo(38, 2); c.lineTo(14, 26); c.closePath(); c.fill(); c.fillStyle = '#d8653a'; c.beginPath(); c.moveTo(-32, 2); c.lineTo(-20, -24); c.lineTo(18, -28); c.lineTo(36, -4); c.lineTo(12, 18); c.closePath(); c.fill(); c.strokeStyle = '#f3a077'; c.lineWidth = 5; c.beginPath(); c.moveTo(-14, -14); c.lineTo(16, -17); c.stroke(); c.restore(); }
function permen(c, x, y, t, jenis) {
  c.save(); c.translate(x, y + Math.sin(t * 4 + x) * 4); c.rotate(-0.35);
  for (const o of [-1, 1]) {
    c.fillStyle = '#ffd23f'; c.strokeStyle = '#422343'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(o * 12, 0); c.lineTo(o * 38, -15); c.lineTo(o * 34, 0);
    c.lineTo(o * 38, 15); c.closePath(); c.fill(); c.stroke();
  }
  bulat(c, 0, 0, 23, '#422343');
  bulat(c, 0, 0, 20, ['#e6266e', '#098477', '#7551ba'][jenis]);
  c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath();
  if (jenis === 0) c.arc(0, 0, 12, 0.3, 4);
  if (jenis === 1) for (const a of [-6, 6]) { c.moveTo(a - 4, 12); c.lineTo(a + 4, -12); }
  if (jenis === 2) { c.arc(0, 0, 12, 0, 1.5 * Math.PI); c.arc(0, -5, 7, -Math.PI / 2, Math.PI / 2); }
  c.stroke(); bulat(c, 8, -9, 4, '#fff'); c.restore();
}

class Aspal extends Panggung {
  mulaiGame(g) { this.cam = g.n; this.fall = null; }
  y(n) { return FOOT - (n - this.cam) * STEP; }
  latar(c) { const g = c.createLinearGradient(0, this.T, 0, this.B); g.addColorStop(0, '#5f73b0'); g.addColorStop(1, '#4a568f'); c.fillStyle = g; c.fillRect(this.L, this.T, this.R - this.L, this.B - this.T); }
  handle(e, g) {
    if (e.type === 'lompat') this.percik(LX[g.from.lane], this.y(g.from.n) + 6, 5, ['#fff', '#d6dcf5'], 130, 'asap', 0); if (e.type === 'koin') { this.kata(LX[e.lane], this.y(e.n) - 90, '+50', '#ffd23f', 54); this.percik(LX[e.lane], this.y(e.n) - 20, 12, ['#ffd23f', '#e6266e', '#fff'], 300); }
    if (e.type === 'jatuh') { this.fall = { lane: e.lane, n: e.n }; this.percik(LX[e.lane], this.y(e.n), 14, e.stone ? ['#d8653a', '#f3a077'] : ['#c5cdf0', '#fff'], 260); this.getar(12); } if (e.type === 'lancar') this.kata(500, this.y(g.n) - 260, Alat.t("Lancar! x{0}", e.mult), '#ffe45c', 76); if (e.type === 'win') this.percik(500, this.y(g.n) - 100, 70, ['#e6266e', '#ffd23f', '#12a59b', '#fff'], 720, 'kertas');
  }
  tepi(c) { // rumput, pot, dan pagar sekolah di kiri kanan
    const from = Math.floor(this.cam - (this.B - FOOT) / STEP) - 1, to = this.cam + (FOOT - this.T) / STEP + 2; c.fillStyle = '#e9d9b8'; c.fillRect(56, this.T, 26, this.B - this.T); c.fillRect(918, this.T, 26, this.B - this.T); c.fillStyle = '#d98f62'; c.fillRect(this.L, this.T, 56 - this.L, this.B - this.T); c.fillRect(944, this.T, this.R - 944, this.B - this.T);
    for (let n = from; n < to; n++) {
      const y = this.y(n), r = random(n * 31 + 900); c.fillStyle = '#b9a47c'; c.fillRect(56, y, 26, 5); c.fillRect(918, y, 26, 5); for (let i = 0; i < 7; i++) bulat(c, 100 + r() * 800, y + r() * STEP, 2 + r() * 3, r() < 0.5 ? 'rgba(255,255,255,.2)' : 'rgba(20,24,66,.2)');
      if (n % 5 === 0) { c.strokeStyle = 'rgba(20,24,66,.2)'; c.lineWidth = 4; c.beginPath(); c.moveTo(90, y + 70); c.lineTo(330, y + 84); c.lineTo(600, y + 64); c.lineTo(910, y + 80); c.stroke(); }
      c.fillStyle = '#c87a50'; for (const [a, b] of [[this.L, 56], [944, this.R]]) for (let x = Math.floor(a / 76) * 76, i = 0; x < b; x += 76, i++) { const l = Math.max(a, x), w = Math.min(b, x + 6) - l; if (w > 0) c.fillRect(l, y + (i % 2) * 76, w, 76); } for (const [a, b] of [[this.L, 56], [944, this.R]]) if (b > a) { c.fillRect(a, y, b - a, 6); c.fillRect(a, y + 76, b - a, 6); }
      for (const side of [-1, 1]) for (let k = 0; k < 6; k++) { const x = side < 0 ? 0 - k * 128 : 1000 + k * 128; if (x < this.L - 70 || x > this.R + 70) break; const q = r(), px = x + (r() - 0.5) * 40, py = y + r() * 90; if (q < 0.42) { lonjong(c, px - 10, py + 14, 50, 36, 'rgba(12,40,50,.25)'); for (let i = 0; i < 5; i++) bulat(c, px + Math.cos(i * 1.3) * 26, py + Math.sin(i * 1.3) * 19, 26, i % 2 ? '#2c8850' : '#58bd6b'); if (q < 0.2) for (let i = 0; i < 4; i++) bulat(c, px + Math.cos(i * 1.7) * 24, py + Math.sin(i * 1.7) * 18, 7, q < 0.1 ? '#ff7fb0' : '#ffd23f'); } else if (q < 0.52) { lonjong(c, px - 12, py + 18, 42, 30, 'rgba(12,40,50,.28)'); bulat(c, px, py, 34, '#c2532f'); bulat(c, px, py, 25, '#3a2030'); for (let i = 0; i < 6; i++) lonjong(c, px + Math.cos(i) * 24, py + Math.sin(i) * 24, 26, 10, i % 2 ? '#2fa55a' : '#8fd45f', i); } }
    }
  }
  draw(g, dt) {
    const c = this.mulai(dt), t = this.calm ? 0 : this.t; this.cam += (g.n + (g.hop < 1 ? g.hop - 1 : 0) * 0.5 - this.cam) * Math.min(1, dt * 9); if (Math.abs(g.n - this.cam) > 6) this.cam = g.n; this.tepi(c);
    const lo = Math.max(0, Math.floor(this.cam - (this.B - FOOT) / STEP) - 1), hi = Math.min(g.rows.length - 1, Math.ceil(this.cam + (FOOT - this.T) / STEP)); c.lineCap = 'round'; c.lineJoin = 'round';
    for (let n = lo; n <= hi; n++) {
      const r = g.rows[n], y = this.y(n), ahead = n - g.n, vis = r.fade ? clamp((3.2 - ahead) * 0.8, 0.07, 1) : 1, col = CHALK[n % 4], x = LX[r.lane]; if (g.level.rows && n === g.level.rows) { this.gunung(c, x, y); continue; }
      c.globalAlpha = vis; if (n <= g.n) { c.fillStyle = col + '30'; c.fillRect(x - 104, y - 68, 208, 136); } c.strokeStyle = col; c.lineWidth = n === g.n + 1 ? 12 : 8; garis(c, x, y, 212, 138, n); c.globalAlpha = vis * 0.5; c.lineWidth = 4; garis(c, x + 3, y + 2, 208, 134, n + 50); c.globalAlpha = vis; if (n === 0) tulis(c, Alat.t("MULAI"), x, y + 106, 40, '#fff', null); else tulis(c, String(n), x + 74, y + 42, 36, col, null);
      if (r.stone >= 0) { c.globalAlpha = 1; c.strokeStyle = CHALK[(n + 2) % 4]; c.lineWidth = 8; garis(c, LX[r.stone], y, 212, 138, n + 9); gaco(c, LX[r.stone], y); } c.globalAlpha = 1; if (r.coin && n > g.n) permen(c, x, y - 6, t, n % 3);
    }
    const a = LX[g.from.lane], b = LX[g.lane], h = g.hop;
    const x = a + (b - a) * h, y = this.y(g.from.n + (g.n - g.from.n) * h) + 46;
    const lompat = this.calm ? 0 : Math.sin(h * Math.PI);
    const salah = g.trip > 0 && this.fall;
    const goyah = salah && !this.calm ? Math.sin(g.trip / TRIP * Math.PI) : 0;
    const px = x + (salah ? (LX[this.fall.lane] - x) * goyah * 0.7 : 0);
    const lantai = y - STEP * goyah * 0.6;
    const langkah = this.calm ? 1 : (g.n % 2 ? 1 : -1) * Math.cos(h * Math.PI);
    lonjong(c, px - 10 * langkah, lantai + 2, 44 - lompat * 13, 13, 'rgba(12,14,50,.35)');
    c.save(); c.translate(px, lantai - lompat * 70);
    c.rotate(goyah * Math.sin(t * 26) * 0.14 + lompat * Math.sign(b - a) * 0.1);
    orang(c, 0, 0, 0.94, ME, {
      mood: 0.95, t, shadow: false, rasa: g.state === 'win' ? 'tawa' : salah ? 'kaget' : g.state === 'lose' ? 'sedih' : '',
      pose: g.state === 'win' || salah ? '' : 'engklek', langkah, lompat,
      arms: g.state === 'win' || salah ? 1 : 0, look: Math.sign(b - a) * lompat,
    });
    c.restore(); this.hujan(c, g, t); this.selesai(dt);
  }
  gunung(c, x, y) { c.fillStyle = 'rgba(255,228,92,.22)'; c.strokeStyle = '#ffe45c'; c.lineWidth = 12; c.beginPath(); c.moveTo(500 - 330, y + 70); c.bezierCurveTo(500 - 330, y - 330, 500 + 330, y - 330, 500 + 330, y + 70); c.closePath(); c.fill(); c.stroke(); tulis(c, Alat.t("GUNUNG"), 500, y - 130, 84, '#ffe45c', null); }
  hujan(c, g, t) {
    const y = this.y(g.rain) + 30; if (y > this.B + 60) return; const { L, R, B } = this; c.beginPath(); c.moveTo(L, B); c.lineTo(L, y); for (let x = Math.floor(L / 60) * 60; x <= R + 60; x += 60) c.quadraticCurveTo(x + 30, y - 34 + Math.sin(t * 3 + x) * 10, x + 60, y + Math.sin(x * 0.7) * 8); c.lineTo(R, B); c.closePath(); c.fillStyle = 'rgba(16,20,74,.72)'; c.fill(); c.strokeStyle = '#9be7ff'; c.lineWidth = 6; c.stroke();
    c.strokeStyle = 'rgba(180,232,255,.75)'; c.lineWidth = 4; c.beginPath(); const r = random(4), n = this.calm ? 30 : 90; for (let i = 0; i < n; i++) { const x = L + r() * (R - L), top = y - 380, span = B - top, q = top + ((r() * span + t * (1100 + r() * 300)) % span); if (q < y - 380 + r() * 300) continue; c.moveTo(x, q); c.lineTo(x - 9, q + 38); } c.stroke();
    for (let i = 0; i < 10; i++) { const u = (t * 1.4 + i * 0.37) % 1, x = L + ((i * 397.3) % (R - L)), q = y + 40 + ((i * 131) % Math.max(60, B - y)); c.strokeStyle = `rgba(200,240,255,${0.7 * (1 - u)})`; c.lineWidth = 4; c.beginPath(); c.ellipse(x, q, 8 + u * 34, 3 + u * 13, 0, 0, TAU); c.stroke(); }
  }
}
root.Scene = Aspal;
})(globalThis);
