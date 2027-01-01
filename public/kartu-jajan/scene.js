(function (root) {
'use strict';
const { Lapangan, garis, jajan, kotak, bulat, lonjong, orang, hewan } = Kampung;
const tinta = '#301c4f', kuning = '#ffcf35', jambu = '#ed3372';
root.Scene = class extends Lapangan {
  tunjuk(g, i) { return g.pusat(i); }
  latar(c) {
    this.kampung(c, 261, '#ffcc64', '#177f77', false, [['masjid', 190, 0.66], ['gunung', 900, 0.5]]);
    this.rombongan = ['jamu', 'kelinci', 'delman', 'becak']; this.lintasan = { s: .5, awal: .12 };
    for (let x = this.L; x < this.R + 140; x += 96) garis(c, x, 261, x, this.B, 6, '#49ac85');
    for (let y = 267; y < this.B; y += 96) garis(c, this.L, y, this.R, y, 6, '#49ac85');
  }
  main(c, g, t) {
    // Penjual di belakang kartu ikut menebak, kucingnya menunggu remah.
    const rasa = this.raut(g, g.open.length === 2 && !g.match ? 'kaget' : g.open.length === 1 ? 'iseng' : '');
    orang(c, 500, 340, 1.46, 31, { t, rasa, pose: rasa === 'tawa' ? 'tepuk' : g.open.length ? 'dagu' : 'dada' });
    hewan(c, 'kucing', 760, 336, 1.02, { t, lirik: -1 }); hewan(c, 'kucing', 252, 336, 1, { t: t + 1, warna: 'putih', aksi: 'tidur' });
    g.cards.forEach((v, i) => {
      if (v < 0) return;
      const [x, y] = g.pusat(i), s = g.size * .89, open = g.open.includes(i);
      c.save();
      c.translate(x, y);
      const putar = i === this.aksi?.i ? this.gerak('balik', .19) : 0;
      const cocok = open && g.open.length === 2 && g.match ? this.gerak('pas', .38) : 0;
      c.scale(1 - .82 * putar + .08 * cocok, 1 + .08 * cocok); c.translate(-x, -y);
      kotak(c, x - s / 2, y - s / 2, s, s + 9, 30, tinta);
      kotak(c, x - s / 2 + 6, y - s / 2 + 6, s - 12, s - 12, 25, open ? '#fff5ce' : '#ffb43c');
      if (open) jajan(c, x, y, v, s / 193);
      else {
        kotak(c, x - s * .41, y - s * .41, s * .82, s * .82, 21, '#db3168');
        for (let k = 0; k < 8; k++) {
          const a = Math.PI * k / 4;
          lonjong(c, x + Math.cos(a) * s * .18, y + Math.sin(a) * s * .18, s * .12, s * .06, '#ff99a6', a);
        }
        bulat(c, x, y, s * .11, kuning);
      }
      c.restore(); this.fokusPetak(c, g, i, x, y, s + 7);
    });
  }
};
})(globalThis);
