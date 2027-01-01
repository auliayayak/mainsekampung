// Gambar Angkat Jemuran: halaman belakang dengan lima tali jemuran, awan hujan yang makin dekat, dan keranjang yang makin penuh.
(function (root) {
'use strict';
const { random, clamp } = root.Alat, K = root.Kampung, { TAU, TINTA, Lapangan, bentuk, garis, kotak, bulat, lonjong, orang, penonton, hewan, mix, tulis } = K;
const { pusat, KOL, BARIS, SEL, TALI, TURUN, TENGAH, TANAH, LEPAS, ANCANG, MAKAN } = root.Sim;
const jambu = '#ed3372', kunyit = '#ffc928', krem = '#fff4d0', CAKRA = 250, KIRI = 42, KANAN = 958, KERANJANG = { x: 236, y: 1186 };
/** Lengkung tali di antara dua tiang. */
const lendut = x => 12 * Math.sin(clamp((x - KIRI) / (KANAN - KIRI), 0, 1) * Math.PI);

/* ---------- pakaian ---------- */
// Tiap macam punya siluet sendiri, jadi tetap bisa dibedakan tanpa warna. [warna, gelap, terang, jarak jepitan]
const RUPA = [['#f0407c', '#b81f58', '#fff3e0', 27], ['#12a594', '#0a6f6d', '#fff0b8', 38], ['#3f74d8', '#27479c', '#ffd23f', 34], ['#ff9526', '#cf5f0c', '#fff7dd', 29], ['#8a58cf', '#5c3499', '#ffe9ff', 33]];
const KUYUP = RUPA.map(([a, b, d, j]) => [mix(a, '#4a5580', 0.58), mix(b, '#333c66', 0.55), mix(d, '#7d8bb5', 0.6), j]);
/** Titik nol = tengah pakaian, talinya TENGAH di atasnya. */
function pakaian(c, jenis, basah = false) {
  const [warna, gelap, terang] = (basah ? KUYUP : RUPA)[jenis];
  if (jenis === 0) { // kaus bergaris
    bentuk(c, 'M-35 -58 Q0 -38 35 -58 L68 -36 L54 -4 L40 -12 L42 56 H-42 L-40 -12 L-54 -4 L-68 -36Z', warna, TINTA, 8);
    kotak(c, -37, -6, 74, 15, 0, terang); kotak(c, -38, 22, 76, 15, 0, terang); bentuk(c, 'M-32 -55 Q0 -33 32 -55', null, terang, 7); bentuk(c, 'M34 -4 L36 52 H20 Q30 26 26 -4Z', gelap); bentuk(c, 'M-61 -33 L-51 -12 M61 -33 L51 -12', null, gelap, 5);
  } else if (jenis === 1) { // sarung kotak-kotak
    bentuk(c, 'M-54 -58 H54 L52 58 Q26 50 0 58 Q-26 66 -52 58Z', warna, TINTA, 8); kotak(c, 6, -54, 27, 108, 0, gelap);
    for (const x of [-38, -14, 44]) garis(c, x, -53, x, 54, 6, terang); for (const y of [-34, -4, 26]) garis(c, -49, y, 49, y, 6, terang); for (const y of [-19, 11, 41]) garis(c, -49, y, 49, y, 3, gelap); for (const y of [-34, -4, 26]) bulat(c, 19, y, 6, '#ffcf35');
  } else if (jenis === 2) { // celana pendek
    bentuk(c, 'M-46 -58 H46 L62 46 Q38 56 11 50 L0 -4 L-11 50 Q-38 56 -62 46Z', warna, TINTA, 8); kotak(c, -43, -55, 86, 15, 3, gelap); for (const o of [-1, 1]) { garis(c, o * 46, -34, o * 55, 40, 7, terang); bentuk(c, o < 0 ? 'M-38 -34 Q-34 -14 -18 -14' : 'M38 -34 Q34 -14 18 -14', null, gelap, 5); } garis(c, 0, -38, 0, -8, 5, gelap); garis(c, -4, -48, -10, -26, 4, '#fff'); garis(c, 4, -48, 10, -30, 4, '#fff');
  } else if (jenis === 3) { // daster kembang
    bentuk(c, 'M-32 -58 L-18 -58 Q0 -28 18 -58 L32 -58 L54 -40 L43 -20 L30 -26 L27 -8 L62 50 Q32 66 0 56 Q-32 66 -62 50 L-27 -8 L-30 -26 L-43 -20 L-54 -40Z', warna, TINTA, 8);
    bentuk(c, 'M-26 -7 Q0 3 26 -7', null, gelap, 8); bentuk(c, 'M-55 44 Q-30 56 0 47 Q30 56 55 44', null, gelap, 6); for (const [x, y] of [[-26, 22], [6, 16], [32, 30], [-4, 36], [-20, -24], [20, -24]]) { for (let i = 0; i < 4; i++) bulat(c, x + Math.cos(i * TAU / 4) * 5, y + Math.sin(i * TAU / 4) * 5, 4.4, terang); bulat(c, x, y, 3, gelap); }
  } else { // sepasang kaus kaki
    for (const o of [-1, 1]) { c.save(); c.translate(o * 33, o * 2); bentuk(c, 'M-20 -58 H18 L16 8 Q24 20 30 34 Q32 56 8 56 Q-14 54 -20 28Z', warna, TINTA, 8); kotak(c, -17, -40, 32, 9, 0, terang); kotak(c, -17, -22, 32, 9, 0, terang); bentuk(c, 'M26 34 Q28 52 8 52 Q0 50 -4 44 Q12 42 14 28Z', terang); bentuk(c, 'M-18 8 Q-4 12 -15 30Z', gelap); c.restore(); }
  }
}
function jepit(c, x, y, a = 0) { c.save(); c.translate(x, y); c.rotate(a); kotak(c, -9, -17, 18, 37, 6, TINTA); kotak(c, -5, -13, 10, 29, 3, '#ffdf9a'); garis(c, -5, -1, 5, -1, 4, '#b9772b'); c.restore(); }
/** Lingkaran hitung mundur: makin penuh, makin gawat. */
function seru(c, x, y, t, isi, s = 1) {
  const q = s * (1 + (t ? 0.08 * Math.sin(t * (9 + isi * 12)) : 0)); c.save(); c.translate(x, y); c.scale(q, q); bulat(c, 0, 0, 36, TINTA); bulat(c, 0, 0, 30, '#fff'); c.fillStyle = '#ff3550'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 30, -TAU / 4, -TAU / 4 + TAU * clamp(isi, 0, 1)); c.closePath(); c.fill();
  bulat(c, 0, 0, 20, TINTA); kotak(c, -4, -14, 8, 18, 4, '#fff'); bulat(c, 0, 10, 4.6, '#fff'); c.restore();
}
/** Awan bergaris tepi: yang ini mengganggu, jadi harus terbaca sebagai benda permainan. */
function awanGelap(c, x, y, s, t, marah) {
  const G = [[-66, 6, 34], [-30, -18, 42], [18, -24, 48], [64, 2, 36]]; c.save(); c.translate(x, y); c.scale(s, s);
  for (const [u, v, r] of G) bulat(c, u, v, r + 7, TINTA); kotak(c, -96, -2, 194, 48, 24, TINTA); for (const [u, v, r] of G) bulat(c, u, v, r, '#7c87b8'); kotak(c, -89, 2, 180, 37, 18, '#7c87b8'); for (const [u, v, r] of G) bulat(c, u - 5, v - 8, r * 0.66, '#a9b3dc');
  for (const o of [-1, 1]) { lonjong(c, o * 21, 8, 6, 8, TINTA); garis(c, o * 33, marah ? -8 : -5, o * 11, marah ? 1 : -7, 6, TINTA); } if (marah) lonjong(c, 0, 26, 11, 9, TINTA); else garis(c, -9, 26, 9, 26, 5, TINTA); c.restore();
}
function hujan(c, x0, x1, y0, y1, t, n, warna = 'rgba(214,236,255,.9)') { c.strokeStyle = warna; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < n; i++) { const x = x0 + (i * 0.7549 % 1) * (x1 - x0), y = y0 + ((i * 0.5698 + t * (1.9 + i % 3 * 0.3)) % 1) * (y1 - y0); c.moveTo(x, y); c.lineTo(x - 5, Math.min(y1, y + 38)); } c.stroke(); }

