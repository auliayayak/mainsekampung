// Kunang-Kunang: selendang di ujung galah ditarik mengelilingi kawanan. Yang menyala di dalam lingkaran pindah ke toples.
// Lingkaran tertutup saat selendang bertemu jejaknya sendiri. Tawon tidak boleh ikut, dan kelelawar tidak boleh menyambar selendangnya.
(function (root) {
'use strict';
const { Dasar, clamp } = root.Alat, TAU = Math.PI * 2;
// Batas gerak selendang, dan daerah tempat pusat kawanan berkeliling.
const KIRI = 20, KANAN = 980, ATAS = 318, BAWAH = 1000, KEBUN = [190, 810, 490, 830];
// PANJANG: kain paling panjang; ujung lamanya ikut tertarik. CUKUP dan LUAS: lingkaran terkecil yang dihitung.
// DEKAT: ujung yang hampir bertemu dianggap bertemu, supaya jari tidak harus pas.
const PANJANG = 1500, CUKUP = 260, LUAS = 7000, DEKAT = 44, RUAS = 14, LAJU = 2600, KEYS = 640;
const JEDA = 0.32, SAKIT = 0.9, TOPLES = 10, KAWANAN = 3, ANCANG = 1.2, TIUP = 1.5, TERBANG = 560, SAYAP = 36, AMAN = 12, KEDIP = 3.8, NYALA = 0.62;
const LEVELS = [
  ['Satu putaran', 'Lingkari yang berkumpul. Tawonnya jangan sampai ikut.', 20, 50, 10, 46, 1, false, false, false, false],
  ['Kedap-kedip', 'Yang sedang padam tidak ikut tertangkap. Tunggu sampai menyala.', 25, 60, 11, 52, 1, true, false, false, false],
  ['Kelelawar lewat', 'Lepas dulu selendangnya kalau kelelawar mau menyambar.', 30, 60, 11, 56, 1, false, true, false, false],
  ['Angin sawah', 'Anginnya menggeser semua. Lingkari di depan arah terbangnya.', 35, 64, 12, 60, 2, false, false, true, false],
  ['Agak pemalu', 'Mereka menjauh dari selendang. Lingkari dari jauh.', 35, 64, 12, 54, 2, false, false, false, true],
  ['Sarang tawon', 'Tawonnya banyak. Cari kawanan yang sedang ditinggal.', 34, 66, 13, 60, 4, false, false, false, false],
  ['Malam terakhir', 'Kedip, angin, tawon, dan kelelawar datang semua.', 40, 76, 14, 60, 2, true, true, true, false],
].map(([title, hint, target, time, isi, laju, tawon, kedip, kelelawar, angin, malu]) => ({ title, hint, target, time, isi, laju, tawon, kedip, kelelawar, angin, malu }));
const HARIAN = { time: 120, isi: 12, laju: 52, tawon: 1, kedip: false, kelelawar: false, angin: false, malu: false };
/** Poin satu lingkaran: tiap ekor bernilai lebih besar kalau tertangkap bersama-sama. Paling tinggi 60 per ekor. */
const poin = (n, beruntun) => n * (10 + 5 * Math.min(8, n) + 2 * Math.min(5, beruntun));

const jarak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/** Jarak titik p ke ruas a-b. */
function keRuas(p, a, b) { const x = b.x - a.x, y = b.y - a.y, n = x * x + y * y, u = n ? clamp(((p.x - a.x) * x + (p.y - a.y) * y) / n, 0, 1) : 0; return Math.hypot(p.x - a.x - x * u, p.y - a.y - y * u); }
function silang(a, b, p, q) { const s = (u, v, w) => (v.x - u.x) * (w.y - u.y) - (v.y - u.y) * (w.x - u.x); return s(a, b, p) * s(a, b, q) < 0 && s(p, q, a) * s(p, q, b) < 0; }
const luas = k => Math.abs(k.reduce((n, a, i) => { const b = k[(i + 1) % k.length]; return n + a.x * b.y - b.x * a.y; }, 0)) / 2;
function dalam(k, p) { let ya = false; for (let i = 0, j = k.length - 1; i < k.length; j = i++) { const a = k[i], b = k[j]; if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) ya = !ya; } return ya; }

class Game extends Dasar {
  constructor(opts) {
    super(opts, LEVELS, HARIAN);
    this.target = this.daily ? Infinity : this.level.target; this.nomor = 0; this.jeda = 0; this.gangguan = null; this.giliran = 5; this.lahir = [];
    this.me = { x: 610, y: 790 }; this.kain = []; this.antre = []; this.tahan = this.lepas = false; this.tombol = new Set();
    this.kawan = Array.from({ length: KAWANAN }, (_, i) => ({ x: [260, 740, 500][i], y: [560, 620, 800][i], ke: null, fase: i / KAWANAN + this.rnd() * 0.12 }));
    this.kunang = []; for (let i = 0; i < this.level.isi; i++) this.tambah(i % KAWANAN, true);
    this.tawon = []; while (this.tawon.length < this.atur('tawon')) this.datang();
  }
  /** Tantangan harian bertambah sulit tiap 15 detik. */
  atur(nama) {
    const n = Math.floor(this.t / 15); if (!this.daily) return this.level[nama];
    return { laju: 50 + n * 4, tawon: 1 + (n >= 2) + (n >= 5), kedip: n >= 3 && n % 2 === 1, kelelawar: n >= 1, angin: n >= 4, malu: false }[nama];
  }

  /* ---------- penghuni sawah ---------- */
  tambah(kel, awal = false) {
    const k = this.kawan[kel], a = this.rnd() * TAU, f = { id: ++this.nomor, kel, a, r: 24 + this.rnd() * 76, putar: (this.rnd() < 0.5 ? -1 : 1) * (0.25 + this.rnd() * 0.4), g: this.rnd() * TAU, vx: 0, vy: 0, t: 0 };
    if (awal) { f.x = k.x + Math.cos(a) * f.r; f.y = k.y + Math.sin(a) * f.r * 0.8; f.t = 1; } else { f.x = this.rnd() < 0.5 ? -40 : 1040; f.y = 420 + this.rnd() * 460; } // pendatang baru muncul dari rumpun di pinggir
    this.kunang.push(f);
  }
  datang() { const kiri = this.rnd() < 0.5; this.tawon.push({ x: this.t ? (kiri ? -50 : 1050) : kiri ? 90 : 910, y: 420 + this.rnd() * 420, vx: 0, vy: 0, ke: null, hinggap: 0, marah: 0, g: this.rnd() * TAU }); }
  /** Terang satu kawanan, 0 sampai 1. Satu kawanan berkedip bersama, dan meredup dulu sebelum padam. */
  terang(f) { if (this.calm || !this.atur('kedip')) return 1; const u = (this.t / KEDIP + this.kawan[f.kel].fase) % 1; return u < NYALA ? clamp(Math.min(u / 0.05, (NYALA - u) / 0.14), 0.3, 1) : 0; }
  hidup(dt) {
    const pelan = this.calm ? 0.45 : 1, laju = this.atur('laju') * pelan, [x0, x1, y0, y1] = KEBUN, g = this.gangguan, dorong = g?.jenis === 'angin' && g.t > ANCANG ? g.arah * 150 : 0;
    for (const k of this.kawan) {
      if (!k.ke || jarak(k, k.ke) < 30) for (let i = 0; i < 8; i++) { k.ke = { x: x0 + this.rnd() * (x1 - x0), y: y0 + this.rnd() * (y1 - y0) }; if (this.kawan.every(o => o === k || jarak(o.ke || o, k.ke) > 260)) break; }
      const n = jarak(k, k.ke) || 1; k.x = clamp(k.x + ((k.ke.x - k.x) / n * laju + dorong) * dt, x0 - 40, x1 + 40); k.y += (k.ke.y - k.y) / n * laju * dt;
    }
    const malu = this.atur('malu') && !this.calm && this.kain.length > 1;
    for (const f of this.kunang) {
      f.t += dt; f.a += f.putar * dt * pelan; const k = this.kawan[f.kel], r = f.r + Math.sin(this.t * 1.3 + f.g) * 14; let mx = (k.x + Math.cos(f.a) * r - f.x) * 1.9, my = (k.y + Math.sin(f.a) * r * 0.8 - f.y) * 1.9; const n = Math.hypot(mx, my), batas = 190; if (n > batas) { mx *= batas / n; my *= batas / n; }
      if (malu) { const d = jarak(f, this.me); if (d < 135) { const q = (135 - d) / 135 * 330; mx += (f.x - this.me.x) / (d || 1) * q; my += (f.y - this.me.y) / (d || 1) * q; } }
      const q = Math.min(1, dt * 5); f.vx += (mx + dorong * 0.5 - f.vx) * q; f.vy += (my - f.vy) * q; f.x += f.vx * dt; f.y = clamp(f.y + f.vy * dt, ATAS + 50, BAWAH - 50);
    }
    if (this.tawon.length < this.atur('tawon')) this.datang();
    for (const w of this.tawon) {
      w.marah = Math.max(0, w.marah - dt); if (!w.ke || jarak(w, w.ke) < 34) { if (w.ke && w.hinggap <= 0) w.hinggap = 0.7 + this.rnd() * 1.3; if (!w.ke || (w.hinggap -= dt) <= 0) { const k = this.rnd() < 0.36 && this.pick(this.kawan); w.hinggap = 0; w.ke = k ? { x: k.x + (this.rnd() - 0.5) * 120, y: k.y + (this.rnd() - 0.5) * 100 } : { x: 110 + this.rnd() * 780, y: 430 + this.rnd() * 480 }; } }
      const n = jarak(w, w.ke) || 1, v = Math.min(1, n / 60) * (105 + laju * 0.5) * pelan * (w.marah ? 2.2 : 1), q = Math.min(1, dt * 4); w.vx += ((w.ke.x - w.x) / n * v + dorong * 0.6 - w.vx) * q; w.vy += ((w.ke.y - w.y) / n * v + Math.sin(this.t * 4 + w.g) * 26 - w.vy) * q; w.x = clamp(w.x + w.vx * dt, -60, 1060); w.y = clamp(w.y + w.vy * dt, ATAS + 40, BAWAH - 40);
    }
    this.lahir = this.lahir.filter(s => { if ((s.t -= dt) > 0) return true; const isi = this.kawan.map((_, i) => this.kunang.filter(f => f.kel === i).length); this.tambah(isi.indexOf(Math.min(...isi))); return false; });
  }
  /** Kelelawar dan angin bergiliran, selalu didahului aba-aba. */
  ganggu(dt) {
    const g = this.gangguan; if (this.calm) return;
    if (!g) {
      const ada = ['kelelawar', 'angin'].filter(n => this.atur(n)); if (!ada.length || (this.giliran -= dt) > 0) return;
      const arah = this.rnd() < 0.5 ? -1 : 1; this.giliran = 4.2 + this.rnd() * 2.6; this.gangguan = { jenis: this.pick(ada), t: 0, arah, y: 450 + this.rnd() * 400, g: this.rnd() * TAU }; this.emit(this.gangguan.jenis, { arah, y: this.gangguan.y }); return;
    }
    g.t += dt; if (g.jenis === 'angin') { if (g.t > ANCANG + TIUP) this.gangguan = null; return; }
    const p = this.kelelawar(); if (!p) return; if (p.u > 1) { this.gangguan = null; return; }
    if (this.kain.length > 2 && this.kain.some((q, i) => i && keRuas(p, this.kain[i - 1], q) < SAYAP)) { const { x, y } = p; this.gulung(SAKIT); this.emit('robek', { x, y }); this.hurt('kelelawar'); }
  }
  /** Letak kelelawar saat ini atau `nanti` detik lagi, atau null selama masih aba-aba. */
  kelelawar(nanti = 0) { const g = this.gangguan; if (g?.jenis !== 'kelelawar') return null; const t = g.t + nanti - ANCANG; if (t < 0) return null; const s = t * TERBANG; return { x: g.arah > 0 ? s - 90 : 1090 - s, y: g.y + Math.sin(s / 150 + g.g) * 46, u: s / 1180 }; }

  /* ---------- selendang ---------- */
  get panjang() { let n = 0; for (let i = 1; i < this.kain.length; i++) n += jarak(this.kain[i - 1], this.kain[i]); return n; }
  gulung(jeda = 0) { this.kain = []; this.antre = []; this.jeda = Math.max(this.jeda, jeda); }
  /** Memajukan ujung selendang satu langkah kecil. true kalau lingkarannya tertutup. */
  tarik(p) {
    const k = this.kain, a = k.at(-1); this.me = { x: p.x, y: p.y }; if (!a) { k.push({ ...p }); return false; } if (jarak(a, p) < 1) return false; k.push({ ...p });
    let n = 0, dekat = -1, sela = DEKAT; const akhir = k.length - 1;
    for (let i = akhir - 1; i >= 0; i--) {
      if (i < akhir - 2 && silang(k[i], k[i + 1], a, p) && luas(k.slice(i + 1)) >= LUAS) return this.tutup(k.slice(i + 1));
      n += jarak(k[i], k[i + 1]); if (n > CUKUP) { const d = jarak(k[i], p); if (d < sela && luas(k.slice(i)) >= LUAS) { sela = d; dekat = i; } }
    }
    if (dekat >= 0) return this.tutup(k.slice(dekat)); while (n > PANJANG && k.length > 2) { n -= jarak(k[0], k[1]); k.shift(); } return false;
  }
  /** Tawon yang akan ikut kalau selendangnya ditutup sekarang. */
  get rawan() { return this.kain.length > 8 && this.panjang > CUKUP ? this.tawon.filter(w => this.masuk(this.kain, w)) : []; }
  /** Tawon yang hanya menyenggol tepi lingkaran tidak dihitung. */
  masuk(k, w) { return dalam(k, w) && k.every((a, i) => keRuas(w, a, k[(i + 1) % k.length]) > AMAN); }
  tutup(k) {
    const isi = this.kunang.filter(f => dalam(k, f)), kena = isi.filter(f => this.terang(f) > 0), w = this.tawon.find(w => this.masuk(k, w)), x = k.reduce((n, p) => n + p.x, 0) / k.length, y = k.reduce((n, p) => n + p.y, 0) / k.length, jejak = k.map(p => ({ ...p }));
    if (w) { this.gulung(SAKIT); w.marah = 1.4; w.ke = null; this.combo = 0; this.emit('sengat', { x: w.x, y: w.y, jejak }); if (!this.calm) this.hurt('tawon'); return true; }
    this.gulung(JEDA); if (!kena.length) { this.combo = 0; this.emit(isi.length ? 'padam' : 'kosong', { x, y, jejak }); return true; }
    const n = kena.length, dapat = poin(n, this.combo), dulu = Math.floor(this.hits / TOPLES); this.combo++; this.hits += n; this.score += dapat; this.kunang = this.kunang.filter(f => !kena.includes(f)); for (const _ of kena) this.lahir.push({ t: 0.5 + this.rnd() * 1.6 });
    this.emit('tangkap', { x, y, n, poin: dapat, combo: this.combo, jejak, kena: kena.map(f => ({ x: f.x, y: f.y, id: f.id })) });
    const penuh = Math.floor(this.hits / TOPLES) - dulu; if (penuh) { this.bonus += penuh; this.score += 150 * penuh; this.emit('penuh', { n: this.bonus }); }
    if (this.hits >= this.target) this.finish('win', 'cukup'); return true;
  }

  /* ---------- masukan ---------- */
  point(type, p) {
    if (type === 'cancel') { this.tahan = this.lepas = false; this.gulung(); return; }
    if (!p) return; const q = { x: clamp(p.x, KIRI, KANAN), y: clamp(p.y, ATAS, BAWAH) };
    if (type === 'hover') { if (!this.tahan && !this.keyboard) this.me = q; return; } this.keyboard = false;
    if (type === 'down') { this.gulung(); this.tahan = true; this.lepas = false; this.antre = [q]; this.me = q; this.emit('bentang', {}); }
    if (type === 'move' && this.tahan) this.antre.push(q); if (type === 'up' && this.tahan) { this.antre.push(q); this.tahan = false; this.lepas = true; }
  }
  key(code, down, ulang) {
    if (!code) { this.tombol.clear(); if (this.keyboard) { this.tahan = false; this.gulung(); } return false; }
    if (code.startsWith('Arrow')) { if (down && !this.keyboard) { this.keyboard = true; this.tahan = false; this.gulung(); } this.tombol[down ? 'add' : 'delete'](code); return true; }
    if (code !== 'Space') return false; if (!down || ulang) return true;
    // Spasi cukup ditekan sekali, karena banyak papan tombol tidak bisa membaca dua panah dan Spasi bersamaan.
    this.keyboard = true; this.lepas = false; this.tahan = !this.tahan; this.gulung(); if (this.tahan) this.emit('bentang', {}); return true;
  }
  gerak(dt) {
    if (this.jeda > 0) { this.jeda = Math.max(0, this.jeda - dt); if (this.antre.length) { this.me = this.antre.at(-1); this.antre = this.lepas ? [] : [this.me]; } if (this.lepas) this.lepas = false; if (!this.keyboard) return; }
    if (this.keyboard) {
      const t = this.tombol, ada = k => t.has(k) ? 1 : 0, x = ada('ArrowRight') - ada('ArrowLeft'), y = ada('ArrowDown') - ada('ArrowUp'), n = Math.hypot(x, y); if (!n) return;
      const p = { x: clamp(this.me.x + x / n * KEYS * dt, KIRI, KANAN), y: clamp(this.me.y + y / n * KEYS * dt, ATAS, BAWAH) }; if (this.tahan && !this.jeda) this.tarik(p); else this.me = p; return;
    }
    let sisa = LAJU * dt; while (this.antre.length && sisa > 0) {
      const ke = this.antre[0], a = this.kain.at(-1); if (!a) { this.kain.push({ ...ke }); this.me = { ...ke }; this.antre.shift(); continue; }
      const n = jarak(a, ke); if (n < 3) { this.antre.shift(); continue; } const l = Math.min(n, RUAS, sisa); sisa -= l; if (this.tarik({ x: a.x + (ke.x - a.x) / n * l, y: a.y + (ke.y - a.y) / n * l })) { this.lepas = false; return; }
    }
    if (this.lepas && !this.antre.length) { // jari diangkat sebelum ujungnya bertemu: lingkaran yang hampir jadi tetap dihitung
      this.lepas = false; const k = this.kain, n = this.panjang; if (n > CUKUP && jarak(k[0], k.at(-1)) < Math.max(110, n * 0.24) && luas(k) >= LUAS) this.tutup(k); else this.gulung();
    }
  }
  step(dt) { if (this.clock(dt)) return; this.hidup(dt); this.ganggu(dt); if (this.state === 'play') this.gerak(dt); }
}

// laju: cepatnya menarik selendang. goyang: seberapa melenceng. pikir: jeda sebelum lingkaran berikutnya. lalai: peluang tidak melihat tawon dan kelelawar.
const SKILL = {
  jago: { laju: 1150, goyang: 5, pikir: 0.35, lalai: 0.01, sempit: 26 },
  biasa: { laju: 720, goyang: 13, pikir: 0.8, lalai: 0.1, sempit: 34 },
  ceroboh: { laju: 470, goyang: 24, pikir: 1.3, lalai: 0.42, sempit: 46 },
};
/** Lingkaran terbaik di sekitar tiap kawanan. */
function incar(g, skill, awas) {
  let baik = null, nilai = 0;
  for (let kel = 0; kel < KAWANAN; kel++) for (const cukup of [110, 82, 60]) {
    const k = g.kawan[kel], isi = g.kunang.filter(f => f.kel === kel && f.t > 0.8 && jarak(f, k) < cukup + 20 && g.terang(f) >= 0.9); if (!isi.length) continue;
    const x = isi.reduce((n, f) => n + f.x, 0) / isi.length, y = isi.reduce((n, f) => n + f.y, 0) / isi.length, r = clamp(Math.max(...isi.map(f => Math.hypot(f.x - x, f.y - y))) + skill.sempit, 66, 185);
    if (awas && g.tawon.some(w => Math.hypot(w.x - x, w.y - y) < r + 75)) continue; const v = poin(isi.length, 0) / (skill.pikir + r * TAU / skill.laju); if (v > nilai) { nilai = v; baik = { kel, r, dx: x - k.x, dy: y - k.y }; }
  }
  return baik;
}
function pilot(g, dt, skill = SKILL.biasa) {
  if (g.state !== 'play') return; if (g.jeda) { if (g.tahan) g.point('cancel'); g.rencana = null; g.rest = skill.pikir * (0.7 + g.rnd() * 0.6); return; }
  let q = g.rencana; const bahaya = g.gangguan?.jenis === 'kelelawar' && g.gangguan.t > ANCANG - 0.5;
  if (!q) { if ((g.rest = (g.rest ?? skill.pikir) - dt) > 0) return; const awas = g.rnd() >= skill.lalai; if (awas && bahaya) return; q = incar(g, skill, awas); if (!q) { g.rest = 0.15; return; } Object.assign(q, { awas, a: 1.2 + g.rnd() * 0.8, s: 0, arah: g.rnd() < 0.5 ? -1 : 1, g: g.rnd() * TAU }); g.rencana = q; }
  const k = g.kawan[q.kel], cx = k.x + q.dx, cy = k.y + q.dy; if (q.awas && (bahaya || g.tawon.some(w => Math.hypot(w.x - cx, w.y - cy) < q.r + 8))) { if (g.tahan) g.point('cancel'); g.rencana = null; g.rest = 0.25; return; }
  q.s += skill.laju / q.r * dt; const a = q.a + q.arah * q.s, r = q.r + Math.sin(q.s * 2.3 + q.g) * skill.goyang, p = { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }; g.point(g.tahan ? 'move' : 'down', p); if (q.s > TAU * 1.2) { g.point('up', p); g.rencana = null; g.rest = skill.pikir; }
}
root.Sim = { Game, LEVELS, SKILL, pilot, poin, dalam, luas, KIRI, KANAN, ATAS, BAWAH, PANJANG, CUKUP, LUAS, DEKAT, JEDA, SAKIT, TOPLES, ANCANG, TIUP, TERBANG, SAYAP, KEDIP, NYALA };
})(globalThis);
