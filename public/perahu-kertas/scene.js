// Gambar Perahu Kertas: selokan berkelok habis hujan, riak air, gerbang bambu, dan perahu lipat dari macam-macam kertas.
(function (root) {
'use strict';
const { random, clamp } = root.Alat, { TAU, Lapangan, bentuk, garis, kotak, bulat, lonjong, orang, hewan, penonton } = root.Kampung, { Y, H, F, LEBAR, JANGKAU, RAMBAT, UMUR, KARAM } = root.Sim;
const tinta = '#241442', jambu = '#ed3372', kunyit = '#ffc928', CAKRA = 412, UJUNG = 4100;
// Lingkaran di air tampak gepeng: makin jauh makin tipis.
const pipih = p => (Y - H) * p / F;

/* ---------- perahu ---------- */
/** Kertas apa pun bisa jadi perahu. Tiap kali karam, yang berikutnya dilipat dari kertas lain. */
const KERTAS = [
  ['#fffdf3', '#d9dcec', c => { c.strokeStyle = '#7fb4e6'; c.lineWidth = 3; c.beginPath(); for (let y = -92; y < 40; y += 13) { c.moveTo(-90, y); c.lineTo(90, y); } c.stroke(); garis(c, -40, -100, -40, 50, 3, '#f2708f'); }],
  ['#f3ead6', '#cfc2ab', c => { for (let y = -88, i = 0; y < 40; y += 10, i++) for (let x = -80; x < 80; x += 41) kotak(c, x + (i % 3) * 3, y, 33 - (i * 7 + x) % 11, 4, 2, i % 6 === 4 ? '#4a4358' : '#9b917f'); }],
  ['#ffe27a', '#e0a93c', c => { for (let i = 0; i < 26; i++) bulat(c, -80 + (i * 37) % 160, -92 + (i * 53) % 130, 7, i % 2 ? jambu : '#fff6d8'); }],
  ['#e4c08a', '#b98b56', c => { for (const [x, y, r] of [[-30, -6, 20], [26, 10, 14], [6, -46, 12], [44, -10, 9]]) bulat(c, x, y, r, 'rgba(120,66,20,.24)'); }],
];
function perahu(c, x, y, s, { rupa = 0, miring = 0, kedip = false, basah = 0 } = {}) {
  const [terang, teduh, corak] = KERTAS[rupa % KERTAS.length];
  c.save(); c.translate(x, y); c.scale(s, s); if (kedip) c.globalAlpha *= 0.5; c.rotate(miring); c.scale(1, 1 - basah * 0.3);
  const sisi = (p, warna, pola) => { bentuk(c, p, warna, tinta, 9); if (pola) { c.save(); c.clip(new Path2D(p)); corak(c); c.restore(); bentuk(c, p, null, tinta, 9); } };
  sisi('M-74 -34 L0 -14 L74 -34 L44 4 H-44Z', teduh);           // bibir belakang
  sisi('M0 -104 L40 -6 H-40Z', terang, true);                    // layar lipatan di tengah
  bentuk(c, 'M0 -99 L36 -8 H0Z', 'rgba(50,30,90,.13)');
  sisi('M-80 -36 L0 -8 L80 -36 L46 34 Q0 44 -46 34Z', terang, true); // lambung depan
  bentuk(c, 'M0 -8 L80 -36 L46 34 Q22 40 0 41Z', 'rgba(50,30,90,.12)'); garis(c, 0, -4, 0, 36, 4, 'rgba(36,20,66,.35)');
  if (rupa % KERTAS.length === 0) { c.save(); c.translate(22, 12); c.rotate(-0.12); c.font = '900 27px Gabarito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#e0244f'; c.fillText('4', 0, 0); c.strokeStyle = '#e0244f'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -1, 17, 15, 0.2, 0, TAU); c.stroke(); c.restore(); } // kertas ulangan yang tidak perlu sampai ke rumah
  c.restore();
}

/* ---------- isi selokan ---------- */
function batu(c, b) {
  const r = b.r; c.save(); c.scale(b.s > 0.5 ? 1 : -1, 1);
  lonjong(c, 0, 4, r * 1.34, r * 0.66, 'rgba(255,255,255,.5)'); lonjong(c, 0, 5, r * 1.18, r * 0.54, '#1a7f92');
  c.scale(r / 50, r / 50); bentuk(c, 'M-52 8 Q-56 -32 -26 -52 Q-4 -66 22 -54 Q52 -42 53 4 Q30 26 -4 24 Q-38 24 -52 8Z', '#8d86a6', tinta, 9);
  bentuk(c, 'M-44 -2 Q-44 -30 -22 -44 Q0 -56 18 -46 Q2 -34 -8 -18 Q-24 -12 -44 -2Z', '#bdb7cf'); bentuk(c, 'M10 -52 Q44 -46 46 -8 Q32 -22 22 -20 Q14 -36 2 -40Z', '#5fae4c'); bentuk(c, 'M16 -48 Q34 -44 40 -24', null, '#9bd765', 5);
  c.restore();
}
function sandal(c, b) {
  c.save(); lonjong(c, 0, 8, 62, 34, 'rgba(8,60,84,.35)'); c.scale(1, 0.7); c.rotate(b.a);
  const warna = b.s > 0.5 ? '#2f7ae0' : '#27a564';
  bentuk(c, 'M-60 4 Q-62 -24 -34 -25 Q-8 -20 18 -28 Q60 -36 64 0 Q60 36 18 28 Q-8 20 -34 25 Q-60 26 -60 4Z', warna, tinta, 10); bentuk(c, 'M-50 3 Q-52 -16 -32 -17 Q-8 -12 20 -20 Q52 -26 55 0 Q52 26 20 20 Q-8 12 -32 17 Q-50 18 -50 3Z', '#fff6e0');
  for (const [w, l] of [[tinta, 18], [warna, 10]]) bentuk(c, 'M38 0 Q12 -6 -8 -25 M38 0 Q12 6 -8 25', null, w, l); bulat(c, 39, 0, 8, tinta); c.restore();
}
function pusaran(c, b, t) {
  const r = b.r; c.save(); c.scale(1, pipih(1));
  bulat(c, 0, 0, r, 'rgba(10,74,104,.3)'); bulat(c, 0, 0, r * 0.66, 'rgba(10,64,96,.42)'); c.rotate(t * 2.6 * b.arah); c.lineCap = 'round';
  for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); c.strokeStyle = 'rgba(235,255,255,.85)'; c.lineWidth = 9; c.beginPath(); for (let k = 0; k <= 16; k++) { const q = k / 16, a = q * 3.3 * b.arah, n = r * (0.96 - q * 0.74); c.lineTo(Math.cos(a) * n, Math.sin(a) * n); } c.stroke(); }
  bulat(c, 0, 0, 37, tinta); bulat(c, 0, 0, 27, '#0c3c5e'); c.restore();
}
function teratai(c) { lonjong(c, 0, 6, 56, 27, 'rgba(8,60,84,.35)'); bentuk(c, 'M0 0 L50 -14 A54 25 0 1 0 54 8Z', '#3f9d4b', tinta, 7); bentuk(c, 'M0 0 L-44 -8 M0 0 L-22 17 M0 0 L-16 -19 M0 0 L20 18', null, '#8fd362', 4); }
function kodok(c, pose, t) {
  const tunduk = pose === 'ancang', lompat = pose === 'lompat'; c.save(); c.scale(tunduk ? 1.16 : 1, tunduk ? 0.76 : lompat ? 1.16 : 1 + Math.sin(t * 4) * 0.02);
  if (lompat) for (const o of [-1, 1]) { garis(c, o * 22, -14, o * 46, 22, 21, tinta); garis(c, o * 22, -14, o * 46, 22, 12, '#4fb04a'); }
  else for (const o of [-1, 1]) { lonjong(c, o * 34, -9, 19, 13, tinta); lonjong(c, o * 34, -9, 14, 8.500, '#4fb04a'); }
  bentuk(c, 'M-36 -18 Q-38 -56 0 -58 Q38 -56 36 -18 Q24 2 0 2 Q-24 2 -36 -18Z', '#6ccb4f', tinta, 8); bentuk(c, 'M-22 -12 Q0 -34 22 -12 Q12 -3 0 -3 Q-12 -3 -22 -12Z', '#f1f7b5');
  for (const o of [-1, 1]) { bulat(c, o * 19, -58, 17, tinta); bulat(c, o * 19, -58, 12, '#fff'); bulat(c, o * 19, -57, 6, tinta); }
  bentuk(c, 'M-17 -32 Q0 -21 17 -32', null, tinta, 5); c.restore();
}

