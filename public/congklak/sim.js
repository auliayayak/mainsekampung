// Aturan Congklak. Lubang 0-6 milik pemain, 7 lumbung pemain, 8-14 milik lawan, 15 lumbung lawan. Biji berjalan naik.
// Berhenti di lumbung sendiri: main lagi. Di lubang berisi: ambil semua dan jalan terus. Di lubang kosong sendiri: tembak seberangnya.
(function (root) {
'use strict';
const { Dasar } = root.Alat;
const LEVELS = [
  { title: 'Ucil baru belajar', foe: 'Ucil', who: { shirt: '#ffffff', skin: '#c98a58', hair: '#d8443a', style: 'topi' }, depth: 0, dumb: 0.75, hint: 'Kumpulkan lebih banyak biji daripada Ucil.' },
  { title: 'Rini sering mengintip', foe: 'Rini', who: 1, depth: 0, dumb: 0.35, hint: 'Berhenti di lumbung sendiri, main lagi.' },
  { title: 'Togar main cepat', foe: 'Togar', who: 2, depth: 0, dumb: 0.1, hint: 'Berhenti di lubang kosongmu untuk menembak.' },
  { title: 'Bu Warung menghitung', foe: 'Bu Warung', who: 7, depth: 1, dumb: 0.25, hint: 'Beliau terbiasa menghitung kembalian.' },
  { title: 'Pak RT tidak mau kalah', foe: 'Pak RT', who: { shirt: '#3a78ad', skin: '#9c6239', hair: '#241a1c', style: 'cepak' }, depth: 1, dumb: 0.08, hint: 'Lihat dulu biji di seberangmu.' },
  { title: 'Nenek juara lama', foe: 'Nenek', who: 8, depth: 2, dumb: 0.1, hint: 'Sudah main sejak sebelum listrik masuk.' },
  { title: 'Mbah penjaga lumbung', foe: 'Mbah', who: 4, depth: 3, dumb: 0, hint: 'Belum pernah kalah di hari Minggu.' },
];
const HARIAN = { foe: 'Pak RT', who: { shirt: '#3a78ad', skin: '#9c6239', hair: '#241a1c', style: 'cepak' }, depth: 1, dumb: 0 }, TICK = 0.13;
const own = side => side ? 8 : 0, store = side => side ? 15 : 7, mine = (i, side) => i >= own(side) && i < own(side) + 7;
const moves = (b, side) => { const m = []; for (let i = own(side); i < own(side) + 7; i++) if (b[i]) m.push(i); return m; };

/** Menjalankan satu langkah penuh. `see` dipanggil tiap biji jatuh, supaya layar bisa menirukannya. */
function jalan(b, side, hole, see) {
  let hand = b[hole], i = hole, drops = 0; b[hole] = 0; see?.('ambil', hole, hand); const skip = store(1 - side);
  while (hand) {
    i = (i + 1) % 16; if (i === skip) i = (i + 1) % 16; b[i]++; hand--; drops++; see?.('taruh', i, hand); if (hand) continue;
    if (i === store(side)) return { again: true, last: i }; if (b[i] > 1 && drops < 260) { hand = b[i]; b[i] = 0; see?.('ambil', i, hand); continue; }
    if (mine(i, side) && b[i] === 1 && b[14 - i]) { const n = b[14 - i] + 1; b[14 - i] = 0; b[i] = 0; b[store(side)] += n; see?.('tembak', i, n); }
  }
  return { again: false, last: i };
}
const nilai = (b, side) => b[store(side)] - b[store(1 - side)];
/** Langkah terbaik. depth = berapa kali giliran berganti yang dipikirkan. */
function pikir(b, side, depth, budget = 3000) {
  let best = -1, top = -999; const list = moves(b, side), share = budget / Math.max(1, list.length); // jatah dibagi rata, supaya lubang terakhir ikut dipikirkan
  for (const m of list) {
    const c = b.slice(), r = jalan(c, side, m); let v; if (share < 1) v = nilai(c, side) + (r.again ? 2 : 0); else if (r.again && moves(c, side).length) v = pikir(c, side, depth, share).v; else v = depth > 0 && moves(c, 1 - side).length ? -pikir(c, 1 - side, depth - 1, share).v : nilai(c, side);
    if (v > top) { top = v; best = m; }
  } return { m: best, v: best < 0 ? nilai(b, side) : top };
}

class Game extends Dasar {
  constructor(opts) {
    super(opts, LEVELS, HARIAN); this.lives = null; this.duo = !!opts.duo && !this.daily; this.board = Array.from({ length: 16 }, (_, i) => i === 7 || i === 15 ? 0 : 7);
    if (this.daily) for (let n = 0; n < 16; n++) { const a = Math.floor(this.rnd() * 7), b = Math.floor(this.rnd() * 7); if (a !== b && this.board[a] > 2 && this.board[b] < 12) { this.board[a]--; this.board[b]++; } } if (this.daily) for (let i = 0; i < 7; i++) this.board[8 + i] = this.board[i];
    this.show = this.board.slice(); this.side = this.duo && opts.first === 1 ? 1 : 0; this.steps = []; this.stepT = 0; this.hand = 0; this.at = -1; this.cursor = own(this.side) + 3; this.keys = false; this.foeT = 0; this.mood = 0.6; this.turns = 0;
  }
  ready() { return this.state === 'play' && (this.duo || this.side === 0) && !this.steps.length && !this.after; }
  play(hole) {
    if (!mine(hole, this.side) || !this.board[hole] || this.steps.length || this.after || this.state !== 'play') return false; const side = this.side; this.steps = []; this.turns++;
    const before = this.board[store(side)]; this.after = { ...jalan(this.board, side, hole, (kind, i, n) => this.steps.push({ kind, i, n, side })), gain: 0 }; this.after.gain = this.board[store(side)] - before; this.stepT = 0; this.quick = this.steps.length > 40 ? 0.45 : this.steps.length > 22 ? 0.65 : 1; return true;
  }
  point(type, p, view) { if (type === 'cancel') return; if (type === 'hover') { const i = view.pick(p); this.hover = i != null && mine(i, this.side) ? i : null; return; } this.keys = false; if (type !== 'down') return; const i = view.pick(p); if (i == null) return; if (!this.ready()) return; if (!mine(i, this.side)) this.emit('bukan', {}); else if (!this.play(i)) this.emit('kosong', { i }); }
  key(code, down, repeat) { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[code]; if (d) { if (down && this.ready()) { const start = own(this.side); this.keys = true; this.cursor = start + (this.cursor - start + (this.side ? -d : d) + 7) % 7; } return true; } if (code === 'Space' || code === 'Enter') { if (down && !repeat && this.ready()) { this.keys = true; if (!this.play(this.cursor)) this.emit('kosong', { i: this.cursor }); } return true; } return false; }

  step(dt) {
    if (this.clock(dt)) return;
    if (this.steps.length) {
      if ((this.stepT -= dt) > 0) return; const s = this.steps.shift(); this.stepT = (s.kind === 'taruh' ? TICK : s.kind === 'ambil' ? 0.24 : 0.5) * this.quick; this.at = s.i;
      if (s.kind === 'ambil') { this.hand = s.n; this.show[s.i] = 0; } else if (s.kind === 'taruh') { this.show[s.i]++; this.hand = s.n; } else { this.show[s.i] = 0; this.show[14 - s.i] = 0; this.show[store(s.side)] += s.n; this.hand = 0; }
      this.emit(s.kind, { i: s.i, n: s.n, side: s.side }); this.tally(); if (!this.steps.length) this.stepT = 0.35; return;
    }
    if (this.after) { if ((this.stepT -= dt) > 0) return; const a = this.after, side = this.side; this.after = null; this.at = -1; this.mood = side ? Math.min(1, 0.55 + a.gain * 0.06) : Math.max(0.05, 0.6 - a.gain * 0.06);
      if (!moves(this.board, 0).length || !moves(this.board, 1).length || (a.again && !moves(this.board, side).length)) return this.close(); if (a.again) this.emit('lagi', { side }); else { this.side = 1 - side; if (this.duo) { this.cursor = own(this.side) + 3; this.hover = null; } } this.foeT = 0.75; this.emit('giliran', { side: this.side }); return; }
    if (this.duo) return;
    if (this.side === 1 && !this.calm && (this.foeT -= dt) <= 0) { const m = moves(this.board, 1), L = this.level; this.play(this.rnd() < L.dumb ? this.pick(m) : pikir(this.board, 1, L.depth).m); }
    if (this.side === 1 && this.calm && (this.foeT -= dt) <= 0) this.play(this.pick(moves(this.board, 1)));
  }
  tally() { this.hits = this.show[7]; this.score = this.hits * 50; }
  close() { // biji yang tersisa milik pemilik lubangnya
    for (const s of [0, 1]) for (const i of moves(this.board, s)) { this.board[store(s)] += this.board[i]; this.board[i] = 0; } this.show = this.board.slice(); this.tally(); const won = this.show[7] > 49; if (won) { this.bonus = 1; this.score += 1000; } this.finish(this.duo || won || this.daily ? 'win' : 'lose', won ? 'menang' : this.show[7] === 49 ? 'seri' : 'kalah');
  }
  stars() { return this.state !== 'win' || this.daily || this.duo ? 0 : this.show[7] >= 65 ? 3 : this.show[7] >= 56 ? 2 : 1; }
}
const SKILL = { jago: { depth: 2, dumb: 0 }, biasa: { depth: 0, dumb: 0.15 }, ceroboh: { depth: 0, dumb: 0.7 } };
function pilot(g, dt, skill = SKILL.biasa) { if (!g.ready()) { g.pilotT = 0.7; return; } if ((g.pilotT = (g.pilotT ?? 0.7) - dt) > 0) return; const m = moves(g.board, 0); if (m.length) g.play(g.rnd() < skill.dumb ? g.pick(m) : pikir(g.board, 0, skill.depth).m); }
root.Sim = { Game, LEVELS, SKILL, pilot, jalan, pikir, moves };
})(globalThis);
