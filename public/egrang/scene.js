// Gambar Egrang: gang yang tergenang habis hujan. Airnya memantulkan langit sore, bambunya, dan orangnya.
(function (root) {
'use strict';
const { random, clamp } = root.Alat, K = root.Kampung, { TAU, TINTA, Lapangan, bentuk, garis, kotak, bulat, lonjong, orang, penonton, hewan, tulis } = K;
const { LEWAT, TURUN, JATUH, ANCANG } = root.Sim;
const jambu = '#ed3372', kunyit = '#ffc928', krem = '#fff4d0', CAKRA = 400, TEPI = 766, G = 930, KIRI = 330, S = 1.3;
const ROK = new Set(['sarung', 'jarik', 'gamis', 'rokpanjang', 'rok']), PANJANG = new Set(['panjang', 'training']);
/** Undian tetap untuk hiasan ke-i, supaya isinya sama saat lewat lagi. */
const undi = (i, n) => { const r = random(i * 131 + n * 17 + 9); r(); return r(); };
const halus = u => u * u * (3 - 2 * u);
// Kedua tangan mengikuti tiangnya. Nilainya diisi sebelum orang digambar.
let tangan = [30, 30]; K.GAYA.egrang = o => { const x = Math.max(9, tangan[o > 0 ? 1 : 0]); return [Math.max(30, x * 0.6 + 20), -80, x, -102]; };

/* ---------- pijakan ---------- */
function rumput(c, x, y, h, warna) { c.strokeStyle = warna; c.lineWidth = 5; c.beginPath(); for (const q of [-0.7, 0, 0.7]) { c.moveTo(x, y); c.lineTo(x + q * h * 0.8, y - h * (1 - Math.abs(q) * 0.25)); } c.stroke(); }
function tanda(c, y, kena) { lonjong(c, 0, y, 31, 13, TINTA); lonjong(c, 0, y, 26, 9.500, '#fff'); lonjong(c, 0, y, 17, 6, kena ? kunyit : jambu); }
function pijakan(c, p, x, t) {
  const r = p.w / 2, turun = p.jenis === 'gedebok' ? p.beban * 40 + (t ? Math.sin(t * 2 + p.i) * 2.5 : 0) : 0; c.save(); c.translate(x, G + turun);
  // Riak tipis di sekeliling, supaya terbaca berdiri di air.
  c.strokeStyle = 'rgba(255,240,224,.55)'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 24, r + 20, 32, 0, 0.15, Math.PI - 0.15); c.stroke(); lonjong(c, 0, 34, r + 4, 30, 'rgba(58,32,92,.34)');
  if (p.jenis === 'batu') {
    c.beginPath(); c.ellipse(0, 24, r, 25, 0, 0, Math.PI); c.ellipse(0, 0, r, 25, 0, Math.PI, TAU); c.closePath(); c.fillStyle = '#8277a6'; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 9; c.stroke();
    lonjong(c, 0, 2, r - 4, 21, '#d6cfe8'); lonjong(c, -r * 0.24, -5, r * 0.5, 8, '#f2edfb'); c.save(); c.translate([-1, 1, -1, 1][p.rupa] * r * 0.62, 20); bentuk(c, 'M-17 -4 Q-9 -14 0 -7 Q10 -13 18 -2 Q10 12 0 7 Q-10 13 -17 -4Z', '#63ad58'); c.restore();
    for (const u of [-0.4, 0.35]) garis(c, r * u, 31, r * u + 12, 37, 4, '#6a5f91');
  } else if (p.jenis === 'gedebok') {
    for (const [v, a, b] of [[-11, '#b9d97c', '#8fb957'], [13, '#d6ec9f', '#a5cb69']]) { kotak(c, -r - 5, v - 17, p.w + 10, 36, 18, TINTA); kotak(c, -r, v - 12, p.w, 26, 13, a); kotak(c, -r + 6, v + 3, p.w - 12, 9, 5, b); for (const u of [-0.34, 0.3]) garis(c, r * u, v - 7, r * u + 34, v - 7, 4, '#f3fbd2'); lonjong(c, r - 9, v + 1, 9, 12, TINTA); lonjong(c, r - 9, v + 1, 5.500, 8, '#fff6d6'); bulat(c, r - 9, v + 1, 2.6, '#c99a5a'); }
    for (const u of [-0.72, 0.62]) { garis(c, r * u, -26, r * u, 31, 13, TINTA); garis(c, r * u, -24, r * u, 29, 7, '#e0a24a'); }
  } else {
    const h = p.jenis === 'finis' ? 34 : 30; c.beginPath(); c.ellipse(0, 24, r, h, 0, 0, Math.PI); c.ellipse(0, 0, r, h, 0, Math.PI, TAU); c.closePath(); c.fillStyle = '#9c5638'; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 9; c.stroke();
    lonjong(c, 0, -1, r - 4, h - 4, '#6fbb52'); lonjong(c, -r * 0.16, -8, r * 0.66, h * 0.44, '#9bd766'); for (let i = -2; i < 3; i++) bulat(c, i * r * 0.36 + 12, 36 - Math.abs(i) * 5, 5, '#c98556');
    for (const [u, v, q] of [[-0.8, 2, 24], [0.82, 4, 21], [-0.52, 18, 15]]) rumput(c, r * u, v, q, '#2f8a48'); if (p.rupa % 2) for (const [u, v] of [[0.56, -13], [-0.62, -12]]) { bulat(c, r * u, v, 7, '#fff'); bulat(c, r * u, v, 3, kunyit); }
  }
  c.translate(p.tanda - p.x, 0); tanda(c, 0, p.injak); c.restore();
  if (p.beban > 0.02) { c.save(); c.globalAlpha = Math.min(0.85, p.beban * 1.2); kotak(c, x - r - 16, G + 30, p.w + 32, 40, 20, '#a96a9f'); c.restore(); }
}
/** Gapura finis: dua tiang bambu, umbul-umbul, dan papan nama. */
function gapura(c, x, t, depan) {
  const a = x - 150, b = x + 160; if (!depan) {
    for (const u of [a, b]) { garis(c, u, G - 6, u, 300, 30, TINTA); garis(c, u, G - 6, u, 300, 19, '#f2c14e'); for (let y = 330; y < G - 20; y += 74) garis(c, u - 9, y + 26, u + 9, y, 13, jambu); bulat(c, u, 296, 20, TINTA); bulat(c, u, 296, 13, '#fff'); }
    kotak(c, a - 22, 326, b - a + 44, 108, 26, TINTA); kotak(c, a - 12, 336, b - a + 24, 88, 18, jambu); tulis(c, Alat.t("FINIS"), x + 5, 383, 56, '#fff');
    for (let i = 0; i < 8; i++) { const u = a + 22 + i * 38, v = 438 + Math.sin(i / 7 * Math.PI) * 15, q = t ? Math.sin(t * 5 + i) * 4 : 0; c.fillStyle = TINTA; c.beginPath(); c.moveTo(u - 20, v - 5); c.lineTo(u + 20, v - 5); c.lineTo(u + q, v + 42); c.fill(); c.fillStyle = ['#fff', kunyit, '#25a99d', '#ff8a3c'][i % 4]; c.beginPath(); c.moveTo(u - 12, v); c.lineTo(u + 12, v); c.lineTo(u + q, v + 29); c.fill(); }
  }
}

/* ---------- egrang ---------- */
/** Satu tiang bambu dari ujung di tanah lewat tangan. Mengembalikan letak injakannya. */
function tiang(c, tx, ty, hx, hy, tinggi, gambar = true) {
  const d = Math.hypot(hx - tx, hy - ty), u = (hx - tx) / d, v = (hy - ty) / d, p = d + 74, x2 = tx + u * p, y2 = ty + v * p, ix = tx + u * tinggi, iy = ty + v * tinggi; if (!gambar) return [ix, iy];
  garis(c, tx, ty, x2, y2, 27, TINTA); garis(c, tx, ty, x2, y2, 17, '#93bf45'); garis(c, tx - 4, ty - 3, x2 - 4, y2 + 3, 5, '#d6f08f');
  for (let q = 58; q < p - 12; q += 76) { const x = tx + u * q, y = ty + v * q; garis(c, x + v * 10, y - u * 10, x - v * 10, y + u * 10, 7, '#557f2c'); }
  c.save(); c.translate(ix, iy); c.rotate(Math.atan2(u, -v)); kotak(c, -29, -4, 58, 25, 10, TINTA); kotak(c, -23, 1, 46, 14, 6, '#d98b45'); garis(c, -14, 5, 12, 5, 4, '#ffcb8a'); garis(c, -10, 24, 10, 32, 8, '#fff3c8'); garis(c, 10, 24, -10, 32, 8, '#fff3c8'); c.restore(); return [ix, iy];
}
function betis(c, d, hx, hy, x, y) {
  const kain = d.pants || '#253568', bawah = d.bawah || 'celana', mx = (hx + x) / 2 + 13, my = (hy + y) / 2, panjang = PANJANG.has(bawah) || bawah === 'gamis';
  const kaki = (w, h) => { c.strokeStyle = h; c.lineWidth = w; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(mx, my, x, y - 12); c.stroke(); };
  kaki(31, TINTA); kaki(21, panjang ? kain : d.skin); if (!panjang) { const u = (hx + mx) / 2, v = (hy + my) / 2; garis(c, hx, hy, u + 3, v + 6, 41, TINTA); garis(c, hx, hy, u + 3, v + 6, 31, kain); }
  kotak(c, x - 22, y - 23, 48, 26, 12, TINTA); kotak(c, x - 17, y - 18, 38, d.alas === 'nyeker' ? 16 : 10, 7, d.alas === 'bot' ? '#ffc93c' : d.alas === 'sepatu' ? '#fff5d6' : d.skin); if (d.alas !== 'nyeker') kotak(c, x - 18, y - 8, 40, 7, 3, d.sol || '#ef3f6b');
}

root.Scene = class extends Lapangan {
  mulaiGame(g) { super.mulaiGame(); this.ambruk = false; this.kam = g ? g.badan - KIRI : 0; this.riak = []; }
  /** Hujannya baru saja reda, jadi hari gerimis diganti hari berangin. */
  ikutiHari(g) { super.ikutiHari(K.hariSuasana?.(g) === 5 ? { index: 2 } : g); }
  latar(c) {
    this.kampung(c, CAKRA, '#8f86dc', '#86c45f', false, [['masjid', 250, 0.56], ['gunung', 760, 0.66]]); const { L, R, B } = this, r = random(61);
    const hijau = c.createLinearGradient(0, CAKRA, 0, TEPI); hijau.addColorStop(0, '#b5dc7c'); hijau.addColorStop(1, '#63ad58'); c.fillStyle = hijau; c.fillRect(L - 20, CAKRA + 48, R - L + 40, TEPI - CAKRA);
    // Pagar tanaman jauh: menutup kaki rumah.
    for (let x = L - 30, i = 0; x < R + 60; x += 50, i++) { const q = 30 + r() * 15; bulat(c, x, CAKRA + 52, q, i % 2 ? '#3c9c5c' : '#2f8a58'); bulat(c, x - 9, CAKRA + 42, q * 0.55, '#64bd63'); }
    kotak(c, L - 20, CAKRA + 58, R - L + 40, 46, 0, '#8ccb66');
    const air = c.createLinearGradient(0, TEPI, 0, Math.max(B, 1320)); for (const [u, h] of [[0, '#ffd3a1'], [0.16, '#ffb79b'], [0.42, '#dc85a6'], [0.72, '#94649f'], [1, '#54458f']]) air.addColorStop(u, h); c.fillStyle = air; c.fillRect(L - 20, TEPI, R - L + 40, B - TEPI + 20);
    // Pantulan pepohonan di tepi jauh.
    for (let x = L - 30; x < R + 60; x += 88) lonjong(c, x, TEPI + 8, 62, 18 + r() * 20, 'rgba(70,120,84,.34)'); kotak(c, L - 20, TEPI - 16, R - L + 40, 25, 0, TINTA); kotak(c, L - 20, TEPI - 22, R - L + 40, 23, 0, '#a75f3e'); kotak(c, L - 20, TEPI - 26, R - L + 40, 12, 0, '#8ccb66');
  }

  /** Seruan besar di langit, di kanan kepala pejalan. Yang baru menggantikan yang lama. */
  seru(text, size, color = '#fff') { this.words = this.words.filter(w => !w.seru); const n = this.words.length; this.kata(640, 320, text, color, size); if (this.words[n]) this.words[n].seru = true; }

  handle(e, g) {
    const x = (e.x ?? 0) - this.kam;
    if (e.type === 'tapak') {
      this.pas = { ...e, at: this.t }; const p = g.pulau[g.posisi]; p.injak = true; if (p.jenis !== 'finis') this.percik(x, G, e.pas ? 16 : 7, e.pas ? [jambu, kunyit, '#fff'] : ['#fff', krem], e.pas ? 340 : 200);
      this.words = this.words.filter(w => w.text[0] !== '+'); this.kata(x, G + 138, '+' + e.poin, '#ffe337', e.pas ? 62 : 48); if (e.lompat) this.seru(Alat.t("Langkah panjang!"), 64); else if (e.n >= 3) this.seru(Alat.t("Pas {0} kali!", e.n), 68); return;
    }
    if (e.type === 'jatuh') {
      this.luput = { ...e, at: this.t }; this.getar(13); if (e.why === 'cebur' || e.why === 'tenggelam') this.cipratan(x); else if (e.why === 'bebek') this.percik(x, G - 60, 16, ['#fff', '#fffdf2', '#dbe6ea'], 360, 'kertas', 160);
      this.seru({ cebur: Alat.t("Nyemplung!"), bebek: Alat.t("Kwek!"), goyah: Alat.t("Goyah!"), tenggelam: Alat.t("Tenggelam!") }[e.why], 74, '#ffd0de'); return;
    }
    if (e.type === 'angin') { this.seru(e.arah > 0 ? Alat.t("Angin dari belakang!") : Alat.t("Angin dari depan!"), 50); return; }
    if (e.type === 'win') { const n = this.R - this.L > 1400 ? 70 : 46; this.percik(560, 480, n, [jambu, kunyit, '#fff', '#25a99d'], 820, 'kertas'); }
  }

  cipratan(x, besar = 1.7) { this.percik(x, G + 10, 34, ['#fff', '#ffd9c0', '#d59ac4'], 560); for (const i of [0, 1, 2]) this.riak.push({ x: x + this.kam, t: -i * 0.16, besar }); }

  /** Tepi jauh: pohon, pot, umbul-umbul, dan warga yang menonton. Ikut bergeser bersama jalurnya. */
  tepian(c, g, t) {
    const jarak = 330, a = Math.floor((this.L + this.kam - 260) / jarak), b = Math.ceil((this.R + this.kam + 260) / jarak), raut = this.raut(g);
    for (let i = a; i <= b; i++) { // tali umbul-umbul di belakang semuanya
      const x = i * jarak - this.kam + 60; garis(c, x, 742, x, 556, 17, TINTA); garis(c, x, 742, x, 556, 8, '#e0b060'); c.strokeStyle = TINTA; c.lineWidth = 5; c.beginPath(); c.moveTo(x, 562); c.quadraticCurveTo(x + jarak / 2, 622, x + jarak, 562); c.stroke();
      for (let k = 1; k < 7; k++) { const u = k / 7, px = x + jarak * u, py = 562 + 120 * u * (1 - u), q = t ? Math.sin(t * 3 + i + k) * 3 : 0; c.fillStyle = ['#fff', jambu, kunyit, '#25a99d'][(k + i * 2 & 3)]; c.strokeStyle = TINTA; c.lineWidth = 5; c.beginPath(); c.moveTo(px - 13, py); c.lineTo(px + 13, py); c.lineTo(px + q, py + 30); c.closePath(); c.stroke(); c.fill(); }
    }
    for (let i = a; i <= b; i++) {
      const x = i * jarak - this.kam + 60 + jarak / 2, u = undi(i, 1); if (this.menu && x < -90) continue;
      if (u < 0.3) { lonjong(c, x, 740, 74, 11, 'rgba(36,70,50,.3)'); garis(c, x, 738, x, 640, 30, TINTA); garis(c, x, 738, x, 640, 19, '#9a6236'); for (const [dx, dy, q] of [[-52, 606, 48], [50, 604, 50], [0, 560, 62]]) bulat(c, x + dx, dy, q + 7, TINTA); for (const [dx, dy, q, h] of [[-52, 606, 48, '#3c9c5c'], [50, 604, 50, '#3c9c5c'], [0, 560, 62, '#52b162']]) bulat(c, x + dx, dy, q, h); bulat(c, x - 18, 540, 27, '#82cf6f'); for (const [dx, dy] of [[-56, 620], [26, 586], [58, 622], [-12, 600]]) { bulat(c, x + dx, dy, 12, TINTA); bulat(c, x + dx, dy, 8, '#ffb02e'); } }
      else if (u < 0.78) for (const o of u < 0.55 ? [-52, 52] : [0]) { const who = Math.floor(undi(i, 3 + o) * 60); penonton(c, x + o, 744 - Math.abs(o % 7), 0.86, who === 8 ? 21 : who, { t: t && t + i * 0.7 + o, look: clamp((KIRI + 100 - x) / 400, -0.9, 0.9), rasa: raut === 'kaget' || raut === 'sedih' ? 'kaget' : raut === 'tawa' ? 'tawa' : '' }); }
      else { lonjong(c, x, 742, 70, 10, 'rgba(36,70,50,.3)'); for (const [dx, h] of [[-38, 0], [34, 1]]) { for (const q of [-0.8, -0.3, 0.3, 0.8]) { c.save(); c.translate(x + dx, 700); c.rotate(q); bentuk(c, 'M0 4 Q-20 -34 0 -74 Q20 -34 0 4Z', h ? '#4fb05a' : '#3c9c5c', TINTA, 6); c.restore(); } c.save(); c.translate(x + dx, 742); bentuk(c, 'M-28 -48 H28 L21 0 H-21Z', h ? '#3d8fe0' : '#e4643a', TINTA, 7); kotak(c, -24, -44, 48, 9, 3, 'rgba(255,255,255,.4)'); c.restore(); } }
    }
  }
  /** Rumpun rumput di tepi dekat, paling depan. */
  rumpun(c, x, y, s, t, i) { c.save(); c.translate(x, y); c.scale(s, s); for (const [a, h, w] of [[-0.62, 0.72, '#2b6f55'], [0.58, 0.78, '#2b6f55'], [-0.28, 1, '#3b8a55'], [0.24, 0.92, '#3b8a55'], [-0.02, 0.66, '#5aa85c']]) { c.save(); c.rotate(a + (t ? Math.sin(t * 1.3 + a * 3) * 0.03 : 0)); c.scale(1, h); bentuk(c, 'M-15 4 Q-13 -62 9 -132 Q16 -60 15 4Z', w, TINTA, 6); c.restore(); } if (i % 3 === 0) { bulat(c, 42, -66, 15, TINTA); bulat(c, 42, -66, 10, '#fff'); bulat(c, 42, -66, 4, kunyit); } c.restore(); }
  /** Kilau air dan daun hanyut. Semuanya bergeser bersama jalur, jadi laju jalannya terasa. */
  air(c, t) {
    const lebar = this.R - this.L + 400, geser = (x, f = 1) => ((x - this.kam * f) % lebar + lebar) % lebar + this.L - 200; c.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const y = TEPI + 24 + (i * 0.618 % 1) * (this.B - TEPI - 30), x = geser(i * 397), w = 34 + (i % 5) * 21, q = t ? Math.sin(t * 1.4 + i) * 9 : 0; c.strokeStyle = y < G ? 'rgba(255,250,226,.7)' : 'rgba(255,214,206,.34)'; c.lineWidth = 6; c.beginPath(); c.moveTo(x - w + q, y); c.lineTo(x + w + q, y); c.stroke(); }
    for (let i = 0; i < 7; i++) { const y = [806, 1040, 1120, 842, 1210, 1310, 1400][i]; if (y > this.B - 40) continue; c.save(); c.translate(geser(i * 613 + 200), y + (t ? Math.sin(t * 1.3 + i) * 3 : 0)); c.rotate(i * 1.1 + (t ? Math.sin(t * 0.5 + i) * 0.2 : 0)); bentuk(c, 'M-22 0 Q-6 -17 23 0 Q-6 16 -22 0Z', i % 2 ? '#ffcf4d' : '#8fce5e', TINTA, 5); garis(c, -14, 0, 12, 0, 3, 'rgba(41,28,54,.5)'); c.restore(); }
  }

  /** Letak semua bagian tubuh pada saat ini, dipakai untuk orangnya dan pantulannya. */
  rangka(g, t) {
    const kaki = [...g.kaki], angkat = [0, 0], i = g.giliran, L = g.lama, naik = g.state === 'win' && t ? Math.abs(Math.sin(g.end * 6)) * 34 * Math.max(0, 1 - g.end * 0.3) : 0; let putar = 0, tenggelam = 0;
    if (g.fase === 'ayun') { const u = clamp(L / LEWAT, 0, 1); kaki[i] = g.ujung; angkat[i] = 42 * halus(u) + Math.sin(u * Math.PI) * 26; }
    else if (g.fase === 'turun') { const u = clamp(L / TURUN, 0, 1); kaki[i] = g.ujung; angkat[i] = 42 * (1 - u * u); }
    else if (g.fase === 'jatuh') {
      const kalah = g.state === 'lose', u = clamp(L / JATUH, 0, 1), a = clamp(u / 0.34, 0, 1), b = kalah ? 0 : clamp((u - 0.42) / 0.5, 0, 1);
      if (g.sebab === 'cebur' || g.sebab === 'bebek') { kaki[i] = g.jatuhDi + (g.kaki[i] - g.jatuhDi) * halus(b); angkat[i] = (g.sebab === 'cebur' ? -58 * a * (1 - b) : Math.sin(a * Math.PI) * 50) + Math.sin(b * Math.PI) * 70; putar = (1 - b) * (g.sebab === 'cebur' ? 0.15 : 0.1) * Math.sin(a * 2.2) + (1 - u) * (t ? Math.sin(L * 26) * 0.06 : 0); }
      else if (g.sebab === 'goyah') putar = Math.sin(a * 3 + 1) * 0.34 * (1 - b);
      else tenggelam = 90 * a * (1 - b);
      if (kalah) putar += 1.45 * clamp((L - 0.3) / 0.5, 0, 1) ** 2; // nyawa terakhir: ambruk ke depan
    }
    const goyang = g.state === 'play' && g.fase !== 'jatuh' ? g.goyah ** 2 * (t ? Math.sin(t * 6.5) : 0.6) : 0; putar += goyang * 0.17;
    const tinggi = g.level.tinggi, basah = g.fase === 'jatuh' && (g.sebab === 'cebur' || g.sebab === 'tenggelam') && !(g.state === 'lose' && L > 0.5), apung = [0, 1].map(k => { const p = g.di(g.kaki[k]); return p?.jenis === 'gedebok' ? p.beban * 40 : 0; });
    const tx = kaki, ty = [0, 1].map(k => G - angkat[k] + (angkat[k] ? 0 : apung[k]) + tenggelam - naik), bx = (tx[0] + tx[1]) / 2, renggang = Math.abs(tx[1] - tx[0]), s = 1 - i, dasar = ty[s] - tinggi * Math.cos(renggang / 2 / (tinggi + 133)) + 8;
    const jauh = 20 + 26 * clamp(renggang / 120, 0, 1), depan = tx[1] >= tx[0] ? 1 : 0, hx = [0, 1].map(k => bx + (k === depan ? jauh : -jauh) * S), hy = dasar - 102 * S; return { tx, ty, bx, dasar, hx, hy, tinggi, putar, jauh, depan, basah, poros: [bx, Math.max(...ty)] };
  }
  pejalan(c, g, t, q, cermin) {
    const siapa = this.pemain(21), d = typeof siapa === 'number' ? K.WARGA[siapa] : siapa, k = this.kam; c.save(); c.translate(q.poros[0] - k, q.poros[1]); c.rotate(q.putar); c.translate(-q.poros[0], -q.poros[1]);
    if (q.basah) { c.beginPath(); c.rect(q.bx - 900, G - 1600, 1800, 1614); c.clip(); } // bagian yang masuk air tidak terlihat
    const injak = [0, 1].map(i => tiang(c, q.tx[i], q.ty[i], q.hx[i], q.hy, q.tinggi, false)), hx = q.bx, hy = q.dasar - 62 * S;
    // Kaki 0 di belakang badan, kaki 1 di depannya.
    tiang(c, q.tx[0], q.ty[0], q.hx[0], q.hy, q.tinggi); betis(c, d, hx - 8, hy, ...injak[0]);
    tangan = [q.jauh, q.jauh]; betis(c, d, hx + 8, hy, ...injak[1]);
    if (ROK.has(d.bawah)) { const [a, b] = [Math.min(injak[0][0], injak[1][0]), Math.max(injak[0][0], injak[1][0])], w = d.bawah === 'rok' ? 0.35 : 0.72, y = hy + (d.bawah === 'rok' ? 46 : 66); c.beginPath(); c.moveTo(hx - 40, hy - 10); c.lineTo(hx + 40, hy - 10); c.lineTo(hx + 42 + (b - hx) * w * 0.8, y); c.quadraticCurveTo(hx, y + 12, hx - 42 - (hx - a) * w * 0.8, y); c.closePath(); c.strokeStyle = TINTA; c.lineWidth = 9; c.stroke(); c.fillStyle = d.bawah === 'gamis' ? d.shirt : d.pants; c.fill(); }
    const gawat = g.goyah > 0.62 && g.state === 'play', takut = g.fase === 'jatuh'; orang(c, hx, hy + 55 * S, S, siapa, { legs: false, rata: true, t: t && t * 0.8, pose: 'egrang', look: g.state === 'win' ? 0 : 0.75, rasa: takut && !(g.state === 'lose' && g.end > 0.8) ? 'kaget' : this.raut(g, gawat ? 'kaget' : '') });
    tiang(c, q.tx[1], q.ty[1], q.hx[1], q.hy, q.tinggi);
    for (const i of [0, 1]) { const x = q.hx[i], lurus = (x - q.tx[i]) / (q.hy - q.ty[i]); if (i || q.jauh > 24) for (const [r, h] of [[17, TINTA], [12, d.skin]]) { bulat(c, x, q.hy, r, h); } if (i) for (const v of [-5, 4]) garis(c, x - 8, q.hy + v, x + 7, q.hy + v + lurus * 4, 3, TINTA); }
    if (gawat && !cermin) for (const o of [-1, 1]) { const u = t ? (t * 1.6 + (o > 0 ? 0.5 : 0)) % 1 : 0.4; c.save(); c.globalAlpha = 1 - u; c.translate(hx + o * (66 + u * 34), q.dasar - 205 * S + u * 22); c.rotate(o * 0.7); bentuk(c, 'M0 -15 Q10 2 0 8 Q-10 2 0 -15Z', '#bfe3ff', TINTA, 5); c.restore(); }
    c.restore();
  }
  /** Bayangan jatuhnya ujung bambu: kuning kalau di bawahnya kering. */
  bidik(c, g, t) {
    if (g.fase !== 'ayun' || g.lama < LEWAT * 0.8) return; const p = g.di(g.ujung), x = g.ujung - this.kam, aman = p && !g.terhalang(p, g.ujung), y = G;
    for (const [w, h] of [[17, TINTA], [8, aman ? kunyit : '#fff']]) { c.strokeStyle = h; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, 40, 17, 0, 0, TAU); c.stroke(); }
  }
  bebek(c, g, p, t, depan) {
    const d = g.bebekDi(p); if (d == null || (d > 0.02) !== depan) return; const x = p.tanda - this.kam, naik = Math.abs(d) < 0.5, y = G + (d < 0 ? d * 118 : d * 150), samar = clamp((1 - Math.abs(d)) * 5, 0, 1);
    c.save(); c.globalAlpha = samar; hewan(c, 'bebek', x + d * 46, y + 2, 1.06 + d * 0.1, { t: t + p.i, aksi: naik ? (d ? 'jalan' : '') : 'renang', arah: p.i % 2 ? 1 : -1 }); c.restore();
  }

  main(c, g, t) {
    const dt = clamp(this.t - (this.tadi ?? this.t), 0, 0.05), k = this.kam += (g.badan - KIRI - this.kam) * (1 - Math.exp(-dt * 7)), q = this.rangka(g, t); this.tadi = this.t;
    if (g.state === 'lose' && g.fase === 'jatuh' && g.lama > 0.78 && !this.ambruk) { this.ambruk = true; this.cipratan(q.bx - k + 300, 2.6); this.cipratan(q.bx - k + 120, 1.4); }
    this.tepian(c, g, t); this.air(c, t);
    // Pantulan di air, lalu pijakan menutupinya.
    c.save(); c.beginPath(); c.rect(this.L - 20, G, this.R - this.L + 40, this.B - G + 20); c.clip(); c.globalAlpha = 0.3; c.translate(0, G * 2 + 26); c.scale(1, -1); this.pejalan(c, g, t, q, true); c.restore();
    for (let i = 0; i < 9; i++) { const y = G + 70 + i * 62; if (y > this.B) break; const w = 130 - i * 5, x = q.bx - k + (t ? Math.sin(t * 2 + i * 1.7) * 26 : i % 2 * 20); kotak(c, x - w, y, w * 2, 7, 4, 'rgba(255,205,205,.3)'); }
    for (const r of this.riak) { r.t += dt; if (r.t < 0) continue; const u = r.t / 1.1; c.globalAlpha = clamp(1 - u, 0, 1); c.strokeStyle = '#fff1e2'; c.lineWidth = 8 * (1 - u) + 1; c.beginPath(); c.ellipse(r.x - k, G + 14, 30 + u * 130 * r.besar, 10 + u * 36 * r.besar, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; this.riak = this.riak.filter(r => r.t < 1.1);
    const tampak = g.pulau.filter(p => p.x + p.w / 2 > this.L + k - 60 && p.x - p.w / 2 < this.R + k + 200);
    for (const p of tampak) pijakan(c, p, p.x - k, t); for (const p of tampak) { if (p.jenis === 'finis') gapura(c, p.x - k, t); this.bebek(c, g, p, t, false); }
    this.bidik(c, g, t); this.pejalan(c, g, t, q); for (const p of tampak) this.bebek(c, g, p, t, true);
    const a = g.angin; if (a) { const kuat = a.tiup ? 0.85 : 0.35 * Math.min(1, a.t * 2); c.save(); c.globalAlpha = kuat; c.strokeStyle = '#fff'; c.lineWidth = 9; for (let i = 0; i < 6; i++) { const lebar = this.R - this.L + 500, x = ((t * 760 * a.arah + i * 430) % lebar + lebar) % lebar + this.L - 250, y = 500 + i * 62, o = a.arah; c.beginPath(); c.moveTo(x - 190 * o, y); c.bezierCurveTo(x - 80 * o, y - 30, x - 20 * o, y + 24, x + 70 * o, y - 4); c.arc(x + 70 * o, y - 30, 26, TAU / 4, o > 0 ? -TAU * 0.42 : -TAU * 0.08, o > 0); c.stroke(); } c.restore(); }
    if (this.B > 1290) for (let i = 0, lebar = this.R - this.L + 400, n = Math.ceil(lebar / 210); i < n; i++) { const x = ((i * lebar / n + undi(i, 5) * 90 - k * 1.25) % lebar + lebar) % lebar + this.L - 200; this.rumpun(c, x, this.B + 14, 0.8 + undi(i, 6) * 0.5, t && t + i, i); }
  }
};
})(globalThis);