/* ---------- tepi jalan ---------- */
function semak(c, r) { lonjong(c, 0, 4, 84, 16, 'rgba(30,60,40,.3)'); for (const [x, y, n] of [[-44, -28, 36], [42, -26, 38], [0, -50, 48]]) bulat(c, x, y, n + 6, '#1d5b3c'); for (const [x, y, n] of [[-44, -28, 36], [42, -26, 38], [0, -50, 48]]) { bulat(c, x, y, n, '#3fa353'); bulat(c, x - 9, y - 11, n * 0.55, '#6cc657'); } for (let i = 0; i < 5; i++) bulat(c, -58 + i * 29, -30 - (i * 23) % 44, 8, r > 0.5 ? '#ff7fa4' : '#ffd84d'); }
function pisang(c, t) {
  lonjong(c, 0, 4, 60, 13, 'rgba(30,60,40,.3)'); bentuk(c, 'M-17 0 Q-10 -90 -12 -168 H13 Q12 -90 19 0Z', '#a9c65a', '#1d5b3c', 8); garis(c, -3, -10, 0, -150, 5, '#d5e38a');
  c.save(); c.translate(0, -164); [[-1.9, 1], [-0.95, 0.92], [0, 1.02], [0.95, 0.92], [1.9, 1]].forEach(([a, s], i) => { c.save(); c.rotate(a * 0.72 + Math.sin(t * 1.3 + i) * 0.035); c.scale(s, s); bentuk(c, 'M0 8 Q-40 -50 -6 -142 Q42 -64 0 8Z', i % 2 ? '#3fa353' : '#58bb55', '#1d5b3c', 8); bentuk(c, 'M0 0 Q-4 -64 -5 -120', null, '#b9e27a', 5); c.restore(); }); c.restore();
}
function pohon(c, r) {
  lonjong(c, 0, 4, 92, 17, 'rgba(30,60,40,.3)'); bentuk(c, 'M-17 0 Q-9 -60 -14 -112 H15 Q10 -60 19 0Z', '#a8683a', '#1d5b3c', 8);
  const daun = [[-50, -140, 46], [50, -138, 46], [0, -188, 58], [0, -132, 48]]; for (const [x, y, n] of daun) bulat(c, x, y, n + 7, '#1d5b3c'); for (const [x, y, n] of daun) bulat(c, x, y, n, '#379a56'); for (const [x, y, n] of [[-54, -152, 22], [44, -150, 20], [-14, -204, 32]]) bulat(c, x, y, n, '#62c05a');
  for (const [x, y] of [[-58, -118], [22, -122], [58, -146], [-12, -160], [34, -196]]) { bulat(c, x, y, 13, '#1d5b3c'); bulat(c, x, y, 9, r > 0.5 ? '#ffb52e' : '#ff6d5c'); }
}
function jemuran(c, t) { for (const x of [-110, 110]) { garis(c, x, 0, x, -170, 17, tinta); garis(c, x, 0, x, -170, 9, '#c98f4b'); } bentuk(c, 'M-110 -162 Q0 -140 110 -162', null, tinta, 5); ['#ff6f91', '#ffd23f', '#4fa8e8'].forEach((w, i) => { c.save(); c.translate(-62 + i * 62, -151); c.transform(1, 0, Math.sin(t * 2 + i) * 0.07, 1, 0, 0); bentuk(c, i === 1 ? 'M-24 0 H24 V72 H-24Z' : 'M-16 0 H16 L34 18 L22 32 L17 27 V74 H-17 V27 L-22 32 L-34 18Z', w, tinta, 7); c.restore(); }); }
function pot(c, r) { lonjong(c, 0, 3, 36, 9, 'rgba(30,60,40,.3)'); for (const a of [-0.6, 0, 0.6]) { c.save(); c.translate(0, -42); c.rotate(a); bentuk(c, 'M0 0 Q-20 -36 0 -72 Q20 -36 0 0Z', '#4cab52', '#1d5b3c', 6); c.restore(); } bentuk(c, 'M-32 -48 H32 L23 0 H-23Z', r > 0.5 ? '#e0703c' : '#3f8fcf', tinta, 8); kotak(c, -25, -42, 14, 9, 4, 'rgba(255,255,255,.45)'); }
function rumput(c) { bentuk(c, 'M-26 0 Q-30 -22 -38 -30 Q-18 -24 -14 0 Q-14 -32 -4 -46 Q4 -26 4 0 Q10 -22 28 -32 Q20 -14 22 0Z', '#3a8f45'); }

