// Angkat Jemuran: tarik garis lewat pakaian yang sama dan bersebelahan, minimal tiga, lalu lepas supaya masuk keranjang.
// Sisanya meluncur ke kiri di talinya, dan cucian baru datang dari kanan. Jepitan yang lepas dan kambing harus dijaga.
(function (root) {
'use strict';
const { Dasar, clamp } = root.Alat;
// SEL dan TURUN: jarak antarpakaian dan antartali. TALI: tinggi tali teratas. TENGAH: dari tali ke tengah pakaian.
const KOL = 5, BARIS = 5, SEL = 172, TALI = 300, TURUN = 138, TENGAH = 62, TANAH = 1182;
// DEKAT: jari harus sedekat ini ke tengah pakaian, supaya garis miring tidak menyenggol sebelahnya.
const DEKAT = 64, CUKUP = 3, JEDA = 0.26, LUNCUR = 1500;
const LEPAS = 6.5, ANCANG = 1.8, GUYUR = 1.3, BASAH = 6, JALAN = 1.7, MAKAN = 4.2;
const LEVELS = [
  ['Cucian kemarin', 'Cari tiga yang sama dan bersebelahan. Miring juga boleh.', 30, 60, 4, 11, false, false, false, false],
  ['Awan lewat', 'Ada awan di atas satu baris? Angkat dulu yang di bawahnya.', 42, 62, 4, 10, true, false, false, false],
  ['Kucing numpang', 'Kucingnya turun kalau pakaian di sebelahnya diangkat.', 46, 64, 4, 9, false, true, false, false],
  ['Kambing lapar', 'Ketuk kambingnya sebelum pakaiannya habis dikunyah.', 50, 66, 4, 9, false, false, true, false],
  ['Lima macam', 'Kaus kaki ikut dijemur. Cari tarikan yang panjang.', 44, 68, 5, 8, true, true, false, false],
  ['Angin kencang', 'Beberapa jepitan bisa lepas sekaligus. Dahulukan yang hampir jatuh.', 50, 68, 4, 7, true, false, false, true],
  ['Keburu hujan', 'Awan, kucing, kambing, dan angin datang semua.', 54, 76, 5, 8, true, true, true, true],
].map(([title, hint, target, time, macam, lepas, awan, kucing, kambing, angin]) => ({ title, hint, target, time, macam, lepas, awan, kucing, kambing, angin }));
const HARIAN = { time: 120, macam: 4, lepas: 9, awan: false, kucing: false, kambing: false, angin: false };
/** Poin satu tarikan: makin panjang, makin besar nilai tiap potongnya. Paling tinggi 100 per potong. */
const poin = n => n * Math.min(100, 10 * n);

const pusat = (r, k) => ({ x: 500 + (k - (KOL - 1) / 2) * SEL, y: TALI + r * TURUN + TENGAH });
const sebelah = (a, b) => a !== b && Math.abs(a.r - b.r) <= 1 && Math.abs(a.k - b.k) <= 1;

class Game extends Dasar {
  constructor(opts) {
    super(opts, LEVELS, HARIAN);
    this.target = this.daily ? Infinity : this.level.target; this.nomor = 0; this.jeda = 0; this.ubah = 0;
    this.rantai = []; this.tahan = false; this.jari = null; this.cursor = { r: 2, k: 2 }; this.keyboard = false;
    this.awan = this.kambing = null; this.tunggu = { lepas: 5, awan: 4, kucing: 2.5, kambing: 5 };
    this.tali = Array.from({ length: BARIS }, (_, r) => Array.from({ length: KOL }, (_, k) => this.baru(r, k, pusat(r, k).x)));
    this.jamin(this.semua);
  }
  /** Tantangan harian bertambah ramai tiap 15 detik. */
  atur(nama) {
    const n = Math.floor(this.t / 15); if (!this.daily) return this.level[nama];
    return { macam: n >= 4 ? 5 : 4, lepas: 9 - n * 0.5, awan: n >= 1, kucing: n >= 2, kambing: n >= 3, angin: n >= 5 }[nama];
  }

  /* ---------- tali ---------- */
  get semua() { return this.tali.flat(); }
  baru(r, k, x) { return { id: ++this.nomor, jenis: Math.floor(this.rnd() * this.atur('macam')), r, k, x, longgar: 0, basah: 0, kucing: false }; }
  /** Yang basah dan yang diduduki kucing tidak bisa diangkat. */
  bebas(p) { return !p.basah && !p.kucing; }
  tetangga(p) { const a = []; for (let r = p.r - 1; r <= p.r + 1; r++) for (let k = p.k - 1; k <= p.k + 1; k++) { const q = this.tali[r]?.[k]; if (q && q !== p && q.jenis === p.jenis && this.bebas(q)) a.push(q); } return a; }
  /** Semua kelompok yang sama dan saling bersebelahan, yang terbanyak dulu. */
  kelompok() {
    const sudah = new Set(), hasil = [];
    for (const p of this.semua) { if (sudah.has(p) || !this.bebas(p)) continue; const isi = [p]; sudah.add(p); for (const q of isi) for (const o of this.tetangga(q)) if (!sudah.has(o)) { sudah.add(o); isi.push(o); } hasil.push(isi); }
    return hasil.sort((a, b) => b.length - a.length);
  }
  bisa() { return this.kelompok()[0]?.length >= CUKUP; }
  /** Selalu sisakan paling sedikit satu tarikan. Hanya pakaian yang baru datang yang diganti macamnya. */
  jamin(baru) {
    for (let i = 0; i < 40 && !this.bisa(); i++) for (const p of baru) p.jenis = Math.floor(this.rnd() * this.atur('macam'));
    if (this.bisa()) return; const a = this.semua.find(p => this.bebas(p) && this.semua.filter(q => sebelah(p, q) && this.bebas(q)).length > 1); if (!a) return;
    for (const q of this.semua.filter(q => sebelah(a, q) && this.bebas(q)).slice(0, 2)) q.jenis = a.jenis;
  }
  /** Mengambil pakaian dari tali. Sisanya merapat ke kiri, yang baru masuk dari kanan. */
  ambil(list) {
    const baru = []; this.ubah++;
    for (let r = 0; r < BARIS; r++) {
      const sisa = this.tali[r].filter(p => !list.includes(p)), kurang = KOL - sisa.length; if (!kurang) continue;
      for (let i = 0; i < kurang; i++) { const p = this.baru(r, sisa.length, Math.max(1090, sisa.at(-1)?.x + SEL || 0)); sisa.push(p); baru.push(p); }
      sisa.forEach((p, k) => { p.k = k; }); this.tali[r] = sisa;
    }
    this.jamin(baru);
  }

  /* ---------- tarikan ---------- */
  cari(p) { let baik = null, d = DEKAT; for (const q of this.semua) { const o = pusat(q.r, q.k), n = Math.hypot(o.x - p.x, o.y - p.y); if (n < d) { d = n; baik = q; } } return baik; }
  mulai(p) { if (!p) return; if (!this.bebas(p)) { const o = pusat(p.r, p.k); this.emit('tahan', { x: o.x, y: o.y, why: p.kucing ? 'kucing' : 'basah' }); return; } this.rantai = [p]; this.emit('sambung', { n: 1, id: p.id }); }
  /** Menyambung ke pakaian berikutnya. Mundur satu langkah melepas yang terakhir. */
  sambung(p) {
    const a = this.rantai; if (!p || !a.length || p === a.at(-1)) return;
    if (p === a.at(-2)) { a.pop(); this.emit('mundur', { n: a.length }); return; }
    if (a.includes(p) || p.jenis !== a[0].jenis || !this.bebas(p) || !sebelah(a.at(-1), p)) return; a.push(p); this.emit('sambung', { n: a.length, id: p.id });
  }
  /** Yang jepitannya lepas boleh diangkat sendirian. */
  sah(a = this.rantai) { return a.length >= CUKUP || a.some(p => p.longgar); }
  lepas() {
    const a = this.rantai; this.rantai = []; this.tahan = false; if (!a.length) return;
    const t = pusat(a.at(-1).r, a.at(-1).k), gigit = this.kambing && a.includes(this.kambing.incar);
    if (!this.sah(a)) { if (gigit) this.usir(); else this.emit('kurang', { ...t, n: a.length }); return; }
    const n = a.length, dapat = poin(n); this.hits += n; this.score += dapat; this.combo = n; this.jeda = JEDA;
    this.emit('angkat', { ...t, n, poin: dapat, kena: a.map(p => ({ id: p.id, jenis: p.jenis, ...pusat(p.r, p.k) })) });
    for (const q of this.semua) if (q.kucing && a.some(p => sebelah(p, q))) { q.kucing = false; this.tunggu.kucing = 4 + this.rnd() * 3; this.emit('turun', pusat(q.r, q.k)); }
    this.ambil(a); if (gigit) this.pergi(); if (this.hits >= this.target) this.finish('win', 'cukup');
  }

  /* ---------- gangguan ---------- */
  /** Pakaian tenang yang boleh diganggu, tanpa menghabiskan tarikan yang tersisa. */
  sasaran(list, ganggu) { const ada = list.filter(p => this.bebas(p) && !p.longgar && !this.rantai.includes(p) && p !== this.kambing?.incar); if (!ada.length) return null; const p = this.pick(ada); ganggu(p, true); if (this.bisa()) return p; ganggu(p, false); return null; }
  longgarkan() {
    const ada = this.semua.filter(p => this.bebas(p) && !p.longgar && p !== this.kambing?.incar); if (!ada.length) return;
    const p = this.pick(ada); p.longgar = 0.001; this.emit('longgar', pusat(p.r, p.k));
  }
  jepitan(dt) {
    if (this.calm) { if (this.hits && !this.semua.some(p => p.longgar)) this.longgarkan(); return; }
    if ((this.tunggu.lepas -= dt) <= 0) { const angin = this.atur('angin'); this.tunggu.lepas = this.atur('lepas') * (0.8 + this.rnd() * 0.4); if (angin) this.emit('angin', {}); for (let i = 0; i < (angin ? 2 : 1); i++) this.longgarkan(); }
    for (const p of this.semua) if (p.longgar && (p.longgar += dt) >= LEPAS) {
      const o = pusat(p.r, p.k); if (this.rantai.includes(p)) this.rantai = []; if (this.kambing?.incar === p) this.pergi();
      this.ambil([p]); this.emit('jatuh', { ...o, jenis: p.jenis }); this.hurt('jatuh'); return;
    }
  }
  /** Awan kecil berhenti di atas satu baris tegak, lalu mengguyurnya. Yang basah harus ditunggu kering. */
  cuaca(dt) {
    for (const p of this.semua) p.basah = Math.max(0, p.basah - dt); const a = this.awan;
    if (!a) { if (this.calm || !this.atur('awan') || (this.tunggu.awan -= dt) > 0) return; this.awan = { k: Math.floor(this.rnd() * KOL), t: 0, guyur: false }; this.emit('awan', { x: pusat(0, this.awan.k).x }); return; }
    a.t += dt; if (a.t >= ANCANG && !a.guyur) { a.guyur = true; for (const p of this.semua) if (p.k === a.k && !p.kucing && !p.longgar && !this.rantai.includes(p)) { p.basah = BASAH; if (!this.bisa()) p.basah = 0; } this.emit('guyur', { x: pusat(0, a.k).x }); }
    if (a.t >= ANCANG + GUYUR) { this.awan = null; this.tunggu.awan = 5 + this.rnd() * 3; }
  }
  numpang(dt) {
    if (this.calm || !this.atur('kucing') || this.semua.some(p => p.kucing) || (this.tunggu.kucing -= dt) > 0) return;
    const p = this.sasaran(this.semua.filter(p => p.r > 0), (p, on) => { p.kucing = on; }); if (p) this.emit('kucing', pusat(p.r, p.k)); else this.tunggu.kucing = 1;
  }
  /** Kambing menggigit pakaian di tali terbawah. Ketuk kambingnya, atau angkat pakaiannya. */
  ternak(dt) {
    const g = this.kambing; if (this.calm) return;
    if (!g) { if (!this.atur('kambing') || (this.tunggu.kambing -= dt) > 0) return; const incar = this.pick(this.tali[BARIS - 1].filter(p => p.k > 1 && !p.longgar && !p.basah && !p.kucing)); if (!incar) return; this.kambing = { x: 1160, dari: 1160, t: 0, makan: 0, incar, fase: 'datang' }; this.emit('kambing', { x: pusat(BARIS - 1, incar.k).x }); return; }
    g.t += dt; if (g.fase === 'kabur') { g.x += 620 * dt; if (g.x > 1400) { this.kambing = null; this.tunggu.kambing = 6 + this.rnd() * 3; } return; }
    const ke = pusat(BARIS - 1, g.incar.k).x; if (g.fase === 'datang') { const u = clamp(g.t / JALAN, 0, 1); g.x = g.dari + (ke - g.dari) * u; if (u === 1) g.fase = 'makan'; return; }
    g.x += clamp(ke - g.x, -500 * dt, 500 * dt);
    if ((g.makan += dt) >= MAKAN) { const p = g.incar, o = pusat(p.r, p.k); this.rantai = this.rantai.includes(p) ? [] : this.rantai; this.pergi(); this.ambil([p]); this.emit('dimakan', { ...o, jenis: p.jenis }); this.hurt('kambing'); }
  }
  pergi() { const g = this.kambing; if (g) { g.fase = 'kabur'; g.incar = null; } }
  usir() { const g = this.kambing; if (!g || g.fase === 'kabur') return; this.pergi(); this.emit('usir', { x: g.x, y: TANAH - 90 }); }

  /* ---------- masukan ---------- */
  kenaKambing(p) { const g = this.kambing; return g && g.fase !== 'kabur' && Math.abs(p.x - g.x - 75) < 140 && p.y > TANAH - 190; }
  point(type, p) {
    if (type === 'cancel') { this.tahan = false; this.rantai = []; return; }
    if (type === 'hover') return; if (type === 'up') { if (this.tahan) { if (p) this.geser(p); this.lepas(); } return; } if (!p) return;
    if (type === 'down') { this.keyboard = false; this.rantai = []; if (this.kenaKambing(p)) { this.usir(); return; } this.tahan = true; this.jari = { x: p.x, y: p.y }; if (!this.jeda) this.mulai(this.cari(p)); return; }
    if (this.tahan) this.geser(p);
  }
  /** Jari yang cepat melompati beberapa pakaian sekaligus, jadi jalurnya diperiksa sedikit demi sedikit. */
  geser(p) {
    const a = this.jari || p, n = Math.max(1, Math.ceil(Math.hypot(p.x - a.x, p.y - a.y) / 24)); this.jari = { x: p.x, y: p.y }; if (this.jeda) return;
    for (let i = 1; i <= n; i++) { const q = this.cari({ x: a.x + (p.x - a.x) * i / n, y: a.y + (p.y - a.y) * i / n }); if (!this.rantai.length) { if (q && this.bebas(q)) this.mulai(q); } else this.sambung(q); }
  }
  key(code, down, ulang) {
    if (!code) { if (this.keyboard) { this.tahan = false; this.rantai = []; } return false; }
    const arah = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[code]; if (!arah && code !== 'Space' && code !== 'Enter') return false; if (!down) return true;
    if (!this.keyboard) { this.keyboard = true; this.tahan = false; this.rantai = []; } const c = this.cursor;
    if (arah) { c.r = clamp(c.r + arah[0], 0, BARIS - 1); c.k = clamp(c.k + arah[1], 0, KOL - 1); this.sambung(this.tali[c.r][c.k]); return true; }
    if (ulang || this.jeda) return true; if (this.rantai.length) this.lepas(); else this.mulai(this.tali[c.r][c.k]); return true;
  }
  step(dt) {
    if (this.clock(dt)) return;
    for (const p of this.semua) { const x = pusat(p.r, p.k).x; p.x += clamp(x - p.x, -LUNCUR * dt, LUNCUR * dt); }
    if (this.jeda) { this.jeda = Math.max(0, this.jeda - dt); if (!this.jeda && this.tahan && !this.keyboard && !this.rantai.length) { const q = this.cari(this.jari); if (q && this.bebas(q)) this.mulai(q); } }
    this.cuaca(dt); this.numpang(dt); this.ternak(dt); if (this.state === 'play') this.jepitan(dt);
  }

  /** Jalur terpanjang yang ketemu, paling banyak `batas` potong. wajib: pakaian yang harus ikut. */
  saran(batas = 12, wajib = null) {
    let baik = [], sisa = 2600;
    const telusur = jalur => {
      if (jalur.length > baik.length && (!wajib || jalur.includes(wajib))) baik = [...jalur]; if (baik.length >= batas || sisa-- < 0) return;
      for (const q of this.tetangga(jalur.at(-1))) if (!jalur.includes(q)) { jalur.push(q); telusur(jalur); jalur.pop(); if (baik.length >= batas || sisa < 0) return; }
    };
    for (const isi of this.kelompok()) { if (isi.length <= baik.length || (wajib && !isi.includes(wajib))) continue; for (const p of isi) { sisa = 260; telusur([p]); if (baik.length >= batas) return baik; } }
    return baik;
  }
}

// pikir: lama mencari tarikan. langkah: detik per pakaian. panjang: tarikan terpanjang yang terlihat. lalai: peluang tidak melihat bahaya.
const SKILL = {
  jago: { pikir: 0.55, langkah: 0.1, panjang: 9, lalai: 0.02 },
  biasa: { pikir: 1.25, langkah: 0.17, panjang: 5, lalai: 0.16 },
  ceroboh: { pikir: 2.1, langkah: 0.26, panjang: 3, lalai: 0.5 },
};
function pilot(g, dt, skill = SKILL.biasa) {
  if (g.state !== 'play' || g.jeda || (g.rest = (g.rest ?? skill.pikir) - dt) > 0) return;
  if (g.rencana?.length) { const p = g.rencana.shift(), o = pusat(p.r, p.k); g.point(g.tahan ? 'move' : 'down', o); g.rest = skill.langkah; if (!g.rencana.length) g.selesai = o; return; }
  if (g.tahan) { g.point('up', g.selesai); g.rest = skill.pikir * (0.7 + g.rnd() * 0.6); return; }
  const lihat = b => b && ((g.ingat ??= new Map()).has(b) ? g.ingat.get(b) : (g.ingat.set(b, g.rnd() >= skill.lalai), g.ingat.get(b)));
  const k = g.kambing; if (k && k.fase === 'makan' && lihat(k.incar)) { g.point('down', { x: k.x, y: TANAH - 60 }); g.rest = skill.pikir * 0.5; return; }
  const jatuh = g.semua.filter(p => p.longgar > 1 && lihat(p)).sort((a, b) => b.longgar - a.longgar)[0];
  g.rencana = jatuh ? g.saran(skill.panjang, jatuh) : g.saran(skill.panjang); if (!jatuh && g.rencana.length < CUKUP) { g.rencana = null; g.rest = 0.2; }
}
root.Sim = { Game, LEVELS, SKILL, pilot, poin, pusat, sebelah, KOL, BARIS, SEL, TALI, TURUN, TENGAH, TANAH, DEKAT, CUKUP, JEDA, LEPAS, ANCANG, GUYUR, BASAH, JALAN, MAKAN };
})(globalThis);
