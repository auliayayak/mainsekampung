// Aturan Kembalian. Satu pembeli di depan, belanjaan dan uangnya terlihat; susun uang kembali yang pas.
(function (root) {
'use strict';
const { Dasar, clamp } = root.Alat;
const UANG = [500, 1000, 2000, 5000, 10000, 20000], BARANG = [
  { id: 'permen', name: 'Permen', p: 500 }, { id: 'kerupuk', name: 'Kerupuk', p: 1000 }, { id: 'pisang', name: 'Pisang goreng', p: 1500 }, { id: 'kopi', name: 'Kopi', p: 2000 }, { id: 'telur', name: 'Telur', p: 2500 },
  { id: 'esteh', name: 'Es teh', p: 3000 }, { id: 'mi', name: 'Mi', p: 3500 }, { id: 'sabun', name: 'Sabun', p: 4500 }, { id: 'gula', name: 'Gula', p: 8000 }, { id: 'beras', name: 'Beras', p: 13500 },
];
const LEVELS = [
  { title: 'Jaga warung sebentar', goal: 5, time: 90, patience: 30, items: 1, from: [3, 7], pay: [5000], total: true, hint: 'Harga dikurangkan dari uangnya.' },
  { title: 'Ibu pergi arisan', goal: 7, time: 100, patience: 26, items: 1, from: [0, 7], pay: [5000, 10000], total: true, hint: 'Pecahan besar dulu, lebih cepat.' },
  { title: 'Belanja dua barang', goal: 7, time: 100, patience: 25, items: 2, from: [0, 7], pay: [10000], total: true, hint: 'Jumlahnya masih dituliskan.' },
  { title: 'Kalkulator rusak', goal: 7, time: 105, patience: 26, items: 2, from: [0, 7], pay: [10000, 20000], total: false, hint: 'Sekarang jumlahkan sendiri.' },
  { title: 'Tanggal muda', goal: 8, time: 110, patience: 24, items: 2, from: [1, 9], pay: [20000, 50000], total: false, hint: 'Uangnya besar-besar.' },
  { title: 'Sabtu paling ramai', goal: 9, time: 115, patience: 22, items: 3, from: [0, 8], pay: [20000, 50000], total: false, hint: 'Tiga barang sekali belanja.' },
  { title: 'Uang aneh-aneh', goal: 10, time: 120, patience: 21, items: 3, from: [0, 9], pay: [20000, 50000], total: false, odd: true, hint: 'Ada yang menambah receh supaya kembaliannya bulat.' },
];
const HARIAN = { goal: 0, time: 120, patience: 26, items: 1, from: [0, 7], pay: [5000, 10000], total: false };

class Game extends Dasar {
  constructor(opts) { super(opts, LEVELS, HARIAN); this.guest = Math.floor(this.rnd() * root.Alat.JUMLAH_WARGA); this.line = Array.from({ length: 3 }, () => this.make()); this.now = null; this.nextT = 0.4; this.tray = []; }
  get sum() { return this.tray.reduce((a, b) => a + b, 0); }
  make() {
    const L = this.level, wave = this.daily ? Math.floor(this.t / 24) : 0, k = this.daily ? Math.min(3, 1 + Math.floor((wave + 1) / 2)) : L.items, count = this.calm ? 1 : k === 1 ? 1 : k - (this.rnd() < 0.3 ? 1 : 0), items = []; for (let i = 0; i < count; i++) items.push(L.from[0] + Math.floor(this.rnd() * ((this.daily && wave > 2 ? 9 : L.from[1]) - L.from[0] + 1)));
    const total = items.reduce((a, i) => a + BARANG[i].p, 0), pays = (this.daily && wave > 1 ? [10000, 20000, 50000] : L.pay).filter(p => p > total); let pay = pays.length ? this.pick(pays) : [5000, 10000, 20000, 50000, 100000].find(p => p > total);
    if ((L.odd || (this.daily && wave > 3)) && this.rnd() < 0.4 && total % 5000) { const extra = total % 5000; if (extra <= 3000) pay += extra; } return { who: this.guest++ % root.Alat.JUMLAH_WARGA, items, total, pay, change: pay - total, left: L.patience, max: L.patience, age: 0 };
  }
  add(n) { if (this.state !== 'play' || !this.now || this.now.gone) return false; if (this.tray.length >= 12) { this.emit('penuh', {}); return false; } this.tray.push(n); this.emit('uang', { n, i: this.tray.length }); return true; }
  undo() { if (!this.tray.length || this.state !== 'play') return false; const n = this.tray.pop(); this.emit('ambil', { n }); return true; }
  give() {
    const c = this.now; if (!c || c.gone || this.state !== 'play' || !this.tray.length) return false; const d = this.sum - c.change; if (d) { c.left = Math.max(0.5, c.left - c.max * 0.16); c.shake = 0.5; this.combo = 0; this.emit('salah', { lebih: d > 0 }); return false; }
    this.combo++; this.hits++; const n = 100 + Math.round(50 * clamp(c.left / c.max, 0, 1)) + Math.min(50, (this.combo - 1) * 10); this.score += n; this.tray = []; c.gone = 0.01; c.happy = true; this.nextT = 0.55; this.emit('pas', { n, combo: this.combo }); if (!this.daily && this.hits >= this.level.goal) this.finish('win', 'cukup'); return true;
  }
  point(type, p, view) { if (type !== 'down') return; const t = view.pick(p); if (!t) return; if (t.kind === 'uang') this.add(t.n); else if (t.kind === 'baki') this.undo(); else this.give(); }
  key(code, down, repeat) { const i = 'Digit1 Digit2 Digit3 Digit4 Digit5 Digit6'.split(' ').indexOf(code), did = i >= 0 ? () => this.add(UANG[i]) : code === 'Enter' || code === 'Space' ? () => this.give() : code === 'Backspace' ? () => this.undo() : null; if (!did) return false; if (down && !repeat) did(); return true; }
  step(dt) {
    const over = this.clock(dt), c = this.now; if (c) { c.age += dt; c.shake = Math.max(0, (c.shake || 0) - dt); if (c.gone) c.gone += dt; } if (over) return;
    if (!c || c.gone) { if ((this.nextT -= dt) <= 0) { this.now = this.line.shift(); this.now.max = this.now.left = this.level.patience * (this.daily ? Math.max(0.6, 1 - this.t / 330) : 1); this.line.push(this.make()); this.emit('datang', {}); } return; }
    if (!this.calm && (c.left -= dt) <= 0) { c.gone = 0.01; c.happy = false; this.tray = []; this.nextT = 0.55; this.emit('pergi', {}); this.hurt('pergi'); }
  }
}
const SKILL = { jago: { gap: 0.28, think: 0.9, err: 0 }, biasa: { gap: 0.5, think: 3, err: 0.05 }, ceroboh: { gap: 0.8, think: 5.5, err: 0.16 } };
function pilot(g, dt, skill = SKILL.biasa) {
  const c = g.now; if (!c || c.gone || g.state !== 'play') return; if (g.pilotFor !== c) { g.pilotFor = c; g.pilotT = skill.think * (0.6 + c.items.length * 0.4) * (0.7 + g.rnd() * 0.6); g.aimed = c.change + (g.rnd() < skill.err * c.items.length ? g.pick([-1000, -500, 500, 1000]) : 0); if (g.aimed <= 0) g.aimed = c.change; }
  g.pilotT -= dt; if (g.pilotT > 0) return; g.pilotT = skill.gap * (0.7 + g.rnd() * 0.6); const rest = g.aimed - g.sum; if (rest === 0) { if (!g.give()) { g.aimed = c.change; g.pilotT = skill.think * 0.7; } } else if (rest < 0) g.undo(); else { const n = [...UANG].reverse().find(n => n <= rest); if (n) g.add(n); else g.undo(); }
}
root.Sim = { Game, LEVELS, SKILL, pilot, UANG, BARANG };
})(globalThis);
