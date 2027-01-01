// Aturan Panjat Pinang. Warga berayun di tali; lepaskan tepat di atas pundak yang paling atas.
(function (root) {
'use strict';
const { Dasar, clamp } = root.Alat, POLE = 500, TINGGI = 92, PAS = 19, LEBAR = 74, BATAS = 165, AYUN = 300, JATUH = 0.36, TIAP = 5;
const LEVELS = [
  { title: 'Lomba RT', goal: 7, w: 1.65, w1: 1.9, wind: 0, hint: 'Susun 7 warga sampai hadiah.' },
  { title: 'Batangnya licin', goal: 9, w: 1.85, w1: 2.15, wind: 0, hint: 'Kalau miring, jatuhkan ke sisi sebaliknya.' },
  { title: 'Hadiah kipas angin', goal: 11, w: 2, w1: 2.4, wind: 0, hint: 'Pas di tengah membuat susunan tegak lagi.' },
  { title: 'Angin sore', goal: 12, w: 2, w1: 2.45, wind: 42, hint: 'Angin mendorong yang sedang jatuh. Lihat umbul-umbulnya.' },
  { title: 'Oli dan sabun', goal: 14, w: 2.2, w1: 2.7, wind: 0, tol: 0.86, hint: 'Pundaknya ikut licin.' },
  { title: 'Lawan RT sebelah', goal: 16, w: 2.3, w1: 2.95, wind: 34, hint: 'Ayunannya makin cepat ke atas.' },
  { title: 'Puncak tujuh belasan', goal: 20, w: 2.3, w1: 3.2, wind: 46, hint: 'Dua puluh warga, satu sepeda.' },
];
const HARIAN = { goal: 0, time: 120, w: 1.9, w1: 3.5, wind: 24 };

class Game extends Dasar {
  constructor(opts) { super(opts, LEVELS, HARIAN); this.stack = [{ x: POLE, who: 2, t: 9 }]; this.guest = Math.floor(this.rnd() * root.Alat.JUMLAH_WARGA); this.fallers = []; this.phase = this.rnd() * 6.283; this.air = null; this.ready = 0.3; this.wind = 0; this.blow(); this.hang = this.guest++ % root.Alat.JUMLAH_WARGA; }
  get n() { return this.stack.length - 1; } get top() { return this.stack[this.stack.length - 1]; } get lean() { return (this.top.x - POLE) / BATAS; }
  get tol() { return LEBAR * (this.level.tol || 1); }
  sway(i) { return Math.sin(this.t * 1.9) * Math.abs(this.lean) * 30 * (i / Math.max(4, this.stack.length)); }
  get topX() { return this.top.x + this.sway(this.stack.length - 1); }
  get swingX() { return POLE + Math.sin(this.phase) * AYUN; }
  get speed() { const L = this.level, f = this.daily ? clamp(this.n / 38, 0, 1) : this.n / L.goal; return L.w + (L.w1 - L.w) * f; }
  blow() { this.wind = this.level.wind && !this.calm ? (this.rnd() < 0.5 ? -1 : 1) * this.level.wind * (0.4 + this.rnd() * 0.6) : 0; }
  drop() { if (this.state !== 'play' || this.air || this.ready > 0) return; this.air = { x: this.swingX, x0: this.swingX, t: 0, who: this.hang }; this.emit('lepas', {}); }
  point(type) { if (type === 'down') this.drop(); }
  key(code, down, repeat) { if (!['Space', 'Enter', 'ArrowDown'].includes(code)) return false; if (down && !repeat) this.drop(); return true; }
  step(dt) {
    const over = this.clock(dt); for (const s of this.stack) s.t += dt; for (const f of this.fallers) { f.t += dt; f.vy += 1900 * dt; f.x += f.vx * dt; f.y += f.vy * dt; } this.fallers = this.fallers.filter(f => f.t < 1.6); this.phase += this.speed * dt; if (over) return; this.ready = Math.max(0, this.ready - dt);
    const a = this.air; if (!a) return; a.t += dt; a.x = a.x0 + this.wind * (a.t / JATUH) ** 2; if (a.t >= JATUH) this.land();
  }
  land() {
    const a = this.air, dx = a.x - this.topX; this.air = null; this.ready = 0.28; this.hang = this.guest++ % root.Alat.JUMLAH_WARGA;
    if (Math.abs(dx) > this.tol) { this.fallers.push({ x: a.x, y: 0, n: this.n + 1, vx: Math.sign(dx) * 90, vy: 120, t: 0, who: a.who }); this.emit('luput', { x: a.x }); if (!this.calm) this.hurt('jatuh'); else this.combo = 0; this.blow(); return; }
    const pas = Math.abs(dx) < PAS; if (pas) this.combo++; else this.combo = 0; const x = pas ? this.top.x + (POLE - this.top.x) * 0.34 : this.top.x + dx; this.stack.push({ x, who: a.who, t: 0 }); this.hits++; const n = 50 + (pas ? 50 * Math.min(3, this.combo) : 0); this.score += n; this.emit('naik', { pas, n, combo: this.combo, x }); this.blow();
    if (this.n % TIAP === 0) { this.bonus++; this.score += 100; this.emit('hadiah', { n: this.n }); } if (Math.abs(this.lean) >= 1) return this.collapse(); if (!this.daily && this.n >= this.level.goal) this.finish('win', 'puncak');
  }
  collapse() { const side = Math.sign(this.lean); for (let k = 0; k < 3 && this.stack.length > 1; k++) { const s = this.stack.pop(); this.fallers.push({ x: s.x, y: 0, n: this.stack.length, vx: side * (120 + k * 60), vy: -200, t: 0, who: s.who }); } if (Math.abs(this.lean) > 0.62) this.top.x = POLE + side * BATAS * 0.62; this.emit('roboh', {}); if (!this.calm) this.hurt('roboh'); }
}
const SKILL = { jago: { err: 0.028, see: 1 }, biasa: { err: 0.075, see: 0.7 }, ceroboh: { err: 0.15, see: 0.2 } };
function pilot(g, dt, skill = SKILL.biasa) {
  if (g.state !== 'play' || g.air || g.ready > 0) { g.plan = null; return; } g.plan ??= { late: (g.rnd() + g.rnd() - 1) * skill.err, wait: 0.25 + g.rnd() * 0.5, t: 0 }; const p = g.plan; p.t += dt; if (p.t < p.wait) return;
  const off = g.phase - p.late * g.speed, x = POLE + Math.sin(off) * AYUN + g.wind * skill.see, fix = clamp(-(g.top.x - POLE) * 0.45, -40, 40) * (Math.abs(g.lean) > 0.35 ? skill.see : 0), goal = g.topX + fix; if (Math.abs(x - goal) < AYUN * g.speed * dt * 0.75) { g.drop(); g.plan = null; }
}
root.Sim = { Game, LEVELS, SKILL, pilot, POLE, TINGGI, PAS, JATUH, TIAP, BATAS };
})(globalThis);
