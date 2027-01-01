(function (root) {
'use strict';
class Game extends Alat.Babak {
  atur() {
    this.cols = this.rank < 2 ? 3 : 4;
    this.sate = Array.from({ length: this.cols }, (_, i) => ({ panas: .7 - i * .36, balik: false }));
  }
  pusat(i) { return [500 + (i - (this.cols - 1) / 2) * 920 / this.cols, 700]; }
  ganti(s) { s.panas = -.3 * this.rnd(); s.balik = false; }
  aksi(i) {
    const s = this.sate[i];
    if (s.panas < 1) { this.salah(...this.pusat(i)); this.ganti(s); }
    else if (!s.balik) { s.balik = true; s.panas = 0; this.emit('balik'); }
    else { this.berhasil(...this.pusat(i)); this.ganti(s); }
    this.wait = .14;
  }
  update(dt) {
    for (const [i, s] of this.sate.entries()) {
      s.panas += dt * (.42 + this.rank * .052);
      if (this.calm) s.panas = Math.min(s.panas, 1.25);
      if (s.panas > 1.78) { this.salah(...this.pusat(i)); this.ganti(s); if (this.diam) return; }
    }
  }
  saran() {
    if (this.calm) {
      const i = this.sate.findIndex(s => s.balik);
      if (i >= 0) return this.sate[i].panas >= 1 ? i : undefined;
    }
    const max = Math.max(...this.sate.map(s => s.panas));
    if (max >= 1) return this.sate.findIndex(s => s.panas === max);
  }
}
root.Sim = Alat.babak(Game, [5, 8, 11, 14, 17, 20, 23], 45);
})(globalThis);
