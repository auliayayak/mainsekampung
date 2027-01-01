// Gambar Makan Kerupuk: terpal biru, palang bambu, kerupuk yang berkurang persis seukuran mulut, dan leher karet.
(function (root) {
'use strict';
const { random, clamp } = root.Alat, K = root.Kampung, { TAU, WARGA, TINTA, Lapangan, bentuk, garis, kotak, bulat, lonjong, orang, kepala, baju, hewan, penonton, tulis } = K, { PALANG, TALI, R, SEL, KECIL, ANCANG, TIUP, BUKA } = root.Sim;
const merah = '#e8283f', krem = '#fff6df', CAKRA = 318, MEJA = 1092, S = 2.5, PINGGANG = 1236, LAWAN = [[78, 2], [922, 27]];
// Penonton jauh. Yang sudah tampil di depan tidak diulang, dan di menu sisi kirinya kosong supaya judulnya terbaca.
const JAUH = [1, 3, 30, 6, 19, 7, 33, 10, 49, 11, 24, 12, 38, 13, 44, 15, 56, 16, 21, 17, 47, 18, 53, 22, 36, 23, 58, 25, 31, 26, 42, 28, 50, 32, 45, 34, 55, 37, 4, 39, 46, 40];

/* ---------- raut tanpa mulut: mulutnya digambar terpisah ---------- */
const sipit = (c, naik) => { for (const o of [-1, 1]) { c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.moveTo(o * 14 - 7, 2 + naik); c.quadraticCurveTo(o * 14, -9 + naik, o * 14 + 7, 2 + naik); c.stroke(); } };
Object.assign(K.RAUT, {
  mangap(c, d, look) { for (const o of [-1, 1]) { bulat(c, o * 14, -7, 11, TINTA); bulat(c, o * 14, -7, 9, '#fffdf4'); bulat(c, o * 14 + look * 2, -3.5, 4.6, TINTA); bulat(c, o * 14 + look * 2 - 1.6, -5.4, 1.6, '#fff'); garis(c, o * 21, -23, o * 9, -21, 3.4, TINTA); } },
  lahap(c) { sipit(c, -2); for (const o of [-1, 1]) lonjong(c, o * 25, 11, 7, 4.5, 'rgba(248,79,76,.5)'); },
  pedas(c) { lonjong(c, 0, 6, 34, 27, 'rgba(238,38,44,.34)'); for (const o of [-1, 1]) { garis(c, o * 21, -8, o * 9, -2, 4.4, TINTA); garis(c, o * 21, 4, o * 9, -2, 4.4, TINTA); bentuk(c, o < 0 ? 'M-35 -20 Q-44 -6 -36 -3 Q-28 -6 -35 -20Z' : 'M35 -20 Q44 -6 36 -3 Q28 -6 35 -20Z', '#79dcf5', TINTA, 2.6); } },
});

/* ---------- kerupuk ---------- */
// [adonan, lekuk, tepi]. Warnanya seperti kerupuk di kaleng warung.
const RAGAM = [['#fff3d2', '#d8a35c', '#f2cf8d'], ['#ffdbe2', '#d9708f', '#f7a9bb'], ['#ffe694', '#d88f2c', '#f8c552'], ['#e2f3c0', '#86b257', '#b9db86']];
const LUAS = R + 24, kanvas = s => { const cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(LUAS * 2 * s); const c = cv.getContext('2d'); c.setTransform(s, 0, 0, s, LUAS * s, LUAS * s); c.lineJoin = c.lineCap = 'round'; return [cv, c]; };
const tempel = (c, cv, x = 0, y = 0) => c.drawImage(cv, x - LUAS, y - LUAS, LUAS * 2, LUAS * 2);
/** Lingkaran bergelombang: tepi kerupuk, untaian adonan, dan bekas gigi. */
function ombak(c, x, y, r, tinggi, banyak, geser = 0) { const n = Math.max(40, banyak * 6); for (let i = 0; i <= n; i++) { const a = i / n * TAU, q = r + Math.sin(a * banyak + geser) * tinggi; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
function adonan(ragam, pedas, s) {
  const [cv, c] = kanvas(s), [isi, lekuk, tepi] = RAGAM[ragam], r = random(ragam * 31 + 7); c.beginPath(); ombak(c, 0, 0, R - 4, 5, 17); c.fillStyle = tepi; c.fill(); c.save(); c.clip();
  // Untaian adonan melingkar, seperti kerupuk uyel yang dicetak lalu digoreng.
  for (const q of [152, 125, 98, 71, 44]) { const n = Math.round(q / 8), g = r() * TAU; for (const [w, h] of [[26, lekuk], [19, isi]]) { c.beginPath(); ombak(c, 0, 0, q, 7, n, g); c.strokeStyle = h; c.lineWidth = w; c.stroke(); } c.beginPath(); ombak(c, -2, -4, q + 2, 7, n, g); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.setLineDash([26, 34]); c.stroke(); c.setLineDash([]); }
  bulat(c, 0, 0, 34, lekuk); bulat(c, 0, 0, 29, isi);
  for (let i = 0; i < 34; i++) { const a = r() * TAU, q = 30 + r() * 128; bulat(c, Math.cos(a) * q, Math.sin(a) * q, 2 + r() * 3.5, lekuk); }
  for (const [x, y, q] of pedas) { c.beginPath(); ombak(c, x, y, q - 1, 6, 7); c.fillStyle = '#a50f22'; c.fill(); c.beginPath(); ombak(c, x - 1, y - 2, q - 7, 6, 7); c.fillStyle = '#ea2a2c'; c.fill(); lonjong(c, x - 13, y - 17, 11, 5, 'rgba(255,255,255,.6)', -0.5); for (const [u, v, a] of [[10, -10, 0.6], [-15, 8, -0.5], [14, 15, 1.4], [-1, 2, 0]]) lonjong(c, x + u, y + v, 6, 3.6, '#ffd76a', a); }
  c.restore(); return cv;
}
/** Kerupuk yang tersisa: adonan, dikurangi gigitan dan bagian yang rontok, lalu diberi garis tepi. */
function potong(ragam, pedas, s, gigitan, sel) {
  const [cv, c] = kanvas(s); tempel(c, adonan(ragam, pedas, s));
  if (sel) { c.globalCompositeOperation = 'destination-in'; c.beginPath(); for (const q of sel) { const l = q.d > R - 22 ? 21 : SEL * 0.82; c.moveTo(q.x + l, q.y); c.arc(q.x, q.y, l, 0, TAU); } c.fill(); }
  c.globalCompositeOperation = 'destination-out'; for (const [x, y, r] of gigitan) { c.beginPath(); ombak(c, x, y, r, 3.5, Math.round(r / 5)); c.fill(); }
  const [bayang, b] = kanvas(s); tempel(b, cv); b.globalCompositeOperation = 'source-in'; b.fillStyle = TINTA; b.fillRect(-LUAS, -LUAS, LUAS * 2, LUAS * 2);
  const [jadi, j] = kanvas(s); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; tempel(j, bayang, Math.cos(a) * 6.5, Math.sin(a) * 6.5); } tempel(j, cv); return jadi;
}
function pita(c, x, y, s, goyang = 0) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(goyang); bentuk(c, 'M-4 4 L-22 40 L-9 36 L-3 46 L4 8Z', krem, TINTA, 5); bentuk(c, 'M4 4 L22 40 L9 36 L3 46 L-4 8Z', merah, TINTA, 5);
  bentuk(c, 'M0 0 Q-18 -26 -38 -17 Q-44 2 -34 15 Q-16 18 0 0Z', merah, TINTA, 6); bentuk(c, 'M0 0 Q18 -26 38 -17 Q44 2 34 15 Q16 18 0 0Z', merah, TINTA, 6); bentuk(c, 'M-12 -3 Q-24 -12 -32 -8 M12 -3 Q24 -12 32 -8', null, '#ff8a94', 4); bulat(c, 0, 0, 12, TINTA); bulat(c, 0, 0, 7.5, krem); c.restore();
}

root.Scene = class extends Lapangan {
  mulaiGame() { super.mulaiGame(); this.jatuhan = []; this.daun = []; this.kep = null; this.simpan = {}; this.ayam = null; this.tadi = undefined; }
  latar(c) {
    this.kampung(c, CAKRA, '#35b6d6', '#f09a4a', false, [['gunung', 260, 0.5], ['gapura', 800, 0.62]]); const { L, R: kanan, B } = this, r = random(17), lebar = kanan - L;
    // Lapangan tanah dengan kertas warna yang berserakan.
    const tanah = c.createLinearGradient(0, CAKRA, 0, B); tanah.addColorStop(0, '#f7ae58'); tanah.addColorStop(1, '#e2753a'); c.fillStyle = tanah; c.fillRect(L, CAKRA, lebar, B - CAKRA);
    for (let i = 0; i < 90; i++) { c.save(); c.translate(L + r() * lebar, CAKRA + 60 + r() * (B - CAKRA)); c.rotate(r() * 3); kotak(c, -9, -4, 18, 8, 1, [merah, krem, '#1f4fc4', '#ffc928'][i % 4]); c.restore(); }
    // Warga yang menonton dari jauh, di kiri kanan terpal. Diam, jadi cukup digambar sekali.
    c.save(); c.lineCap = c.lineJoin = 'round'; for (let i = 0; i < 26; i++) for (const o of [-1, 1]) { const u = 500 + o * (610 + i * 74 + (i % 3) * 14), v = 452 + (i * 47 % 3) * 46 + (i % 2) * 120; if (u > L - 40 && u < kanan + 40 && !(this.menu && o < 0)) penonton(c, u, v, 0.5 + v / 2400, JAUH[(i * 2 + (o > 0 ? 1 : 0)) % JAUH.length], { look: -o * 0.8 }); } c.restore();
    // Terpal biru yang diikat di antara dua tiang bambu.
    const x = -14, w = 1028, y = 300, h = 748; bentuk(c, `M${x} ${y + 14} Q500 ${y - 4} ${x + w} ${y + 14} L${x + w - 8} ${y + h} Q500 ${y + h + 20} ${x + 8} ${y + h}Z`, '#1d4fd0', TINTA, 12); c.save(); c.clip(new Path2D(`M${x} ${y + 14} Q500 ${y - 4} ${x + w} ${y + 14} L${x + w - 8} ${y + h} Q500 ${y + h + 20} ${x + 8} ${y + h}Z`));
    for (let i = 0; i < 9; i++) { const u = x + 46 + i * 118 + r() * 22; bentuk(c, `M${u} ${y} Q${u + 34} ${y + 330} ${u - 6} ${y + h + 20} H${u + 42} Q${u + 74} ${y + 360} ${u + 40} ${y}Z`, i % 2 ? 'rgba(8,24,110,.24)' : 'rgba(126,178,255,.22)'); }
    c.fillStyle = '#ff8a2b'; c.fillRect(x, y + h - 62, w, 32); c.fillStyle = 'rgba(8,24,110,.3)'; c.fillRect(x, y + h - 30, w, 60); c.restore();
    for (let i = 0; i < 9; i++) { const u = 24 + i * 119, v = y + 32 - Math.sin(i / 8 * Math.PI) * 9; bulat(c, u, v, 12, TINTA); bulat(c, u, v, 8, '#dfe7f5'); bulat(c, u, v, 4, '#1a2d78'); }
    for (const u of [-26, 1026]) { garis(c, u, PALANG - 46, u, MEJA + 30, 42, TINTA); garis(c, u, PALANG - 46, u, MEJA + 30, 29, '#e7b64a'); garis(c, u - 8, PALANG - 46, u - 8, MEJA + 30, 6, '#ffe291'); for (let v = PALANG + 60; v < MEJA; v += 140) garis(c, u - 13, v, u + 13, v, 8, '#9c6a1f'); }
    // Umbul segitiga di tepi atas terpal.
    for (let i = 0; i < 14; i++) { const u = 4 + i * 76.3, v = y - 4 + Math.sin(i / 13 * Math.PI) * 30; c.save(); c.translate(u, v); c.rotate((0.5 - i / 13) * 0.16); bentuk(c, 'M-33 0 H33 L0 58Z', i % 2 ? krem : merah, TINTA, 7); c.restore(); }
  }
  /** Meja panjang di depan peserta, menutup badan mereka dari pinggang ke bawah. */
  meja(c) {
    const { L, R: kanan, B } = this, a = Math.floor((L - 10) / 120) * 120; c.fillStyle = krem; c.fillRect(L, MEJA + 30, kanan - L, B - MEJA); c.fillStyle = '#e9d3ae'; c.fillRect(L, MEJA + 36, kanan - L, 20);
    for (let x = a; x < kanan + 120; x += 120) { c.beginPath(); c.moveTo(x, MEJA + 30); c.quadraticCurveTo(x + 60, MEJA + 176, x + 120, MEJA + 30); c.closePath(); c.fillStyle = merah; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 8; c.stroke(); bulat(c, x, MEJA + 66, 15, TINTA); bulat(c, x, MEJA + 66, 9, '#ffc928'); }
    // Kain bawah hanya terlihat di layar yang tinggi.
    if (B > MEJA + 150) { c.fillStyle = TINTA; c.fillRect(L, MEJA + 160, kanan - L, B); c.fillStyle = merah; c.fillRect(L, MEJA + 169, kanan - L, B); c.fillStyle = '#c3182f'; for (let x = a; x < kanan + 120; x += 60) c.fillRect(x, MEJA + 169, 24, B); for (let x = Math.floor(L / 240) * 240 + 20; x < kanan + 120; x += 240) { bulat(c, x, MEJA + 262, 61, TINTA); bulat(c, x, MEJA + 262, 53, krem); tulis(c, '17', x, MEJA + 264, 56, '#1d4fd0', null); } }
    kotak(c, L - 20, MEJA - 6, kanan - L + 40, 46, 0, TINTA); kotak(c, L - 20, MEJA + 2, kanan - L + 40, 30, 0, '#ffc04a'); kotak(c, L - 20, MEJA + 2, kanan - L + 40, 8, 0, '#ffe3a0');
  }
  /** Kanvas kerupuk dibuat ulang hanya setelah bentuknya berubah. */
  gambar(nama, versi, buat) { const kunci = versi + '/' + this.s, a = this.simpan[nama]; if (a?.kunci === kunci) return a.cv; const cv = buat(Math.min(2, Math.max(0.5, this.s))); this.simpan[nama] = { kunci, cv }; return cv; }

  handle(e, g) {
    const k = g.kerupuk; if (e.type === 'gigit') { this.pas = { ...e, at: this.t }; this.percik(e.x, e.y, 8 + Math.round(e.buka * 16), RAGAM[k.ragam], 420); this.kata(e.x, e.y - 110, '+' + e.poin, '#ffe337', 46 + e.poin * 0.13); if (e.combo > 2 && e.combo % 3 === 0) this.kata(500, 330, Alat.t("{0} beruntun!", e.combo), '#fff', 50); this.getar(3 + e.buka * 6); return; }
    if (e.type === 'kosong') { this.aksi = { ...e, at: this.t }; this.kata(e.x, e.y - 90, Alat.t("Kletak!"), '#fff', 46); return; }
    if (e.type === 'pedas') { this.luput = { ...e, at: this.t }; this.kata(e.x, e.y - 180, Alat.t("Pedas!"), '#ffb0a0', 76); this.getar(10); return; }
    if (e.type === 'rontok') {
      const cv = potong(k.ragam, k.pedas, Math.min(2, Math.max(0.5, this.s)), k.gigitan, e.sel); this.jatuhan.push({ cv, x: e.x, y: e.y, r: e.miring, vx: (this.t * 97 % 2 - 1) * 60, vy: -120, vr: e.semua ? 0.9 : 2.2, utuh: e.semua, t: 0, berat: Math.max(...e.sel.map(s => s.d)) }); if (this.jatuhan.length > 6) this.jatuhan.shift(); return;
    }
    if (e.type === 'jatuh') { this.luput = { ...e, at: this.t }; this.kata(500, 560, Alat.t("Jatuh!"), '#ffb0c4', 88); this.getar(14); return; }
    if (e.type === 'ludes') { this.pas = { ...e, at: this.t }; this.percik(e.x, e.y, 40, [merah, '#fff', '#ffc928', '#7fd3ff'], 640, 'kertas'); this.kata(500, 470, Alat.t("Ludes!"), '#fff', 92); this.telan = this.t; return; }
    if (e.type === 'angin') { this.kata(500, 400, Alat.t("Angin!"), '#fff', 62); for (let i = 0; i < 16; i++) this.daun.push({ x: 500 - e.arah * (620 + (i * 137) % 700), y: 380 + (i * 211) % 620, v: e.arah * (560 + (i * 83) % 260), t: i }); return; }
    if (e.type === 'iseng') { this.kata(500, 400, Alat.t("Awas, ditarik!"), '#fff', 56); return; } if (e.type === 'tarik') { this.getar(8); return; }
    if (e.type === 'win') { this.percik(500, 620, 80, [merah, '#fff', '#ffc928', '#7fd3ff'], 820, 'kertas'); return; } if (e.type === 'lose') return;
  }
  tunjuk(g) { const q = g.ikatan; return [q.x + 104, q.y - 138]; }

  /* ---------- peserta ---------- */
  /** Kepala pemain mengejar mulut aturan: dagu selalu ke arah kerupuk, jadi kepalanya ikut terbalik. */
  ikuti(g, dt) {
    const { me } = g, q = g.ikatan, sibuk = me.fase === 'mangap', dulu = this.kep || { x: 500, y: 952, a: 0 }; let x = 500 + clamp(q.x - 500, -60, 60) * 0.3, y = 954, a = 0, laju = 7;
    if (sibuk) { x = me.x; y = me.y; laju = 34; } else if ((me.fase === 'kunyah' || me.fase === 'pedas') && me.t < 0.5) { const n = Math.hypot(me.x - q.x, me.y - q.y) || 1; x = me.x + (me.x - q.x) / n * 46; y = me.y + (me.y - q.y) / n * 46; laju = 14; }
    if (sibuk || laju === 14) { a = Math.atan2(x - q.x, q.y - y); if (Math.abs(a) > 2.5) a = Math.abs(a) * (dulu.a < 0 ? -1 : 1); a = clamp(a, -2.15, 2.15); }
    const f = !this.kep || this.calm || this.bare ? 1 : 1 - Math.exp(-dt * laju); this.kep = { x: dulu.x + (x - dulu.x) * f, y: dulu.y + (y - dulu.y) * f, a: dulu.a + (a - dulu.a) * f }; if (sibuk && me.buka > 0.35) { this.kep.x = me.x; this.kep.y = me.y; }
  }
  badan(c, d, kx, ky) { // leher karet, lalu badan dengan tangan terikat di punggung
    const bx = 500 + (kx - 500) * 0.3, by = PINGGANG - 101 * S + 6, kulit = d.style === 'jilbab' ? d.hair : d.skin, m = Math.abs(ky - by) * 0.45, sisi = clamp((kx - bx) / 90, -1, 1) * 40;
    c.beginPath(); c.moveTo(bx, by + 20); c.bezierCurveTo(bx + sisi, by - m, kx + sisi, ky + m, kx, ky); c.strokeStyle = TINTA; c.lineWidth = 84; c.stroke(); c.strokeStyle = kulit; c.lineWidth = 70; c.stroke();
    c.save(); c.translate(bx, PINGGANG); c.scale(S, S); const panjang = d.style === 'jilbab' ? d.shirt : d.skin; for (const o of [-1, 1]) { for (const [w, h] of [[24, TINTA], [18, d.shirt]]) { c.strokeStyle = h; c.lineWidth = w; c.beginPath(); c.moveTo(o * 30, -106); c.quadraticCurveTo(o * 56, -88, o * 46, -62); c.stroke(); } c.strokeStyle = TINTA; c.lineWidth = 20; c.beginPath(); c.moveTo(o * 46, -62); c.lineTo(o * 26, -48); c.stroke(); c.strokeStyle = panjang; c.lineWidth = 14; c.stroke(); } baju(c, d); c.restore();
  }
  wajah(c, g, d, t) {
    const { me } = g, { x, y, a } = this.kep, buka = me.fase === 'mangap' ? g.mulut : 0, kunyah = me.fase === 'kunyah' && !this.kosong, pedas = me.fase === 'pedas', f = buka ? me.buka : 0, M = 24 + 24 * f, telan = this.t - (this.telan ?? -9) < 1, goyang = (kunyah || telan) && t ? Math.sin(t * 34) : 0;
    c.save(); c.translate(x, y); c.rotate(a); if (buka) bulat(c, 0, 0, buka + 21, TINTA); c.scale(S * (1 + goyang * 0.025), S * (1 - goyang * 0.03)); c.translate(0, -M);
    if (d.style === 'panjang' || d.style === 'bob') kotak(c, -43, -26, 86, d.style === 'bob' ? 62 : 96, 21, d.hair);
    const rasa = g.state === 'win' ? 'tawa' : g.state === 'lose' ? 'sedih' : buka ? 'mangap' : pedas ? 'pedas' : kunyah || telan ? 'lahap' : this.raut(g) === 'kaget' ? 'kaget' : ''; kepala(c, d, 0.82, buka ? 0 : clamp((g.ikatan.x - x) / 200, -1, 1), t > 0 && Math.sin(t * 1.7) > 0.992, rasa);
    if (rasa === 'lahap') { for (const o of [-1, 1]) if (o * (goyang || 1) > -0.3) { bulat(c, o * 25, 19, 13, TINTA); bulat(c, o * 24.500, 18.500, 11, d.skin); lonjong(c, o * 25, 16, 6, 4, 'rgba(248,79,76,.5)'); } lonjong(c, 0, 23, 10 + goyang * 2, 5.5 - goyang * 2, TINTA); lonjong(c, 0, 24, 6, 2.500, '#d54c62'); for (const [u, v] of [[-11, 31], [6, 34], [13, 28]]) bulat(c, u, v, 2.2, '#fff0c4'); }
    if (pedas) { lonjong(c, 0, 24, 13, 10, TINTA); bentuk(c, 'M-8 23 Q0 18 8 23 V34 Q0 44 -8 34Z', '#ff6d7c', TINTA, 2.6); garis(c, 0, 25, 0, 34, 2, '#c93a50'); }
    c.restore(); if (!buka) return;
    c.save(); c.translate(x, y); c.rotate(a); bulat(c, 0, 0, buka + 14, d.skin); bulat(c, 0, 0, buka + 5, TINTA); bulat(c, 0, 0, buka, '#57142f'); c.beginPath(); c.arc(0, 0, buka, 0, TAU); c.clip(); lonjong(c, 0, buka * 0.78, buka * 0.68, buka * 0.5, '#ff6d7c'); garis(c, 0, buka * 0.5, 0, buka, 5, '#c93a50'); c.restore();
  }
  /** Gigi digambar di depan kerupuk, supaya kerupuknya tampak masuk ke mulut. */
  gigi(c, g, d, t) {
    const { me } = g; if (me.fase !== 'mangap') return; const { x, y, a } = this.kep, r = g.mulut, rawan = g.rawan; c.save(); c.translate(x, y); c.rotate(a); c.lineCap = 'butt';
    // Bibir melingkar penuh, dan berubah merah kalau pitanya ikut masuk.
    c.beginPath(); c.arc(0, 0, r + 9, 0, TAU); c.strokeStyle = TINTA; c.lineWidth = 25; c.stroke(); c.strokeStyle = rawan ? '#ff3550' : d.skin; c.lineWidth = 14; c.stroke();
    for (const [dari, ke] of [[1.17, 1.83], [0.22, 0.78]]) {
      c.beginPath(); c.arc(0, 0, r - 7, dari * Math.PI, ke * Math.PI); c.strokeStyle = TINTA; c.lineWidth = 27; c.stroke(); c.beginPath(); c.arc(0, 0, r - 6, (dari + 0.02) * Math.PI, (ke - 0.02) * Math.PI); c.strokeStyle = '#fffdf0'; c.lineWidth = 17; c.stroke();
      const n = 6; for (let i = 1; i < n; i++) { const q = (dari + (ke - dari) * i / n) * Math.PI; garis(c, Math.cos(q) * (r - 15), Math.sin(q) * (r - 15), Math.cos(q) * (r + 2), Math.sin(q) * (r + 2), 4, TINTA); } if (d.ciri === 'ompong') { const q = (dari + (ke - dari) * 0.42) * Math.PI; c.beginPath(); c.arc(0, 0, r - 7, q, q + 0.34); c.strokeStyle = '#57142f'; c.lineWidth = 19; c.stroke(); }
    }
    c.restore();
    if (rawan) { const q = 1 + (t ? 0.1 * Math.sin(t * 22) : 0), u = clamp(x + (x < 500 ? -1 : 1) * (r + 40), 50, 950), v = y - r * 0.7; c.save(); c.translate(u, v); c.scale(q, q); bulat(c, 0, 0, 37, TINTA); bulat(c, 0, 0, 30, '#ff3550'); kotak(c, -5, -19, 10, 24, 5, '#fff'); bulat(c, 0, 14, 6, '#fff'); c.restore(); }
  }
  /** Lawan di kiri dan kanan. Kerupuk mereka habis tepat saat waktunya habis. */
  lawan(c, g, t, naik) {
    const habis = g.daily ? (g.t / 15) % 1 : 1 - g.time / g.level.time; LAWAN.forEach(([x, who], i) => {
      const o = i ? -1 : 1, n = Math.min(9, Math.floor(habis * 10)), goyang = t ? Math.sin(t * 2.1 + i * 2) * 7 : 0, gigit = t ? Math.max(0, Math.sin(t * 3.1 + i * 1.7)) : 0.4, y = 898 - naik * 0.5, kx = x + o * 50;
      const gigitan = Array.from({ length: n }, (_, j) => { const a = 1.57 + o * (j % 2 ? -1 : 1) * Math.ceil(j / 2) * 0.72; return [Math.cos(a) * 140, Math.sin(a) * 140, 82]; }), cv = this.gambar('lawan' + i, n, s => potong((i * 2 + 1) % 4, [], s * 0.5, gigitan));
      const iseng = g.gangguan?.jenis === 'iseng', rasa = g.state === 'win' ? 'kaget' : g.state === 'lose' && g.why === 'magrib' ? 'tawa' : iseng ? 'iseng' : gigit > 0.3 ? 'lahap' : ''; orang(c, x, 1150 - gigit * 16, 1.28, who, { t, rata: true, shadow: false, look: o * 0.5, rasa, arms: iseng ? 1 : 0 });
      garis(c, kx, PALANG, kx + goyang, y, 9, TINTA); garis(c, kx, PALANG, kx + goyang, y, 4, krem); c.save(); c.translate(kx + goyang, y); c.rotate(goyang * 0.01); c.scale(0.43, 0.43); tempel(c, cv); pita(c, 0, 0, 1.1); c.restore();
    });
  }
  main(c, g, t) {
    const dt = clamp(this.t - (this.tadi ?? this.t), 0, 0.05), k = g.kerupuk, q = g.ikatan, siapa = this.pemain(5), d = typeof siapa === 'number' ? WARGA[siapa] : siapa, rasa = this.raut(g); this.tadi = this.t; this.kosong = this.aksi?.type === 'kosong' && this.t - this.aksi.at < 0.3; this.ikuti(g, dt);
    const gg = g.gangguan, getar = gg?.jenis === 'iseng' && t ? Math.sin(t * 46) * (gg.t < ANCANG ? 5 : 0) : 0, naik = clamp(k.naik * 0.35, -24, 60);
    // Penonton di kiri kanan terpal pada layar lebar.
    for (const [x, y, who] of [[-130, 900, 8], [-250, 980, 29], [-370, 920, 14], [-500, 990, 35], [1130, 900, 20], [1250, 985, 41], [1370, 915, 9], [1500, 990, 52]]) if (x > this.L - 40 && x < this.R + 40) penonton(c, x, y + 60, 0.98, who, { t: t && t + y, rasa: rasa === 'kaget' ? 'kaget' : '', look: x < 0 ? 0.8 : -0.8 });
    const palang = PALANG - naik + getar; garis(c, -60, palang, 1060, palang, 40, TINTA); garis(c, -60, palang, 1060, palang, 27, '#f0c256'); garis(c, -56, palang - 8, 1056, palang - 8, 6, '#ffea9f'); for (const x of [150, 350, 650, 850]) garis(c, x, palang - 13, x, palang + 13, 8, '#a87423'); for (const x of [-26, 1026]) { kotak(c, x - 27, palang - 28, 54, 56, 10, TINTA); for (const v of [-18, -3, 12]) kotak(c, x - 20, palang + v, 40, 9, 4, krem); }
    this.lawan(c, g, t, naik); this.badan(c, d, this.kep.x, this.kep.y - (g.me.fase === 'mangap' ? 0 : 50)); this.wajah(c, g, d, t);
    // Tali dan kerupuk.
    const ada = !g.jeda && g.state !== 'lose' || k.sel.some(s => s.ada), pop = this.calm || this.bare ? 1 : 1 - 0.35 * Math.exp(-k.t * 13) * Math.cos(k.t * 20);
    const cv = ada && this.gambar('utama', k.id + '.' + k.v, s => potong(k.ragam, k.pedas, s, k.gigitan, k.v ? k.sel.filter(s => s.ada) : null));
    if (ada) { c.save(); c.translate(q.x, q.y); c.rotate(q.miring); c.scale(pop, pop); tempel(c, cv); c.restore(); }
    const ujung = ada ? 0 : 60; garis(c, 500, palang, q.x, q.y - ujung, 13, TINTA); garis(c, 500, palang, q.x, q.y - ujung, 6, krem); kotak(c, 482, palang - 22, 36, 44, 8, TINTA); kotak(c, 488, palang - 16, 24, 32, 5, merah); if (ada) pita(c, q.x, q.y, 0.86, -k.a * 0.6 + (t ? Math.sin(t * 5) * 0.05 : 0));
    this.gigi(c, g, d, t);
    // Bidikan tetikus dan papan tombol, selama mulut belum terbuka.
    if (g.tuju && g.state === 'play' && g.me.fase !== 'mangap' && !this.menu && !this.bare && (g.keyboard || matchMedia('(hover:hover)').matches)) { const r = KECIL; c.save(); c.translate(g.tuju.x, g.tuju.y); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.setLineDash([22, 14]); c.lineDashOffset = t * 26; for (const [h, w] of [[TINTA, 15], ['#fff', 7]]) { c.strokeStyle = h; c.lineWidth = w; c.stroke(); } c.restore(); }
    // Potongan yang rontok. Kerupuk yang jatuh utuh mendarat di meja dan dibawa ayam.
    for (const b of this.jatuhan) { b.t += dt; const lantai = MEJA - 34; if (!b.utuh || b.y < lantai) { b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; if (b.utuh && b.y >= lantai) { b.y = lantai; b.diam = 0; this.percik(b.x, b.y, 12, ['#fff3d2', '#e9b668'], 260); } } else b.diam += dt; }
    this.jatuhan = this.jatuhan.filter(b => b.utuh ? b.t < 4 : b.y < this.B + 260); for (const b of this.jatuhan) if (!b.utuh) { c.save(); c.translate(b.x, b.y); c.rotate(b.r); tempel(c, b.cv); c.restore(); }
    this.meja(c);
    for (const b of this.jatuhan) if (b.utuh) { // ayam lari masuk, mematuk, lalu membawanya pergi
      const f = b.diam ?? 0, sampai = clamp(f / 0.7, 0, 1), pergi = Math.max(0, f - 0.95), ax = b.x - 120 - (1 - sampai) * 620 + pergi * 760, lari = sampai < 1 || pergi > 0, kx = b.x + pergi * 760, loncat = lari && t ? Math.abs(Math.sin(t * 17)) * 12 : 0;
      c.save(); c.translate(kx, b.y + (b.diam === undefined ? 0 : 10) - loncat); if (b.diam !== undefined) c.scale(0.62, 0.3); c.rotate(b.r); tempel(c, b.cv); c.restore(); if (b.diam !== undefined) hewan(c, 'ayam', ax, MEJA + 4 - loncat, 1.5, { t, aksi: '' });
    }
    for (const b of this.daun) { b.x += b.v * dt; c.save(); c.translate(b.x, b.y + Math.sin(this.t * 5 + b.t) * 22); c.rotate(this.t * 4 + b.t); bentuk(c, 'M-22 0 Q0 -18 22 0 Q0 18 -22 0Z', b.t % 3 ? '#8ccf4d' : '#ffc928', TINTA, 5); garis(c, -14, 0, 14, 0, 3, TINTA); c.restore(); } this.daun = this.daun.filter(b => Math.abs(b.x - 500) < 1500);
    if (gg?.jenis === 'angin' && g.state === 'play') { const f = clamp(gg.t / 0.2, 0, 1) * clamp((ANCANG + TIUP - gg.t) / 0.3, 0, 1), geser = t ? (t * 120) % 60 : 20; c.save(); c.globalAlpha = f; c.translate(500, 470); c.scale(gg.arah, 1); for (const i of [0, 1, 2]) { c.save(); c.translate(-86 + i * 60 + geser * 0.5, 0); bentuk(c, 'M-14 -30 L16 0 L-14 30', null, TINTA, 24); bentuk(c, 'M-14 -30 L16 0 L-14 30', null, '#fff', 12); c.restore(); } c.restore(); }
  }
};
})(globalThis);
