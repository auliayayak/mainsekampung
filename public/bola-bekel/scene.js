// Gambar Bola Bekel: teras bertegel kunci di tepi halaman, bola karet, biji kuningan, dan kain penghitung.
(function (root) {
'use strict';
const { clamp } = root.Alat, { TAU, Lapangan, bentuk, garis, kotak, bulat, lonjong, orang, hewan, penonton, tulis } = root.Kampung, { LANTAI } = root.Sim;
const tinta = '#241442', emas = '#ffc928', jambu = '#ed3372', R_BOLA = 52, KAIN = 696, TERAS = 424;
// Tegel digambar dengan satu titik hilang, jadi makin dekat ke pemain makin besar.
const HILANG = 212, DALAM = 2820, LEBAR = 0.3;
const titik = (u, v) => [500 + u * LEBAR * DALAM / v, HILANG + DALAM / v];

/** Biji bekel kuningan: dua kepala bulat dengan pinggang ramping. */
function biji(c, x, y, a, s = 1, bayang = true) {
  c.save(); c.translate(x, y);
  if (bayang) lonjong(c, 5, 17 * s, 52 * s, 25 * s, 'rgba(16,36,52,.34)', a * 0.5);
  c.rotate(a); c.scale(s, s); c.lineJoin = 'round';
  bentuk(c, 'M-22 -27 C-50 -33 -58 -12 -56 0 C-58 12 -50 33 -22 27 Q-10 15 0 15 Q10 15 22 27 C50 33 58 12 56 0 C58 -12 50 -33 22 -27 Q10 -15 0 -15 Q-10 -15 -22 -27Z', emas, tinta, 9);
  bentuk(c, 'M-48 9 C-42 25 -30 23 -21 18 Q-10 7 0 7 Q10 7 21 18 C30 23 42 25 48 9 C46 30 32 27 22 22 Q10 11 0 11 Q-10 11 -22 22 C-32 27 -46 30 -48 9Z', '#d9881b');
  bulat(c, -35, 0, 8, '#a8540f'); bulat(c, 35, 0, 8, '#a8540f');
  lonjong(c, -37, -16, 11, 5, '#fff3b0', -0.3); lonjong(c, 30, -17, 9, 4, '#fff3b0', 0.2);
  c.restore();
}
/** Kerikil: sudutnya patah-patah dan warnanya dingin, supaya beda dari biji walau warnanya tidak terlihat. */
function kerikil(c, x, y, a) {
  c.save(); c.translate(x, y); lonjong(c, 5, 22, 50, 22, 'rgba(16,36,52,.34)'); c.rotate(a * 0.3); c.lineJoin = 'round';
  bentuk(c, 'M-46 12 L-36 -20 L-8 -36 L26 -30 L46 -4 L38 24 L4 33 L-30 30Z', '#8d8aa6', tinta, 9);
  bentuk(c, 'M-36 -18 L-8 -32 L24 -27 L6 -6 L-22 -2Z', '#c3c1d6'); bentuk(c, 'M6 -6 L24 -27 L42 -4 L35 21 L10 28Z', '#6c6888');
  c.restore();
}
/** Bola karet bergaris ulir. gepeng > 0 saat menyentuh lantai. */
function bola(c, x, y, putar, gepeng = 0) {
  c.save(); c.translate(x, y + gepeng * R_BOLA * 0.5); c.scale(1 + gepeng * 0.4, 1 - gepeng * 0.45);
  bulat(c, 0, 0, R_BOLA + 5, tinta); bulat(c, 0, 0, R_BOLA - 3, jambu);
  c.save(); c.beginPath(); c.arc(0, 0, R_BOLA - 3, 0, TAU); c.clip(); c.rotate(putar);
  bentuk(c, 'M-60 -6 Q-28 -40 0 -6 T60 -6 V18 Q28 -14 0 18 T-60 18Z', '#fff2cf'); bentuk(c, 'M-60 24 Q-28 -8 0 24 T60 24 V34 Q28 4 0 34 T-60 34Z', '#35c4c9');
  c.restore(); c.strokeStyle = 'rgba(96,8,60,.3)'; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, R_BOLA - 8, 0.35, 2.3); c.stroke();
  lonjong(c, -17, -24, 14, 8, '#fff', -0.5); c.restore();
}
/** Telapak yang menadah bola. */
function telapak(c, x, y, kulit) {
  c.save(); c.translate(x, y); c.lineCap = c.lineJoin = 'round';
  const jari = [[-58, 2, -70, -34], [70, 10, 66, -28]];
  for (const [a, b, u, v] of jari) garis(c, a, b, u, v, 34, tinta);
  bentuk(c, 'M-74 -4 Q-66 46 0 50 Q70 46 84 0 Q42 24 0 22 Q-40 22 -74 -4Z', kulit, tinta, 10);
  for (const [a, b, u, v] of jari) garis(c, a, b, u, v, 24, kulit);
  bentuk(c, 'M-36 33 Q2 43 44 31', null, 'rgba(70,20,40,.3)', 5);
  c.restore();
}

root.Scene = class extends Lapangan {
  mulaiGame() { super.mulaiGame(); this.terbang = []; this.jejak = []; this.pantul = -9; this.bungkuk = 0; this.sambut = -9; }
  latar(c) {
    this.kampung(c, 232, '#7fd4e8', '#8cc152', false, [['gunung', 640, 0.6], ['joglo', 250, 0.62]]);
    this.rombongan = ['onthel', 'jamu', 'balon', 'becak']; this.lintasan = { s: 0.48, awal: 0.8 };
    const { L, R, B } = this;
    // Undakan semen di tepi teras, lalu tegel sampai ke kaki pemain.
    c.fillStyle = '#6a8f3a'; c.fillRect(L, TERAS - 42, R - L, 14); c.fillStyle = '#b9a58c'; c.fillRect(L, TERAS - 32, R - L, 34); c.fillStyle = '#f3e3c3'; c.fillRect(L, TERAS - 32, R - L, 15);
    c.fillStyle = '#2b8580'; c.fillRect(L, TERAS, R - L, B - TERAS);
    const dekat = DALAM / (B - HILANG + 10), jauh = DALAM / (TERAS - HILANG), sisi = Math.ceil(Math.max(R - 500, 500 - L) / (LEBAR * (TERAS - HILANG))) + 1;
    c.save(); c.beginPath(); c.rect(L, TERAS, R - L, B - TERAS); c.clip();
    const bidang = (warna, isi) => { c.fillStyle = warna; c.beginPath(); isi.forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo'](...titik(u, Math.max(0.6, v)))); c.closePath(); c.fill(); };
    for (let v = Math.floor(dekat); v < jauh; v++) for (let u = -sisi; u < sisi; u++) {
      if (titik(u + 1, v + 1)[0] < L - 400 || titik(u, v + 1)[0] > R + 400) continue;
      if ((u + v) & 1) bidang('#318f89', [[u, v], [u + 1, v], [u + 1, v + 1], [u, v + 1]]);
      // Motif kelopak bertemu di tiap sudut, seperti tegel kunci lama.
      for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const p = a ? -1 : 1, q = b ? -1 : 1, x = u + a, y = v + b;
        bidang('#46a69d', [[x + p * 0.05, y + q * 0.05], [x + p * 0.3, y + q * 0.1], [x + p * 0.42, y + q * 0.42], [x + p * 0.1, y + q * 0.3]]);
        bidang('#226f70', [[x, y], [x + p * 0.11, y], [x, y + q * 0.11]]);
      }
      bidang('#226f70', [[u + 0.5, v + 0.43], [u + 0.57, v + 0.5], [u + 0.5, v + 0.57], [u + 0.43, v + 0.5]]);
    }
    c.strokeStyle = '#237573'; c.lineWidth = 3;
    for (let v = Math.ceil(dekat); v < jauh; v++) { const y = titik(0, v)[1]; c.beginPath(); c.moveTo(L, y); c.lineTo(R, y); c.stroke(); }
    for (let u = -sisi; u <= sisi; u++) { c.beginPath(); c.moveTo(...titik(u, jauh)); c.lineTo(...titik(u, dekat)); c.stroke(); }
    const teduh = c.createLinearGradient(0, TERAS, 0, TERAS + 130); teduh.addColorStop(0, 'rgba(18,40,66,.34)'); teduh.addColorStop(1, 'rgba(18,40,66,0)'); c.fillStyle = teduh; c.fillRect(L, TERAS, R - L, 130);
    c.restore();
    // Di layar lebar, teras punya tiang dan pot supaya sisinya tidak kosong.
    for (const d of [-1, 1]) {
      const x = 500 + d * 690; if (x < L - 40 || x > R + 40) continue;
      lonjong(c, x, 560, 74, 20, 'rgba(16,36,52,.3)'); kotak(c, x - 27, this.T - 20, 54, 560 - this.T, 0, '#7c3f2a'); kotak(c, x - 27, this.T - 20, 18, 560 - this.T, 0, '#a75a38'); kotak(c, x - 46, 508, 92, 54, 10, '#d8c9ae'); kotak(c, x - 46, 508, 92, 16, 8, '#fff2d6');
      const px = 500 + d * 1080; if (this.menu && d < 0) continue; // di menu, sisi kiri dipakai tombol
      lonjong(c, px, 676, 84, 22, 'rgba(16,36,52,.3)');
      for (let i = 0; i < 9; i++) lonjong(c, px + (i - 4) * 19, 528 - 34 * Math.sin((i + 0.5) / 9 * Math.PI), 17, 62, i % 2 ? '#2f9a52' : '#4fb95f', (i - 4) * 0.2);
      bentuk(c, `M${px - 66} 574 H${px + 66} L${px + 46} 676 H${px - 46}Z`, '#d8623a', tinta, 7); kotak(c, px - 74, 560, 148, 28, 9, tinta); kotak(c, px - 68, 565, 136, 17, 6, '#f08a55');
    }
  }
  /** Tempat biji ke-k di atas kain. */
  saku(k, n) { return [500 + (k - (n - 1) / 2) * 98, KAIN]; }
  handle(e, g) {
    if (e.type === 'lempar') { this.tangan = this.t; this.minta = g.minta; }
    if (e.type === 'ambil') { this.terbang.push({ x: e.x, y: e.y, k: e.n - 1, n: g.minta, t: 0 }); this.percik(e.x, e.y, 7, ['#fff3b0', emas], 210); }
    if (e.type === 'mantul') { this.pantul = this.t; this.percik(e.x, e.y + 44, 6, ['#d9f3e6', '#8fd0c4'], 190); }
    if (e.type === 'sabar') this.kata(g.ball.x, LANTAI - g.ball.h - 90, Alat.t("Tunggu memantul"), '#fff', 44);
    if (e.type === 'tangkap') { this.pas = { ...e, at: this.t }; this.sambut = this.t; this.terbang = []; this.percik(e.x, e.y, 12 + e.n * 4, ['#fff5cb', emas, '#ff548b'], 360); this.kata(e.x, e.y - 84, '+' + e.n * 100, '#ffe337', 50 + e.n * 5); }
    if (e.type === 'tuntas') { this.percik(500, 900, 40, [emas, jambu, '#35c4c9', '#fff'], 640, 'kertas'); this.kata(500, 860, Alat.t("Bersih! +300"), '#fff', 72); }
    if (e.type === 'gagal') { this.luput = { ...e, at: this.t }; this.terbang = []; this.getar(13); this.kata(e.x, e.y - 84, e.why === 'kerikil' ? Alat.t("Kerikil!") : Alat.t("Lolos!"), '#ff9ab5', 64); }
    if (e.type === 'win') this.percik(500, 500, 70, [emas, jambu, '#35c4c9', '#fff'], 760, 'kertas');
  }
  tunjuk(g, i) { return i === 'bola' ? [g.ball.x, LANTAI - g.ball.h - 78] : [g.biji[i].x, g.biji[i].y - 52]; }
  kain(c, g) {
    const n = g.fase === 'pegang' || g.fase === 'udara' ? g.minta : this.minta || g.minta, w = n * 98 + 54, x = 500 - w / 2, y = KAIN - 52, penuh = g.cukup && g.fase === 'udara';
    kotak(c, x - 2, y + 10, w + 10, 108, 20, 'rgba(16,36,52,.3)'); kotak(c, x - 6, y - 6, w + 12, 116, 22, tinta); kotak(c, x, y, w, 104, 17, penuh ? '#ffe07a' : '#fff2d6');
    c.strokeStyle = penuh ? '#d9881b' : jambu; c.lineWidth = 5; c.setLineDash([13, 9]); c.beginPath(); c.roundRect(x + 11, y + 11, w - 22, 82, 10); c.stroke(); c.setLineDash([]);
    for (let k = 0; k < n; k++) {
      const [a, b] = this.saku(k, n), isi = k < g.genggam && !this.terbang.some(z => z.k === k);
      if (isi) biji(c, a, b, -0.5, 0.66, false);
      else { bulat(c, a, b, 29, '#dcc7ae'); c.strokeStyle = '#8b6a62'; c.lineWidth = 5; c.beginPath(); c.arc(a, b, 29, 0, TAU); c.stroke(); }
    }
  }
  main(c, g, t) {
    const dt = clamp(this.t - (this.tadi ?? this.t), 0, 0.05), { ball } = g, y = LANTAI - ball.h, rasa = this.raut(g); this.tadi = this.t;
    const lirik = o => clamp((ball.x - o) / 380, -1, 1);
    // Hujan, kabut, dan daun berhenti di tepi teras.
    const tepi = TERAS - 32; c.drawImage(this.back, 0, (this.oy + tepi * this.k) * this.s / this.k, this.back.width, this.back.height, this.L, tepi, this.R - this.L, this.B - this.T);
    // Dua teman duduk di seberang dan mengikuti bolanya.
    orang(c, 142, 520, 1.06, this.pemain(0), { t, pose: 'jongkok', rasa, look: lirik(142) });
    orang(c, 858, 520, 1.06, 24, { t: t && t + 2, pose: 'jongkok', rasa: rasa === 'kaget' ? 'tawa' : rasa, look: lirik(858) });
    if (this.L < -250 && !this.menu) { penonton(c, -310, 620, 1.2, 9, { t }); hewan(c, 'kucing', -95, 700, 1.25, { t, aksi: 'tidur' }); }
    if (this.R > 1250) { penonton(c, 1300, 620, 1.2, 33, { t: t && t + 1 }); hewan(c, 'ayam', 1110, 700, 1.15, { t, arah: -1, aksi: 'patuk' }); }
    // Bayangan mengecil saat bola tinggi, supaya tempat jatuhnya terbaca.
    const tinggi = clamp(ball.h / 420, 0, 1); lonjong(c, ball.x, LANTAI + 50, 58 - 26 * tinggi, 17 - 8 * tinggi, `rgba(16,36,52,${0.42 - 0.2 * tinggi})`);
    this.kain(c, g);
    g.biji.forEach((b, i) => {
      if (b.ambil || b.simpan) return;
      if (b.kerikil) kerikil(c, b.x, b.y, b.a); else biji(c, b.x, b.y, b.a, 1);
      if (g.keyboard && i === g.cursor) this.cincin(c, b.x, b.y, 76);
    });
    if (g.keyboard && (g.biji[g.cursor].ambil || g.biji[g.cursor].simpan)) { const b = g.biji[g.cursor]; this.cincin(c, b.x, b.y, 34); }
    // Jejak sapuan jari, memudar dalam seperempat detik.
    if (g.jejak && g.fase === 'udara') this.jejak.push({ ...g.jejak, t: this.t }); this.jejak = this.jejak.filter(p => this.t - p.t < 0.24 && g.fase === 'udara');
    for (let i = 1; i < this.jejak.length; i++) { const a = this.jejak[i - 1], b = this.jejak[i], f = 1 - (this.t - b.t) / 0.24; if (b.t - a.t < 0.09) garis(c, a.x, a.y, b.x, b.y, 34 * f, `rgba(255,246,208,${0.55 * f})`); }
    for (const z of this.terbang) { z.t += this.calm ? 1 : dt / 0.2; const f = 1 - (1 - Math.min(1, z.t)) ** 3, [a, b] = this.saku(z.k, z.n); biji(c, z.x + (a - z.x) * f, z.y + (b - z.y) * f - 60 * Math.sin(f * Math.PI), -0.5 * f, 1.1 - 0.44 * f, false); }
    this.terbang = this.terbang.filter(z => z.t < 1);
    // Cincin menyusut sampai bolanya jatuh untuk kedua kali.
    if (g.bisaTangkap) { const sisa = clamp(1 - (g.udara - g.lama) / (g.lama * 0.75), 0, 1); this.cincin(c, ball.x, y, R_BOLA + 24 + 52 * sisa); }
    const angkat = g.fase === 'pegang' ? 0 : this.t - (this.tangan ?? -9), kulit = (typeof this.pemain(0) === 'number' ? root.Kampung.WARGA[this.pemain(0)] : this.pemain(0)).skin;
    if (g.state !== 'lose' && g.fase !== 'gagal' && angkat < 0.2) { c.globalAlpha = 1 - angkat / 0.2; telapak(c, ball.x * (g.fase === 'pegang') + 500 * (g.fase !== 'pegang'), LANTAI + 26 + angkat * 260, kulit); c.globalAlpha = 1; }
    const pantul = this.calm ? 9 : Math.min(this.t - this.pantul, this.t - this.sambut), gepeng = pantul < 0.14 ? Math.sin((1 - pantul / 0.14) * Math.PI * 0.5) : 0;
    bola(c, ball.x, g.fase === 'gagal' ? LANTAI + 8 : y, t ? (ball.x - 500) * 0.012 + (g.fase === 'udara' ? g.udara * 5 : 0) : 0, gepeng);
  }
  cincin(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.lineWidth = 18; c.strokeStyle = tinta; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#fff'; c.stroke(); }
};
})(globalThis);
