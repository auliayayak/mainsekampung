(function (root) {
'use strict';
class Game extends Alat.Babak {
  atur() {
    this.cols = this.rows = 3; this.size = 308; this.cy = 692;
    this.baru();
  }
  baru() {
    const old = this.hama;
    do this.hama = Math.floor(this.rnd() * 9); while (this.hama === old);
    this.kupu = (this.hama + 1 + Math.floor(this.rnd() * 8)) % 9;
    this.sisa = this.batas = 1.85 - this.rank * .2;
  }
  indeks(p) { return this.petak(p); }
  aksi(i) {
    if (i === this.hama) this.berhasil(...this.pusat(i));
    else this.salah(...this.pusat(i));
    this.wait = .27;
  }
  update(dt) {
    if (this.wait) { this.ganti = true; return; }
    if (this.ganti) { this.ganti = false; this.baru(); }
    if (!this.calm && (this.sisa -= dt) <= 0) { this.salah(...this.pusat(this.hama)); this.baru(); }
  }
  saran() { return this.hama; }
}
root.Sim = Alat.babak(Game, [8, 11, 14, 17, 20, 23, 26], 40);
})(globalThis);
