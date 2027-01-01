// Penanda tempat dan suasana hari. Dimuat setelah lewat.js.
// Yang jauh digambar tanpa garis tepi tinta, supaya tidak pernah disangka benda permainan.
(function (root) {
'use strict';
const K = root.Kampung, { TAU, mix, bulat, lonjong, kotak, bentuk, garis } = K;

/* ---------- penanda tempat ---------- */
// (0, 0) = kaki bangunan di cakrawala. w(warna) menggelapkan warna saat malam. Deretan rumah menutupi 90 satuan terbawah.
const LAMPU = '#ffd86f';
function kubah(c, x, y, r, warna, kilau) {
  c.save(); c.translate(x, y); c.scale(r / 60, r / 60);
  bentuk(c, 'M-52 0 Q-78 -44 -34 -72 Q-10 -88 0 -112 Q10 -88 34 -72 Q78 -44 52 0Z', warna);
  bentuk(c, 'M-40 -10 Q-56 -44 -24 -66', null, kilau, 7); bentuk(c, 'M14 -4 Q30 -44 8 -88 Q12 -80 34 -70 Q74 -44 50 -4Z', 'rgba(20,16,60,.16)');
  c.restore();
}
function sabit(c, x, y, r, warna) {
  c.save(); c.translate(x, y); c.scale(r / 10, r / 10); bentuk(c, 'M4 -9 A10 10 0 1 0 4 9 A7.500 7.500 0 1 1 4 -9Z', warna); c.restore();
}
const TEMPAT = {
  gunung: { diam(c, w, malam) {
    const a = malam ? '#3c2f72' : w('#7ba3cf'), b = malam ? '#4a3a86' : w('#98bbdc');
    bentuk(c, 'M-640 0 Q-440 -40 -300 -170 Q-250 -206 -205 -168 Q-90 -40 60 0Z', b);
    bentuk(c, 'M-430 0 Q-190 -70 -74 -296 Q-52 -330 -30 -318 Q-8 -306 14 -320 Q40 -332 60 -296 Q176 -70 460 0Z', a);
    bentuk(c, 'M14 -320 Q40 -332 60 -296 Q176 -70 460 0 H120 Q60 -120 40 -210 Q30 -270 14 -320Z', 'rgba(30,24,80,.13)');
    bentuk(c, 'M-74 -296 Q-52 -330 -30 -318 Q-8 -306 14 -320 Q40 -332 60 -296 L78 -258 Q56 -236 44 -262 Q28 -226 10 -258 Q-8 -214 -28 -256 Q-52 -226 -94 -258Z', malam ? '#7a6bb0' : '#f3f7ee');
    // sawah berundak di lereng
    ['#3f9d5d', '#63b85c', '#8bcc5e', '#57ad5b', '#a9d767'].forEach((hijau, i) => {
      const y = -168 + i * 19, l = 250 + i * 62;
      c.fillStyle = w(hijau); c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(-l * 0.72, y + 20, -l * 0.3, y + 4); c.quadraticCurveTo(0, y - 12, l * 0.34, y + 6); c.quadraticCurveTo(l * 0.74, y + 26, l, 0); c.fill();
      c.strokeStyle = malam ? 'rgba(190,180,255,.2)' : 'rgba(255,255,220,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-l * 0.62, y + 21); c.quadraticCurveTo(-l * 0.5, y + 12, -l * 0.3, y + 5); c.quadraticCurveTo(0, y - 11, l * 0.34, y + 7); c.stroke();
    });
  }, gerak(c, t, malam) { // asap tipis dari kawah
    for (let i = 0; i < 4; i++) { const u = (t * 0.06 + i / 4) % 1; lonjong(c, -6 + u * 88, -322 - u * 62, 14 + u * 34, 9 + u * 15, malam ? `rgba(190,175,235,${0.26 * (1 - u)})` : `rgba(255,255,255,${0.62 * (1 - u)})`); }
  } },

  masjid: { diam(c, w, malam) {
    const dinding = w('#fff7e3'), hijau = w('#1f9d78'), emas = w('#ffc637'), kilau = malam ? 'rgba(190,255,230,.22)' : 'rgba(225,255,235,.6)';
    kotak(c, 120, -300, 34, 300, 3, dinding); c.fillStyle = 'rgba(30,20,70,.12)'; c.fillRect(140, -300, 14, 300);
    for (const y of [-300, -214, -128]) { kotak(c, 110, y, 54, 11, 4, emas); }
    kotak(c, 126, -350, 22, 52, 2, dinding); kubah(c, 137, -346, 20, hijau, kilau); garis(c, 137, -382, 137, -396, 4, emas); sabit(c, 138, -404, 8, emas);
    for (const o of [-1, 1]) { c.save(); c.translate(137, -322); c.scale(o, 1); bentuk(c, 'M10 -5 L30 -14 V14 L10 5Z', w('#c5ccd6')); c.restore(); } // pengeras suara
    kotak(c, -132, -150, 236, 150, 4, dinding); kotak(c, -142, -160, 256, 14, 5, hijau); c.fillStyle = 'rgba(30,20,70,.1)'; c.fillRect(-132, -146, 236, 9);
    kotak(c, -62, -190, 96, 32, 3, dinding); kubah(c, -14, -188, 52, hijau, kilau); garis(c, -14, -282, -14, -302, 5, emas); sabit(c, -12, -313, 11, emas);
    for (const x of [-112, 84]) { kubah(c, x, -160, 19, emas, 'rgba(255,255,230,.6)'); }
    for (const x of [-98, -56, -14, 28, 70]) { c.save(); c.translate(x, -96); bentuk(c, 'M-14 34 V-14 Q-14 -30 0 -40 Q14 -30 14 -14 V34Z', malam ? LAMPU : '#2f7d8d'); c.restore(); }
  } },

  bianglala: { diam(c, w) {
    for (const o of [-1, 1]) { garis(c, 0, -262, o * 90, 0, 15, w('#5a3f9a')); garis(c, 0, -262, o * 90, 0, 6, w('#8d74cc')); }
  }, gerak(c, t, malam) {
    const warna = ['#ff5b8d', '#ffd23f', '#35c0ae', '#ff8a2b'], gelap = h => malam ? mix(h, '#2a1f5a', 0.24) : h, r = 138, a0 = t * 0.16;
    c.save(); c.translate(0, -262);
    if (malam) { const g = c.createRadialGradient(0, 0, 40, 0, 0, 230); g.addColorStop(0, 'rgba(255,190,120,.3)'); g.addColorStop(1, 'rgba(255,190,120,0)'); bulat(c, 0, 0, 230, g); }
    for (const [q, tebal] of [[r, 9], [r * 0.62, 5]]) { c.strokeStyle = gelap('#b9a4ea'); c.lineWidth = tebal; c.beginPath(); c.arc(0, 0, q, 0, TAU); c.stroke(); }
    for (let i = 0; i < 8; i++) { const a = a0 + i * TAU / 8; garis(c, 0, 0, Math.cos(a) * r, Math.sin(a) * r, 4, gelap('#b9a4ea')); }
    for (let i = 0; i < 16; i++) { const a = a0 + (i + 0.5) * TAU / 16, nyala = malam && Math.sin(t * 4 + i * 1.6) > -0.2; bulat(c, Math.cos(a) * r, Math.sin(a) * r, 5, nyala ? '#fff3b0' : gelap('#ffd98c')); }
    for (let i = 0; i < 8; i++) { const a = a0 + i * TAU / 8, x = Math.cos(a) * r, y = Math.sin(a) * r, k = gelap(warna[i % 4]); kotak(c, x - 18, y + 16, 36, 19, 7, k); garis(c, x - 14, y + 2, x - 14, y + 18, 3, gelap('#fff3d6')); garis(c, x + 14, y + 2, x + 14, y + 18, 3, gelap('#fff3d6')); c.save(); c.translate(x, y); bentuk(c, 'M-23 5 Q0 -23 23 5Z', k); c.restore(); }
    bulat(c, 0, 0, 20, gelap('#5a3f9a')); bulat(c, 0, 0, 12, gelap('#ffd23f')); c.restore();
  } },

  gapura: { diam(c, w) { // candi bentar: satu bangunan yang terbelah dua
    for (const o of [-1, 1]) {
      c.save(); c.scale(o, 1);
      bentuk(c, 'M58 0 V-286 L72 -262 H84 V-238 H100 V-206 H116 V-168 H132 V-122 H148 V-70 H164 V0Z', w('#c9653c'));
      bentuk(c, 'M58 0 V-286 L66 -272 V0Z', w('#e98b55'));
      for (const [x, y, l] of [[62, -240, 42], [62, -208, 58], [62, -170, 74], [62, -124, 90], [62, -74, 106]]) { kotak(c, x, y, l, 8, 2, w('#ffcf6b')); kotak(c, x, y + 8, l, 5, 0, 'rgba(60,16,40,.2)'); }
      for (const [x, y] of [[84, -188], [92, -146], [100, -98]]) bunga4(c, x, y, 9, w('#ffe2a1'));
      for (const [x, y] of [[104, -238], [120, -206], [136, -168], [152, -122]]) { c.save(); c.translate(x - 5, y); bentuk(c, 'M-9 0 Q-4 -20 9 -22 Q12 -8 7 0Z', w('#ffcf6b')); c.restore(); }
      c.restore();
    }
  } },

  joglo: { diam(c, w, malam) {
    for (const x of [-136, -74, 74, 136]) { kotak(c, x - 7, -112, 14, 112, 2, w('#8a4b2c')); kotak(c, x - 12, -112, 24, 10, 3, w('#ffc637')); }
    kotak(c, -62, -112, 124, 112, 2, w('#b97342')); for (const x of [-46, -16, 14]) kotak(c, x, -98, 30, 98, 2, malam ? LAMPU : w('#7c432c'));
    bentuk(c, 'M-190 -96 Q-120 -122 -82 -160 H82 Q120 -122 190 -96 V-88 H-190Z', w('#a84a30')); bentuk(c, 'M-94 -152 Q-58 -190 -44 -246 H44 Q58 -190 94 -152Z', w('#c65c39')); bentuk(c, 'M44 -246 Q58 -190 94 -152 H30 Q28 -200 16 -246Z', 'rgba(50,10,50,.16)');
    bentuk(c, 'M-176 -104 Q-116 -124 -78 -154 M176 -104 Q116 -124 78 -154', null, w('#e58a55'), 4); kotak(c, -52, -254, 104, 11, 5, w('#7c3325'));
    for (const o of [-1, 1]) { c.save(); c.translate(o * 48, -250); c.scale(o, 1); bentuk(c, 'M-4 4 Q16 4 20 -20 Q2 -18 -4 4Z', w('#ffc637')); c.restore(); }
  } },

  gadang: { diam(c, w, malam) {
    for (let x = -150; x <= 150; x += 50) garis(c, x, -40, x, 0, 9, w('#6d3b2a'));
    kotak(c, -172, -116, 344, 80, 2, w('#b4442f')); kotak(c, -172, -62, 344, 9, 0, w('#ffc637')); kotak(c, -172, -116, 344, 8, 0, w('#ffc637'));
    for (let x = -144; x <= 130; x += 48) { kotak(c, x, -101, 26, 34, 3, malam ? LAMPU : w('#4a2434')); kotak(c, x + 11, -101, 4, 34, 0, w('#ffe2a1')); }
    bentuk(c, 'M-188 -112 Q-196 -170 -226 -236 Q-176 -178 -118 -168 Q-96 -210 -102 -268 Q-62 -190 0 -186 Q62 -190 102 -268 Q96 -210 118 -168 Q176 -178 226 -236 Q196 -170 188 -112Z', w('#5d3a4f'));
    bentuk(c, 'M-180 -124 Q-160 -152 -118 -152 Q-60 -152 0 -166 Q60 -152 118 -152 Q160 -152 180 -124', null, w('#8d6076'), 6); for (const [x, y] of [[-226, -236], [-102, -268], [102, -268], [226, -236]]) bulat(c, x, y, 5, w('#ffc637'));
  } },

  kincir: { diam(c, w) { garis(c, 0, 0, 0, -262, 12, w('#9a6a3a')); garis(c, -2, 0, -2, -262, 4, w('#d9a75f')); garis(c, 0, -60, 44, 0, 7, w('#9a6a3a')); garis(c, 0, -60, -44, 0, 7, w('#9a6a3a')); },
    gerak(c, t, malam) {
      c.save(); c.translate(0, -262); garis(c, 0, 0, 50, 10, 6, malam ? '#5c4570' : '#b9854c'); c.save(); c.translate(54, 11); bentuk(c, 'M0 0 L34 -20 V24Z', malam ? '#8a3a6b' : '#ed3372'); c.restore(); c.rotate(t * 1.5 + 0.4);
      for (let i = 0; i < 4; i++) { c.rotate(TAU / 4); bentuk(c, 'M-4 0 L-7 -96 Q10 -104 22 -90 L5 0Z', malam ? '#a79bd0' : ['#fff3d6', '#ffd23f'][i % 2]); } bulat(c, 0, 0, 10, malam ? '#5c4570' : '#a3502e'); c.restore();
    } },
};
function bunga4(c, x, y, r, warna) { for (let i = 0; i < 4; i++) { const a = i * TAU / 4; lonjong(c, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.55, r * 0.28, warna, a); } }
/** daftar: [[jenis, x, skala], ...]. Bagian diam masuk latar; bagian bergerak dipanggil tiap bingkai dengan t. */
function tempat(c, daftar, y, { malam = false, t = null } = {}) {
  const w = h => malam ? mix(h, '#231c50', 0.58) : h;
  for (const [jenis, x, s = 1] of daftar) {
    const d = TEMPAT[jenis]; if (t !== null && !d.gerak) continue;
    c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; if (t === null) d.diam(c, w, malam); else d.gerak(c, t, malam); c.restore();
  }
}

/* ---------- suasana hari ---------- */
// Senin sampai Minggu. atas dan bawah = [warna campuran, kadarnya] untuk langit; surya = [x, tinggi di atas cakrawala, jari-jari].
const SIANG = [
  { nama: 'kabut', atas: ['#ffd9c2', 0.3], bawah: ['#fff3cf', 0.6], surya: [215, 168, 88, '#fff4c0'], efek: 'kabut' },
  { nama: 'cerah' },
  { nama: 'angin', atas: ['#4fc3ea', 0.34], awan: 0.66, efek: 'angin' },
  { nama: 'pelangi', atas: ['#8fd6f2', 0.42], bawah: ['#fff6dc', 0.5], pelangi: true },
  { nama: 'sore', atas: ['#ff9a6b', 0.42], bawah: ['#ffd36b', 0.5], surya: [770, 190, 112, '#fff0a0'], awanWarna: ['#ffe9c9', '#ffb38c'], selubung: 'rgba(255,150,60,.10)', efek: 'sore' },
  { nama: 'gerimis', atas: ['#6f8fb4', 0.58], bawah: ['#dbe6ea', 0.62], surya: null, awanWarna: ['#e3eaf2', '#a9bacf'], awan: 0.66, selubung: 'rgba(60,80,140,.13)', efek: 'hujan' },
  { nama: 'balon', atas: ['#ffb3c9', 0.24], bawah: ['#fff0c4', 0.4], efek: 'balon' },
];
const MALAM = [
  { nama: 'sabit', bulan: 'sabit' },
  { nama: 'purnama' },
  { nama: 'bintang', atas: ['#14123f', 0.4], bulan: 'sabit', efek: 'jatuh' },
  { nama: 'kabut', bawah: ['#b9a3d6', 0.34], efek: 'kabut' },
  { nama: 'lampion', bawah: ['#d9708a', 0.3], efek: 'lampion' },
  { nama: 'gerimis', atas: ['#232a5c', 0.5], bawah: ['#5f6aa0', 0.5], surya: null, selubung: 'rgba(20,24,80,.16)', efek: 'hujan' },
  { nama: 'kembangapi', atas: ['#1a1450', 0.3], efek: 'kembangapi' },
];
const suasana = (hari, malam) => (malam ? MALAM : SIANG)[hari ?? 1] || (malam ? MALAM : SIANG)[1];
/** Hari yang dipakai: hari di menu, atau hari dalam pekan (WIB) untuk tantangan harian, jadi sama untuk semua orang. */
const hariSuasana = g => g.daily ? (new Date(root.Alat.tanggal()).getUTCDay() + 6) % 7 : g.index ?? 1;

function pelangi(c, x, y, r) {
  c.lineCap = 'butt'; ['#f2566b', '#ff9d4a', '#ffdf57', '#62c977', '#4aa8e0', '#8a78d6'].forEach((warna, i) => { c.globalAlpha = 0.5; c.strokeStyle = warna; c.lineWidth = 17; c.beginPath(); c.arc(x, y, r - i * 16, Math.PI, TAU); c.stroke(); });
  c.globalAlpha = 1; c.lineCap = 'round';
}
function daun(c, x, y, a, s, warna) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s * (0.35 + 0.65 * Math.abs(Math.cos(a * 1.7)))); bentuk(c, 'M-14 0 Q-4 -11 14 0 Q-4 11 -14 0Z', warna); garis(c, -14, 0, 9, 0, 1.6, 'rgba(60,40,20,.35)'); c.restore(); }
function balonUdara(c, x, y, s, [a, b]) {
  c.save(); c.translate(x, y); c.scale(s, s);
  garis(c, -20, 62, -11, 92, 2.4, '#8a6a58'); garis(c, 20, 62, 11, 92, 2.4, '#8a6a58');
  bentuk(c, 'M-22 64 Q-70 14 -62 -26 Q-50 -80 0 -82 Q50 -80 62 -26 Q70 14 22 64Z', a); bentuk(c, 'M-9 64 Q-34 8 -28 -32 Q-20 -74 0 -82 Q20 -74 28 -32 Q34 8 9 64Z', b);
  bentuk(c, 'M-63 -22 L-42 -6 L-21 -22 L0 -6 L21 -22 L42 -6 L63 -22 V-8 L42 8 L21 -8 L0 8 L-21 -8 L-42 8 L-64 -8Z', 'rgba(255,255,255,.72)'); bentuk(c, 'M18 -78 Q54 -66 62 -26 Q70 14 22 64 Q46 6 18 -78Z', 'rgba(70,20,70,.12)');
  kotak(c, -14, 90, 28, 20, 5, '#b97a4a'); kotak(c, -14, 90, 28, 6, 3, '#e5ad6c'); c.restore();
}
const ACAK = Array.from({ length: 64 }, (_, i) => { const r = root.Alat.random(i * 131 + 7); return [r(), r(), r(), r()]; });
// Setiap efek: (c, L, T, R, B, y, t). y = cakrawala. Saat gerak dikurangi, t = 0 dan gambarnya diam.
const EFEK = {
  kabut(c, L, T, R, B, y, t, malam) {
    const l = R - L; for (let i = 0; i < 6; i++) { const [a, b, d] = ACAK[i], x = L - 260 + (a * l + t * (9 + b * 12) + i * 190) % (l + 520); lonjong(c, x, y - 24 - d * 92, 250 + b * 130, 15 + d * 12, malam ? 'rgba(205,190,240,.16)' : 'rgba(255,252,236,.4)'); }
  },
  angin(c, L, T, R, B, y, t) {
    const l = R - L + 120, h = y - T;
    for (let i = 0; i < 13; i++) { const [a, b, d, e] = ACAK[i], u = (a + t * (0.07 + b * 0.05)) % 1; daun(c, L - 60 + u * l, T + h * (0.16 + d * 0.78) + Math.sin(u * 15 + i) * 26, t * (1.4 + e) + i, 0.8 + e * 0.5, ['#7cc04f', '#f2b53a', '#4fa35a', '#e5823a'][i % 4]); }
    c.lineWidth = 4; for (let i = 0; i < 3; i++) { const u = (t * 0.16 + i / 3 + 0.2) % 1, x = L + u * l, v = y - h * (0.24 + i * 0.16); c.strokeStyle = `rgba(255,255,255,${0.7 * Math.sin(u * Math.PI)})`; c.beginPath(); c.moveTo(x - 110, v + 6); c.quadraticCurveTo(x - 40, v - 12, x, v); c.bezierCurveTo(x + 32, v + 10, x + 36, v - 30, x + 12, v - 26); c.stroke(); }
  },
  sore(c, L, T, R, B, y, t) { for (let i = 0; i < 9; i++) { const [a, b, d] = ACAK[i + 20], u = (b + t * (0.012 + d * 0.014)) % 1; bulat(c, L + a * (R - L) + Math.sin(t * 0.8 + i) * 22, y + 40 - u * (y - T) * 0.8, 3 + d * 3, `rgba(255,246,190,${0.75 * Math.sin(u * Math.PI)})`); } },
  hujan(c, L, T, R, B, y, t) {
    c.strokeStyle = 'rgba(226,242,255,.5)'; c.lineWidth = 3; c.beginPath();
    for (let i = 0; i < 54; i++) { const [a, b, d] = ACAK[i], u = (b + t * (0.9 + d * 0.5)) % 1, x = L + a * (R - L + 160) - u * 70, v = T + u * (B - T), p = 26 + d * 22; c.moveTo(x, v); c.lineTo(x - p * 0.16, v + p); } c.stroke();
    c.lineWidth = 2.6; for (let i = 0; i < 12; i++) { const [a, b, d] = ACAK[i + 40], u = (a + t * (0.8 + d * 0.4)) % 1; c.strokeStyle = `rgba(226,242,255,${0.6 * (1 - u)})`; c.beginPath(); c.ellipse(L + b * (R - L), y + 24 + d * (B - y), 6 + u * 22, 2 + u * 6, 0, 0, TAU); c.stroke(); }
  },
  balon(c, L, T, R, B, y, t) { // balon udara sehabis Lebaran
    const l = R - L + 260, warna = [['#f0718f', '#ffe08a'], ['#55b8b0', '#fff0cf'], ['#7f8bdc', '#ffc27a'], ['#ffa35c', '#fff0cf']];
    for (let i = 0; i < 4; i++) balonUdara(c, L - 130 + (ACAK[i][0] * 90 + i * l / 4 + 120 + t * (5 + i)) % l, T + (y - T) * [0.34, 0.58, 0.26, 0.5][i] + Math.sin(t * 0.6 + i * 2) * 9, [0.72, 0.46, 0.5, 0.62][i], warna[i]);
  },
  jatuh(c, L, T, R, B, y, t) {
    for (let i = 0; i < 2; i++) { const n = Math.floor(t / 5 + i * 0.5), u = ((t / 5 + i * 0.5) % 1) * 5; if (u > 0.9) continue; const [a, b] = ACAK[(n * 3 + i) % 64], x = L + (0.25 + a * 0.7) * (R - L) - u * 250, v = T + (y - T) * (0.12 + b * 0.3) + u * 120, g = c.createLinearGradient(x, v, x + 130, v - 62); g.addColorStop(0, `rgba(255,250,220,${1 - u})`); g.addColorStop(1, 'rgba(255,250,220,0)'); garis(c, x, v, x + 130, v - 62, 5, g); bulat(c, x, v, 5 * (1 - u * 0.6), '#fffbe0'); }
    for (let i = 0; i < 10; i++) { const [a, b, d] = ACAK[i + 10], k = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.7 + d) + i * 2)), x = L + a * (R - L), v = T + b * (y - T) * 0.7, r = 9 * k + 2; c.fillStyle = '#fff6cf'; c.beginPath(); c.moveTo(x, v - r); c.quadraticCurveTo(x, v, x + r, v); c.quadraticCurveTo(x, v, x, v + r); c.quadraticCurveTo(x, v, x - r, v); c.quadraticCurveTo(x, v, x, v - r); c.fill(); }
  },
  lampion(c, L, T, R, B, y, t) { // lampion terbang, jauh dan kecil
    for (let i = 0; i < 15; i++) { const [a, b, d] = ACAK[i + 5], u = (b + t * (0.012 + d * 0.012)) % 1, s = 0.34 + d * 0.34, x = L + a * (R - L) + Math.sin(t * 0.5 + i) * 18, v = y - 70 - u * (y - T - 40), k = Math.min(1, u * 7, (1 - u) * 5); if (k <= 0) continue; c.save(); c.globalAlpha = k; c.translate(x, v); c.scale(s, s); bulat(c, 0, 0, 56, 'rgba(255,170,80,.2)'); bentuk(c, 'M-20 -26 Q0 -40 20 -26 L15 24 H-15Z', '#ff9a4a'); bentuk(c, 'M-12 -4 Q0 -18 12 -4 L10 23 H-10Z', '#ffe59a'); c.restore(); }
  },
  kembangapi(c, L, T, R, B, y, t) {
    const warna = ['#ff7aa8', '#ffe071', '#7fe3d3', '#ffb066', '#c9a8ff'];
    for (let i = 0; i < 3; i++) {
      const f = (t || 0.5) / 2.9 + i / 3, n = Math.floor(f), u = f - n, [a, b, d] = ACAK[(n * 5 + i * 17) % 64], x = L + (0.08 + a * 0.84) * (R - L), v = T + (y - T) * (0.2 + b * 0.36), w = warna[(n + i) % 5];
      if (u < 0.28) { const p = u / 0.28; garis(c, x, y - 90 - (y - 90 - v) * p, x, Math.min(y - 90, y - 70 - (y - 90 - v) * p + 26), 4, w); continue; }
      const p = (u - 0.28) / 0.72, r = (1 - (1 - p) ** 3) * (78 + d * 46); c.globalAlpha = (1 - p) ** 1.3; c.strokeStyle = w; c.lineWidth = 4.5; c.beginPath();
      for (let k = 0; k < 14; k++) { const q = k * TAU / 14; c.moveTo(x + Math.cos(q) * r * 0.62, v + Math.sin(q) * r * 0.62 + p * p * 20); c.lineTo(x + Math.cos(q) * r, v + Math.sin(q) * r + p * p * 34); } c.stroke();
      for (let k = 0; k < 7; k++) { const q = k * TAU / 7 + 0.2; bulat(c, x + Math.cos(q) * r * 0.4, v + Math.sin(q) * r * 0.4 + p * p * 16, 3.6, '#fffbe0'); } c.globalAlpha = 1;
    }
  },
};
function cuaca(c, V, t) { const e = suasana(V.hari, V.malam).efek; if (!e) return; c.save(); c.lineCap = c.lineJoin = 'round'; if (V.atap) { c.beginPath(); c.rect(V.L, V.atap, V.R - V.L, V.B - V.atap); c.clip(); }
  EFEK[e](c, V.L, Math.max(V.T, V.atap ?? V.T), V.R, V.B, V.cakrawala, t, V.malam); c.restore(); }

Object.assign(K, { TEMPAT, tempat, SUASANA: { siang: SIANG, malam: MALAM }, EFEK, suasana, hariSuasana, pelangi, sabit, cuaca });
})(globalThis);
