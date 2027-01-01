(function (root) {
'use strict';
class Game extends Alat.Babak {
  atur() {
    this.santai = true; this.cols = this.rows = this.rank < 2 ? 4 : 5;
    this.cy = 680; this.size = 940 / this.cols;
    this.pos = this.cols * (this.rows - 1); this.peta();
  }
  tetangga(i) {
    return [-1, 1, this.cols, -this.cols].map(d => this.arah(i, d)).filter(j => i !== j && !this.pagar.has(j));
  }
  peta() {
    // Telusuri jalan dari kurir. Alamat hanya dipilih dari petak yang bisa dicapai.
    this.pagar = new Set();
    for (let i = 0; i < this.cols * this.rows; i++) if (i !== this.pos && this.rnd() < .12 + this.rank * .022) this.pagar.add(i);
    let jauh = [];
    while (!jauh.length) {
      this.asal = new Map([[this.pos, null]]);
      for (const i of this.asal.keys()) for (const j of this.tetangga(i)) {
        if (!this.asal.has(j)) { this.asal.set(j, i); if (i !== this.pos && this.asal.get(i) !== this.pos) jauh.push(j); }
      }
      if (!jauh.length) this.pagar.clear();
    }
    this.tujuan = this.pick(jauh.slice(Math.floor(jauh.length / 2)));
  }
  indeks(p) { return this.petak(p); }
  langkah(d) { this.pilih(this.arah(this.pos, d)); }
  aksi(i) {
    if (!this.tetangga(this.pos).includes(i)) return;
    this.emit('jalan', { from: this.pos }); this.pos = i; this.wait = .14;
    if (i === this.tujuan) {
      this.berhasil(...this.pusat(i)); this.wait = .55; this.peta();
    }
  }
  saran() {
    let i = this.tujuan;
    if (!this.asal.has(this.pos)) return;
    while (this.asal.get(i) !== this.pos) {
      i = this.asal.get(i);
      if (i == null) return this.asal.get(this.pos);
    }
    return i;
  }
}
root.Sim = Alat.babak(Game, [2, 3, 4, 5, 6, 7, 8], [42,44,50,58,64,72,80]);
})(globalThis);
