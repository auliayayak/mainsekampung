(function (root) {
'use strict';
const { Lapangan, bentuk, garis, kotak, bulat, lonjong, orang } = Kampung;
const tinta = '#301c4f', kuning = '#ffcf35', jambu = '#ed3372';
root.Scene = class extends Lapangan {
  tunjuk(g, i) { return g.pusat(i); }
  latar(c) { this.kampung(c, 194, '#69d4ff', '#66b956'); }
  main(c, g, t) {
    for (let i = 0; i < g.cols * g.rows; i++) {
      const [x, y] = g.pusat(i), s = g.size;
      if (g.pagar.has(i)) continue;
      for (const j of g.tetangga(i)) garis(c, x, y, ...g.pusat(j), s * .68, '#f8d68e');
      if (g.tetangga(g.pos).includes(i)) bulat(c, x, y, 22, '#b05b36');
    }
    for (const i of g.pagar) {
      const [x, y] = g.pusat(i);
      lonjong(c, x, y + 60, 82, 23, '#3a993e'); garis(c, x, y, x, y + 51, 28, '#853740');
      bulat(c, x, y - 23, 81, '#1a6f47'); bulat(c, x, y - 38, 71, '#329f38'); lonjong(c, x - 20, y - 74, 41, 25, '#9bd935', -.44);
    }
    const [x, y] = g.pusat(g.tujuan);
    c.save(); c.translate(x, y);
    kotak(c, -77, -26, 154, 105, 8, tinta); kotak(c, -70, -26, 140, 98, 7, '#fff5b9');
    bentuk(c, 'M-95 -10 L-53 -81 H53 L95 -10Z', jambu, tinta, 8);
    c.translate(0, 12 + 7 * Math.sin(t * 5));
    kotak(c, -56, -34, 112, 76, 10, '#fff');
    bentuk(c, 'M-56 -34 H56 V42 H-56Z M-56 -34 L0 12 L56 -34', null, tinta, 7);
    bulat(c, 0, 9, 13, jambu); c.restore();
    const [a, b] = g.pusat(g.pos);
    const u = this.calm ? 0 : Math.max(0, 1 - (this.t - (this.aksi?.at ?? -1)) / .14);
    const [d, e] = g.pusat(this.aksi?.from ?? g.pos);
    if (this.gerak('pas', .45)) {
      c.save(); c.translate(a, b - 124 * this.gerak('pas', .45));
      kotak(c, -50, -31, 100, 62, 9, '#fff'); bentuk(c, 'M-50 -30 L0 8 L50 -30', null, tinta, 6); c.restore();
    }
    orang(c, a + (d - a) * u, b + 86 + (e - b) * u - 16 * Math.sin(Math.PI * u), .99, this.pemain(34), { t, look: Math.sign(x - a), pose: 'lari', langkah: Math.sin(g.wait * 22) });
  }
};
})(globalThis);
