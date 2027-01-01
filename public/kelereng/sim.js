// Aturan Kelereng. Arena 1000 x 1200, lingkaran di tengah atas, gacoan mulai dari bawah.
(function (root) {
'use strict';
const { Dasar, clamp, random } = root.Alat;
const R = 300, CX = 500, CY = 500, YARD = { l: 50, t: 60, r: 950, b: 1150 }, PULL = 300, TOP = 1550, SMALL = 25, BIG = 32;

const LEVELS = [
  { title: 'Lingkaran pertama', marbles: 6, goal: 4, shots: 8, stones: 0, puddles: 0, hint: 'Keluarkan 4 kelereng.' },
  { title: 'Kumpul di tengah', marbles: 8, goal: 6, shots: 6, stones: 0, puddles: 0, cluster: true, hint: 'Sekali sentil bisa keluar banyak.' },
  { title: 'Batu di jalan', marbles: 8, goal: 6, shots: 6, stones: 3, puddles: 0, hint: 'Batu memantulkan kelereng.' },
  { title: 'Habis hujan', marbles: 9, goal: 7, shots: 6, stones: 0, puddles: 3, hint: 'Genangan membuat kelereng cepat berhenti.' },
  { title: 'Kelereng besar', marbles: 9, goal: 7, shots: 6, stones: 1, puddles: 0, heavy: 3, hint: 'Yang besar lebih berat. Sentil lebih kuat.' },
  { title: 'Halaman sempit', marbles: 10, goal: 8, shots: 6, stones: 4, puddles: 1, heavy: 1, hint: 'Pakai pantulan pagar bambu.' },
  { title: 'Juara kampung', marbles: 12, goal: 11, shots: 8, stones: 3, puddles: 2, heavy: 3, hint: 'Hampir semuanya harus keluar.' },
];
const RONDE = 5;
const HARIAN = { marbles: 10, goal: 0, shots: 12, stones: 2, puddles: 1, heavy: 2 };

/** Satu langkah fisika. Dipakai permainan dan juga khayalan pilot. */
function gerak(w, dt, hit) {
  const all = w.balls, sub = 3, h = dt / sub; let moving = false;
  for (let s = 0; s < sub; s++) {
    for (const b of all) {
      const v = Math.hypot(b.vx, b.vy); if (v < 9) { b.vx = b.vy = 0; continue; } moving = true;
      const wet = w.puddles.some(p => Math.hypot(b.x - p.x, b.y - p.y) < p.r), slow = Math.max(0, v - (330 + v * 0.35) * (wet ? 4 : 1) * h) / v;
      b.vx *= slow; b.vy *= slow; b.x += b.vx * h; b.y += b.vy * h;
      if (b.x < YARD.l + b.r) { b.x = YARD.l + b.r; b.vx = Math.abs(b.vx) * 0.7; hit?.('pagar', b, v); } else if (b.x > YARD.r - b.r) { b.x = YARD.r - b.r; b.vx = -Math.abs(b.vx) * 0.7; hit?.('pagar', b, v); }
      if (b.y < YARD.t + b.r) { b.y = YARD.t + b.r; b.vy = Math.abs(b.vy) * 0.7; hit?.('pagar', b, v); } else if (b.y > YARD.b - b.r) { b.y = YARD.b - b.r; b.vy = -Math.abs(b.vy) * 0.7; hit?.('pagar', b, v); }
      for (const o of w.stones) { const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy) || 1, min = b.r + o.r; if (d < min) { const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x = o.x + nx * min; b.y = o.y + ny * min; if (vn < 0) { b.vx -= 1.75 * vn * nx; b.vy -= 1.75 * vn * ny; hit?.('batu', b, -vn); } } }
    }
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j], dx = b.x - a.x, dy = b.y - a.y, min = a.r + b.r; if (Math.abs(dx) > min || Math.abs(dy) > min) continue;
      const d = Math.hypot(dx, dy) || 0.01; if (d >= min) continue; const nx = dx / d, ny = dy / d, m = a.m + b.m, over = min - d;
      a.x -= nx * over * b.m / m; a.y -= ny * over * b.m / m; b.x += nx * over * a.m / m; b.y += ny * over * a.m / m;
      const vn = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (vn > 0) { const p = 1.93 * vn / m; a.vx -= p * b.m * nx; a.vy -= p * b.m * ny; b.vx += p * a.m * nx; b.vy += p * a.m * ny; hit?.('tuk', b, vn); }
    }
    for (let i = all.length - 1; i > 0; i--) if (Math.hypot(all[i].x - CX, all[i].y - CY) > R + all[i].r * 0.35) w.out(all.splice(i, 1)[0]);
  }
  return moving;
}

