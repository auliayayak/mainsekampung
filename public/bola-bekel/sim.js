// Lempar bola, sapu biji sebanyak yang diminta, lalu tangkap bolanya setelah satu pantulan.
// Satu babak selesai setelah keenam bijinya terambil.
(function (root) {
'use strict';
const { Dasar, clamp } = root.Alat;
const LEVELS = [
  ['Satu-satu', 'Ambil satu biji tiap lemparan.', [1, 1], 0, 1.15, 60, 60],
  ['Dua-dua', 'Sekali lempar, dua biji.', [1, 2, 2, 2], 0, 1.1, 60, 60],
  ['Sekali sapu', 'Geser jari melewati beberapa biji sekaligus.', [2, 2, 3, 3, 3], 0, 1.04, 55, 60],
  ['Awas kerikil', 'Jangan menyentuh batu abu-abu.', [1, 2, 2, 3, 3], 1, 1, 65, 90],
  ['Bola liar', 'Lihat ke mana bolanya memantul.', [2, 3, 4, 2, 3, 4], 1, 0.96, 55, 250],
  ['Segenggam', 'Cari biji yang berdekatan sebelum melempar.', [3, 4, 5, 3, 4, 5, 5], 2, 0.94, 55, 270],
  ['Sampai enam', 'Satu dulu, lalu naik sampai enam.', [1, 2, 3, 4, 5, 6], 2, 0.89, 55, 270],
].map(([title, hint, babak, kerikil, tempo, time, liar]) => ({ title, hint, babak, kerikil, tempo, time, liar }));
const HARIAN = { babak: [1, 2, 3, 4, 5, 6], kerikil: 1, tempo: 1, time: 120, liar: 240 };
const BIJI = 6, LANTAI = 560, BERAT = 900, PANTUL = 0.75, JEDA = 0.35;
// Jangkauan jari: ketukan boleh agak meleset, sapuan harus benar-benar lewat di atas bijinya.
const KETUK = 105, SAPU = 58, TANGKAP = 190;
/** Jarak titik (x, y) ke ruas garis a-b. */
function jarak(x, y, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, n = dx * dx + dy * dy, f = n ? clamp(((x - a.x) * dx + (y - a.y) * dy) / n, 0, 1) : 0;
  return Math.hypot(a.x + dx * f - x, a.y + dy * f - y);
}

class Game extends Dasar {
  constructor(opts) {
    super(opts, LEVELS, HARIAN);
    this.babak = 0; this.cursor = 0; this.ball = { x: 500, h: 0 };
    this.target = this.daily ? Infinity : this.level.babak.length * BIJI;
    this.tebar();
  }
  /** Banyaknya biji sekali ambil di babak ini. Sisa yang lebih sedikit diambil semuanya. */
  get minta() { return Math.min(this.level.babak[this.babak % this.level.babak.length], this.biji.filter(b => !b.kerikil && !b.simpan).length); }
  get genggam() { return this.biji.filter(b => b.ambil).length; }
  get cukup() { return this.genggam >= this.minta; }
  /** Tantangan harian makin cepat tiap enam babak, sampai batas yang masih terkejar. */
  get tempo() { return (this.calm ? 1.35 : 1) * (this.daily ? Math.max(0.64, 0.9 ** Math.floor(this.babak / 6)) : 1) * this.level.tempo; }
  get bisaTangkap() { return this.fase === 'udara' && this.mantul && this.cukup; }

  tebar() {
    const n = BIJI + this.level.kerikil;
    do {
      this.biji = [];
      for (let coba = 0; coba < 300 && this.biji.length < n; coba++) {
        const x = 120 + this.rnd() * 760, y = 805 + this.rnd() * 320;
        if (this.biji.every(b => Math.hypot(b.x - x, b.y - y) >= 150)) this.biji.push({ x, y, a: (this.rnd() - 0.5) * 2.4, kerikil: this.biji.length >= BIJI, ambil: false, simpan: false });
      }
    } while (this.biji.length < n);
    this.cursor = 0; this.pegang(0.5);
  }
  pegang(jeda = JEDA) { this.fase = 'pegang'; this.jeda = jeda; this.ball.x = 500; this.ball.h = 0; }

  lempar() {
    if (this.state !== 'play' || this.fase !== 'pegang' || this.jeda > 0 || (this.calm && this.hits)) return;
    const { liar } = this.level, arah = this.rnd() < 0.5 ? -1 : 1;
    this.fase = 'udara'; this.udara = 0; this.mantul = false; this.sentuh = false;
    this.lama = (1.1 + 0.14 * this.minta) * this.tempo;
    this.jatuhDi = 500 + arah * liar * (0.45 + 0.55 * this.rnd()) * 0.6;
    this.akhirDi = 500 + arah * liar * (0.6 + 0.4 * this.rnd());
    this.emit('lempar');
  }
  ambil(i) {
    const b = this.biji[i];
    if (this.fase !== 'udara' || !b || b.ambil || b.simpan || this.cukup) return;
    if (b.kerikil) { this.gagal('kerikil', b.x, b.y); return; }
    b.ambil = true; this.emit('ambil', { x: b.x, y: b.y, n: this.genggam });
  }
  /** Menangkap sebelum bola memantul tidak dihukum, hanya diingatkan. */
  tangkap() {
    if (this.fase !== 'udara' || !this.cukup) return;
    if (!this.mantul) { if (!this.sentuh) { this.sentuh = true; this.emit('sabar'); } return; }
    const n = this.genggam, { x, h } = this.ball;
    for (const b of this.biji) if (b.ambil) { b.ambil = false; b.simpan = true; }
    this.hits += n; this.score += n * 100; this.combo++;
    this.emit('tangkap', { n, x, y: LANTAI - h });
    if (this.minta) { this.pegang(); return; }
    this.bonus++; this.score += 300; this.babak++; this.emit('tuntas');
    if (this.hits >= this.target) { this.fase = 'pegang'; this.jeda = 1; this.ball.h = 0; this.finish('win', 'bersih'); } else this.tebar();
  }
  gagal(why, x, y) {
    for (const b of this.biji) b.ambil = false;
    this.fase = 'gagal'; this.jeda = 0.9; this.emit('gagal', { why, x, y });
    if (!this.calm) this.hurt(why);
  }

  terdekat(p, jangkau, dari = p) {
    let pilih = -1, dekat = jangkau;
    this.biji.forEach((b, i) => { const d = b.ambil || b.simpan ? Infinity : jarak(b.x, b.y, dari, p); if (d < dekat) { dekat = d; pilih = i; } });
    return pilih;
  }
  diBola(p, r) { return Math.hypot(p.x - this.ball.x, p.y - (LANTAI - this.ball.h)) < r; }
  point(type, p) {
    if (type === 'up' || type === 'cancel') { this.tekan = false; this.jejak = null; return; }
    if (type === 'down') {
      this.keyboard = false;
      const utama = !this.tekan; this.tekan = true;
      if (this.fase === 'pegang') { this.jejak = null; this.lempar(); return; }
      if (utama) this.jejak = { x: p.x, y: p.y }; // jari kedua hanya mengetuk, supaya jalur sapuan jari pertama tidak melompat
      if (!this.cukup) this.ambil(this.terdekat(p, KETUK));
      else if (this.diBola(p, TANGKAP)) this.tangkap();
      return;
    }
    if (type !== 'move' || !this.jejak) return;
    const dari = this.jejak; this.jejak = { x: p.x, y: p.y };
    // Satu gerakan cepat bisa melewati beberapa biji. Ambil menurut urutan dilewati.
    const lewat = this.biji.map((b, i) => [i, b]).filter(([, b]) => !b.ambil && !b.simpan && jarak(b.x, b.y, dari, p) < SAPU)
      .sort(([, a], [, b]) => Math.hypot(a.x - dari.x, a.y - dari.y) - Math.hypot(b.x - dari.x, b.y - dari.y));
    for (const [i] of lewat) this.ambil(i);
    if (this.bisaTangkap && this.diBola(p, 110)) this.tangkap();
  }
  /** Biji berikutnya ke arah panah: yang lurus didahulukan daripada yang dekat tapi menyamping. */
  geser(dx, dy) {
    const a = this.biji[this.cursor]; let pilih = this.cursor, baik = Infinity;
    this.biji.forEach((b, i) => {
      const maju = (b.x - a.x) * dx + (b.y - a.y) * dy, samping = Math.abs((b.x - a.x) * dy) + Math.abs((b.y - a.y) * dx);
      if (i === this.cursor || b.ambil || b.simpan || maju < 20 || maju + samping * 2 >= baik) return;
      baik = maju + samping * 2; pilih = i;
    });
    this.cursor = pilih;
  }
  key(code, down, repeat) {
    const aksi = code === 'Space' || code === 'Enter', d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[code];
    if (!down) { if (aksi || !code) this.spasi = false; return aksi || !!d; }
    if (!aksi && !d) return false;
    if (repeat || this.state !== 'play') return true;
    this.keyboard = true;
    if (d) { this.geser(...d); if (this.spasi) this.ambil(this.cursor); return true; } // Spasi ditahan sambil menekan panah = menyapu
    if (this.fase === 'pegang') this.lempar();
    else if (this.cukup) this.tangkap();
    else { this.spasi = true; this.ambil(this.cursor); }
    return true;
  }

  step(dt) {
    if (this.clock(dt)) return;
    if (this.jeda > 0 && (this.jeda -= dt) <= 0 && this.fase === 'gagal') this.pegang(0.1);
    if (this.fase !== 'udara') return;
    const t = this.udara += dt, { lama } = this, lama2 = lama * PANTUL;
    if (!this.mantul && t >= lama) { this.mantul = true; this.emit('mantul', { x: this.jatuhDi, y: LANTAI }); }
    if (t >= lama + lama2) { this.ball.h = 0; this.ball.x = this.akhirDi; this.gagal('jatuh', this.akhirDi, LANTAI); return; }
    const u = this.mantul ? t - lama : t, T = this.mantul ? lama2 : lama, f = u / T;
    this.ball.h = BERAT / 2 * u * (T - u);
    this.ball.x = this.mantul ? this.jatuhDi + (this.akhirDi - this.jatuhDi) * f : 500 + (this.jatuhDi - 500) * f;
  }
  /** Untuk panah latihan: 'bola', nomor biji, atau null kalau pemain cukup menunggu. */
  saran() {
    if (this.fase === 'pegang') return this.jeda > 0 ? null : 'bola';
    if (this.fase !== 'udara') return null;
    return this.cukup ? (this.mantul ? 'bola' : null) : this.biji.findIndex(b => !b.kerikil && !b.ambil && !b.simpan);
  }
}

// reaksi: jeda sebelum biji pertama dan sebelum menangkap. ketuk: jeda antarbiji.
const SKILL = {
  jago: { lempar: 0.15, reaksi: 0.28, ketuk: 0.2, salah: 0, lupa: 0 },
  biasa: { lempar: 0.5, reaksi: 0.5, ketuk: 0.38, salah: 0.006, lupa: 0.025 },
  ceroboh: { lempar: 0.8, reaksi: 0.72, ketuk: 0.58, salah: 0.05, lupa: 0.14 },
};
function pilot(g, dt, skill = SKILL.biasa) {
  if (g.state !== 'play' || g.fase === 'gagal' || (g.rest = (g.rest ?? skill.lempar) - dt) > 0) return;
  const acak = () => 0.85 + g.rnd() * 0.35;
  if (g.fase === 'pegang') {
    if (g.jeda > 0) return;
    g.lempar(); g.lupa = g.rnd() < skill.lupa; g.tangan = { x: 500, y: 800 }; g.rest = skill.reaksi * acak(); return;
  }
  if (!g.cukup) {
    const { x, y } = g.tangan, batu = g.biji.findIndex(b => b.kerikil);
    const [i] = g.biji.map((b, i) => [i, b]).filter(([, b]) => !b.kerikil && !b.ambil && !b.simpan).sort(([, a], [, b]) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
    g.tangan = g.biji[i]; g.ambil(batu >= 0 && g.rnd() < skill.salah ? batu : i); g.rest = (g.cukup ? skill.reaksi : skill.ketuk) * acak(); return;
  }
  if (g.mantul && !g.lupa) { g.tangkap(); g.rest = skill.lempar * acak(); }
}
root.Sim = { Game, LEVELS, SKILL, pilot, BIJI, LANTAI };
})(globalThis);
