// Gasing di atas tampah terbalik: ketuk untuk menyentak, dorong lawan sampai jatuh, jangan ikut terpental.
// Titik (0, 0) = tengah tampah. Tampahnya bundar di sini; gambar yang memipihkannya supaya tampak miring.
(function (root) {
'use strict';
const { Dasar, clamp } = root.Alat;
/* massa: makin besar makin sulit didorong. ancang: lama bergetar sebelum menyentak, kesempatan pemain menghindar.
   hati: 0 = menyentak walau ke arah pinggir, 1 = selalu berhenti sebelum pinggir. */
const JENIS = {
  kayu: { r: 50, massa: 1, laju: 300, sentak: 600, ancang: 0.8, jeda: 2, hati: 0.45 },
  bambu: { r: 43, massa: 0.72, laju: 520, sentak: 690, ancang: 0.6, jeda: 1.35, hati: 0.25 },
  besi: { r: 60, massa: 1.75, laju: 210, sentak: 560, ancang: 0.95, jeda: 2.1, hati: 0.7 },
  mbah: { r: 57, massa: 1.4, laju: 400, sentak: 660, ancang: 0.6, jeda: 1.3, hati: 1 },
};
const LEVELS = [
  ['Putaran pertama', 'Ketuk ke arah lawan untuk menyentak.', ['kayu', 'kayu', 'kayu'], 1, 60, 1],
  ['Dua sekaligus', 'Dekati yang paling pinggir dulu.', ['kayu', 'kayu', 'kayu', 'kayu', 'kayu'], 2, 70, 1.1],
  ['Si bambu', 'Gesit, tapi gampang terpental.', ['bambu', 'kayu', 'bambu', 'bambu', 'kayu', 'bambu'], 2, 70, 1.15],
  ['Si besi', 'Yang besar perlu didorong beberapa kali.', ['besi', 'kayu', 'bambu', 'besi', 'kayu', 'besi'], 2, 80, 1.25],
  ['Habis hujan', 'Tampahnya licin. Jangan menyentak ke arah pinggir.', ['kayu', 'bambu', 'kayu', 'besi', 'bambu', 'kayu', 'bambu'], 2, 80, 1.25, 0.72],
  ['Keroyokan', 'Tiga lawan sekaligus. Tetap dekat ke tengah.', ['kayu', 'bambu', 'kayu', 'bambu', 'besi', 'kayu', 'bambu', 'besi', 'kayu'], 3, 90, 1.25],
  ['Gasing Mbah', 'Gasing hitam datang terakhir.', ['bambu', 'kayu', 'besi', 'bambu', 'kayu', 'besi', 'bambu', 'mbah'], 2, 100, 1.22],
].map(([title, hint, lawan, bareng, time, galak, kesat = 1]) => ({ title, hint, lawan, bareng, time, galak, kesat }));
const HARIAN = { bareng: 1, time: 120, kesat: 1 };
const ARENA = 410, GESEK = 1.75, SENTAK = 800, JEDA = 0.8, KUAT = 1500, LAMA = 0.42, TURUN = 0.45;
// DORONG: kekuatan dorongan pemain, sekitar dua benturan untuk satu gasing kayu di tengah tampah. SERANG: kekuatan sentakan lawan.
const DORONG = 0.55, SERANG = 1.7, LEMAH = 0.6;
const panjang = (x, y) => Math.hypot(x, y) || 1;

class Game extends Dasar {
  constructor(opts) {
    super(opts, LEVELS, HARIAN);
    this.target = this.daily ? Infinity : this.level.lawan.length;
    this.lawan = []; this.keluar = 0; this.tunggu = 0.5; this.tombol = new Set(); this.nomor = 0;
    this.me = { aku: true, r: 50, massa: 1 }; this.pasang(1);
    if (!opts.demo) this.me.turun = TURUN;
  }
  /** Gasing pemain kembali ke tengah dan kebal sebentar. */
  pasang(kebal) { Object.assign(this.me, { x: 0, y: 0, vx: 0, vy: 0, putar: 1, turun: TURUN, jeda: 0, dorong: 0, oleng: 0, kebal }); this.fase = 'main'; this.tuju = null; this.antre = null; }
  get siap() { return this.fase === 'main' && this.me.jeda <= 0 && this.me.turun <= 0; }
  /** Latihan berhenti setelah satu lawan jatuh, supaya teks terakhirnya sempat dibaca. */
  get selesaiLatih() { return this.calm && this.hits > 0; }

  /* ---------- pemain ---------- */
  /** Menyentak ke arah (dx, dy). Ketukan yang sedikit terlalu cepat ditunda sampai tenaganya pulih. */
  sentak(dx, dy) {
    const { me } = this; if (this.state !== 'play' || this.fase !== 'main' || this.selesaiLatih || (!dx && !dy)) return false;
    if (!this.siap) { this.antre = { dx, dy, t: 0.28 }; return false; }
    const n = panjang(dx, dy); dx /= n; dy /= n; this.antre = null;
    me.vx = me.vx * 0.15 + dx * SENTAK; me.vy = me.vy * 0.15 + dy * SENTAK; me.jeda = JEDA; me.dorong = LAMA; me.oleng = 0; me.arah = Math.atan2(dy, dx);
    this.emit('sentak', { x: me.x, y: me.y, arah: me.arah }); return true;
  }
  /** Titik layar ke titik tampah. */
  titik(p) { return { x: p.x - Sim.X, y: (p.y - Sim.Y) / Sim.PIPIH }; }
  point(type, p) {
    if (type === 'up' || type === 'cancel') { this.tuju = null; return; }
    if (type === 'hover') return;
    const q = this.titik(p);
    if (type === 'down') { this.keyboard = false; this.tuju = q; this.sentak(q.x - this.me.x, q.y - this.me.y); }
    else if (this.tuju) this.tuju = q;
  }
  panah() { const t = this.tombol, ada = k => t.has(k) ? 1 : 0; return [ada('ArrowRight') - ada('ArrowLeft'), ada('ArrowDown') - ada('ArrowUp')]; }
  key(code, down, repeat) {
    if (!code) { this.tombol.clear(); return false; }
    const arah = code.startsWith('Arrow'), aksi = code === 'Space' || code === 'Enter';
    if (!arah && !aksi) return false;
    if (arah) this.tombol[down ? 'add' : 'delete'](code);
    if (!down || repeat || this.state !== 'play') return true;
    this.keyboard = true;
    if (aksi) { // tanpa panah, sentakan menuju lawan terdekat
      let [dx, dy] = this.panah(); const f = this.terdekat();
      if (!dx && !dy) [dx, dy] = f ? [f.x - this.me.x, f.y - this.me.y] : [Math.cos(this.me.arah || 0), Math.sin(this.me.arah || 0)];
      this.sentak(dx, dy);
    }
    return true;
  }
  terdekat() { let pilih = null, d = Infinity; for (const f of this.lawan) { const n = panjang(f.x - this.me.x, f.y - this.me.y); if (f.turun <= 0 && n < d) { d = n; pilih = f; } } return pilih; }

  /* ---------- lawan ---------- */
  get bareng() { return this.daily ? Math.min(3, 1 + Math.floor((this.hits + 2) / 5)) : this.level.bareng; }
  /** Tantangan harian makin galak tiap enam lawan, sampai batas yang masih bisa dihindari. */
  get galak() { return this.daily ? Math.min(1.7, 1 + Math.floor(this.hits / 5) * 0.1) : this.level.galak; }
  jenis() {
    if (!this.daily) return this.level.lawan[this.keluar];
    if (this.keluar < 2) return 'kayu';
    if (this.keluar % 12 === 11) return 'mbah';
    return this.pick(this.keluar < 6 ? ['kayu', 'kayu', 'bambu'] : ['kayu', 'bambu', 'bambu', 'besi']);
  }
  turunkan() {
    const jenis = this.jenis(), d = JENIS[jenis]; let x = 0, y = 0;
    for (let i = 0; i < 40; i++) {
      const a = this.rnd() * Math.PI * 2, n = 150 + this.rnd() * 130; x = Math.cos(a) * n; y = Math.sin(a) * n;
      if ([this.me, ...this.lawan].every(f => panjang(f.x - x, f.y - y) > 230 - i * 3)) break;
    }
    if (this.calm) { x = 190; y = -120; }
    this.keluar++;
    const f = { ...d, jenis, id: ++this.nomor, x, y, vx: 0, vy: 0, putar: 1, turun: TURUN, dorong: 0, oleng: 0, fase: 'jalan', t: d.jeda * (0.6 + this.rnd() * 0.6), putarArah: this.rnd() < 0.5 ? -1 : 1, kena: 9 };
    this.lawan.push(f); this.emit('datang', { x, y, jenis });
  }
  pikir(f, dt) {
    const { me } = this, dx = me.x - f.x, dy = me.y - f.y, n = panjang(dx, dy), tepi = panjang(f.x, f.y);
    f.t -= dt * this.galak;
    if (this.calm) return [0, 0];
    if (f.oleng > 0) return [-f.x * 1.2, -f.y * 1.2];
    if (f.fase === 'ancang') {
      if (f.t > 0.16) f.arah = Math.atan2(dy, dx); // arahnya terkunci sesaat sebelum melaju
      if (f.t <= 0) {
        let v = f.sentak; const sisa = Math.sqrt(Math.max(0, ARENA ** 2 - (f.x * Math.sin(f.arah) - f.y * Math.cos(f.arah)) ** 2)) - (f.x * Math.cos(f.arah) + f.y * Math.sin(f.arah));
        if (this.rnd() < f.hati) v = Math.min(v, Math.max(260, (sisa - 45) * GESEK * this.level.kesat));
        f.vx = Math.cos(f.arah) * v; f.vy = Math.sin(f.arah) * v; f.dorong = LAMA; f.fase = 'jalan'; f.t = f.jeda * (0.75 + this.rnd() * 0.6);
        this.emit('serang', { x: f.x, y: f.y });
      }
      return [-f.vx * 3, -f.vy * 3];
    }
    if (f.t <= 0 && this.fase === 'main' && me.turun <= 0 && me.kebal <= 0 && n < 470) { f.fase = 'ancang'; f.t = f.ancang; f.arah = Math.atan2(dy, dx); this.emit('ancang', { x: f.x, y: f.y }); return [0, 0]; }
    // Berkeliling pemain sambil condong ke tengah. Makin dekat ke pinggir, makin ingin pulang.
    const pulang = clamp((tepi - 190) / 130, 0, 1), jarak = clamp((n - 250) / 160, -1, 1);
    return [(dx / n * jarak - dy / n * 0.75 * f.putarArah) * f.laju - f.x / tepi * pulang * f.laju * 2.2, (dy / n * jarak + dx / n * 0.75 * f.putarArah) * f.laju - f.y / tepi * pulang * f.laju * 2.2];
  }

  /* ---------- benturan ---------- */
  bentur(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, n = panjang(dx, dy), masuk = a.r + b.r - n; if (masuk <= 0) return;
    const ux = dx / n, uy = dy / n, ia = 1 / a.massa, ib = 1 / b.massa, v = (a.vx - b.vx) * ux + (a.vy - b.vy) * uy;
    a.x -= ux * masuk * ia / (ia + ib); a.y -= uy * masuk * ia / (ia + ib); b.x += ux * masuk * ib / (ia + ib); b.y += uy * masuk * ib / (ia + ib);
    if (v <= 0) return;
    // Yang sedang menyentak mendorong lebih kuat dan terpental lebih sedikit. Gasing yang putarannya lemah gampang terdorong.
    const j = 1.85 * v / (ia + ib), beda = (a.dorong > 0) - (b.dorong > 0), lemah = f => 1 + LEMAH * (1 - f.putar), dorongan = (f, sentak) => f.aku ? DORONG : sentak ? SERANG : 1;
    const ka = j * ia * lemah(a) * dorongan(b, beda < 0) * (beda > 0 ? 0.5 : 1), kb = j * ib * lemah(b) * dorongan(a, beda > 0) * (beda < 0 ? 0.5 : 1);
    a.vx -= ux * ka; a.vy -= uy * ka; b.vx += ux * kb; b.vy += uy * kb;
    if (v < 90) return;
    const keras = Math.min(1.3, v / SENTAK);
    for (const [f, lawannya, k] of [[a, b, beda > 0 ? 0.3 : 1], [b, a, beda < 0 ? 0.3 : 1]]) {
      if (!(this.calm && f.aku)) f.putar = Math.max(0, f.putar - 0.24 * keras * k / Math.sqrt(f.massa));
      if (k === 1 && v > 220) { f.oleng = 0.3 * keras + 0.1; if (!f.aku) { f.fase = 'jalan'; f.t = Math.max(f.t, 0.55); } }
      if (lawannya.aku) f.kena = 0;
    }
    this.emit('bentur', { x: a.x + ux * a.r, y: a.y + uy * a.r, keras, aku: !!(a.aku || b.aku) });
  }
  gerak(f, ax, ay, dt) {
    f.vx += ax * dt; f.vy += ay * dt; const g = Math.exp(-GESEK * this.level.kesat * dt); f.vx *= g; f.vy *= g;
    f.x += f.vx * dt; f.y += f.vy * dt; f.dorong -= dt; f.oleng -= dt;
  }
  step(dt) {
    if (this.clock(dt) || this.selesaiLatih) return;
    const { me } = this;
    if (this.fase === 'jatuh') { if ((this.pulih -= dt) <= 0) this.pasang(1.3); }
    else if (me.turun > 0) me.turun -= dt;
    else {
      me.jeda -= dt; me.kebal -= dt;
      if (this.antre) { const { dx, dy } = this.antre; if (this.siap) this.sentak(dx, dy); else if ((this.antre.t -= dt) <= 0) this.antre = null; }
      let [ax, ay] = this.panah(); const n = Math.hypot(ax, ay);
      if (n) { ax /= n; ay /= n; } else if (this.tuju) { const u = this.tuju.x - me.x, w = this.tuju.y - me.y, k = panjang(u, w), f = clamp((k - 12) / 90, 0, 1); ax = u / k * f; ay = w / k * f; }
      const kuat = me.oleng > 0 ? 0.25 * KUAT : KUAT; this.gerak(me, ax * kuat, ay * kuat, dt);
    }
    for (const f of this.lawan) { f.kena += dt; if (f.turun > 0) { f.turun -= dt; continue; } const [ax, ay] = this.pikir(f, dt); this.gerak(f, ax, ay, dt); }
    const ikut = this.lawan.filter(f => f.turun <= 0); if (this.fase === 'main' && me.turun <= 0 && me.kebal <= 0) ikut.push(me);
    for (let i = 0; i < ikut.length; i++) for (let k = 0; k < i; k++) this.bentur(ikut[k], ikut[i]);
    this.periksa(dt);
  }
  periksa(dt) {
    const { me } = this, habis = f => panjang(f.x, f.y) > ARENA ? 'jatuh' : f.putar <= 0 ? 'rebah' : '';
    for (const f of this.lawan) {
      const why = f.turun > 0 ? '' : habis(f); if (!why) continue;
      f.gugur = true; const poin = 100 + 20 * Math.min(5, this.combo); this.hits++; this.combo++; this.score += poin;
      me.putar = Math.min(1, me.putar + 0.3); // menjatuhkan lawan memulihkan putaran
      this.emit('gugur', { ...f, why, poin, sendiri: f.kena > 1.6 }); this.tunggu = Math.max(this.tunggu, 0.55);
    }
    this.lawan = this.lawan.filter(f => !f.gugur);
    const why = this.fase === 'main' && me.turun <= 0 ? habis(me) : '';
    if (why) {
      this.fase = 'jatuh'; this.pulih = 0.95; this.tuju = null; this.emit('kalah', { ...me, why });
      for (const f of this.lawan) { f.fase = 'jalan'; f.t = Math.max(f.t, 1); }
      if (!this.calm) this.hurt(why);
    }
    if (this.state !== 'play') return;
    if (this.hits >= this.target) { this.finish('win', 'bersih'); return; }
    if ((this.tunggu -= dt) <= 0 && this.lawan.length < this.bareng && (this.daily || this.keluar < this.target) && !this.selesaiLatih) { this.turunkan(); this.tunggu = 0.7; }
  }
  /** Untuk panah latihan: lawan yang harus ditabrak. */
  saran() { return this.lawan[0] && this.lawan[0].turun <= 0 ? 0 : null; }
}

// pikir: jeda antarkeputusan. meleset: simpangan arah. elak: peluang menghindari sentakan. nekat: peluang menyentak tanpa melihat pinggir.
const SKILL = {
  jago: { pikir: 0.1, meleset: 0.05, elak: 0.92, nekat: 0 },
  biasa: { pikir: 0.24, meleset: 0.16, elak: 0.5, nekat: 0.2 },
  ceroboh: { pikir: 0.45, meleset: 0.4, elak: 0.12, nekat: 0.75 },
};
function pilot(g, dt, skill = SKILL.biasa) {
  const { me } = g;
  if (g.state !== 'play' || g.fase !== 'main' || me.turun > 0) return;
  if ((g.rest = (g.rest ?? 0.4) - dt) > 0) return;
  g.rest = skill.pikir * (0.8 + g.rnd() * 0.4);
  const maju = (dx, dy) => { const n = panjang(dx, dy); g.tuju = { x: me.x + dx / n * 130, y: me.y + dy / n * 130 }; }, tepi = panjang(me.x, me.y);
  // Hampir jatuh: pulang dulu, pakai sentakan kalau terpaksa.
  const laju = (me.x * me.vx + me.y * me.vy) / tepi;
  if (tepi + Math.max(0, laju) * 0.4 > 370) { maju(-me.x, -me.y); if (tepi > 300 && laju > 120 && g.rnd() < skill.elak) g.sentak(-me.x, -me.y); return; }
  for (const f of g.lawan) {
    if (f.turun > 0 || !(f.fase === 'ancang' && f.t < 0.3)) continue;
    f.lihat ??= g.rnd() < skill.elak; if (!f.lihat) continue;
    const s = -Math.sin(f.arah), c = Math.cos(f.arah), sisi = me.x * s + me.y * c > 0 ? -1 : 1;
    maju(s * sisi, c * sisi); if (g.siap && f.t < 0.14) { g.sentak(s * sisi, c * sisi); f.lihat = undefined; } return;
  }
  // Sasaran terbaik: dekat ke pemain dan dekat ke pinggir.
  const f = g.lawan.filter(f => f.turun <= 0).sort((a, b) => nilai(a) - nilai(b))[0]; function nilai(f) { return panjang(f.x - me.x, f.y - me.y) - panjang(f.x, f.y) * 0.9; }
  if (!f) { maju(-me.x, -me.y); if (tepi < 60) g.tuju = null; return; }
  const waktu = panjang(f.x - me.x, f.y - me.y) / 900, x = f.x + f.vx * waktu, y = f.y + f.vy * waktu, dx = x - me.x, dy = y - me.y, n = panjang(dx, dy);
  const keluar = (dx * f.x + dy * f.y) / (n * panjang(f.x, f.y)), aman = keluar > 0.25 || panjang(f.x, f.y) < 110;
  if (g.siap && n < 360 && (aman || g.rnd() < skill.nekat)) { const a = Math.atan2(dy, dx) + (g.rnd() - 0.5) * 2 * skill.meleset; g.sentak(Math.cos(a), Math.sin(a)); g.tuju = null; return; }
  // Ambil posisi di antara tengah tampah dan lawan, supaya dorongannya mengarah ke luar.
  const k = panjang(f.x, f.y), px = f.x - f.x / k * 190, py = f.y - f.y / k * 190; if (panjang(px - me.x, py - me.y) < 40) g.tuju = null; else g.tuju = { x: px, y: py };
}
// X, Y: letak tengah tampah di layar. PIPIH: tampah dilihat dari samping atas.
const Sim = root.Sim = { Game, LEVELS, SKILL, JENIS, pilot, ARENA, JEDA, TURUN, X: 500, Y: 800, PIPIH: 0.74 };
})(globalThis);
