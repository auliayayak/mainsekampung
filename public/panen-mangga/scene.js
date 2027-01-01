(function (root) {
'use strict';
const { Lapangan, bentuk, garis, jajan, kotak, bulat, lonjong, orang, hewan } = Kampung;
const tinta = '#301c4f', kuning = '#ffcf35', jambu = '#ed3372';
root.Scene = class extends Lapangan {
  tunjuk(g, i) { return [190 + i * 310, 704]; }
  latar(c) {
    this.langit = 210; // burung lewat di atas buah yang jatuh
    this.kampung(c, 855, '#4dbde7', '#8ecc45', false, [['gunung', 400, 1.2], ['kincir', 838, 1]]);
    for (const x of [6, 994]) {
      garis(c, x, 30, x, 919, 116, '#814731');
      garis(c, x - 21, 40, x - 21, 919, 35, '#ae6d3c');
    }
    for (let x = this.L; x < this.R + 200; x += 115) {
      bulat(c, x, 20, 143, '#14754d'); bulat(c, x, -32, 161, '#39a641');
      lonjong(c, x, 56, 65, 22, '#8ace3c', -.63);
    }
    for (let i = 0; i < 3; i++) lonjong(c, 190 + i * 310, 1130, 130, 27, '#488b40');
  }
  main(c, g, t) {
    if (this.L < -200) { hewan(c, 'kerbau', -150, 985, 1.15, { t, aksi: 'makan' }); hewan(c, 'bangau', -176, 856, .62, { t, bayang: false }); } // bangau menumpang di punggung kerbau
    if (this.R > 1150) hewan(c, 'kelinci', 1110, 960, 1.1, { t, arah: -1 });
    hewan(c, 'kambing', 66, 1000, .92, { t, aksi: 'makan', warna: 'putih' });
    hewan(c, 'ayam', 944, 992, .82, { t, warna: 'betina', arah: -1, aksi: 'patuk' });
    for (const [x, f] of [[866, 0], [1002, 1.4]]) hewan(c, 'anakayam', x, 1014, .9, { t: t + f, arah: -1, aksi: 'patuk' });
    for (const b of g.buah) {
      const x = 190 + b.lane * 310;
      garis(c, x, b.y - 98, x, b.y - 158, 10, '#fff6d891');
      if (b.mangga) jajan(c, x, b.y, 0, 1.32);
      else {
        c.save(); c.translate(x, b.y); c.rotate(.1 * Math.sin(t * 5));
        garis(c, 0, -43, 17, -86, 15, '#682e32');
        for (let j = 0; j < 12; j++) {
          c.rotate(Math.PI / 6);
          bentuk(c, 'M-24 -44 L0 -82 L24 -44Z', '#84a825', tinta, 6);
        }
        bulat(c, 0, 0, 60, '#aabe29');
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++)
          lonjong(c, a * 30, b * 29, 9, 15, '#647f2f', .5);
        c.restore();
      }
    }
    orang(c, g.x, 1130, 1.17, this.pemain(32), { arms: true, look: g.lane - 1, t, rata: true, rasa: this.raut(g) });
    const pantul = this.gerak('pas', .36);
    c.save(); c.translate(g.x, 837 + 31 * pantul);
    for (let j = 0; j < Math.min(3, g.hits); j++)
      jajan(c, (j - 1) * 72, -37 - (j === 1 ? 29 : 0), 0, .68);
    bentuk(c, 'M-132 -20 H132 L103 62 Q0 80 -103 62Z', '#da7433', tinta, 9);
    for (let x = -90; x <= 90; x += 30) garis(c, x, 0, x * .9, 57, 13, '#ffae42');
    kotak(c, -141, -35, 282, 41, 16, tinta); kotak(c, -134, -28, 268, 26, 11, kuning);
    c.restore();
  }
};
})(globalThis);