/* ---------- keranjang ---------- */
function keranjang(c, x, y, isi) {
  lonjong(c, x, y, 92, 12, 'rgba(74,32,40,.28)'); const n = Math.min(9, Math.ceil(isi / 4));
  for (let i = 0; i < n; i++) { const w = 118 - Math.floor(i / 3) * 22, u = x + (i % 3 - 1) * 36 * (1 - Math.floor(i / 3) * 0.14), v = y - 74 - Math.floor(i / 3) * 21 - (i % 3 === 1 ? 7 : 0), [a, b] = RUPA[(i * 2 + 3) % 5]; c.save(); c.translate(u, v); c.rotate((i % 3 - 1) * 0.16); kotak(c, -w * 0.26 - 5, -17, w * 0.52 + 10, 36, 16, TINTA); kotak(c, -w * 0.26, -12, w * 0.52, 26, 11, a); garis(c, -w * 0.16, 3, w * 0.16, 3, 5, b); c.restore(); }
  c.save(); c.translate(x, y); bentuk(c, 'M-84 -70 H84 L66 -4 Q0 8 -66 -4Z', '#e0a24a', TINTA, 9); for (let i = 0; i < 3; i++) for (let j = -4 + (i % 2) * 0.5; j < 4.4; j++) kotak(c, j * 17 - 7 * (1 - i * 0.06), -52 + i * 17, 13, 9, 4, '#a9692a'); kotak(c, -93, -82, 186, 22, 11, TINTA); kotak(c, -87, -77, 174, 12, 6, '#ffd07a'); c.restore();
}

