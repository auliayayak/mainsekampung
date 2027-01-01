// Satu langkah melintasi satu garis. Jarak penjaga dihitung saat kaki mulai melangkah.
(function (root) {
'use strict';
const { Dasar, clamp } = root.Alat;
const LEVELS = [
  ['Garis kapur', 'Cari panah yang bebas.', 3, 1, 1.05, 55],
  ['Jaga ujung', 'Tunggu sampai penjaga berbalik.', 4, 1, 1.25, 48],
  ['Langkah Rini', 'Rini suka berhenti sebentar.', 4, 1, 1.55, 38],
  ['Dua putaran', 'Pulang lalu berangkat lagi.', 4, 2, 1.7, 55],
  ['Togar mengecoh', 'Perhatikan saat Togar mempercepat langkah.', 4, 2, 2, 46],
  ['Kejar bayangan', 'Lihat garis berikutnya sebelum melangkah.', 4, 2, 2.15, 37],
  ['Sebelum magrib', 'Jangan terburu-buru di jalan pulang.', 4, 3, 2, 46],
].map(([title, hint, rows, laps, speed, time]) => ({ title, hint, rows, laps, speed, time }));
const HARIAN = { rows: 4, speed: 2, time: 120 };
const LANGKAH = 0.44, JANGKAU = 0.56;
class Game extends Dasar {
  constructor(opts) {
    super(opts, LEVELS, HARIAN);
    this.row = 0; this.dir = 1; this.lane = 0; this.laps = 0; this.move = null;
    this.guards = Array.from({ length: this.level.rows }, (_, i) => ({
      phase: this.rnd() * Math.PI * 2, speed: this.level.speed * (0.88 + this.rnd() * 0.25),
      who: [6, 1, 2, 3][i],
    }));
  }
  get next() { return this.dir > 0 ? this.row : this.row - 1; }
  guard(i, time = this.t) {
    if (this.calm) return [0, -1, 1, 0][i];
    const p = this.guards[i], a = time * p.speed + p.phase;
    if (i === 1 && (this.daily || this.index >= 2)) return 1.18 * Math.sin(a + 0.44 * Math.sin(2 * a));
    if (i === 2 && (this.daily || this.index >= 4)) return 1.18 * Math.sin(a + 0.7 * Math.cos(a));
    return 1.18 * Math.sin(a);
  }
  free(lane) { return Math.abs(lane - this.guard(this.next)) > JANGKAU; }
  shift(d) {
    if (this.move || this.state !== 'play') return;
    this.lane = clamp(this.lane + d, -1, 1);
  }
  dash(lane = this.lane) {
    if (this.move || this.state !== 'play' || (this.calm && this.hits)) return;
    const blocked = !this.free(lane);
    this.move = { from: this.lane, lane, blocked, elapsed: 0 };
    this.lane = lane;
    this.emit('lari', { lane });
  }
  point(type, p) {
    if (type === 'down') { this.touch = this.move ? null : p; return; }
    if (type === 'cancel') this.touch = null;
    if (type !== 'up' || !this.touch) return;
    const dx = p.x - this.touch.x, dy = p.y - this.touch.y;
    this.touch = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 52) this.dash(clamp(Math.round((p.x - 500) / 290), -1, 1));
    else if (Math.abs(dx) > Math.abs(dy)) this.shift(Math.sign(dx));
    else if (dy * this.dir < 0) this.dash();
  }
  key(code, down, repeat) {
    const d = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: 2, KeyW: 2, ArrowDown: -2, KeyS: -2, Space: 0, Enter: 0 }[code];
    if (d == null) return false;
    if (down && !repeat) {
      if (Math.abs(d) === 1) this.shift(d);
      else if (!d || d === this.dir * 2) this.dash();
    }
    return true;
  }
  step(dt) {
    if (this.clock(dt) || !this.move || (this.move.elapsed += dt) < LANGKAH) return;
    const { blocked } = this.move;
    this.move = null;
    if (blocked) {
      this.emit('sentuh');
      if (!this.calm) this.hurt('sentuh');
      return;
    }
    this.row += this.dir;
    this.hits++; this.score += 100; this.emit('lolos');
    if (this.row === this.level.rows) { this.dir = -1; this.emit('balik'); }
    if (this.row === 0) {
      this.dir = 1; this.laps++; this.bonus++; this.score += 300; this.emit('pulang');
      if (!this.daily && this.laps >= this.level.laps) this.finish('win', 'pulang');
    }
  }
}
// Pilot biasa bereaksi sesaat setelah melihat celah. Pilot ceroboh kadang asal lari.
const SKILL = { jago: { wait: 0.29, delay: 0.06 }, biasa: { wait: 0.7, delay: 0.28 }, ceroboh: { wait: 1.1, delay: 0.5 } };
function pilot(g, dt, skill = SKILL.biasa) {
  if (g.move || g.state !== 'play' || (g.rest = (g.rest ?? skill.wait) - dt) > 0) return;
  const x = g.guard(g.next, g.t - skill.delay);
  const choices = [-1, 0, 1].filter(lane => Math.abs(x - lane) > JANGKAU + 0.13);
  g.dash(skill === SKILL.ceroboh && g.rnd() < 0.3 ? g.lane : g.pick(choices));
  g.rest = skill.wait * (0.8 + g.rnd() * 0.45);
}
root.Sim = { Game, LEVELS, SKILL, pilot, LANGKAH, JANGKAU };
})(globalThis);
