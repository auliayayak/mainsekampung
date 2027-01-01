(function (root) {
'use strict';
const { Lapangan, bentuk, garis, jajan, kotak, bulat, lonjong, tulis, orang } = Kampung;
const tinta = '#301c4f', kuning = '#ffcf35', jambu = '#ed3372';
root.Scene = class extends Lapangan {
  tunjuk(g, i) { return [177 + i * 323, 858]; }
  latar(c) {
    this.kampung(c, 680, '#ff9cb1', '#b95449');
    for (let i = -20; i < 28; i++) kotak(c, i * 130, this.T - 200, 131, 225 - this.T, 45, i % 2 ? jambu : '#fff5d6');
    for (let y = 692; y < this.B; y += 94) garis(c, this.L, y, this.R, y, 5, '#8e3841');
    orang(c, 218, 704, 1.72, 28, { arms: true, look: 1 });
    orang(c, 782, 704, 1.59, 33, { look: -1 });
  }
  main(c, g) {
    tulis(c, Alat.t(g.lihat ? 'Ingat!' : 'Giliranmu!'), 500, 81, 54);
    g.resep.forEach((v, i) => {
      const x = 500 + (i - (g.resep.length - 1) / 2) * 166;
      bulat(c, x, 218, 80, tinta); bulat(c, x, 218, 73, '#fff8e0');
      if (g.lihat || i < g.lapis) jajan(c, x, 216, v, .84);
      else tulis(c, '?', x, 220, 68, i === g.lapis ? kuning : '#fff');
    });
    c.save(); c.translate(500, 614);
    garis(c, 50, -50, 133, -271, 24, jambu);
    bentuk(c, 'M-160 -171 H160 L110 176 H-110Z', '#dcf7ff', tinta, 12);
    for (let i = 0; i < g.lapis; i++) {
      const h = 312 / g.resep.length, w = 192 + i * h * .27;
      const masuk = i === g.lapis - 1 ? this.gerak('isi', .23) : 0;
      kotak(c, -w / 2, 161 - (i + 1) * h + masuk * 22, w, h - masuk * 22, 12, [kuning, '#ff4c74', '#69c452'][g.resep[i]]);
    }
    if (g.lapis) for (const d of [-1, 0, 1]) {
      c.save(); c.translate(63 * d, 188 - g.lapis * 312 / g.resep.length + d * 5); c.rotate(.28 * d);
      kotak(c, -22, -22, 44, 44, 11, '#ffffffa8'); kotak(c, -16, -16, 26, 10, 4, '#fff'); c.restore();
    }
    lonjong(c, 0, -171, 161, 32, tinta); lonjong(c, 0, -172, 151, 23, '#8bd6e3');
    garis(c, -113, -111, -89, 35, 19, '#fff9'); c.restore();
    for (let i = 0; i < 3; i++) {
      const x = 177 + i * 323;
      bulat(c, x, 999, 149, tinta); bulat(c, x, 991, 139, '#fff7cb');
      bulat(c, x, 991, 119, '#ffc894'); jajan(c, x, 988, i, 1.44);
      this.fokusPetak(c, g, i, x, 991, 301);
    }
  }
};
})(globalThis);
