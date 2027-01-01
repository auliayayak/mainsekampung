(function (root) {
'use strict';
const { Lapangan, bentuk, garis, kotak, bulat, lonjong, orang, penonton, hewan, ondel } = Kampung;
const tinta = '#301c4f', kuning = '#ffcf35', jambu = '#ed3372';
root.Scene = class extends Lapangan {
  tunjuk(g, i) { return [259 + i * 483, 954]; }
  latar(c) {
    this.kampung(c, 380, '#f3835e', '#ffbc63', false, [['gunung', 300, 0.72], ['gapura', 880, 0.94]]);
    for (let i = Math.floor(this.L / 84); i * 84 < this.R; i++) penonton(c, 84 * i + 40, 411 - (i & 1) * 9, .7, (i * 7 + 210) % 60, { t: 1 + i, giliran: i + 50 });
    for (const x of [100, 500, 900]) garis(c, 500 + (x - 500) * .8, 422, x, 1110, 13, '#fff5ce');
    for (let j = 0; j < 20; j++) for (let i = 0; i < 2; i++) kotak(c, 100 + j * 40, 410 + i * 40, 40, 40, 0, (i + j) % 2 ? '#fff' : tinta);
  }
  main(c, g, t) {
    for (const i of [0, 1]) ondel(c, i ? 946 : 54, 420, .64, i, t || .4); // ondel-ondel ikut menyoraki di ujung garis finis
    hewan(c, 'ayam', 26, 800, .9, { t, aksi: this.raut(g) === 'tawa' ? 'kokok' : 'patuk' });
    for (const [x, y, f] of [[88, 828, 0], [18, 850, 2]]) hewan(c, 'anakayam', x, y, .8, { t: t + f, aksi: 'patuk' });
    hewan(c, 'kucing', 962, 790, .84, { t, warna: 'putih', lirik: -1 });
    const maju = g.daily ? g.hits % 20 / 20 : g.hits / g.level.target;
    for (let i = 0; i < 2; i++) {
      const x = i ? 694 : 301, p = i ? (g.daily ? g.t % 15 / 15 : 1 - g.time / g.level.time) : maju;
      const hop = i ? Math.abs(Math.sin(t * 4)) : Math.sin(Math.min(g.wait, .26) * Math.PI / .26);
      const y = 922 - p * 343 - hop * 60;
      const debu = this.gerak('pas', .48);
      if (!i && debu) for (const d of [-1, 1]) {
        lonjong(c, x + d * (64 + debu * 42), y + hop * 60 - 18, 41 * debu, 29 * debu, '#fff6ceaa');
        lonjong(c, x + d * (65 + debu * 83), y + hop * 60 - 38, 18 * debu, 15 * debu, '#fff6ce95');
      }
      lonjong(c, x, y + hop * 60, 114, 25, '#7234334a');
      const siapa = i ? 17 : this.pemain(0), unggul = p - (i ? maju : g.daily ? g.t % 15 / 15 : 1 - g.time / g.level.time);
      orang(c, x, y, 1.54, siapa, {
        shadow: false, t, look: i ? -1 : 1, pose: 'pegang',
        rasa: i ? (g.state === 'win' ? 'sedih' : unggul < -.16 ? 'kaget' : hop > .9 ? 'iseng' : '') : this.raut(g),
      });
      c.save(); c.translate(x, y);
      bentuk(c, 'M-104 -143 Q0 -118 104 -143 L88 -80 Q124 9 62 0 H-72 Q-117 -5 -84 -87Z', '#cc8747', tinta, 9);
      for (let a = -54; a < 60; a += 29) garis(c, a, -110, a + 13, -22, 13, '#fac475');
      kotak(c, -111, -152, 222, 40, 18, i ? '#2365c0' : jambu);
      const kulit = (typeof siapa === 'number' ? Kampung.WARGA[siapa] : siapa).skin;
      for (const d of [-1, 1]) { bulat(c, d * 79, -147, 20, tinta); bulat(c, d * 79, -147, 15, kulit); for (const j of [-5, 4]) garis(c, d * 79 + j, -143, d * 79 + j, -134, 3, tinta); }
      c.restore();
    }
    const panah = (x, y, d, s, warna) => {
      c.save(); c.translate(x, y); c.scale(d ? s : -s, s);
      bentuk(c, 'M-65 -26 H0 V-64 L76 0 L0 64 V26 H-65Z', warna, tinta, 9); c.restore();
    };
    g.queue.forEach((d, i) => panah(240 + i * 180, 123, d, i ? .72 : 1.27, i ? '#fff' : kuning));
    for (let i = 0; i < 2; i++) {
      kotak(c, 35 + i * 483, 970, 448, 200, 51, tinta);
      kotak(c, 44 + i * 483, 979, 430, 168, 43, g.queue[0] === i ? kuning : '#fff3d0');
      panah(259 + i * 483, 1060, i, 1, jambu);
    }
  }
};
})(globalThis);
