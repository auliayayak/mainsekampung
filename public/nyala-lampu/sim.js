(function (root) {
'use strict';
class Game extends Alat.Babak {
  atur() {
    this.santai = true; this.cols = this.rows = 3; this.size = 296; this.cy = 665;
    this.acak();
  }
  sakelar(i) {
    this.lampu[i] = !this.lampu[i];
    for (const d of [-1, 1, -3, 3]) {
      const j = this.arah(i, d);
      if (i !== j) this.lampu[j] = !this.lampu[j];
    }
    this.sisa.has(i) ? this.sisa.delete(i) : this.sisa.add(i);
  }
  acak() {
    // Semua langkah bisa dibalik. Mengacak dari keadaan menang menjamin solusi.
    this.lampu = Array(9).fill(true); this.sisa = new Set();
    const n = 1 + Math.floor((this.rank + 1) / 2);
    while (this.sisa.size < n) {
      const i = Math.floor(this.rnd() * 9);
      if (!this.sisa.has(i)) this.sakelar(i);
    }
    this.wait = .24;
  }
  aksi(i) {
    this.sakelar(i); this.emit('saklar'); this.wait = .18;
    if (this.lampu.every(Boolean)) { this.berhasil(...this.pusat(i)); this.wait = .95; }
  }
  indeks(p) { return this.petak(p); }
  update() { if (!this.wait && !this.sisa.size) this.acak(); }
  saran() { return this.sisa.values().next().value; }
}
root.Sim = Alat.babak(Game, [2, 3, 3, 4, 4, 5, 5], [45,50,60,70,82,94,110]);
})(globalThis);
