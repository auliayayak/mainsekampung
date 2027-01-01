(function (root) {
'use strict';
const { Lapangan, garis, kotak, bulat, lonjong, tulis, orang, mix, hewan } = Kampung;
const tinta = '#301c4f', kuning = '#ffcf35', jambu = '#ed3372';
root.Scene = class extends Lapangan {
  tunjuk(g, i) { return [g.pusat(i)[0], 509]; }
  latar(c) {
    this.kampung(c, 386, '#46347c', '#874334', true, [['bianglala', 216, 0.86], ['masjid', 1130, 0.9]]);
    this.atap = 79; this.rombongan = ['bakso', 'reog', 'ronda', 'pikul']; this.lintasan = { s: .56, awal: .88 };
    for (let x = -30; x < 33; x++) kotak(c, x * 120, this.T - 100, 121, 143 - this.T, 36, x % 2 ? '#ffc443' : '#ec4736');
    kotak(c, 9, 414, 982, 542, 58, tinta); kotak(c, 23, 432, 954, 499, 44, '#682538');
    const r = Alat.random(11);
    for (let i = 0; i < 200; i++) bulat(c, 72 + r() * 850, 483 + r() * 395, 13 + r() * 34, ['#ca3928', '#ff822f', '#351f36'][i % 3]);
    for (let y = 481; y < 941; y += 71) garis(c, 20, y, 975, y, 18, tinta);
  }
  main(c, g, t) {
    // Penjual mengipasi arang dari balik panggangan. Ia panik kalau ada tusuk yang hampir gosong.
    const gosong = g.sate.some(s => s.panas > 1.45), { L, R } = this;
    c.save(); c.beginPath(); c.rect(L, this.T, R - L, 414 - this.T); c.clip();
    orang(c, 471, 486, 1.72, 39, { t, pose: 'bawa', bawa: 'kipas', look: Math.sin(t * .8) * .8, rasa: this.raut(g, gosong ? 'kaget' : '') });
    c.restore();
    hewan(c, 'kucing', 176, 418, 1.05, { t, lirik: 1, bayang: false }); hewan(c, 'kucing', 800, 418, .95, { t: t + 2, lirik: -1, warna: 'hitam', bayang: false });
    g.sate.forEach((s, i) => {
      const [x] = g.pusat(i);
      c.save(); c.translate(x, 686);
      garis(c, 0, -237, 0, 339, 40, tinta); garis(c, 0, -237, 0, 339, 26, '#ffcb76');
      const d = Math.max(0, Math.min(1, s.panas)), siap = d === 1;
      c.save();
      if (this.aksi?.i === i) c.scale(1 - .81 * this.gerak('balik', .28), 1);
      for (let j = -1; j <= 1; j++) {
        c.save(); c.translate(0, j * 130); c.rotate(.13 * Math.sin(i + j * 5));
        kotak(c, -79, -68, 158, 137, 41, tinta);
        kotak(c, -71, -60, 142, 121, 34, mix('#ffada0', '#a94020', d));
        kotak(c, -57, -45, 98, 18, 9, '#ffce78');
        for (const a of [-1, 0, 1]) garis(c, a * 39 + 8, -7, a * 39 - 8, 33, 13, siap ? '#622136' : '#df684e');
        c.restore();
      }
      c.restore();
      if (siap) for (let j = 0; j < 3; j++) lonjong(c, Math.sin(t * 3 + j) * 25, -229 - 31 * j, 17, 25, '#fff8');
      kotak(c, -103, 369, 206, 64, 18, tinta); kotak(c, -93, 379, 186, 44, 10, '#ff9b38');
      kotak(c, 11, 379, 82, 44, 10, '#45ce72');
      if (siap) {
        c.save(); c.translate(0, -292);
        bulat(c, 0, 0, 47, tinta); bulat(c, 0, 0, 39, kuning);
        if (s.balik) Kampung.bentuk(c, 'M-23 3 L-5 21 L26 -17', null, tinta, 12);
        else Kampung.bentuk(c, 'M19 9 A22 22 0 1 1 12 -17 L22 -7 M23 -25 L23 -6 H4', null, tinta, 9);
        c.restore();
      }
      const px = -93 + Math.max(0, s.panas) * 104;
      garis(c, px, 370, px, 428, 13, '#fff');
      tulis(c, s.balik ? '2' : '1', 0, 281, 55, siap ? kuning : '#fff'); c.restore();
      this.fokusPetak(c, g, i, x, 746, 205, 765);
    });
  }
};
})(globalThis);
