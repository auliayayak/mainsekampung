// Yang melintas di kampung: pedagang keliling, kendaraan, ondel-ondel, dan perahu. Dimuat setelah hewan.js.
// Semua menghadap ke kanan. (0, 0) = tanah di bawah badan kendaraan, s = 1 untuk warga setinggi 200.
(function (root) {
'use strict';
const K = root.Kampung, { TAU, WARGA, TINTA, BAYANG, bulat, lonjong, kotak, bentuk, garis, orang, barang, hewan } = K;
const jalan = (c, x, who, t, o = {}) => orang(c, x, 0, 1, who, { t, pose: 'lari', langkah: Math.sin(t * 7 || 0.9) * 0.7, look: 0.8, mood: 0.9, ...o });

function roda(c, x, y, r, t, jari = 6, warna = '#dfe6ee') {
  bulat(c, x, y, r, TINTA); bulat(c, x, y, r - 6, warna); bulat(c, x, y, r - 9, 'rgba(41,28,54,.16)');
  for (let i = 0; i < jari; i++) { const a = t * 3 + i * TAU / jari; garis(c, x, y, x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7), 3, TINTA); }
  bulat(c, x, y, 5, TINTA); bulat(c, x, y, 2.5, '#ffc632');
}
function uap(c, x, y, t, n = 3) {
  for (let i = 0; i < n; i++) { const u = (t * 0.5 + i / n) % 1; lonjong(c, x + Math.sin(u * 6 + i) * 9, y - u * 52, 8 + u * 9, 9 + u * 10, `rgba(255,255,255,${0.55 * (1 - u)})`); }
}
/** Kaki yang mengayuh: pinggul, lutut, lalu pedal yang berputar. */
function kayuh(c, d, px, py, cx, cy, r, t) {
  for (const o of [1, -1]) {
    const a = t * 3 + (o > 0 ? 0 : Math.PI), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, lx = (px + x) / 2 + 20, ly = (py + y) / 2 - 12;
    for (const [tebal, w1, w2] of [[25, TINTA, TINTA], [18, d.pants || '#253568', d.skin]]) { garis(c, lx, ly, x, y - 4, tebal - 6, w2); garis(c, px, py, lx, ly, tebal, w1); }
    kotak(c, x - 11, y - 8, 28, 14, 7, TINTA); kotak(c, x - 8, y - 5, 22, 8, 4, '#fff5d6');
  }
}
/** Penumpang yang hanya terlihat dari pinggang ke atas. y = letak pinggang. */
const duduk = (c, x, y, s, who, o = {}) => orang(c, x, y + 55 * s * (K.TUBUH[WARGA[who].tubuh]?.kaki || 1), s, who, { legs: false, look: 0.7, mood: 1, ...o });

const ONDEL = [
  { muka: '#e8402f', baju: '#1f9d8a', kain: '#f4b63a', selendang: '#e6266e', kumis: true },
  { muka: '#fff3e0', baju: '#e6266e', kain: '#3b6fd0', selendang: '#ffd23f' },
];
/** Boneka raksasa Betawi, setinggi satu setengah warga. */
function ondel(c, x, y, s, i, t = 0) {
  const d = ONDEL[i % 2], a = Math.sin(t * 3 + i * 1.7);
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = 'round';
  lonjong(c, 0, 0, 64, 11, 'rgba(30,16,60,.25)');
  for (const o of [-1, 1]) { kotak(c, o * 18 - 13, -16 - Math.max(0, a * o) * 7, 26, 15, 6, TINTA); kotak(c, o * 18 - 10, -13 - Math.max(0, a * o) * 7, 20, 8, 4, '#fff5d6'); }
  c.translate(0, -14); c.rotate(a * 0.055);
  for (const o of [-1, 1]) { // tangan boneka berayun lepas
    c.save(); c.translate(o * 47, -168); c.rotate(-o * 0.16 + a * 0.2); garis(c, 0, 0, 0, 58, 29, TINTA); garis(c, 0, 0, 0, 58, 22, d.baju); garis(c, -9, 56, 9, 56, 7, '#ffe08a'); bulat(c, 0, 74, 13, TINTA); bulat(c, 0, 74, 10, d.muka); c.restore();
  }
  bentuk(c, 'M-46 -196 Q0 -212 46 -196 Q56 -120 62 0 Q0 16 -62 0 Q-56 -120 -46 -196Z', d.baju, TINTA, 6);
  c.fillStyle = d.kain; bentuk(c, 'M-55 -74 Q0 -62 55 -74 L59 -3 Q0 11 -59 -3Z', d.kain);
  for (const u of [-38, -13, 13, 38]) for (const v of [-52, -24]) { bulat(c, u, v + (Math.abs(u) > 20 ? 0 : 5), 6, '#fff3cf'); bulat(c, u, v + (Math.abs(u) > 20 ? 0 : 5), 2.6, d.selendang); }
  bentuk(c, 'M-46 -190 L-30 -196 L54 -84 L53 -62Z', d.selendang, TINTA, 4); bentuk(c, 'M-36 -188 L50 -74', null, '#ffe08a', 3);
  for (const v of [-176, -150, -124]) bulat(c, 2, v, 4, '#ffe08a');
  // kembang kelapa
  for (let k = 0; k < 11; k++) { const b = -Math.PI / 2 + (k - 5) * 0.24, r = 104 + (k % 2) * 13, g = a * 4; garis(c, 0, -244, Math.cos(b) * r + g, -244 + Math.sin(b) * r, 4, TINTA); bulat(c, Math.cos(b) * r + g, -244 + Math.sin(b) * r, 9, TINTA); bulat(c, Math.cos(b) * r + g, -244 + Math.sin(b) * r, 6, ['#ff5b8d', '#ffd23f', '#35c0ae', '#fff6de'][k % 4]); }
  bulat(c, 0, -234, 48, TINTA); bulat(c, 0, -234, 44, '#31203c');
  for (const o of [-1, 1]) { bulat(c, o * 45, -222, 10, TINTA); bulat(c, o * 45, -222, 7, d.muka); bulat(c, o * 47, -206, 6, '#ffd23f'); }
  lonjong(c, 0, -226, 41, 43, TINTA); lonjong(c, 0, -226, 37, 39, d.muka);
  bentuk(c, 'M-46 -250 L-34 -284 L-18 -264 L0 -296 L18 -264 L34 -284 L46 -250 Q0 -266 -46 -250Z', '#ffc632', TINTA, 6); bulat(c, 0, -270, 6, '#e6266e'); for (const o of [-1, 1]) bulat(c, o * 26, -264, 4, '#35a59b');
  for (const o of [-1, 1]) {
    lonjong(c, o * 15, -231, 10, 9, '#fff'); bulat(c, o * 15 + 2, -230, 5, TINTA); c.strokeStyle = TINTA; c.lineWidth = d.kumis ? 7 : 4; c.beginPath(); c.arc(o * 15, -235, 12, Math.PI * 1.2, Math.PI * 1.8); c.stroke();
    if (!d.kumis) lonjong(c, o * 25, -213, 8, 6, 'rgba(238,60,90,.55)');
  }
  bentuk(c, 'M0 -226 L-6 -213 H6Z', BAYANG);
  if (d.kumis) bentuk(c, 'M0 -211 Q17 -219 27 -205 Q12 -201 0 -206 Q-12 -201 -27 -205 Q-17 -219 0 -211Z', TINTA);
  bentuk(c, 'M-12 -201 Q0 -195 12 -201 Q0 -184 -12 -201Z', '#c91f3c', TINTA, 3); c.restore();
}

/** Perahu kayu bercadik untuk kali dan laut. y = garis air. */
function perahu(c, x, y, s, who, t = 0) {
  c.save(); c.translate(x, y + Math.sin(t * 1.6) * 3 * s); c.scale(s, s); c.rotate(Math.sin(t * 1.3) * 0.025); c.lineCap = c.lineJoin = 'round';
  garis(c, 36, -20, 36, -250, 12, TINTA); garis(c, 36, -20, 36, -250, 6, '#c8824a');
  const isi = Math.sin(t * 1.4) * 6; c.save(); c.transform(1, 0, isi * 0.006, 1, 0, 0);
  bentuk(c, 'M46 -242 Q140 -170 150 -62 Q96 -76 46 -62Z', '#fff3d6', TINTA, 6); bentuk(c, 'M47 -202 Q84 -196 112 -178 Q124 -160 133 -140 Q92 -158 47 -158Z M47 -112 Q96 -112 144 -96 L147 -76 Q96 -84 47 -76Z', '#e6266e'); c.restore();
  bentuk(c, 'M36 -250 L76 -262 L36 -274Z', '#ffd23f', TINTA, 4);
  duduk(c, -46, -42, 0.92, who, { t, pose: 'dorong', look: 1 }); garis(c, 8, -124, 34, 22, 11, TINTA); garis(c, 8, -124, 34, 22, 5, '#ffd98c');
  bentuk(c, 'M-142 -58 Q-116 -34 -84 -34 H98 Q138 -38 166 -72 Q160 -8 108 14 H-86 Q-132 2 -142 -58Z', '#b85a33', TINTA, 7);
  bentuk(c, 'M-137 -44 Q-114 -22 -84 -22 H100 Q138 -26 162 -56 L160 -42 Q136 -12 100 -10 H-84 Q-118 -10 -134 -32Z', '#ffd23f'); for (const u of [-70, -22, 26, 74]) { bulat(c, u, -16, 4, '#25a99d'); }
  bulat(c, 136, -36, 9, '#fff'); bulat(c, 138, -36, 5, TINTA);
  for (const r of [0, 1]) { c.strokeStyle = `rgba(232,255,252,${0.85 - r * 0.4})`; c.lineWidth = 6; c.beginPath(); c.ellipse(4 - r * 14, 12, 138 + r * 30, 13 + r * 6, 0, 0.1, Math.PI - 0.1); c.stroke(); }
  c.restore();
}

/** Tiap rombongan: [setengah lebarnya, gambarnya]. `malam` menyalakan lampunya. */
const ROMBONGAN = {
  bakso: [200, (c, t, malam) => {
    if (malam) { const g = c.createRadialGradient(30, -128, 10, 30, -128, 190); g.addColorStop(0, 'rgba(255,214,110,.5)'); g.addColorStop(1, 'rgba(255,214,110,0)'); bulat(c, 30, -128, 190, g); }
    jalan(c, -122, 20, t, { pose: 'dorong' });
    garis(c, -62, -84, -34, -84, 12, TINTA); garis(c, -62, -84, -34, -84, 6, '#c8824a');
    for (const x of [-34, 92]) { garis(c, x, -90, x, -196, 10, TINTA); garis(c, x, -90, x, -196, 5, '#ffe2a1'); }
    kotak(c, -32, -160, 122, 74, 6, TINTA); kotak(c, -27, -155, 112, 66, 3, malam ? '#ffe9a8' : '#c9f2f5');
    for (const [x, w] of [[-12, '#ffd55c'], [14, '#fff3cf'], [40, '#ffd55c']]) { lonjong(c, x, -98, 17, 11, TINTA); lonjong(c, x, -99, 14, 8, w); }
    for (const [x, y] of [[62, -99], [74, -99], [68, -109]]) { bulat(c, x, y, 8, TINTA); bulat(c, x, y, 6, '#a9694a'); }
    bentuk(c, 'M-20 -150 L-4 -118', null, 'rgba(255,255,255,.8)', 6);
    kotak(c, -42, -94, 142, 62, 8, TINTA); kotak(c, -36, -88, 130, 50, 5, '#2678c4'); kotak(c, -36, -88, 130, 9, 2, '#fff6de');
    for (const x of [58, 68, 77]) bulat(c, x, -68, 7, '#a9694a'); bentuk(c, 'M46 -66 H88 Q86 -44 74 -44 H60 Q48 -44 46 -66Z', '#fff6de', TINTA, 4);
    garis(c, 82, -32, 82, -6, 12, TINTA); roda(c, 14, -28, 28, t, 8, '#ffb4c6');
    for (let i = 0; i < 6; i++) { c.save(); c.translate(-44 + i * 25, -198); bentuk(c, 'M0 -16 H25 V10 Q12 22 0 10Z', i % 2 ? '#fff6de' : '#e5324b', TINTA, 4); c.restore(); } kotak(c, -49, -222, 160, 14, 6, TINTA);
    uap(c, 70, -222, t);
  }],
  becak: [185, (c, t) => {
    const d = WARGA[9]; roda(c, -92, -30, 30, t, 8);
    for (const [u, w] of [[13, TINTA], [7, '#e5324b']]) { garis(c, -92, -30, -76, -80, u, w); garis(c, -92, -30, 20, -36, u, w); garis(c, -76, -78, 10, -44, u, w); }
    kotak(c, -98, -92, 42, 12, 6, TINTA);
    kayuh(c, d, -74, -86, -32, -34, 12, t); duduk(c, -76, -84, 0.92, 9, { t, pose: 'dorong', look: 1, mood: 0.85 });
    garis(c, -10, -148, 14, -104, 11, TINTA);
    bentuk(c, 'M4 -40 Q-6 -196 62 -204 Q122 -202 124 -160 L104 -152 L100 -40Z', '#5b2a4a', TINTA, 6);
    duduk(c, 56, -66, 0.68, 8, { t }); duduk(c, 88, -62, 0.5, 1, { t: t + 1 });
    bentuk(c, 'M-2 -138 Q0 -208 64 -212 Q130 -208 136 -158 Q116 -174 96 -160 Q76 -178 54 -162 Q28 -176 -2 -138Z', '#25a99d', TINTA, 6); bentuk(c, 'M22 -160 Q28 -196 64 -208 M96 -162 Q92 -194 66 -208', null, '#ffe08a', 5);
    bentuk(c, 'M-2 -84 Q56 -72 116 -84 L106 -34 H10Z', '#ffc632', TINTA, 6);
    bentuk(c, 'M14 -44 L38 -66 L54 -52 L74 -70 L100 -42Z', '#3a9b6a'); bulat(c, 56, -64, 6, '#e5324b'); kotak(c, 8, -44, 98, 7, 2, '#3b6fd0');
    roda(c, 62, -28, 28, t, 8);
  }],
  onthel: [135, (c, t) => {
    const d = WARGA[16]; for (const x of [-64, 66]) roda(c, x, -36, 36, t, 10);
    for (const [u, w] of [[12, TINTA], [6, '#1e7b63']]) { garis(c, -64, -36, -26, -84, u, w); garis(c, -64, -36, -4, -36, u, w); garis(c, -4, -36, -26, -84, u, w); garis(c, -4, -36, 48, -88, u, w); garis(c, -24, -78, 46, -92, u, w); garis(c, 66, -36, 46, -112, u, w); }
    kotak(c, -98, -84, 62, 9, 4, TINTA); duduk(c, -70, -82, 0.62, 47, { t: t + 1, pose: 'bawa', bawa: 'balon' });
    kotak(c, -42, -96, 34, 12, 6, TINTA); kayuh(c, d, -22, -94, -4, -36, 14, t); duduk(c, -22, -92, 0.94, 16, { t, pose: 'dorong', look: 1 });
    garis(c, 42, -118, 62, -122, 11, TINTA); kotak(c, 54, -116, 50, 40, 6, TINTA); kotak(c, 59, -111, 40, 30, 3, '#e0a050'); for (const y of [-101, -91]) garis(c, 60, y, 98, y, 3, '#8f4f28');
    for (const [x, w] of [[66, '#4fb04a'], [80, '#ef3b3f'], [93, '#4fb04a']]) { bulat(c, x, -119, 11, TINTA); bulat(c, x, -119, 8, w); }
  }],
  pikul: [150, (c, t, malam) => {
    const g = Math.sin(t * 7) * 4;
    c.strokeStyle = TINTA; c.lineWidth = 14; c.beginPath(); c.moveTo(-104, -128 + g); c.quadraticCurveTo(0, -152, 104, -128 + g); c.stroke(); c.strokeStyle = '#d99a4c'; c.lineWidth = 8; c.stroke();
    for (const o of [-1, 1]) {
      c.save(); c.translate(o * 94, -128 + g); c.rotate(Math.sin(t * 7 + 0.8) * 0.05);
      for (const a of [-1, 1]) garis(c, 0, 0, a * 32, 66, 4, TINTA);
      if (o < 0) { kotak(c, -36, 62, 72, 46, 8, TINTA); kotak(c, -31, 67, 62, 36, 5, '#c8433a'); kotak(c, -31, 78, 62, 7, 1, '#ffd98c'); lonjong(c, 0, 62, 31, 12, TINTA); lonjong(c, 0, 61, 26, 8, '#ffcf5c'); uap(c, 0, 48, t); if (malam) { bulat(c, 26, 40, 34, 'rgba(255,214,110,.3)'); kotak(c, 19, 30, 14, 20, 4, '#ffe36b'); } }
      else { for (const [x, w] of [[-20, '#ffc632'], [0, '#8fca4f'], [20, '#ff8b2e']]) { bulat(c, x, 58, 16, TINTA); bulat(c, x, 58, 13, w); } bentuk(c, 'M-40 64 H40 L30 108 H-30Z', '#d99145', TINTA, 6); bentuk(c, 'M-33 80 H33 M-31 94 H31', null, '#8f4f28', 3); }
      c.restore();
    }
    jalan(c, 0, 44, t);
  }],
  balon: [90, (c, t) => {
    const titik = [[-38, -262, 1], [0, -296, 0], [42, -270, 2], [-62, -214, 3], [70, -222, 4], [-16, -228, 2], [28, -218, 3], [2, -252, 5]], warna = ['#ed3372', '#ffcf35', '#25a99d', '#4b62c9', '#ff8a2b', '#ff9fc4'];
    c.save(); c.translate(56, 0); for (const [x, y] of titik) garis(c, 2, -112, x + Math.sin(t * 2 + x) * 5, y + 20, 2.6, TINTA);
    for (const [x, y, w] of titik) { const a = x + Math.sin(t * 2 + x) * 5; lonjong(c, a, y, 28, 33, TINTA); lonjong(c, a, y, 24, 29, warna[w]); lonjong(c, a - 9, y - 11, 5, 9, 'rgba(255,255,255,.65)', 0.5); } c.restore();
    orang(c, 0, 0, 1, 18, { t, pose: 'angkat', look: 0.8, mood: 1 });
  }],
  kelinci: [330, (c, t) => { // kereta kelinci keliling kampung
    [[-236, '#25a99d', [25, 6]], [-88, '#ffb52e', [40, 23]]].forEach(([x, w, anak], i) => {
      const n = Math.sin(t * 9 + i) * 2; garis(c, x + 50, -40, x + 96, -40, 12, TINTA);
      c.save(); c.translate(0, n); for (const o of [-1, 1]) { garis(c, x + o * 56, -60, x + o * 56, -184, 11, TINTA); garis(c, x + o * 56, -60, x + o * 56, -184, 5, '#fff6de'); }
      anak.forEach((who, j) => duduk(c, x - 27 + j * 54, -76, 0.62, who, { t: t + j + i, arms: (i + j) % 2, pose: (i + j) % 2 ? '' : 'dada' }));
      kotak(c, x - 66, -92, 132, 62, 14, TINTA); kotak(c, x - 60, -86, 120, 50, 10, w); for (const u of [-34, 0, 34]) { bulat(c, x + u, -61, 11, '#fff6de'); bulat(c, x + u, -61, 5, '#e6266e'); }
      for (let k = 0; k < 6; k++) { c.save(); c.translate(x - 72 + k * 24, -192); bentuk(c, 'M0 -10 H24 V8 Q12 20 0 8Z', k % 2 ? '#fff6de' : '#e6266e', TINTA, 4); c.restore(); } c.restore();
      for (const o of [-1, 1]) roda(c, x + o * 36, -20, 20, t, 5, '#ffd98c');
    });
    c.save(); c.translate(78, Math.sin(t * 9 + 2) * 2); duduk(c, -34, -84, 0.8, 39, { t, pose: 'dorong' });
    for (const [x, a] of [[66, -0.18], [104, 0.16]]) { c.save(); c.translate(x, -144); c.rotate(a + Math.sin(t * 5 + x) * 0.05); lonjong(c, 0, -46, 19, 50, TINTA); lonjong(c, 0, -46, 14, 45, '#fff3ee'); lonjong(c, 0, -42, 7, 32, '#ff8fb0'); c.restore(); }
    kotak(c, -72, -96, 130, 68, 14, TINTA); kotak(c, -66, -90, 118, 56, 10, '#ff8fb0'); bentuk(c, 'M-34 -76 L-28 -63 L-14 -62 L-25 -53 L-21 -40 L-34 -47 L-47 -40 L-43 -53 L-54 -62 L-40 -63Z', '#ffe36b');
    lonjong(c, 86, -96, 62, 64, TINTA); lonjong(c, 86, -96, 56, 58, '#fff3ee'); for (const o of [-1, 1]) { lonjong(c, 92 + o * 23, -108, 9, 12, TINTA); bulat(c, 89 + o * 23, -113, 3.6, '#fff'); lonjong(c, 90 + o * 36, -84, 10, 7, '#ffb3c6'); }
    lonjong(c, 94, -91, 8, 6, '#e6266e'); bentuk(c, 'M76 -80 Q85 -68 94 -80 Q103 -68 112 -80', null, TINTA, 5); kotak(c, 86, -74, 16, 15, 3, TINTA); kotak(c, 89, -74, 10, 12, 2, '#fff'); c.restore();
    for (const x of [30, 150]) roda(c, x - 4, -22, 22, t, 5, '#ffd98c');
  }],
  jamu: [95, (c, t) => { // mbok jamu dengan bakul botol di punggung
    bentuk(c, 'M-62 -150 H6 L-4 -92 H-52Z', '#d99145', TINTA, 6); bentuk(c, 'M-57 -132 H1 M-54 -114 H-2', null, '#8f4f28', 3);
    for (const [x, w] of [[-50, '#ffc632'], [-34, '#b5542f'], [-18, '#7fae4b'], [-3, '#f3e2b8']]) { kotak(c, x - 9, -184, 18, 40, 6, TINTA); kotak(c, x - 6, -178, 12, 32, 4, w); kotak(c, x - 5, -192, 10, 12, 3, TINTA); kotak(c, x - 3, -190, 6, 8, 2, '#4fb04a'); }
    jalan(c, 14, 17, t, { bawa: 'esteh' }); bentuk(c, 'M-20 -98 L44 -108', null, TINTA, 11); bentuk(c, 'M-20 -98 L44 -108', null, '#a8344d', 6);
  }],
  delman: [215, (c, t) => {
    hewan(c, 'kuda', 104, 0, 1.06, { t, aksi: 'jalan', bayang: false });
    for (const [u, w] of [[11, TINTA], [5, '#d99a4c']]) garis(c, -40, -62, 116, -84, u, w);
    for (const x of [-150, -42]) { garis(c, x, -70, x, -206, 9, TINTA); garis(c, x, -70, x, -206, 4, '#ffe2a1'); }
    duduk(c, -122, -82, 0.66, 32, { t, pose: 'dada' }); duduk(c, -84, -82, 0.52, 25, { t: t + 1 }); duduk(c, -34, -84, 0.74, 24, { t, pose: 'dorong', look: 1 });
    bentuk(c, 'M14 -112 Q96 -98 176 -128', null, TINTA, 3.500); // tali kekang
    bentuk(c, 'M-164 -96 H-14 L-2 -52 H-152Z', '#25a99d', TINTA, 6); bentuk(c, 'M-158 -86 H-14', null, '#ffe08a', 5); for (const x of [-128, -92, -56]) { c.save(); c.translate(x, -68); bentuk(c, 'M0 -9 L8 0 L0 9 L-8 0Z', '#ffe08a'); c.restore(); }
    bentuk(c, 'M-172 -196 Q-96 -240 -18 -196 L-24 -184 H-166Z', '#e5324b', TINTA, 6); for (let i = 0; i < 7; i++) { bulat(c, -160 + i * 21.500, -182, 6, TINTA); bulat(c, -160 + i * 21.500, -182, 3.600, '#ffd23f'); }
    roda(c, -92, -42, 42, t, 10, '#ffd98c');
  }],
  reog: [215, (c, t) => { // dadak merak: kepala macan dengan kipas bulu merak
    jalan(c, -168, 24, t, { bawa: 'angklung' }); const a = Math.sin(t * 2.6) * 0.09;
    c.save(); c.translate(30, 0); for (const o of [-1, 1]) { const n = Math.max(0, Math.sin(t * 6) * o) * 8; garis(c, o * 20, -66, o * 24, -12 - n, 25, TINTA); garis(c, o * 20, -66, o * 24, -12 - n, 18, '#2b2438'); kotak(c, o * 26 - 15, -14 - n, 30, 15, 7, TINTA); }
    kotak(c, -38, -124, 76, 70, 16, TINTA); kotak(c, -33, -119, 66, 60, 12, '#e5324b'); for (const x of [-20, 0, 20]) garis(c, x, -66, x, -52, 6, '#ffd23f');
    c.translate(0, -128); c.rotate(a);
    for (const [r, n, w, inti] of [[176, 17, '#1d7f68', '#2b63c0'], [132, 13, '#2fa37a', '#3b82d8'], [92, 9, '#57c08a', '#2b63c0']]) for (let i = 0; i < n; i++) {
      const b = -Math.PI / 2 + (i - (n - 1) / 2) * 2.5 / (n - 1) + Math.sin(t * 2.6 - r * 0.02) * 0.03, x = Math.cos(b) * r, y = -16 + Math.sin(b) * r;
      garis(c, 0, -16, x, y, 15, TINTA); garis(c, 0, -16, x, y, 10, w); lonjong(c, x, y, 21, 17, TINTA, b); lonjong(c, x, y, 17, 13.500, w, b); lonjong(c, x, y, 11, 9, '#ffcf4a', b); lonjong(c, x + Math.cos(b) * 2, y + Math.sin(b) * 2, 6.500, 5.500, inti, b);
    }
    for (const o of [-1, 1]) { bulat(c, o * 36, -44, 16, TINTA); bulat(c, o * 36, -44, 12, '#f08a2c'); bulat(c, o * 36, -44, 6, '#ffd9a8'); }
    bentuk(c, 'M-62 -10 Q-58 -58 0 -60 Q58 -58 62 -10 Q66 26 40 40 Q0 54 -40 40 Q-66 26 -62 -10Z', '#33223c', TINTA, 6); bentuk(c, 'M-50 -12 Q-46 -48 0 -50 Q46 -48 50 -12 Q52 22 32 32 Q0 42 -32 32 Q-52 22 -50 -12Z', '#f59a35');
    bentuk(c, 'M-10 -48 L0 -30 L10 -48 M-34 -40 L-22 -28 M34 -40 L22 -28 M-48 -4 L-34 -2 M48 -4 L34 -2', null, TINTA, 6);
    for (const o of [-1, 1]) { bulat(c, o * 20, -14, 12, TINTA); bulat(c, o * 20, -14, 9, '#fff6db'); bulat(c, o * 20, -13, 4.600, TINTA); }
    bentuk(c, 'M-28 12 Q0 2 28 12 Q26 34 0 36 Q-26 34 -28 12Z', '#a01f38', TINTA, 5); for (const x of [-17, -6, 6, 17]) { c.save(); c.translate(x, 9); bentuk(c, 'M-5 0 H5 L0 11Z', '#fffdf0'); c.restore(); } bentuk(c, 'M-9 -2 H9 L0 8Z', TINTA); c.restore();
  }],
  ondel: [170, (c, t) => { jalan(c, -152, 12, t, { pose: 'tepuk' }); ondel(c, -62, 0, 0.92, 1, t); ondel(c, 72, 0, 1, 0, t); }],
  ronda: [170, (c, t) => { jalan(c, -118, 41, t, { bawa: 'obor' }); jalan(c, -18, 15, t + 0.5, { bawa: 'senter' }); jalan(c, 96, 52, t + 1, { bawa: 'obor' }); }],
  kerbau: [150, (c, t) => { hewan(c, 'kerbau', 40, 0, 1.12, { t, aksi: 'jalan' }); duduk(c, 18, -126, 0.66, 12, { t, pose: 'bawa', bawa: 'suling', look: 1 }); jalan(c, -128, 42, t, { bawa: 'cangkul' }); }],
};
/** Satu rombongan melintas dari kiri ke kanan, lalu berganti. Saat t = 0 rombongan pertama diam di `awal`. */
function lewat(c, daftar, L, R, y, t, { s = 0.5, v = 46, awal = 0.62, malam = false } = {}) {
  const x = awal * (R - L) + t * v, tepi = 360 * s, putaran = R - L + tepi * 2 + 160, n = Math.floor((x + tepi) / putaran), jenis = ROMBONGAN[daftar[n % daftar.length]];
  const px = L - tepi + (x + tepi) % putaran; if (px - jenis[0] * s > R) return;
  c.save(); c.translate(px, y); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; lonjong(c, 0, 0, jenis[0] * 0.9, 11, 'rgba(30,16,60,.2)'); jenis[1](c, t, malam); c.restore();
}

Object.assign(K, { ROMBONGAN, lewat, ondel, perahu });
})(globalThis);
