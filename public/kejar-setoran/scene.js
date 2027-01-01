// Gambar Kejar Setoran: jalan kampung dari atas, trotoar dan halte di kiri, sawah di kanan.
(function (root) {
'use strict';
const { random, clamp } = root.Alat, { TAU, Panggung, bulat, lonjong, kotak, tulis, orang, mix2, WARGA } = root.Kampung, { LANES, CAR, SEATS } = root.Sim;
const WARNA = { pasar: '#ff8a1f', sekolah: '#e2322f', stasiun: '#1f7ae0', kebun: '#1f9d57' }, NAMA = { pasar: Alat.t("Pasar"), sekolah: Alat.t("Sekolah"), stasiun: Alat.t("Stasiun"), kebun: Alat.t("Kebun") }, CARS = ['#1f7ae0', '#fbfdf8', '#5bbf4a', '#7a5fd0'], SH = 'rgba(16,16,60,.32)';

/** Lambang tujuan dalam bulatan berwarna. */
function lambang(c, kind, x, y, r) {
  bulat(c, x, y, r + r * 0.16, '#fff'); bulat(c, x, y, r, WARNA[kind]); c.save(); c.translate(x, y); c.scale(r / 30, r / 30); c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round';
  if (kind === 'pasar') { c.beginPath(); c.moveTo(-17, -2); c.lineTo(17, -2); c.lineTo(11, 16); c.lineTo(-11, 16); c.closePath(); c.fill(); c.beginPath(); c.arc(0, -3, 12, Math.PI, TAU); c.stroke(); }
  if (kind === 'sekolah') { c.beginPath(); c.moveTo(-10, 18); c.lineTo(-10, -18); c.stroke(); c.fillRect(-8, -18, 25, 9); c.globalAlpha = 0.65; c.fillRect(-8, -9, 25, 8); }
  if (kind === 'stasiun') { c.beginPath(); c.roundRect(-14, -18, 28, 28, 7); c.fill(); c.fillStyle = WARNA.stasiun; c.fillRect(-9, -12, 18, 10); bulat(c, -7, 4, 2.6, WARNA.stasiun); bulat(c, 7, 4, 2.6, WARNA.stasiun); c.beginPath(); c.moveTo(-8, 12); c.lineTo(-13, 19); c.moveTo(8, 12); c.lineTo(13, 19); c.stroke(); }
  if (kind === 'kebun') { c.beginPath(); c.moveTo(0, 19); c.lineTo(0, -2); c.stroke(); bulat(c, 0, -9, 11, '#fff'); bulat(c, -9, -1, 8, '#fff'); bulat(c, 9, -1, 8, '#fff'); } c.restore();
}
function roda(c, w, h) { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kotak(c, a * w - 9, b * h - 17, 18, 34, 6, '#1b1b2b'); }
const TINTA = '#1c1c42', KACA = '#384875';
function kaca(c, y, h) {
  kotak(c, -44, y, 88, h, 10, TINTA);
  kotak(c, -40, y + 3, 80, h - 7, 7, KACA);
  c.fillStyle = '#708ab0'; c.beginPath(); c.moveTo(-19, y + 3); c.lineTo(-2, y + 3);
  c.lineTo(-14, y + h - 4); c.lineTo(-31, y + h - 4); c.fill();
}
function lampu(c, warna) {
  for (const o of [-1, 1]) {
    kotak(c, o * 34 - 10, -84, 20, 10, 5, TINTA);
    kotak(c, o * 34 - 8, -82, 16, 6, 3, '#fff6c4');
    kotak(c, o * 36 - 11, 74, 22, 11, 4, TINTA);
    kotak(c, o * 36 - 8, 76, 16, 6, 3, '#ff6146');
    kotak(c, o * 56 - 8, -57, 16, 13, 5, TINTA);
    kotak(c, o * 57 - 6, -55, 12, 7, 3, warna);
  }
  kotak(c, -13, 76, 26, 7, 2, '#ffda68');
}
function angkot(c, x, y, tilt, t, bad) {
  c.save(); c.translate(x, y); c.rotate(tilt);
  if (bad) c.globalAlpha = 0.55 + 0.45 * Math.sign(Math.sin(t * 28));
  kotak(c, -70, -78, 122, 178, 26, SH); roda(c, 54, 52);
  kotak(c, -58, -92, 116, 184, 24, TINTA);
  kotak(c, -54, -88, 108, 175, 21, '#af174a');
  kotak(c, -54, -88, 108, 164, 21, '#e6266e');
  kaca(c, -71, 33);
  kotak(c, -47, -34, 94, 93, 13, '#ff6099');
  kotak(c, -42, -32, 84, 6, 3, '#ffb7ce');
  kotak(c, -39, -24, 78, 24, 7, '#fffef0');
  c.font = '900 19px Gabarito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = TINTA; c.fillText('SORE 07', 0, -12);
  for (const o of [-1, 1]) kotak(c, o * 37 - 3, 22, 6, 30, 3, '#e6266e');
  c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-54, 2); c.lineTo(0, 12); c.lineTo(54, 2);
  c.lineTo(54, 16); c.lineTo(0, 28); c.lineTo(-54, 16); c.fill();
  kotak(c, -38, 61, 76, 11, 5, TINTA); lampu(c, '#ff79ac'); c.restore();
}

// Tiap bentuk memakai ruang lajur yang sama. Variasinya mengikuti bibit kendaraan.
function mobil(c, x, y, s) {
  const i = Math.floor(s * CARS.length), warna = CARS[i], pikap = i === 0;
  c.save(); c.translate(x, y); kotak(c, -64, -72, 112, 168, 28, SH); roda(c, 50, 50);
  kotak(c, -54, -88, 108, 176, pikap ? 14 : 26, TINTA);
  kotak(c, -50, -84, 100, 166, pikap ? 11 : 22, warna);
  kotak(c, -34, -72, 68, 6, 3, 'rgba(255,255,255,.5)');
  kaca(c, -60, 32);
  if (pikap) {
    kotak(c, -42, -25, 84, 19, 5, '#61b9f3');
    kotak(c, -45, -2, 90, 72, 5, TINTA);
    kotak(c, -41, 2, 82, 64, 3, '#ac603c');
    for (let j = 0; j < 6; j++) {
      const a = j % 3 * 26 - 26, b = 19 + Math.floor(j / 3) * 29;
      bulat(c, a, b, 13, '#19433c'); bulat(c, a, b - 1, 11, '#48ac5f');
      lonjong(c, a, b - 1, 5, 10, '#a7db58', j * 0.7);
    }
    for (const a of [-14, 14]) kotak(c, a - 2, 0, 4, 68, 1, '#f5cb7c');
  } else {
    kaca(c, 45, 22);
    kotak(c, -41, -24, 82, 65, 10, 'rgba(255,255,255,.35)');
    if (i === 1) { // Mobil pengantar paket.
      kotak(c, -31, -13, 62, 42, 5, '#d56f28');
      kotak(c, -28, -12, 56, 36, 4, '#ffbb47');
      kotak(c, -6, -12, 12, 36, 1, '#ffe6a8'); kotak(c, 9, 4, 14, 12, 1, '#fff');
    } else if (i === 2) { // Barang bawaan di rak atap.
      kotak(c, -37, -19, 74, 56, 6, TINTA);
      kotak(c, -32, -14, 38, 46, 5, '#e18943'); kotak(c, 10, -14, 22, 46, 7, '#ffdf56');
      for (const b of [-6, 20]) kotak(c, -39, b, 78, 5, 2, '#654253');
    } else {
      for (const a of [-13, 5]) kotak(c, a, -23, 8, 64, 2, '#fff8e9');
    }
  }
  lampu(c, warna); c.restore();
}
function motor(c, x, y, o, t) {
  const d = WARGA[o.who], helm = ['#ffcb32', '#fff0ca', '#ff714f', '#56dbcb'][o.who % 4];
  c.save(); c.translate(x + Math.sin(t * 3 + o.s * 9) * 4, y);
  lonjong(c, -10, 10, 30, 54, SH);
  kotak(c, -9, -52, 18, 106, 8, TINTA); kotak(c, -17, -39, 34, 80, 14, TINTA);
  kotak(c, -14, -36, 28, 74, 13, '#d8443a');
  kotak(c, -30, -32, 60, 8, 4, TINTA); kotak(c, -8, -39, 16, 8, 4, '#fff9cb');
  c.lineCap = 'round';
  for (const q of [-1, 1]) {
    c.beginPath(); c.moveTo(q * 17, 4); c.lineTo(q * 25, -22);
    c.strokeStyle = TINTA; c.lineWidth = 17; c.stroke();
    c.strokeStyle = d.shirt; c.lineWidth = 12; c.stroke();
    bulat(c, q * 25, -26, 5, d.skin);
  }
  kotak(c, -24, -9, 48, 41, 17, TINTA); kotak(c, -21, -7, 42, 36, 14, d.shirt);
  bulat(c, 0, 0, 21, TINTA); bulat(c, 0, 0, 18, helm);
  lonjong(c, 0, -8, 14, 7, TINTA); lonjong(c, -5, -10, 6, 2, '#9bd5e9', -0.3);
  kotak(c, -3, 1, 6, 16, 2, '#fff'); kotak(c, -7, 43, 14, 7, 3, '#ff573d'); c.restore();
}
function gerobak(c, x, y) { c.save(); c.translate(x, y); kotak(c, -66, -52, 116, 130, 14, SH); for (const o of [-1, 1]) kotak(c, o * 56 - 8, -20, 16, 46, 6, '#3a2620'); kotak(c, -52, -62, 104, 122, 12, '#8a5a3a'); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fbfdf8' : '#12a59b'; c.fillRect(-56 + i * 18.7, -70, 18.8, 82); } c.fillStyle = 'rgba(16,16,60,.14)'; c.fillRect(-56, 2, 112, 10); for (let i = 0; i < 9; i++) bulat(c, -36 + (i % 5) * 18, 26 + Math.floor(i / 5) * 18, 10, ['#ff8a1f', '#ffd23f', '#5bbf4a'][i % 3]); c.restore(); }
function lubang(c, x, y, s) { c.save(); c.translate(x, y); c.rotate(s - 0.5); c.fillStyle = '#74798f'; c.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, q = 1 + ((i * 5) % 4) * 0.05; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 71 * q, Math.sin(a) * 41 * q); } c.fill(); lonjong(c, 0, 0, 60, 33, '#20223c'); lonjong(c, 3, 6, 50, 24, s > 0.5 ? '#6b4a33' : '#4b86a8'); lonjong(c, -10, 2, 18, 5, 'rgba(255,255,255,.4)', 0.1); c.restore(); }