class Game extends Dasar {
  constructor(opts) {
    super(opts, LEVELS, HARIAN);
    this.duo = !!opts.duo && !this.daily;
    if (this.duo) {
      this.level = { marbles: 8, stones: 0, puddles: 0, shots: RONDE * 2 };
      this.first = opts.first === 1 ? 1 : 0; this.side = this.first; this.round = 1; this.points = [0, 0];
    }
    this.shots = this.level.shots; this.balls = [{ x: CX, y: 1010, vx: 0, vy: 0, r: BIG, m: 1.6, me: true }]; this.stones = []; this.puddles = [];
    this.aim = null; this.angle = -Math.PI / 2; this.charge = 0; this.turning = 0; this.charging = false; this.rolling = false; this.inShot = 0; this.rest = 0; this.rack = 0; this.fill();
    if (this.duo) this.awalRonde = this.balls.map(b => ({ ...b }));
  }
  get me() { return this.balls[0]; }
  fill() {
    const L = this.level, me = this.me; this.balls = [me]; this.rack++;
    const free = (x, y, r) => Math.hypot(me.x - x, me.y - y) > r + 80 && this.balls.every(b => b === me || Math.hypot(b.x - x, b.y - y) > b.r + r + 8) && this.stones.every(o => Math.hypot(o.x - x, o.y - y) > o.r + r + 8);
    if (this.rack === 1) {
      for (let i = 0; i < L.stones; i++) for (let n = 0; n < 60; n++) { const a = this.rnd() * 6.283, d = R + 60 + this.rnd() * 90, x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d, r = 34 + this.rnd() * 14; if (x > 130 && x < 870 && y > 140 && y < 860 && free(x, y, r + 50)) { this.stones.push({ x, y, r, s: this.rnd() }); break; } }
      for (let i = 0; i < L.puddles; i++) { const a = this.rnd() * 6.283, d = 120 + this.rnd() * 330; this.puddles.push({ x: clamp(CX + Math.cos(a) * d, 180, 820), y: clamp(CY + Math.sin(a) * d, 180, 900), r: 78 + this.rnd() * 34, s: this.rnd() }); }
    }
    for (let i = 0; i < L.marbles; i++) { const heavy = i < (L.heavy || 0), r = heavy ? 36 : SMALL; for (let n = 0; n < 200; n++) { const a = this.rnd() * 6.283, d = Math.sqrt(this.rnd()) * (L.cluster ? 110 + n * 0.6 : R - 60), x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d; if (free(x, y, r) || n === 199) { this.balls.push({ x, y, vx: 0, vy: 0, r, m: heavy ? 2.6 : 1, heavy, color: Math.floor(this.rnd() * 7), spin: this.rnd() * 6 }); break; } } }
  }
  get left() { return this.balls.length - 1; }
  out(b) {
    this.inShot++; this.hits++;
    const n = this.duo ? 1 : 100 * Math.min(5, this.inShot);
    if (this.duo) this.points[this.side] += n;
    this.score += n;
    this.emit('keluar', { x: b.x, y: b.y, vx: b.vx, vy: b.vy, ball: b, n, combo: this.inShot });
  }

  sisaSentilan(side) {
    return side === this.first ? Math.floor(this.shots / 2) : Math.ceil(this.shots / 2);
  }

  // Pulihkan susunan bagi pemain kedua di ronde ini, siapa pun yang membuka.
  gantiPemain() {
    if (!this.shots) return this.finish('win', this.points[0] === this.points[1] ? 'seri' : 'selesai');
    this.side = 1 - this.side;
    if (this.side !== this.first) {
      this.balls = this.awalRonde;
    } else {
      this.round++;
      Object.assign(this.me, { x: CX, y: 1010, vx: 0, vy: 0, spin: 0 });
      this.fill();
      this.awalRonde = this.balls.map(b => ({ ...b }));
    }
    this.angle = -Math.PI / 2; this.aim = null; this.key('', false);
    this.emit('giliran', { side: this.side, round: this.round });
  }

