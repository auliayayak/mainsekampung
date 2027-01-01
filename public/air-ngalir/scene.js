// Gambar Air Ngalir: denah kampung dari atas, pipa yang berputar, toren oranye, dan rumah yang menunggu air.
(function (root) {
'use strict';
const { random, clamp } = root.Alat, { TAU, Panggung, bulat, lonjong, kotak, tulis, mix, mix2 } = root.Kampung, { putar, DX, DY } = root.Sim;
const ATAP = ['#e2322f', '#ff8a1f', '#1f7ae0', '#7a5fd0', '#e6266e', '#c2532f'], KERING = ['#5d6680', '#98a2ba', '#c9d1e0'], BASAH = ['#0b6fae', '#21aef0', '#a5e6ff'];

class Denah extends Panggung {
  mulaiGame(g) { this.papan(g); this.keluar = 0; }
  papan(g) { this.cells = g.cells; this.a = g.cells.map(() => 0); this.isi = g.cells.map(() => 0); this.masuk = 0; }
  size(g) { const s = Math.min(900 / g.w, 800 / g.h, 232); return { s, x: 500 - s * g.w / 2, y: 330 + (820 - s * g.h) / 2 }; }
  pick(p) { const g = this.g; if (!g) return null; const q = this.size(g), x = Math.floor((p.x - q.x) / q.s), y = Math.floor((p.y - q.y) / q.s); return x < 0 || y < 0 || x >= g.w || y >= g.h ? null : y * g.w + x; }
  latar(c) {
    const { L, T, R, B } = this, w = R - L, h = B - T, r = random(41); c.fillStyle = '#0f8f86'; c.fillRect(L, T, w, h); for (let y = Math.floor(T / 92) * 92, j = 0; y < B; y += 92, j++) for (let x = Math.floor(L / 92) * 92, i = 0; x < R; x += 92, i++) { c.strokeStyle = (i + j) & 1 ? '#17a094' : '#0d857d'; c.lineWidth = 7; c.beginPath(); c.arc(x + 46, y + 46, 27, 0, Math.PI, (i + j) & 1); c.stroke(); }
    for (let i = 0; i < 80; i++) { const x = L + r() * w, y = T + r() * h; if (x > -30 && x < 1030) continue; const q = r(); if (q < 0.7) { lonjong(c, x + 12, y + 16, 56, 40, 'rgba(6,50,70,.3)'); for (let k = 0; k < 6; k++) bulat(c, x + Math.cos(k * 1.1) * 28, y + Math.sin(k * 1.1) * 21, 27, k % 2 ? '#2c9a55' : '#66c95f'); if (q < 0.3) for (let k = 0; k < 4; k++) bulat(c, x + Math.cos(k * 1.7) * 26, y + Math.sin(k * 1.7) * 19, 7, '#ffd23f'); } }
  }
  handle(e, g) {
    const at = i => { const q = this.size(g); return [q.x + (i % g.w + 0.5) * q.s, q.y + (Math.floor(i / g.w) + 0.5) * q.s]; }; if (e.type === 'karat') { const [x, y] = at(e.i); this.kata(x, y - 40, Alat.t("Karatan"), '#ffd9c2', 40); this.percik(x, y, 6, ['#c2532f', '#8a4a2a'], 170); } if (e.type === 'papan') { this.papan(g); this.kata(500, 640, g.daily || g.solved + 1 < g.level.boards.length ? Alat.t("Papan {0}", g.solved + 1) : Alat.t("Papan terakhir"), '#fff', 76); }
    if (e.type === 'ngalir') { this.kata(500, 620, Alat.t("Ngalir!"), '#fff', 120); this.kata(500, 730, '+' + e.n, '#ffd23f', 66); g.cells.forEach((k, i) => { if (k.house) { const [x, y] = at(i); this.percik(x, y - 30, 12, ['#a5e6ff', '#fff', '#21aef0'], 380); } }); this.getar(8); } if (e.type === 'win') this.percik(500, 500, 70, ['#e6266e', '#ffd23f', '#21aef0', '#fff'], 760, 'kertas');
  }
  pipa(c, m, s, f, rust) { // digambar di sekitar (0, 0); f = 0 kering, 1 basah
    const arms = [0, 1, 2, 3].filter(d => m >> d & 1), R = s / 2, col = [0, 1, 2].map(i => rust ? mix(['#6a2f1c', '#b0603a', '#d99a78'][i], BASAH[i], f * 0.75) : mix(KERING[i], BASAH[i], f)), draw = (w, k, cut = 0) => { c.strokeStyle = k; c.lineWidth = s * w; c.lineCap = 'butt'; c.lineJoin = 'round'; c.beginPath(); if (arms.length === 2 && (arms[1] - arms[0]) % 2) { const [a, b] = arms; c.moveTo(DX[a] * (R - cut), DY[a] * (R - cut)); c.quadraticCurveTo(0, 0, DX[b] * (R - cut), DY[b] * (R - cut)); } else for (const d of arms) { c.moveTo(0, 0); c.lineTo(DX[d] * (R - cut), DY[d] * (R - cut)); } c.stroke(); };
    draw(0.31, '#1d2359'); if (arms.length !== 2) bulat(c, 0, 0, s * 0.205, '#1d2359'); draw(0.235, col[0]); if (arms.length !== 2) bulat(c, 0, 0, s * 0.17, col[0]); draw(0.17, col[1]); if (arms.length !== 2) bulat(c, 0, 0, s * 0.14, col[1]); draw(0.05, col[2]); for (const d of arms) { c.save(); c.rotate(d * Math.PI / 2); kotak(c, -s * 0.18, -R + 1, s * 0.36, s * 0.105, s * 0.025, '#1d2359'); kotak(c, -s * 0.155, -R + s * 0.02, s * 0.31, s * 0.066, s * 0.018, col[1]); c.restore(); }
  }
  rumah(c, k, s, f, t) {
    const roof = ATAP[k.who], u = s / 200, tinta = '#1d2359', basah = f > 0.5;
    c.save(); c.scale(u, u);
    lonjong(c, 8, 52, 78, 18, 'rgba(29,24,70,.3)');
    kotak(c, -58, -18, 116, 72, 8, tinta);
    kotak(c, -52, -18, 104, 66, 5, mix('#b9b3c9', '#fff3d0', f));
    kotak(c, -52, -13, 104, 11, 0, 'rgba(46,20,58,.16)');
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = basah ? roof : mix(roof, '#6b6a8c', 0.55);
    c.strokeStyle = tinta; c.lineWidth = 7;
    c.beginPath(); c.moveTo(-74, -14); c.lineTo(-43, -70); c.lineTo(43, -70); c.lineTo(74, -14); c.closePath();
    c.fill(); c.stroke();
    c.strokeStyle = 'rgba(29,24,70,.28)'; c.lineWidth = 4;
    for (const y of [-52, -35]) {
      const w = y === -52 ? 50 : 59;
      c.beginPath(); c.moveTo(-w, y); c.lineTo(w, y); c.stroke();
    }
    kotak(c, -49, -76, 98, 9, 4, tinta);
    if (k.who % 3 === 1) {
      c.fillStyle = basah ? '#ffdfa3' : '#c2bdc7'; c.strokeStyle = tinta; c.lineWidth = 5;
      c.beginPath(); c.moveTo(-34, -14); c.lineTo(0, -49); c.lineTo(34, -14); c.closePath(); c.fill(); c.stroke();
      bulat(c, 0, -28, 6, tinta);
    } else if (k.who % 3 === 2) {
      for (let i = -2; i <= 2; i++) {
        c.beginPath(); c.moveTo(i * 14, -66); c.lineTo(i * 23, -19); c.stroke();
      }
    }
    for (const o of [-1, 1]) {
      lonjong(c, o * 21, 10, 6, 7.5, tinta);
      bulat(c, o * 21 - 2, 8, 2, '#fff');
      if (basah) lonjong(c, o * 33, 21, 9, 5, '#ff9a7b');
    }
    c.strokeStyle = tinta; c.lineWidth = 6; c.beginPath(); c.moveTo(-14, 28 - f * 3);
    c.quadraticCurveTo(0, 28 + (f - 0.45) * 22, 14, 28 - f * 3); c.stroke();
    if (basah) {
      const q = this.calm ? 0 : Math.sin(t * 5 + k.who) * 5;
      // Sisakan bagian tengah untuk sambungan pipa dari atas.
      for (const [x, y, r] of [[-65, -72, 11], [65, -72, 11]]) {
        c.fillStyle = '#80d8ff'; c.lineWidth = 5;
        c.beginPath(); c.moveTo(x, y + q - r * 1.6); c.arc(x, y + q, r, -0.54, Math.PI + 0.54); c.closePath();
        c.fill(); c.stroke(); bulat(c, x - 2, y + q, r * 0.26, '#fff');
      }
    }
    c.restore();
  }
  toren(c, x, y, s, g, t) { // di atas petak sumber
    const top = y - 118; c.strokeStyle = '#1d2359'; c.lineWidth = s * 0.31; c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x, top); c.stroke(); c.strokeStyle = BASAH[0]; c.lineWidth = s * 0.235; c.stroke(); c.strokeStyle = BASAH[1]; c.lineWidth = s * 0.17; c.stroke(); lonjong(c, x + 18, top + 16, 100, 24, 'rgba(6,50,70,.35)'); kotak(c, x - 84, top - 142, 168, 156, 26, '#1d2359'); kotak(c, x - 77, top - 135, 154, 142, 21, '#d96a0c'); kotak(c, x - 77, top - 135, 104, 142, 21, '#ff8a1f'); c.fillStyle = '#d96a0c'; for (const q of [-96, -56, -16]) c.fillRect(x - 77, top + q, 154, 8); kotak(c, x - 36, top - 166, 72, 32, 11, '#1d2359'); kotak(c, x - 30, top - 160, 60, 22, 8, '#ff8a1f'); for (const o of [-1, 1]) bulat(c, x + o * 24, top - 74, 8, '#1d2359'); c.lineCap = 'round'; c.strokeStyle = '#1d2359'; c.lineWidth = 7; c.beginPath(); c.moveTo(x - 17, top - 48); c.quadraticCurveTo(x, top - 30, x + 17, top - 48); c.stroke(); c.lineCap = 'butt';
  }
  draw(g, dt) {
    this.g = g; if (this.cells !== g.cells) this.papan(g); const c = this.mulai(dt), t = this.t, { s, x: X, y: Y } = this.size(g), W = s * g.w, H = s * g.h; this.masuk = Math.min(1, this.masuk + dt * 3); const arus = this.calm ? 0 : t, bawah = this.B > 1290, bx = bawah ? 500 + Math.sin(arus * 0.16) * 270 : -190, by = bawah ? 1268 : 700, arah = bawah && Math.cos(arus * 0.16) < 0 ? -1 : 1; // keluarga bebek di kolam, selalu di luar papan
    if (bawah || this.L < -300) { const { hewan } = root.Kampung; hewan(c, 'bebek', bx, by, 0.95, { t: arus, aksi: 'renang', arah }); for (let j = 1; j < 4; j++) hewan(c, 'bebek', bx - arah * (34 + j * 62), by + 8, 0.5, { t: arus + j, aksi: 'renang', arah }); }
    this.toren(c, X + (g.src + 0.5) * s, Y, s, g, t); kotak(c, X - 24, Y - 14, W + 48, H + 52, 34, 'rgba(6,50,70,.35)'); kotak(c, X - 24, Y - 24, W + 48, H + 48, 34, '#1d2359'); kotak(c, X - 13, Y - 13, W + 26, H + 26, 24, '#d9a05a'); const sx = X + (g.src + 0.5) * s; kotak(c, sx - s * 0.155, Y - 34, s * 0.31, 36, 0, '#1d2359'); kotak(c, sx - s * 0.1175, Y - 34, s * 0.235, 36, 0, BASAH[0]); kotak(c, sx - s * 0.085, Y - 34, s * 0.17, 36, 0, BASAH[1]);
    g.cells.forEach((k, i) => { const x = X + (i % g.w + 0.5) * s, y = Y + (Math.floor(i / g.w) + 0.5) * s, p = s * 0.485; kotak(c, x - p, y - p, p * 2, p * 2, s * 0.09, k.rust ? '#d3ad86' : (i % g.w + Math.floor(i / g.w)) & 1 ? '#ffe9ba' : '#fbdc9c'); });
    g.cells.forEach((k, i) => { // pipa yang sedang berputar digambar di atas petaknya
      const x = X + (i % g.w + 0.5) * s, y = Y + (Math.floor(i / g.w) + 0.5) * s, to = k.spin * Math.PI / 2; this.a[i] += (to - this.a[i]) * (this.calm ? 1 : Math.min(1, dt * 20)); this.isi[i] += ((k.wet >= 0 ? 1 : 0) - this.isi[i]) * Math.min(1, dt * (k.wet >= 0 ? Math.max(3, 16 - k.wet * 1.1) : 14)); const f = this.isi[i]; c.save(); c.translate(x, y); if (Math.abs(to - this.a[i]) > 0.02) c.scale(1.05, 1.05); if (i === g.src) this.pipa(c, 1, s, 1, false); /* saluran tetap dari toren */ c.save(); c.rotate(this.a[i]); this.pipa(c, putar(k.m, (4 - k.spin % 4) % 4), s, f, k.rust); c.restore(); if (k.rust) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { bulat(c, a * s * 0.39, b * s * 0.39, s * 0.045, '#1d2359'); bulat(c, a * s * 0.39, b * s * 0.39, s * 0.028, '#c9d1e0'); } if (k.house) this.rumah(c, k, s, f, t); c.restore();
    });
    if (g.keys && g.state === 'play') { const i = g.cursor, x = X + (i % g.w) * s, y = Y + Math.floor(i / g.w) * s; c.lineWidth = 15; c.strokeStyle = '#1d2359'; c.beginPath(); c.roundRect(x + 3, y + 3, s - 6, s - 6, s * 0.09); c.stroke(); c.strokeStyle = '#e6266e'; c.lineWidth = 8; c.stroke(); } this.selesai(dt);
  }
}
root.Scene = Denah;
})(globalThis);
