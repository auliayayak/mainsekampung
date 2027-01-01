(function (root) {
'use strict';
class Game extends Alat.Babak {
  atur() {
    this.santai = true; this.cy = 660; this.deal();
  }
  deal() {
    const pairs = [3, 4, 6, 8, 6, 8, 10][this.rank];
    this.cols = pairs === 3 ? 3 : 4; this.rows = pairs * 2 / this.cols;
    this.size = Math.min(920 / this.cols, 1000 / this.rows);
    this.cards = Array.from({ length: pairs * 2 }, (_, i) => i % pairs);
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(this.rnd() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
    this.open = []; this.known = []; this.wait = .25;
  }
  indeks(p) { return this.petak(p); }
  aksi(i) {
    if (this.cards[i] < 0 || this.open.includes(i)) return;
    this.open.push(i); this.known[i] = this.cards[i]; this.emit('balik');
    if (this.open.length < 2) return;
    this.match = this.cards[this.open[0]] === this.cards[i];
    this.wait = this.match ? .42 : .78;
    if (this.match) this.berhasil(...this.pusat(i));
  }
  update() {
    if (this.wait || this.open.length !== 2) return;
    if (this.match) for (const i of this.open) this.cards[i] = -1;
    this.open = [];
    if (this.cards.every(v => v < 0)) this.deal();
  }
  saran() {
    const a = this.open[0], pilih = this.cards.map((_, i) => i).filter(i => i !== a && this.cards[i] >= 0);
    return pilih.find(i => this.known[i] != null && (a != null ? this.known[i] === this.known[a] :
      pilih.some(j => i !== j && this.known[j] === this.known[i]))) ?? pilih.find(i => this.known[i] == null) ?? pilih[0];
  }
}
root.Sim = Alat.babak(Game, [3, 4, 6, 8, 12, 16, 20], [40,40,45,48,62,78,85]);
})(globalThis);
