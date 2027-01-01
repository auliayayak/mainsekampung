(function (root) {
'use strict';
class Game extends Alat.Babak {
  atur() { this.cols = 3; this.pesan(); }
  pesan() {
    const n = 2 + Math.floor((this.rank + 1) / 2);
    this.resep = Array.from({ length: n }, () => this.pick([0, 1, 2]));
    this.lapis = 0; this.wait = 1.2 + n * .38; this.lihat = true;
  }
  update() {
    if (this.wait) return;
    if (this.selesai) { this.selesai = false; this.pesan(); }
    else this.lihat = false;
  }
  aksi(i) {
    if (i !== this.resep[this.lapis]) {
      this.salah(500, 545); this.lapis = 0; this.lihat = true; this.wait = 2.6;
      return;
    }
    this.emit('isi'); this.wait = .18;
    if (++this.lapis === this.resep.length) {
      this.selesai = true; this.wait = .85; this.berhasil(500, 430);
    }
  }
  saran() { return this.resep[this.lapis]; }
}
root.Sim = Alat.babak(Game, [3, 4, 5, 6, 7, 8, 9], [38,40,48,56,65,78,86]);
})(globalThis);
