(function (root) {
'use strict';
class Game extends Alat.Babak {
  atur() {
    this.cols = 2; this.queue = [0, 1, 0, 1]; this.wait = .22;
  }
  langkah(d) { if (Math.abs(d) === 1) this.pilih(d > 0 ? 1 : 0); }
  aksi(i) {
    if (i !== this.queue[0]) { this.salah(500, 880); this.wait = .52; return; }
    this.queue.shift();
    this.queue.push(this.rnd() < .12 + this.rank * .06 ? this.queue[2] : 1 - this.queue[2]);
    this.wait = .26; this.berhasil(340, 600);
  }
  saran() { return this.queue[0]; }
}
root.Sim = Alat.babak(Game, [12, 16, 20, 24, 28, 32, 36], [22,23,24,25,26,27,28]);
})(globalThis);
