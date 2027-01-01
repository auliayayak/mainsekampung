(function (root) {
'use strict';
const { Lapangan, bentuk, garis, kotak, bulat, lonjong, orang, hewan } = Kampung;
const tinta = '#301c4f', kuning = '#ffcf35', jambu = '#ed3372';
/** Isi tiap bedeng. Semuanya kalem supaya ulat dan kupu-kupu tetap paling mencolok. */
function sayur(c, x, y, jenis) {
  c.save(); c.translate(x, y); c.lineCap = c.lineJoin = 'round';
  if (jenis === 0) { // kol
    bulat(c, 0, -4, 52, '#155d45'); bulat(c, 0, -6, 46, '#8fd46a'); bulat(c, -5, -11, 34, '#b7e88c');
    bentuk(c, 'M-34 4 Q-8 -14 2 -42 M0 34 Q4 -2 34 -18 M-22 24 Q-6 4 -4 -14', null, '#6cb653', 5);
  } else if (jenis === 1) { // tomat
    for (const [a, b] of [[-32, -18], [30, -24], [2, 24]]) {
      bulat(c, a, b, 25, '#155d45'); bulat(c, a, b, 20, '#f0573f'); lonjong(c, a - 7, b - 8, 6, 4, '#ffb39a', -.6);
      for (let k = 0; k < 5; k++) lonjong(c, a + 8 * Math.cos(k * 1.257), b - 14 + 5 * Math.sin(k * 1.257), 8, 3.5, '#1f7a4c', k * 1.257);
    }
  } else if (jenis === 2) { // terong
    for (const [a, b, r] of [[-28, 2, .5], [26, -14, -.4], [8, 30, .2]]) {
      c.save(); c.translate(a, b); c.rotate(r); lonjong(c, 0, 0, 20, 34, '#123f3a'); lonjong(c, 0, 0, 15, 29, '#7d52b5'); lonjong(c, -5, -4, 4, 14, '#b794e0');
      bentuk(c, 'M-16 -20 Q0 -42 16 -20 L6 -16 L0 -8 L-6 -16Z', '#2f9a52'); c.restore();
    }
  } else { // cabai
    for (const [a, b, r] of [[-38, -8, .5], [-10, -30, .1], [24, -20, -.4], [40, 12, -.7], [2, 20, .2], [-26, 30, .6]]) {
      c.save(); c.translate(a, b); c.rotate(r); bentuk(c, 'M-10 -18 Q0 -26 10 -18 Q12 10 -2 30 Q-10 8 -10 -18Z', '#f4483f', '#155d45', 6); garis(c, 0, -20, 2, -31, 6, '#1f7a4c'); garis(c, -3, -12, -3, 6, 3, '#ffb39a'); c.restore();
    }
  }
  c.restore();
}
root.Scene = class extends Lapangan {
  tunjuk(g, i) { return g.pusat(i); }
  latar(c) {
    this.kampung(c, 246, '#89deee', '#82bc36', false, [['gunung', 640, 0.6], ['kincir', 130, 0.68]]);
    this.rombongan = ['kerbau', 'jamu', 'onthel', 'pikul']; this.lintasan = { s: .5, awal: .86 };
    for (let i = 0; i < 9; i++) {
      const x = 192 + i % 3 * 308, y = 692 + (Math.floor(i / 3) - 1) * 308;
      lonjong(c, x, y + 62, 151, 79, '#6d3a2c'); lonjong(c, x, y + 56, 151, 79, '#945337');
      for (const k of [-1, 1]) for (let q = 0; q < 4; q++) lonjong(c, x + k * (132 - q * 12), y + 66 + q * 15, 9, 4, '#b9744d');
      for (let j = 0; j < 7; j++) {
        const a = Math.PI * 2 * j / 7;
        lonjong(c, x + Math.cos(a) * 74, y + Math.sin(a) * 62, 76, 54, '#155d45', a);
        lonjong(c, x + Math.cos(a) * 74, y + Math.sin(a) * 62 - 9, 68, 43, j % 2 ? '#259f5a' : '#36b856', a);
        garis(c, x, y, x + Math.cos(a) * 117, y + Math.sin(a) * 92, 8, '#a2db45');
      }
      sayur(c, x, y, i % 4);
    }
  }
  main(c, g, t) {
    // Petani mengawasi dari pematang bersama ayamnya.
    orang(c, 346, 292, .98, this.pemain(42), { t, pose: 'bawa', bawa: 'sapu', rasa: this.raut(g), look: .6 });
    hewan(c, 'ayam', 654, 286, .8, { t, arah: -1, aksi: this.raut(g) === 'tawa' ? 'kokok' : 'patuk' });
    const [x, y] = g.pusat(g.hama), [a, b] = g.pusat(g.kupu);
    if (this.L < -170) { hewan(c, 'bangau', -118, 560, 1.3, { t, aksi: 'patuk' }); hewan(c, 'kura', -130, 980, 1.1, { t, aksi: 'jalan' }); }
    if (this.R > 1170) { hewan(c, 'bangau', 1124, 820, 1.3, { t, arah: -1 }); hewan(c, 'kelinci', 1120, 470, 1.2, { t, arah: -1 }); }
    // Lubang gigitan bertambah selama ulat dibiarkan.
    if (!g.wait) for (let k = 0; k < Math.floor((1 - g.sisa / g.batas) * 7); k++) {
      const q = k * 2.4 + .7, u = x + 104 * Math.cos(q), v = y + 84 * Math.sin(q) - 6;
      bulat(c, u, v, 17, '#0f4636'); bulat(c, u + 13, v + 5, 11, '#0f4636'); bulat(c, u + 2, v + 3, 12, '#7a4430');
    }
    for (const d of [-1, 1]) {
      lonjong(c, a + d * 50, b - 28, 41, 68, tinta, d * .72);
      lonjong(c, a + d * 50, b - 28, 34, 60, '#ff913b', d * .72);
      bulat(c, a + d * 36, b + 37, 36, tinta); bulat(c, a + d * 36, b + 37, 29, jambu);
      bulat(c, a + d * 60, b - 43, 18, '#ffe688');
    }
    lonjong(c, a, b, 16, 55, tinta);
    for (const d of [-1, 1]) {
      const r = this.gerak('pas', .27);
      if (r) lonjong(c, x + d * 56, y - 44 * r, 75, 26, '#b0e03f', d * (.4 + r));
    }
    if (!g.wait) {
      c.save(); c.translate(x, y + 6 * Math.sin(t * 7)); c.rotate(.08 * Math.sin(t * 5));
      for (let j = 3; j >= 0; j--) {
        const px = j * 47 - 45, py = j ? 31 : -17, r = j ? 51 - j * 4 : 69;
        bulat(c, px, py, r, tinta); bulat(c, px, py - 2, r - 8, '#b8ee39'); bulat(c, px - 8, py - 20, 11, '#f2ff8d');
      }
      for (const d of [-1, 1]) {
        const ex = -46 + d * 24;
        garis(c, ex, -67, ex + d * 18, -104, 8, tinta); bulat(c, ex + d * 18, -104, 12, tinta);
        bulat(c, ex, -24, 21, '#fff'); bulat(c, ex - 3, -23, 13, tinta);
      }
      lonjong(c, -46, 13, 14, 10, tinta); c.restore();
      kotak(c, x - 89, y + 109, 178 * g.sisa / g.batas, 14, 7, kuning);
    }
    this.fokusPetak(c, g, g.cursor, ...g.pusat(g.cursor), 288);
  }
};
})(globalThis);
