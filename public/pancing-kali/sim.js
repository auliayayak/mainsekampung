(function (root) {
'use strict';
class Game extends Alat.Babak {
  atur() { this.fase = this.rnd() * 6; this.tali = 0; this.ikan = 0; }
  get x() { return 500 + 380 * Math.sin(this.fase); }
  get radius() { return this.calm ? 155 : 138 - 10 * this.rank; }
  aksi() {
    this.kena = Math.abs(this.x - 500) <= this.radius;
    this.tali = this.wait = .8;
    this.emit('tarik');
  }
  saran() { if (Math.abs(this.x - 500) < this.radius * .72) return 0; }
  update(dt) {
    if (this.tali) {
      this.tali = this.wait;
      if (!this.wait) {
        if (this.kena) { this.berhasil(500, 560); this.ikan++; }
        else this.salah(500, 780);
        this.fase = this.pick([1.57, 4.71]);
      }
    } else this.fase += dt * (this.calm ? .78 : 1 + this.rank * .16);
  }
}
root.Sim = Alat.babak(Game, [4, 6, 8, 10, 12, 14, 16], [36,40,44,48,54,58,62]);
})(globalThis);