root.Scene = class extends Lapangan {
  constructor(cv, o) { super(cv, o); this.tepi = new Map(); }
  mulaiGame(g) {
    super.mulaiGame(); this.jejak = []; this.tenggelam = null; this.lepas = -9;
    // Daun hanyut ikut terdorong riak, sama seperti perahu.
    const r = random(77); this.daun = Array.from({ length: 15 }, (_, i) => ({ u: (r() - 0.5) * 540, d: g.cam - 250 + r() * 2200, vu: 0, vd: 0, a: r() * 6, i, kena: null }));
  }
  latar(c) {
    this.kampung(c, CAKRA - 8, '#86d2ea', '#5fb04c', false, [['gunung', 250, 0.66], ['masjid', 760, 0.5]]);
    const { L, R, B } = this, g = c.createLinearGradient(0, CAKRA - 8, 0, B); g.addColorStop(0, '#4f9f4a'); g.addColorStop(0.35, '#67b84d'); g.addColorStop(1, '#84cd57'); c.fillStyle = g; c.fillRect(L, CAKRA - 8, R - L, B - CAKRA + 8);
  }
  handle(e, g) {
    if (e.type === 'ciprat') { this.percik(e.x, e.y, Math.round(5 + 5 * Math.min(1.3, e.p)), ['#fff', '#d4fbff', '#8fe9f0'], 300 * Math.min(1.2, e.p), 'titik', 1100); return; }
    if (e.type === 'gerbang') { this.pas = { ...e, at: this.t }; this.percik(e.x, e.y - 120, 20, [kunyit, jambu, '#fff', '#35c4c9'], 430, 'kertas'); this.kata(e.x, e.y - 210, '+' + e.poin, '#ffe337', 66); if (e.n > 0 && e.n % 5 === 0) this.kata(e.x, e.y - 290, Alat.t("{0} beruntun!", e.n), '#fff', 50); return; }
    if (e.type === 'lolos') { this.kata(e.x, e.y - 120, Alat.t("Kelewatan!"), '#fff', 46); return; }
    if (e.type === 'karam') { this.luput = { ...e, at: this.t }; this.tenggelam = { u: g.me.u, d: g.me.d, rupa: g.kapal, t: 0, why: e.why }; this.getar(15); this.percik(e.x, e.y - 20, 24, ['#fff', '#aef3f7', '#fffdf3'], 460, 'titik', 1000); this.kata(e.x, e.y - 130, e.why === 'pusaran' ? Alat.t("Terhisap!") : Alat.t("Basah, deh!"), '#ffb0c4', 64); return; }
    if (e.type === 'baru') { this.lepas = this.t; this.percik(e.x, e.y, 9, ['#fff', '#aef3f7'], 260, 'titik', 1000); return; }
    if (e.type === 'tepi') { this.percik(e.x, e.y, 7, ['#fff', '#aef3f7'], 240, 'titik', 1000); return; }
    if (e.type === 'cebur') { this.percik(e.x, e.y, 20, ['#fff', '#d4fbff', '#8fe9f0'], 420 * e.p, 'titik', 1100); return; }
    if (e.type === 'win') this.percik(500, 560, 60, [kunyit, jambu, '#35c4c9', '#fff'], 760, 'kertas');
  }
  tunjuk(g) { const a = g.tujuan, q = g.layar(g.me.u - Math.sign(a.u - g.me.u) * 130, g.me.d); return [q.x, q.y - 14]; }

  /* ---------- selokan ---------- */
  /** Irisan selokan dari bawah layar sampai ujungnya, berjarak sama di layar. */
  iris(g) {
    const bawah = this.B + 10, n = 30; this.irisan = [];
    for (let i = 0; i <= n; i++) { const y = bawah + (CAKRA - bawah) * i / n, p = (y - H) / (Y - H), d = g.cam + F / p - F; this.irisan.push([X(g, d, p), y, p]); }
  }
  pita(c, a, b, warna) { c.fillStyle = warna; c.beginPath(); for (const [x, y, p] of this.irisan) c.lineTo(x + a * p, y); for (let i = this.irisan.length; i--;) { const [x, y, p] = this.irisan[i]; c.lineTo(x + b * p, y); } c.fill(); }
  /** Ulangi f(nomor, d) tiap `jarak` dari yang terjauh. */
  tiap(g, jarak, dekat, jauh, f) { for (let i = Math.floor((g.cam + jauh) / jarak); i * jarak > g.cam + dekat; i--) f(i, i * jarak); }
  selokan(c, g, t) {
    const { L, R } = this, dekat = F * ((Y - H) / (this.B + 10 - H) - 1);
    // Rumput berselang-seling supaya lajunya terasa.
    this.tiap(g, 340, dekat - 340, UJUNG, (i, d) => { if (i & 1) return; const a = this.atas(g, d), b = this.atas(g, d + 340); c.fillStyle = 'rgba(40,120,52,.2)'; c.fillRect(L, b, R - L, Math.max(1, a - b)); });
    for (const o of [-1, 1]) { this.pita(c, o * (LEBAR + 66), o * (LEBAR + 168), '#d9a566'); this.pita(c, o * (LEBAR + 150), o * (LEBAR + 168), '#c08c4f'); }
    const w = LEBAR; this.pita(c, -w - 72, w + 72, tinta); this.pita(c, -w - 66, w + 66, '#f0dcb6'); this.pita(c, -w - 24, w + 24, tinta); this.pita(c, -w - 17, w + 17, '#a8553f');
    const air = c.createLinearGradient(0, CAKRA, 0, this.B); air.addColorStop(0, '#a5ebe6'); air.addColorStop(0.25, '#4fc8cf'); air.addColorStop(0.7, '#25a5b8'); air.addColorStop(1, '#1689a6'); this.pita(c, -w, w, air);
    // Sambungan beton di bibir selokan dan bata di dindingnya.
    this.tiap(g, 150, dekat, 2600, (i, d) => { const q = g.layar(0, d); c.strokeStyle = '#b9976a'; c.lineWidth = 6 * q.p; c.beginPath(); for (const o of [-1, 1]) { c.moveTo(q.x + o * (w + 26) * q.p, q.y); c.lineTo(q.x + o * (w + 66) * q.p, q.y); } c.stroke(); });
    c.save(); c.beginPath(); for (const [x, y, p] of this.irisan) c.lineTo(x - w * p, y); for (let i = this.irisan.length; i--;) { const [x, y, p] = this.irisan[i]; c.lineTo(x + w * p, y); } c.clip();
    this.pita(c, -w, -w + 46, 'rgba(8,70,100,.3)'); this.pita(c, w - 20, w, 'rgba(8,70,100,.2)'); this.pita(c, -60, 120, 'rgba(225,255,250,.13)');
    // Kilau air bergerak bersama arus; batu dan tepi jalan yang tertinggal.
    const arus = this.hanyut || 0, mulai = Math.floor((g.cam + dekat - arus) / 110), r = this.acak ||= Array.from({ length: 97 }, (_, i) => random(i + 5)());
    c.lineCap = 'round'; for (let i = mulai + 34; i >= mulai; i--) { const k = r[(i % 97 + 97) % 97], k2 = r[((i * 7) % 97 + 97) % 97], q = g.layar((k - 0.5) * 560, i * 110 + arus); if (q.p < 0.2) continue; c.strokeStyle = k2 > 0.5 ? 'rgba(240,255,255,.6)' : 'rgba(10,104,136,.3)'; c.lineWidth = 7 * q.p; const l = (26 + 52 * k2) * q.p; c.beginPath(); c.moveTo(q.x - l, q.y); c.quadraticCurveTo(q.x, q.y - 9 * q.p + Math.sin(t * 2 + i) * 4 * q.p, q.x + l, q.y); c.stroke(); }
    for (const b of g.benda) if (b.jenis === 'pusaran') this.di(c, g, b, () => pusaran(c, b, t));
    for (const o of this.daun) this.di(c, g, o, () => { c.scale(1, 0.7); c.rotate(o.a); bentuk(c, 'M-25 0 Q-6 -19 25 0 Q-6 19 -25 0Z', ['#8ccf4d', '#f2b53a', '#5fb04c'][o.i % 3], '#2c6b3c', 5); garis(c, -22, 0, 14, 0, 3, '#2c6b3c'); });
    for (const b of g.benda) if (b.jenis === 'gerbang' && !b.hasil) { const q = g.layar(b.u, b.d); if (q.p > 0.2) { const dekatnya = b === g.tujuan; lonjong(c, q.x, q.y, b.w * q.p, 30 * q.p, dekatnya ? 'rgba(255,214,64,.62)' : 'rgba(255,240,180,.3)'); } }
    for (const n of g.riak) this.lingkaran(c, g, n);
    c.restore();
  }
  lingkaran(c, g, n) {
    const q = g.layar(n.u, n.d), f = n.t / UMUR, k = n.kuat; if (f >= 1) return;
    for (let i = 0; i < 3; i++) {
      const r = (Math.min(JANGKAU * 1.1, n.t * RAMBAT) - i * 46) * q.p; if (r < 6) continue;
      const a = (1 - f) ** 1.2 * (1 - i * 0.24); c.lineWidth = (17 - i * 4) * q.p * (1 - f * 0.5) * Math.max(0.8, k);
      c.strokeStyle = `rgba(8,92,126,${a * 0.5})`; c.beginPath(); c.ellipse(q.x, q.y + 7 * q.p, r, r * pipih(q.p), 0, 0, TAU); c.stroke();
      c.strokeStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.ellipse(q.x, q.y, r, r * pipih(q.p), 0, 0, TAU); c.stroke();
    }
  }
  atas(g, d) { return g.layar(0, d).y; }
  /** Menggambar di titik (u, d) dengan ukuran menurut jaraknya. */
  di(c, g, { u, d }, f) { const q = g.layar(u, d); if (q.p < 0.19 || q.y > this.B + 260) return; c.save(); c.translate(q.x, q.y); c.scale(q.p, q.p); f(q); c.restore(); }
  daunHanyut(g, dt) {
    const laju = g.state === 'play' ? g.arus : 40; this.hanyut = ((this.hanyut || 0) + laju * 0.82 * dt); if (!this.daun) this.mulaiGame(g);
    for (const o of this.daun) {
      for (const n of g.riak) { const j = Math.hypot(o.u - n.u, o.d - n.d); if (o.kena === n || j > JANGKAU || j > n.t * RAMBAT) continue; o.kena = n; const k = 380 * n.kuat * (1 - j / JANGKAU) / (j || 1); o.vu += (o.u - n.u) * k; o.vd += (o.d - n.d) * k; }
      const e = Math.exp(-1.6 * dt); o.vu *= e; o.vd *= e; o.u = clamp(o.u + o.vu * dt, -LEBAR + 30, LEBAR - 30); o.d += (o.vd + laju * 0.82) * dt; o.a += (0.2 + o.vu * 0.006) * dt;
      if (o.d < g.cam - 420) { o.d += 2500; o.u = (Math.random() - 0.5) * 540; } else if (o.d > g.cam + 2300) o.d -= 2500;
    }
  }

  /* ---------- tepi jalan ---------- */
  /** Hiasan ke-i di satu sisi, selalu sama. Yang dekat selokan pendek-pendek supaya airnya tetap terlihat. */
  hiasan(i, sisi) {
    const kunci = i * 2 + (sisi > 0); let h = this.tepi.get(kunci);
    if (!h) { const r = random(i * 97 + (sisi > 0 ? 13 : 41)), n = ((i * 5 + (sisi > 0 ? 2 : 0)) % 7 + 7) % 7; h = { r: r(), geser: r(), dekat: ['warga', 'rumput', 'pot', 'hewan', 'rumput', 'warga', 'pot'][n], jauh: ['semak', 'pisang', 'rumput', 'jemuran', 'pohon', 'semak', 'pohon'][(n * 3 + 1) % 7], belakang: [r(), r()].map(k => ['pohon', 'semak', 'pisang', 'rumput', 'pohon'][Math.floor(k * 5)]), siapa: Math.floor(r() * 60), binatang: ['ayam', 'bebek', 'kucing', 'kambing', 'anakayam'][Math.floor(r() * 5)] }; if (this.tepi.size > 400) this.tepi.clear(); this.tepi.set(kunci, h); }
    return h;
  }
  hias(c, g, i, d, sisi, t, rasa) {
    const h = this.hiasan(i, sisi), lihat = -sisi;
    for (let k = 3; k >= 1; k--) { const u = sisi * (LEBAR + 180 + k * 250 + h.geser * 90), q = g.layar(u, d + k * 23); if (q.x < this.L - 130 * q.p || q.x > this.R + 130 * q.p) continue; this.di(c, g, { u, d: d + k * 23 }, () => { const jenis = k > 1 ? h.belakang[k - 2] : h.jauh; if (jenis === 'pisang') pisang(c, t); else if (jenis === 'pohon') pohon(c, h.r); else if (jenis === 'jemuran') jemuran(c, t); else if (jenis === 'rumput') rumput(c); else semak(c, h.r); }); }
    if (sisi < 0 && h.dekat === 'warga') return; // jalur kiri untuk anak yang ikut berlari
    this.di(c, g, { u: sisi * (LEBAR + 122), d }, () => {
      if (h.dekat === 'warga') penonton(c, 0, 0, 0.92, h.siapa, { t: t && t + i, rasa, look: lihat }); else if (h.dekat === 'rumput') rumput(c); else if (h.dekat === 'pot') pot(c, h.r);
      else hewan(c, h.binatang, 0, 0, 1.05, { t, arah: lihat, aksi: h.binatang === 'kucing' ? 'tidur' : h.binatang === 'kambing' ? 'makan' : 'patuk' });
    });
  }
  jembatan(c, g) {
    const [x, y, p] = this.irisan.at(-1), l = (LEBAR + 100) * p; c.save(); c.translate(x, y);
    kotak(c, -l - 34, -30, l * 2 + 68, 42, 7, tinta); kotak(c, -l - 30, -26, l * 2 + 60, 34, 5, '#e7c48d'); bentuk(c, `M${Math.round(-LEBAR * p)} 14 Q${Math.round(-LEBAR * p)} -17 0 -18 Q${Math.round(LEBAR * p)} -17 ${Math.round(LEBAR * p)} 14Z`, '#184f6e', tinta, 5);
    for (let i = -4; i <= 4; i++) garis(c, i * (l + 24) / 4, -28, i * (l + 24) / 4, -50, 6, tinta); garis(c, -l - 28, -50, l + 28, -50, 11, tinta); garis(c, -l - 26, -50, l + 26, -50, 5, '#ef5a4c'); c.restore();
  }

  /* ---------- benda di air ---------- */
  gerbang(c, g, b, t, depan) {
    const { w } = b, lulus = b.hasil === 'lulus', luput = b.hasil === 'luput', x0 = -w - 12, x1 = w + 12, f = lulus && !this.calm ? Math.exp(-(g.t - b.saat) * 4) * Math.sin((g.t - b.saat) * 22) * 14 : 0; // Gerbang yang sudah di belakang memudar, supaya tidak menutupi tempat mengetuk.
    c.globalAlpha *= (luput ? 0.45 : 1) * (b.hasil ? clamp(1.15 - (g.me.d - b.d) / 130, 0.28, 1) : 1);
    for (const x of [x0, x1]) { lonjong(c, x, 2, 25, 11, 'rgba(255,255,255,.65)'); garis(c, x, 2, x, -172, 20, tinta); garis(c, x, 0, x, -172, 12, '#a7c957'); garis(c, x - 3, -4, x - 3, -168, 3, '#e3f0a0'); for (const y of [-44, -92, -138]) garis(c, x - 6, y, x + 6, y, 5, '#5d7f2b'); }
    bentukTali(c, x0, x1, -160, 26 + f, tinta, 6);
    const n = 6; for (let i = 0; i < n; i++) { const q = (i + 0.5) / n, x = x0 + (x1 - x0) * q, y = -160 + 4 * q * (1 - q) * (26 + f), ayun = Math.sin(t * 3 + i * 0.9 + b.nomor) * 0.14; c.save(); c.translate(x, y); c.rotate(ayun); bentuk(c, 'M-14 0 H14 L0 29Z', lulus ? '#58c35a' : luput ? '#b9b3c9' : depan ? [jambu, kunyit][i % 2] : ['#f08aa9', '#ffe08a'][i % 2], tinta, 6); c.restore(); }
    for (const x of [x0, x1]) bulat(c, x, -174, 11, tinta), bulat(c, x, -174, 6, lulus ? '#58c35a' : kunyit);
  }
  katak(c, g, b, t) {
    const a = { u: b.dari, d: b.d }; this.di(c, g, a, () => teratai(c)); if (b.fase === 'pergi') return;
    const naik = b.fase === 'lompat' ? Math.sin(Math.min(1, b.t / 0.5) * Math.PI) * 130 : 0;
    this.di(c, g, b, () => { if (naik) lonjong(c, 0, 0, 30, 11, 'rgba(8,60,84,.35)'); c.translate(0, -naik); kodok(c, b.fase, t); if (b.fase === 'ancang') { c.translate(0, -104 + (t ? Math.sin(t * 16) * 4 : 0)); bentuk(c, 'M-9 -40 H9 L5 -8 H-5Z', '#ff4f68', tinta, 8); bulat(c, 0, 8, 11, tinta); bulat(c, 0, 8, 6, '#ff4f68'); } });
  }
  kapal(c, g, t) {
    const { me } = g, karam = g.fase === 'karam' ? this.tenggelam : null;
    if (karam) {
      const f = clamp(1 - g.pulih / KARAM, 0, 1); if (g.state !== 'play' && g.fase === 'karam' && g.end > 0.6) return;
      this.di(c, g, karam, () => { c.globalAlpha = clamp(1.5 - f * 1.7, 0, 1); lonjong(c, 0, 20, 92 - 30 * f, 30 - 10 * f, 'rgba(255,255,255,.55)'); c.save(); c.beginPath(); c.rect(-160, -220, 320, 242); c.clip(); c.translate(0, f * 74); perahu(c, 0, 0, 1 - f * 0.2, { rupa: karam.rupa, miring: karam.why === 'pusaran' ? f * 7 : f * 0.9, basah: f }); c.restore(); for (let i = 0; i < 4; i++) bulat(c, -40 + i * 27, 14 - ((f * 2 + i * 0.3) % 1) * 34, 7 - i, 'rgba(255,255,255,.8)'); }); return;
    }
    const jatuh = this.calm ? 0 : clamp(1 - (this.t - this.lepas) / 0.28, 0, 1) ** 2, goyang = t ? Math.sin(t * 3.1) * 0.045 : 0;
    this.di(c, g, me, q => {
      // Jejak air di belakang perahu, makin lebar kalau lajunya makin kencang.
      const l = 0.6 + me.vd / 620; c.lineCap = 'round'; for (const o of [-1, 1]) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 9; c.beginPath(); c.moveTo(o * 48, 26); c.quadraticCurveTo(o * 62 - me.vu * 0.05, 56 * l, o * (84 + 22 * l) - me.vu * 0.2, 112 * l); c.stroke(); }
      lonjong(c, 4, 30, 74, 22, 'rgba(6,58,88,.38)'); c.translate(0, -jatuh * 190 + (t ? Math.sin(t * 2.6) * 3 : 0));
      perahu(c, 0, 0, 1, { rupa: g.kapal, miring: clamp(me.vu / 1500, -0.26, 0.26) + goyang, kedip: me.kebal > 0 && !jatuh && Math.sin(g.t * 26) > 0 && g.state === 'play' });
    });
  }
  /** Anak pemilik perahu ikut berlari di tepi selokan. */
  pelari(c, g, t, rasa) {
    const d = g.me.d - 46, diam = g.fase === 'karam' || g.state !== 'play';
    this.di(c, g, { u: -LEBAR - 104, d }, () => orang(c, 0, 0, 0.94, this.pemain(0), { t, rata: true, rasa, mood: 0.95, look: 0.9, ...(diam ? { pose: g.state === 'win' ? 'joget' : 'dagu' } : { pose: 'lari', langkah: Math.sin(t * 9 || 0.9) * 0.75 }) }));
  }
  main(c, g, t) {
    const dt = clamp(this.t - (this.tadi ?? this.t), 0, 0.05), rasa = this.raut(g); this.tadi = this.t;
    this.daunHanyut(g, dt); this.iris(g); this.selokan(c, g, t); this.jembatan(c, g);
    const urut = []; for (const b of g.benda) if (b.jenis !== 'pusaran') urut.push([b.d, () => b.jenis === 'kodok' ? this.katak(c, g, b, t) : this.di(c, g, b, () => b.jenis === 'gerbang' ? this.gerbang(c, g, b, t, b === g.tujuan) : b.jenis === 'batu' ? batu(c, b) : sandal(c, b))]);
    this.tiap(g, 300, -420, 3300, (i, d) => { for (const o of [-1, 1]) urut.push([d, () => this.hias(c, g, i, d, o, t, rasa)]); });
    urut.push([g.fase === 'karam' && this.tenggelam ? this.tenggelam.d : g.me.d, () => this.kapal(c, g, t)], [g.me.d - 46, () => this.pelari(c, g, t, rasa)]);
    urut.sort((a, b) => b[0] - a[0]); for (const [, f] of urut) f();
  }
};
const X = (g, d, p) => root.Sim.X + (g.kelok(d) - g.kelok(g.cam)) * p;
function bentukTali(c, a, b, y, turun, warna, tebal) { c.strokeStyle = warna; c.lineWidth = tebal; c.beginPath(); c.moveTo(a, y); c.quadraticCurveTo((a + b) / 2, y + turun * 2, b, y); c.stroke(); }
Object.assign(root.Scene, { perahu });
})(globalThis);
