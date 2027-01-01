(function (root) {
'use strict';
const { Lapangan, bentuk, garis, kotak, bulat, lonjong, orang, hewan, perahu } = Kampung;
const tinta = '#301c4f', kuning = '#ffcf35', jambu = '#ed3372';
root.Scene = class extends Lapangan {
  tunjuk(g, i) { return [500, 647]; }
  latar(c) {
    this.kampung(c, 415, '#ff9173', '#219db5', false, [['gunung', 560, 0.92], ['gadang', 850, 0.98]]);
    const grad = c.createLinearGradient(0, 420, 0, 1250);
    grad.addColorStop(0, '#43dacc'); grad.addColorStop(1, '#135790');
    c.fillStyle = grad; c.fillRect(this.L, 422, this.R - this.L, this.B - 422);
    const r = Alat.random(7);
    for (let i = 0; i < 150; i++) lonjong(c, this.L + r() * (this.R - this.L), 432 + r() * 1000, 14 + r() * 52, 4, '#d1ffff52');
    for (let i = 0; i < 10; i++) {
      kotak(c, i * 43 - 32, 390, 48, 76, 19, '#753842');
      kotak(c, i * 43 - 29, 393, 39, 63, 16, '#efac4c');
    }
  }
  main(c, g, t) {
    const pull = g.tali ? Math.sin(Math.PI * g.tali / .8) : 0;
    // Keluarga bebek menyeberang jauh di belakang pelampung.
    const lebar = this.R - this.L + 300, bx = this.L - 150 + (t * 26 + lebar * .9) % lebar;
    perahu(c, this.L - 120 + (t * 17 + lebar * .69) % lebar, 462, .62, 10, t);
    hewan(c, 'bebek', bx, 500, .74, { t, aksi: 'renang' });
    for (let j = 1; j < 4; j++) hewan(c, 'bebek', bx - 28 - j * 52, 508, .4, { t: t + j, aksi: 'renang' });
    hewan(c, 'kucing', 66, 394, .95, { t, lirik: 1 });
    orang(c, 220, 395, 1.37, this.pemain(35), { t, look: 1, pose: 'pancing', rasa: this.raut(g, pull && g.kena ? 'kagum' : '') });
    hewan(c, 'capung', 742 + 40 * Math.sin(t * .8), 1040 + 22 * Math.sin(t * 1.7), 1.05, { t });
    if (this.L < -130) hewan(c, 'bangau', -96, 395, 1.1, { t, aksi: 'patuk' });
    lonjong(c, 862, 1130, 104, 34, '#0d5f6c'); lonjong(c, 862, 1121, 100, 32, '#4fb65a');
    bentuk(c, 'M862 1121 L968 1098 L972 1132Z', '#1d7f9b'); hewan(c, 'kodok', 846, 1119, 1.05, { t, bayang: false });
    garis(c, 281, 241, 500, 79, 21, tinta); garis(c, 281, 239, 500, 77, 12, '#ffb349');
    const y = 735 - pull * 367;
    garis(c, 500, 80, 500, y, 6, '#fff');
    lonjong(c, 500, y, 20, 30, '#fa474f'); bulat(c, 500, y + 13, 16, '#fff');
    for (const x of [500 - g.radius, 500 + g.radius]) {
      garis(c, x, 590, x, 951, 5, '#fffabd95');
      lonjong(c, x, 583, 41, 21, tinta); lonjong(c, x, 580, 35, 15, kuning);
    }
    for (let j = 0; j < 3; j++) {
      const r = (t * .78 + j / 3) % 1;
      c.save(); c.globalAlpha = 1 - r;
      c.beginPath(); c.ellipse(500, 741, 27 + 105 * r, 8 + 21 * r, 0, 0, Math.PI * 2);
      c.strokeStyle = '#e3ffff'; c.lineWidth = 6; c.stroke(); c.restore();
    }
    c.save(); c.translate(g.x, 831 - (g.kena ? pull * 367 : 0)); c.scale(Math.cos(g.fase) > 0 ? 1 : -1, 1);
    c.rotate(Math.sin(t * 6) * .07 + (g.kena ? Math.sin(t * 28) * pull * .39 : 0));
    bentuk(c, 'M-55 0 Q-147 -89 -127 0 Q-147 89 -55 0Z', jambu, tinta, 7);
    bentuk(c, 'M-48 -36 Q-18 -124 43 -40Z', kuning, tinta, 7);
    lonjong(c, 0, 0, 99, 66, tinta); lonjong(c, 0, 0, 92, 59, ['#ff8a22', '#ff5983', '#ffe14f'][g.ikan % 3]);
    lonjong(c, 6, 31, 67, 23, '#fff1bc'); lonjong(c, -25, 3, 33, 16, '#ee4639', -.45);
    bulat(c, 49, -12, 26, '#fff'); bulat(c, 55, -11, 16, tinta); bulat(c, 59, -19, 6, '#fff');
    c.restore();
  }
};
})(globalThis);
