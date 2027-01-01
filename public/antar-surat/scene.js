(function (root) {
'use strict';
const { Lapangan, bentuk, garis, kotak, bulat, lonjong, orang, hewan } = Kampung;
const tinta = '#301c4f', kuning = '#ffcf35', jambu = '#ed3372';
/** Penghalang jalan: semak, kandang ayam, sumur, atau kambing yang sedang makan. */
function halangan(c, jenis, x, y, t) {
  c.save(); c.translate(x, y);
  lonjong(c, 0, 62, 84, 21, '#3a993e');
  if (jenis === 1) {
    for (const a of [-52, 52]) garis(c, a, 20, a, 62, 15, tinta);
    kotak(c, -74, -35, 148, 82, 10, tinta); kotak(c, -67, -28, 134, 68, 6, '#c8793f');
    kotak(c, -52, -20, 104, 54, 8, '#4c2940');
    hewan(c, 'ayam', -3, 36, .55, { t: t + x, warna: 'betina', bayang: false, aksi: 'patuk' });
    for (let a = -42; a <= 42; a += 21) garis(c, a, -20, a, 34, 5, '#f6bd66');
    bentuk(c, 'M-91 -28 L-63 -81 H63 L91 -28Z', '#f09a3a', tinta, 8);
    bentuk(c, 'M-45 -76 L-66 -32 M-15 -76 L-22 -32 M15 -76 L22 -32 M45 -76 L66 -32', null, '#c96a2c', 6);
  } else if (jenis === 2) {
    for (const a of [-54, 54]) { garis(c, a, 12, a, -70, 19, tinta); garis(c, a, 12, a, -70, 10, '#c07a42'); }
    garis(c, 0, -62, 0, -18, 5, tinta); kotak(c, -17, -24, 34, 28, 6, tinta); kotak(c, -12, -19, 24, 18, 3, '#4b8fd9');
    bentuk(c, 'M-72 -4 H72 L62 62 Q0 82 -62 62Z', '#aeb9cf', tinta, 8);
    bentuk(c, 'M-62 24 H62 M-58 46 H58 M-28 4 V24 M28 4 V24 M0 24 V46 M-42 46 V62 M36 46 V62', null, '#7d8aab', 5);
    lonjong(c, 0, -3, 75, 20, tinta); lonjong(c, 0, -4, 66, 13, '#3d9ec4'); lonjong(c, -18, -6, 24, 4, '#a5ecf3');
    bentuk(c, 'M-88 -62 L0 -108 L88 -62Z', jambu, tinta, 8);
  } else if (jenis === 3) {
    hewan(c, 'kambing', -6, 56, .98, { t: t + x, aksi: 'makan', warna: y % 400 > 200 ? 'putih' : 'cokelat', bayang: false });
    for (const a of [-58, -34, 46, 66]) {
      c.save(); c.translate(a, 66); bentuk(c, 'M-10 0 L-17 -24 L-4 -9 L0 -32 L5 -9 L17 -23 L10 0Z', '#9bd935', '#1a6f47', 5); c.restore();
    }
  } else {
    // rumpun bugenvil, condongnya berganti di tiap petak
    const daun = [[-46, 24, 36], [46, 24, 36], [0, 30, 40], [-54, -14, 34], [54, -14, 34], [-26, -50, 36], [28, -50, 36], [0, -18, 48]];
    c.scale(x % 3 ? 1 : -1, 1);
    for (const [a, b, r] of daun) bulat(c, a, b, r + 7, tinta);
    for (const [a, b, r] of daun) bulat(c, a, b, r, '#1f7a4c');
    for (const [a, b, r] of daun) bulat(c, a - 5, b - 8, r * .78, '#35a24c');
    for (const [a, b, r] of daun.slice(3)) lonjong(c, a - 10, b - 20, r * .36, r * .2, '#96d84a', -.5);
    for (const [a, b, s] of [[-50, -18, 1], [-16, -56, .9], [40, -40, 1.1], [6, -6, 1], [-34, 26, .9], [50, 20, 1]]) {
      for (let k = 0; k < 3; k++) { const q = k * 2.094 + a; lonjong(c, a + 9 * s * Math.cos(q), b + 9 * s * Math.sin(q), 10 * s, 7 * s, k ? '#ff5f9e' : '#ff8fbd', q); }
      bulat(c, a, b, 3.6 * s, '#fff3bd');
    }
  }
  c.restore();
}
root.Scene = class extends Lapangan {
  tunjuk(g, i) { return g.pusat(i); }
  latar(c) {
    this.kampung(c, 194, '#69d4ff', '#66b956', false, [['gadang', 270, 0.84], ['gunung', 800, 0.56]]);
    this.rombongan = ['onthel', 'delman', 'balon', 'becak', 'kelinci']; this.lintasan = { s: .54, awal: .2 };
  }
  main(c, g, t) {
    // Jalan tanah: tepi gelap dulu, lalu isinya, supaya petak yang bersebelahan menyatu.
    const s = g.size, buka = i => !g.pagar.has(i);
    for (const [tebal, warna] of [[s * .68 + 18, '#dba45a'], [s * .68, '#f8d68e']]) for (let i = 0; i < g.cols * g.rows; i++) {
      const [x, y] = g.pusat(i), r = (i + 1) % g.cols ? i + 1 : -1, b = i + g.cols;
      if (!buka(i)) continue;
      garis(c, x, y, x, y, tebal, warna);
      for (const j of g.tetangga(i)) garis(c, x, y, ...g.pusat(j), tebal, warna);
      if (r > 0 && b < g.cols * g.rows && buka(r) && buka(b) && buka(b + 1)) kotak(c, x, y, s, s, 0, warna);
    }
    for (let i = 0; i < g.cols * g.rows; i++) {
      if (!buka(i)) continue;
      const [x, y] = g.pusat(i);
      for (let k = 0; k < 3; k++) lonjong(c, x + ((i * 37 + k * 53) % 100) - 50, y + ((i * 61 + k * 29) % 96) - 48, 8 - k, 4, k ? '#e5b970' : '#d79c55');
      if (g.tetangga(g.pos).includes(i)) { bulat(c, x, y, 26, '#fff3cf'); bulat(c, x, y, 18, '#b05b36'); }
    }
    for (const i of g.pagar) {
      const [x, y] = g.pusat(i);
      halangan(c, [0, 3, 1, 0, 2][(i * 3 + Math.floor(i / g.cols)) % 5], x, y, t);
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
    orang(c, a + (d - a) * u, b + 86 + (e - b) * u - 16 * Math.sin(Math.PI * u), .99, this.pemain(34), {
      t, look: Math.sign(x - a), pose: u ? 'lari' : 'bawa', bawa: 'surat', langkah: Math.sin(g.wait * 22), rasa: this.raut(g),
    });
  }
};
})(globalThis);
