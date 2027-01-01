// Egrang: tahan untuk mengayun satu kaki bambu, lepas untuk menapak. Makin lama ditahan, makin panjang langkahnya.
// Ujung bambu harus jatuh di tempat kering. Berdiri diam membuat goyah; ketukan singkat berarti jalan di tempat.
(function (root) {
'use strict';
const { Dasar, clamp, random } = root.Alat;
// JANGKAU: langkah terpanjang dari kaki tumpuan. DEKAT: langkah terpendek. LEWAT: lama kaki belakang menyusul kaki depan.
const JANGKAU = 320, DEKAT = 40, LEWAT = 0.16, TURUN = 0.07, MENTOK = 0.28, JATUH = 0.95, AMAN = 8, PAS = 24;
const TAHAN = 1.7, TIMBUL = 0.9, ANCANG = 1.3, TIUP = 3.2;
// Bebek menyeberang bolak-balik: mendekat, di tengah jalan, lalu pergi. HADANG: jarak yang dianggap menginjak bebek.
const BEBEK = { datang: 0.8, tengah: 1.3, pergi: 0.8, kosong: 1.5 }, PUTARAN = 4.4, HADANG = 54;
const LEVELS = [
  ['Belajar berdiri', 'Tahan, lihat ujung bambunya, lalu lepas di atas tanah kering.', 14, 50, 330, 120, 5.5, false, false, false, 210],
  ['Batu kali', 'Batunya lebih kecil. Langkah pendek juga boleh.', 20, 52, 380, 92, 5, false, false, false, 210],
  ['Bebek lewat', 'Tunggu bebeknya lewat. Ketuk sebentar supaya tidak goyah.', 22, 58, 390, 96, 4.6, true, false, false, 210],
  ['Gedebok pisang', 'Gedebok pisang pelan-pelan tenggelam. Jangan lama-lama di atasnya.', 26, 58, 410, 90, 4.4, false, true, false, 210],
  ['Bambu tinggi', 'Egrangnya lebih tinggi, jadi ayunannya lebih cepat.', 30, 58, 500, 92, 4, false, true, false, 290],
  ['Angin sore', 'Angin mengubah laju ayunan. Lihat arah tiupannya.', 30, 62, 430, 88, 4, true, false, true, 210],
  ['Lomba kampung', 'Bebek, gedebok, dan angin datang semua. Garis finisnya dekat masjid.', 36, 70, 500, 84, 3.6, true, true, true, 290],
].map(([title, hint, target, time, laju, lebar, diam, bebek, gedebok, angin, tinggi]) => ({ title, hint, target, time, laju, lebar, diam, bebek, gedebok, angin, tinggi }));
const HARIAN = { time: 120, laju: 380, lebar: 104, diam: 4.6, bebek: false, gedebok: false, angin: false, tinggi: 240 };
/** Poin satu pijakan. n = berapa kali berturut-turut tepat di tanda merah. */
const poin = n => n ? Math.min(200, 120 + n * 20) : 100;

class Game extends Dasar {
  constructor(opts) {
    super(opts, LEVELS, HARIAN);
    this.target = this.daily ? Infinity : this.level.target; this.peta = random((opts.seed || 1) * 31 + 7); // jalurnya punya undian sendiri, jadi sama untuk semua pemain harian
    this.pulau = [{ i: 0, jenis: 'tanah', x: 0, w: 330, geser: 0, tanda: 0, bebek: null, beban: 0, rupa: 0 }]; this.posisi = 0; this.panjang();
    this.kaki = [-34, 34]; this.giliran = 0; this.ujung = -34; this.fase = 'diri'; this.lama = 0; this.maju = 0; this.dari = -34; this.tuju = 0;
    this.goyah = 0; this.tekan = false; this.keyboard = false; this.angin = null; this.tunggu = 5; this.sebab = '';
  }
  /** Tantangan harian bertambah ramai tiap 12 pijakan. */
  atur(nama, i = this.posisi) {
    const n = Math.floor(i / 12); if (!this.daily) return this.level[nama];
    return { laju: Math.min(540, 370 + n * 18), lebar: Math.max(80, 108 - n * 4), diam: Math.max(3.4, 4.8 - n * 0.2), bebek: n >= 1, gedebok: n >= 2, angin: n >= 3 }[nama];
  }

  /* ---------- jalur ---------- */
  panjang() { while (this.pulau.length < this.posisi + 14 && this.pulau.at(-1).i < this.target) this.pulau.push(this.baru(this.pulau.at(-1))); }
  /** Pijakan berikutnya. Jaraknya selalu terjangkau dari tepi kiri pijakan sebelumnya, atau dengan melangkah dulu di tempat yang lebar. */
  baru(a) {
    const r = this.peta, i = a.i + 1, akhir = i === this.target, lebar = this.atur('lebar', i), u = r(), v = r(), z = r(), rupa = Math.floor(r() * 4);
    const gede = this.atur('gedebok', i) && a.jenis !== 'gedebok' && i > 2 && u < 0.3, luas = akhir || (!gede && u > 0.78);
    const w = akhir ? 420 : gede ? 150 : luas ? 200 + v * 70 : lebar + v * 34, jenis = akhir ? 'finis' : gede ? 'gedebok' : luas ? 'tanah' : 'batu';
    const geser = akhir ? -w / 2 + 70 : luas ? (v - 0.5) * (w - 130) : 0, sempit = a.w < 190;
    // Batas: paling dekat menyisakan air di antaranya; paling jauh masih terjangkau.
    const dekat = Math.max(130, a.x + a.w / 2 + 44 + w / 2 + geser - a.tanda), jauh = Math.min(JANGKAU - 34, sempit ? JANGKAU - 46 - a.w / 2 + w / 2 + geser - 18 : Infinity);
    const jarak = Math.max(dekat, Math.min(jauh, dekat + z * (300 - dekat))), x = a.tanda + jarak - geser;
    const bebek = this.atur('bebek', i) && !akhir && !gede && a.jenis !== 'gedebok' && !a.bebek && i > 1 && r() < 0.36 ? { mulai: r() * PUTARAN } : null;
    return { i, jenis, x, w, geser, tanda: x + geser, bebek, beban: 0, rupa };
  }
  di(x, longgar = AMAN) { for (let i = Math.min(this.pulau.length - 1, this.posisi + 4); i >= Math.max(0, this.posisi - 3); i--) { const p = this.pulau[i]; if (Math.abs(x - p.x) <= p.w / 2 + longgar) return p; } return null; }
  /** Letak bebek: -1 di tepi jauh, 0 di tengah jalur, 1 di tepi dekat. null = tidak ada. */
  bebekDi(p, t = this.t) {
    if (!p?.bebek) return null; const { datang, tengah, pergi } = BEBEK, putar = Math.floor((t + p.bebek.mulai) / PUTARAN), u = (t + p.bebek.mulai) % PUTARAN, arah = putar % 2 ? -1 : 1;
    if (p.bebek.kabur > t) return null;
    return u < datang ? arah * (u / datang - 1) : u < datang + tengah ? 0 : u < datang + tengah + pergi ? arah * (u - datang - tengah) / pergi : null;
  }
  terhalang(p, x, t = this.t) { const d = this.bebekDi(p, t); return d != null && Math.abs(d) < 0.55 && Math.abs(x - p.tanda) < HADANG; }

  /* ---------- kaki ---------- */
  get tumpu() { return this.kaki[1 - this.giliran]; }
  get badan() { return (this.tumpu + (this.fase === 'diri' ? this.kaki[this.giliran] : this.ujung)) / 2; }
  get laju() { return this.atur('laju') * (this.angin?.tiup ? this.angin.arah > 0 ? 1.45 : 0.68 : 1); }
  ayun() { if (this.state !== 'play' || this.fase !== 'diri') return; this.fase = 'ayun'; this.lama = this.mentok = 0; this.dari = this.ujung = this.kaki[this.giliran]; this.maju = Math.max(this.dari, this.tumpu) + DEKAT; this.emit('ayun', {}); }
  lepas() {
    if (this.fase !== 'ayun') return; const ditempat = this.lama < LEWAT, s = this.tumpu;
    // Jalan di tempat: kaki turun di samping tumpuan, selalu di tempat yang kering.
    if (ditempat) { const p = this.di(s), kiri = p ? p.x - p.w / 2 + 14 : s; this.tuju = Math.abs(this.dari - s) <= 80 ? this.dari : Math.min(s, Math.max(kiri, s - 40)); } else this.tuju = this.ujung;
    this.fase = 'turun'; this.lama = 0; this.ditempat = ditempat; this.dari = this.ujung;
  }
  tapak() {
    const x = this.tuju, p = this.di(x); this.ujung = x; this.fase = 'diri'; this.lama = 0;
    if (this.ditempat) { this.kaki[this.giliran] = x; this.giliran = 1 - this.giliran; this.goyah = 0; this.emit('ditempat', { x }); return; }
    if (!p) return this.tumbang('cebur', x);
    if (this.terhalang(p, x)) { p.bebek.kabur = this.t + 2.2; return this.tumbang('bebek', x); }
    this.kaki[this.giliran] = x; this.giliran = 1 - this.giliran; this.goyah = 0;
    if (p.i <= this.posisi) { this.emit('geser', { x }); return; }
    const lompat = p.i - this.posisi > 1, pas = Math.abs(x - p.tanda) <= PAS; this.posisi = p.i; this.combo = pas ? this.combo + 1 : 0;
    const dapat = poin(this.combo) + (lompat ? 100 : 0); if (lompat) this.bonus++; this.hits++; this.score += dapat;
    this.emit('tapak', { x, pas, n: this.combo, lompat, poin: dapat, jenis: p.jenis }); this.panjang(); if (p.i >= this.target) this.finish('win', 'cukup');
  }
  /** Kaki yang gagal ditarik lagi ke tempat semula, jadi pemain tidak pernah terjebak. */
  tumbang(why, x = this.ujung) {
    this.fase = 'jatuh'; this.lama = 0; this.sebab = why; this.goyah = 0; this.combo = 0; this.jatuhDi = x; this.emit('jatuh', { why, x });
    if (!this.calm) this.hurt(why);
  }

  /* ---------- gangguan ---------- */
  cuaca(dt) {
    if (this.calm || !this.atur('angin')) return; const a = this.angin;
    if (!a) { if ((this.tunggu -= dt) <= 0) { this.angin = { arah: this.rnd() < 0.5 ? -1 : 1, t: 0, tiup: false }; this.emit('angin', { arah: this.angin.arah }); } return; }
    a.t += dt; a.tiup = a.t >= ANCANG; if (a.t >= ANCANG + TIUP) { this.angin = null; this.tunggu = 3.5 + this.rnd() * 3; }
  }
  /** Gedebok turun selama diinjak dan timbul lagi setelah ditinggal. */
  apung(dt) {
    for (const p of this.pulau) {
      if (p.jenis !== 'gedebok') continue; const diinjak = this.fase !== 'jatuh' && this.di(this.tumpu) === p;
      p.beban = clamp(p.beban + (diinjak ? dt / TAHAN : -dt / TIMBUL), 0, 1); if (diinjak && p.beban >= 1 && !this.calm) { this.tumbang('tenggelam', this.tumpu); return; }
    }
  }

  /* ---------- masukan ---------- */
  point(type) {
    if (type === 'down') { this.keyboard = false; this.tekan = true; this.ayun(); } else if (type === 'up') { this.tekan = false; this.lepas(); } else if (type === 'cancel') this.batal();
  }
  /** Jeda di tengah ayunan: kaki kembali, tanpa hukuman. */
  batal() { this.tekan = false; if (this.fase === 'ayun') { this.fase = 'diri'; this.ujung = this.kaki[this.giliran]; } }
  key(code, down, ulang) {
    if (!code) { if (this.keyboard) this.batal(); return false; }
    if (!['Space', 'Enter', 'ArrowRight', 'ArrowUp'].includes(code)) return false; if (ulang) return true;
    if (down) { this.keyboard = true; this.tekan = true; this.ayun(); } else if (this.keyboard) { this.tekan = false; this.lepas(); } return true;
  }
  step(dt) {
    if (this.clock(dt)) { this.lama += dt; return; } this.lama += dt; this.cuaca(dt);
    if (this.fase === 'ayun') {
      if (this.lama < LEWAT) this.ujung = this.dari + (this.maju - this.dari) * (this.lama / LEWAT);
      else { this.ujung = Math.min(this.tumpu + JANGKAU, Math.max(this.ujung, this.maju) + this.laju * dt); if (this.ujung >= this.tumpu + JANGKAU && (this.mentok += dt) >= MENTOK) { this.tekan = false; this.lepas(); } }
    } else if (this.fase === 'turun') { this.ujung = this.dari + (this.tuju - this.dari) * Math.min(1, this.lama / TURUN); if (this.lama >= TURUN) { this.tapak(); if (this.tekan) this.ayun(); } }
    else if (this.fase === 'jatuh') { if (this.lama >= JATUH) { this.fase = 'diri'; this.lama = 0; this.ujung = this.kaki[this.giliran]; } }
    else { this.ujung = this.kaki[this.giliran]; this.goyah = Math.min(this.calm ? 0.7 : 1, this.goyah + dt / this.atur('diam')); if (this.goyah >= 1) this.tumbang('goyah'); }
    if (this.state === 'play') this.apung(dt);
  }
}

// salah: simpangan pijakan. pikir: jeda sebelum melangkah. lalai: peluang tidak melihat bebek. berani: peluang melompati satu pijakan.
const SKILL = {
  jago: { salah: 11, pikir: 0.1, lalai: 0.01, berani: 0.7 },
  biasa: { salah: 27, pikir: 0.34, lalai: 0.1, berani: 0 },
  ceroboh: { salah: 44, pikir: 0.7, lalai: 0.45, berani: 0 },
};
function pilot(g, dt, skill = SKILL.biasa) {
  if (g.state !== 'play') return;
  if (g.fase === 'ayun') { if (g.incar == null ? g.lama > 0.05 : g.ujung >= g.incar - g.laju * dt * 0.5) { g.point('up'); g.rest = skill.pikir * (0.6 + g.rnd() * 0.8); } return; }
  if (g.fase !== 'diri' || (g.rest = (g.rest ?? 0.6) - dt) > 0) return;
  const s = g.tumpu, batas = s + JANGKAU - 6, kini = g.pulau[g.posisi], depan = g.pulau[g.posisi + 1], lagi = g.pulau[g.posisi + 2]; if (!depan) return;
  const sampai = p => p && Math.max(p.x - p.w / 2 + 12, Math.min(p.tanda, batas)), bisa = p => p && sampai(p) <= batas && sampai(p) > Math.max(s, g.kaki[g.giliran]) + DEKAT;
  const p = bisa(lagi) && g.rnd() < skill.berani ? lagi : depan, x = sampai(p); let incar;
  if (x > batas - 2) incar = Math.min(kini.x + kini.w / 2 - 20, s + 120); else {
    incar = x; const tiba = g.t + LEWAT + TURUN + (x - Math.max(s, g.kaki[g.giliran]) - DEKAT) / g.laju;
    if (p.bebek && (p.lihat ??= g.rnd() >= skill.lalai) && [-0.1, 0, 0.15].some(d => g.terhalang(p, x, tiba + d))) { if (g.goyah > 0.5) { g.incar = null; g.point('down'); } return; }
  }
  g.incar = incar + (g.rnd() + g.rnd() + g.rnd() - 1.5) * skill.salah * 1.6; g.point('down');
}
root.Sim = { Game, LEVELS, SKILL, pilot, poin, JANGKAU, DEKAT, LEWAT, TURUN, JATUH, PAS, TAHAN, ANCANG, TIUP, BEBEK, PUTARAN, HADANG };
})(globalThis);
