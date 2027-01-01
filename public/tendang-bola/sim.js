(function (root) {
'use strict';
class Game extends Alat.Babak {
  atur() {
    this.cols = 3; this.rows = 2; this.cy = 493; this.size = 290;
    this.fase = 0; this.baru();
  }
  baru() {
    this.target = this.pick([0, 1, 2, 3, 4, 5]);
    this.bola = null;
  }
  get kiper() { return 500 + 325 * Math.sin(this.fase); }
  get lebar() { return 132 + this.rank * 8; }
  indeks(p) { return this.petak(p); }
  aksi(i) {
    this.bola = i; this.wait = .58;
    this.emit('tendang');
  }
  update(dt) {
    this.fase += dt * (this.calm ? .8 : 1.23 + this.rank * .22);
    if (this.bola == null || this.wait) return;
    const [x, y] = this.pusat(this.bola);
    if (this.bola === this.target && Math.abs(x - this.kiper) > this.lebar) this.berhasil(x, y);
    else this.salah(x, y);
    this.baru();
  }
  saran() {
    const x = this.pusat(this.target)[0], nanti = this.fase + .59 * (this.calm ? .8 : 1.23 + this.rank * .22);
    if (Math.abs(x - 500 - 325 * Math.sin(nanti)) > this.lebar + 35) return this.target;
  }
}
root.Sim = Alat.babak(Game, [4, 6, 8, 10, 12, 14, 16], [32,35,40,44,48,52,56]);
})(globalThis);
