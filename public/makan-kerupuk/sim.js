// Makan Kerupuk: lomba tujuh belasan tanpa tangan. Gigit dari pinggir, sisakan ikatannya untuk suapan terakhir.
// Kerupuk disimpan sebagai sel kecil. Gigitan menghapus sel di dalam lingkaran mulut, dan sel yang terputus dari ikatan ikut rontok.
(function (root) {
'use strict';
const { Dasar, clamp } = root.Alat, TAU = Math.PI * 2;
// PALANG: tinggi bambu. TALI: panjang tali sampai ikatan. R: jari-jari kerupuk. INTI: bagian tengah yang ditelan sekaligus di akhir.
const PALANG = 215, TALI = 435, R = 170, INTI = 58, SEL = 12;
// Jari-jari mulut dari sekadar ketuk sampai terbuka penuh, dan lamanya membuka.
// IKAT: ikatan baru putus kalau masuk cukup dalam, jadi yang nyaris tidak dihukum.
const KECIL = 46, LEBAR = 86, BUKA = 0.5, LAJU = 2600, KUNYAH = 0.26, GANTI = 1.15, PEDAS = 1.5, SISA = 0.07, IKAT = 0.9, ANCANG = 0.9, TIUP = 0.9;
const LEVELS = [
  ['Gigit pinggirnya', 'Mulai dari pinggir. Ikatannya jangan sampai kena gigit.', 2, 42, 0.16, 2.1, 0, 0, false, false],
  ['Tali panjang', 'Ayunannya lebih lebar. Gigit saat kerupuknya berbalik arah.', 3, 44, 0.34, 2.2, 0, 0, false, false],
  ['Kena sambal', 'Gigit yang merah, kamu kepedasan. Potong sekelilingnya supaya rontok.', 4, 50, 0.26, 2.2, 1, 0, false, false],
  ['Angin sore', 'Daun beterbangan dulu, lalu anginnya mendorong kerupuk.', 4, 46, 0.26, 2.3, 0, 0, true, false],
  ['Kerupuk berputar', 'Talinya terpelintir. Tunggu bagian yang masih utuh lewat.', 5, 50, 0.24, 2.3, 0, 0.9, false, false],
  ['Tetangga iseng', 'Ada yang menarik palang. Tahan dulu kalau talinya bergetar.', 5, 54, 0.4, 2.4, 1, 0, false, true],
  ['Final RT', 'Angin, sambal, dan tetangga iseng datang semua.', 6, 56, 0.44, 2.5, 1, 0.5, true, true],
].map(([title, hint, target, time, ayun, irama, sambal, putar, angin, iseng]) => ({ title, hint, target, time, ayun, irama, sambal, putar, angin, iseng }));
const HARIAN = { time: 120, ayun: 0.2, irama: 2.2, sambal: 0, putar: 0, angin: false, iseng: false };
/** Poin satu gigitan: makin banyak yang masuk mulut dan makin panjang beruntunnya, makin besar. */
const poin = (sel, beruntun) => Math.min(200, 10 + Math.round(sel * 0.8) + Math.min(10, beruntun) * 5);

class Game extends Dasar {
  constructor(opts) {
    super(opts, LEVELS, HARIAN);
    this.target = this.daily ? Infinity : this.level.target; this.habis = 0; this.nomor = 0; this.jeda = 0; this.giliran = 4.5; this.gangguan = null;
    this.me = { x: 500, y: 900, buka: 0, fase: 'santai', t: 0, lama: 0 }; this.tuju = null; this.tahan = this.lepas = false; this.tombol = new Set();
    this.gantung();
  }
  /** Tantangan harian bertambah sulit tiap kerupuk. */
  atur(nama) {
    const n = this.habis; if (!this.daily) return this.level[nama];
    return { ayun: Math.min(0.4, 0.18 + n * 0.03), irama: Math.min(2.6, 2.1 + n * 0.05), sambal: n >= 2 && n % 2 === 0 ? 1 : 0, putar: n >= 4 && n % 3 === 1 ? 0.9 : 0, angin: n >= 3, iseng: n >= 5 }[nama];
  }

  /* ---------- kerupuk ---------- */
  gantung() {
    const sel = [], pedas = []; if (!this.calm) for (let i = 0; i < this.atur('sambal'); i++) { const a = this.rnd() * TAU; pedas.push([Math.cos(a) * 122, Math.sin(a) * 122, 44]); }
    for (let y = -R; y <= R; y += SEL) for (let x = -R; x <= R; x += SEL) { const d = Math.hypot(x, y); if (d < R - 3) sel.push({ x, y, d, ada: true, pedas: pedas.some(p => Math.hypot(x - p[0], y - p[1]) < p[2]) }); }
    const sisi = this.rnd() < 0.5 ? -1 : 1, kr = this.kerupuk = { id: ++this.nomor, v: 0, sel, pedas, gigitan: [], a: sisi * this.atur('ayun'), va: 0, putar: this.rnd() * TAU, vp: 0, naik: 0, vn: 0, ragam: Math.floor(this.rnd() * 4), t: 0, arah: sisi };
    kr.peta = new Map(sel.map(s => [s.x + ',' + s.y, s])); kr.penuh = sel.filter(s => s.d > INTI && !s.pedas).length; this.emit('gantung', {});
  }
  /** Letak ikatan di layar. Kerupuk miring mengikuti talinya. */
  get ikatan() { const k = this.kerupuk, l = TALI - k.naik; return { x: 500 + Math.sin(k.a) * l, y: PALANG + Math.cos(k.a) * l, miring: k.putar - k.a }; }
  /** Dari layar ke kerupuk, dan sebaliknya. */
  dalam(p) { const q = this.ikatan, c = Math.cos(q.miring), s = Math.sin(q.miring), x = p.x - q.x, y = p.y - q.y; return { x: x * c + y * s, y: y * c - x * s }; }
  luar(p) { const q = this.ikatan, c = Math.cos(q.miring), s = Math.sin(q.miring); return { x: q.x + p.x * c - p.y * s, y: q.y + p.x * s + p.y * c }; }
  /** Bagian yang masih harus dimakan, 1 sampai 0. Sambal boleh ditinggal. */
  get sisa() { const k = this.kerupuk; return k.sel.reduce((n, s) => n + (s.ada && s.d > INTI && !s.pedas), 0) / k.penuh; }
  get mulut() { return KECIL + (LEBAR - KECIL) * this.me.buka; }
  /** Ikatan ada di dalam mulut: kalau digigit sekarang, kerupuknya jatuh. */
  get rawan() { const q = this.ikatan; return !this.jeda && Math.hypot(q.x - this.me.x, q.y - this.me.y) < this.mulut * IKAT; }
  ayun(dt) {
    const k = this.kerupuk, w = this.atur('irama'), mau = this.calm ? 0.1 : this.atur('ayun'), lebar = Math.hypot(k.a, k.va / w); k.t += dt;
    let dorong = -w * w * Math.sin(k.a) + k.va * (mau - lebar) * 1.3; if (lebar < 0.02) k.va += k.arah * 0.05;
    const g = this.gangguan; if (g?.jenis === 'angin' && g.t > ANCANG) dorong += g.arah * 1.5;
    k.va += dorong * dt; k.a = clamp(k.a + k.va * dt, -0.72, 0.72); k.vp += (this.atur('putar') * k.arah * (this.calm ? 0 : 1) - k.vp) * 1.6 * dt; k.putar += k.vp * dt;
    k.vn += (-95 * k.naik - 5 * k.vn) * dt; k.naik += k.vn * dt;
  }
  /** Angin dan tarikan palang bergiliran, selalu didahului aba-aba. */
  ganggu(dt) {
    const g = this.gangguan; if (this.calm) return;
    if (g) { g.t += dt; if (g.jenis === 'iseng' && !g.tarik && g.t > ANCANG) { g.tarik = true; this.kerupuk.vn = 950; this.emit('tarik', {}); } if (g.t > ANCANG + TIUP) this.gangguan = null; return; }
    const ada = ['angin', 'iseng'].filter(n => this.atur(n)); if (!ada.length || (this.giliran -= dt) > 0) return;
    this.giliran = 4 + this.rnd() * 2.5; const jenis = this.pick(ada); this.gangguan = { jenis, t: 0, arah: this.rnd() < 0.5 ? -1 : 1 }; this.emit(jenis, { arah: this.gangguan.arah });
  }

  /* ---------- menggigit ---------- */
  gigit() {
    const { me, kerupuk: k } = this, r = this.mulut, q = this.dalam(me), kena = k.sel.filter(s => s.ada && Math.hypot(s.x - q.x, s.y - q.y) < r), { x, y, buka } = me;
    this.lepas = false; me.fase = 'kunyah'; me.t = 0; me.buka = 0;
    if (!kena.length) { me.lama = 0.22; this.combo = 0; this.emit('kosong', { x, y }); return; }
    const ikat = Math.hypot(q.x, q.y) < r * IKAT; me.lama = KUNYAH + 0.3 * buka; for (const s of kena) s.ada = false; k.gigitan.push([q.x, q.y, r]); k.v++;
    if (ikat) { this.rontok(k.sel.filter(s => s.ada), true); this.jeda = GANTI; this.emit('jatuh', { x, y }); if (!this.calm) this.hurt('ikatan'); return; }
    const pedas = kena.filter(s => s.pedas).length >= 3; this.combo = pedas ? 0 : this.combo + 1; const dapat = poin(kena.length, this.combo - 1); this.hits++; this.score += dapat;
    // Gigitan mendorong kerupuk menjauh dan memelintir talinya.
    const p = this.ikatan, sisi = clamp((p.x - x) / R, -1, 1); k.va += sisi * 0.45 * (0.5 + buka); k.vp += clamp((y - p.y) / R, -1, 1) * sisi * 1.4;
    this.emit('gigit', { x, y, n: kena.length, poin: dapat, buka, combo: this.combo });
    if (pedas) { me.fase = 'pedas'; me.lama = PEDAS; this.emit('pedas', { x, y }); }
    this.lepaskan(); if (this.sisa <= SISA) this.ludes();
  }
  /** Sel yang tidak lagi tersambung ke ikatan ikut rontok, tanpa poin. */
  lepaskan() {
    const k = this.kerupuk, antre = k.sel.filter(s => s.ada && s.d < 27), sambung = new Set(antre);
    while (antre.length) { const s = antre.pop(); for (const [u, v] of [[SEL, 0], [-SEL, 0], [0, SEL], [0, -SEL]]) { const t = k.peta.get((s.x + u) + ',' + (s.y + v)); if (t?.ada && !sambung.has(t)) { sambung.add(t); antre.push(t); } } }
    this.rontok(k.sel.filter(s => s.ada && !sambung.has(s)));
  }
  rontok(sel, semua = false) { if (!sel.length) return; for (const s of sel) s.ada = false; this.kerupuk.v++; this.emit('rontok', { sel, semua, ...this.ikatan }); }
  ludes() {
    const q = this.ikatan; this.habis++; this.bonus++; this.score += 150; this.jeda = GANTI; this.kerupuk.sel.forEach(s => { s.ada = false; }); this.kerupuk.v++; this.emit('ludes', { x: q.x, y: q.y, n: this.habis });
    if (this.habis >= this.target) this.finish('win', 'cukup');
  }

  /* ---------- masukan ---------- */
  point(type, p) {
    if (type === 'cancel') { this.tahan = this.lepas = false; return; }
    if (p) { this.keyboard = false; this.tuju = { x: clamp(p.x, 40, 960), y: clamp(p.y, 300, 1060) }; }
    if (type === 'down') { this.tahan = true; this.lepas = false; } if (type === 'up' && this.tahan) { this.tahan = false; this.lepas = true; }
  }
  key(code, down, ulang) {
    if (!code) { this.tombol.clear(); this.tahan = false; return false; }
    if (code.startsWith('Arrow')) { this.tombol[down ? 'add' : 'delete'](code); if (down) this.papan(); return true; }
    if (code !== 'Space') return false; if (ulang) return true;
    this.papan(); if (down) { this.tahan = true; this.lepas = false; } else if (this.tahan) { this.tahan = false; this.lepas = true; } return true;
  }
  /** Mulut mulai dari pinggir kanan kerupuk saat papan tombol pertama dipakai. */
  papan() { if (!this.keyboard) { this.keyboard = true; this.tuju = { x: 500 + R * 0.85, y: PALANG + TALI }; } }
  gerak(dt) {
    const { me } = this, t = this.tombol, ada = k => t.has(k) ? 1 : 0;
    if (t.size && this.tuju) { const x = ada('ArrowRight') - ada('ArrowLeft'), y = ada('ArrowDown') - ada('ArrowUp'), n = Math.hypot(x, y) || 1; this.tuju = { x: clamp(this.tuju.x + x / n * 520 * dt, 40, 960), y: clamp(this.tuju.y + y / n * 520 * dt, 300, 1060) }; }
    me.t += dt;
    if (me.fase === 'kunyah' || me.fase === 'pedas') { if (me.t < me.lama) { if (this.lepas && me.lama - me.t > 0.3) this.lepas = false; return; } me.fase = 'santai'; me.t = 0; }
    if (this.jeda) { if (!this.tahan) this.lepas = false; return; }
    if (me.fase === 'santai') { if (!this.tahan && !this.lepas) return; me.fase = 'mangap'; me.t = me.buka = 0; this.emit('mangap', {}); }
    if (!this.tahan && !this.lepas) { me.fase = 'santai'; me.buka = 0; return; }
    const dx = this.tuju.x - me.x, dy = this.tuju.y - me.y, n = Math.hypot(dx, dy), l = Math.min(n, LAJU * dt); if (n) { me.x += dx / n * l; me.y += dy / n * l; }
    me.buka = Math.min(1, me.buka + dt / BUKA); if (this.lepas && n - l < 1) this.gigit();
  }
  step(dt) {
    if (this.clock(dt)) return; this.ayun(dt); this.ganggu(dt);
    if (this.jeda && (this.jeda = Math.max(0, this.jeda - dt)) === 0) this.gantung();
    this.gerak(dt);
  }
  saran() { return this.jeda ? null : 0; }
}

// meleset: salah bidik. lebar: seberapa lebar membuka mulut. awas: jarak aman dari ikatan. pikir: jeda sebelum membidik lagi. rabun: peluang tidak melihat sambal.
const SKILL = {
  jago: { meleset: 7, lebar: 1, awas: 16, pikir: 0.1, rabun: 0 },
  biasa: { meleset: 17, lebar: 0.85, awas: 25, pikir: 0.34, rabun: 0.25 },
  ceroboh: { meleset: 34, lebar: 0.9, awas: 20, pikir: 0.62, rabun: 0.8 },
};
/** Titik gigit terbaik menurut letaknya di kerupuk, jauh dari ikatan. */
function bidik(g, skill) {
  const r = KECIL + (LEBAR - KECIL) * skill.lebar, sel = g.kerupuk.sel.filter(s => s.ada), lihat = g.rnd() >= skill.rabun; let baik = null, nilai = 0;
  for (let i = 0; i < 20; i++) for (const d of [r + skill.awas, r + skill.awas + 24, 158]) {
    const a = (i + g.rnd() * 0.5) / 20 * TAU, x = Math.cos(a) * d, y = Math.sin(a) * d; let n = 0;
    for (const s of sel) if ((s.x - x) ** 2 + (s.y - y) ** 2 < r * r) n += s.pedas ? (lihat ? -60 : 1) : s.d > INTI ? 1 : 0.1;
    if (n > nilai) { nilai = n; baik = { x, y }; }
  }
  return baik;
}
function pilot(g, dt, skill = SKILL.biasa) {
  const { me } = g; if (g.state !== 'play') return; if (g.jeda || me.fase === 'kunyah' || me.fase === 'pedas') { g.rencana = null; if (g.tahan) g.point('cancel'); return; }
  if (!g.rencana) { g.rest = (g.rest ?? skill.pikir) - dt; if (g.rest > 0) return; g.rest = skill.pikir * (0.7 + g.rnd() * 0.6); const q = bidik(g, skill); if (!q) return; const a = g.rnd() * TAU, n = (g.rnd() + g.rnd()) * skill.meleset; g.rencana = { q, dx: Math.cos(a) * n, dy: Math.sin(a) * n }; }
  const p = g.luar(g.rencana.q), to = { x: p.x + g.rencana.dx, y: p.y + g.rencana.dy }; g.point(g.tahan ? 'move' : 'down', to);
  const goyang = g.gangguan && g.gangguan.t > ANCANG - 0.15 && skill !== SKILL.ceroboh; if (me.buka >= skill.lebar - 0.01 && !goyang && Math.hypot(to.x - me.x, to.y - me.y) < 60) { g.point('up', to); g.rencana = null; }
}
root.Sim = { Game, LEVELS, SKILL, pilot, poin, PALANG, TALI, R, INTI, SEL, KECIL, LEBAR, BUKA, GANTI, PEDAS, ANCANG, TIUP };
})(globalThis);
