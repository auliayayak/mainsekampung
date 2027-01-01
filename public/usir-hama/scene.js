(function (root) {
'use strict';
const { Lapangan, garis, kotak, bulat, lonjong, orang, hewan } = Kampung;
const tinta = '#301c4f', kuning = '#ffcf35', jambu = '#ed3372';
root.Scene = class extends Lapangan {
  tunjuk(g, i) { return g.pusat(i); }
  latar(c) {
    this.kampung(c, 246, '#89deee', '#82bc36');
    for (let i = 0; i < 9; i++) {
      const x = 192 + i % 3 * 308, y = 692 + (Math.floor(i / 3) - 1) * 308;
      lonjong(c, x, y + 56, 151, 79, '#945337');
      for (let j = 0; j < 7; j++) {
        const a = Math.PI * 2 * j / 7;
        lonjong(c, x + Math.cos(a) * 74, y + Math.sin(a) * 62, 76, 54, '#155d45', a);
        lonjong(c, x + Math.cos(a) * 74, y + Math.sin(a) * 62 - 9, 68, 43, j % 2 ? '#259f5a' : '#36b856', a);
        garis(c, x, y, x + Math.cos(a) * 117, y + Math.sin(a) * 92, 8, '#a2db45');
      }
    }
  }
  main(c, g, t) {
    // Petani mengawasi dari pematang bersama ayamnya.
    orang(c, 346, 292, .98, this.pemain(42), { t, pose: 'bawa', bawa: 'sapu', rasa: this.raut(g), look: .6 });
    hewan(c, 'ayam', 654, 286, .8, { t, arah: -1, aksi: this.raut(g) === 'tawa' ? 'kokok' : 'patuk' });
    const [x, y] = g.pusat(g.hama), [a, b] = g.pusat(g.kupu);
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
