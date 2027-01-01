(function (root) {
'use strict';
const { Lapangan, bentuk, garis, kotak, bulat, lonjong, orang, hewan } = Kampung;
const tinta = '#301c4f', kuning = '#ffcf35', jambu = '#ed3372';
root.Scene = class extends Lapangan {
  tunjuk(g, i) { return g.pusat(i); }
  latar(c) {
    this.kampung(c, 1040, '#291957', '#423160', true, [['masjid', 60, 1], ['bianglala', 1060, 1.1]]);
    for (let i = 0; i < 3; i++) {
      const x = 204 + i * 296, y = i * 296 + 369;
      garis(c, x, 369, x, 961, 17, tinta); garis(c, 204, y, 796, y, 17, tinta);
      garis(c, x, 369, x, 961, 6, '#b58080'); garis(c, 204, y, 796, y, 6, '#b58080');
    }
  }
  main(c, g, t) {
    // Warga menengadah di sela lampion. Makin banyak yang menyala, makin kagum.
    const nyala = g.lampu.filter(Boolean).length, kagum = nyala === 9 || g.state === 'win';
    [[56, 40, .74], [352, 1, .76], [648, 45, .76], [944, 46, .74], [-130, 4, .8], [1130, 8, .8]].forEach(([x, who, s], i) => {
      const siapa = i === 1 ? this.pemain(who) : who;
      orang(c, x, 1194, s, siapa, { t: t && t + i, mood: .5 + nyala * .05, look: x < 500 ? .7 : -.7, rasa: kagum ? 'kagum' : '', pose: kagum ? (i % 2 ? 'joget' : 'tepuk') : i % 2 ? 'dagu' : 'bawa' });
    });
    hewan(c, 'kucing', 500, 1196, .6, { t, warna: 'hitam', lirik: kagum ? 0 : Math.sin(t) });
    g.lampu.forEach((on, i) => {
      const [x, y] = g.pusat(i); c.save(); c.translate(x, y);
      if (this.aksi && !this.calm) {
        const [a, b] = g.pusat(this.aksi.i);
        const jarak = Math.abs(a - x) + Math.abs(b - y);
        const p = (this.t - this.aksi.at - jarak / 3000) / .31;
        if (jarak <= g.size && p >= 0 && p < 1) {
          const s = 1 + .1 * Math.sin(p * Math.PI);
          c.scale(s, s);
        }
      }
      if (on) {
        const cahaya = c.createRadialGradient(0, 0, 70, 0, 0, 191);
        cahaya.addColorStop(0, '#ffb44398'); cahaya.addColorStop(1, '#ffb44300');
        bulat(c, 0, 0, 191, cahaya);
        for (let j = 0; j < 8; j++) { c.rotate(Math.PI / 4); garis(c, 0, -123, 0, -136, 9, '#ffed9e'); }
      }
      kotak(c, -51, -109, 102, 219, 13, tinta);
      garis(c, 0, 109, 0, 137, 15, on ? kuning : '#807198');
      lonjong(c, 0, 0, 123, 102, tinta);
      for (let j = 0; j < 3; j++) lonjong(c, 0, 0, 114 - 36 * j, 91, on ? ['#fc5439','#ff9235','#ffdb67'][j] : ['#54416c','#6c6185','#968ba8'][j]);
      if (on) bentuk(c, 'M0 -45 L26 0 L0 45 L-26 0Z', '#fffbd2');
      else garis(c, -32, 0, 32, 0, 13, tinta);
      c.restore();
      if (on) for (let j = 0; j < 2; j++) { // laron mengitari lampion yang menyala
        const q = t * (1.5 + j * .5) + i * 2 + j * 3, u = x + Math.cos(q) * (132 - j * 12), v = y + Math.sin(q * 1.3) * 96, k = Math.abs(Math.sin(t * 20 + j)) * 5;
        for (const d of [-1, 1]) lonjong(c, u + d * 6, v - 2, 8, 3 + k, '#fff6d8cc', d * .5); lonjong(c, u, v, 3, 7, tinta);
      }
      this.fokusPetak(c, g, i, x, y, 273);
    });
  }
};
})(globalThis);
