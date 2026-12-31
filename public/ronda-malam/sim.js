// Aturan Ronda Malam. Lampion turun di dua tali; pukul kentongan kiri atau kanan saat lampion sampai di garis.
(function (root) {
'use strict';
const { Dasar, clamp } = root.Alat, PAS = 0.055, BAGUS = 0.12, AWAL = 2.6;
// k = kiri, n = kanan, satu huruf = seperenambelas birama
const POLA = [
  ['k...n...k...n...', 'k...k...n...n...', 'k.......n.......', 'n...k...n...k...'],
  ['k...n...k.k.n...', 'k.n.k...n.k.n...', 'k...n.n.k...n...', 'k.k.n...k.k.n...', 'n...k...n.n.k...'],
  ['k.n.k.n.k...n...', 'k..k..n.k...n...', 'k.k.n.n.k.k.n...', 'k.n.n.k.n...k...', 'k...n..nk...n...'],
  ['k.n.knk.n...k...', 'k..n..k.n..k..n.', 'k.nkn...k.nkn...', 'knk.n.k.k.n.n...', 'k.n.k.n.knkn....'],
];
const LEVELS = [
  { title: 'Ronda pertama', bpm: 80, bars: 9, pola: [0, 0, 1], sakit: 0.07, hint: 'Ikuti ketukannya, jangan buru-buru.' },
  { title: 'Kentongan warung', bpm: 90, bars: 12, pola: [0, 1], sakit: 0.075, hint: 'Kiri suaranya rendah, kanan tinggi.' },
  { title: 'Hansip ikut', bpm: 98, bars: 14, pola: [1], sakit: 0.08, hint: 'Pukulan ganda mulai muncul.' },
  { title: 'Kucing di atap', bpm: 104, bars: 16, pola: [1, 2], sakit: 0.085, hint: 'Dengarkan iringannya.' },
  { title: 'Malam Jumat', bpm: 108, bars: 17, pola: [2], sakit: 0.09, hint: 'Kabutnya menutup sebagian tali.', fog: true },
  { title: 'Ada yang mengendap', bpm: 116, bars: 20, pola: [2, 3], sakit: 0.095, hint: 'Jangan sampai sekampung tertidur.' },
  { title: 'Ronda sekampung', bpm: 124, bars: 24, pola: [2, 3, 3], sakit: 0.1, hint: 'Semua kentongan bangun malam ini.' },
];
const HARIAN = { bpm: 92, bpm1: 142, bars: 60, pola: [0, 1, 1, 2, 2, 3], sakit: 0.085, time: 120 };

class Game extends Dasar {
  constructor(opts) {
    super(opts, LEVELS, HARIAN); this.lives = null; this.notes = []; this.beats = []; this.power = 0.6; this.i = 0; this.b = 0; this.pas = 0; this.luput = 0; const L = this.level; let at = AWAL, same = '';
    for (let i = 4; i > 0; i--) this.beats.push({ t: AWAL - i * 60 / L.bpm, n: -i }); // aba-aba empat ketuk
    for (let bar = 0; bar < L.bars; bar++) { const f = bar / (L.bars - 1), bpm = L.bpm1 ? L.bpm + (L.bpm1 - L.bpm) * Math.min(1, f * 1.15) : L.bpm, s = 60 / bpm / 4, tier = L.bpm1 ? L.pola[Math.min(L.pola.length - 1, Math.floor(f * 1.3 * L.pola.length))] : this.pick(L.pola); let p = this.pick(POLA[tier]); if (p === same) p = this.pick(POLA[tier]); same = p; const flip = this.rnd() < 0.5; for (let k = 0; k < 16; k++) { if (k % 2 === 0) this.beats.push({ t: at + k * s, n: (bar % 4) * 8 + k / 2 }); if (p[k] !== '.') this.notes.push({ t: at + k * s, lane: (p[k] === 'n') !== flip ? 1 : 0, r: '' }); } at += 16 * s; }
    this.total = at + 0.7;
  }
  get mult() { return 1 + Math.min(2, Math.floor(this.combo / 20)); }
  press(lane) {
    if (this.state !== 'play') return; let best = null, d = BAGUS; for (let i = this.i; i < this.notes.length && this.notes[i].t < this.t + BAGUS; i++) { const n = this.notes[i], e = Math.abs(n.t - this.t); if (!n.r && n.lane === lane && e < d) { best = n; d = e; } }
    if (!best) { if (this.t > AWAL - 0.5 && !this.calm) this.power = clamp(this.power - 0.02, 0.02, 1); this.emit('pukul', { lane, r: '' }); return; }
    best.r = d < PAS ? 'pas' : 'bagus'; best.at = this.t; this.combo++; this.hits++; const n = (best.r === 'pas' ? 100 : 50) * this.mult; if (best.r === 'pas') this.pas++; this.score += n; this.power = Math.min(1, this.power + (best.r === 'pas' ? 0.03 : 0.018)); this.emit('pukul', { lane, r: best.r, n }); if (this.combo === 20 || this.combo === 40) this.emit('kompak', { mult: this.mult });
  }
  point(type, p) { if (type === 'down') this.press(p.x < 500 ? 0 : 1); }
  key(code, down, repeat) { const lane = { ArrowLeft: 0, KeyF: 0, KeyA: 0, ArrowRight: 1, KeyJ: 1, KeyD: 1 }[code]; if (lane == null) return false; if (down && !repeat) this.press(lane); return true; }
  step(dt) {
    if (this.clock(dt)) return; while (this.b < this.beats.length && this.beats[this.b].t <= this.t) this.emit('ketuk', { n: this.beats[this.b++].n });
    for (let i = this.i; i < this.notes.length && this.notes[i].t < this.t - BAGUS; i++) { const n = this.notes[i]; if (!n.r) { n.r = 'luput'; n.at = this.t; this.luput++; this.combo = 0; if (!this.calm) this.power -= this.level.sakit; this.emit('luput', { lane: n.lane }); } this.i = i + 1; }
    if (this.power <= 0) { this.power = 0; this.finish('lose', 'tidur'); } else if (this.t > this.total) this.finish('win', 'pagi');
  }
  get tepat() { return this.notes.length ? this.hits / Math.max(1, this.hits + this.luput) : 0; }
  stars() { return this.state !== 'win' || this.daily ? 0 : this.tepat >= 0.95 ? 3 : this.tepat >= 0.82 ? 2 : 1; }
}
const SKILL = { jago: { err: 0.05, skip: 0.005 }, biasa: { err: 0.12, skip: 0.05 }, ceroboh: { err: 0.19, skip: 0.13 } };
function pilot(g, dt, skill = SKILL.biasa) { for (let i = g.i; i < g.notes.length && g.notes[i].t < g.t + 0.4; i++) { const n = g.notes[i]; if (n.plan === undefined) n.plan = g.rnd() < skill.skip ? Infinity : n.t + (g.rnd() + g.rnd() - 1) * skill.err; if (!n.r && g.t >= n.plan) { n.plan = Infinity; g.press(n.lane); } } }
root.Sim = { Game, LEVELS, SKILL, pilot, PAS, BAGUS, AWAL };
})(globalThis);
