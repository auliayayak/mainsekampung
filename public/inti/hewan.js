// Hewan kampung dan barang bawaan warga. Dimuat setelah kampung.js dan menambah isi Kampung.
// Ukuran dan garis tepinya sama dengan orang(): (x, y) = tapak kaki, s = 1 untuk warga setinggi 200.
(function (root) {
'use strict';
const { TAU, bulat, lonjong, kotak, bentuk, garis, mix, TINTA } = root.Kampung;

/** Garis lengkung bertepi tinta: ekor, tali, tangkai. */
function sulur(c, titik, tebal, warna, tepi = 6) {
  c.beginPath(); c.moveTo(titik[0], titik[1]); c.quadraticCurveTo(...titik.slice(2));
  if (tepi) { c.lineWidth = tebal + tepi; c.strokeStyle = TINTA; c.stroke(); }
  c.lineWidth = tebal; c.strokeStyle = warna; c.stroke();
}
function telur(c, x, y, rx, ry, warna, a = 0) { lonjong(c, x, y, rx + 3, ry + 3, TINTA, a); lonjong(c, x, y, rx, ry, warna, a); }

/* ---------- barang bawaan ---------- */
// Cara memegang menentukan letak tangan di kampung.js. Yang tidak disebut diangkat setinggi bahu.
const PEGANG = {
  sapu: 'tanah', tongkat: 'tanah',
  radio: 'jinjing', esteh: 'jinjing', ikan: 'jinjing',
  ukulele: 'dekap', buku: 'dekap', sayur: 'dekap',
  cangkul: 'tanah', suling: 'tiup', kudalumping: 'tunggang',
};
/** Titik nol = genggaman. `tanah` = jarak genggaman ke tanah, untuk tongkat dan sapu. */
// Warna ikut pemiliknya (rona 0-2), supaya dua payung yang berdampingan tetap berbeda.
const RONA = [['#ed3372', '#ffcf35'], ['#25a99d', '#fff0c8'], ['#4b62c9', '#ffb35c']];
const BARANG = {
  layangan(c, t, tanah, [utama, kedua]) {
    c.translate(14, -44); c.rotate(0.24 + Math.sin(t * 2) * 0.05);
    sulur(c, [0, 46, 24, 62, 10 + Math.sin(t * 3) * 7, 88], 4, '#ffcf35', 0);
    for (const y of [60, 76]) bentuk(c, y === 60 ? 'M14 60 L2 53 L3 68Z M14 60 L26 54 L25 68Z' : 'M15 76 L4 70 L5 83Z M15 76 L26 71 L25 84Z', utama);
    bentuk(c, 'M0 -48 L36 -8 L0 48 L-36 -8Z', '#fff4d2', TINTA, 6);
    bentuk(c, 'M0 -43 L32 -8 L0 -8Z M0 -8 L0 43 L-32 -8Z', utama); bulat(c, 0, -8, 7, kedua);
    bentuk(c, 'M0 -44 V44 M-33 -8 H33', null, '#8a4a2a', 3);
  },
  kipas(c, t) {
    c.rotate(0.2 + Math.sin(t * 9) * 0.34);
    garis(c, 0, 12, 0, -24, 11, TINTA); garis(c, 0, 12, 0, -24, 6, '#a75a2e');
    bentuk(c, 'M0 -20 C-44 -24 -42 -72 0 -82 C42 -72 44 -24 0 -20Z', '#f4bd57', TINTA, 6);
    bentuk(c, 'M-26 -40 L8 -74 M-22 -28 L24 -66 M-4 -24 L29 -50 M26 -40 L-8 -74 M22 -28 L-24 -66 M4 -24 L-29 -50', null, '#cf7f31', 4);
  },
  payung(c, t, tanah, [utama, kedua]) {
    c.rotate(-0.14);
    garis(c, 0, 16, 0, -104, 10, TINTA); garis(c, 0, 16, 0, -104, 5, '#ffe2a1');
    bentuk(c, 'M0 14 Q0 30 -11 26', null, TINTA, 8);
    bentuk(c, 'M-66 -84 Q-54 -152 0 -154 Q54 -152 66 -84 Q44 -97 23 -84 Q0 -97 -23 -84 Q-44 -97 -66 -84Z', utama, TINTA, 6);
    bentuk(c, 'M-23 -86 Q-22 -134 0 -151 Q22 -134 23 -86 Q0 -97 -23 -86Z', kedua);
    bentuk(c, 'M-52 -106 Q-40 -138 -20 -144', null, 'rgba(255,255,255,.55)', 5);
    garis(c, 0, -154, 0, -163, 7, TINTA);
  },
  balon(c, t, tanah, [utama]) {
    const a = Math.sin(t * 1.8) * 7;
    sulur(c, [0, 6, -12, -36, 6 + a, -66], 3, TINTA, 0);
    telur(c, 6 + a, -104, 29, 35, utama);
    c.save(); c.translate(a, 0);
    bentuk(c, 'M6 -72 L-3 -59 H15Z', utama, TINTA, 4);
    lonjong(c, -5, -118, 7, 12, 'rgba(255,255,255,.6)', 0.45);
    bulat(c, 12, -98, 4, '#fff6cf'); bulat(c, 19, -112, 3, '#fff6cf'); bulat(c, 2, -90, 3, '#fff6cf');
    c.restore();
  },
  radio(c, t, tanah, [utama]) {
    bentuk(c, 'M-24 16 V-2 H24 V16', null, TINTA, 8);
    garis(c, 26, 12, 40, -24, 5, TINTA); bulat(c, 40, -25, 4, '#ffcf35');
    kotak(c, -37, 10, 74, 48, 9, TINTA); kotak(c, -32, 15, 64, 38, 6, utama);
    bulat(c, -14, 35, 15, '#fff0c8'); bulat(c, -14, 35, 10, '#3a2a55');
    for (const x of [-19, -14, -9]) garis(c, x, 31, x, 39, 2.4, '#fff0c8');
    kotak(c, 6, 21, 21, 10, 3, '#fff0c8'); bulat(c, 11, 43, 5, '#ffcf35'); bulat(c, 24, 43, 5, '#ffcf35');
    const u = t ? (t * 0.6) % 1 : 0.5; // satu nada keluar dari radio
    c.globalAlpha = Math.sin(u * Math.PI); c.translate(30 + Math.sin(u * 5) * 7, -34 - u * 40);
    bentuk(c, 'M8 0 V-28 Q20 -24 22 -12', null, TINTA, 6); lonjong(c, 0, 1, 10, 7.5, TINTA, -0.4); c.globalAlpha = 1;
  },
  esteh(c, t) {
    c.rotate(Math.sin(t * 2.4) * 0.07);
    garis(c, 5, 30, 13, -19, 9, TINTA); garis(c, 5, 30, 13, -19, 5, '#ed3372');
    bentuk(c, 'M-5 6 H5 L23 24 L21 58 Q0 69 -21 58 L-23 24Z', '#eefbff', TINTA, 5);
    bentuk(c, 'M-18 30 Q0 25 18 30 L17 54 Q0 62 -17 54Z', '#d67828');
    for (const [x, y] of [[-12, 32], [3, 41]]) kotak(c, x, y, 11, 11, 3, '#ffd698');
    garis(c, -7, 6, 7, 6, 7, '#ffcf35');
  },
  gulali(c) {
    garis(c, 0, 14, 0, -30, 10, TINTA); garis(c, 0, 14, 0, -30, 5, '#fff4d2');
    const awan = [[-20, -46, 20], [20, -48, 19], [-12, -74, 20], [14, -76, 18], [0, -55, 24], [0, -94, 14]];
    for (const [x, y, r] of awan) bulat(c, x, y, r + 3, TINTA);
    for (const [x, y, r] of awan) bulat(c, x, y, r, '#ff8fb8');
    for (const [x, y, r] of [[-17, -79, 9], [-22, -51, 8], [4, -98, 6]]) bulat(c, x, y, r, '#ffc9dc');
  },
  bendera(c, t) {
    garis(c, 0, 18, 0, -92, 10, TINTA); garis(c, 0, 18, 0, -92, 5, '#ffe2a1');
    const w = Math.sin(t * 5) * 6, lembar = (y, h, warna) => {
      c.beginPath(); c.moveTo(3, y); c.quadraticCurveTo(28, y - 9 - w, 62, y + w); c.lineTo(62, y + h + w);
      c.quadraticCurveTo(28, y + h - 9 - w, 3, y + h); c.closePath();
      if (warna) { c.fillStyle = warna; c.fill(); } else { c.strokeStyle = TINTA; c.lineWidth = 6; c.stroke(); }
    };
    c.lineJoin = 'round'; lembar(-90, 42); lembar(-90, 21, '#ea2c3c'); lembar(-69, 21, '#fffdf3');
  },
  sapu(c, t, tanah) {
    garis(c, 0, -46, 0, tanah - 30, 12, TINTA); garis(c, 0, -46, 0, tanah - 30, 7, '#d99148');
    c.translate(0, tanah);
    bentuk(c, 'M-8 -44 H8 L24 2 H-24Z', '#ffcf6b', TINTA, 6);
    bentuk(c, 'M-6 -30 L-14 -1 M0 -30 V-1 M6 -30 L14 -1', null, '#b9722a', 3);
    kotak(c, -12, -49, 24, 12, 4, '#ed3372');
  },
  tongkat(c, t, tanah) {
    for (const [tebal, warna] of [[14, TINTA], [8, '#a95f34']]) {
      c.strokeStyle = warna; c.lineWidth = tebal; c.beginPath();
      c.moveTo(3, tanah - 5); c.lineTo(0, -14); c.quadraticCurveTo(0, -35, -19, -31); c.stroke();
    }
    garis(c, 1, tanah * 0.42, 2, tanah * 0.58, 3, '#dc9657');
  },
  ukulele(c, t) {
    c.rotate(-0.42);
    kotak(c, 14, -10, 74, 18, 6, TINTA); kotak(c, 18, -6, 64, 10, 3, '#803e2c');
    kotak(c, 78, -15, 22, 28, 7, TINTA); kotak(c, 82, -11, 14, 20, 4, '#b65c31');
    bulat(c, -24, 0, 29, TINTA); bulat(c, 6, 0, 22, TINTA);
    bulat(c, -24, 0, 25, '#f09a3a'); bulat(c, 6, 0, 18, '#f09a3a'); kotak(c, -14, -13, 16, 26, 4, '#f09a3a');
    bulat(c, -8, 0, 10, '#4c2233'); kotak(c, -42, -9, 7, 18, 3, '#803e2c');
    for (const y of [-3.5, 0, 3.5]) garis(c, -38, y + Math.sin(t * 24 + y) * (t ? 0.8 : 0), 88, y, 1.5, '#fff1c8');
  },
  buku(c, t, tanah, [utama, kedua]) {
    bentuk(c, 'M-37 -20 Q-18 -28 0 -18 Q18 -28 37 -20 V21 Q18 13 0 23 Q-18 13 -37 21Z', utama, TINTA, 6);
    bentuk(c, 'M-7 -14 Q-20 -18 -30 -14 V12 Q-18 8 -7 13Z', kedua);
    bentuk(c, 'M18 -9 L21 -2 L29 -1 L23 4 L25 12 L18 8 L11 12 L13 4 L7 -1 L15 -2Z', '#fff6cf');
    garis(c, 0, -17, 0, 21, 4, TINTA);
  },
  senter(c) {
    c.rotate(0.5);
    const sorot = c.createLinearGradient(0, -40, 0, -138); sorot.addColorStop(0, 'rgba(255,233,122,.75)'); sorot.addColorStop(1, 'rgba(255,233,122,0)');
    c.fillStyle = sorot; c.beginPath(); c.moveTo(-13, -40); c.lineTo(-44, -138); c.lineTo(44, -138); c.lineTo(13, -40); c.fill();
    kotak(c, -11, -24, 22, 46, 7, TINTA); kotak(c, -7, -20, 14, 38, 4, '#e8413f');
    bentuk(c, 'M-10 -22 L-17 -42 H17 L10 -22Z', '#c7d2dc', TINTA, 5); lonjong(c, 0, -42, 16, 5, '#fff6b5');
  },
  kerupuk(c) {
    c.translate(5, -25);
    for (const r of [29, 25]) for (let i = 0; i < 9; i++) bulat(c, Math.cos(i * TAU / 9) * r * 0.76, Math.sin(i * TAU / 9) * r * 0.76, r * 0.37, r === 29 ? TINTA : '#ffe9b9');
    bulat(c, 0, 0, 22, '#ffe9b9');
    c.strokeStyle = '#e1a24d'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 15, 0.5, 5.2); c.stroke(); c.beginPath(); c.arc(1, 1, 6, 0, 4); c.stroke();
  },
  gasing(c, t) {
    c.translate(4, -19 + Math.sin(t * 9) * 1.5); c.rotate(Math.sin(t * 7) * 0.12);
    garis(c, 0, 8, 0, 22, 6, TINTA); garis(c, 0, -32, 0, -44, 9, TINTA);
    bentuk(c, 'M-27 -24 Q0 -38 27 -24 Q28 -6 0 13 Q-28 -6 -27 -24Z', '#ffb52e', TINTA, 6);
    bentuk(c, 'M-25 -17 Q0 -7 25 -17 L21 -8 Q0 2 -21 -8Z', '#ed3372');
    const g = t ? Math.sin(t * 16) * 12 : 5; lonjong(c, g, -24, 7, 3, '#fff3bd');
  },
  ikan(c, t) {
    c.rotate(Math.sin(t * 5) * 0.08); c.scale(0.8, 0.8);
    garis(c, 0, 0, 0, 18, 3, TINTA);
    bentuk(c, 'M0 72 L-19 90 Q0 84 19 90Z', '#ff9f37', TINTA, 5);
    telur(c, 0, 46, 18, 29, '#42a9c2'); lonjong(c, -6, 46, 9, 23, '#a8e9e5');
    bentuk(c, 'M14 40 L28 50 L13 56Z', '#ff9f37', TINTA, 4);
    bulat(c, 4, 29, 6, '#fff'); bulat(c, 5, 28, 3.3, TINTA);
  },
  surat(c) {
    c.translate(5, -22); c.rotate(0.13);
    bentuk(c, 'M-33 -23 H33 V23 H-33Z', '#fffbe9', TINTA, 6);
    bentuk(c, 'M-31 -21 L0 4 L31 -21', null, TINTA, 4); bulat(c, 0, 5, 7, '#ed3372');
  },
  celengan(c, t, tanah, [utama]) { // ayam tanah liat dengan celah koin
    c.translate(20, -30); c.scale(0.82, 0.82);
    bentuk(c, 'M-30 -14 L-46 -38 Q-50 -12 -34 4Z', utama, TINTA, 6);
    telur(c, 0, 0, 33, 24, '#d9703b'); kotak(c, -17, 20, 34, 9, 4, TINTA); kotak(c, -14, 20, 28, 6, 3, '#a84a2c');
    bentuk(c, 'M14 -40 Q12 -52 20 -49 Q23 -58 28 -49 Q36 -51 33 -40Z', '#ee3546', TINTA, 4);
    telur(c, 23, -27, 14, 15, '#d9703b'); bentuk(c, 'M35 -31 L49 -25 L35 -20Z', '#ffc23a', TINTA, 4); bulat(c, 27, -30, 3, TINTA);
    bentuk(c, 'M-18 2 Q-4 18 12 3 Q-2 -6 -18 2Z', utama); for (const [x, y] of [[-20, -8], [14, 12], [-8, 14]]) bulat(c, x, y, 2.8, '#fff0c8');
    garis(c, -11, -18, 5, -19, 5, TINTA);
  },
  sayur(c) {
    for (const [x, y, a] of [[-24, -24, -0.5], [-10, -36, -0.1], [22, -28, 0.5]]) { lonjong(c, x, y, 13, 20, TINTA, a); lonjong(c, x, y, 10, 17, '#4fb04a', a); garis(c, x, y + 12, x + a * 10, y - 8, 3, '#c9ec83'); }
    bentuk(c, 'M4 -8 L-2 -42 Q6 -52 14 -42Z', '#ff8b2e', TINTA, 5); bentuk(c, 'M5 -46 L0 -60 M7 -47 L9 -62 M9 -46 L18 -58', null, '#4fb04a', 5);
    bulat(c, -6, -14, 14, TINTA); bulat(c, -6, -14, 11, '#ef3b3f'); bulat(c, -10, -18, 3, '#ffb0a0'); telur(c, 24, -12, 12, 9, '#8355b5');
    bentuk(c, 'M-40 -10 H40 L30 24 Q0 31 -30 24Z', '#d99145', TINTA, 6);
    bentuk(c, 'M-33 4 Q0 9 33 4 M-30 15 Q0 20 30 15', null, '#8f4f28', 3); kotak(c, -43, -15, 86, 11, 5, TINTA); kotak(c, -40, -12, 80, 6, 3, '#ffd07a');
  },
  cangkul(c, t, tanah) {
    garis(c, 0, -66, 0, tanah - 4, 13, TINTA); garis(c, 0, -66, 0, tanah - 4, 7, '#c8824a');
    bentuk(c, 'M-7 -74 H13 L46 -62 L42 -34 L8 -56 H-7Z', '#b9c6d3', TINTA, 6); bentuk(c, 'M38 -56 L36 -42', null, '#fff', 4);
  },
  merpati(c, t, tanah) { // sesekali mengepak tanpa pergi dari tangan
    const kepak = t > 0 && Math.sin(t * 0.9) > 0.55; c.translate(7, kepak ? -17 : -8); c.scale(0.8, 0.8);
    HEWAN.burung(c, { t, warna: '#f6f2ff', aksi: kepak ? 'terbang' : '' });
  },
  jagung(c) {
    c.rotate(0.16); garis(c, 0, 16, 0, -22, 10, TINTA); garis(c, 0, 16, 0, -22, 5, '#ffe2a1');
    telur(c, 0, -52, 17, 35, '#ffc632'); for (let y = -76; y <= -32; y += 11) for (const x of [-9, 0, 9]) if (Math.abs(x) < 9 || (y > -76 && y < -32)) bulat(c, x, y, 4, (x + y) % 2 ? '#ffe680' : '#b3622a');
    bentuk(c, 'M-17 -38 Q-32 -24 -15 -12 Q-6 -16 0 -20 Q6 -16 15 -12 Q32 -24 17 -38 Q10 -22 0 -20 Q-10 -22 -17 -38Z', '#6fbd4e', TINTA, 5);
  },
  wayang(c, t) { // gunungan
    c.rotate(0.1 + Math.sin(t * 2.2) * 0.08); garis(c, 0, 20, 0, -26, 9, TINTA); garis(c, 0, 20, 0, -26, 4, '#ffe2a1');
    bentuk(c, 'M0 -122 Q12 -98 32 -78 Q44 -56 28 -30 Q0 -20 -28 -30 Q-44 -56 -32 -78 Q-12 -98 0 -122Z', '#f5b73c', TINTA, 6);
    bentuk(c, 'M0 -106 Q9 -88 24 -73 Q33 -56 21 -38 Q0 -31 -21 -38 Q-33 -56 -24 -73 Q-9 -88 0 -106Z', '#a8263f');
    bentuk(c, 'M0 -36 V-94 M0 -52 Q-10 -56 -14 -66 M0 -52 Q10 -56 14 -66 M0 -70 Q-7 -73 -9 -81 M0 -70 Q7 -73 9 -81', null, '#ffe08a', 4);
    for (const [x, y] of [[-15, -68], [15, -68], [-9, -84], [9, -84], [0, -97]]) bulat(c, x, y, 4, '#ffe08a'); kotak(c, -11, -44, 22, 9, 2, '#ffe08a');
  },
  angklung(c, t) {
    c.translate(22, 0); c.scale(0.9, 0.9); c.rotate(Math.sin(t * 22) * 0.05 * Math.max(0, Math.sin(t * 2)));
    for (const [x, y, x2, y2] of [[-32, 14, -32, -62], [30, 14, 30, -84], [-37, 12, 35, 12], [-36, -44, 34, -44]]) garis(c, x, y, x2, y2, 11, TINTA);
    for (const [x, y, x2, y2] of [[-32, 14, -32, -62], [30, 14, 30, -84], [-37, 12, 35, 12], [-36, -44, 34, -44]]) garis(c, x, y, x2, y2, 5, '#e5a94e');
    for (const [x, atas, warna] of [[-15, -60, '#ffd98c'], [11, -82, '#ffe7ae']]) { bentukTabung(c, x, atas, warna); }
    bulat(c, -32, -64, 7, '#ed3372'); bulat(c, 30, -86, 7, '#25a99d');
  },
  suling(c, t) {
    c.rotate(0.82); kotak(c, -38, -7, 84, 14, 6, TINTA); kotak(c, -35, -4, 78, 8, 4, '#e9b45f'); kotak(c, 28, -4, 6, 8, 1, '#b3472f'); for (const x of [-4, 6, 16]) bulat(c, x, 0, 2.2, TINTA);
    c.rotate(-0.82); const u = t ? (t * 0.5) % 1 : 0.5; c.globalAlpha = Math.sin(u * Math.PI); c.translate(46 + Math.sin(u * 6) * 6, 10 - u * 44);
    bentuk(c, 'M8 0 V-28 Q20 -24 22 -12', null, TINTA, 6); lonjong(c, 0, 1, 10, 7.5, TINTA, -0.4); c.globalAlpha = 1;
  },
  kudalumping(c, t) {
    c.translate(0, 18); c.rotate(Math.sin(t * 4) * 0.05);
    sulur(c, [-50, -16, -80, -14, -72 + Math.sin(t * 4) * 5, 20], 9, '#33223c', 0);
    bentuk(c, 'M-54 -22 Q-20 -34 16 -24 Q24 -60 46 -72 L50 -84 L60 -72 Q78 -60 86 -40 Q78 -30 66 -38 L56 -42 Q52 -14 46 14 Q0 26 -50 14 Q-62 -4 -54 -22Z', '#fff3d6', TINTA, 6);
    bentuk(c, 'M14 -28 Q22 -64 46 -76 L40 -54 L30 -50 L32 -38 L22 -36Z', '#33223c'); // surai
    bentuk(c, 'M-50 8 Q0 20 47 8 L44 15 Q0 26 -50 14Z M-54 -22 Q-20 -34 16 -24 L18 -16 Q-18 -25 -55 -12Z', '#e5324b');
    bentuk(c, 'M-38 -8 L-26 6 M-26 -12 L-12 7 M-11 -13 L3 8 M4 -12 L18 7 M-26 -12 L-38 6 M-11 -13 L-26 7 M4 -12 L-12 8 M18 -10 L3 8', null, '#d8a55b', 2.6);
    bentuk(c, 'M54 -44 L62 -68 M70 -34 L80 -50', null, '#e5324b', 5); bulat(c, 61, -58, 4, TINTA);
    for (const x of [-44, -22, 0, 22, 40]) { garis(c, x, 16, x, 27 + Math.sin(t * 6 + x) * 2, 5, x % 4 ? '#25a99d' : '#ffc632'); }
  },
  obor(c, t) {
    garis(c, 0, 22, 0, -44, 15, TINTA); garis(c, 0, 22, 0, -44, 9, '#c99445'); for (const y of [-24, 2]) garis(c, -5, y, 5, y, 3, '#7d4e27');
    bulat(c, 0, -66, 48, 'rgba(255,190,70,.18)'); c.translate(0, -44); c.scale(1 + Math.sin(t * 13) * 0.07, 1 + Math.sin(t * 17) * 0.1);
    bentuk(c, 'M-15 0 Q-26 -24 -6 -38 Q-4 -26 2 -28 Q0 -46 10 -56 Q10 -40 19 -26 Q24 -8 14 0Z', '#ff7b2c', TINTA, 5); bentuk(c, 'M-8 -2 Q-12 -16 0 -24 Q12 -14 8 -2Z', '#ffe36b');
  },
};
function bentukTabung(c, x, atas, warna) {
  kotak(c, x - 10, atas, 20, 74 - atas - 70, 7, TINTA); kotak(c, x - 7, atas + 3, 14, -atas - 2, 4, warna);
  bentukMulut(c, x, atas);
}
function bentukMulut(c, x, atas) { c.save(); c.translate(x, atas); bentuk(c, 'M-7 3 H7 V16 L-7 9Z', '#8a5227'); c.restore(); garis(c, x - 6, -12, x + 6, -12, 3, '#b3763a'); }
function barang(c, id, x, y, { t = 0, tanah = 90, s = 1, rona = 0 } = {}) {
  if (!BARANG[id]) return;
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; BARANG[id](c, t, tanah, RONA[rona % 3]); c.restore();
}

/* ---------- teman setia ---------- */
/** Yang selalu ikut pemiliknya. bagian: 'bahu' di belakang baju, 'badan' di depan baju, 'kepala' dengan titik nol di pusat wajah. */
const TEMAN = {
  kucing: { bahu(c, d, t) {
    c.translate(-49, -113); c.scale(0.46, 0.46); sulur(c, [10, -8, -30, 6, -26 + Math.sin(t * 2.2) * 9, 52], 11, BULU.oren[0]); HEWAN.kucing(c, { t, warna: 'oren', lirik: 0.6 });
  } },
  anakayam: { kepala(c, d, t, rata) { if (rata) return; c.translate(-3, -47); c.scale(0.86, 0.86); HEWAN.anakayam(c, { t, aksi: Math.sin(t * 0.7) > 0.5 ? 'patuk' : '' }); } },
  burung: { kepala(c, d, t, rata) { // rambut Mbah dikira sarang
    if (rata) return; const loncat = Math.max(0, Math.sin(t * 1.3)) ** 8 * 9; c.translate(8, -45); c.scale(0.72, 0.72);
    bentuk(c, 'M-27 -4 L20 2 M-22 4 L28 -4 M-10 6 L16 -6', null, '#a4622f', 5); c.translate(0, -loncat); HEWAN.burung(c, { t, warna: '#3d78b8' });
  } },
  bayi: { badan(c, d, t) { // digendong dengan jarik
    c.translate(0, Math.sin(t * 2) * 0.8);
    bentuk(c, 'M33 -113 L20 -119 L-31 -79 L-24 -60Z', '#a8344d', TINTA, 5);
    bentuk(c, 'M-38 -84 Q-4 -94 29 -80 Q35 -47 0 -43 Q-36 -43 -38 -84Z', '#a8344d', TINTA, 6);
    for (const [x, y] of [[-22, -66], [0, -58], [19, -67], [14, -104], [0, -94]]) { for (const a of [-1, 1]) lonjong(c, x + a * 3.4, y, 4.4, 2.4, '#ffd08a', a * 0.8); }
    telur(c, -13, -91, 16, 15, mix(d.skin, '#ffe0bd', 0.28)); bentuk(c, 'M-29 -94 Q-28 -109 -13 -109 Q2 -109 3 -94 Q-13 -102 -29 -94Z', '#ffcf35', TINTA, 4); bulat(c, -13, -110, 4.5, '#ffcf35');
    for (const o of [-1, 1]) { c.strokeStyle = TINTA; c.lineWidth = 2.6; c.beginPath(); c.arc(-13 + o * 6, -90, 2.8, 0.2, Math.PI - 0.2); c.stroke(); lonjong(c, -13 + o * 10, -85, 3, 2, 'rgba(248,79,76,.55)'); }
    bulat(c, -13, -82.5, 3.4, TINTA); bulat(c, -13, -82.5, 2, '#7fd6e8');
  } },
};
function teman(c, d, bagian, t, rata) { const f = TEMAN[d.teman]?.[bagian]; if (f) { c.save(); f(c, d, t, rata); c.restore(); } }

/* ---------- hewan ---------- */
const BULU = {
  oren: ['#f5943b', '#c65a2a', '#ffecc9'],
  hitam: ['#514468', '#332a48', '#f4e5d0'],
  putih: ['#fbf0dc', '#dd8a4b', '#ffffff'],
};
function mukaKucing(c, x, y, r, [bulu, loreng, krem], merem, arah = 0) {
  for (const o of [-1, 1]) {
    c.save(); c.translate(x, y); c.scale(o * r / 36, r / 36);
    bentuk(c, 'M7 -23 L29 -45 Q35 -26 33 -6Z', bulu, TINTA, 6); bentuk(c, 'M16 -25 L27 -36 Q29 -25 28 -16Z', '#ff9a94');
    c.restore();
  }
  telur(c, x, y, r, r * 0.82, bulu);
  for (const o of [-1, 0, 1]) garis(c, x + o * r * 0.25, y - r * 0.74, x + o * r * 0.2, y - r * (o ? 0.5 : 0.4), r * 0.12, loreng);
  const mx = x + arah * r * 0.24;
  lonjong(c, mx, y + r * 0.32, r * 0.46, r * 0.3, krem);
  for (const o of [-1, 1]) {
    const ex = mx + o * r * 0.38;
    if (merem) { c.strokeStyle = TINTA; c.lineWidth = Math.max(2.4, r * 0.1); c.beginPath(); c.arc(ex, y - r * 0.08, r * 0.14, 0.2, Math.PI - 0.2); c.stroke(); }
    else { lonjong(c, ex, y - r * 0.05, r * 0.15, r * 0.19, TINTA); bulat(c, ex - r * 0.04, y - r * 0.12, r * 0.06, '#fff'); }
    for (const k of [0, 1]) garis(c, x + o * r * 0.72, y + r * (0.2 + k * 0.18), x + o * r * 1.14, y + r * (0.12 + k * 0.28), r * 0.055, TINTA);
  }
  lonjong(c, mx, y + r * 0.18, r * 0.11, r * 0.08, '#e2506a');
  c.strokeStyle = TINTA; c.lineWidth = Math.max(2, r * 0.075); c.beginPath();
  c.arc(mx - r * 0.13, y + r * 0.27, r * 0.13, 0, Math.PI * 0.85); c.moveTo(mx + r * 0.26, y + r * 0.27); c.arc(mx + r * 0.13, y + r * 0.27, r * 0.13, 0, Math.PI * 0.85); c.stroke();
}

const HEWAN = {
  kucing(c, { t, aksi, warna = 'oren', lirik = 0 }) {
    const w = BULU[warna], [bulu, loreng, krem] = w;
    if (aksi === 'jalan') {
      sulur(c, [-34, -40, -66, -46, -56 + Math.sin(t * 4) * 7, -88], 11, bulu);
      for (const [x, f, belakang] of [[-16, 0, 1], [30, Math.PI, 1], [-28, Math.PI, 0], [18, 0, 0]]) {
        const a = Math.sin(t * 9 + f) * 9; garis(c, x, -22, x + a, -5, 17, TINTA); garis(c, x, -22, x + a, -5, 11, belakang ? loreng : bulu);
      }
      kotak(c, -44, -59, 88, 42, 21, TINTA); kotak(c, -41, -56, 82, 36, 18, bulu);
      for (const x of [-22, -6, 10]) garis(c, x, -54, x - 3, -40, 6, loreng);
      mukaKucing(c, 47, -68, 27, w, false, 1); return;
    }
    if (aksi === 'tidur') {
      c.save(); c.scale(1, 1 + Math.sin(t * 2) * 0.035);
      telur(c, -6, -25, 49, 24, bulu);
      for (const x of [-34, -18, -2]) garis(c, x, -47 + Math.abs(x + 12) * 0.16, x + 3, -32, 7, loreng);
      c.restore(); mukaKucing(c, 32, -24, 24, w, true, 0.3);
      sulur(c, [-50, -16, -38, 2, 8, -6], 11, bulu); return;
    }
    sulur(c, [22, -12, 64, -4, 52 + Math.sin(t * 2.6) * 9, -50], 12, bulu);
    bentuk(c, 'M-31 -2 Q-38 -58 0 -62 Q38 -58 31 -2 Q0 6 -31 -2Z', bulu, TINTA, 6);
    lonjong(c, 0, -25, 15, 20, krem);
    for (const o of [-1, 1]) { garis(c, o * 27, -33, o * 17, -30, 6, loreng); telur(c, o * 13, -4, 10, 6, krem); }
    mukaKucing(c, 0, -80 + Math.sin(t * 2) * 1.2, 36, w, t > 0 && Math.sin(t * 0.9) > 0.985, lirik);
  },

  ayam(c, { t, aksi, warna = 'jago' }) {
    const jago = warna === 'jago', [badan, sayap, leher] = jago ? ['#d84b2c', '#8f2b35', '#ffb52e'] : ['#f8ead0', '#dfb47c', '#fff6e2'];
    const kokok = aksi === 'kokok', jalan = aksi === 'jalan', patuk = aksi === 'patuk' ? Math.max(0, Math.sin(t * 2.2)) ** 2 * (0.72 + 0.28 * Math.abs(Math.sin(t * 13))) : 0;
    for (const o of [-1, 1]) {
      const a = jalan ? Math.sin(t * 10) * o * 9 : 0;
      for (const [tebal, k] of [[9, TINTA], [4.5, '#ffab2e']]) { garis(c, o * 8 - 2, -20, o * 8 - 2 + a, -3, tebal, k); garis(c, o * 8 - 6 + a, -3, o * 8 + 9 + a, -3, tebal, k); }
    }
    if (jago) {
      bentuk(c, 'M-20 -50 Q-44 -104 -78 -84 Q-60 -72 -56 -52 Q-76 -66 -88 -44 Q-62 -42 -58 -28 Q-76 -30 -76 -12 Q-44 -10 -20 -28Z', '#1b7c66', TINTA, 6);
      bentuk(c, 'M-34 -58 Q-50 -80 -66 -80 M-40 -42 Q-58 -52 -74 -48', null, '#55c39a', 5);
    } else bentuk(c, 'M-22 -52 Q-40 -76 -58 -68 Q-50 -54 -52 -46 Q-58 -40 -50 -30 L-22 -28Z', sayap, TINTA, 6);
    telur(c, -1, -40, 35, 24, badan);
    bentuk(c, 'M-24 -48 Q4 -56 13 -38 Q4 -22 -16 -26 Q-10 -32 -24 -34 Q-16 -40 -24 -48Z', sayap);
    c.save(); c.translate(14, -46); c.rotate(patuk * 1.55 + (kokok ? -0.16 : jalan ? Math.sin(t * 20) * 0.05 : 0)); c.translate(-14, 46);
    for (const [x, y] of [[21, -98], [30, -102], [39, -97]]) bulat(c, x, y, 9, TINTA);
    for (const [x, y] of [[21, -98], [30, -102], [39, -97]]) bulat(c, x, y, 6, '#ec2f45');
    bentuk(c, 'M4 -50 Q12 -66 14 -80 Q18 -98 34 -96 Q50 -92 46 -74 Q46 -56 32 -32 Q16 -28 4 -50Z', leher, TINTA, 6);
    if (kokok) { bentuk(c, 'M43 -92 L72 -101 L50 -80Z', '#ffab2e', TINTA, 4); bentuk(c, 'M46 -80 L68 -68 L42 -69Z', '#ffab2e', TINTA, 4); }
    else bentuk(c, 'M44 -91 L71 -78 L44 -70Z', '#ffab2e', TINTA, 4);
    telur(c, 42, -64, 4, 7, '#ec2f45'); bulat(c, 36, -83, 4.6, TINTA); bulat(c, 34.6, -84.6, 1.6, '#fff');
    c.restore();
  },

  anakayam(c, { t, aksi }) {
    const y = aksi === 'jalan' ? -Math.abs(Math.sin(t * 9)) * 5 : 0, u = aksi === 'patuk' ? Math.max(0, Math.sin(t * 3)) ** 3 : 0;
    for (const o of [-1, 1]) garis(c, o * 6, -8, o * 6 + 3, -1, 4.5, '#e8872b');
    c.translate(0, y); telur(c, 0, -19, 16, 13, '#ffd84a'); lonjong(c, -5, -20, 8, 6, '#f6b431', 0.3);
    c.translate(10, -24); c.rotate(u * 1.3); c.translate(-10, 24);
    bentuk(c, 'M19 -42 L36 -35 L19 -29Z', '#ff8a2b', TINTA, 3); telur(c, 11, -36, 12, 11, '#ffe26b'); bulat(c, 15, -38, 3, TINTA);
  },

  bebek(c, { t, aksi }) {
    const renang = aksi === 'renang', y = renang ? Math.sin(t * 2.4) * 2.4 + 12 : -12;
    if (renang) for (const r of [0, 1]) { c.strokeStyle = `rgba(232,255,252,${0.8 - r * 0.4})`; c.lineWidth = 5; c.beginPath(); c.ellipse(-4 - r * 9, 5, 52 + r * 17, 10 + r * 4, 0, 0, Math.PI); c.stroke(); }
    else for (const o of [-1, 1]) { const a = aksi === 'jalan' ? Math.sin(t * 9) * o * 8 : 0; garis(c, o * 11, -20, o * 11 + a, -4, 10, TINTA); garis(c, o * 11, -20, o * 11 + a, -4, 4, '#ffa02e'); bentukKaki(c, o * 11 + a); }
    c.save(); if (renang) { c.beginPath(); c.rect(-90, -130, 190, 138); c.clip(); }
    c.translate(0, y); if (aksi === 'jalan') c.rotate(Math.sin(t * 9) * 0.07);
    bentuk(c, 'M-60 -46 Q-44 -46 -36 -40 Q-4 -50 20 -36 Q44 -24 32 -8 Q16 6 -10 4 Q-50 2 -60 -46Z', '#fffdf2', TINTA, 6);
    bentuk(c, 'M-34 -30 Q-4 -40 8 -22 Q-4 -6 -26 -10 Q-18 -16 -34 -18 Q-26 -24 -34 -30Z', '#dbe6ea');
    garis(c, 24, -26, 28, -58, 27, TINTA); garis(c, 24, -24, 28, -58, 21, '#fffdf2');
    bentuk(c, 'M42 -70 Q66 -72 71 -61 Q60 -54 42 -57Z', '#ffa02e', TINTA, 5);
    telur(c, 31, -67, 18, 16, '#fffdf2'); bulat(c, 37, -71, 3.8, TINTA); garis(c, 17, -48, 37, -46, 5, '#25a99d'); c.restore();
  },

  kambing(c, { t, aksi, warna = 'cokelat' }) {
    const [bulu, belang] = warna === 'putih' ? ['#fff6e3', '#c98352'] : ['#c4814f', '#fff0d4'];
    for (const [x, f, jauh] of [[-22, 1, 1], [34, 0, 1], [-34, 0, 0], [22, 1, 0]]) {
      const a = aksi === 'jalan' ? Math.sin(t * 8 + f * Math.PI) * 9 : 0;
      garis(c, x, -38, x + a, -8, 17, TINTA); garis(c, x, -38, x + a, -10, 11, jauh ? '#8f5a3c' : bulu); garis(c, x + a, -6, x + a, -4, 13, TINTA);
    }
    sulur(c, [-48, -74, -62, -82, -60 + Math.sin(t * 7) * 4, -92], 9, belang);
    kotak(c, -54, -88, 104, 56, 27, TINTA); kotak(c, -51, -85, 98, 50, 24, bulu);
    lonjong(c, -22, -68, 19, 13, belang, 0.2); lonjong(c, 16, -52, 12, 8, belang, -0.3);
    garis(c, 38, -70, 54, -96, 32, TINTA); garis(c, 38, -70, 54, -96, 26, bulu);
    c.save(); c.translate(56, -102); c.rotate(aksi === 'makan' ? 0.22 + Math.sin(t * 1.4) * 0.1 : Math.sin(t * 1.4) * 0.05); // kepala
    for (const o of [0, 1]) sulur(c, [-4 + o * 10, -14, -4 + o * 8, -42, -24 + o * 8, -40], 7, '#f4dca8', 5);
    bentuk(c, 'M12 16 L17 37 L27 18Z', belang, TINTA, 4);
    c.save(); c.translate(0, Math.sin(t * 8) * (aksi === 'makan' ? 2 : 0)); telur(c, 24, 10, 15, 9, belang); c.restore(); // rahang mengunyah
    bentuk(c, 'M-17 -10 Q-4 -23 13 -15 L37 0 Q42 12 28 13 L0 15 Q-18 10 -17 -10Z', bulu, TINTA, 6);
    bentuk(c, 'M-12 -6 Q-36 -2 -40 14 Q-22 18 -8 5Z', belang, TINTA, 5);
    lonjong(c, 10, -5, 5, 5.6, '#ffe489'); kotak(c, 6, -6.5, 8, 3.2, 1.5, TINTA); bulat(c, 33, 4, 2.4, TINTA);
    if (aksi === 'makan') { bentuk(c, 'M32 12 Q48 10 54 0 M32 13 Q48 18 58 14 M32 14 Q42 24 50 28', null, TINTA, 9); bentuk(c, 'M32 12 Q48 10 54 0 M32 13 Q48 18 58 14 M32 14 Q42 24 50 28', null, '#63c44b', 5); }
    c.restore();
  },

  burung(c, { t, aksi, warna = '#3d78b8' }) {
    const terbang = aksi === 'terbang', f = terbang ? Math.sin(t * 13) : 0;
    if (!terbang) for (const o of [-1, 1]) garis(c, o * 5, -8, o * 5, 0, 4, TINTA);
    bentuk(c, 'M-14 -20 L-46 -26 L-42 -14 L-14 -8Z', warna, TINTA, 5);
    bentuk(c, 'M17 -28 L33 -22 L17 -17Z', '#ffb02e', TINTA, 4);
    telur(c, 0, -18, 21, 15, warna); lonjong(c, 5, -12, 13, 8, '#fff0cf'); bulat(c, 11, -24, 3, TINTA);
    c.save(); c.translate(-3, -22); c.scale(1, terbang ? f : 0.5); bentuk(c, terbang ? 'M-14 0 Q-28 -42 -4 -46 Q12 -28 12 0Z' : 'M8 0 Q2 26 -24 24 Q-16 8 -14 -4Z', warna, TINTA, 5); c.restore();
  },

  kodok(c, { t }) {
    const n = 1 + Math.max(0, Math.sin(t * 3)) * 0.35;
    for (const o of [-1, 1]) { telur(c, o * 34, -11, 16, 10, '#3f9e46', o * 0.3); telur(c, o * 21, -3, 13, 4, '#7ed053'); }
    telur(c, 0, -25, 35, 23, '#5fbf48');
    for (const o of [-1, 1]) { telur(c, o * 18, -47, 12, 12, '#5fbf48'); bulat(c, o * 18, -49, 8, '#fff7c9'); bulat(c, o * 17, -49, 4.6, TINTA); }
    telur(c, 0, -14, 19 * n, 10 * n, '#e5f3a4'); c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.moveTo(-21, -31); c.quadraticCurveTo(0, -20, 21, -31); c.stroke();
    for (const o of [-1, 1]) lonjong(c, o * 26, -29, 5, 3, '#ff8a7c');
  },

  kerbau(c, { t, aksi }) {
    const bulu = '#75688c', gelap = '#54496d';
    for (const [x, f, jauh] of [[-36, 1, 1], [46, 0, 1], [-56, 0, 0], [30, 1, 0]]) {
      const a = aksi === 'jalan' ? Math.sin(t * 5 + f * Math.PI) * 11 : 0;
      garis(c, x, -50, x + a, -14, 29, TINTA); garis(c, x, -50, x + a, -16, 22, jauh ? gelap : bulu); garis(c, x + a, -7, x + a, -6, 22, TINTA);
    }
    sulur(c, [-80, -96, -106, -84, -98 + Math.sin(t * 2.6) * 12, -42], 7, gelap); bulat(c, -98 + Math.sin(t * 2.6) * 12, -38, 9, TINTA);
    bentuk(c, 'M-84 -84 Q-88 -122 -40 -122 Q0 -116 36 -128 Q66 -126 68 -88 Q66 -44 30 -40 Q-20 -28 -62 -40 Q-84 -48 -84 -84Z', bulu, TINTA, 6);
    bentuk(c, 'M-58 -44 Q-14 -36 32 -46 Q-10 -60 -58 -44Z', '#a99bbb'); bentuk(c, 'M-70 -100 Q-66 -114 -40 -114', null, 'rgba(255,246,230,.4)', 5);
    c.save(); c.translate(74, -98); c.rotate(aksi === 'makan' ? 0.34 + Math.sin(t * 1.3) * 0.07 : Math.sin(t * 1.1) * 0.04);
    bentuk(c, 'M-10 -24 Q-52 -34 -50 -74 Q-34 -46 2 -42Z', '#f3dfb4', TINTA, 6); bentuk(c, 'M14 -26 Q52 -40 44 -78 Q32 -50 -2 -42Z', '#f3dfb4', TINTA, 6);
    for (const o of [-1, 1]) { c.save(); c.translate(2 + o * 24, -18); c.scale(o, 1); bentuk(c, 'M0 -7 Q28 -16 34 2 Q18 14 0 6Z', gelap, TINTA, 5); c.restore(); }
    bentuk(c, 'M-23 -28 Q2 -46 28 -28 Q32 -4 26 16 Q20 42 2 42 Q-16 42 -22 16 Q-28 -4 -23 -28Z', bulu, TINTA, 6);
    c.save(); c.translate(0, aksi === 'makan' ? Math.sin(t * 7) * 2 : 0); telur(c, 2, 28, 22, 14, '#c0b0cc'); for (const o of [-1, 1]) lonjong(c, 2 + o * 9, 25, 3, 4.4, TINTA); garis(c, -6, 36, 10, 36, 3, TINTA); c.restore();
    for (const o of [-1, 1]) { bulat(c, 2 + o * 13, -5, 6, '#fff6db'); bulat(c, 2 + o * 13, -4, 3.8, TINTA); }
    bentuk(c, 'M-10 -36 Q2 -14 14 -36 Q2 -46 -10 -36Z', TINTA); c.restore();
    sulur(c, [44, -78, 58, -48, 84, -58], 5, '#e5324b', 4); bulat(c, 64, -50, 10, TINTA); bulat(c, 64, -50, 7, '#ffc632');
  },

  kuda(c, { t, aksi }) {
    const bulu = '#a8633a', gelap = '#7c4227', surai = '#3a2238';
    for (const [x, f, jauh] of [[-30, 1, 1], [40, 0, 1], [-46, 0, 0], [26, 1, 0]]) {
      const a = aksi === 'jalan' ? Math.sin(t * 8 + f * Math.PI) * 13 : 0;
      garis(c, x, -62, x + a, -12, 20, TINTA); garis(c, x, -62, x + a, -14, 14, jauh ? gelap : bulu); garis(c, x + a, -6, x + a + 3, -5, 15, TINTA);
    }
    bentuk(c, 'M-60 -98 Q-92 -104 -90 -44 Q-74 -52 -72 -74 Q-66 -82 -56 -82Z', surai, TINTA, 5);
    bentuk(c, 'M-64 -84 Q-64 -114 -30 -112 Q4 -104 30 -116 Q54 -114 56 -84 Q52 -56 20 -54 Q-20 -48 -48 -56 Q-64 -64 -64 -84Z', bulu, TINTA, 6);
    c.save(); c.translate(40, -98); c.rotate(Math.sin(t * (aksi === 'jalan' ? 8 : 1.3)) * 0.05);
    bentuk(c, 'M-18 14 Q-8 -30 12 -62 L18 -82 L30 -66 Q52 -52 68 -30 Q70 -16 56 -14 Q40 -18 32 -26 Q30 0 20 24Z', bulu, TINTA, 6);
    bentuk(c, 'M-22 12 Q-22 -34 8 -68 L16 -60 Q2 -30 -4 8Z', surai, TINTA, 4); bentuk(c, 'M54 -40 Q70 -30 66 -18 Q58 -12 48 -18Z', '#f0c79a');
    bulat(c, 32, -50, 4, TINTA); bulat(c, 31, -51.500, 1.4, '#fff'); bulat(c, 61, -28, 2, TINTA); bentuk(c, 'M22 -64 L44 -20 M30 -30 L56 -42', null, '#e5324b', 4);
    for (const [x, y, w] of [[16, -84, '#ed3372'], [22, -92, '#ffc632'], [28, -84, '#25a99d']]) { bulat(c, x, y, 7, TINTA); bulat(c, x, y, 4.6, w); } // jambul delman
    c.restore();
  },

  bangau(c, { t, aksi }) {
    const u = aksi === 'patuk' ? Math.max(0, Math.sin(t * 0.9)) ** 6 : 0;
    garis(c, -4, -46, -4, -2, 7, TINTA); garis(c, -4, -46, -4, -2, 3, '#ffb13b'); // satu kaki ditekuk
    bentuk(c, 'M10 -44 L20 -28 L6 -22', null, TINTA, 7); bentuk(c, 'M10 -44 L20 -28 L6 -22', null, '#ffb13b', 3); garis(c, -4, -2, 8, -1, 5, TINTA);
    bentuk(c, 'M-44 -46 Q-20 -84 18 -74 Q34 -62 18 -46 Q-8 -34 -44 -46Z', '#fffdf2', TINTA, 6); bentuk(c, 'M-36 -48 Q-14 -72 8 -62 Q-4 -48 -36 -48Z', '#d6e2ec');
    c.save(); c.translate(18, -66); c.rotate(u * 1.5 + Math.sin(t * 1.2) * 0.04);
    for (const [tebal, warna] of [[17, TINTA], [11, '#fffdf2']]) { c.strokeStyle = warna; c.lineWidth = tebal; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(30, -20, -8, -36, 10, -60); c.stroke(); }
    bentuk(c, 'M18 -70 L54 -58 L18 -56Z', '#ffb13b', TINTA, 5); telur(c, 11, -64, 13, 10, '#fffdf2'); bentuk(c, 'M0 -70 Q-16 -78 -24 -66', null, TINTA, 4); bulat(c, 15, -66, 2.8, TINTA); c.restore();
  },

  kelinci(c, { t, aksi, warna = 'putih' }) {
    const bulu = warna === 'putih' ? '#fff7ea' : '#b98560', g = aksi === 'jalan' ? Math.abs(Math.sin(t * 7)) : 0; c.translate(0, -g * 15);
    bulat(c, -36, -22, 12, TINTA); bulat(c, -36, -22, 9, '#fff');
    telur(c, -8, -25, 30, 23, bulu); telur(c, -16, -15, 17, 12, bulu); telur(c, -6, -5, 18, 5, bulu); telur(c, 19, -6, 9, 6, bulu);
    for (const [x, a] of [[14, -0.34], [25, -0.02]]) { const b = a + Math.sin(t * 2 + x) * 0.05; lonjong(c, x + 2, -76, 9.5, 25, TINTA, b); lonjong(c, x + 2, -76, 6.5, 22, bulu, b); lonjong(c, x + 2, -74, 3, 15, '#ff9fae', b); }
    telur(c, 23, -45, 20, 17, bulu); bulat(c, 29, -48, 3.8, TINTA); bulat(c, 28, -49.5, 1.3, '#fff'); lonjong(c, 41, -43 + Math.sin(t * 14) * 0.6, 3.6, 2.8, '#ee5570'); lonjong(c, 24, -38, 5, 3, 'rgba(255,110,120,.45)');
  },

  kura(c, { t, aksi }) {
    const j = aksi === 'jalan' ? Math.sin(t * 4) * 4 : 0;
    for (const [x, k] of [[-24, 1], [22, -1]]) telur(c, x + j * k, -6, 11, 7, '#7cb85a');
    c.save(); c.translate(36 + Math.max(0, Math.sin(t * 0.8)) * 6, -22); telur(c, 6, -4, 15, 12, '#8fca68'); bulat(c, 12, -7, 3, TINTA); c.strokeStyle = TINTA; c.lineWidth = 2.6; c.beginPath(); c.arc(11, -3, 6, 0.4, 1.7); c.stroke(); c.restore();
    bentuk(c, 'M-44 -12 Q-42 -56 0 -58 Q42 -56 44 -12 Q0 -4 -44 -12Z', '#b56a35', TINTA, 6); bentuk(c, 'M-18 -50 L-26 -14 M18 -50 L26 -14 M-38 -32 Q0 -40 38 -32', null, '#7d4026', 5); bentuk(c, 'M-45 -13 Q0 -5 45 -13', null, '#ffd27a', 6);
  },

  capung(c, { t, warna = '#e8413f' }) {
    for (const [a, r] of [[-0.5, 30], [0.25, 26]]) { const f = 0.55 + 0.45 * Math.abs(Math.sin(t * 24 + a)); c.save(); c.translate(6, -14); c.rotate(a); c.scale(1, f); lonjong(c, -4, -r * 0.75, 8, r * 0.75, 'rgba(41,28,54,.55)', -0.3); lonjong(c, -4, -r * 0.75, 6, r * 0.7, '#d8f7fb', -0.3); c.restore(); }
    garis(c, -38, -8, 6, -14, 9, TINTA); garis(c, -38, -8, 6, -14, 5, warna); telur(c, 10, -14, 9, 7, warna); bulat(c, 19, -16, 7, TINTA); bulat(c, 20, -17, 4, '#8be0c5');
  },
};
function bentukKaki(c, x) { c.save(); c.translate(x, 0); bentuk(c, 'M-6 -5 L15 0 H-8Z', '#ffa02e', TINTA, 4); c.restore(); }

/** aksi tergantung hewannya: jalan, tidur, patuk, kokok, renang, makan, terbang. arah: 1 kanan, -1 kiri. */
function hewan(c, jenis, x, y, s = 1, { arah = 1, bayang = true, ...o } = {}) {
  c.save(); c.translate(x, y); c.scale(s * arah, s); c.lineCap = c.lineJoin = 'round';
  if (bayang && jenis !== 'capung' && o.aksi !== 'terbang' && o.aksi !== 'renang') lonjong(c, 0, 0, { anakayam: 18, burung: 18, ayam: 34, kambing: 62, kerbau: 96, kuda: 70, bangau: 26, kelinci: 36 }[jenis] || 46, 8, 'rgba(30,16,60,.22)');
  HEWAN[jenis](c, { t: 0, ...o }); c.restore();
}
/** Burung yang melintas di langit dari kiri ke kanan. */
function kawanan(c, L, R, y, t, n = 3, s = 0.62) {
  for (let i = 0; i < n; i++) {
    const w = R - L + 260, x = L - 130 + ((t * (52 + i * 5) + w * 0.3 + i * 96) % w);
    hewan(c, 'burung', x, y + Math.abs(i - 1) * 40 + Math.sin(t * 1.6 + i * 2) * 12, s, { t: t + i * 0.7 || 0.1, aksi: 'terbang', warna: ['#3d78b8', '#e2564d', '#25a99d'][i % 3] });
  }
}
/** Kunang-kunang yang berkelip pelan. */
function kunang(c, L, R, y, tinggi, t, n = 14) {
  for (let i = 0; i < n; i++) {
    const x = L + (R - L) * ((i * 0.618 + 0.13) % 1) + Math.sin(t * 0.7 + i * 2) * 30, v = y + ((i * 0.37) % 1) * tinggi + Math.cos(t * 0.9 + i) * 16, k = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.9);
    bulat(c, x, v, 15 * k, 'rgba(255,238,120,.2)'); bulat(c, x, v, 2 + 3 * k, '#fff27d');
  }
}

Object.assign(root.Kampung, { PEGANG, BARANG, barang, TEMAN, teman, HEWAN, hewan, kawanan, kunang });
})(globalThis);
