// Gambar Kunang-Kunang: sawah berair di bawah bulan, galah bambu dengan selendang jambu, dan toples yang makin terang.
(function (root) {
'use strict';
const { random, clamp } = root.Alat, { TAU, TINTA, Lapangan, bentuk, garis, kotak, bulat, lonjong, orang, penonton, hewan } = root.Kampung, { CUKUP, TOPLES, ANCANG, TIUP, TERBANG, ATAS } = root.Sim;
const jambu = '#ed3372', kunyit = '#ffc928', krem = '#fff4d0', cahaya = '#efff7a', CAKRA = 292, PEMATANG = 1034, KAKI = 1158, ANAK = 486, TOPLES_X = 770, S = 1.16;
/* ---------- cahaya ---------- */
// Pendar digambar sekali, lalu ditempel dengan mode terang. Jauh lebih ringan daripada gradasi tiap bingkai.
const pendar = warna => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 2, 64, 64, 64); for (const [u, a] of [[0, 0.95], [0.16, 0.62], [0.42, 0.2], [1, 0]]) g.addColorStop(u, `rgba(${warna},${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return cv; };
const HIJAU = pendar('226,255,96'), HANGAT = pendar('255,196,92');
function sinar(c, x, y, rx, ry, kuat, cv = HIJAU) { if (kuat <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, kuat); c.drawImage(cv, x - rx, y - ry, rx * 2, ry * 2); c.restore(); }
/** Kunang-kunang: kepala dan sayap gelap, perutnya yang menyala. Yang padam tinggal garis luarnya. */
function kunang(c, x, y, a, terang, t, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); const kiri = Math.cos(a) < 0; c.scale(kiri ? -1 : 1, 1); c.rotate(-0.35);
  const k = 0.5 + 0.5 * Math.abs(Math.sin(t * 30)); for (const o of [0, 1]) { c.save(); c.translate(3, -5); c.rotate(-0.9 - o * 0.55); c.scale(1, k); lonjong(c, 0, -13, 6.500, 14, terang ? 'rgba(244,255,214,.72)' : 'rgba(170,180,226,.42)'); c.restore(); }
  lonjong(c, -6, 1, 14, 10.5, TINTA); lonjong(c, -6, 1, 10.5, 7.5, terang ? cahaya : '#59619a'); if (terang > 0.5) lonjong(c, -7, -1, 6, 3.6, '#fffff0');
  bulat(c, 8, -1, 8.5, TINTA); bulat(c, 8, -1, 5.5, terang ? '#e0553f' : '#6f76ad'); garis(c, 12, -6, 17, -12, 2.6, TINTA); garis(c, 14, -3, 20, -6, 2.6, TINTA); c.restore();
}
/** Tawon jauh lebih besar, belang, dan tidak berpendar. */
function tawon(c, x, y, arah, t, marah) {
  c.save(); c.translate(x, y + Math.sin(t * 7) * 3); c.scale(arah < 0 ? -1.06 : 1.06, 1.06); c.rotate(0.14); const k = t ? 0.55 + 0.45 * Math.abs(Math.sin(t * 38)) : 0.9;
  for (const a of [-0.75, 0.05]) { c.save(); c.translate(0, -12); c.rotate(a); c.scale(k, 1); lonjong(c, 0, -19, 12.5, 23, TINTA); lonjong(c, 0, -19, 9, 19.5, '#cfe6ff'); c.restore(); }
  bentuk(c, 'M-34 4 L-52 9 L-34 13Z', TINTA, TINTA, 5); const badan = 'M-38 8 Q-36 -14 -12 -15 Q6 -14 7 2 Q6 20 -12 21 Q-32 21 -38 8Z'; bentuk(c, badan, kunyit, TINTA, 8); c.save(); c.clip(new Path2D(badan)); for (const u of [-27, -11]) kotak(c, u, -20, 8.500, 46, 2, TINTA); c.restore();
  bulat(c, 17, 1, 18, TINTA); bulat(c, 17, 1, 13.5, '#ffad1f'); bulat(c, 21, -1, 6.5, '#fff'); bulat(c, 23, 0, 3.4, TINTA); garis(c, 12, -11, 27, -6, 4.5, marah ? '#e01f3d' : TINTA); garis(c, 18, 9, 26, 8, 3, TINTA); garis(c, 20, -14, 27, -25, 3.5, TINTA); garis(c, 25, -11, 36, -19, 3.5, TINTA); c.restore();
}
function kelelawar(c, x, y, arah, t) {
  const f = t ? Math.sin(t * 17) : 0.4; c.save(); c.translate(x, y); c.scale(arah, 1);
  for (const o of [-1, 1]) { c.save(); c.scale(o, 1); c.rotate(-f * 0.42); bentuk(c, 'M8 -4 Q30 -46 74 -34 Q96 -28 104 -6 Q88 -10 80 6 Q66 -4 54 12 Q42 0 28 16 Q18 12 8 14Z', '#9a74dd', TINTA, 9); bentuk(c, 'M12 2 Q34 -24 72 -28 M30 -2 L54 8 M50 -20 L79 3', null, '#6a46ad', 4.5); c.restore(); }
  bentuk(c, 'M-17 -20 L-15 -42 L-2 -27 H6 L17 -42 L19 -20 Q24 18 0 28 Q-24 18 -17 -20Z', '#7a55bf', TINTA, 9); for (const u of [-6, 9]) { bulat(c, u, -10, 7, '#fff6b8'); bulat(c, u + 2, -9, 3.2, TINTA); } bentuk(c, 'M-4 4 H9 L6 12 L3 5 L0 12Z', '#fff', TINTA, 2); c.restore();
}
function seru(c, x, y, t, warna = '#ff3550') { const q = 1 + (t ? 0.1 * Math.sin(t * 20) : 0); c.save(); c.translate(x, y); c.scale(q, q); bulat(c, 0, 0, 34, TINTA); bulat(c, 0, 0, 27, warna); kotak(c, -4.5, -17, 9, 22, 4, '#fff'); bulat(c, 0, 13, 5.5, '#fff'); c.restore(); }

/* ---------- selendang ---------- */
function alur(c, p) { c.beginPath(); c.moveTo(p[0].x, p[0].y); for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i].x, p[i].y, (p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2); c.lineTo(p.at(-1).x, p.at(-1).y); }
function selendang(c, p, t, lebar = 30) {
  if (p.length < 2) return; const q = p[0], r = p[Math.min(4, p.length - 1)], a = Math.atan2(q.y - r.y, q.x - r.x);
  c.save(); c.translate(q.x, q.y); c.rotate(a); for (const i of [-1, 0, 1]) { const g = i * 10 + (t ? Math.sin(t * 8 + i) * 4 : 0); garis(c, -4, i * 9, 26, g, 11, TINTA); garis(c, -4, i * 9, 26, g, 5.5, kunyit); } c.restore();
  c.save(); c.lineJoin = 'round'; c.lineCap = 'butt'; alur(c, p); c.strokeStyle = TINTA; c.lineWidth = lebar + 12; c.stroke(); c.strokeStyle = jambu; c.lineWidth = lebar; c.stroke(); c.strokeStyle = '#ff7aa8'; c.lineWidth = lebar * 0.62; c.stroke(); c.strokeStyle = jambu; c.lineWidth = lebar * 0.44; c.stroke();
  c.lineCap = 'round'; c.setLineDash([0.1, 30]); c.strokeStyle = krem; c.lineWidth = lebar * 0.42; c.stroke(); c.strokeStyle = '#c3124f'; c.lineWidth = lebar * 0.16; c.stroke(); c.restore();
}

/* ---------- toples ---------- */
const KACA = 'M-50 -128 H50 V-112 Q74 -98 74 -70 V-22 Q74 0 50 0 H-50 Q-74 0 -74 -22 V-70 Q-74 -98 -50 -112Z';
function toples(c, n, t, terbuka) {
  lonjong(c, 0, 2, 84, 14, 'rgba(10,16,52,.45)'); bentuk(c, KACA, 'rgba(160,214,240,.34)', TINTA, 11); sinar(c, 0, -58, 60 + n * 11, 58 + n * 9, n ? 0.34 + n * 0.055 : 0);
  for (let i = 0; i < n; i++) { const a = i * 2.4 + (t ? t * (0.7 + i % 3 * 0.25) : 0), x = Math.cos(a) * (18 + i * 7 % 32), y = -56 + Math.sin(a * 1.3 + i) * 36; kunang(c, x, y, Math.cos(a + 1.5) < 0 ? 3 : 0, 1, t && t + i, 0.72); }
  bentuk(c, 'M-60 -78 Q-64 -42 -58 -20', null, 'rgba(255,255,255,.75)', 8); bentuk(c, 'M-44 -12 H30', null, 'rgba(255,255,255,.32)', 6); bentuk(c, KACA, null, TINTA, 6);
  c.save(); if (terbuka) { c.translate(104, -4); c.rotate(0.5); c.translate(0, 126); } bentuk(c, 'M-66 -122 Q-62 -160 0 -162 Q62 -160 66 -122 Q50 -110 36 -121 Q20 -108 4 -120 Q-14 -108 -30 -121 Q-48 -110 -66 -122Z', kunyit, TINTA, 9); bentuk(c, 'M-54 -134 Q0 -124 54 -134', null, jambu, 9); for (const u of [-28, 0, 28]) bulat(c, u, -147 + Math.abs(u) * 0.1, 4.5, '#fff6cf'); c.restore();
}

root.Scene = class extends Lapangan {
  mulaiGame() { super.mulaiGame(); this.terbang = []; this.bebas = []; this.kilat = []; this.daun = []; this.isi = 0; this.buka = 0; this.ujung = null; this.tadi = undefined; this.terakhir = -9; }
  latar(c) {
    this.kampung(c, CAKRA, '#25307e', '#1d3f68', true, [['gunung', 250, 0.62], ['kincir', 690, 0.5]]); this.rombongan = ['pikul', 'ronda', 'becak']; this.lintasan = { s: 0.4, awal: 0.3 };
    const { L, R, B } = this, r = random(29), lebar = R - L;
    // Petak sawah berundak. Makin dekat makin lebar, dan airnya memantulkan langit.
    const tepi = [CAKRA + 10, 372, 486, 632, 812, PEMATANG + 30], lengkung = (i, x) => tepi[i] + Math.sin(x / 340 + i * 1.7) * (4 + i * 3.2);
    for (let i = 0; i < 5; i++) {
      const a = tepi[i], b = tepi[i + 1], air = c.createLinearGradient(0, a, 0, b); air.addColorStop(0, ['#43529a', '#2e4a85', '#234275', '#1c3867', '#182f5b'][i]); air.addColorStop(1, ['#2a4f80', '#1f4470', '#1a3c65', '#16335a', '#132b4f'][i]);
      c.beginPath(); c.moveTo(L, lengkung(i, L)); for (let x = L; x <= R + 40; x += 40) c.lineTo(x, lengkung(i, x)); c.lineTo(R, B); c.lineTo(L, B); c.closePath(); c.fillStyle = air; c.fill();
      // Padi muda berbaris. Warnanya dekat dengan air supaya kunang-kunang tetap paling terang.
      const sela = 30 + i * 19, baris = 2 + (i > 1) + (i > 3); for (let j = 0; j < baris; j++) for (let x = Math.floor(L / sela) * sela; x < R + sela; x += sela) { const u = x + (j % 2) * sela / 2 + (r() - 0.5) * 8, v = lengkung(i, u) + (b - a) * (j + 0.62) / baris, h = 11 + i * 6.5 + r() * 5; lonjong(c, u, v + 2, h * 0.7, 3 + i * 0.5, 'rgba(12,26,66,.3)'); c.strokeStyle = (x / sela + j) % 3 ? '#27696d' : '#2f7d76'; c.lineWidth = 2.6 + i * 0.7; c.beginPath(); for (const q of [-0.62, -0.2, 0.24, 0.66]) { c.moveTo(u, v); c.quadraticCurveTo(u + q * h * 0.3, v - h * 0.7, u + q * h, v - h * (1 - Math.abs(q) * 0.42)); } c.stroke(); }
      if (i) { for (const [w, h, n] of [[19 + i * 3, '#15294f', 0], [11 + i * 2, '#2c6a5c', -2], [3 + i, '#58a273', -6 - i]]) { c.beginPath(); for (let x = L - 20; x <= R + 40; x += 40) c[x < L ? 'moveTo' : 'lineTo'](x, lengkung(i, x) + n); c.strokeStyle = h; c.lineWidth = w; c.stroke(); } }
    }
    // Pantulan bulan patah-patah di air.
    for (let i = 0; i < 15; i++) { const v = 396 + i * 40 + r() * 10; lonjong(c, 690 + Math.sin(i * 2.1) * (8 + i * 2.5), v, 52 - i * 1.6 + r() * 26, 4 + i * 0.25, `rgba(255,243,196,${0.34 - i * 0.017})`); }
    this.orangan(c, 128, 486, 0.94);
    // Pematang tempat pemain berdiri.
    const darat = c.createLinearGradient(0, PEMATANG, 0, PEMATANG + 260); darat.addColorStop(0, '#3a8a62'); darat.addColorStop(1, '#1e5452'); c.beginPath(); c.moveTo(L - 20, PEMATANG + 18); for (let x = L; x <= R + 60; x += 60) c.quadraticCurveTo(x + 30, PEMATANG - 4 + Math.sin(x / 90) * 8, x + 60, PEMATANG + 14); c.lineTo(R + 60, B + 20); c.lineTo(L - 20, B + 20); c.closePath(); c.fillStyle = darat; c.fill(); c.strokeStyle = '#122449'; c.lineWidth = 9; c.stroke();
    for (let i = 0; i < 90; i++) { const x = L + r() * lebar, v = PEMATANG + 30 + r() * Math.max(160, B - PEMATANG), h = 13 + r() * 12; c.strokeStyle = i % 3 ? '#4fa46d' : '#236150'; c.lineWidth = 4; c.beginPath(); for (const q of [-0.6, 0, 0.6]) { c.moveTo(x, v); c.lineTo(x + q * h, v - h); } c.stroke(); }
    for (let i = 0; i < 16; i++) { const x = L + r() * lebar, v = PEMATANG + 46 + r() * 130; for (let k = 0; k < 4; k++) lonjong(c, x + Math.cos(k * 1.57) * 6, v + Math.sin(k * 1.57) * 6, 5, 5, i % 2 ? '#f6b6d0' : '#cfd6ff'); bulat(c, x, v, 4, kunyit); }
  }
  /** Orang-orangan sawah, ikut begadang. */
  orangan(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); garis(c, 0, 10, 0, -120, 15, TINTA); garis(c, 0, 10, 0, -120, 8, '#a8763d'); garis(c, -66, -84, 66, -90, 15, TINTA); garis(c, -66, -84, 66, -90, 8, '#a8763d');
    bentuk(c, 'M-54 -98 L54 -102 L58 -72 L28 -72 L32 -20 L14 -28 L2 -16 L-12 -28 L-30 -18 L-26 -70 L-56 -68Z', '#5b7fc4', TINTA, 7); bentuk(c, 'M-10 -62 h20 v18 h-20z', '#e88a4a', TINTA, 4); for (const o of [-1, 1]) for (const q of [-8, 0, 8]) garis(c, o * 57, -84, o * 74, -82 + q, 4, '#e0bd6a');
    bulat(c, 0, -124, 24, TINTA); bulat(c, 0, -124, 19, '#e9cf95'); for (const o of [-1, 1]) { garis(c, o * 8 - 3, -129, o * 8 + 3, -123, 3, TINTA); garis(c, o * 8 + 3, -129, o * 8 - 3, -123, 3, TINTA); } bentuk(c, 'M-8 -114 Q0 -108 8 -114', null, TINTA, 3); bentuk(c, 'M-44 -132 L0 -168 L44 -132 Q0 -122 -44 -132Z', '#d6a552', TINTA, 7); bentuk(c, 'M-22 -140 L0 -158 L20 -140', null, '#f3cf82', 4); c.restore();
  }
  /** Rumpun alang-alang di kedua tepi. Pendatang baru muncul dari sini. */
  alang(c, t) {
    for (const o of [-1, 1]) for (let i = 0; i < 11; i++) { const bulir = i % 4 === 1, x = 500 + o * (532 + (i * 37 % 88)), y = 1068 + (i % 3) * 16, h = (bulir ? 290 : 190) + (i * 61 % 120), g = (t ? Math.sin(t * 1.1 + i * 0.9) * 12 : 0) + (bulir ? o * 8 : ((i * 5 % 11) - 5) * 20), l = bulir ? 5 : 15;
      // Daunnya lebar di pangkal dan melengkung ke ujung yang runcing.
      c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x - l * 0.8 + g * 0.06, y - h * 0.72, x + g, y - h); c.quadraticCurveTo(x + l * 1.1 + g * 0.22, y - h * 0.62, x + l, y); c.closePath(); c.fillStyle = ['#2c7a68', '#37906f', '#24685f'][i % 3]; c.fill(); c.strokeStyle = '#122449'; c.lineWidth = 7; c.stroke(); if (bulir) { c.save(); c.translate(x + g, y - h); c.rotate(g * 0.012); lonjong(c, 0, -22, 12, 33, '#122449'); lonjong(c, 0, -22, 7.5, 28, '#d9b38a'); c.restore(); } }
  }

  handle(e, g) {
    if (e.type === 'bentang') { this.terakhir = this.t; return; }
    if (e.type === 'tangkap') {
      this.pas = { ...e, at: this.t }; this.kilat.push({ jejak: e.jejak, t: 0, warna: '240,255,130' }); e.kena.forEach((f, i) => this.terbang.push({ ...f, t: -0.1 - i * 0.055 }));
      this.kata(e.x, e.y - 30, '+' + e.poin, '#f4ff8a', 48 + Math.min(38, e.n * 5)); if (e.n >= 5) { this.kata(e.x, e.y - 118, Alat.t("{0} sekaligus!", e.n), '#fff', 56); this.percik(e.x, e.y, 20, [cahaya, '#fff', jambu], 460); } else this.percik(e.x, e.y, 8, [cahaya, '#fff'], 300); return;
    }
    if (e.type === 'kosong' || e.type === 'padam') { this.aksi = { ...e, at: this.t }; this.kilat.push({ jejak: e.jejak, t: 0, warna: '190,204,255' }); this.kata(e.x, e.y, e.type === 'padam' ? Alat.t("Sedang padam!") : Alat.t("Kosong!"), '#fff', 50); return; }
    if (e.type === 'sengat') { this.luput = { ...e, at: this.t }; this.kilat.push({ jejak: e.jejak, t: 0, warna: '255,60,90' }); this.getar(14); this.percik(e.x, e.y, 16, ['#ff3550', kunyit, '#fff'], 420); this.kata(e.x, e.y - 90, Alat.t("Tersengat!"), '#ffb0c4', 74); return; }
    if (e.type === 'robek') { this.luput = { ...e, at: this.t }; this.getar(14); this.percik(e.x, e.y, 24, [jambu, kunyit, krem], 460, 'kertas'); this.kata(e.x, e.y - 90, Alat.t("Robek!"), '#ffb0c4', 78); return; }
    if (e.type === 'penuh') { this.kata(TOPLES_X - 40, 900, Alat.t("Toples penuh!"), '#ffe337', 58); return; }
    if (e.type === 'angin') { this.kata(500, 470, Alat.t("Angin!"), '#fff', 62); for (let i = 0; i < 16; i++) this.daun.push({ x: 500 - e.arah * (620 + (i * 137) % 700), y: 380 + (i * 211) % 600, v: e.arah * (560 + (i * 83) % 260), t: i }); return; }
    if (e.type === 'win') { this.buka = 1; this.percik(TOPLES_X, 980, 50, [cahaya, '#fff', kunyit, jambu], 760); }
  }
  /** Isi toples terbang ke langit, lalu tinggal di sana sampai permainannya selesai. */
  lepaskan(n) { for (let i = 0; i < n; i++) { const a = (this.bebas.length * 0.618 + 0.21) % 1, b = (this.bebas.length * 0.377 + 0.4) % 1, atas = Math.max(this.T + 40, CAKRA - 430); this.bebas.push({ x: clamp(a, 0.04, 0.96) * (this.R - this.L) + this.L, y: atas + b * (CAKRA - 70 - atas), t: -i * 0.07, g: this.bebas.length }); } if (this.bebas.length > 70) this.bebas.splice(0, this.bebas.length - 70); }

  main(c, g, t) {
    const dt = clamp(this.t - (this.tadi ?? this.t), 0, 0.05); this.tadi = this.t; const { me, kain } = g, rasa = this.raut(g), bentang = kain.length > 0;
    for (const f of g.kunang) { const k = g.terang(f); sinar(c, f.x, f.y + 62, 44, 13, k * 0.6); } // pantulan di air
    sinar(c, TOPLES_X, KAKI - 30, 190 + this.isi * 12, 90 + this.isi * 6, this.isi * 0.06);
    // Kilat di dalam lingkaran yang baru tertutup.
    for (const k of this.kilat) { k.t += dt; const u = 1 - k.t / 0.45; if (u <= 0) continue; alur(c, [...k.jejak, k.jejak[0]]); c.closePath(); c.fillStyle = `rgba(${k.warna},${0.42 * u})`; c.fill(); c.strokeStyle = `rgba(${k.warna},${u})`; c.lineWidth = 12 + 26 * (1 - u); c.stroke(); } this.kilat = this.kilat.filter(k => k.t < 0.45);
    // Contoh lingkaran untuk langkah pertama latihan.
    if (g.calm && !g.hits && !bentang && !this.menu) { const k = [...g.kawan].sort((a, b) => Math.min(...g.tawon.map(w => Math.hypot(w.x - b.x, w.y - b.y))) - Math.min(...g.tawon.map(w => Math.hypot(w.x - a.x, w.y - a.y))))[0], a = (this.t * 2.4) % TAU, r = 148; c.beginPath(); c.arc(k.x, k.y, r, 0, TAU); c.setLineDash([24, 20]); for (const [h, w] of [[TINTA, 15], ['#fff', 7]]) { c.strokeStyle = h; c.lineWidth = w; c.stroke(); } c.setLineDash([]); const x = k.x + Math.cos(a) * r, y = k.y + Math.sin(a) * r; bulat(c, x, y, 27, TINTA); bulat(c, x, y, 20, jambu); bulat(c, x - 5, y - 6, 6, '#ffb3cc'); }
    for (const f of g.kunang) { const k = g.terang(f), q = k && t ? 0.86 + 0.14 * Math.sin(t * 5 + f.g) : k; sinar(c, f.x, f.y, 78, 78, q); kunang(c, f.x, f.y, f.vx < 0 ? 3 : 0, k, t && t + f.g, 1.12); }
    const rawan = g.state === 'play' ? g.rawan : []; for (const w of g.tawon) tawon(c, w.x, w.y, w.vx, t && t + w.g, w.marah > 0);
    this.alang(c, t);

    /* warga di pematang */
    for (const [x, y, who] of [[-150, 1150, 11], [-300, 1180, 40], [-440, 1146, 23], [-590, 1176, 6], [1160, 1152, 19], [1310, 1182, 34], [1450, 1150, 47], [1600, 1178, 3]]) if (x > this.L - 50 && x < this.R + 50 && !(this.menu && x < 0)) penonton(c, x, y, 1, who, { t: t && t + x, rasa: rasa === 'kaget' ? 'kaget' : '', look: x < 0 ? 0.8 : -0.8 });
    orang(c, 236, KAKI + 4, 0.98, 12, { t, pose: 'bawa', bawa: 'obor', look: 0.7, mood: 0.95, rasa: rasa || (g.gangguan ? 'kaget' : 'kagum') }); sinar(c, 292, KAKI - 190, 150, 150, 0.34 + (t ? Math.sin(t * 9) * 0.03 : 0), HANGAT); hewan(c, 'kodok', 352, KAKI + 26, 0.9, { t });
    const diTangan = bentang || g.keyboard || this.menu || matchMedia('(hover:hover)').matches || this.t - this.terakhir < 0.7, mau = diTangan ? me : { x: 600, y: 800 }, u = this.ujung || { x: mau.x, y: mau.y }, f = bentang || this.calm || this.bare ? 1 : 1 - Math.exp(-dt * 13); this.ujung = { x: u.x + (mau.x - u.x) * f, y: u.y + (mau.y - u.y) * f };
    const p = this.ujung, hx = ANAK + 47 * S, hy = KAKI - 111 * S, px = ANAK - 17 * S, py = KAKI - 98 * S; orang(c, ANAK, KAKI, S, this.pemain(25), { t, rata: true, pose: 'pancing', look: clamp((p.x - ANAK) / 260, -1, 1), rasa: rasa || (rawan.length ? 'kaget' : bentang ? 'kagum' : '') });
    // Galah bambu melentur ke arah selendang, selalu tipis supaya sawahnya tetap terlihat.
    const lentur = clamp((p.x - hx) * 0.16, -90, 90), galah = () => { c.beginPath(); c.moveTo(px, py); c.lineTo(hx, hy); c.quadraticCurveTo((hx + p.x) / 2 - lentur + 26, (hy + p.y) / 2 - 20, p.x, p.y); }; galah(); c.strokeStyle = TINTA; c.lineWidth = 15; c.stroke(); galah(); c.strokeStyle = '#e2b454'; c.lineWidth = 8; c.stroke(); c.setLineDash([5, 62]); c.strokeStyle = '#8f5a22'; c.lineWidth = 8; c.stroke(); c.setLineDash([]);
    bulat(c, hx, hy, 13, TINTA); bulat(c, hx, hy, 9, '#f2bb86');
    c.save(); c.translate(TOPLES_X, KAKI + 6); toples(c, this.isi, t, this.buka > 0); c.restore();

    /* selendang */
    if (kain.length > 1) {
      selendang(c, kain, t); if (g.panjang > CUKUP && g.state === 'play') { const a = kain[0], q = 1 + (t ? 0.16 * Math.sin(t * 9) : 0); c.beginPath(); c.arc(a.x, a.y, 33 * q, 0, TAU); for (const [h, w] of [[TINTA, 15], ['#fff', 7]]) { c.strokeStyle = h; c.lineWidth = w; c.stroke(); } } // ujung yang harus ditemui
    } else { const n = 8, gy = t || 0.6, arah = g.gangguan?.jenis === 'angin' ? g.gangguan.arah : 0.35; selendang(c, Array.from({ length: n }, (_, i) => { const v = 1 - i / (n - 1); return { x: p.x + v * 62 * arah + Math.sin(gy * 4 + v * 4) * 13 * v, y: p.y + v * 104 }; }), t, 26); }
    bulat(c, p.x, p.y, 15, TINTA); bulat(c, p.x, p.y, 9, kunyit);
    if (g.keyboard && g.state === 'play' && !this.menu && !bentang) { c.beginPath(); c.arc(p.x, p.y, 42, 0, TAU); c.setLineDash([20, 13]); c.lineDashOffset = -t * 26; for (const [h, w] of [[TINTA, 15], ['#fff', 7]]) { c.strokeStyle = h; c.lineWidth = w; c.stroke(); } c.setLineDash([]); }
    for (const w of rawan) seru(c, w.x + 6, w.y - 66, t);

    /* kelelawar dan angin */
    const gg = g.gangguan; if (gg?.jenis === 'kelelawar') {
      const q = g.kelelawar(); if (!q) { const x = gg.arah > 0 ? 64 : 936; c.save(); c.globalAlpha = t ? 0.86 + 0.14 * Math.sin(t * 15) : 1; c.beginPath(); for (let i = 0; i <= 28; i++) { const o = g.kelelawar(ANCANG - gg.t + (i * 38 + 90) / TERBANG + 0.001); if (o) c[i ? 'lineTo' : 'moveTo'](o.x, o.y); } c.setLineDash([0.1, 34]); for (const [h, w] of [[TINTA, 23], ['#ff9dbd', 14]]) { c.strokeStyle = h; c.lineWidth = w; c.stroke(); } c.restore(); seru(c, x, gg.y, t, '#8a5fd0'); } else kelelawar(c, q.x, q.y, gg.arah, t);
    }
    for (const b of this.daun) { b.x += b.v * dt; c.save(); c.translate(b.x, b.y + Math.sin(this.t * 5 + b.t) * 22); c.rotate(this.t * 4 + b.t); bentuk(c, 'M-22 0 Q0 -18 22 0 Q0 18 -22 0Z', b.t % 3 ? '#7cc98a' : kunyit, TINTA, 5); garis(c, -14, 0, 14, 0, 3, TINTA); c.restore(); } this.daun = this.daun.filter(b => Math.abs(b.x - 500) < 1500);
    if (gg?.jenis === 'angin' && g.state === 'play') { const a = clamp(gg.t / 0.2, 0, 1) * clamp((ANCANG + TIUP - gg.t) / 0.3, 0, 1), geser = t ? (t * 120) % 60 : 20; c.save(); c.globalAlpha = a; c.translate(500, ATAS + 36); c.scale(gg.arah, 1); for (const i of [0, 1, 2]) { c.save(); c.translate(-86 + i * 60 + geser * 0.5, 0); bentuk(c, 'M-14 -30 L16 0 L-14 30', null, TINTA, 24); bentuk(c, 'M-14 -30 L16 0 L-14 30', null, '#fff', 12); c.restore(); } c.restore(); }

    /* menuju toples, lalu dilepas ke langit */
    for (const b of this.terbang) { b.t += dt; const k = clamp(b.t / 0.55, 0, 1), q = k * k * (3 - 2 * k), x = b.x + (TOPLES_X - b.x) * q, y = b.y + (KAKI - 130 - b.y) * q - Math.sin(k * Math.PI) * 130; sinar(c, x, y, 52, 52, 0.9); kunang(c, x, y, TOPLES_X < b.x ? 3 : 0, 1, t && t + b.id, 1.12 - 0.35 * q); if (b.t >= 0.55) { b.sampai = true; if (++this.isi >= TOPLES) { this.isi -= TOPLES; this.lepaskan(TOPLES); } } } this.terbang = this.terbang.filter(b => !b.sampai);
    if (this.buka && !this.terbang.length && this.isi) { this.lepaskan(this.isi); this.isi = 0; }
    for (const b of this.bebas) { b.t += dt; const k = this.calm ? 1 : clamp(b.t / 1.7, 0, 1), q = 1 - (1 - k) ** 3, x = TOPLES_X + (b.x - TOPLES_X) * q + Math.sin(k * 9 + b.g) * 40 * (1 - k) + (t ? Math.sin(t * 0.7 + b.g) * 9 : 0), y = KAKI - 150 + (b.y - KAKI + 150) * q + (t ? Math.cos(t * 0.9 + b.g) * 7 : 0); if (b.t < 0) continue; const n = t ? 0.68 + 0.32 * Math.sin(t * 1.9 + b.g * 1.7) : 0.9; sinar(c, x, y, 40, 40, n); bulat(c, x, y, 5.5, '#fdffc9'); }
  }
};
})(globalThis);