class Jalan extends Panggung {
  latar(c) { c.fillStyle = '#4fae5c'; c.fillRect(this.L, this.T, this.R - this.L, this.B - this.T); }
  mulaiGame() { this.drops = Array.from({ length: 70 }, () => [Math.random(), Math.random(), 0.7 + Math.random() * 0.6]); }
  each(g, step, f) { const lo = Math.floor((g.dist - (this.B - CAR)) / step) - 1, hi = Math.ceil((g.dist + CAR - this.T) / step) + 1; for (let i = hi; i >= lo; i--) f(i, CAR - (i * step - g.dist)); }
  handle(e, g) {
    if (e.type === 'tabrak') { this.getar(e.kind === 'lubang' ? 14 : 24); this.percik(e.x, CAR - 70, 18, e.kind === 'lubang' ? ['#6b4a33', '#4b86a8', '#d6dcf5'] : ['#ffd23f', '#fff', '#ff6b5e'], 420); this.kata(e.x, CAR - 170, e.kind === 'lubang' ? Alat.t("Jeglek!") : e.kind === 'gerobak' ? Alat.t("Maaf, Bang!") : Alat.t("Tiiin!"), '#ffb3aa', 62); }
    if (e.type === 'turun') { this.kata(330, CAR - 190, '+' + e.n, '#ffd23f', 74); this.percik(270, CAR - 40, 16, ['#ffd23f', '#fff', '#5bbf4a'], 340, 'kertas'); } if (e.type === 'naik') this.kata(330, CAR - 90, Alat.t("{0} naik", e.count), '#fff', 44); if (e.type === 'sesak') this.kata(300, CAR - 20, Alat.t("Penuh!"), '#ffb3aa', 44); if (e.type === 'win') this.percik(g.x, CAR - 60, 70, ['#e6266e', '#ffd23f', '#12a59b', '#fff'], 760, 'kertas');
  }
  tanah(c, g) {
    const { L, T, R, B } = this, h = B - T; c.fillStyle = '#4fae5c'; c.fillRect(L, T, 60 - L, h); c.fillStyle = '#7cc653'; c.fillRect(960, T, R - 960, h);
    this.each(g, 300, (i, y) => { const r = random(i * 17 + 7); // sawah dan kampung
      c.fillStyle = i % 2 ? '#8fd35b' : '#6fbb4d'; c.fillRect(990, y - 300, R - 990, 288); c.fillStyle = '#5a9b44'; for (let a = 1020; a < R; a += 44) for (let b = 0; b < 6; b++) { c.beginPath(); c.moveTo(a, y - 24 - b * 46); c.lineTo(a - 9, y - 48 - b * 46); c.lineTo(a + 1, y - 38 - b * 46); c.lineTo(a + 10, y - 50 - b * 46); c.fill(); } c.fillStyle = '#c99b5d'; c.fillRect(960, y - 14, R - 960, 16);
      for (let k = 0, x = 20; x > L - 240; k++, x -= 280) { const roof = ['#d8532f', '#2f8f6b', '#e27a3c', '#3a78ad', '#b93f2b'][Math.floor(r() * 5)], q = r(), w = 210; if (q < 0.62) { kotak(c, x - w - 14, y - 244, w, 218, 10, 'rgba(16,40,50,.28)'); kotak(c, x - w, y - 262, w, 218, 8, roof); c.fillStyle = 'rgba(255,240,190,.22)'; c.fillRect(x - w, y - 262, w, 109); c.strokeStyle = 'rgba(60,16,30,.22)'; c.lineWidth = 3; c.beginPath(); for (let a = 18; a < 218; a += 18) { c.moveTo(x - w, y - 262 + a); c.lineTo(x, y - 262 + a); } c.stroke(); kotak(c, x - w, y - 158, w, 10, 5, mix2(roof)); if (q < 0.2) { bulat(c, x - 60, y - 206, 29, SH); bulat(c, x - 54, y - 214, 27, '#ff8a1f'); bulat(c, x - 54, y - 214, 12, '#d96a0c'); } } else for (let j = 0; j < 4; j++) { const tx = x - 40 - (j % 2) * 110, ty = y - 60 - Math.floor(j / 2) * 120; bulat(c, tx - 12, ty + 14, 54, 'rgba(16,50,50,.25)'); for (let m = 0; m < 6; m++) bulat(c, tx + Math.cos(m) * 28, ty + Math.sin(m) * 28, 31, m % 2 ? '#2c8850' : '#3fae62'); if (q > 0.85) for (let m = 0; m < 5; m++) bulat(c, tx + Math.cos(m * 1.3) * 34, ty + Math.sin(m * 1.3) * 34, 8, '#ffb52e'); } } });
    c.fillStyle = '#e8d3a8'; c.fillRect(48, T, 180, h); c.fillStyle = '#cdb383'; this.each(g, 90, (i, y) => c.fillRect(48, y, 180, 4)); c.fillStyle = '#fbfdf8'; c.fillRect(222, T, 16, h); c.fillStyle = '#e2322f'; this.each(g, 120, (i, y) => c.fillRect(222, y, 16, 60)); c.fillStyle = '#565d7c'; c.fillRect(238, T, 700, h); c.fillStyle = '#4b5270'; this.each(g, 460, (i, y) => { c.fillRect(270 + (i * 197 % 480 + 480) % 480, y - 180, 130, 160); });
    c.fillStyle = '#fbfdf8'; c.fillRect(922, T, 9, h); c.fillStyle = '#d9c08d'; c.fillRect(938, T, 24, h); c.fillStyle = '#ffe680'; this.each(g, 150, (i, y) => { for (const x of [465, 695]) kotak(c, x - 6, y - 74, 12, 74, 5, '#fff3c0'); });
    this.each(g, 520, (i, y) => { const x = 66; lonjong(c, x - 8, y + 8, 26, 18, SH); bulat(c, x, y, 15, '#8a5a3a'); bulat(c, x, y, 8, '#b98a5c'); });
  }
  halte(c, s, y, t) {
    kotak(c, 52, y - 126, 150, 176, 14, SH); kotak(c, 62, y - 138, 150, 176, 14, mix2(WARNA[s.kind])); kotak(c, 62, y - 142, 150, 172, 14, WARNA[s.kind]); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(62, y - 60, 150, 10); lambang(c, s.kind, 137, y - 92, 34); tulis(c, NAMA[s.kind], 137, y - 26, 37, '#fff', '#1d2359');
    if (!s.done) { c.strokeStyle = '#ffd23f'; c.lineWidth = 9; c.setLineDash([26, 18]); c.lineDashOffset = -t * 40; c.beginPath(); c.roundRect(252, y - 100, 194, 200, 20); c.stroke(); c.setLineDash([]); }
    s.wait.forEach((p, i) => { const x = 92 + i * 52, q = y + 128; orang(c, x, q, 0.56, p.who, { mood: 0.8, t: this.calm ? 0 : t + i, pose: i % 2 ? 'tunjuk' : 'dada' }); lambang(c, p.to, x, q + 28, 20); });
  }
  draw(g, dt) {
    const c = this.mulai(dt), t = this.calm ? 0 : this.t; this.tanah(c, g); const seen = o => { const y = g.y(o); return y > this.T - 200 && y < this.B + 200; };
    for (const s of g.stops) if (seen(s)) this.halte(c, s, g.y(s), t); for (const o of g.things) if (o.kind === 'lubang' && seen(o)) lubang(c, LANES[o.lane], g.y(o), o.s);
    for (const o of g.things) if (seen(o)) { const x = LANES[o.lane], y = g.y(o); if (o.kind === 'gerobak') gerobak(c, x, y); else if (o.kind === 'motor') motor(c, x, y, o, t); else if (o.kind === 'mobil') mobil(c, x, y, o.s); }
    if (g.level.night) { const n = c.createRadialGradient(g.x, CAR - 330, 60, g.x, CAR - 330, 480); n.addColorStop(0, 'rgba(16,18,66,0)'); n.addColorStop(0.55, 'rgba(16,18,66,.3)'); n.addColorStop(1, 'rgba(13,15,58,.86)'); c.fillStyle = n; c.fillRect(this.L, this.T, this.R - this.L, this.B - this.T); c.fillStyle = 'rgba(255,240,170,.16)'; for (const o of [-1, 1]) { c.beginPath(); c.moveTo(g.x + o * 40, CAR - 84); c.lineTo(g.x + o * 40 - 150, CAR - 640); c.lineTo(g.x + o * 40 + 150, CAR - 640); c.fill(); } for (const s of g.stops) if (seen(s) && !s.done) lambang(c, s.kind, 137, g.y(s) - 92, 34); }
    angkot(c, g.x, CAR + Math.sin(t * 22) * (g.v > 60 ? 1.6 : 0), clamp(g.vx / 2600, -0.22, 0.22), t, g.safe > 0 && g.state === 'play');
    if (g.level.slip) { c.fillStyle = 'rgba(30,44,120,.2)'; c.fillRect(this.L, this.T, this.R - this.L, this.B - this.T); c.strokeStyle = 'rgba(206,236,255,.65)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); const h = this.B - this.T; for (const [a, b, v] of this.drops || []) { const x = this.L + a * (this.R - this.L), y = this.T + ((b * h + t * 1500 * v) % h); c.moveTo(x, y); c.lineTo(x - 8, y + 44); } c.stroke(); }
    const next = g.stops.find(s => !s.done && s.d > g.dist); if (next && g.y(next) < this.T + 60) { const q = Math.max(this.T + 60, 60); lambang(c, next.kind, 137, q + 24, 32); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(137, q - 34); c.lineTo(155, q - 14); c.lineTo(119, q - 14); c.fill(); }
    const w = SEATS * 74 + 26, x0 = 588 - w / 2, y0 = 1096; kotak(c, x0, y0, w, 88, 26, 'rgba(20,24,66,.88)'); for (let i = 0; i < SEATS; i++) { const p = g.aboard[i], x = x0 + 50 + i * 74; if (p) lambang(c, p.to, x, y0 + 44, 26); else { c.strokeStyle = '#6f78cf'; c.lineWidth = 5; c.beginPath(); c.arc(x, y0 + 44, 25, 0, TAU); c.stroke(); } } this.selesai(dt);
  }
}
Jalan.lambang = lambang; root.Scene = Jalan;
})(globalThis);
