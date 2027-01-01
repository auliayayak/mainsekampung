(function (root) {
'use strict';
const { Lapangan, bentuk, garis, kotak, bulat, lonjong, orang, penonton, hewan, ondel } = Kampung;
const tinta = '#301c4f', kuning = '#ffcf35', jambu = '#ed3372';
root.Scene = class extends Lapangan {
  tunjuk(g, i) { return g.pusat(i); }
  latar(c) {
    this.langit = 60; // burung lewat di atas mistar
    this.kampung(c, 640, '#53c5f3', '#67c24e', false, [['gunung', 560, 1.5], ['masjid', 1160, 1]]);
    for (let i = Math.floor(this.L / 92) - 1; i * 92 < this.R + 90; i++) penonton(c, i * 92, 641 - (i & 1) * 10, .76, (i * 7 + 420) % 60, { t: 1 + i, giliran: i + 50 });
    kotak(c, 59, 210, 882, 574, 5, '#1b534bc9');
    for (let x = 65; x <= 940; x += 49) garis(c, x, 210, x, 785, 4, '#f5ffcb88');
    for (let y = 210; y <= 785; y += 48) garis(c, 60, y, 940, y, 5, '#f5ffcb80');
    for (const n of [46, 30]) {
      const kleur = n === 46 ? tinta : '#fff';
      garis(c, 58, 788, 58, 201, n, kleur); garis(c, 942, 788, 942, 201, n, kleur); garis(c, 58, 201, 942, 201, n, kleur);
    }
    garis(c, this.L, 794, this.R, 794, 14, '#fff');
    lonjong(c, 500, 1087, 113, 30, '#3e913f');
  }
  main(c, g, t) {
    for (const i of [0, 1]) if (i ? this.R > 1130 : this.L < -130) ondel(c, i ? 1092 : -92, 770, .95, i, t || .4);
    hewan(c, 'ayam', 946, 905, .8, { t, arah: -1, aksi: this.gerak('pas', 1) ? 'kokok' : 'patuk' });
    const [x, y] = g.pusat(g.target);
    c.save(); c.translate(x, y); c.rotate(.1 * Math.sin(t * 3));
    bentuk(c, 'M0 -102 L29 -32 L107 -28 L48 20 L63 98 L0 54 L-63 98 L-48 20 L-107 -28 L-29 -32Z', kuning, tinta, 12);
    bulat(c, 0, 0, 24, '#fff5bc'); c.restore();
    const goyang = this.gerak('pas', .48);
    if (goyang) {
      c.save(); c.translate(this.pas.x, this.pas.y);
      for (let i = -2; i <= 2; i++) {
        c.beginPath(); c.moveTo(i * 45, -110); c.quadraticCurveTo(i * 27, -50 * goyang, i * 45, 110);
        c.strokeStyle = '#fff9'; c.lineWidth = 5; c.stroke(); c.rotate(Math.PI / 2);
      }
      c.restore();
    }
    const loncat = g.bola != null && !this.calm ? Math.sin(Math.PI * g.wait / .58) : 0;
    orang(c, g.kiper, 773 - 87 * loncat, 2.1, 37, { t, pose: 'jaga', langkah: Math.sin(g.fase * 5), arms: true, look: Math.sign(x - g.kiper), rasa: { tawa: 'sedih', kaget: 'tawa', sedih: 'tawa' }[this.raut(g)] || (g.bola != null ? 'kaget' : '') });
    this.fokusPetak(c, g, g.cursor, ...g.pusat(g.cursor), 263);
    const p = g.bola == null ? 0 : 1 - g.wait / .58, [a, b] = g.pusat(g.bola ?? 0);
    c.save(); c.translate(500 + (a - 500) * p, 1004 + (b - 1004) * p - Math.sin(p * Math.PI) * 98);
    c.scale(1 - p * .42, 1 - p * .42); c.rotate(p * 6);
    bulat(c, 0, 0, 93, tinta); bulat(c, 0, 0, 85, '#edeeff');
    bulat(c, -9, -12, 70, '#fff');
    bentuk(c, 'M-30 -12 L0 -34 L30 -12 L18 25 H-18Z', tinta);
    for (let i = 0; i < 5; i++) {
      c.rotate(Math.PI * .4); garis(c, 0, -33, 0, -78, 5, tinta);
      bentuk(c, 'M-29 -80 L0 -58 L29 -80Z', tinta);
    }
    c.restore();
  }
};
})(globalThis);