  /* kendali: tarik ke belakang lalu lepas, atau panah untuk arah dan Spasi untuk tenaga */
  ready() { return this.state === 'play' && !this.rolling && this.shots > 0; }
  point(type, p) {
    if (type === 'cancel') { this.aim = null; return; }
    if (type === 'down' && this.ready()) this.aim = { x0: p.x, y0: p.y, x: p.x, y: p.y };
    if (!this.aim) return; if (type === 'move' || type === 'up') { this.aim.x = p.x; this.aim.y = p.y; }
    const a = this.pull(); if (a.power > 0.06) this.angle = a.angle; if (type === 'up') { this.aim = null; if (a.power > 0.1) this.shoot(a.angle, a.power); }
  }
  pull() { const a = this.aim; if (!a) return { angle: this.angle, power: this.charge }; const dx = a.x0 - a.x, dy = a.y0 - a.y; return { angle: Math.atan2(dy, dx), power: Math.min(1, Math.hypot(dx, dy) / PULL) }; }
  key(code, down) {
    if (!code) { this.turning = 0; this.charging = false; this.charge = 0; return false; }
    if (code === 'ArrowLeft' || code === 'ArrowRight') { this.turning = down ? (code === 'ArrowLeft' ? -1 : 1) : 0; return true; }
    if (code !== 'Space' && code !== 'Enter') return false;
    if (down) { if (this.ready() && !this.charging) { this.charging = true; this.chargeT = 0; } } else if (this.charging) { this.charging = false; const p = this.charge; this.charge = 0; if (p > 0.1) this.shoot(this.angle, p); } return true;
  }
  shoot(angle, power) { if (!this.ready()) return; const v = TOP * (0.12 + 0.88 * power); this.me.vx = Math.cos(angle) * v; this.me.vy = Math.sin(angle) * v; this.angle = angle; this.rolling = true; this.inShot = 0; this.rest = 0; if (!this.calm) this.shots--; this.emit('sentil', { power }); }

  step(dt) {
    if (this.clock(dt)) { gerak(this, dt); return; }
    if (this.turning) this.angle += this.turning * dt * 1.3; if (this.charging) { this.chargeT += dt; this.charge = 0.5 - 0.5 * Math.cos(this.chargeT * 2.6); }
    if (!this.rolling) return;
    const moving = gerak(this, dt, (kind, b, v) => { if (v > 45) this.emit(kind, { x: b.x, y: b.y, v }); }); this.rest = moving ? 0 : this.rest + dt; if (this.rest < (this.duo ? 0.45 : 0.12)) return;
    this.rolling = false; this.emit('diam', { n: this.inShot });
    if (this.duo) return this.gantiPemain();
    if (!this.daily && this.hits >= this.level.goal) { this.bonusShots = this.shots; this.finish('win', 'cukup'); return; }
    if (this.left === 0) { this.fill(); this.emit('isi', {}); }
    if (this.shots <= 0) this.finish(this.daily ? 'win' : 'lose', 'habis');
  }
  stars() { return this.state !== 'win' || this.daily || this.duo ? 0 : this.shots >= 2 ? 3 : this.shots >= 1 ? 2 : 1; }
}

/* Pilot: membayangkan beberapa sentilan, lalu memilih yang paling banyak mengeluarkan kelereng. */
const SKILL = { jago: { tries: 34, err: 0.01 }, biasa: { tries: 9, err: 0.035 }, ceroboh: { tries: 2, err: 0.09 } };
function bayangkan(g, angle, power) { let n = 0; const w = { balls: g.balls.map(b => ({ ...b })), stones: g.stones, puddles: g.puddles, out() { n++; } }, v = TOP * (0.12 + 0.88 * power); w.balls[0].vx = Math.cos(angle) * v; w.balls[0].vy = Math.sin(angle) * v; for (let i = 0; i < 150 && gerak(w, 1 / 36); i++); let near = 0; for (let i = 1; i < w.balls.length; i++) near = Math.max(near, Math.hypot(w.balls[i].x - CX, w.balls[i].y - CY) / R); return n + near * 0.4; }
function pilot(g, dt, skill = SKILL.biasa) {
  if (!g.ready()) { g.plan = null; return; }
  const rnd = g.pilotRnd ??= random(Math.floor(g.t * 1000) + g.balls.length * 97 + 5), p = g.plan ??= { n: 0, best: -1, angle: -1.57, power: 0.8, t: 0 }; p.t += dt;
  if (p.n < skill.tries) { const b = g.balls[1 + Math.floor(rnd() * g.left)] || { x: CX, y: CY }, angle = Math.atan2(b.y - g.me.y, b.x - g.me.x) + (rnd() - 0.5) * 0.09, power = 0.5 + rnd() * 0.5, s = bayangkan(g, angle, power); p.n++; if (s > p.best) Object.assign(p, { best: s, angle, power }); return; }
  g.angle += Math.atan2(Math.sin(p.angle - g.angle), Math.cos(p.angle - g.angle)) * Math.min(1, dt * 8); g.charge = Math.min(p.power, g.charge + dt * 1.4);
  if (p.t > skill.tries / 60 + 0.8) { const a = p.angle + (rnd() - 0.5) * 2 * skill.err; g.charge = 0; g.plan = null; g.shoot(a, p.power); }
}
root.Sim = { Game, LEVELS, SKILL, pilot, RONDE, R, CX, CY, YARD, PULL };
})(globalThis);
