// Aturan Air Ngalir. Tiap petak berisi pipa yang bisa diputar; semua rumah harus tersambung ke toren.
(function (root) {
'use strict';
const { Dasar, clamp } = root.Alat, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0]; // arah: 0 atas, 1 kanan, 2 bawah, 3 kiri
const LEVELS = [
  { title: 'Air mati lagi', boards: [[3, 3], [3, 3]], time: 90, hint: 'Ketuk pipa untuk memutarnya.' },
  { title: 'Gang sebelah', boards: [[3, 4], [3, 4]], time: 105, hint: 'Mulai dari toren, lalu ikuti alirannya.' },
  { title: 'Simpang banyak', boards: [[4, 4], [4, 4]], time: 135, hint: 'Pipa di tepi tidak boleh menghadap keluar.' },
  { title: 'Pipa karatan', boards: [[4, 5], [4, 5]], time: 155, rust: 0.2, hint: 'Yang karatan tidak bisa diputar, tapi arahnya sudah benar.' },
  { title: 'Kampung bawah', boards: [[4, 4], [5, 5]], time: 160, rust: 0.1, hint: 'Kerjakan pojok dulu, pilihannya paling sedikit.' },
  { title: 'Musim kemarau', boards: [[4, 5], [5, 5]], time: 150, rust: 0.1, hint: 'Waktunya lebih sempit.' },
  { title: 'Sekampung mau mandi', boards: [[5, 5], [5, 6]], time: 185, rust: 0.08, hint: 'Dua papan besar sebelum azan.' },
];
const HARIAN = { boards: [[3, 3], [3, 4], [4, 4], [4, 5], [5, 5], [5, 6]], time: 120, rust: 0.08 };
const putar = (m, n = 1) => { for (; n > 0; n--) m = ((m << 1) | (m >> 3)) & 15; return m; }, bits = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1) + (m >> 3 & 1);

class Game extends Dasar {
  constructor(opts) { super(opts, LEVELS, HARIAN); this.lives = null; this.solved = 0; this.wait = 0; this.cursor = null; this.keys = false; this.build(); }
  build() {
    const B = this.level.boards, [w, h] = B[Math.min(this.solved, B.length - 1)]; this.w = w; this.h = h; this.src = Math.floor(this.rnd() * w); this.boardT = 0; const m = Array(w * h).fill(0), open = [this.src], seen = new Set(open);
    while (open.length) { // pohon acak yang menyentuh semua petak: pasti ada jawabannya
      const k = this.rnd() < 0.55 ? open.length - 1 : Math.floor(this.rnd() * open.length), i = open[k], ways = [0, 1, 2, 3].filter(d => { const j = this.next(i, d); return j >= 0 && !seen.has(j); }); if (!ways.length || bits(m[i]) >= 3) { open.splice(k, 1); if (!open.length && seen.size < m.length) { for (const s of seen) if ([0, 1, 2, 3].some(d => { const j = this.next(s, d); return j >= 0 && !seen.has(j); })) { const d = [0, 1, 2, 3].find(d => { const j = this.next(s, d); return j >= 0 && !seen.has(j); }), j = this.next(s, d); m[s] |= 1 << d; m[j] |= 1 << (d + 2) % 4; seen.add(j); open.push(j); break; } } continue; }
      const d = this.pick(ways), j = this.next(i, d); m[i] |= 1 << d; m[j] |= 1 << (d + 2) % 4; seen.add(j); open.push(j);
    }
    this.cells = m.map((ans, i) => { const rust = this.rnd() < (this.level.rust || 0), house = bits(ans) === 1 && i !== this.src, turn = rust ? 0 : 1 + Math.floor(this.rnd() * 3); return { ans, m: putar(ans, turn), rust, house, spin: 0, wet: -1, who: Math.floor(this.rnd() * 6) }; }); this.houses = this.cells.filter(c => c.house).length; this.flow(); if (this.done) { const i = this.cells.findIndex(c => !c.rust); this.cells[i].m = putar(this.cells[i].m); this.flow(); } this.cursor = this.src;
  }
  next(i, d) { const x = i % this.w + DX[d], y = Math.floor(i / this.w) + DY[d]; return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : y * this.w + x; }
  flow() { // air mengalir dari toren lewat ujung pipa yang saling bertemu; wet = jarak dari toren
    for (const c of this.cells) c.wet = -1; const q = [this.src]; this.cells[this.src].wet = 0; for (let k = 0; k < q.length; k++) for (let d = 0; d < 4; d++) { const c = this.cells[q[k]], j = this.next(q[k], d); if (j >= 0 && c.m >> d & 1 && this.cells[j].m >> (d + 2) % 4 & 1 && this.cells[j].wet < 0) { this.cells[j].wet = c.wet + 1; q.push(j); } }
    this.lit = this.cells.filter(c => c.house && c.wet >= 0).length; this.done = this.lit === this.houses;
  }
  turn(i) {
    const c = this.cells[i]; if (!c || this.state !== 'play' || this.wait > 0) return false; if (c.rust) { this.emit('karat', { i }); return false; } const was = this.lit; c.m = putar(c.m); c.spin++; this.flow(); this.emit('putar', { i }); if (this.lit > was) this.emit('rumah', { n: this.lit });
    if (this.done) { const f = clamp(1.25 - this.boardT / (this.cells.length * 2.4), 0, 1), n = this.houses * 50 + Math.round(this.houses * 50 * f); this.hits += this.houses; this.score += n; this.solved++; this.emit('ngalir', { n }); if (!this.daily && this.solved >= this.level.boards.length) this.finish('win', 'cukup'); else this.wait = 1.5; } return true;
  }
  point(type, p, view) { if (type !== 'down') return; this.keys = false; const i = view.pick(p); if (i != null) this.turn(i); }
  key(code, down, repeat) { const d = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(code); if (d >= 0) { if (down) { this.keys = true; const j = this.next(this.cursor, d); if (j >= 0) this.cursor = j; } return true; } if (code !== 'Space' && code !== 'Enter') return false; if (down && !repeat) { this.keys = true; this.turn(this.cursor); } return true; }
  step(dt) { if (this.clock(dt)) return; if (this.wait > 0) { if (!this.calm) this.time = Math.min(this.level.time, this.time + dt); if ((this.wait -= dt) <= 0) { this.build(); this.emit('papan', {}); } } else this.boardT += dt; }
  stars() { const f = this.time / this.level.time; return this.state !== 'win' || this.daily ? 0 : f >= 0.35 ? 3 : f >= 0.12 ? 2 : 1; }
}
const SKILL = { jago: { gap: 0.55, err: 0 }, biasa: { gap: 1.15, err: 0.08 }, ceroboh: { gap: 2, err: 0.25 } };
function pilot(g, dt, skill = SKILL.biasa) { g.pilotT = (g.pilotT ?? 0.6) - dt; if (g.pilotT > 0 || g.state !== 'play' || g.wait > 0) return; const free = g.cells.map((c, i) => i).filter(i => !g.cells[i].rust), bad = free.filter(i => g.cells[i].m !== g.cells[i].ans); if (!bad.length) return; const slip = g.rnd() < skill.err, i = slip ? g.pick(free) : g.pilotI != null && bad.includes(g.pilotI) ? g.pilotI : bad[0]; g.pilotT = (i === g.pilotI ? 0.22 : skill.gap) * (0.7 + g.rnd() * 0.6); g.pilotI = i; g.turn(i); }
root.Sim = { Game, LEVELS, SKILL, pilot, putar, bits, DX, DY };
})(globalThis);
