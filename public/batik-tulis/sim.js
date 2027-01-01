// Ikuti garis motif dengan canting, jaga malamnya jangan menetes, lalu kainnya dicelup.
// Titik di kain memakai koordinat arena. Kalau berangin, kainnya condong; kain(p) mengembalikan titik layar ke kain.
(function (root) {
'use strict';
const { Dasar, clamp } = root.Alat;
const TENGAH = { x: 500, y: 690 }, LEBAR = 800, TINGGI = 600, ATAS = TENGAH.y - TINGGI / 2, WAJAN = { x: 792, y: 1092, r: 135 };
const JARAK = 8, MULAI = 74, INTIP = 140, LAJU = 820, LAJU_PANAH = 400, CELUP = 2.3;
const TAU = Math.PI * 2;

/* ---------- motif ---------- */
/** Menyusun ulang kurva f(0..1) menjadi titik berjarak sama. tutup: garisnya kembali ke titik awal. */
function kurva(f, tutup = false) {
  const p = [f(0)]; let [x, y] = p[0], sisa = JARAK;
  for (let i = 1; i <= 1600; i++) {
    const [u, v] = f(i / 1600); let n = Math.hypot(u - x, v - y);
    while (n >= sisa) { x += (u - x) * sisa / n; y += (v - y) * sisa / n; p.push([x, y]); n = Math.hypot(u - x, v - y); sisa = JARAK; }
    sisa -= n; x = u; y = v;
  }
  return { p: p.map(([a, b]) => [a + TENGAH.x, b + TENGAH.y]), tutup };
}
const putar = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const ombak = (y, tinggi, n, fase = 0, w = 325) => kurva(t => [w * (2 * t - 1), y + tinggi * Math.sin(t * TAU * n + fase)]);
/** Lingkaran berkelopak: n lekukan sedalam d. */
const kembang = (x, y, r, n = 0, d = 0) => kurva(t => { const a = t * TAU - Math.PI / 2, q = r + d * Math.cos(n * t * TAU); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }, true);
/** Daun lonjong yang meruncing di kedua ujung. Mulai dari ujung luarnya. */
const daun = (x, y, a, p, l) => kurva(t => { const q = t * TAU, [u, v] = putar(Math.cos(q) * p, Math.sin(q) * l * (1 - 0.28 * Math.cos(q) ** 2), a); return [x + u, y + v]; }, true);
const awan = (s, n, y) => kurva(t => { const a = Math.PI * (1 + t), q = s * (1 + 0.17 * Math.abs(Math.sin(n * t * Math.PI))); return [Math.cos(a) * 268 * q, y + Math.sin(a) * 262 * q]; });
const MOTIF = {
  lereng: () => [-165, 0, 165].map((y, i) => ombak(y, 46, 1.5, i * Math.PI)),
  kawung: () => [-3, -1, 1, 3].map(i => { const a = i * Math.PI / 4; return daun(Math.cos(a) * 176, Math.sin(a) * 148, Math.atan2(Math.sin(a) * 148, Math.cos(a) * 176), 142, 78); }),
  parang: () => [-258, -86, 86, 258].map(x => kurva(t => [x + 92 * (1 - 2 * t) - 62 * Math.sin(t * TAU), 232 * (2 * t - 1)])),
  truntum: () => [kembang(0, 0, 158, 5, 52), kembang(0, 0, 54), ...[-1, 1].map(s => kurva(t => [s * (322 - 92 * Math.sin(t * Math.PI)), 215 * (2 * t - 1)]))],
  mega: () => [awan(1, 5, 118), awan(0.64, 3, 118), awan(0.3, 1, 118), ombak(214, 30, 2)],
  ceplok: () => [kurva(t => { const a = t * TAU - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), q = 1 / (Math.abs(c) ** 1.25 + Math.abs(s) ** 1.25) ** (1 / 1.25); return [c * q * 292, s * q * 234]; }, true), kembang(0, 0, 92, 4, 22), ...[[-1, -1], [1, 1]].map(([u, v]) => kurva(t => { const a = t * Math.PI / 2; return [u * (335 - 165 * Math.cos(a)), v * (238 - 130 * Math.sin(a))]; }))],
  sekar: () => [kembang(0, -96, 104, 6, 26), kurva(t => [-46 * Math.sin(t * TAU), 52 + 186 * t]), daun(-178, 128, Math.PI - 0.3, 132, 66), daun(178, 128, 0.3, 132, 66)],
  mina: () => [kurva(t => { const a = t * TAU; return [-34 - 262 * (Math.cos(a) - Math.sin(a) ** 2 * 0.72), 262 * Math.cos(a) * Math.sin(a) * 0.98]; }, true), ombak(-208, 24, 2.5), ombak(208, 24, 2.5, Math.PI)],
};
// muat: panjang garis dari satu canting penuh. lebar: seberapa jauh canting boleh meleset. netes: lama berhenti sampai malamnya jatuh. angin: condong kain.
const LEVELS = [
  ['Garis pertama', 'Tahan di titik merah, lalu ikuti garisnya.', ['lereng', 'kawung'], 45, 1700, 60, 1.6, 0],
  ['Bunga kawung', 'Garisnya melingkar. Jangan berhenti terlalu lama.', ['kawung', 'sekar', 'kawung'], 50, 1600, 58, 1.45, 0],
  ['Parang miring', 'Isi cantingnya sebelum menyambung garis panjang.', ['parang', 'lereng', 'ceplok', 'parang'], 56, 1350, 56, 1.35, 0],
  ['Truntum', 'Banyak tikungan. Pelan di lekukannya.', ['truntum', 'kawung', 'truntum', 'sekar'], 56, 1500, 54, 1.25, 0],
  ['Angin sore', 'Kainnya berayun. Ikuti geraknya.', ['mega', 'lereng', 'mina', 'mega'], 58, 1500, 54, 1.25, 0.05],
  ['Pesanan hajatan', 'Cantingnya kecil, jadi sering-sering isi malam.', ['ceplok', 'sekar', 'parang', 'mina', 'truntum'], 69, 900, 54, 1.2, 0],
  ['Kain Mbah', 'Motif campur, berangin, dan Mbah ikut menonton.', ['mega', 'truntum', 'parang', 'mina', 'ceplok', 'sekar'], 80, 1200, 52, 1.1, 0.055],
].map(([title, hint, motif, time, muat, lebar, netes, angin]) => ({ title, hint, motif, time, muat, lebar, netes, angin }));
const HARIAN = { motif: [], time: 120, muat: 1300, lebar: 54, netes: 1.3, angin: 0 };
const jauh = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

class Game extends Dasar {
  constructor(opts) {
    super(opts, LEVELS, HARIAN);
    this.jadi = 0; this.target = this.daily ? Infinity : this.level.motif.length; this.isi = 1; this.condong = 0; this.noda = [];
    this.jari = this.layang = null; this.tombol = new Set(); this.aktif = null; this.laju = 0; this.kocok = [];
    this.gelar();
  }
  /** Membentangkan kain baru. Di tantangan harian, kedelapan motif keluar semua sebelum ada yang berulang. */
  gelar() {
    if (this.daily && !this.kocok.length) { const k = Object.keys(MOTIF); while (k.length) this.kocok.push(k.splice(Math.floor(this.rnd() * k.length), 1)[0]); }
    this.motif = this.daily ? this.kocok.shift() : this.level.motif[this.jadi];
    this.garis = MOTIF[this.motif]().map(g => ({ ...g, s: 0, panjang: (g.p.length - 1) * JARAK, lilin: [], meleset: 0, tuntas: false }));
    this.noda = []; this.fase = 'canting'; this.lepas(); this.cursor = 0;
  }
  lepas() { this.aktif = null; this.diam = 0; this.laju = 0; }
  /** Latihan berhenti setelah satu garis, supaya teks terakhirnya sempat dibaca. */
  get selesaiLatih() { return this.calm && this.hits > 0; }
  /** Angin di tantangan harian baru datang setelah kain keempat. */
  get angin() { return this.daily ? Math.min(0.05, Math.max(0, this.jadi - 3) * 0.017) : this.level.angin; }
  kain(p) { return [p.x - this.condong * (p.y - ATAS), p.y]; }
  layar([x, y]) { return { x: x + this.condong * (y - ATAS), y }; }
  titik(g, s) { return g.p[clamp(Math.round(s / JARAK), 0, g.p.length - 1)]; }
  /** Ujung canting di kain: titik garis yang sedang dikerjakan. */
  get ujung() { const g = this.garis[this.aktif]; return g ? this.titik(g, g.s) : null; }
  diWajan(p) { return Math.hypot(p.x - WAJAN.x, p.y - WAJAN.y) < WAJAN.r; }

  /* ---------- canting ---------- */
  isiMalam() {
    if (this.isi > 0.97) return;
    this.isi = 1; this.emit('isi', { x: WAJAN.x, y: WAJAN.y });
  }
  balik(g) { g.p.reverse(); }
  /** Menempelkan canting di garis nomor i. */
  tempel(i) {
    if (this.isi <= 0) { if (!this.ingat) { this.ingat = true; this.emit('kosong', this.layar(this.titik(this.garis[i], this.garis[i].s))); } return false; }
    const g = this.garis[i]; this.aktif = this.cursor = i; this.awal = g.s; this.diam = 0;
    this.emit('tempel', this.layar(this.titik(g, g.s))); return true;
  }
  /** Garis yang bisa dimulai atau disambung di dekat titik q. Garis terbuka boleh dimulai dari kedua ujungnya. */
  cari(q) {
    let pilih = -1, dekat = MULAI, akhir = false;
    this.garis.forEach((g, i) => {
      if (g.tuntas) return;
      const d = jauh(q, this.titik(g, g.s)), e = g.s || g.tutup ? Infinity : jauh(q, g.p.at(-1));
      if (Math.min(d, e) < dekat) { dekat = Math.min(d, e); pilih = i; akhir = e < d; }
    });
    if (pilih >= 0 && this.isi > 0 && akhir) this.balik(this.garis[pilih]);
    return pilih;
  }
  ikuti(dt) {
    const q = this.kain(this.jari);
    if (this.diWajan(this.jari)) { this.lepas(); this.isiMalam(); return; }
    if (this.aktif === null) { if (this.kunci) return; const i = this.cari(q); if (i < 0 || !this.tempel(i)) return; }
    const g = this.garis[this.aktif], { lebar } = this.level;
    // Lingkaran boleh diputari ke dua arah: gerakan pertama yang menentukan.
    if (g.tutup && !g.s && jauh(q, g.p[0]) > 14 && jauh(q, g.p.at(-6)) < jauh(q, g.p[5])) this.balik(g);
    let tuju = g.s, d = Infinity, nilai = Infinity;
    for (let s = g.s; s <= Math.min(g.panjang, g.s + INTIP); s += JARAK) { const n = jauh(q, this.titik(g, s)), v = n + (s - g.s) * 0.06; if (v < nilai) { nilai = v; d = n; tuju = s; } }
    if (d > lebar) {
      if (g.s - this.awal < 46) this.lepas(); // baru menempel, atau hanya lewat: tidak dihukum
      else if (g.p.some(p => jauh(q, p) < lebar)) { this.emit('putus', { ...this.jari }); this.lepas(); }
      else this.gagal('coret', q);
      return;
    }
    this.maju(g, Math.min(tuju - g.s, LAJU * dt), d, q, dt);
  }
  maju(g, n, meleset, q, dt) {
    const { muat, netes } = this.level; n = Math.min(n, this.isi * muat);
    const dari = g.s; g.s += n; g.meleset += meleset * n; this.isi = Math.max(0, this.isi - n / muat); this.laju = n / dt;
    for (let s = Math.ceil(dari / JARAK) * JARAK; s <= g.s; s += JARAK) if (s > dari || !g.lilin.length) {
      // Garis malamnya mengikuti goyangan tangan, tapi tidak pernah sejauh jarinya.
      const [x, y] = this.titik(g, s), f = Math.min(0.3, 15 / (meleset || 1)); g.lilin.push([x + (q[0] - x) * f, y + (q[1] - y) * f]);
    }
    if (g.s >= g.panjang - 10) { this.tuntas(g, q); return; }
    if (this.isi <= 0) { this.ingat = true; this.emit('kosong', this.layar(this.titik(g, g.s))); this.lepas(); if (this.keyboard) this.cursor = -1; return; }
    this.diam = n < 40 * dt ? this.diam + dt : Math.max(0, this.diam - dt * 4);
    if (this.diam >= netes) this.gagal('netes', this.titik(g, g.s));
  }
  tuntas(g) {
    g.s = g.panjang; g.tuntas = true; if (g.tutup) g.lilin.push(g.lilin[0]);
    const rapi = clamp(1.3 - g.meleset / g.panjang / (this.level.lebar * 0.5), 0, 1), poin = 100 + 10 * Math.round(rapi * 10), [x, y] = this.titik(g, g.panjang / 2);
    this.hits++; this.combo++; this.score += poin; this.lepas(); this.emit('garis', { ...this.layar([x, y]), poin, rapi });
    if (this.calm) this.isi = Math.min(this.isi, 0.15);
    this.cursor = Math.max(0, this.garis.findIndex(h => !h.tuntas));
    if (this.garis.every(h => h.tuntas)) {
      this.jadi++; this.bonus++; this.score += 200; this.fase = 'celup'; this.jeda = CELUP; this.emit('motif', { motif: this.motif, n: this.jadi });
      if (this.jadi >= this.target) this.finish('win', 'jadi');
    }
  }
  /** why: 'coret' (keluar garis) atau 'netes' (terlalu lama diam). Garis yang sudah jadi tidak hilang. */
  gagal(why, q) {
    const g = this.garis[this.aktif], dari = this.titik(g, g.s);
    this.noda.push({ why, dari, ke: q }); this.lepas(); this.kunci = true; this.emit('gagal', { why, ...this.layar(q) });
    if (!this.calm) this.hurt(why);
  }

  /* ---------- masukan ---------- */
  get bisa() { return this.state === 'play' && this.fase === 'canting' && !this.selesaiLatih; }
  point(type, p) {
    if (type === 'hover') { this.layang = { x: p.x, y: p.y }; return; }
    if (type === 'up' || type === 'cancel') { this.jari = null; this.layang = null; this.kunci = this.ingat = false; if (!this.keyboard) this.lepas(); return; }
    if (type === 'down') { if (this.keyboard) this.lepas(); this.keyboard = this.kunci = this.ingat = false; if (this.calm && this.diWajan(p)) this.isiMalam(); }
    else if (!this.jari) return;
    this.jari = { x: p.x, y: p.y };
  }
  panah() { const t = this.tombol, ada = k => t.has(k) ? 1 : 0; return [ada('ArrowRight') - ada('ArrowLeft'), ada('ArrowDown') - ada('ArrowUp')]; }
  /** Tempat yang bisa dipilih papan tombol: wajan (-1) dan sambungan tiap garis yang belum jadi. */
  tempat(i) { return i < 0 ? [WAJAN.x, WAJAN.y] : this.titik(this.garis[i], this.garis[i].s); }
  geser(dx, dy) {
    const a = this.tempat(this.cursor); let pilih = this.cursor, baik = Infinity;
    for (let i = -1; i < this.garis.length; i++) {
      if (i === this.cursor || this.garis[i]?.tuntas) continue;
      const [x, y] = this.tempat(i), maju = (x - a[0]) * dx + (y - a[1]) * dy, samping = Math.abs((x - a[0]) * dy) + Math.abs((y - a[1]) * dx);
      if (maju < 12 || maju + samping * 2 >= baik) continue;
      baik = maju + samping * 2; pilih = i;
    }
    this.cursor = pilih;
  }
  key(code, down, repeat) {
    if (!code) { this.tombol.clear(); if (this.keyboard) this.lepas(); return false; }
    const arah = code.startsWith('Arrow'), aksi = code === 'Space' || code === 'Enter';
    if (!arah && !aksi) return false;
    if (arah) this.tombol[down ? 'add' : 'delete'](code);
    if (!down || repeat || this.state !== 'play') return true;
    if (!this.keyboard) { this.keyboard = true; this.jari = this.layang = null; this.lepas(); }
    if (aksi && this.calm && this.cursor < 0) { this.isiMalam(); return true; }
    if (!this.bisa) { if (arah) this.geser(...this.panah()); return true; }
    if (arah) { if (this.aktif === null) this.geser(...this.panah()); return true; }
    this.ingat = false;
    if (this.aktif !== null) this.lepas(); // Spasi lagi: canting diangkat
    else if (this.cursor < 0) { this.isiMalam(); this.cursor = Math.max(0, this.garis.findIndex(g => !g.tuntas)); }
    else if (this.isi <= 0) this.cursor = -1;
    else this.tempel(this.cursor);
    return true;
  }
  /** Papan tombol: canting melaju di garis selama panahnya kira-kira searah. */
  ikutiPanah(dt) {
    const g = this.garis[this.aktif]; let [dx, dy] = this.panah(); const n = Math.hypot(dx, dy); let cocok = 0;
    if (n) {
      dx /= n; dy /= n; const arah = (a, b) => { const m = jauh(a, b) || 1; return ((b[0] - a[0]) * dx + (b[1] - a[1]) * dy) / m; };
      if (!g.s) { const k = g.tutup ? arah(g.p[0], g.p.at(-6)) : -1; if (k > arah(g.p[0], g.p[5])) this.balik(g); }
      cocok = arah(this.titik(g, g.s), this.titik(g, g.s + 40));
    }
    const [x, y] = this.titik(g, g.s); this.maju(g, cocok > 0.3 ? LAJU_PANAH * dt * (0.45 + 0.55 * cocok) : 0, n ? 34 * (1 - Math.max(0, cocok)) : 0, [x, y], dt);
  }
  step(dt) {
    if (this.fase === 'celup' && this.state === 'play' && !this.calm && this.level.time) this.time += dt; // waktu berhenti selama kain dicelup
    if (this.clock(dt)) return;
    this.condong = this.angin * Math.sin(this.t * 1.75);
    if (this.fase === 'celup') { if ((this.jeda -= dt) <= 0) this.gelar(); return; }
    this.laju = 0; if (!this.bisa) return;
    if (this.keyboard) { if (this.aktif !== null) this.ikutiPanah(dt); } else if (this.jari) this.ikuti(dt);
  }
  /** Untuk panah latihan: garis yang dikerjakan lebih dulu, atau null kalau cantingnya sudah menempel. */
  saran() { return this.aktif === null && this.bisa ? 0 : null; }
}

// laju: kecepatan tangan. goyang: simpangan dari garis. pindah: jeda antargaris. coret, lamun: peluang keluar garis dan melamun tiap garis.
const SKILL = {
  jago: { laju: 640, goyang: 7, pindah: 0.24, coret: 0, lamun: 0 },
  biasa: { laju: 430, goyang: 17, pindah: 0.42, coret: 0.03, lamun: 0.025 },
  ceroboh: { laju: 330, goyang: 30, pindah: 0.7, coret: 0.13, lamun: 0.08 },
};
function pilot(g, dt, skill = SKILL.biasa) {
  if (!g.bisa) { if (g.jari) g.point('up'); g.bot = null; return; }
  if ((g.rest = (g.rest ?? skill.pindah) - dt) > 0) return;
  const istirahat = n => { g.rest = n * (0.8 + g.rnd() * 0.45); }, b = g.bot;
  if (!b) {
    if (g.jari) { g.point('up'); g.akhir ??= [500, 690]; }
    const sisa = h => h.panjang - h.s, dari = g.akhir || [500, 1100];
    const [i] = g.garis.map((h, i) => [i, h]).filter(([, h]) => !h.tuntas).sort(([, a], [, c]) => jauh(dari, g.titik(a, a.s)) - jauh(dari, g.titik(c, c.s)))[0];
    if (g.isi < 0.95 && g.isi * g.level.muat < Math.min(sisa(g.garis[i]) + 20, g.level.muat * 0.5)) { g.point('down', WAJAN); g.akhir = [WAJAN.x, WAJAN.y]; g.step(0); istirahat(skill.pindah * 1.3); return; }
    const h = g.garis[i], a = g.rnd();
    g.bot = { h, s: h.s, fase: g.rnd() * TAU, salah: a < skill.coret ? 'coret' : a < skill.coret + skill.lamun ? 'lamun' : '', di: h.s + 70 + g.rnd() * Math.max(0, sisa(h) - 90) };
    g.point('down', g.layar(g.titik(h, h.s))); return;
  }
  const { h } = b;
  if (h.tuntas || g.isi <= 0 || g.kunci) { g.akhir = g.titik(h, h.s); g.bot = null; g.point('up'); istirahat(skill.pindah); return; }
  const salah = b.salah && b.s >= b.di;
  if (!(salah && b.salah === 'lamun')) b.s = Math.min(h.panjang, h.s + 90, b.s + skill.laju * (0.85 + 0.15 * Math.sin(b.s / 90 + b.fase)) * dt);
  const [x, y] = g.titik(h, b.s), [u, v] = g.titik(h, b.s + 16), [p, q] = g.titik(h, b.s - 16), n = Math.hypot(u - p, v - q) || 1;
  const k = salah && b.salah === 'coret' ? (b.luar = (b.luar || 0) + 420 * dt) : skill.goyang * Math.sin(b.s / 70 + b.fase);
  g.point('move', g.layar([x - (v - q) / n * k, y + (u - p) / n * k]));
}
root.Sim = { Game, LEVELS, SKILL, MOTIF, pilot, TENGAH, LEBAR, TINGGI, ATAS, WAJAN, CELUP };
})(globalThis);