root.Scene = class extends Lapangan {
  mulaiGame() { super.mulaiGame(); this.terbang = []; this.jatuh = []; this.kabur = []; this.isi = 0; this.tiup = -9; this.mulut = null; this.jalur = null; }
  /** Hari gerimis diganti hari berangin: di game ini hujan baru turun di akhir. */
  ikutiHari(g) { super.ikutiHari(K.hariSuasana?.(g) === 5 ? { index: 2 } : g); }
  latar(c) {
    this.kampung(c, CAKRA, '#57bfe6', '#f0c98d', false, [['masjid', 250, 0.5], ['gunung', 800, 0.6]]); const { L, R, B } = this, r = random(88);
    // Tanah halaman: terang di bawah jemuran, makin hangat ke depan.
    const tanah = c.createLinearGradient(0, CAKRA, 0, B); tanah.addColorStop(0, '#ffe2ab'); tanah.addColorStop(0.62, '#f3c580'); tanah.addColorStop(1, '#d9985a'); c.fillStyle = tanah; c.fillRect(L - 20, CAKRA, R - L + 40, B - CAKRA + 20);
    for (let i = 0; i < 46; i++) lonjong(c, L + r() * (R - L), CAKRA + 90 + r() * (B - CAKRA - 90), 26 + r() * 50, 6 + r() * 6, i % 2 ? 'rgba(255,246,214,.5)' : 'rgba(178,104,50,.16)');
    // Pagar tanaman di ujung halaman.
    for (let x = L - 30, i = 0; x < R + 60; x += 52, i++) { const q = 30 + r() * 15; bulat(c, x, CAKRA + 4, q, i % 2 ? '#2f8a58' : '#3c9c5c'); bulat(c, x - 9, CAKRA - 8, q * 0.56, '#64bd63'); if (i % 3 === 0) for (const [u, v] of [[-12, -12], [8, -2], [-2, 12]]) bulat(c, x + u, CAKRA + v, 5.5, i % 2 ? '#ff7ca2' : '#fff3c2'); } lonjong(c, 500, CAKRA + 42, (R - L) * 0.62, 11, 'rgba(140,80,40,.22)');
    // Bayangan jemuran di tanah.
    lonjong(c, 500, 1046, 470, 26, 'rgba(140,76,40,.2)');
    for (let i = 0; i < 90; i++) { const x = L + r() * (R - L), y = 1020 + r() * Math.max(80, B - 1000), h = 12 + r() * 14; if (x > 90 && x < 980 && y < 1200) continue; c.strokeStyle = i % 3 ? '#6fb04e' : '#3f8a48'; c.lineWidth = 5; c.beginPath(); for (const q of [-0.6, 0, 0.6]) { c.moveTo(x, y); c.lineTo(x + q * h, y - h); } c.stroke(); }
    this.tetangga(c); this.ember(c, 905, 1120);
    for (let b = 0; b < BARIS; b++) { const y = TALI + b * TURUN; for (const [w, h] of [[12, TINTA], [6, '#fff6dc']]) { c.strokeStyle = h; c.lineWidth = w; c.beginPath(); c.moveTo(KIRI, y); c.quadraticCurveTo(500, y + 24, KANAN, y); c.stroke(); } }
    for (const x of [KIRI, KANAN]) this.tiang(c, x, TALI - 52, 1052);
  }
  tiang(c, x, a, b) {
    lonjong(c, x, b, 38, 9, 'rgba(100,50,30,.3)'); garis(c, x, a, x, b, 34, TINTA); garis(c, x, a, x, b, 23, '#8fbf4d'); garis(c, x - 6, a + 4, x - 6, b - 4, 5, '#cdea87'); for (let y = a + 62; y < b; y += 118) { garis(c, x - 11, y, x + 11, y, 7, '#4f8431'); garis(c, x - 11, y + 7, x + 11, y + 7, 3, '#d8f09a'); }
    for (let i = 0; i < BARIS; i++) { const y = TALI + i * TURUN; garis(c, x - 13, y - 5, x + 13, y + 1, 8, TINTA); garis(c, x - 13, y + 5, x + 13, y + 9, 8, TINTA); garis(c, x - 12, y - 5, x + 12, y + 1, 4, '#fff6dc'); garis(c, x - 12, y + 5, x + 12, y + 9, 4, '#fff6dc'); }
  }
  /** Seprai dan jarik tetangga di kiri dan kanan. Ukurannya besar supaya tidak disangka ikut permainan. */
  tetangga(c) {
    const KAIN = [['#fff2d8', '#f7a5b8'], ['#8a4f2b', '#ffd894'], ['#d8ecff', '#6fa4e6'], ['#5b2f4f', '#ffb867']];
    for (const o of [-1, 1]) for (let i = 0; i < 3; i++) {
      const x0 = o < 0 ? -470 - i * 440 : 1090 + i * 440, x1 = x0 + 380; if (x1 < this.L || x0 > this.R || (this.menu && o < 0)) continue;
      for (const x of [x0, x1]) { garis(c, x, 372, x, 800, 24, TINTA); garis(c, x, 372, x, 800, 14, '#a8c45c'); } garis(c, x0, 396, x1, 396, 11, TINTA); garis(c, x0, 396, x1, 396, 5, '#fff6dc');
      for (const k of [0, 1]) { const [a, b] = KAIN[(i * 2 + k + (o > 0 ? 1 : 0)) % 4], x = x0 + 24 + k * 172, w = 160, h = 262 - k * 34, kain = new Path2D(`M${x} 396 H${x + w} L${x + w - 4} ${396 + h} Q${x + w * 0.75} ${380 + h} ${x + w / 2} ${396 + h} Q${x + w * 0.25} ${412 + h} ${x + 4} ${396 + h}Z`); c.fillStyle = a; c.fill(kain); c.save(); c.clip(kain); for (let v = 0; v < 7; v++) for (let u = 0; u < 5; u++) { const p = x + 16 + u * 36 + (v % 2) * 18, q = 424 + v * 40; if (k) { lonjong(c, p, q, 14, 7, b, 0.8); lonjong(c, p, q, 14, 7, b, -0.8); } else { bulat(c, p, q, 9, b); bulat(c, p, q, 3.4, a); } } c.restore(); c.strokeStyle = TINTA; c.lineWidth = 8; c.stroke(kain); for (const q of [20, w - 20]) jepit(c, x + q, 396); }
    }
  }
  /** Bak cuci penuh busa. */
  ember(c, x, y) { lonjong(c, x, y + 4, 88, 12, 'rgba(100,50,30,.28)'); c.save(); c.translate(x, y); bentuk(c, 'M-80 -54 H80 L62 2 Q0 12 -62 2Z', '#3d8fe0', TINTA, 8); bentuk(c, 'M-62 -34 Q0 -22 62 -34', null, '#8cc8ff', 7); c.restore(); for (const [u, v, q] of [[-54, -56, 20], [-24, -66, 25], [10, -62, 22], [40, -68, 24], [62, -54, 16]]) { bulat(c, x + u, y + v, q + 4, TINTA); } for (const [u, v, q] of [[-54, -56, 20], [-24, -66, 25], [10, -62, 22], [40, -68, 24], [62, -54, 16]]) { bulat(c, x + u, y + v, q, '#fff'); bulat(c, x + u - q * 0.3, y + v - q * 0.3, q * 0.28, '#cfe9ff'); } }

  handle(e, g) {
    if (e.type === 'angkat') {
      this.pas = { ...e, at: this.t }; e.kena.forEach((p, i) => this.terbang.push({ ...p, t: -i * 0.035 })); this.percik(e.x, e.y, 5 + e.n * 2, ['#fff', kunyit, krem], 260 + e.n * 16);
      this.kata(e.x, e.y - 62, '+' + e.poin, '#ffe337', 50 + Math.min(8, e.n) * 5); if (e.n >= 6) { this.kata(500, 560, Alat.t("Borongan!"), '#fff', 92); this.percik(500, 560, 26, [jambu, kunyit, '#fff', '#25a99d'], 560, 'kertas'); } return;
    }
    if (e.type === 'jatuh') { this.luput = { ...e, at: this.t }; this.jatuh.push({ ...e, t: 0 }); this.getar(12); this.kata(e.x, e.y, Alat.t("Jatuh!"), '#ffb0c4', 72); return; }
    if (e.type === 'dimakan') { this.luput = { ...e, at: this.t }; this.mulut = e.jenis; this.getar(12); this.kata(e.x, e.y - 40, Alat.t("Dikunyah!"), '#ffb0c4', 68); return; }
    if (e.type === 'usir') { this.pas = { ...e, at: this.t }; this.kata(e.x, e.y - 20, Alat.t("Hus!"), '#ffe337', 70); this.percik(e.x + 40, TANAH - 10, 12, ['#d9a566', krem], 300); return; }
    if (e.type === 'turun') { this.kabur.push({ ...e, t: 0 }); this.kata(e.x, e.y - 30, Alat.t("Meong!"), '#fff', 52); return; }
    if (e.type === 'kambing') { this.mulut = null; return; }
    if (e.type === 'angin') { this.tiup = this.t; return; }
    if (e.type === 'guyur') { this.percik(e.x, 980, 12, ['#d6ecff', '#8fc4f2'], 260); return; }
    if (e.type === 'kurang' && e.n > 1) { this.kata(e.x, e.y - 50, Alat.t("Kurang {0}", root.Sim.CUKUP - e.n), '#fff', 48); return; }
    if (e.type === 'tahan') { this.kata(e.x, e.y - 40, e.why === 'kucing' ? Alat.t("Ada kucing!") : Alat.t("Masih basah!"), '#fff', 46); return; }
    if (e.type === 'win') this.percik(500, 480, 50, [jambu, kunyit, '#fff', '#25a99d'], 760, 'kertas');
  }

  /** Mendung datang dari kanan. Waktu habis berarti seluruh langit sudah gelap. */
  mendung(c, g, t) {
    const u = clamp(1 - g.time / g.level.time, 0, 1), { L, R, T } = this, tepi = R + 260 - (R - L + 420) * u; if (u < 0.02) return;
    c.fillStyle = `rgba(52,50,110,${0.3 * u})`; c.fillRect(L - 20, T - 20, R - L + 40, this.B - T + 40);
    // Barisan awan menutup langit sampai ke atas, yang paling bawah paling terang.
    const baris = Math.max(2, Math.ceil((CAKRA - 130 - T) / 150)), mulai = b => tepi + (b * 97 + 40) % 170; kotak(c, tepi + 190, T - 20, Math.max(0, R - tepi - 160), CAKRA - 130 - T, 0, '#565f98');
    for (let b = baris - 1; b >= 0; b--) for (let x = mulai(b), i = 0; x < R + 200; x += 190, i++) K.cloud(c, x + (t ? Math.sin(t * 0.7 + i + b) * 9 : 0), CAKRA - 175 - b * 150 + (i % 2) * 26, 1.7, mix('#919bcb', '#626ca6', b / baris), mix('#626ca3', '#4d568e', b / baris));
  }

  main(c, g, t) {
    const dt = clamp(this.t - (this.tadi ?? this.t), 0, 0.05), main = g.state === 'play', rasa = this.raut(g, g.semua.some(p => p.longgar > LEPAS * 0.6) ? 'kaget' : ''), deras = !main && (g.why === 'magrib' || g.why === 'cukup'); this.tadi = this.t;
    this.mendung(c, g, t); const a = g.awan, angin = this.calm ? 0 : clamp(1.4 - (this.t - this.tiup), 0, 1);

    /* awan kecil: jalurnya ditandai dulu, baru diguyur */
    if (a && main) { const x = pusat(0, a.k).x, y = TALI - 8, h = TURUN * BARIS + 20; c.save(); c.globalAlpha = a.guyur ? 0.4 : 0.2 + (t ? 0.1 * Math.sin(t * 11) : 0); kotak(c, x - SEL / 2, y, SEL, h, 26, '#4a5fc0'); c.restore(); }

    /* pakaian */
    const terpilih = new Map(g.rantai.map((p, i) => [p, i])), depan = [];
    for (const p of g.semua) { const f = () => this.sehelai(c, g, p, t, terpilih.has(p), angin); if (terpilih.has(p)) depan.push(f); else f(); }
    for (const f of depan) f();
    if (a && main && a.guyur) hujan(c, pusat(0, a.k).x - SEL * 0.42, pusat(0, a.k).x + SEL * 0.42, TALI - 30, TALI + TURUN * BARIS, t, 20);
    for (const p of g.semua) if (p.longgar && main) { const o = pusat(p.r, p.k); seru(c, p.x + 52, o.y - 44, t, p.longgar / LEPAS, 0.92); }
    if (a && main) { const u = clamp(a.t / 0.55, 0, 1), x = pusat(0, a.k).x; awanGelap(c, x + (1 - u) * (1 - u) * 560 + (t && !a.guyur ? Math.sin(t * 24) * 3 : 0), TALI - 74, 0.98, t, a.t > ANCANG * 0.6); }
    this.garisTarik(c, g, t); this.fokus2(c, g); if (g.calm && !g.hits && !this.menu) this.contoh(c, g, t);
    if (angin) { c.save(); c.globalAlpha = angin * 0.85; for (let i = 0; i < 6; i++) { const x = ((t * 900 + i * 410) % (this.R - this.L + 500)) + this.L - 250, y = 340 + i * 112; c.strokeStyle = '#fff'; c.lineWidth = 9; c.beginPath(); c.moveTo(x - 210, y); c.bezierCurveTo(x - 80, y - 34, x - 20, y + 26, x + 70, y - 4); c.arc(x + 70, y - 30, 26, TAU / 4, -TAU * 0.42, true); c.stroke(); } c.restore(); }

    /* halaman depan */
    const senang = g.state === 'win'; orang(c, 104, TANAH + 4, 0.92, this.pemain(8), { t, rata: true, pose: senang ? '' : rasa === 'kaget' ? 'lapor' : g.rantai.length ? 'tunjuk' : 'pinggang', arms: senang || this.gerak('pas', 0.5) > 0 ? 1 : 0, look: 0.6, rasa: rasa || (a ? 'iseng' : '') });
    keranjang(c, KERANJANG.x, KERANJANG.y, this.menu ? 14 + g.hits : g.hits - this.terbang.length);
    const k = g.kambing; if (k) { const lari = k.fase !== 'makan'; hewan(c, 'kambing', k.x + 116, TANAH, 1.3, { t: t || 0.1, arah: k.fase === 'kabur' ? 1 : -1, aksi: lari ? 'jalan' : '', warna: 'putih' }); if (k.fase === 'kabur' && this.mulut != null) { c.save(); c.translate(k.x + 236, TANAH - 84); c.rotate(0.5 + (t ? Math.sin(t * 14) * 0.2 : 0)); c.scale(0.66, 0.66); pakaian(c, this.mulut); c.restore(); } if (main && k.fase === 'makan') seru(c, Math.min(k.x + 132, 930), TANAH - 162, t, k.makan / MAKAN, 1.15); else if (main && k.fase === 'datang') seru(c, Math.min(k.x + 132, 930), TANAH - 162, t, 0.02, 1.05); }
    for (const q of this.kabur) { q.t += dt; const u = Math.min(1, q.t / 0.5); hewan(c, 'kucing', q.x + q.t * 430, q.y + 40 + (TANAH - q.y - 40) * u * u - Math.sin(u * Math.PI) * 90, 0.98, { t, aksi: 'jalan', bayang: u === 1 }); } this.kabur = this.kabur.filter(q => q.x + q.t * 430 < this.R + 120);
    for (const q of this.jatuh) { q.t += dt; const u = Math.min(1, q.t / 0.55), y = q.y + (TANAH - 24 - q.y) * u * u; if (u === 1 && !q.ciprat) { q.ciprat = true; this.percik(q.x, TANAH - 10, 14, ['#9a6236', '#6f4022'], 300); } c.save(); c.globalAlpha = clamp((2 - q.t) * 2.5, 0, 1); if (u === 1) lonjong(c, q.x, TANAH - 6, 78, 15, '#8a5430'); c.translate(q.x, y); c.rotate(u * 0.5); c.scale(1, 1 - u * 0.55); pakaian(c, q.jenis); if (u === 1) for (const [x, v] of [[-22, 4], [18, -16], [6, 26]]) bulat(c, x, v, 9, '#7a4a28'); c.restore(); } this.jatuh = this.jatuh.filter(q => q.t < 2);
    for (const q of this.terbang) { q.t += this.calm ? 1 : dt; if (q.t < 0) { c.save(); c.translate(q.x, q.y); c.scale(1.12, 1.12); pakaian(c, q.jenis); c.restore(); continue; } const u = clamp(q.t / 0.46, 0, 1), e = u * u * (3 - 2 * u), s = 1.12 - 0.66 * e; c.save(); c.translate(q.x + (KERANJANG.x - q.x) * e, q.y + (KERANJANG.y - 92 - q.y) * e - Math.sin(u * Math.PI) * 130); c.rotate(-u * 2.6); c.scale(s, s); pakaian(c, q.jenis); c.restore(); } this.terbang = this.terbang.filter(q => q.t < 0.46);

    /* warga di kiri, kanan, dan depan */
    for (const [x, y, who] of [[-150, 1120, 45], [-330, 1165, 12], [-500, 1120, 20], [1150, 1120, 32], [1320, 1165, 6], [1490, 1120, 29]]) if (x > this.L - 50 && x < this.R + 50 && !(this.menu && x < 0)) penonton(c, x, y, 1, who, { t: t && t + x, rasa: rasa === 'kaget' ? 'kaget' : '', look: x < 0 ? 0.8 : -0.8 });
    if (this.B > 1330) { hewan(c, 'ayam', 690, 1330, 1, { t, arah: -1, aksi: 'patuk' }); for (const i of [0, 1, 2]) hewan(c, 'anakayam', 560 - i * 62, 1342 + (i % 2) * 14, 1, { t: t && t + i }); if (this.B > 1420) for (const [x, y, who] of [[860, 1430, 13], [180, 1420, 1]]) penonton(c, x, y, 0.92, who, { t: t && t + x }); }
    if (deras) { const u = clamp((g.end - 0.25) * 2, 0, 1); c.save(); c.globalAlpha = u; hujan(c, this.L, this.R + 60, this.T, this.B, t, 130); c.restore(); }
  }
  sehelai(c, g, p, t, pilih, angin) {
    const o = pusat(p.r, p.k), muncul = clamp((1074 - p.x) / 110, 0, 1); if (!muncul) return; const y = o.y + lendut(p.x), geser = clamp((p.x - o.x) / 200, 0, 1), jar = RUPA[p.jenis][3], ditarik = g.kambing?.incar === p && g.kambing.fase === 'makan';
    const ayun = (t ? Math.sin(t * (1.5 + angin * 7) + p.id * 1.3) * (0.03 + angin * 0.16) : 0) - geser * 0.34, lepas = p.longgar ? 0.36 + (t ? Math.sin(t * 7 + p.id) * 0.12 : 0) + p.longgar / LEPAS * 0.3 : 0;
    c.save(); c.globalAlpha = muncul; c.translate(p.x, y - TENGAH);
    if (lepas) { c.translate(-jar, 0); c.rotate(lepas); c.translate(jar, 0); } else c.rotate(ayun);
    c.save(); c.translate(0, TENGAH); if (ditarik) { c.translate(0, -TENGAH); c.scale(0.96, 1.42 + (t ? Math.sin(t * 12) * 0.05 : 0)); c.translate(0, TENGAH); } if (pilih) { c.translate(0, 4); c.scale(1.13, 1.13); } pakaian(c, p.jenis, p.basah > 0); c.restore();
    jepit(c, -jar, 0); if (!lepas) jepit(c, jar, 0); c.restore();
    if (p.basah) for (const i of [-1, 0, 1]) { const u = t ? (t * 0.9 + p.id * 0.3 + i * 0.37) % 1 : 0.4; c.globalAlpha = 1 - u; c.save(); c.translate(p.x + i * 30, y + 54 + u * 34); bentuk(c, 'M0 -13 Q9 2 0 7 Q-9 2 0 -13Z', '#bfe3ff', TINTA, 4); c.restore(); c.globalAlpha = 1; }
    if (p.kucing) hewan(c, 'kucing', p.x, y + 44, 1.18, { t, aksi: 'tidur', bayang: false });
  }
  /** Garis tarikan: putih selama kurang, kuning begitu sudah boleh dilepas. */
  garisTarik(c, g, t) {
    const a = g.rantai; if (!a.length) return; const sah = g.sah(), T = a.map(p => pusat(p.r, p.k)), ujung = T.at(-1), jari = g.tahan && g.jari && !g.keyboard && Math.hypot(g.jari.x - ujung.x, g.jari.y - ujung.y) < 190 ? g.jari : null;
    for (const [w, h] of [[30, TINTA], [17, sah ? kunyit : '#fff']]) { c.strokeStyle = h; c.lineWidth = w; c.beginPath(); T.forEach((o, i) => i ? c.lineTo(o.x, o.y) : c.moveTo(o.x, o.y)); if (T.length === 1) c.lineTo(T[0].x + 0.1, T[0].y); if (jari) c.lineTo(jari.x, jari.y); c.stroke(); }
    for (const o of T) { bulat(c, o.x, o.y, 21, TINTA); bulat(c, o.x, o.y, 13, sah ? '#fff' : jambu); }
    if (this.menu || this.bare) return; const q = 1 + (t ? 0.05 * Math.sin(t * 10) : 0), x = clamp(ujung.x, 100, 900), y = ujung.y - 92; bulat(c, x, y, 41 * q, TINTA); bulat(c, x, y, 33 * q, sah ? kunyit : '#fff'); tulis(c, String(a.length), x, y + 2, 44, TINTA, '');
  }
  fokus2(c, g) { if (!g.keyboard || this.menu) return; const o = pusat(g.cursor.r, g.cursor.k); c.beginPath(); c.roundRect(o.x - SEL / 2 + 6, o.y - TURUN / 2 + 1, SEL - 12, TURUN - 2, 28); for (const [w, h] of [[18, TINTA], [9, '#fff']]) { c.lineWidth = w; c.strokeStyle = h; c.stroke(); } }
  /** Latihan: jari contoh menyusuri satu tarikan. */
  contoh(c, g, t) {
    if (g.rantai.length) return; if (this.jalur?.ubah !== g.ubah) this.jalur = { ubah: g.ubah, isi: g.saran(3) }; const T = this.jalur.isi.map(p => pusat(p.r, p.k)); if (T.length < 2) return;
    c.save(); c.setLineDash([4, 30]); c.lineDashOffset = -t * 50; for (const [w, h] of [[26, TINTA], [15, '#fff']]) { c.strokeStyle = h; c.lineWidth = w; c.beginPath(); T.forEach((o, i) => i ? c.lineTo(o.x, o.y) : c.moveTo(o.x, o.y)); c.stroke(); } c.restore();
    const u = t ? Math.min(T.length - 1, (t * 1.3) % (T.length + 0.4)) : 1, i = Math.min(T.length - 2, Math.floor(u)), x = T[i].x + (T[i + 1].x - T[i].x) * (u - i), y = T[i].y + (T[i + 1].y - T[i].y) * (u - i);
    c.save(); c.translate(x, y); c.rotate(-0.25); bentuk(c, 'M-15 4 Q-15 -14 0 -14 Q15 -14 15 4 V34 L40 42 Q56 48 53 66 L46 104 H-14 L-40 62 Q-44 48 -30 46 L-15 56Z', '#fff4d0', TINTA, 9); c.restore();
  }
};
})(globalThis);
