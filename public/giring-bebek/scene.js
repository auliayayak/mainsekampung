// Gambar Giring Bebek: sawah kuning sehabis panen, kandang bambu di ujungnya, dan itik jawa yang berdiri tegak seperti botol.
(function (root) {
'use strict';
const { random, clamp } = root.Alat, K = root.Kampung, { TAU, TINTA, Lapangan, bentuk, garis, kotak, bulat, lonjong, orang, penonton, hewan } = K;
const { PAGAR, PINTU, KIRI, KANAN, BAWAH, TAKUT, MAKAN, ANCANG, JALAN, USIR, PW, PH, GW, GH } = root.Sim;
const jambu = '#ed3372', kunyit = '#ffc928', krem = '#fff4d0', CAKRA = 292, X0 = KIRI - 62, X1 = KANAN + 62, Y1 = BAWAH + 44;
const jarak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/* ---------- itik ---------- */
// [badan, sayap, kepala]. Putih dan cokelat bercampur dalam satu kawanan.
const BULU = [['#fffdf2', '#d9e4ee', '#fffdf2'], ['#c98344', '#9a5a2c', '#8a4f2b']];
/** Titik nol = telapak kaki. condong: badan makin rebah saat lari. patuk: kepala turun ke tanah. */
function itik(c, x, y, s, { arah = 1, warna = 0, bandel = false, langkah = 0, condong = 0, patuk = 0, kepak = 0, kaget = false, air = false, bayang = true, t = 0 } = {}) {
  const [badan, sayap, kepala] = BULU[warna];
  c.save(); c.translate(x, y); if (bayang && !air) lonjong(c, 0, 0, 34 * s, 9 * s, 'rgba(74,32,40,.28)'); c.scale(s * arah, s); c.lineCap = c.lineJoin = 'round';
  if (air) { for (const r of [0, 1]) { c.strokeStyle = `rgba(255,255,255,${0.75 - r * 0.4})`; c.lineWidth = 5; c.beginPath(); c.ellipse(0, -2, 42 + r * 18 + (t ? Math.sin(t * 5) * 3 : 0), 11 + r * 5, 0, 0, TAU); c.stroke(); } c.translate(0, 14); c.beginPath(); c.rect(-90, -160, 190, 148); c.clip(); }
  else for (const o of [-1, 1]) { const u = langkah * o, kx = o * 9 + u * 13, ky = -3 - Math.max(0, -u) * 10; garis(c, o * 7, -26, kx, ky, 11, TINTA); garis(c, o * 7, -26, kx, ky, 5, '#ff9420'); c.save(); c.translate(kx, ky); bentuk(c, 'M-6 -5 L18 1 L-7 4Z', '#ff9420', TINTA, 4); c.restore(); }
  c.translate(0, -24); c.rotate(condong + langkah * 0.07 + patuk * 0.95); c.translate(0, 24 + Math.abs(langkah) * -3);
  if (kepak) { c.save(); c.translate(-6, -46); c.rotate(-0.5 + Math.sin(t * 32) * 0.7 * kepak); bentuk(c, 'M4 8 Q-44 -8 -58 -42 Q-22 -46 12 -14Z', sayap, TINTA, 6); c.restore(); }
  // Badan, leher, dan kepala satu garis, seperti botol.
  bentuk(c, 'M-36 -36 Q-50 -42 -42 -50 Q-22 -50 -12 -66 Q0 -84 2 -98 Q4 -118 24 -118 Q43 -116 42 -99 Q41 -86 31 -80 Q36 -56 27 -36 Q16 -17 -8 -18 Q-28 -19 -36 -36Z', badan, TINTA, 8);
  if (warna) { bentuk(c, 'M4 -97 Q6 -114 24 -114 Q39 -112 38 -99 Q37 -89 27 -83 Q12 -84 4 -97Z', kepala); for (const [u, v] of [[10, -62], [20, -46], [8, -34], [-12, -32], [18, -70]]) lonjong(c, u, v, 4, 2.6, '#8f5228', 0.5); } else bentuk(c, 'M14 -24 Q30 -32 29 -58 Q34 -38 22 -26Z', '#e4e9ea');
  garis(c, 7, -82, 28, -79, 6, bandel ? jambu : '#25a99d');
  if (kepak) { c.save(); c.translate(0, -48); c.rotate(-0.1 - Math.sin(t * 32) * 0.8 * kepak); bentuk(c, 'M10 10 Q-34 4 -54 -26 Q-16 -38 16 -10Z', sayap, TINTA, 6); c.restore(); } else { bentuk(c, 'M14 -48 Q12 -28 -12 -28 Q-28 -30 -34 -42 Q-10 -42 14 -48Z', sayap, TINTA, 5); bentuk(c, 'M-20 -36 Q-8 -34 2 -39', null, 'rgba(60,30,50,.45)', 3.5); }
  if (kaget) { bentuk(c, 'M38 -106 Q58 -116 66 -108 L44 -97Z', '#ff9420', TINTA, 5); bentuk(c, 'M38 -96 Q54 -90 60 -80 L36 -88Z', '#ff9420', TINTA, 5); } else { bentuk(c, 'M38 -106 Q62 -106 66 -95 Q54 -88 38 -91Z', '#ff9420', TINTA, 5.5); garis(c, 44, -97, 58, -96, 2.6, '#a8480f'); }
  if (kaget) { bulat(c, 27, -102, 10, TINTA); bulat(c, 27, -102, 7.5, '#fff'); bulat(c, 29, -101, 3.4, TINTA); } else { bulat(c, 27, -103, 5.4, TINTA); bulat(c, 28.5, -105, 1.9, '#fff'); }
  if (bandel) { for (const [u, v, r] of [[2, -120, 10], [12, -129, 12], [26, -126, 9]]) bulat(c, u, v, r + 3.5, TINTA); for (const [u, v, r] of [[2, -120, 10], [12, -129, 12], [26, -126, 9]]) bulat(c, u, v, r, warna ? '#f0b05a' : '#fff'); garis(c, 18, -114, 34, -108, 5, TINTA); }
  c.restore();
}

/* ---------- isi sawah ---------- */
/** Serumpun padi siap panen. rebah 0 sampai 1 saat dimakan; botak tinggal tunggul. */
function rumpun(c, x, y, g, botak) {
  if (botak) { for (const q of [-9, -3, 4, 10]) garis(c, x + q, y, x + q * 1.2, y - 11, 5, '#8a9a3a'); return; }
  c.lineCap = 'round'; for (const [tebal, warna] of [[10, '#1f5b3c'], [5, '#5fb446']]) { c.strokeStyle = warna; c.lineWidth = tebal; c.beginPath(); for (const q of [-18, -8, 3, 13, 21]) { c.moveTo(x + q * 0.35, y); c.quadraticCurveTo(x + q * 0.5, y - 30, x + q + g, y - 50 + Math.abs(q) * 0.5); } c.stroke(); }
  for (const q of [-18, 3, 21]) { lonjong(c, x + q * 1.2 + g, y - 50 + Math.abs(q) * 0.5, 6.5, 12, '#8a5a12', q * 0.02); lonjong(c, x + q * 1.2 + g, y - 51 + Math.abs(q) * 0.5, 4.5, 9.5, '#ffe056', q * 0.02); }
}
function petak(c, p) { const x = p.x - PW / 2, y = p.y - PH / 2; kotak(c, x - 13, y - 9, PW + 26, PH + 24, 22, TINTA); kotak(c, x - 8, y - 4, PW + 16, PH + 14, 18, '#a5632f'); kotak(c, x + 1, y + 3, PW - 2, PH - 3, 12, '#3f7d4a'); kotak(c, x + 1, y + 3, PW - 2, 11, 6, '#2b6140'); }
function genangan(c, a, t) {
  lonjong(c, a.x, a.y + 4, GW + 17, GH + 13, '#a9692f'); lonjong(c, a.x, a.y, GW + 9, GH + 6, '#7d4a3c'); lonjong(c, a.x, a.y + 3, GW, GH, '#b58be0'); lonjong(c, a.x - 6, a.y - 6, GW - 20, GH - 18, '#d3a6ec');
  lonjong(c, a.x + 26, a.y - 18, 32, 7, '#ffe4ee'); lonjong(c, a.x - 40, a.y + 12, 18, 4, '#f3cdf2'); if (t) { const u = (t * 0.45 + a.x) % 1; c.strokeStyle = `rgba(255,255,255,${0.6 * (1 - u)})`; c.lineWidth = 4; c.beginPath(); c.ellipse(a.x - 14, a.y + 2, 16 + u * 44, 7 + u * 20, 0, 0, TAU); c.stroke(); }
}
function biawak(c, x, y, arah, t, lari) {
  const g = t ? Math.sin(t * (lari ? 20 : 9)) : 0.3; c.save(); c.translate(x, y); lonjong(c, 0, 0, 92, 13, 'rgba(74,32,40,.28)'); c.scale(arah, 1); c.lineCap = c.lineJoin = 'round';
  c.save(); c.translate(-44, -22); c.rotate(g * 0.13); bentuk(c, 'M10 -14 Q-50 -14 -78 2 Q-102 14 -124 4 Q-96 30 -62 22 Q-20 16 10 14Z', '#3e7f5e', TINTA, 8); for (const u of [-30, -54, -78]) garis(c, u, -5 + Math.abs(u) * 0.09, u - 3, 13, 6, '#e9d65a'); c.restore();
  for (const [u, o] of [[-34, 1], [38, -1], [-16, -1], [56, 1]]) { const q = g * o * 12; garis(c, u, -18, u + q, -2, 17, TINTA); garis(c, u, -18, u + q, -2, 10, '#33694e'); }
  bentuk(c, 'M-58 -24 Q-40 -46 4 -46 Q44 -47 66 -40 Q84 -56 110 -48 Q134 -40 132 -28 Q118 -17 84 -18 Q40 -6 -8 -8 Q-50 -8 -58 -24Z', '#3e7f5e', TINTA, 8); bentuk(c, 'M-40 -14 Q20 -8 80 -21 L126 -25 Q108 -17 84 -18 Q40 -6 -8 -8Z', '#f0e08a');
  for (const [u, v] of [[-30, -31], [-8, -36], [16, -36], [40, -34], [4, -24], [30, -24]]) { bulat(c, u, v, 6.5, '#e9d65a'); bulat(c, u, v, 2.6, '#3e7f5e'); }
  if (!t || Math.sin(t * 5) > 0) bentuk(c, 'M130 -29 L152 -28 M150 -28 L162 -35 M150 -28 L162 -22', null, jambu, 5); bulat(c, 104, -44, 10.5, TINTA); bulat(c, 104, -44, 7.5, '#fff6b8'); bulat(c, 107, -43, 3.6, TINTA); garis(c, 94, -56, 112, -50, 5, TINTA); garis(c, 112, -27, 128, -29, 3, TINTA); c.restore();
}
function semak(c, x, y) { for (const [u, v, r] of [[-34, -20, 34], [30, -22, 36], [0, -44, 38], [-4, -12, 34]]) bulat(c, x + u, y + v, r + 6, TINTA); for (const [u, v, r] of [[-34, -20, 34], [30, -22, 36], [0, -44, 38], [-4, -12, 34]]) bulat(c, x + u, y + v, r, '#4d9a4a'); for (const [u, v] of [[-34, -32], [26, -38], [0, -58]]) lonjong(c, x + u, y + v, 14, 7, '#86c65a', -0.4); }
/** Tanda bahaya. isi: lingkaran hitung mundur di tepinya, 0 sampai 1. */
function seru(c, x, y, t, warna = '#ff3550', isi = 0) {
  const q = 1 + (t ? 0.09 * Math.sin(t * 16) : 0); c.save(); c.translate(x, y); c.scale(q, q); bulat(c, 0, 0, 43, TINTA); bulat(c, 0, 0, 36, isi ? '#fff' : warna); if (isi) { c.fillStyle = warna; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 36, -TAU / 4, -TAU / 4 + TAU * clamp(isi, 0, 1)); c.closePath(); c.fill(); bulat(c, 0, 0, 25, TINTA); }
  kotak(c, -5, -20, 10, 25, 5, '#fff'); bulat(c, 0, 14, 6, '#fff'); c.restore();
}

/* ---------- kandang ---------- */
/** Pagar bambu dari a sampai b. */
function pagar(c, a, b) {
  if (b - a < 20) return; for (const y of [PAGAR - 52, PAGAR - 20]) { garis(c, a, y, b, y, 17, TINTA); garis(c, a, y, b, y, 10, '#c98b35'); }
  const n = Math.max(1, Math.round((b - a) / 44)); for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, h = 78 + (i * 37 % 11); garis(c, x, PAGAR + 4, x, PAGAR - h, 20, TINTA); garis(c, x, PAGAR + 4, x, PAGAR - h, 13, '#f0bd58'); garis(c, x - 3, PAGAR - 2, x - 3, PAGAR - h + 4, 3.5, '#ffe3a0'); garis(c, x - 5, PAGAR - 37, x + 5, PAGAR - 37, 4, '#a86a24'); }
}
function gerbang(c, x, t, geser) {
  for (const o of [-1, 1]) { // daun pintu terbuka ke dalam
    c.save(); c.translate(x + o * PINTU, PAGAR); c.scale(o, 1); bentuk(c, 'M0 -72 L-34 -92 V-30 L0 -4Z', '#d99a40', TINTA, 7); garis(c, -4, -58, -30, -74, 6, '#8f5a22'); garis(c, -4, -24, -30, -42, 6, '#8f5a22'); c.restore();
    garis(c, x + o * PINTU, PAGAR + 12, x + o * PINTU, PAGAR - 138, 31, TINTA); garis(c, x + o * PINTU, PAGAR + 12, x + o * PINTU, PAGAR - 138, 21, '#d5622f'); for (const u of [-100, -56, -12]) garis(c, x + o * PINTU - 8, PAGAR + u, x + o * PINTU + 8, PAGAR + u, 6, '#ffb35c');
  }
  bentuk(c, `M${x - PINTU - 32} ${PAGAR - 136} L${x} ${PAGAR - 196} L${x + PINTU + 32} ${PAGAR - 136} L${x + PINTU + 14} ${PAGAR - 112} L${x} ${PAGAR - 158} L${x - PINTU - 14} ${PAGAR - 112}Z`, '#8a4f2b', TINTA, 9); bentuk(c, `M${x - PINTU - 14} ${PAGAR - 132} L${x} ${PAGAR - 182} L${x + PINTU + 14} ${PAGAR - 132}`, null, '#e0a050', 7);
  const y = PAGAR - 96 + (t ? Math.sin(t * 4.5) * 9 : 0); c.save(); c.translate(x, y); if (geser) c.globalAlpha = 0.35; bentuk(c, 'M0 -34 L34 2 H14 V32 H-14 V2 H-34Z', '#fff', TINTA, 9); c.restore(); // panah: masuk ke sini
}

