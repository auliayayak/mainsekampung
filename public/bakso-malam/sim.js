// Aturan Bakso Malam. Tiga pembeli, dua panci rebus, satu mangkuk, delapan bahan.
(function (root) {
'use strict';
const { Dasar, clamp } = root.Alat;
const BAHAN = [
  { id: 'mi', name: 'Mi', boil: true }, { id: 'bihun', name: 'Bihun', boil: true }, { id: 'halus', name: 'Bakso', many: true }, { id: 'urat', name: 'Urat', many: true },
  { id: 'tahu', name: 'Tahu' }, { id: 'pangsit', name: 'Pangsit' }, { id: 'sawi', name: 'Sawi' }, { id: 'sambal', name: 'Sambal' },
];
const READY = 2, SOFT = 7, SLOTS = [175, 500, 825];
const LEVELS = [
  { title: 'Gerobak baru', goal: 5, time: 90, patience: 34, gap: 3.2, items: ['mi', 'halus', 'sawi'], extra: 1, max: 2, hint: 'Sajikan 5 mangkuk.' },
  { title: 'Ada yang minta urat', goal: 7, time: 95, patience: 30, gap: 2.8, items: ['mi', 'halus', 'urat', 'sawi', 'sambal'], extra: 1, max: 2, hint: 'Hitung baksonya baik-baik.' },
  { title: 'Bihun juga ada', goal: 8, time: 95, patience: 28, gap: 2.4, items: ['mi', 'bihun', 'halus', 'urat', 'tahu', 'sawi'], extra: 2, max: 2, hint: 'Dua panci, dua jenis mi.' },
  { title: 'Malam gerimis', goal: 9, time: 95, patience: 28, gap: 2, items: ['mi', 'bihun', 'halus', 'urat', 'tahu', 'pangsit', 'sambal'], extra: 2, max: 3, hint: 'Semua orang ingin yang hangat.' },
  { title: 'Bubaran pengajian', goal: 11, time: 100, patience: 27, gap: 1.2, items: ['mi', 'bihun', 'halus', 'urat', 'tahu', 'pangsit', 'sawi', 'sambal'], extra: 2, max: 3, hint: 'Antrean tidak putus.' },
  { title: 'Malam Minggu', goal: 13, time: 105, patience: 24, gap: 0.9, items: ['mi', 'bihun', 'halus', 'urat', 'tahu', 'pangsit', 'sawi', 'sambal'], extra: 3, max: 3, hint: 'Rebus duluan sebelum dipesan.' },
  { title: 'Final piala kampung', goal: 15, time: 110, patience: 21, gap: 0.6, items: ['mi', 'bihun', 'halus', 'urat', 'tahu', 'pangsit', 'sawi', 'sambal'], extra: 3, max: 3, hint: 'Semua pesan sebelum bola ditendang.' },
];
const HARIAN = { goal: 0, time: 120, patience: 26, gap: 1.6, items: BAHAN.map(b => b.id), extra: 2, max: 3 };
const KEYS = { Digit1: 'mi', Digit2: 'bihun', Digit3: 'halus', Digit4: 'urat', Digit5: 'tahu', Digit6: 'pangsit', Digit7: 'sawi', Digit8: 'sambal' };

class Game extends Dasar {
  constructor(opts) { super(opts, LEVELS, HARIAN); this.queue = [null, null, null]; this.pots = [null, null]; this.bowl = {}; this.nextT = 0.3; this.guest = Math.floor(this.rnd() * root.Alat.JUMLAH_WARGA); }
  get count() { return Object.values(this.bowl).reduce((a, b) => a + b, 0); }

  order() {
    const L = this.level, can = id => L.items.includes(id), o = {}, noodles = ['mi', 'bihun'].filter(can), hard = this.daily ? Math.min(3, 1 + Math.floor(this.t / 40)) : L.extra;
    if (this.rnd() < 0.86) o[this.pick(noodles)] = 1;
    const balls = ['halus', 'urat'].filter(can), first = this.pick(balls); o[first] = 1 + Math.floor(this.rnd() * L.max); if (balls.length > 1 && hard > 1 && this.rnd() < 0.35) o[balls.find(b => b !== first)] = 1;
    const rest = ['tahu', 'pangsit', 'sawi', 'sambal'].filter(can); for (let i = Math.floor(this.rnd() * (hard + 1)); i > 0 && rest.length; i--) o[rest.splice(Math.floor(this.rnd() * rest.length), 1)[0]] = 1;
    return o;
  }
  add(id) { // satu bahan ke mangkuk, mi dan bihun lewat panci
    const b = BAHAN.find(x => x.id === id); if (!b || this.state !== 'play') return false;
    if (b.boil) { const i = this.pots.indexOf(null); if (i < 0) { this.emit('penuh', { id }); return false; } this.pots[i] = { id, t: 0 }; this.emit('rebus', { pot: i, id }); return true; }
    const n = this.bowl[id] || 0; if (n >= (b.many ? 3 : 1)) { this.emit('penuh', { id }); return false; } this.bowl[id] = n + 1; this.emit('isi', { id }); return true;
  }
  lift(i) { // angkat mi dari panci
    const p = this.pots[i]; if (!p || this.state !== 'play') return false; if (p.t < READY) { this.emit('mentah', { pot: i }); return false; }
    if (p.t > SOFT) { this.pots[i] = null; this.emit('lembek', { pot: i }); return false; } if (this.bowl[p.id]) { this.emit('penuh', { id: p.id }); return false; }
    this.bowl[p.id] = 1; this.pots[i] = null; this.emit('angkat', { pot: i, id: p.id }); return true;
  }
  dump() { if (!this.count) return false; this.bowl = {}; this.emit('buang', {}); return true; }
  match(c) { const ids = new Set([...Object.keys(c.order), ...Object.keys(this.bowl)]); return [...ids].every(id => (c.order[id] || 0) === (this.bowl[id] || 0)); }
  serve(i) {
    const c = this.queue[i]; if (!c || c.gone || this.state !== 'play' || !this.count) return false;
    if (!this.match(c)) { c.left = Math.max(0.5, c.left - c.max * 0.18); c.shake = 0.5; this.combo = 0; this.emit('salah', { slot: i }); return false; }
    this.combo++; this.hits++; const n = 100 + Math.round(clamp(c.left / c.max, 0, 1) * 50) + Math.min(50, (this.combo - 1) * 10); this.score += n; this.bowl = {}; c.gone = 0.01; c.happy = true; this.emit('saji', { slot: i, n, combo: this.combo });
    if (!this.daily && this.hits >= this.level.goal) this.finish('win', 'cukup'); return true;
  }

  /* kendali: layar memberi tahu benda apa yang disentuh lewat view.pick */
  point(type, p, view) { if (type !== 'down') return; const t = view.pick(p); if (!t) return; if (t.kind === 'bahan') this.add(t.id); else if (t.kind === 'panci') this.lift(t.i); else if (t.kind === 'mangkuk') this.dump(); else this.serve(t.i); }
  key(code, down, repeat) {
    const did = KEYS[code] ? () => this.add(KEYS[code]) : { KeyQ: () => this.lift(0), KeyE: () => this.lift(1), KeyA: () => this.serve(0), KeyS: () => this.serve(1), KeyD: () => this.serve(2), Backspace: () => this.dump() }[code]; if (!did) return false; if (down && !repeat) did(); return true;
  }

  step(dt) {
    const over = this.clock(dt); for (const [i, c] of this.queue.entries()) if (c) { c.age += dt; c.shake = Math.max(0, (c.shake || 0) - dt); if (c.gone) { c.gone += dt; if (c.gone > 0.7) this.queue[i] = null; } } if (over) return;
    for (const [i, p] of this.pots.entries()) if (p) { const was = p.t; p.t += dt; if (was < READY && p.t >= READY) this.emit('matang', { pot: i }); if (was < SOFT && p.t >= SOFT) this.emit('kelembekan', { pot: i }); }
    if ((this.nextT -= dt) <= 0) {
      const i = [1, 0, 2].find(i => !this.queue[i]); this.nextT = this.level.gap * (0.7 + this.rnd() * 0.6) * (this.daily ? Math.max(0.5, 1.2 - this.t / 130) : 1);
      if (i != null && !(this.calm && this.queue.some(Boolean))) { const max = this.level.patience * (this.daily ? Math.max(0.62, 1 - this.t / 300) : 1); this.queue[i] = { who: this.guest++ % root.Alat.JUMLAH_WARGA, order: this.calm ? { mi: 1, halus: 2 } : this.order(), left: max, max, age: 0 }; this.emit('datang', { slot: i }); }
    }
    if (!this.calm) for (const [i, c] of this.queue.entries()) if (c && !c.gone && (c.left -= dt) <= 0) { c.gone = 0.01; c.happy = false; this.emit('pergi', { slot: i }); this.hurt('pergi'); if (this.state !== 'play') return; }
  }
}

const SKILL = { jago: { gap: 0.32, err: 0 }, biasa: { gap: 0.6, err: 0.02 }, ceroboh: { gap: 0.95, err: 0.08 } };
function pilot(g, dt, skill = SKILL.biasa) {
  g.pilotT = (g.pilotT ?? 0.6) - dt; if (g.pilotT > 0 || g.state !== 'play') return; g.pilotT = skill.gap * (0.7 + g.rnd() * 0.6);
  if (g.rnd() < skill.err) { g.add(g.pick(['halus', 'urat', 'tahu', 'sawi'])); return; }
  const soft = g.pots.findIndex(p => p && p.t > SOFT); if (soft >= 0) { g.lift(soft); return; }
  const live = g.queue.map((c, i) => ({ c, i })).filter(o => o.c && !o.c.gone).sort((a, b) => a.c.left - b.c.left); if (!live.length) return;
  const fits = o => Object.entries(g.bowl).every(([id, n]) => (o.c.order[id] || 0) >= n), t = live.find(fits); if (!t) { g.dump(); return; }
  for (const o of live) { const n = ['mi', 'bihun'].find(id => o.c.order[id] && !(o === t && g.bowl[id])); if (n && !g.pots.some(p => p && p.id === n) && g.pots.includes(null)) { g.add(n); return; } }
  const need = Object.keys(t.c.order).find(id => id !== 'mi' && id !== 'bihun' && (g.bowl[id] || 0) < t.c.order[id]); if (need) { g.add(need); return; }
  if (g.match(t.c)) { g.serve(t.i); return; } const p = g.pots.findIndex(p => p && t.c.order[p.id] && !g.bowl[p.id] && p.t >= READY); if (p >= 0) g.lift(p);
}
root.Sim = { Game, LEVELS, SKILL, pilot, BAHAN, READY, SOFT, SLOTS };
})(globalThis);
