// Gambar Adu Gasing: lapangan bulu tangkis semen, tampah anyaman terbalik, dan gasing kayu bercat.
(function (root) {
'use strict';
const { clamp } = root.Alat, { TAU, Lapangan, bentuk, garis, kotak, bulat, lonjong, orang, hewan, penonton } = root.Kampung, { ARENA, JEDA, TURUN, X, Y, PIPIH } = root.Sim;
const tinta = '#241442', jambu = '#ed3372', kunyit = '#ffc928', LUAR = ARENA + 14, TEBAL = 44;
const TANDA = 'M-20 -34 H2 L26 0 L2 34 H-20 L2 0Z';
const layar = (x, y) => [X + x, Y + y * PIPIH];
// Siluet tiap gasing berbeda, supaya jenisnya terbaca tanpa melihat warnanya. tinggi: gagang, perut: bentuk badan di bawah piringan.
const RUPA = {
  aku: { badan: '#c11c5a', cat: jambu, pola: kunyit, garis: '#fff4d0', perut: 'M-52 -50 Q-50 -22 -11 -9 H11 Q50 -22 52 -50Z', tinggi: 30, kelopak: 5 },
  kayu: { badan: '#0e6f78', cat: '#1aa6a6', pola: '#d8fff2', garis: '#0b5660', perut: 'M-52 -50 Q-50 -22 -11 -9 H11 Q50 -22 52 -50Z', tinggi: 26, kelopak: 3 },
  bambu: { badan: '#4f9a2c', cat: '#86cf3f', pola: '#f6ffc9', garis: '#3c7a22', perut: 'M-50 -62 L-46 -24 Q-40 -12 -9 -9 H9 Q40 -12 46 -24 L50 -62Z', tinggi: 52, kelopak: 2, celah: true },
  besi: { badan: '#454a7c', cat: '#7f88c4', pola: '#dfe4ff', garis: '#353963', perut: 'M-54 -52 L-54 -36 L-16 -9 H16 L54 -36 L54 -52Z', tinggi: 18, kelopak: 6, paku: true },
  mbah: { badan: '#2a1a4a', cat: '#3d2668', pola: '#ffc928', garis: '#ffc928', perut: 'M-53 -52 Q-56 -26 -12 -9 H12 Q56 -26 53 -52Z', tinggi: 36, kelopak: 8, emas: true },
};
/** Gasing berdiri di ujungnya, di (x, y). sudut: putaran piringan. miring: condong badan. */
function gasing(c, x, y, rupa, s, sudut, miring = 0) {
  const d = RUPA[rupa], atas = rupa === 'bambu' ? -62 : -50;
  c.save(); c.translate(x, y); c.rotate(miring); c.scale(s, s); c.lineJoin = c.lineCap = 'round';
  bentuk(c, 'M-11 -14 L0 1 L11 -14Z', '#dfe3ef', tinta, 7);
  bentuk(c, d.perut, d.badan, tinta, 9);
  c.save(); c.globalAlpha *= 0.28; bentuk(c, 'M-40 -44 Q-37 -26 -14 -15 L-7 -16 Q-25 -28 -27 -44Z', '#fff'); c.restore();
  // Celah dengung gasing bambu dan paku gasing besi ikut berputar di badannya.
  if (d.celah || d.paku) for (let i = 0; i < 4; i++) { const a = sudut + i * TAU / 4, k = Math.sin(a); if (k > 0.15) { if (d.celah) kotak(c, Math.cos(a) * 40 - 5 * k, -42, 10 * k, 20, 3, '#1f4a17'); else bulat(c, Math.cos(a) * 46, -38, 4.5 * k, '#dfe4ff'); } }
  c.save(); c.translate(0, atas); c.scale(1, 0.44);
  bulat(c, 0, 0, 57, tinta); bulat(c, 0, 0, 51, d.cat);
  c.save(); c.rotate(sudut); c.fillStyle = d.pola;
  for (let i = 0; i < d.kelopak; i++) { c.rotate(TAU / d.kelopak); c.beginPath(); c.moveTo(14, 0); c.quadraticCurveTo(30, -60 / d.kelopak - 5, 43, 0); c.quadraticCurveTo(30, 60 / d.kelopak + 5, 14, 0); c.fill(); }
  c.restore();
  c.lineWidth = 4.5; c.strokeStyle = d.garis; c.beginPath(); c.arc(0, 0, 47, 0, TAU); c.stroke();
  // Kilau diam di tempat walau piringannya berputar.
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 38, 3.5, 4.5); c.stroke();
  bulat(c, 0, 0, 17, tinta); c.restore();
  const puncak = atas - d.tinggi;
  kotak(c, -12, puncak, 24, d.tinggi + 4, 9, tinta); kotak(c, -7, puncak + 5, 14, d.tinggi - 3, 5, d.emas ? '#8a5b1c' : '#d99a52'); kotak(c, -7, puncak + 5, 5, d.tinggi - 3, 2.5, d.emas ? '#b98432' : '#f6c684');
  if (d.emas) { bulat(c, 0, puncak, 15, tinta); bulat(c, 0, puncak, 10, kunyit); bulat(c, -3, puncak - 3, 3, '#fff6cf'); }
  c.restore();
}

root.Scene = class extends Lapangan {
  mulaiGame() { super.mulaiGame(); this.sudut = {}; this.jejak = {}; this.gugur = []; this.gema = []; this.bayang = []; }
  latar(c) {
    this.kampung(c, 262, '#68c3ea', '#c65f3f', false, [['gapura', 700, 0.6], ['gunung', 250, 0.62]]);
    this.rombongan = ['bakso', 'onthel', 'kelinci', 'balon']; this.lintasan = { s: 0.5, awal: 0.7 };
    const { L, R, B } = this, r = root.Alat.random(8);
    // Lapangan bulu tangkis RT: semen hijau, garis putih, tepi merah bata. Garisnya menuju satu titik hilang.
    const hilang = 60, tepi = (u, y) => 500 + u * (y - hilang), bidang = (warna, a, b, y, z) => { c.fillStyle = warna; c.beginPath(); c.moveTo(tepi(a, y), y); c.lineTo(tepi(b, y), y); c.lineTo(tepi(b, z), z); c.lineTo(tepi(a, z), z); c.fill(); };
    bidang('#2f8f6a', -1.9, 1.9, 352, B);
    for (let i = 0; i < 26; i++) { const y = 380 + r() * (B - 380); lonjong(c, L + r() * (R - L), y, 40 + r() * 110, 6 + y * 0.012, i % 2 ? 'rgba(255,255,210,.06)' : 'rgba(10,50,60,.08)'); }
    for (const u of [-1.9, -1.55, 1.52, 1.87]) bidang('#f4f7e6', u, u + 0.03, 352, B);
    bidang('#f4f7e6', -1.9, 1.9, 352, 358); bidang('#f4f7e6', -1.9, 1.9, 408, 415); bidang('#f4f7e6', -0.014, 0.014, 408, B);
    for (const [x, y, k] of [[-180, 720, 1], [1130, 900, -1], [120, 1180, 1]]) bentuk(c, `M${x} ${y} l${34 * k} 14 l${20 * k} -6 l${44 * k} 26`, null, 'rgba(12,58,58,.35)', 5);
    // Net di belakang penonton.
    const a = tepi(-1.35, 352), b = tepi(1.35, 352);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); for (let x = a; x <= b; x += 19) { c.moveTo(x, 250); c.lineTo(x, 322); } for (let y = 250; y <= 322; y += 18) { c.moveTo(a, y); c.lineTo(b, y); } c.stroke();
    kotak(c, a, 240, b - a, 13, 3, '#fffdf0');
    for (const x of [a, b]) { lonjong(c, x, 356, 34, 9, 'rgba(16,36,52,.3)'); kotak(c, x - 9, 226, 18, 130, 5, tinta); kotak(c, x - 4, 231, 8, 120, 3, '#e8c36a'); }
    // Tampah terbalik: bayangan, dinding samping, anyaman, lalu bingkai rotan.
    lonjong(c, X + 10, Y + TEBAL + 26, LUAR + 26, LUAR * PIPIH + 16, 'rgba(10,40,48,.36)');
    lonjong(c, X, Y + TEBAL, LUAR + 7, LUAR * PIPIH + 7, tinta); lonjong(c, X, Y + TEBAL, LUAR, LUAR * PIPIH, '#8d4e1f');
    for (let i = 0; i <= 46; i++) { const q = i / 46 * Math.PI, x = X + Math.cos(q) * LUAR, y = Y + Math.sin(q) * LUAR * PIPIH; garis(c, x, y, x, y + TEBAL - 4, 5, i % 2 ? '#6f3a17' : '#b06c30'); }
    c.save(); c.translate(X, Y); c.scale(1, PIPIH); bulat(c, 0, 0, LUAR + 5, tinta); bulat(c, 0, 0, LUAR, '#8d4e1f');
    c.save(); c.beginPath(); c.arc(0, 0, ARENA - 12, 0, TAU); c.clip(); c.rotate(Math.PI / 4);
    const u = 41, n = 11; c.fillStyle = '#a9651f'; c.fillRect(-n * u, -n * u, 2 * n * u, 2 * n * u);
    for (let i = -n; i < n; i++) { kotak(c, i * u + 2, -n * u, u - 4, 2 * n * u, 0, '#dc9d3c'); kotak(c, i * u + 6, -n * u, 7, 2 * n * u, 0, '#eab656'); }
    // Bilah mendatar melompati dua bilah tegak dan bergeser satu tiap baris. Sebagian dicelup cokelat dan zaitun membentuk wajik; merah disimpan untuk tanda bahaya.
    for (let j = -n; j < n; j++) for (let i = -n; i < n; i++) {
      if (((i - j) % 4 + 4) % 4) continue;
      const wajik = Math.max(Math.abs(i + 1), Math.abs(j + 0.5)), [w, k] = wajik > 2.4 && wajik < 4.1 ? ['#c9742c', '#dd9148'] : wajik > 6.4 && wajik < 7.9 ? ['#8f9c48', '#abb765'] : ['#f4c866', '#ffe08d'];
      kotak(c, i * u - 1, j * u + 6, 2 * u + 2, u - 7, 6, 'rgba(90,42,10,.42)'); kotak(c, i * u - 1, j * u + 2, 2 * u + 2, u - 6, 6, w); kotak(c, i * u + 5, j * u + 6, 2 * u - 10, 7, 3, k);
    }
    c.restore();
    const cembung = c.createRadialGradient(-90, -130, 40, 0, 0, ARENA); cembung.addColorStop(0, 'rgba(255,250,214,.34)'); cembung.addColorStop(0.55, 'rgba(255,240,190,0)'); cembung.addColorStop(1, 'rgba(96,40,10,.4)'); bulat(c, 0, 0, ARENA, cembung);
    for (const [jari, tebal, warna] of [[ARENA - 2, 32, tinta], [ARENA - 1, 25, '#b9692a'], [ARENA + 4, 9, '#e6a452']]) { c.strokeStyle = warna; c.lineWidth = tebal; c.beginPath(); c.arc(0, 0, jari, 0, TAU); c.stroke(); }
    for (let i = 0; i < 40; i++) { const q = i / 40 * TAU, p = q + 0.035; garis(c, Math.cos(q) * (ARENA - 15), Math.sin(q) * (ARENA - 15), Math.cos(p) * (ARENA + 11), Math.sin(p) * (ARENA + 11), 7, '#6f3a17'); }
    c.restore();
    // Tali pelilit dan sandal yang dilepas pemiliknya.
    c.save(); c.translate(842, 1146); c.scale(1, 0.55); for (const [w, h] of [['#241442', 15], ['#fff2cf', 8]]) { c.strokeStyle = w; c.lineWidth = h; c.beginPath(); for (let q = 0; q < 17; q += 0.25) c.lineTo(Math.cos(q) * (18 + q * 2.1), Math.sin(q) * (18 + q * 2.1)); c.lineTo(-96, 30); c.lineTo(-128, 8); c.stroke(); } c.restore();
    for (const [x, y, q] of [[118, 1138, -0.5], [186, 1152, -0.24]]) { c.save(); c.translate(x, y); c.rotate(q); c.scale(1, 0.72); lonjong(c, 4, 9, 27, 50, 'rgba(10,40,48,.36)'); bentuk(c, 'M-20 -22 Q-24 -52 0 -52 Q24 -52 20 -20 L17 30 Q14 50 0 50 Q-14 50 -17 30Z', '#3f7fe0', tinta, 7); bentuk(c, 'M-17 4 Q-10 -18 0 -30 Q10 -18 17 4', null, '#fff4d0', 8); c.restore(); }
  }
  handle(e, g) {
    const p = e.x === undefined ? null : layar(e.x, e.y);
    if (e.type === 'datang') { this.gema.push({ x: e.x, y: e.y, t: -TURUN, r: 74 }); return; }
    if (e.type === 'sentak') { this.gema.push({ x: e.x, y: e.y, t: 0, r: 64 }); return; }
    if (e.type === 'bentur') {
      const n = Math.round(5 + e.keras * 14); this.percik(p[0], p[1] - 34, n, ['#fff8d8', kunyit, '#ff8a3c'], 220 + 330 * e.keras);
      this.gema.push({ x: e.x, y: e.y, t: 0, r: 40 + 90 * e.keras }); if (e.aku) this.getar(3 + 9 * e.keras); return;
    }
    if (e.type === 'gugur') {
      this.pas = { ...e, at: this.t }; this.gugur.push({ ...e, t: 0, rupa: e.jenis, sudut: this.sudut[e.id] || 0 }); delete this.jejak[e.id];
      this.percik(p[0], p[1] - 20, 16, ['#fff5cb', kunyit, '#ff548b'], 380);
      if (e.sendiri && e.why === 'jatuh') this.kata(p[0], p[1] - 150, Alat.t("Jatuh sendiri!"), '#fff', 46);
      this.kata(p[0], p[1] - 88, '+' + e.poin, '#ffe337', 52 + (e.poin - 100) * 0.16); return;
    }
    if (e.type === 'kalah') {
      this.luput = { ...e, at: this.t }; this.gugur.push({ ...e, t: 0, rupa: 'aku', sudut: this.sudut.aku || 0 }); this.jejak.aku = []; this.bayang = []; this.getar(15);
      this.kata(p[0], p[1] - 100, e.why === 'rebah' ? Alat.t("Kehabisan putaran!") : Alat.t("Terpental!"), '#ff9ab5', 58); return;
    }
    if (e.type === 'win') this.percik(500, 640, 70, [kunyit, jambu, '#35c4c9', '#fff'], 760, 'kertas');
  }
  tunjuk(g, i) { const f = g.lawan[i], [x, y] = layar(f.x, f.y); return [x, y - 104]; }
  /** Kunci yang sama dipakai untuk sudut putar dan jejak. */
  kunci(f) { return f.aku ? 'aku' : f.id; }
  satu(c, g, f, t, dt) {
    const k = this.kunci(f), lemah = 1 - f.putar, [x, y] = layar(f.x, f.y), s = f.r / 50, a = this.sudut[k] = (this.sudut[k] || 0) + (this.calm ? 0 : dt * (5 + 9 * f.putar));
    const tinggi = f.turun > 0 ? (f.turun / TURUN) ** 2 * 420 : 0, ancang = f.fase === 'ancang';
    // Makin lemah putarannya, makin goyang badannya.
    const goyang = t ? Math.sin(t * (7 - 3.5 * lemah) + (f.id || 0) * 2) * (0.035 + 0.3 * lemah * lemah) : 0.24 * lemah * lemah, condong = clamp(f.vx / 2600, -0.28, 0.28), getar = ancang && t ? Math.sin(t * 62) * 5 : 0;
    lonjong(c, x + 6, y + 3, (44 - 20 * clamp(tinggi / 420, 0, 1)) * s, 17 * s, 'rgba(74,26,8,.42)');
    if (f.aku && f.kebal > 0 && f.turun <= 0 && t && Math.sin(t * 24) > 0.2) c.globalAlpha = 0.45;
    gasing(c, x + getar, y - tinggi, f.aku ? 'aku' : f.jenis, s, a, goyang + condong); c.globalAlpha = 1;
  }
  /** Panah merah di tampah: ke sinilah lawan akan menyentak. */
  ancaman(c, f) {
    const maju = 1 - clamp(f.t / f.ancang, 0, 1); c.save(); c.translate(f.x, f.y); c.rotate(f.arah);
    c.translate(f.r + 36, 0);
    for (let i = 0; i < 4 && maju * 4.6 >= i; i++) { for (const [w, l] of [[tinta, 19], ['#fff', 9]]) bentuk(c, TANDA, null, w, l); bentuk(c, TANDA, '#f0213f'); c.translate(62, 0); }
    c.restore();
  }
  main(c, g, t) {
    const dt = clamp(this.t - (this.tadi ?? this.t), 0, 0.05), rasa = this.raut(g), { me } = g, main = g.fase === 'main'; this.tadi = this.t;
    const lihat = main ? me.x : 0, lirik = o => clamp((X + lihat - o) / 380, -1, 1), mbah = !g.daily && g.index === 6;
    penonton(c, 320, 452, 0.84, 20, { t, look: lirik(320) }); penonton(c, 690, 452, 0.84, 41, { t: t && t + 2, look: lirik(690) });
    orang(c, 500, 486, 1, mbah ? 29 : 24, { t: t && t + 1, pose: 'jongkok', rasa: rasa === 'kaget' ? 'tawa' : rasa === 'tawa' ? 'kaget' : rasa, look: lirik(500) });
    orang(c, 106, 606, 1.06, this.pemain(0), { t, pose: 'jongkok', rasa, look: lirik(106) });
    orang(c, 894, 606, 1.06, 33, { t: t && t + 3, pose: 'jongkok', look: lirik(894), rasa: rasa === 'sedih' ? '' : rasa });
    if (this.L < -250 && !this.menu) { penonton(c, -190, 690, 1.2, 12, { t }); hewan(c, 'kucing', -330, 850, 1.25, { t, aksi: 'tidur' }); }
    if (this.R > 1250) { penonton(c, 1190, 690, 1.2, 37, { t: t && t + 1 }); hewan(c, 'ayam', 1340, 850, 1.15, { t, arah: -1, aksi: 'patuk' }); }
    if (g.level.kesat < 1) for (const [x, y, w] of [[-170, 90, 92], [140, 190, 74], [90, -190, 104], [-210, -110, 60], [260, -10, 48]]) { const [a, b] = layar(x, y); lonjong(c, a, b, w, w * 0.34, 'rgba(226,250,255,.42)'); lonjong(c, a - w * 0.3, b - w * 0.1, w * 0.32, w * 0.07, 'rgba(255,255,255,.85)'); }
    const hadir = [...g.lawan]; if (main) hadir.push(me);
    c.save(); c.translate(X, Y); c.scale(1, PIPIH);
    // Goresan ujung gasing di anyaman: garis melingkar-lingkar yang memudar.
    for (const f of hadir) {
      if (f.turun > 0) continue; const j = this.jejak[this.kunci(f)] ||= [], q = (this.sudut[this.kunci(f)] || 0) * 0.8, l = 5 + 16 * (1 - f.putar);
      if (dt) j.push([f.x + Math.cos(q) * l, f.y + Math.sin(q) * l]); if (j.length > 44) j.shift();
      for (let i = 2; i < j.length; i += 2) garis(c, j[i - 2][0], j[i - 2][1], j[i][0], j[i][1], 6, `rgba(112,48,12,${0.5 * i / j.length})`);
    }
    for (const e of this.gema) { e.t += dt; if (e.t < 0 || this.calm) continue; const f = 1 - (1 - Math.min(1, e.t / 0.34)) ** 3; c.globalAlpha = 1 - f; c.strokeStyle = '#fffbe2'; c.lineWidth = 12 * (1 - f) + 2; c.beginPath(); c.arc(e.x, e.y, 24 + e.r * f, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    this.gema = this.gema.filter(e => e.t < 0.34);
    for (const f of g.lawan) if (f.fase === 'ancang') this.ancaman(c, f);
    if (main && me.turun <= 0) {
      const jauh = Math.hypot(me.x, me.y), q = Math.atan2(me.y, me.x);
      if (jauh > 290) { c.globalAlpha = clamp((jauh - 290) / 70, 0, 1); c.strokeStyle = '#fff'; c.lineWidth = 26; c.beginPath(); c.arc(0, 0, ARENA, q - 0.36, q + 0.36); c.stroke(); c.strokeStyle = '#f0213f'; c.lineWidth = 16; c.beginPath(); c.arc(0, 0, ARENA, q - 0.34, q + 0.34); c.stroke(); c.globalAlpha = 1; }
      // Cincin tenaga: penuh berarti siap menyentak lagi.
      const isi = clamp(1 - me.jeda / JEDA, 0, 1); c.lineCap = 'butt';
      c.strokeStyle = tinta; c.lineWidth = 19; c.beginPath(); c.arc(me.x, me.y, 74, 0, TAU); c.stroke(); c.strokeStyle = '#8a5a86'; c.lineWidth = 9; c.beginPath(); c.arc(me.x, me.y, 74, 0, TAU); c.stroke();
      c.strokeStyle = isi < 1 ? kunyit : '#fff'; c.beginPath(); c.arc(me.x, me.y, 74, -Math.PI / 2, -Math.PI / 2 + TAU * isi); c.stroke(); c.lineCap = 'round';
      const [px, py] = g.panah(); if (g.keyboard && (px || py)) { c.save(); c.translate(me.x, me.y); c.rotate(Math.atan2(py, px)); bentuk(c, 'M92 -22 L124 0 L92 22Z', '#fff', tinta, 8); c.restore(); }
    }
    c.restore();
    // Bayangan gerak saat menyentak.
    if (main && me.dorong > 0 && !this.calm && dt) this.bayang.push({ x: me.x, y: me.y, t: 0 });
    for (const b of this.bayang) { b.t += dt; const [x, y] = layar(b.x, b.y); c.globalAlpha = 0.34 * (1 - b.t / 0.2); if (b.t < 0.2) lonjong(c, x, y - 44, 50, 27, jambu); } c.globalAlpha = 1; this.bayang = this.bayang.filter(b => b.t < 0.2);
    for (const e of this.gugur) if (e.y < 0) this.roboh(c, e, dt);
    for (const f of hadir.sort((a, b) => a.y - b.y)) this.satu(c, g, f, t, dt);
    for (const e of this.gugur) if (e.y >= 0) this.roboh(c, e, dt);
    this.gugur = this.gugur.filter(e => e.t < 1.1);
  }
  /** Gasing yang kalah: terlempar ke lapangan, atau rebah di tampah. Yang jatuh di sisi jauh tertutup tampahnya. */
  roboh(c, e, dt) {
    e.t += dt; const jatuh = e.why === 'jatuh', n = Math.hypot(e.x, e.y) || 1, v = clamp(Math.hypot(e.vx, e.vy), 190, 620), u = Math.min(e.t, 0.5), luncur = jatuh ? v * (u - u * u * 0.9) : 0;
    const [x, y] = layar(e.x + e.x / n * luncur, e.y + e.y / n * luncur), turun = jatuh ? Math.min(TEBAL + 22, 900 * e.t * e.t) - 46 * Math.sin(clamp(e.t / 0.3, 0, 1) * Math.PI) : 0, arah = e.x >= 0 ? 1 : -1;
    c.save();
    if (jatuh && e.y < 0) { const { L, R, T, B } = this; c.beginPath(); c.rect(L, T, R - L, B - T); c.ellipse(X, Y, LUAR + 5, (LUAR + 5) * PIPIH, 0, 0, TAU); c.clip('evenodd'); }
    c.globalAlpha = clamp((1.1 - e.t) / 0.3, 0, 1); const rebah = 1 - (1 - clamp(e.t / 0.45, 0, 1)) ** 3;
    lonjong(c, x + 20 * arah * rebah, y + (jatuh ? TEBAL + 22 : 3), 50 * e.r / 50, 15, 'rgba(10,30,40,.3)');
    gasing(c, x, y + turun, e.rupa, e.r / 50, e.sudut + 7 * rebah, arah * 1.42 * rebah); c.restore();
  }
};
})(globalThis);
