(function (root) {
'use strict';
class Game extends Alat.Babak {
  atur() {
    this.cols = 3; this.lane = this.cursor = 1; this.x = 500;
    this.buah = []; this.next = 0;
  }
  langkah(d) { if (Math.abs(d) === 1) this.pilih(this.lane + d); }
  aksi(i) { this.lane = i; this.aktif = true; }
  saran() { return this.buah.find(b => b.mangga)?.lane; }
  update(dt) {
    this.x += Alat.clamp(500 + (this.lane - 1) * 310 - this.x, -1800 * dt, 1800 * dt);
    const cepat = this.calm ? 0 : this.rank;
    if ((this.next -= dt) <= 0) {
      const lane = this.buah.length ? this.pick([0, 1, 2]) : this.pick([0, 2]);
      this.buah.push({ lane, mangga: true, y: 105 });
      if (this.rnd() < .4 + cepat * .09) this.buah.push({ lane: (lane + this.pick([1, 2])) % 3, mangga: false, y: 105 });
      this.next = 1.6 - cepat * .15;
    }
    for (const b of this.buah) {
      b.y += dt * (345 + cepat * 45);
      if (b.y < 835 || this.diam) continue;
      const x = 190 + 310 * b.lane, kena = this.aktif && Math.abs(x - this.x) < 120;
      if (kena && b.mangga) this.berhasil(x, 820);
      if (kena && !b.mangga) this.salah(x, 820);
    }
    this.buah = this.buah.filter(b => b.y < 835);
  }
}
root.Sim = Alat.babak(Game, [6, 8, 10, 12, 14, 16, 18], 45);
})(globalThis);