/* ---------- galah ---------- */
// Galah bambu berumbai plastik, dipegang tangan kanan. Ujungnya menunjuk ke kawanan.
let tunjuk = -0.6; K.PEGANG.galah = 'angkat';
K.BARANG.galah = (c, t) => {
  c.save(); c.rotate(tunjuk); garis(c, -64, 0, 178, 0, 14, TINTA); garis(c, -64, 0, 178, 0, 7.5, '#ffd873'); for (const u of [-30, 20, 70, 120]) garis(c, u, -3, u, 3, 4, '#a86a24');
  c.translate(176, 0); c.rotate(-tunjuk); for (const i of [-1, 0, 1]) { const g = t ? Math.sin(t * 7 + i * 1.3) * 7 : 3; bentuk(c, `M0 0 Q${i * 12 + g} 18 ${i * 17 + g * 1.5} 44`, null, TINTA, 15); bentuk(c, `M0 0 Q${i * 12 + g} 18 ${i * 17 + g * 1.5} 44`, null, i ? jambu : '#fff', 8); } bulat(c, 0, 0, 8, TINTA); c.restore();
};

root.Scene = class extends Lapangan {
  mulaiGame() { super.mulaiGame(); this.kandang = []; this.terbang = []; this.tadi = undefined; this.kwek = -9; this.keluh = 0; this.langkah = 0; }
  latar(c) {
    this.kampung(c, CAKRA, '#f48fa6', '#8fbf52', false, [['gunung', 250, 0.66], ['masjid', 760, 0.44]]); this.rombongan = ['kerbau', 'jamu', 'pikul', 'delman']; this.lintasan = { s: 0.4, awal: 0.36 };
    const { L, R, B } = this, r = random(71);
    // Halaman kandang dan pondok jeraminya.
    const halaman = c.createLinearGradient(0, CAKRA + 30, 0, PAGAR); halaman.addColorStop(0, '#a8633a'); halaman.addColorStop(1, '#c98049'); kotak(c, L - 20, CAKRA + 34, R - L + 40, PAGAR - CAKRA, 0, '#6b9a3f'); c.fillStyle = halaman; c.fillRect(L - 20, CAKRA + 44, R - L + 40, PAGAR - CAKRA);
    for (let i = 0; i < 90; i++) { const x = L + r() * (R - L), y = CAKRA + 62 + r() * 92; garis(c, x, y, x + 12 + r() * 10, y - 3 + r() * 6, 3.5, i % 2 ? '#f0bd58' : '#8a4c2c'); }
    // Sawah sehabis panen, dikelilingi pematang tempat penggembala berjalan.
    const rumput = c.createLinearGradient(0, PAGAR, 0, B); rumput.addColorStop(0, '#8cc152'); rumput.addColorStop(1, '#5f9f45'); c.fillStyle = rumput; c.fillRect(L - 20, PAGAR, R - L + 40, B - PAGAR + 20);
    const sawah = (x, y, w, h, hijau) => {
      kotak(c, x - 8, y - 8, w + 16, h + 16, 46, hijau ? '#2f6b3d' : '#9a5f22'); const g = c.createLinearGradient(0, y, 0, y + h); for (const [u, a, b] of [[0, '#ffd865', '#57ad55'], [1, '#eeb03c', '#3d9150']]) g.addColorStop(u, hijau ? b : a); c.save(); c.beginPath(); c.roundRect(x, y, w, h, 38); c.fillStyle = g; c.fill(); c.clip();
      c.fillStyle = hijau ? '#2c7443' : '#d08f2c'; c.fillRect(x, y, w, 12);
      // Tunggul jerami berbaris; di petak tetangga padinya masih muda.
      for (let j = 0, v = y + 34; v < y + h + 20; v += 46, j++) for (let u = x + 22 + (j % 2) * 27; u < x + w; u += 54) { const a = u + (r() - 0.5) * 9, b = v + (r() - 0.5) * 7; c.strokeStyle = hijau ? '#2a7344' : '#c07f26'; c.lineWidth = 5; c.beginPath(); for (const q of [-8, 0, 8]) { c.moveTo(a + q * 0.5, b); c.lineTo(a + q * (hijau ? 1.5 : 1), b - (hijau ? 24 : 13)); } c.stroke(); c.strokeStyle = hijau ? '#8ed46a' : '#fff0a6'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(a + 1, b - 2); c.lineTo(a + (hijau ? 4 : 2), b - (hijau ? 21 : 12)); c.stroke(); }
      for (let i = 0; i < w * h / 15000; i++) { const u = x + r() * w, v = y + r() * h; if (!hijau) for (let k = 0; k < 3; k++) garis(c, u + k * 5, v + k * 4, u + 30 + k * 3, v - 7 + k * 6, 3, k % 2 ? '#fff0a6' : '#d79a34'); } c.restore();
    };
    sawah(X0, PAGAR + 14, X1 - X0, Y1 - PAGAR - 14, false); for (const o of [-1, 1]) for (let i = 0; i < 4; i++) { const x = o < 0 ? -90 - i * 640 - 560 : 1090 + i * 640; if (x < R && x + 560 > L) { sawah(x, PAGAR + 30, 560, 250, true); sawah(x + 30 * o, 780, 560, 330, i % 2 === 0); } }
    // Parit di bawah, memantulkan langit jambu.
    const P = 1152; kotak(c, L - 20, P - 14, R - L + 40, 92, 0, '#3f7a3a'); kotak(c, L - 20, P - 4, R - L + 40, 72, 0, '#8a5a3c'); const air = c.createLinearGradient(0, P, 0, P + 62); air.addColorStop(0, '#c792e2'); air.addColorStop(1, '#f5a8bd'); c.fillStyle = air; c.fillRect(L - 20, P + 6, R - L + 40, 56);
    for (let i = 0; i < 26; i++) lonjong(c, L + r() * (R - L), P + 16 + r() * 36, 16 + r() * 36, 3, i % 2 ? 'rgba(255,255,255,.5)' : 'rgba(120,70,160,.25)');
    for (let i = 0; i < 130; i++) { const x = L + r() * (R - L), y = i < 50 ? P - 8 : P + 84 + r() * Math.max(60, B - P - 60), h = 13 + r() * 13; if (i < 50 || y < B + 20) { c.strokeStyle = i % 3 ? '#b6dc6a' : '#3f8040'; c.lineWidth = 4; c.beginPath(); for (const q of [-0.6, 0, 0.6]) { c.moveTo(x, y); c.lineTo(x + q * h, y - h); } c.stroke(); } }
    // Titian bambu di atas parit.
    for (const u of [0, 15, 30, 45, 60]) { garis(c, 180 + u, P - 22, 180 + u, P + 84, 17, TINTA); garis(c, 180 + u, P - 22, 180 + u, P + 84, 11, '#e5b04f'); } for (const y of [P - 6, P + 66]) { garis(c, 172, y, 248, y, 14, TINTA); garis(c, 172, y, 248, y, 7, '#a8702a'); }
    this.pondok(c, 860, 402);
  }
  pondok(c, x, y) {
    kotak(c, x - 78, y - 70, 156, 72, 6, TINTA); kotak(c, x - 71, y - 64, 142, 60, 3, '#c98b45'); for (let i = 0; i < 9; i++) garis(c, x - 62 + i * 15.5, y - 62, x - 62 + i * 15.5, y - 6, 3, '#8f5a2c'); bentuk(c, `M${x - 26} ${y - 2} V${y - 40} Q${x} ${y - 66} ${x + 26} ${y - 40} V${y - 2}Z`, '#4a2340', TINTA, 6);
    bentuk(c, `M${x - 108} ${y - 58} L${x - 54} ${y - 126} H${x + 54} L${x + 108} ${y - 58} Q${x + 80} ${y - 46} ${x + 54} ${y - 58} Q${x + 28} ${y - 44} ${x} ${y - 58} Q${x - 28} ${y - 44} ${x - 54} ${y - 58} Q${x - 82} ${y - 46} ${x - 108} ${y - 58}Z`, '#e0a63f', TINTA, 8); for (const [a, b] of [[-76, -46], [-44, -26], [-8, -4], [28, 18], [66, 42]]) garis(c, x + a, y - 66, x + b, y - 114, 5, '#a8702a'); garis(c, x - 52, y - 124, x + 52, y - 124, 9, '#a8702a');
  }

  handle(e, g) {
    if (e.type === 'masuk') {
      this.pas = { ...e, at: this.t }; const n = e.id; this.kandang.push({ id: n, x: e.x, y: PAGAR - 6, tx: 130 + (n * 0.618 % 1) * 600, ty: 372 + (n * 0.377 % 1) * 48, warna: e.warna, bandel: e.bandel }); this.percik(e.x, e.y - 30, 6, ['#fff', kunyit], 240);
      this.kata(e.x + (e.combo % 4 - 1.5) * 116, PAGAR - 206 - (e.combo % 2) * 66, '+' + e.poin, '#ffe337', 44 + e.combo * 4); return;
    }
    if (e.type === 'lengkap') { this.kata(e.x, 620, Alat.t("Lengkap!") + ' +150', '#fff', 66); this.percik(e.x, PAGAR - 60, 26, [jambu, kunyit, '#fff', '#25a99d'], 520, 'kertas'); return; }
    if (e.type === 'kaget') { this.aksi = { ...e, at: this.t }; if (this.t - this.kwek > 1.1) { this.kwek = this.t; this.kata(e.x, e.y - 100, Alat.t("Kwek!"), '#fff', 46); } return; }
    if (e.type === 'cebur') { this.percik(e.x, e.y, 7, ['#f6ddff', '#fff'], 240); return; }
    if (e.type === 'terbang') { this.luput = { ...e, at: this.t }; this.getar(14); this.terbang.push({ ...e, t: 0, arah: e.x < 500 ? -1 : 1 }); this.percik(e.x, e.y - 40, 16, ['#fff', e.warna ? '#c98344' : '#dfe8f0'], 380, 'kertas'); this.kata(e.x, e.y - 120, Alat.t("Kabur!"), '#ffb0c4', 74); return; }
    if (e.type === 'padi') { this.luput = { ...e, at: this.t }; this.getar(12); this.percik(e.x, e.y, 22, ['#ffe056', '#5fb446', '#2f7d3a'], 420, 'kertas'); this.kata(e.x, e.y - 100, Alat.t("Padinya habis!"), '#ffb0c4', 62); return; }
    if (e.type === 'usir') { this.pas = { ...e, at: this.t }; this.kata(e.x, e.y - 100, Alat.t("Hus!"), '#ffe337', 70); this.percik(e.x, e.y, 10, ['#d9b06a', krem], 300); return; }
    if (e.type === 'sepeda') { this.kata(e.x, JALAN - 110, Alat.t("Kring kring!"), '#fff', 52); return; }
    if (e.type === 'win') { this.percik(g.pintu.x, 380, 50, [jambu, kunyit, '#fff', '#25a99d'], 760, 'kertas'); }
  }

  main(c, g, t) {
    const dt = clamp(this.t - (this.tadi ?? this.t), 0, 0.05), { me, bebek } = g; this.tadi = this.t; const rasa = this.raut(g), q = g.gangguan, main = g.state === 'play';

    /* halaman kandang */
    if (this.kandang.length > 13) { const tua = this.kandang.find(b => !b.pulang); if (this.kandang.filter(b => !b.pulang).length > 13 && tua) { tua.pulang = true; tua.tx = 860; tua.ty = 398; } }
    for (const b of this.kandang) { const n = Math.hypot(b.tx - b.x, b.ty - b.y), v = Math.min(n, 170 * dt); b.jalan = n > 4; if (b.jalan) { b.arah = b.tx < b.x ? -1 : 1; b.x += (b.tx - b.x) / n * v; b.y += (b.ty - b.y) / n * v; } else if (b.pulang) b.habis = true; }
    this.kandang = this.kandang.filter(b => !b.habis);
    for (const b of [...this.kandang].sort((a, b) => a.y - b.y)) { const senang = g.state === 'win' && t ? Math.abs(Math.sin(t * 8 + b.id)) * 20 : 0; itik(c, b.x, b.y - senang, 0.66, { arah: b.arah || 1, warna: b.warna, bandel: b.bandel, langkah: b.jalan && t ? Math.sin(t * 17 + b.id) : 0, patuk: !b.jalan && t && !senang ? clamp(Math.sin(t * 1.3 + b.id * 2) * 3 - 1.6, 0, 1) : 0, kepak: senang ? 0.7 : 0, t }); }

    /* tanah */
    const px = g.pintu.x; c.save(); c.globalAlpha = 0.55; bentuk(c, `M${px - PINTU + 6} ${PAGAR - 4} H${px + PINTU - 6} Q${px + 120} ${PAGAR + 90} ${px + 40} ${PAGAR + 134} Q${px} ${PAGAR + 148} ${px - 40} ${PAGAR + 134} Q${px - 120} ${PAGAR + 90} ${px - PINTU + 6} ${PAGAR - 4}Z`, '#d98a3c'); c.restore();
    if (g.jalan) this.jalanan(c); for (const a of g.genangan) genangan(c, a, t); for (const p of g.padi) petak(c, p);
    pagar(c, this.L - 20, px - PINTU - 26); pagar(c, px + PINTU + 26, this.R + 20); gerbang(c, px, t, Math.abs(g.pintu.ke - px) > 4);

    // Jangkauan penggembala: bebek di dalam lingkaran ini akan menjauh.
    if (main && !this.menu && !this.bare) { c.beginPath(); c.arc(me.x, me.y, TAKUT - 26, 0, TAU); c.fillStyle = 'rgba(255,255,255,.1)'; c.fill(); c.setLineDash([4, 26]); c.lineDashOffset = -t * 18; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 7; c.stroke(); c.setLineDash([]); }
    // Latihan: tunjukkan tempat berdiri dan arah larinya bebek.
    if (g.calm && g.hits < 2 && !this.menu) { const s = g.saran(); if (s && jarak(s, me) > 60) { c.beginPath(); c.arc(s.x, s.y, 52, 0, TAU); c.fillStyle = 'rgba(237,51,114,.28)'; c.fill(); c.setLineDash([22, 16]); c.lineDashOffset = -t * 30; for (const [h, w] of [[TINTA, 16], ['#fff', 8]]) { c.strokeStyle = h; c.lineWidth = w; c.stroke(); } c.setLineDash([]); c.save(); c.translate(s.x, s.y - 14 + (t ? Math.sin(t * 6) * 8 : 0)); bentuk(c, 'M-15 -48 H15 V-20 H36 L0 16 L-36 -20 H-15Z', jambu, TINTA, 8); c.restore(); } }

    /* semua yang berdiri di sawah, yang jauh digambar dulu */
    const antre = [];
    for (const p of g.padi) for (let j = 0; j < 3; j++) { const y = p.y - PH / 2 + 44 + j * 48; antre.push([y, () => { for (let i = 0; i < 4; i++) rumpun(c, p.x - PW / 2 + 26 + i * 40 + (j % 2) * 6, y, t ? Math.sin(t * (p.ada ? 15 : 1.6) + i + j) * (p.ada ? 7 : 4) : 0, p.botak > 0); }]); }
    // Yang diincar biawak dilingkari di kakinya, supaya wajahnya tetap terlihat.
    const incar = main && q?.jenis === 'biawak' && q.fase === 'kejar' && g.incaran(); if (incar) { c.beginPath(); c.ellipse(incar.x, incar.y - 2, 58, 24, 0, 0, TAU); for (const [h, w] of [[TINTA, 15], ['#ff8fab', 8]]) { c.strokeStyle = h; c.lineWidth = w; c.stroke(); } }
    for (const b of bebek) antre.push([b.y, () => this.seekor(c, g, b, t)]);
    if (q?.jenis === 'sepeda' && q.t >= ANCANG) antre.push([q.y + 30, () => { c.save(); c.translate(q.x, q.y + 30); c.scale(q.arah * 0.84, 0.84); c.lineCap = c.lineJoin = 'round'; lonjong(c, 0, 0, 120, 13, 'rgba(74,32,40,.28)'); K.ROMBONGAN.onthel[1](c, t * 1.6); c.restore(); }]);
    if (q?.jenis === 'biawak') antre.push([q.y, () => { if (q.fase === 'intip') { const x = q.arah > 0 ? 34 : 966; biawak(c, x - q.arah * (34 - clamp(q.t / 0.5, 0, 1) * 34), q.y, q.arah, t, false); semak(c, x - q.arah * 46, q.y + 8); } else biawak(c, q.x, q.y, q.arah, t, q.fase === 'kabur'); }]);
    antre.push([me.y, () => this.penggembala(c, g, t, dt, rasa)]);
    antre.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());

    /* tanda bahaya selalu di depan */
    if (main) {
      for (const p of g.padi) if (p.makan > 0.1) seru(c, p.x, p.y - PH / 2 - 88, t, '#ff3550', p.makan / MAKAN);
      if (q?.jenis === 'sepeda' && q.t < ANCANG) { const x = q.arah > 0 ? 62 : 938; seru(c, x, JALAN - 20, t); c.save(); c.translate(x + q.arah * 84, JALAN - 20); c.scale(q.arah, 1); for (const i of [0, 1, 2]) { c.globalAlpha = t ? 0.35 + 0.65 * Math.max(0, Math.sin(t * 9 - i)) : 1; bentuk(c, `M${i * 44 - 12} -24 L${i * 44 + 14} 0 L${i * 44 - 12} 24`, null, TINTA, 22); bentuk(c, `M${i * 44 - 12} -24 L${i * 44 + 14} 0 L${i * 44 - 12} 24`, null, '#fff', 11); } c.restore(); }
      if (q?.jenis === 'biawak' && q.fase !== 'kabur') { const o = g.incaran(); if (q.fase === 'intip') seru(c, q.arah > 0 ? 70 : 930, q.y - 124, t); else if (o) { c.setLineDash([0.1, 30]); for (const [h, w] of [[TINTA, 19], ['#ff8fab', 11]]) garis(c, q.x + q.arah * 120, q.y - 26, o.x, o.y - 36, w, h); c.setLineDash([]); seru(c, q.x, q.y - 106, t); } }
    }
    for (const b of this.terbang) { b.t += dt; const u = b.t / 1.5; if (u < 1) itik(c, b.x + b.arah * u * 420, b.y - 30 - u * 620 + Math.sin(b.t * 9) * 14, 0.84, { arah: b.arah, warna: b.warna, condong: 0.35, kepak: 1, kaget: true, bayang: false, t: t || 0.1 }); } this.terbang = this.terbang.filter(b => b.t < 1.5);

    /* warga di seberang parit */
    for (const [x, y, who, s] of [[-170, 1180, 41, 1], [-330, 1150, 8, 1], [-500, 1184, 18, 1], [-660, 1150, 3, 1], [1180, 1184, 30, 1], [1330, 1150, 13, 1], [1490, 1182, 9, 1], [1650, 1152, 54, 1], [610, 1400, 56, 0.9], [738, 1420, 1, 0.9], [330, 1410, 29, 0.9]]) if (x > this.L - 50 && x < this.R + 50 && y < this.B + 60 && !(this.menu && x < 0)) penonton(c, x, y, s, who, { t: t && t + x, rasa: rasa === 'kaget' ? 'kaget' : '', look: x < 0 ? 0.8 : x > 1000 ? -0.8 : 0 });
    if (this.B > 1330) { hewan(c, 'kerbau', 130, 1420, 0.92, { t }); hewan(c, 'bangau', 900, 1330, 0.9, { t, arah: -1 }); }
  }
  jalanan(c) {
    const { L, R } = this, h = 46; c.fillStyle = '#8a4f2b'; c.fillRect(L - 20, JALAN - h - 7, R - L + 40, h * 2 + 14); c.fillStyle = '#d98f5c'; c.fillRect(L - 20, JALAN - h, R - L + 40, h * 2); c.fillStyle = '#e9ab78'; c.fillRect(L - 20, JALAN - h, R - L + 40, 11);
    for (const y of [-17, 21]) { c.setLineDash([46, 22]); garis(c, L - 20, JALAN + y, R + 20, JALAN + y, 9, '#bb7145'); } c.setLineDash([]); for (let x = Math.floor(L / 130) * 130; x < R; x += 130) { lonjong(c, x + 34, JALAN + 2, 9, 5, '#a8633a'); lonjong(c, x + 92, JALAN - 32, 6, 4, '#f6cfa4'); }
  }
  seekor(c, g, b, t) {
    const v = Math.hypot(b.vx, b.vy), lari = clamp(v / 200, 0, 1), di = g.padi.some(p => p.ada && !b.tuju && root.Sim.diPadi(p, b));
    itik(c, b.x, b.y, 0.84, { arah: b.arah, warna: b.warna, bandel: b.bandel, air: b.basah, langkah: t && v > 12 ? Math.sin(t * (9 + lari * 13) + b.id * 1.7) * (0.45 + lari * 0.55) : 0, condong: lari * 0.2, patuk: v < 46 && !b.panik ? (t ? clamp(Math.sin(t * (di ? 9 : 1.5) + b.id * 2.3) * 2.4 - (di ? 0.2 : 1.3), 0, 1) : 0) : 0, kepak: b.panik ? 1 : 0, kaget: b.panik > 0, t });
  }
  penggembala(c, g, t, dt, rasa) {
    const m = g.me, v = Math.hypot(m.vx, m.vy), jalan = clamp(v / 300, 0, 1), ada = g.bebek.filter(b => !b.tuju), dekat = ada.length ? ada.reduce((a, b) => jarak(b, m) < jarak(a, m) ? b : a) : null; this.langkah += v * dt * 0.05;
    const mau = dekat ? Math.atan2(dekat.y - 30 - m.y, dekat.x - m.x) : -0.8, beda = Math.atan2(Math.sin(mau - tunjuk), Math.cos(mau - tunjuk)); tunjuk += this.calm || this.bare ? beda : beda * Math.min(1, dt * 8);
    const sorak = g.state === 'win'; orang(c, m.x, m.y, 0.74, this.pemain(42), { t, rata: true, pose: sorak ? '' : jalan > 0.12 ? 'lari' : '', arms: sorak ? 1 : 0, langkah: this.calm ? 0 : Math.sin(this.langkah) * jalan, bawa: sorak ? '' : 'galah', look: dekat ? clamp((dekat.x - m.x) / 160, -1, 1) : 0, rasa: rasa || (g.gangguan?.jenis === 'biawak' && g.gangguan.fase !== 'kabur' && jarak(g.gangguan, m) < USIR * 1.7 ? 'marah' : '') });
  }
};
})(globalThis);
