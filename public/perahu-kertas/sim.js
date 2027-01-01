// Perahu kertas di selokan habis hujan: ketuk airnya, riaknya mendorong perahu lewat gerbang bambu.
// u = jarak dari tengah selokan, d = jarak menyusuri arus. layar() dan air() mengubahnya ke titik layar dan sebaliknya.
(function (root) {
'use strict';
const { Dasar, clamp } = root.Alat;
/* ---------- pandangan ---------- */
// Selokan dilihat dari belakang perahu. Y: tinggi perahu di layar, H: titik hilang, F: makin kecil makin curam.
const X = 500, Y = 890, H = 300, F = 950, JAUH = 4200;
/* ---------- air ---------- */
// JANGKAU: sejauh mana riak terasa. DORONG: dorongan riak tepat di sebelahnya. RAMBAT: laju lingkaran riak.
const JANGKAU = 340, DORONG = 430, RAMBAT = 1100, UMUR = 0.75, GESEK = 1.5, MAKS = 560, R = 34, ULANG = 0.34, KARAM = 1.05;
const LEVELS = [
  ['Habis hujan', 'Ketuk air di sebelah perahu. Riaknya mendorong perahu menjauh.', 11, 46, 235, 118, 0, 0.5, ['batu']],
  ['Selokan berkelok', 'Di tikungan, arus menyeret perahu ke sisi luar.', 14, 50, 250, 108, 0.8, 0.6, ['batu', 'batu', 'dua']],
  ['Sandal hanyut', 'Sandal juga bisa didorong riak. Singkirkan dari jalan.', 15, 56, 260, 104, 0.35, 0.8, ['sandal', 'sandal', 'batu']],
  ['Pusaran air', 'Pusaran menarik perahu. Lewat agak jauh, atau dorong lebih cepat.', 16, 58, 265, 102, 0.3, 0.8, ['pusaran', 'pusaran', 'batu', 'sandal']],
  ['Kodok lompat', 'Kodok yang menunduk sebentar lagi lompat, dan riaknya besar.', 17, 54, 270, 98, 0.6, 0.9, ['kodok', 'kodok', 'batu', 'dua']],
  ['Arus deras', 'Airnya kencang. Dorong dari depan untuk mengerem.', 20, 56, 335, 98, 0.6, 0.85, ['batu', 'dua', 'sandal', 'kodok']],
  ['Selokan Mbah', 'Semua ada di sini, dan gerbangnya lebih sempit.', 22, 62, 315, 88, 0.9, 1, ['batu', 'dua', 'sandal', 'pusaran', 'kodok']],
].map(([title, hint, target, time, arus, celah, belok, padat, isi]) => ({ title, hint, target, time, arus, celah, belok, padat, isi }));
const HARIAN = { time: 120, arus: 240, celah: 112, belok: 0.5, padat: 0.7, isi: ['batu'] };
const LEBAR = 310, JARAK = 570;
const jauh = (a, b) => Math.hypot(a.u - b.u, a.d - b.d);

class Game extends Dasar {
  constructor(opts) {
    super(opts, LEVELS, HARIAN);
    this.target = this.daily ? Infinity : this.level.target;
    this.cam = 0; this.benda = []; this.riak = []; this.depan = 330; this.nomor = 0; this.lalu = 0; this.kapal = 0;
    this.wait = 0; this.tombol = new Set(); this.jari = null; this.ulang = 0;
    this.me = { u: 0, d: 0, vu: 0, vd: this.arus, kebal: 0 }; this.fase = 'main';
  }
  /** Tantangan harian makin deras, makin sempit, dan makin ramai. */
  get arus() { return this.daily ? Math.min(345, 240 + this.nomor * 2.6) : this.level.arus; }
  get celah() { return this.daily ? Math.max(88, 112 - this.nomor * 0.7) : this.level.celah; }
  get isi() {
    if (!this.daily) return this.level.isi;
    const n = this.nomor; return ['batu', 'batu', ...(n > 7 ? ['sandal', 'dua'] : []), ...(n > 14 ? ['pusaran'] : []), ...(n > 21 ? ['kodok', 'sandal'] : [])];
  }
  /** Latihan berhenti setelah satu gerbang, supaya teks terakhirnya sempat dibaca. */
  get selesaiLatih() { return this.calm && this.hits > 0; }

  /* ---------- pandangan ---------- */
  /** Letak tengah selokan, yang berkelok ke kiri dan kanan. */
  kelok(d) { return this.level.belok * (250 * Math.sin(d / 900) + 110 * Math.sin(d / 430)); }
  lengkung(d) { return -this.level.belok * (250 / 810000 * Math.sin(d / 900) + 110 / 184900 * Math.sin(d / 430)); }
  layar(u, d) { const p = F / Math.max(F * 0.3, F + d - this.cam); return { x: X + (u + this.kelok(d) - this.kelok(this.cam)) * p, y: H + (Y - H) * p, p }; }
  /** Titik layar ke permukaan air. Ketukan di luar selokan dianggap mengenai tepi airnya. */
  air({ x, y }) {
    const p = clamp((y - H) / (Y - H), 0.34, 2.4), d = this.cam + F / p - F;
    return { u: clamp((x - X) / p + this.kelok(this.cam) - this.kelok(d), -LEBAR, LEBAR), d };
  }

  /* ---------- riak ---------- */
  ciprat(u, d) {
    if (this.wait > 0 || this.state !== 'play' || this.selesaiLatih) return false;
    this.wait = 0.13; this.buat(u, d, 1); this.emit('ciprat', this.layar(u, d)); return true;
  }
  buat(u, d, kuat) { this.riak.push({ u, d, kuat, t: 0, kena: new Set() }); }
  rambat(dt) {
    const badan = [...this.benda.filter(b => b.jenis === 'sandal')]; if (this.fase === 'main') badan.push(this.me);
    for (const r of this.riak) {
      r.t += dt; r.d += this.arus * dt; const muka = r.t * RAMBAT;
      for (const b of badan) {
        const n = jauh(b, r); if (r.kena.has(b) || n > muka || n > JANGKAU) continue;
        // Riak yang muncul tepat di bawah perahu mendorongnya maju.
        r.kena.add(b); const k = DORONG * r.kuat * (1 - n / JANGKAU) * (b === this.me ? 1 : 0.9), tepat = n < 12;
        b.vu += tepat ? 0 : (b.u - r.u) / n * k; b.vd += tepat ? k * 0.7 : (b.d - r.d) / n * k;
      }
    }
    this.riak = this.riak.filter(r => r.t < UMUR);
  }

  /* ---------- isi selokan ---------- */
  susun() {
    while (this.depan < this.cam + JAUH) {
      const i = this.nomor++, d = this.depan += JARAK, w = this.calm ? 140 : this.celah, batas = LEBAR - w - 24;
      let u = clamp(this.lalu + (this.rnd() < 0.5 ? -1 : 1) * (70 + this.rnd() * 190), -batas, batas); if (!i) u = this.rnd() < 0.5 ? -130 : 130;
      if (i >= 2 && !this.calm && this.rnd() < this.level.padat) this.rintang(d - JARAK / 2, (this.lalu + u) / 2);
      this.benda.push({ jenis: 'gerbang', u, d, w, nomor: i }); this.lalu = u;
    }
    this.benda = this.benda.filter(b => b.d > this.cam - 520);
  }
  rintang(d, tengah) {
    const jenis = this.pick(this.isi), acak = n => (this.rnd() - 0.5) * 2 * n, batu = (u, r) => this.benda.push({ jenis: 'batu', u, d: d + acak(30), r, s: this.rnd() });
    if (jenis === 'batu') batu(clamp(tengah + acak(130), -230, 230), 46 + this.rnd() * 16);
    if (jenis === 'dua') { const u = clamp(tengah + acak(90), -130, 130); batu(u - 155, 42 + this.rnd() * 10); batu(u + 155, 42 + this.rnd() * 10); }
    if (jenis === 'sandal') this.benda.push({ jenis, u: clamp(tengah + acak(110), -220, 220), d: d + 150, r: 42, vu: 0, vd: 0, a: this.rnd() * 6.28, s: this.rnd() });
    if (jenis === 'pusaran') this.benda.push({ jenis, u: clamp(tengah + acak(150), -190, 190), d, r: 165, inti: 30, arah: this.rnd() < 0.5 ? -1 : 1 });
    if (jenis === 'kodok') { const sisi = this.rnd() < 0.5 ? -1 : 1; this.benda.push({ jenis, sisi, u: sisi * (LEBAR - 52), dari: sisi * (LEBAR - 52), ke: clamp(tengah + acak(70), -130, 130), d, t: 0, fase: 'duduk' }); }
  }
  hanyut(b, dt) {
    const { me } = this;
    if (b.jenis === 'sandal') {
      if (b.d - this.cam > 1500) return;
      b.vd += (this.arus * 0.25 - b.vd) * GESEK * dt; b.vu -= b.vu * GESEK * dt; b.u += b.vu * dt; b.d += b.vd * dt; b.a += (0.25 + b.vu / 160) * dt;
      const tepi = LEBAR - b.r; if (Math.abs(b.u) > tepi) { b.u = Math.sign(b.u) * tepi; b.vu *= -0.5; }
    }
    if (b.jenis === 'kodok' && b.fase !== 'pergi') {
      if (b.fase === 'duduk') { if (b.d - me.d < 560 && b.d > me.d) { b.fase = 'ancang'; b.t = 0; this.emit('ancang', this.layar(b.u, b.d)); } return; }
      b.t += dt;
      if (b.fase === 'ancang' && b.t > 0.6) { b.fase = 'lompat'; b.t = 0; this.emit('lompat', this.layar(b.u, b.d)); }
      if (b.fase === 'lompat') { const f = Math.min(1, b.t / 0.5); b.u = b.dari + (b.ke - b.dari) * f; if (f === 1) { b.fase = 'pergi'; this.buat(b.u, b.d, 0.85); this.emit('cebur', this.layar(b.u, b.d)); } }
    }
    if (b.jenis === 'pusaran' && this.fase === 'main' && me.kebal <= 0) {
      const n = jauh(me, b) || 1; if (n > b.r) return;
      const k = 760 * (1 - n / b.r) + 130, x = (b.u - me.u) / n, y = (b.d - me.d) / n;
      me.vu += (x * k - y * k * 0.35 * b.arah) * dt; me.vd += (y * k + x * k * 0.35 * b.arah) * dt;
    }
  }

  /* ---------- perahu ---------- */
  layarkan(dt) {
    const { me } = this, { arus } = this;
    me.kebal -= dt; me.vd += (arus - me.vd) * GESEK * dt; me.vu -= me.vu * GESEK * dt;
    me.vu -= this.lengkung(me.d) * me.vd * me.vd * 1.5 * dt; // di tikungan, arus menyeret ke sisi luar
    me.vu = clamp(me.vu, -460, 460); me.vd = clamp(me.vd, 50, MAKS); const dulu = me.d; me.u += me.vu * dt; me.d += me.vd * dt;
    const tepi = LEBAR - R; if (Math.abs(me.u) > tepi) { const keras = Math.abs(me.vu); me.u = Math.sign(me.u) * tepi; me.vu *= -0.4; if (keras > 90) { me.vd *= 0.75; this.emit('tepi', this.layar(Math.sign(me.u) * LEBAR, me.d)); } }
    for (const b of this.benda) {
      if (b.jenis === 'gerbang') { if (!b.hasil && dulu < b.d && me.d >= b.d) this.lewat(b); continue; }
      const r = b.jenis === 'pusaran' ? b.inti : b.jenis === 'kodok' ? 0 : b.r + R * 0.8;
      if (r && me.kebal <= 0 && jauh(me, b) < r) { this.karam(b); return; }
    }
  }
  lewat(b) {
    if (Math.abs(this.me.u - b.u) > b.w - 10) { b.hasil = 'luput'; this.combo = 0; this.emit('lolos', this.layar(b.u, b.d)); return; }
    b.hasil = 'lulus'; b.saat = this.t; const poin = 100 + 20 * Math.min(5, this.combo); this.hits++; this.combo++; this.score += poin;
    this.emit('gerbang', { ...this.layar(b.u, b.d), poin, n: this.combo });
    if (this.hits >= this.target) this.finish('win', 'sampai');
  }
  karam(b) {
    const { me } = this, why = b.jenis;
    if (this.calm) { me.kebal = 1; me.vu = (me.u < b.u ? -1 : 1) * 260; return; }
    this.fase = 'karam'; this.pulih = KARAM; this.jari = null; me.vu = me.vd = 0; if (why === 'pusaran') { me.u = b.u; me.d = b.d; }
    this.emit('karam', { ...this.layar(me.u, me.d), why }); this.hurt(why);
  }
  /** Perahu baru diturunkan di tempat yang paling lega. */
  turunkan() {
    const { me } = this, lega = u => Math.min(400, ...this.benda.filter(b => b.jenis !== 'gerbang' && b.jenis !== 'kodok').map(b => Math.hypot(b.u - u, Math.max(0, Math.abs(b.d - me.d - 120) - 120))));
    me.u = [0, -120, 120, -220, 220].sort((a, b) => lega(b) - lega(a))[0]; me.vu = 0; me.vd = this.arus * 0.6; me.kebal = 1.5; this.kapal++; this.fase = 'main'; this.emit('baru', this.layar(me.u, me.d));
  }

  /* ---------- masukan ---------- */
  point(type, p) {
    if (type === 'hover') return;
    if (type === 'up' || type === 'cancel') { this.jari = null; return; }
    if (type === 'down') { this.keyboard = false; this.ulang = ULANG; const q = this.air(p); this.ciprat(q.u, q.d); }
    else if (!this.jari) return;
    this.jari = { x: p.x, y: p.y };
  }
  panah() { const t = this.tombol, ada = k => t.has(k) ? 1 : 0; return [ada('ArrowRight') - ada('ArrowLeft'), Math.max(ada('ArrowUp'), ada('Space')) - ada('ArrowDown')]; }
  /** Papan tombol: riak muncul di sisi yang berlawanan, jadi perahu bergerak searah panahnya. */
  dorong() { const [x, y] = this.panah(), n = Math.hypot(x, y); return !!n && this.ciprat(this.me.u - x / n * 165, this.me.d - y / n * 165); }
  key(code, down, repeat) {
    if (!code) { this.tombol.clear(); return false; }
    if (code === 'Enter') code = 'Space';
    if (!code.startsWith('Arrow') && code !== 'Space') return false;
    this.tombol[down ? 'add' : 'delete'](code);
    if (down && !repeat && this.state === 'play') { this.keyboard = true; this.ulang = ULANG; this.dorong(); }
    return true;
  }
  step(dt) {
    if (this.clock(dt)) { for (const r of this.riak) r.t += dt; return; }
    this.wait = Math.max(0, this.wait - dt); this.susun();
    if (this.selesaiLatih) { this.rambat(dt); return; }
    if ((this.jari || this.tombol.size) && (this.ulang -= dt) <= 0) { // jari atau panah yang ditahan terus menciprat
      this.ulang = ULANG; if (this.jari) { const q = this.air(this.jari); this.ciprat(q.u, q.d); } else this.dorong();
    }
    this.rambat(dt); for (const b of this.benda) this.hanyut(b, dt);
    if (this.fase === 'main') this.layarkan(dt); else if ((this.pulih -= dt) <= 0) this.turunkan();
    const { me } = this, tuju = me.d - clamp((me.vd - this.arus) * 0.3, -70, 90); this.cam += this.fase === 'main' ? me.vd * dt + (tuju - this.cam - me.vd * dt) * Math.min(1, dt * 4) : 0;
  }
  /** Gerbang berikutnya yang belum dilewati. */
  get tujuan() { return this.benda.find(b => b.jenis === 'gerbang' && !b.hasil && b.d > this.me.d); }
  /** Untuk panah latihan: tempat mengetuk supaya perahu bergeser ke gerbang. */
  saran() { return this.tujuan && Math.abs(this.tujuan.u - this.me.u) > 60 ? 0 : null; }
}

// pikir: jeda antarketukan. meleset: kesalahan kuat dorongan. lupa: peluang tidak melihat rintangan.
const SKILL = {
  jago: { pikir: 0.16, meleset: 0.06, lupa: 0 },
  biasa: { pikir: 0.34, meleset: 0.3, lupa: 0.07 },
  ceroboh: { pikir: 0.6, meleset: 0.65, lupa: 0.3 },
};
function pilot(g, dt, skill = SKILL.biasa) {
  const { me } = g;
  if (g.state !== 'play' || g.fase !== 'main' || (g.rest = (g.rest ?? 0.5) - dt) > 0) return;
  g.rest = skill.pikir * (0.8 + g.rnd() * 0.4);
  const gerbang = g.tujuan; if (!gerbang) return;
  let tuju = gerbang.u, sisa = (gerbang.d - me.d) / me.vd; const nanti = s => me.u + me.vu / GESEK * (1 - Math.exp(-GESEK * s));
  for (const b of g.benda) {
    if (b.jenis === 'gerbang' || b.jenis === 'kodok' || b.d < me.d - 20 || b.d - me.d > 620) continue;
    b.lupa ??= g.rnd() < skill.lupa; if (b.lupa) continue;
    // Sandal yang sudah dekat: ketuk di tengah-tengah, supaya keduanya saling menjauh.
    if (b.jenis === 'sandal' && jauh(b, me) < 210 && Math.abs(nanti(0.5) - b.u) < 100) { g.ciprat((me.u + b.u) / 2, (me.d + b.d) / 2); return; }
    const s = Math.max(0.08, (b.d - me.d) / Math.max(60, me.vd - (b.vd || 0))); if (s > sisa + 0.15) continue;
    const ruang = (b.jenis === 'pusaran' ? 125 : b.r + R) + 16, sebelum = Math.abs(nanti(s) - b.u) < ruang, antara = Math.abs(tuju - b.u) < ruang; if (!sebelum && !antara) continue;
    const pilih = [b.u - ruang - 12, b.u + ruang + 12].filter(u => Math.abs(u) < LEBAR - R - 4).sort((p, q) => Math.abs(p - gerbang.u) + Math.abs(p - me.u) * 0.6 - Math.abs(q - gerbang.u) - Math.abs(q - me.u) * 0.6)[0];
    if (pilih !== undefined) { tuju = pilih; sisa = s; break; }
  }
  const perlu = (tuju - me.u) * GESEK / (1 - Math.exp(-GESEK * Math.max(0.25, sisa * 0.8))) - me.vu, k = Math.abs(perlu) * (1 + (g.rnd() - 0.5) * 2 * skill.meleset);
  if (k < 55) return;
  g.ciprat(me.u - Math.sign(perlu) * JANGKAU * (1 - Math.min(0.9, k / DORONG)), me.d);
}
root.Sim = { Game, LEVELS, SKILL, pilot, X, Y, H, F, JAUH, LEBAR, JANGKAU, RAMBAT, UMUR, KARAM, DORONG, MAKS, JARAK };
})(globalThis);
