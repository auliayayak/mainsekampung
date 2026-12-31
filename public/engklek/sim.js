// Aturan Engklek. Tiap baris punya satu kotak yang boleh diinjak: kiri (0), tengah (1), atau kanan (2).
(function (root) {
'use strict';
const { Dasar, clamp } = root.Alat, LEAD = 9, HOP = 0.1, TRIP = 0.6;
const LEVELS = [
  { title: 'Halaman sekolah', rows: 45, v0: 1.1, v1: 1.8, stone: 0, fade: 0, coin: 0.12, hint: 'Lompat ke kotak kapur sampai gunung.' },
  { title: 'Awas gaco', rows: 55, v0: 1.4, v1: 2.2, stone: 0.25, fade: 0, coin: 0.12, hint: 'Gaco itu pecahan genteng. Jangan injak kotaknya.' },
  { title: 'Mendung cepat', rows: 65, v0: 1.8, v1: 2.7, stone: 0.2, fade: 0, coin: 0.14, hint: 'Hujannya lebih cepat hari ini.' },
  { title: 'Kapur pudar', rows: 65, v0: 1.7, v1: 2.6, stone: 0.15, fade: 0.35, coin: 0.14, hint: 'Beberapa kotak baru terlihat saat dekat.' },
  { title: 'Gaco di mana-mana', rows: 75, v0: 1.9, v1: 2.8, stone: 0.55, fade: 0.1, coin: 0.14, hint: 'Lihat kotaknya, bukan gaconya.' },
  { title: 'Hujan angin', rows: 85, v0: 2, v1: 3.05, stone: 0.3, fade: 0.25, coin: 0.16, hint: 'Jangan berhenti melompat.' },
  { title: 'Gunung terakhir', rows: 100, v0: 2.3, v1: 3.5, stone: 0.4, fade: 0.3, coin: 0.16, hint: 'Seratus kotak menuju gunung.' },
];
const HARIAN = { rows: 0, v0: 1.8, v1: 6.6, stone: 0.3, fade: 0.2, coin: 0.12, time: 120 };

class Game extends Dasar {
  constructor(opts) { super(opts, LEVELS, HARIAN); this.lives = null; this.rows = []; this.n = 0; this.lane = 1; this.from = { n: 0, lane: 1 }; this.hop = 1; this.trip = 0; this.next = null; this.rain = -6; this.falls = 0; this.streak = 0; this.grow(40); }
  grow(to) { // baris 0 adalah tempat mulai
    const L = this.level; while (this.rows.length <= to && (!L.rows || this.rows.length <= L.rows)) {
      const i = this.rows.length, a = this.rows[i - 1], b = this.rows[i - 2]; let lane = i === 0 ? 1 : Math.floor(this.rnd() * 3); if (a && b && a.lane === lane && b.lane === lane) lane = (lane + 1 + Math.floor(this.rnd() * 2)) % 3;
      const easy = i < 6, stone = !easy && lane !== 1 && this.rnd() < L.stone; this.rows.push({ lane, stone: stone ? 2 - lane : -1, fade: !easy && this.rnd() < L.fade, coin: i > 0 && this.rnd() < L.coin });
    }
  }
  get mult() { return 1 + Math.min(2, Math.floor(this.streak / 15)); }
  speed() { const L = this.level, f = L.rows ? this.n / L.rows : clamp(this.t / 110, 0, 1); return L.v0 + (L.v1 - L.v0) * f; }
  jump(lane) {
    if (this.state !== 'play') return; if (this.trip > 0) return; if (this.hop < 1) { this.next = lane; return; } const r = this.rows[this.n + 1]; if (!r) return;
    if (r.lane !== lane) { this.trip = TRIP; this.tripLane = lane; this.streak = 0; this.falls++; this.emit('jatuh', { lane, n: this.n + 1, stone: r.stone === lane }); return; }
    this.from = { n: this.n, lane: this.lane }; this.n++; this.lane = lane; this.hop = 0; this.streak++; this.hits++; this.score += 10 * this.mult; this.emit('lompat', { n: this.n, lane });
    if (this.streak === 15 || this.streak === 30) this.emit('lancar', { mult: this.mult }); if (r.coin) { r.coin = false; this.bonus++; this.score += 50; this.emit('koin', { n: this.n, lane }); }
    this.grow(this.n + 24); if (this.level.rows && this.n >= this.level.rows) this.finish('win', 'gunung');
  }
  point(type, p) { if (type === 'down') this.jump(p.x < 385 ? 0 : p.x > 615 ? 2 : 1); }
  key(code, down, repeat) { const lane = { ArrowLeft: 0, KeyA: 0, ArrowUp: 1, ArrowDown: 1, Space: 1, KeyS: 1, ArrowRight: 2, KeyD: 2 }[code]; if (lane == null) return false; if (down && !repeat) this.jump(lane); return true; }
  step(dt) {
    const over = this.clock(dt); if (this.hop < 1) { this.hop = Math.min(1, this.hop + dt / HOP); if (this.hop === 1 && this.next != null && !over) { const l = this.next; this.next = null; this.jump(l); } } if (over) return;
    this.trip = Math.max(0, this.trip - dt); if (this.calm || (this.n === 0 && this.t < 4)) return;
    this.rain = Math.max(this.rain + this.speed() * dt, this.n - LEAD); if (this.rain >= this.n - 0.35) this.finish('lose', 'hujan');
  }
  stars() { return this.state !== 'win' || this.daily ? 0 : this.falls === 0 ? 3 : this.falls <= 3 ? 2 : 1; }
}
const SKILL = { jago: { gap: 0.19, err: 0.006 }, biasa: { gap: 0.29, err: 0.025 }, ceroboh: { gap: 0.4, err: 0.07 } };
function pilot(g, dt, skill = SKILL.biasa) { g.pilotT = (g.pilotT ?? 0.4) - dt; if (g.pilotT > 0 || g.trip > 0 || g.state !== 'play') return; g.pilotT = skill.gap * (0.75 + g.rnd() * 0.5); const r = g.rows[g.n + 1]; if (r) g.jump(g.rnd() < skill.err ? (r.lane + 1) % 3 : r.lane); }
root.Sim = { Game, LEVELS, SKILL, pilot, LEAD, TRIP };
})(globalThis);
