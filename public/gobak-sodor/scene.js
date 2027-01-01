// Lapangan tanah di depan rumah. Koordinat jalur sama dengan sasaran ketukan.
(function (root) {
'use strict';
const { Panggung, orang, bulat, lonjong, house, palm, cloud, TAU, hewan, penonton } = root.Kampung;
const X = lane => 500 + lane * 290, Y = (g, row) => 1210 - row * 900 / g.level.rows;
const kapur = '#fff7d8', tinta = '#262455', kuning = '#ffd23f';
function garis(c, x, y, u, v, warna, w) {
  c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.lineWidth = w; c.strokeStyle = warna; c.stroke();
}
class Lapangan extends Panggung {
  constructor(cv, o) { super(cv, o); this.AH = 1280; }
  latar(c) {
    const { L, T, R, B } = this, rnd = Alat.random(27);
    const sky = c.createLinearGradient(0, -250, 0, 160);
    sky.addColorStop(0, '#77589f'); sky.addColorStop(0.58, '#fc8b73'); sky.addColorStop(1, '#ffcd77');
    c.fillStyle = sky; c.fillRect(L, T, R - L, B - T);
    bulat(c, 645, 29, 103, '#ffbb71'); bulat(c, 645, 29, 78, '#fff0a4');
    for (let x = L; x < R; x += 640) cloud(c, x, -70 + rnd() * 100, 0.86, '#ffe1b4', '#ffa47b');
    root.Kampung.tempat(c, [['gapura', 500, 0.92], ['gunung', -330, 0.9]], 174);
    for (let x = L - 220; x < R + 220; x += 230) {
      if (x < 300 || x > 780) palm(c, x, 174, 240 + 100 * rnd(), rnd, false);
      house(c, x, 235, 48 + rnd() * 48, 182, rnd, false);
    }
    c.fillStyle = '#71883e'; c.fillRect(L, 162, R - L, B - 162);
    for (let x = L; x < R + 60; x += 38) {
      lonjong(c, x, 172, 62, 20 + 24 * rnd(), '#3b7252');
      lonjong(c, x, 197, 51, 20 + 12 * rnd(), '#87a145');
      garis(c, x, 166, x, 209, '#91522e', 26); garis(c, x, 163, x, 201, '#e79554', 20);
    }
    garis(c, L, 184, R, 184, '#ad5734', 12);
    for (let x = L; x < R; x += 75) {
      const y = 30 * Math.sin(x / 225), y2 = 30 * Math.sin((x + 75) / 225);
      garis(c, x, y, x + 75, y2, tinta, 4);
      c.fillStyle = ['#e6266e', kapur, kuning, '#12a59b'][Math.floor((x - L) / 75) % 4];
      c.beginPath(); c.moveTo(x + 3, y); c.lineTo(x + 65, y2); c.lineTo(x + 40, y + 64); c.fill();
    }
    for (let i = 0; i < 380; i++) {
      const x = L + rnd() * (R - L), y = 225 + rnd() * (B - 225);
      lonjong(c, x, y, 12 + rnd() * 22, 6, i % 2 ? '#8ea547' : '#557c45');
    }
    const tanah = c.createLinearGradient(0, 200, 0, 1300);
    tanah.addColorStop(0, '#e49a54'); tanah.addColorStop(1, '#bf603c');
    c.beginPath(); c.roundRect(20, 210, 960, 1070, 70); c.fillStyle = tanah; c.fill();
    for (let i = 0; i < 370; i++) lonjong(c, 50 + rnd() * 900, 245 + rnd() * 988, rnd() * 18 + 2, rnd() * 5 + 1, i % 2 ? '#77343830' : '#ffd38565');
    c.lineCap = 'round';
    for (const y of [300, 1185]) garis(c, 74, y, 926, y, '#98422655', 110);
    for (const x of [65, 355, 645, 935]) garis(c, x, 248, x, 1230, kapur, 9);
    for (const y of [248, 1230]) garis(c, 65, y, 935, y, kapur, 10);
  }
  handle(e, g) {
    const x = X(g.lane), y = Y(g, g.row);
    if (e.type === 'lari') this.percik(x, y, 7, ['#fff2c1', '#eab275'], 110, 'asap', 40);
    if (e.type === 'sentuh') { this.getar(14); this.kata(x, y - 120, Alat.t('Kena!'), '#ffa8bc'); }
    if (e.type === 'balik') this.kata(500, y - 146, Alat.t('Balik!'), kuning);
    if (e.type === 'pulang') { this.percik(x, y - 130, 35, [kuning, '#e6266e', kapur, '#12a59b'], 430, 'kertas'); this.kata(x, y - 185, '+300', kuning); }
  }
  tanda(c, x, y, dir, bebas, pilih) {
    c.save(); c.translate(x, y); c.scale(0.9, 0.9 * dir);
    bulat(c, 0, 3, pilih ? 51 : 42, tinta);
    bulat(c, 0, 0, pilih ? 45 : 36, bebas ? (pilih ? kuning : '#116457') : '#af2443');
    if (bebas) {
      const color = pilih ? tinta : '#fff';
      garis(c, -18, 0, 0, -18, color, 10); garis(c, 18, 0, 0, -18, color, 10); garis(c, 0, -15, 0, 19, color, 10);
    } else for (const d of [1, -1]) garis(c, -14, d * 14, 14, -d * 14, '#fff', 10);
    c.restore();
  }
  draw(g, dt) {
    const c = this.mulai(dt), m = g.move, t = this.calm ? 0 : this.t;
    c.lineCap = 'round';
    const u = m ? Math.min(1, m.elapsed / Sim.LANGKAH) : 0, f = m?.blocked ? 0.45 * Math.sin(u * Math.PI) : u;
    const x = X(m ? m.from + (m.lane - m.from) * Math.min(1, u * 2) : g.lane), y = Y(g, g.row + g.dir * f);
    // Penonton dan ternak tetap di luar garis lapangan.
    root.Kampung.lewat(c, ['reog', 'kelinci', 'balon', 'ondel', 'bakso'], this.L, this.R, 186, t, { s: 0.42, awal: 0.5 });
    [[150, 9], [300, 23], [706, 12], [858, 45], [-90, 3], [-210, 20], [1090, 17], [1210, 36]].forEach(([px, who], i) => penonton(c, px, 204, 0.5, who, { t: t && t + i, giliran: i + 2, look: px < 500 ? 0.8 : -0.8 }));
    hewan(c, 'kucing', 430, 206, 0.5, { t, warna: 'hitam' }); hewan(c, 'ayam', 580, 206, 0.5, { t, arah: -1, aksi: 'patuk' });
    if (this.L < -90) hewan(c, 'kambing', -130, 760, 1, { t, aksi: 'makan' });
    if (this.R > 1090) { hewan(c, 'ayam', 1120, 620, 0.9, { t, arah: -1, warna: 'betina', aksi: 'patuk' }); hewan(c, 'anakayam', 1068, 650, 0.9, { t, arah: -1, aksi: 'patuk' }); }
    const pemain = [];
    for (let i = 0; i < g.level.rows; i++) {
      const gy = Y(g, i + 0.5), gx = X(g.guard(i)), aktif = i === g.next;
      if (aktif) garis(c, 65, gy, 935, gy, '#ffd23f90', 46);
      garis(c, 65, gy, 935, gy, kapur, 12);
      garis(c, Math.max(65, gx - 290 * Sim.JANGKAU), gy, Math.min(935, gx + 290 * Sim.JANGKAU), gy, '#ab273a', 26);
      garis(c, Math.max(65, gx - 290 * Sim.JANGKAU), gy - 4, Math.min(935, gx + 290 * Sim.JANGKAU), gy - 4, '#ff7563', 12);
      pemain.push({ x: gx, y: gy - (aktif && g.dir > 0 ? 38 : 0), who: g.guards[i].who, aktif });
    }
    pemain.push({ x, y, aku: true, who: 0 });
    for (const p of pemain.sort((a, b) => a.y - b.y)) {
      const berlari = p.aku && m;
      const langkah = berlari && !this.calm ? Math.sin(u * 2 * Math.PI) : 0;
      const hop = Math.abs(langkah) * 18;
      lonjong(c, p.x - 32, p.y + 6, 68, 15, '#752d3a4d', -0.15);
      if (p.aku) {
        c.beginPath(); c.ellipse(x, y, 65, 29, 0, 0, TAU); c.strokeStyle = tinta; c.lineWidth = 18; c.stroke(); c.strokeStyle = kuning; c.lineWidth = 10; c.stroke();
      }
      orang(c, p.x, p.y - hop, p.aku ? 0.62 : 0.55, p.who, {
        t, mood: 0.85, rasa: p.aku ? (g.state === 'win' ? 'tawa' : m?.blocked || g.state === 'lose' ? 'kaget' : '') : m?.blocked && p.aktif ? 'tawa' : '', shadow: false,
        pose: p.aktif ? 'jaga' : berlari ? 'lari' : '', langkah,
        look: p.aku ? (m ? Math.sign(m.lane - m.from) : 0) : Math.sign(x - p.x),
      });
    }
    if (!m && g.state === 'play') {
      const y = Y(g, g.next + 0.5) + (g.dir > 0 ? -60 : 40);
      for (const lane of [-1, 0, 1]) this.tanda(c, X(lane), y, g.dir, g.free(lane), lane === g.lane);
    }
    this.selesai(dt);
  }
}
root.Scene = Lapangan;
})(globalThis);
