// Aturan Kejar Setoran. Jalan tiga lajur, angkot di y = 900. Lajur 0 (kiri) dekat trotoar tempat halte.
(function (root) {
'use strict';
const { Dasar, clamp } = root.Alat;
const LANES = [350, 580, 810], CAR = 900, SEATS = 5, TUJUAN = ['pasar', 'sekolah', 'stasiun', 'kebun'];
const LEVELS = [
  { title: 'Trayek pendek', goal: 500, time: 80, v: 430, hole: 0.35, traffic: 0.1, dest: 2, hint: 'Lewati halte di lajur kiri untuk naik dan turun.' },
  { title: 'Jalan berlubang', goal: 700, time: 80, v: 460, hole: 0.75, traffic: 0.1, dest: 3, hint: 'Tiga kali kena lubang, ban habis.' },
  { title: 'Jam sekolah', goal: 850, time: 80, v: 480, hole: 0.4, traffic: 0.45, dest: 3, hint: 'Banyak motor di jalan.' },
  { title: 'Hujan deras', goal: 850, time: 80, v: 480, hole: 0.6, traffic: 0.3, dest: 3, slip: true, hint: 'Jalan licin. Pindah lajur lebih awal.' },
  { title: 'Pasar tumpah', goal: 950, time: 80, v: 480, hole: 0.4, traffic: 0.3, dest: 4, stalls: 0.34, hint: 'Lajur kiri penuh gerobak.' },
  { title: 'Narik malam', goal: 1050, time: 80, v: 520, hole: 0.65, traffic: 0.4, dest: 4, night: true, hint: 'Hanya sejauh lampu depan.' },
  { title: 'Setoran terakhir', goal: 1300, time: 85, v: 560, hole: 0.55, traffic: 0.5, dest: 4, stalls: 0.2, hint: 'Juragan menunggu di pangkalan.' },
];
const HARIAN = { goal: 0, time: 120, v: 440, v1: 620, hole: 0.45, traffic: 0.35, dest: 4, stalls: 0.15 };

class Game extends Dasar {
  constructor(opts) { super(opts, LEVELS, HARIAN); this.dist = 0; this.v = 0; this.lane = 1; this.x = LANES[1]; this.vx = 0; this.things = []; this.stops = []; this.aboard = []; this.safe = 0; this.stopT = 0; this.made = 900; this.nextStop = 1000; this.since = 0; this.build(); }
  get cruise() { const L = this.level; return this.daily ? L.v + (L.v1 - L.v) * clamp(this.t / 110, 0, 1) : L.v; }
  y(o) { return CAR - (o.d - this.dist); }
  build() {
    const L = this.level, cruise = this.cruise; while (this.nextStop < this.dist + 2600) {
      const list = TUJUAN.slice(0, L.dest), kind = list.filter(k => k !== this.lastStop)[Math.floor(this.rnd() * (list.length - (this.lastStop ? 1 : 0)))] || list[0], others = list.filter(k => k !== kind); this.lastStop = kind;
      this.stops.push({ d: this.nextStop, kind, wait: Array.from({ length: this.stops.length < 1 && !this.served ? 2 : Math.floor(this.rnd() * 3.4) }, () => ({ to: this.pick(others), who: Math.floor(this.rnd() * root.Alat.JUMLAH_WARGA) })), done: false }); this.nextStop += 1050 + this.rnd() * 450;
    }
    while (this.made < this.dist + 2400) { // selalu sisakan satu lajur kosong, bersebelahan dengan lajur kosong sebelumnya. Kendaraan ditaruh supaya berpapasan tepat di barisnya.
      this.made += 400 + this.rnd() * 190; const free = this.free = clamp((this.free ?? 1) + Math.floor(this.rnd() * 3) - 1, 0, 2), nearStop = this.stops.some(s => Math.abs(s.d - this.made) < 330);
      for (let lane = 0; lane < 3; lane++) { if (lane === free || (lane === 0 && nearStop)) continue; const r = this.rnd(); if (lane === 0 && r < (L.stalls || 0)) this.things.push({ kind: 'gerobak', lane, d: this.made, len: 130, v: 0 }); else if (r < L.hole * 0.55) this.things.push({ kind: 'lubang', lane, d: this.made, len: 60, v: 0, s: this.rnd() }); else if (r < L.hole * 0.55 + L.traffic * 0.5) { if (lane === 0) continue; const m = this.rnd() < 0.6, v = m ? 190 : 150; this.things.push({ kind: m ? 'motor' : 'mobil', lane, d: this.made - v * (this.made - this.dist) / cruise, len: m ? 90 : 170, v, s: this.rnd(), who: Math.floor(this.rnd() * root.Alat.JUMLAH_WARGA) }); } }
    }
  }
  steer(lane) { lane = clamp(lane, 0, 2); if (lane !== this.lane && this.state === 'play') { this.lane = lane; this.emit('belok', { lane }); } }
  point(type, p) { if (type === 'down') { const n = p.x < 465 ? 0 : p.x < 695 ? 1 : 2; this.steer(n === this.lane ? n : n > this.lane ? this.lane + 1 : this.lane - 1); } }
  key(code, down, repeat) { const d = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[code]; if (!d) return false; if (down && !repeat) this.steer(this.lane + d); return true; }

  step(dt) {
    const over = this.clock(dt), want = over ? 0 : this.stopT > 0 ? this.cruise * 0.3 : this.cruise; this.stopT = Math.max(0, this.stopT - dt); this.safe = Math.max(0, this.safe - dt); this.v += (want - this.v) * Math.min(1, dt * (want < this.v ? 6 : 2.4)); this.dist += this.v * dt;
    const k = this.level.slip ? 26 : 90, d = this.level.slip ? 7 : 17; this.vx += ((LANES[this.lane] - this.x) * k - this.vx * d) * dt; this.x = clamp(this.x + this.vx * dt, 290, 870);
    for (const o of this.things) if (o.v) { o.d += (over ? o.v * 0.6 : o.v) * dt; const ahead = this.things.find(q => q !== o && q.lane === o.lane && q.d > o.d && q.d - o.d < (q.len + o.len) / 2 + 40 && q.v < o.v); if (ahead) o.d -= (o.v - ahead.v) * dt; }
    if (over) return; if (!this.calm) this.build(); else { this.build(); }
    for (const o of this.things) if (!o.hit && this.safe <= 0 && Math.abs(o.d - this.dist) < (o.len + (o.kind === 'lubang' ? 60 : 150)) / 2 && Math.abs(LANES[o.lane] - this.x) < (o.kind === 'lubang' ? 78 : o.kind === 'motor' ? 92 : 122)) { o.hit = true; this.safe = 1.5; this.v *= o.kind === 'lubang' ? 0.55 : 0.25; this.emit('tabrak', { kind: o.kind, x: this.x, y: this.y(o) }); if (!this.calm) { this.hurt('ban'); if (this.state !== 'play') return; } else this.combo = 0; }
    for (const s of this.stops) if (!s.done && Math.abs(s.d - this.dist) < 75) { if (this.x > 440) continue; s.done = true; this.serve(s); if (this.state !== 'play') return; }
    this.things = this.things.filter(o => o.d > this.dist - 500); this.stops = this.stops.filter(s => s.d > this.dist - 700);
  }
  serve(s) {
    const off = this.aboard.filter(p => p.to === s.kind); this.aboard = this.aboard.filter(p => p.to !== s.kind); let sum = 0;
    for (let i = 0; i < off.length; i++) { this.combo++; this.hits++; sum += 50 + Math.min(50, (this.combo - 1) * 5); } if (off.length) { this.score += sum; this.emit('turun', { n: sum, count: off.length, combo: this.combo, kind: s.kind, y: this.y(s) }); }
    const on = s.wait.splice(0, SEATS - this.aboard.length); this.aboard.push(...on); if (on.length) this.emit('naik', { count: on.length, y: this.y(s) }); if (s.wait.length) this.emit('sesak', { y: this.y(s) }); this.served = true; if (on.length || off.length) this.stopT = 0.32;
    if (!this.daily && this.score >= this.level.goal) this.finish('win', 'setor');
  }
}
const SKILL = { jago: { gap: 0.12, see: 760, err: 0.01 }, biasa: { gap: 0.34, see: 560, err: 0.05 }, ceroboh: { gap: 0.6, see: 400, err: 0.16 } };
function pilot(g, dt, skill = SKILL.biasa) {
  g.pilotT = (g.pilotT ?? 0.2) - dt; if (g.pilotT > 0 || g.state !== 'play') return; g.pilotT = skill.gap * (0.7 + g.rnd() * 0.6); if (g.rnd() < skill.err) { g.steer(g.lane + (g.rnd() < 0.5 ? -1 : 1)); return; }
  const see = g.level.night ? Math.min(skill.see, 560) : skill.see, clear = l => { let c = see; for (const o of g.things) if (o.lane === l && !o.hit) { const gap = o.d - g.dist, time = gap / Math.max(60, g.v - o.v) * g.v; if (gap > -(o.len + 90) / 2 && time < c) c = Math.max(0, time); } return c; };
  const s = g.stops.find(s => !s.done && s.d > g.dist), want = s && s.d - g.dist < 1000 && ((s.wait.length && g.aboard.length < SEATS) || g.aboard.some(p => p.to === s.kind)), val = l => Math.min(clear(l), see) + (want && l === 0 && clear(0) >= Math.min(see, s.d - g.dist, 420) ? 420 : 0) - Math.abs(l - g.lane) * 60 - (Math.abs(l - g.lane) === 2 ? Math.max(0, 420 - clear(1)) * 2 : 0);
  const best = [0, 1, 2].sort((a, b) => val(b) - val(a))[0]; if (best !== g.lane) { const n = g.lane + Math.sign(best - g.lane); if (clear(n) > 170 || clear(g.lane) < 170) g.steer(n); }
}
root.Sim = { Game, LEVELS, SKILL, pilot, LANES, CAR, SEATS, TUJUAN };
})(globalThis);
