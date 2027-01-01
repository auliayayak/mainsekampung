// Aturan Petak Umpet. Lari ke tempat sembunyi yang menyala, lalu sentuh tiang tanpa terlihat yang jaga.
(function (root) {
'use strict';
const { Dasar, clamp } = root.Alat;
const TIANG = { x: 500, y: 590, r: 60 }, LAPANG = { l: 60, r: 940, t: 170, b: 1130 }, LARI = 215, HITUNG = 4.6, JENIS = ['semak', 'drum', 'gerobak', 'tikar', 'peti', 'guci', 'pisang', 'ban'];
const LEVELS = [
  { title: 'Togar yang jaga', goal: 3, time: 80, v: 80, range: 370, half: 0.50, turn: 1.7, roam: 110, covers: 8, seekers: 1, hint: 'Sentuh tiang 3 kali tanpa ketahuan.' },
  { title: 'Mata mulai awas', goal: 4, time: 80, v: 95, range: 405, half: 0.52, turn: 1.9, roam: 140, covers: 8, seekers: 1, hint: 'Tunggu ia menoleh, baru lari.' },
  { title: 'Halaman lebih kosong', goal: 4, time: 80, v: 100, range: 415, half: 0.54, turn: 2, roam: 150, covers: 6, seekers: 1, hint: 'Tempat sembunyinya berkurang.' },
  { title: 'Suka jalan jauh', goal: 5, time: 85, v: 135, range: 410, half: 0.54, turn: 2.1, roam: 250, covers: 7, seekers: 1, hint: 'Kalau ia menjauh, tiangnya kosong.' },
  { title: 'Bawa senter', goal: 5, time: 85, v: 115, range: 500, half: 0.44, turn: 2.2, roam: 180, covers: 7, seekers: 1, night: true, hint: 'Senternya jauh, tapi sempit.' },
  { title: 'Berdua yang jaga', goal: 5, time: 95, v: 95, range: 370, half: 0.50, turn: 1.9, roam: 190, covers: 8, seekers: 2, hint: 'Perhatikan dua-duanya.' },
  { title: 'Sampai dipanggil Ibu', goal: 6, time: 100, v: 115, range: 405, half: 0.52, turn: 2.1, roam: 210, covers: 7, seekers: 2, hint: 'Enam kali, lalu pulang mandi.' },
];
const HARIAN = { goal: 0, time: 120, v: 90, range: 390, half: 0.52, turn: 1.9, roam: 170, covers: 7, seekers: 1 };
const beda = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), jarak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

class Game extends Dasar {
  constructor(opts) {
    super(opts, LEVELS, HARIAN); this.covers = []; this.me = { x: TIANG.x, y: TIANG.y + 70, dir: Math.PI / 2, moving: false }; this.dest = null; this.keys = {}; this.meter = 0; this.counting = HITUNG; this.phase = 'sembunyi'; this.phaseT = 0;
    for (let i = 0, n = 0; i < this.level.covers && n < 900; n++) { const a = (i + this.rnd() * 0.8) / this.level.covers * 6.283, d = 235 + this.rnd() * 330, x = TIANG.x + Math.cos(a) * Math.min(d, 385), y = TIANG.y + Math.sin(a) * d; if (y < LAPANG.t + 50 || y > LAPANG.b - 50 || this.covers.some(c => Math.hypot(c.x - x, c.y - y) < 165)) continue; this.covers.push({ x, y, r: 58, kind: JENIS[Math.floor(this.rnd() * JENIS.length)], s: this.rnd() }); i++; }
    this.seekers = Array.from({ length: this.level.seekers }, (_, i) => ({ x: TIANG.x - 60 + i * 120, y: TIANG.y - 60, a: -Math.PI / 2, mode: 'toleh', t: 0.4 + i * 0.6, base: -Math.PI / 2, way: null, who: i })); this.pickHide();
  }
  pickHide() { const far = this.covers.filter(c => c !== this.goalCover && jarak(c, TIANG) > 260); this.goalCover = this.pick(far.length ? far : this.covers); }
  get target() { return this.phase === 'lari' ? TIANG : this.goalCover; }
  get hidden() { return this.covers.find(c => jarak(c, this.me) < c.r * 0.86) || null; }
  get boost() { return this.daily ? 1 + Math.min(0.55, this.t / 220) : 1; }
  clear(a, b) { return !this.covers.some(c => { const dx = b.x - a.x, dy = b.y - a.y, u = clamp(((c.x - a.x) * dx + (c.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(a.x + dx * u - c.x, a.y + dy * u - c.y) < c.r * 0.62 && Math.hypot(b.x - c.x, b.y - c.y) > c.r * 0.86; }); }
  /** Apakah titik p masuk pandangan s? pad melebarkan sorotnya, dipakai pilot untuk berhati-hati. */
  sees(s, p, pad = 0) { const d = jarak(s, p); return d < this.level.range + pad * 160 && (d < 60 || Math.abs(beda(Math.atan2(p.y - s.y, p.x - s.x), s.a)) < this.level.half + pad) && this.clear(s, p); }

  point(type, p) { if (type === 'cancel') { this.dest = null; return; } if (type === 'down' || type === 'move') this.dest = { x: clamp(p.x, LAPANG.l, LAPANG.r), y: clamp(p.y, LAPANG.t, LAPANG.b) }; }
  key(code, down) { if (!code) { this.keys = {}; return false; } const k = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' }[code]; if (!k) return false; this.keys[k] = down; if (down) this.dest = null; return true; }

  walk(dt) {
    const m = this.me, k = this.keys; let dx = (k.r ? 1 : 0) - (k.l ? 1 : 0), dy = (k.d ? 1 : 0) - (k.u ? 1 : 0), step = LARI * dt; if (this.dest) { dx = this.dest.x - m.x; dy = this.dest.y - m.y; if (Math.hypot(dx, dy) <= step) { m.x = this.dest.x; m.y = this.dest.y; this.dest = null; dx = dy = 0; } }
    const d = Math.hypot(dx, dy); m.moving = d > 0; if (!d) return; m.x = clamp(m.x + dx / d * step, LAPANG.l, LAPANG.r); m.y = clamp(m.y + dy / d * step, LAPANG.t, LAPANG.b); m.dir = Math.atan2(dy, dx); this.stepT = (this.stepT || 0) + dt; if (this.stepT > 0.2) { this.stepT = 0; this.emit('langkah', {}); }
  }
  patrol(s, dt) {
    const L = this.level, turn = (to, rate) => { const d = beda(to, s.a); s.a += clamp(d, -rate * dt, rate * dt); return Math.abs(d); }; if (this.meter > 0.3 && this.spotter === s) { turn(Math.atan2(this.me.y - s.y, this.me.x - s.x), L.turn * 1.1); return; }
    s.t -= dt; if (s.mode === 'toleh') { turn(s.base + Math.sin(s.t * 1.7) * 1.15, L.turn * this.boost); if (s.t <= 0) { const a = this.rnd() * 6.283, d = 60 + this.rnd() * L.roam; s.mode = 'jalan'; s.way = { x: clamp(TIANG.x + Math.cos(a) * d, 120, 880), y: clamp(TIANG.y + Math.sin(a) * d, 230, 1070) }; s.t = 5; } return; }
    const to = Math.atan2(s.way.y - s.y, s.way.x - s.x); if (turn(to, L.turn * 1.4 * this.boost) < 0.6) { const v = L.v * this.boost * dt; s.x += Math.cos(s.a) * v; s.y += Math.sin(s.a) * v; } if (jarak(s, s.way) < 16 || s.t <= 0) { s.mode = 'toleh'; s.base = s.a + (this.rnd() - 0.5) * 2.4; s.t = 1.3 + this.rnd() * 1.3; }
  }
  step(dt) {
    if (this.clock(dt)) return; this.phaseT += dt; this.walk(dt);
    if (this.counting > 0) { const was = Math.ceil(this.counting); this.counting -= dt; this.seekers.forEach((s, i) => { const x = TIANG.x - 62 + i * 124, y = TIANG.y - 20, d = Math.hypot(x - s.x, y - s.y), q = Math.min(1, 260 * dt / (d || 1)); s.x += (x - s.x) * q; s.y += (y - s.y) * q; s.a = Math.atan2(TIANG.y - s.y, TIANG.x - s.x); }); if (this.counting <= 0) { for (const s of this.seekers) Object.assign(s, { mode: 'toleh', base: this.rnd() * 6.283, t: 0.9 + this.rnd() * 0.8 }); this.emit('buka', {}); } else if (Math.ceil(this.counting) !== was) this.emit('hitung', { n: was }); } else if (!this.calm) { let seen = null; for (const s of this.seekers) { this.patrol(s, dt); if (!this.hidden && this.sees(s, this.me)) seen = s; } if (seen) { if (this.meter === 0) this.emit('curiga', {}); this.spotter = seen; this.meter += dt / (0.22 + 0.5 * jarak(seen, this.me) / this.level.range); } else this.meter = Math.max(0, this.meter - dt * 0.9); if (this.meter >= 1) return this.caught(); }
    if (this.phase === 'sembunyi') { if (jarak(this.me, this.goalCover) < this.goalCover.r * 0.7) { this.phase = 'lari'; this.phaseT = 0; this.counting = Math.min(this.counting, 0.7); this.emit('sembunyi', {}); } }
    else if (this.counting <= 0 && jarak(this.me, TIANG) < TIANG.r) { // tiang baru sah setelah yang jaga membuka mata
      this.hits++; this.combo++; const n = 100 + Math.round(100 * clamp(1 - (this.phaseT - 2) / 12, 0, 1)); this.score += n; this.emit('benteng', { n, combo: this.combo }); if (!this.daily && this.hits >= this.level.goal) return this.finish('win', 'cukup'); this.again(); }
  }
  again() { this.phase = 'sembunyi'; this.phaseT = 0; this.meter = 0; this.counting = HITUNG; this.pickHide(); }
  caught() { this.emit('ketahuan', { x: this.me.x, y: this.me.y }); this.hurt('ketahuan'); if (this.state !== 'play') return; Object.assign(this.me, { x: TIANG.x, y: TIANG.y + 70 }); this.dest = null; this.again(); }
}

const SKILL = { jago: { gap: 0.1, pad: 0.34, look: 0.9 }, biasa: { gap: 0.3, pad: 0.2, look: 0.6 }, ceroboh: { gap: 0.6, pad: -0.05, look: 0.2 } };
function pilot(g, dt, skill = SKILL.biasa) {
  g.pilotT = (g.pilotT ?? 0.2) - dt; if (g.pilotT > 0 || g.state !== 'play') return; g.pilotT = skill.gap * (0.7 + g.rnd() * 0.6); const me = g.me, bad = p => g.counting <= 0 && g.seekers.some(s => g.sees(s, p, skill.pad)), goal = g.target, inside = c => jarak(c, me) < c.r * 0.86;
  const ahead = to => { const d = jarak(me, to) || 1; for (let q = 40; q < Math.min(d, LARI * skill.look); q += 40) { const p = { x: me.x + (to.x - me.x) / d * q, y: me.y + (to.y - me.y) / d * q }; if (!g.covers.some(c => jarak(c, p) < c.r * 0.86) && bad(p)) return false; } return true; };
  if (g.phase === 'sembunyi' && g.counting > 0.3) { g.dest = { x: goal.x, y: goal.y }; return; } const here = g.hidden; if (here && !g.dest) { const others = g.covers.filter(c => c !== here && jarak(c, goal) < jarak(here, goal) - 30 && jarak(c, me) < 330); if (ahead(goal)) g.dest = { x: goal.x, y: goal.y }; else { const c = others.find(c => ahead(c)); if (c) g.dest = { x: c.x, y: c.y }; } return; }
  if (!here && (g.meter > 0.05 || bad(me))) { const near = [...g.covers].sort((a, b) => jarak(a, me) - jarak(b, me))[0]; g.dest = jarak(me, goal) < jarak(me, near) && goal === TIANG ? { x: goal.x, y: goal.y } : { x: near.x, y: near.y }; } else if (!g.dest) g.dest = { x: goal.x, y: goal.y };
}
root.Sim = { Game, LEVELS, SKILL, pilot, TIANG, LAPANG, HITUNG };
})(globalThis);
