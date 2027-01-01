// Ular Naga: jemput teman satu per satu, lalu bawa barisannya lewat di bawah gerbang tangan.
// Semua letak dihitung di tanah. Barisan mengikuti jejak pemimpinnya, jadi ekor lewat di tempat yang sama dengan kepala.
(function (root) {
'use strict';
const { Dasar, clamp } = root.Alat, TAU = Math.PI * 2;
/* ---------- lapangan ---------- */
const KIRI = 78, KANAN = 922, ATAS = 424, BAWAH = 1146;
// SELA: jarak antaranak di barisan. BELOK: putaran tercepat per detik. SUSUL: laju tambahan saat merapatkan barisan.
const SELA = 62, BELOK = 4.3, SUSUL = 190, GABUNG = 0.42, JATUH = 1.1, KEBAL = 1.7;
// GERBANG: dari tengah ke tiap orang yang jadi gerbang. Yang lain jari-jari sentuhan.
const GERBANG = 104, TIANG = 28, KEPALA = 22, AMBIL = 64, BADAN = 32, AMAN = 3, PINDAH = 1.15, ANCANG = 1.1;
const BENDA = { gentong: 36, ban: 46, sumur: 62 };
const LEVELS = [
  ['Ayo ikut', 'Jemput teman yang melambai, lalu lewat di bawah gerbang.', 10, 45, 235, 3, [], 0, 0, false],
  ['Barisan panjang', 'Makin banyak yang lewat sekaligus, makin besar poinnya.', 18, 55, 245, 4, ['gentong'], 0, 0, false],
  ['Gerbang pindah', 'Setelah barisanmu lewat, gerbangnya lari ke tempat lain.', 20, 58, 252, 4, ['ban'], 0, 0, true],
  ['Kambing lepas', 'Kambing memutus barisan. Tanda seru menunjukkan jalurnya.', 21, 62, 258, 4, ['sumur'], 9, 0, false],
  ['Kejar-kejaran', 'Ada yang iseng kabur. Kejar terus, nanti dia capek sendiri.', 22, 66, 268, 4, ['ban', 'gentong'], 0, 0.6, false],
  ['Lari semua', 'Naganya berlari lebih kencang. Belok dari jauh.', 25, 64, 300, 5, ['gentong', 'ban'], 0, 0.2, false],
  ['Naga Mbah', 'Gerbang pindah, kambing lewat, dan ada yang kabur.', 28, 74, 285, 5, ['sumur', 'gentong'], 9, 0.35, true],
].map(([title, hint, target, time, laju, anak, benda, kambing, iseng, pindah]) => ({ title, hint, target, time, laju, anak, benda, kambing, iseng, pindah }));
const HARIAN = { time: 120, laju: 250, anak: 5, benda: ['ban', 'gentong'], kambing: 0, iseng: 0, pindah: true };
const jauh = (a, b) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
/** Selisih sudut terpendek, -π sampai π. */
const putar = (dari, ke) => { const d = (ke - dari) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; };
/** Anak ke-n dalam satu rombongan. */
const poin = n => Math.min(200, 35 + 15 * n);

class Game extends Dasar {
  constructor(opts) {
    super(opts, LEVELS, HARIAN);
    this.target = this.daily ? Infinity : this.level.target; this.nomor = 0; this.terpanjang = 0;
    this.me = { x: 500, y: 1010, a: -Math.PI / 2, mau: -Math.PI / 2, kebal: 0 }; this.fase = 'main';
    // jejak: [jarak tempuh, x, y] kepala, dari yang terlama. s: jarak tempuh sekarang.
    this.s = 0; this.jejak = [[-400, 500, 1410], [0, 500, 1010]];
    this.naga = []; this.anak = []; this.kambing = []; this.lewat = []; this.tuju = null; this.tombol = new Set(); this.jeda = this.level.kambing || 9;
    this.gerbang = { x: 500, y: 700, pindah: 0 }; this.benda = [];
    for (const jenis of this.level.benda) { const p = this.tempat(BENDA[jenis] + 75, 125); this.benda.push({ jenis, r: BENDA[jenis], ...p }); }
    while (this.anak.length < this.level.anak) this.datang();
  }
  /** Tantangan harian makin kencang, lalu kambing dan anak iseng ikut datang. */
  get laju() { return this.daily ? Math.min(325, 250 + this.hits * 1.3) : this.level.laju; }
  get selangKambing() { return this.daily ? (this.hits < 15 ? 0 : 8.5) : this.level.kambing; }
  get iseng() { return this.daily ? (this.hits < 30 ? 0 : 0.35) : this.level.iseng; }

  /* ---------- tempat kosong ---------- */
  /** Titik acak yang jauh dari benda, gerbang, dan barisan. Kalau sesak, pilih yang paling lega. */
  tempat(sela, pagar = 60, dariKepala = 190) {
    let baik = null, lega = -Infinity;
    for (let i = 0; i < 40; i++) {
      const p = { x: KIRI + pagar + this.rnd() * (KANAN - KIRI - pagar * 2), y: ATAS + pagar + this.rnd() * (BAWAH - ATAS - pagar * 2) };
      const sisa = Math.min(jauh(p, this.me) - dariKepala, Math.hypot(Math.max(0, Math.abs(p.x - this.gerbang.x) - GERBANG), p.y - this.gerbang.y) - sela,
        ...this.benda.map(b => jauh(p, b) - b.r - sela), ...this.anak.map(b => jauh(p, b) - 120), ...this.naga.map(f => jauh(p, this.letak(f)) - 70));
      if (sisa > lega) { lega = sisa; baik = p; } if (sisa >= 0) break;
    }
    return baik;
  }
  datang() { const p = this.tempat(70); this.anak.push({ ...p, id: ++this.nomor, t: 0, iseng: !this.calm && this.rnd() < this.iseng, tenaga: 2.2, dari: null }); }

  /* ---------- barisan ---------- */
  /** Titik jejak pada jarak tempuh s. */
  titik(s) {
    const j = this.jejak; let a = 0, b = j.length - 1; if (s >= j[b][0]) return { x: j[b][1], y: j[b][2] };
    while (b - a > 1) { const m = (a + b) >> 1; if (j[m][0] <= s) a = m; else b = m; }
    const k = clamp((s - j[a][0]) / (j[b][0] - j[a][0] || 1), 0, 1); return { x: j[a][1] + (j[b][1] - j[a][1]) * k, y: j[a][2] + (j[b][2] - j[a][2]) * k };
  }
  /** Letak anggota barisan. Yang baru ikut masih berlari dari tempatnya menunggu. */
  letak(f) {
    const p = this.titik(this.s - f.s); if (f.gabung >= 1) return p;
    const k = f.gabung * f.gabung * (3 - 2 * f.gabung); return { x: f.x + (p.x - f.x) * k, y: f.y + (p.y - f.y) * k };
  }
  /** Letak badan yang bisa ditabrak kepala. Dihitung sekali tiap langkah. */
  get badan() {
    if (this.saat !== this.s || this.isi !== this.naga.length) { this.saat = this.s; this.isi = this.naga.length; this.ruas = []; for (let i = AMAN; i < this.isi; i++) { const f = this.naga[i]; if (f.gabung >= 1 && f.s > AMAN * SELA) this.ruas.push({ ...this.letak(f), r: 10, i }); } }
    return this.ruas;
  }
  ikut(b) {
    this.anak.splice(this.anak.indexOf(b), 1); const f = { id: b.id, x: b.x, y: b.y, gabung: 0, s: Math.max((this.naga.length + 1) * SELA, (this.naga.at(-1)?.s ?? 0) + SELA) };
    f.p = this.s - f.s; this.naga.push(f); this.terpanjang = Math.max(this.terpanjang, this.naga.length); this.emit('ikut', { x: b.x, y: b.y, n: this.naga.length });
  }
  /** Anggota ke-i dan semua di belakangnya lepas, lalu menunggu dijemput lagi di dekat situ. */
  bubar(i) {
    const lepas = this.naga.slice(i).map(f => [f, this.letak(f)]); this.naga.length = Math.min(this.naga.length, i);
    for (const [f, p] of lepas) {
      let ke = p, lega = -Infinity;
      for (let k = 0; k < 12; k++) { const a = this.rnd() * TAU, r = 60 + this.rnd() * 110, q = { x: clamp(p.x + Math.cos(a) * r, KIRI + 30, KANAN - 30), y: clamp(p.y + Math.sin(a) * r, ATAS + 30, BAWAH - 30) }, n = Math.min(...this.anak.map(b => jauh(q, b) - 70), ...this.benda.map(b => jauh(q, b) - b.r - 50), Math.hypot(Math.max(0, Math.abs(q.x - this.gerbang.x) - GERBANG), q.y - this.gerbang.y) - 60); if (n > lega) { lega = n; ke = q; } }
      this.anak.push({ ...ke, id: f.id, t: 0, iseng: false, tenaga: 0, dari: p });
    }
    return lepas.length;
  }
  rapat(dt) {
    for (const [i, f] of this.naga.entries()) { f.gabung = Math.min(1, f.gabung + dt / GABUNG); f.s = Math.max((i + 1) * SELA, f.s - SUSUL * dt); }
    // Setiap anggota dihitung saat ia sendiri melewati gerbang, bukan saat kepalanya lewat.
    for (const c of this.lewat) {
      for (const f of this.naga) if (!f.lulus && f.p < c.s && this.s - f.s >= c.s) {
        f.lulus = true; c.n++; const dapat = poin(c.n); this.hits++; this.combo = c.n; this.score += dapat; this.emit('lulus', { x: c.x, y: c.y, id: f.id, n: c.n, poin: dapat });
      }
    }
    for (const f of this.naga) f.p = this.s - f.s; this.naga = this.naga.filter(f => !f.lulus);
    this.lewat = this.lewat.filter(c => { if (this.naga.some(f => f.p < c.s)) return true; this.combo = 0; if (c.n) { this.emit('rombongan', { x: c.x, y: c.y, n: c.n }); if (this.level.pindah && !this.calm) this.pindahkan(); } return false; });
    if (this.hits >= this.target) this.finish('win', 'cukup');
  }
  pindahkan() {
    const g = this.gerbang, dari = { x: g.x, y: g.y }; let baik = null, lega = -Infinity;
    for (let i = 0; i < 40; i++) {
      const p = { x: 300 + this.rnd() * 400, y: ATAS + 130 + this.rnd() * (BAWAH - ATAS - 260) };
      const n = Math.min(jauh(p, dari) - 230, jauh(p, this.me) - 260, ...this.benda.map(b => jauh(p, b) - b.r - GERBANG - 70), ...this.anak.map(b => jauh(p, b) - 130)); if (n > lega) { lega = n; baik = p; } if (n >= 0) break;
    }
    Object.assign(g, baik, { dari, pindah: PINDAH }); this.emit('pindah', dari);
  }

  /* ---------- kepala naga ---------- */
  lari(dt) {
    const { me } = this, L = this.laju * (this.calm ? 0.86 : 1); me.kebal = Math.max(0, me.kebal - dt); this.arahkan();
    let mau = me.mau; const c = Math.cos(me.a), s = Math.sin(me.a), pagar = 30;
    // Di tepi lapangan naga berbelok menyusuri pagar. Menabrak pagar tidak mengurangi nyawa.
    const x = me.x < KIRI + pagar ? -1 : me.x > KANAN - pagar ? 1 : 0, y = me.y < ATAS + pagar ? -1 : me.y > BAWAH - pagar ? 1 : 0;
    if (x && Math.cos(mau) * x > 0.05) mau = y ? (y > 0 ? -1 : 1) * Math.PI / 2 : (Math.abs(s) > 0.15 ? Math.sign(s) : me.y > (ATAS + BAWAH) / 2 ? -1 : 1) * Math.PI / 2;
    else if (y && Math.sin(mau) * y > 0.05) mau = x ? (x > 0 ? Math.PI : 0) : (Math.abs(c) > 0.15 ? c > 0 : me.x < 500) ? 0 : Math.PI;
    me.a += clamp(putar(me.a, mau), -BELOK * dt, BELOK * dt); const dulu = { x: me.x, y: me.y };
    me.x = clamp(me.x + Math.cos(me.a) * L * dt, KIRI, KANAN); me.y = clamp(me.y + Math.sin(me.a) * L * dt, ATAS, BAWAH);
    if (this.nabrak()) return;
    this.s += jauh(me, dulu); this.jejak.push([this.s, me.x, me.y]);
    const buang = this.s - (this.naga.at(-1)?.s ?? 0) - 320; if (this.jejak.length > 60 && this.jejak[30][0] < buang) this.jejak.splice(0, 30);
    const g = this.gerbang; if (!g.pindah && this.naga.length && (dulu.y - g.y) * (me.y - g.y) <= 0 && dulu.y !== me.y && Math.abs(me.x - g.x) < GERBANG) { this.lewat.push({ s: this.s, x: g.x, y: g.y, n: 0 }); this.emit('masuk', { x: g.x, y: g.y }); }
    for (const b of [...this.anak]) if (b.t > (b.dari ? 0.7 : 0.15) && jauh(b, me) < AMBIL) this.ikut(b);
  }
  arahkan() {
    const { me, tuju } = this, t = this.tombol, ada = k => t.has(k) ? 1 : 0, x = ada('ArrowRight') - ada('ArrowLeft'), y = ada('ArrowDown') - ada('ArrowUp');
    if (x || y) me.mau = Math.atan2(y, x);
    // Setelah sampai di titik yang ditunjuk, naga lurus terus sampai ada petunjuk baru. Jaraknya lebih lebar dari putaran tersempit, supaya naga tidak berputar-putar mengelilinginya.
    else if (tuju) { if (jauh(me, tuju) < this.laju / BELOK + 10) this.tuju = null; else me.mau = Math.atan2(tuju.y - me.y, tuju.x - me.x); }
  }
  /** Benda yang tersentuh kepala di (x, y), atau null. */
  kena(x, y, lebih = 0) {
    const p = { x, y }, g = this.gerbang;
    for (const b of this.benda) if (jauh(p, b) < b.r + KEPALA + lebih) return { why: 'benda', b };
    if (!g.pindah) for (const o of [-1, 1]) { const b = { x: g.x + o * GERBANG, y: g.y, r: TIANG }; if (jauh(p, b) < TIANG + KEPALA + lebih) return { why: 'gerbang', b }; }
    for (const b of this.kambing) if (b.fase === 'jalan' && jauh(p, b) < b.r + KEPALA + lebih) return { why: 'kambing', b };
    for (const b of this.badan) if (jauh(p, b) < BADAN + lebih) return { why: 'buntut', b, i: b.i };
    return null;
  }
  nabrak() {
    const { me } = this, k = this.kena(me.x, me.y); if (!k) return false;
    if (me.kebal > 0 || this.calm) { // kebal atau latihan: geser keluar saja
      if (k.why === 'buntut') return false; const n = jauh(me, k.b) || 1, r = k.b.r + KEPALA + 1; me.x = clamp(k.b.x + (me.x - k.b.x) / n * r, KIRI, KANAN); me.y = clamp(k.b.y + (me.y - k.b.y) / n * r, ATAS, BAWAH); return false;
    }
    const { x, y } = me, n = this.bubar(k.why === 'buntut' ? k.i : 0); this.emit('tabrak', { x, y, why: k.why, n });
    // Bangun menghadap menjauhi yang ditabrak, kecuali buntut sendiri yang sudah bubar.
    if (k.why !== 'buntut') me.a = me.mau = Math.atan2(y - k.b.y, x - k.b.x); this.tuju = null; this.lewat = []; this.fase = 'jatuh'; this.pulih = JATUH; this.hurt(k.why); return true;
  }

  /* ---------- kambing dan anak iseng ---------- */
  lepas(dt) {
    const selang = this.selangKambing; if (selang && !this.calm && (this.jeda -= dt) <= 0) {
      const g = this.gerbang, jalur = []; for (let y = ATAS + 50; y < BAWAH - 30; y += 24) if (Math.abs(y - g.y) > 100 && this.benda.every(b => Math.abs(b.y - y) > b.r + 52)) jalur.push(y);
      this.jeda = jalur.length ? selang * (0.8 + this.rnd() * 0.4) : 1;
      if (jalur.length) { const arah = this.rnd() < 0.5 ? -1 : 1, b = { x: arah > 0 ? KIRI - 60 : KANAN + 60, y: this.pick(jalur), arah, r: 34, fase: 'ancang', t: 0, n: 0 }; this.kambing.push(b); this.emit('kambing', { x: b.x, y: b.y }); }
    }
    for (const b of this.kambing) {
      b.t += dt; if (b.fase === 'ancang') { if (b.t > ANCANG) { b.fase = 'jalan'; b.t = 0; } continue; }
      b.x += b.arah * 235 * dt; if (b.n) continue;
      const i = this.naga.findIndex(f => f.gabung >= 1 && jauh(this.letak(f), b) < b.r + 14); if (i < 0 || this.fase !== 'main') continue;
      const p = this.letak(this.naga[i]); b.n = this.bubar(i); this.emit('putus', { ...p, n: b.n });
    }
    this.kambing = this.kambing.filter(b => b.x > KIRI - 170 && b.x < KANAN + 170);
  }
  kabur(b, dt) {
    b.t += dt; b.lari = false; const { me } = this; if (!b.iseng || b.tenaga <= 0 || this.fase !== 'main' || jauh(b, me) > 270) return;
    b.tenaga -= dt; b.lari = true; let a = Math.atan2(b.y - me.y, b.x - me.x), x = Math.cos(a), y = Math.sin(a);
    if ((b.x < KIRI + 40 && x < 0) || (b.x > KANAN - 40 && x > 0)) { x = 0; y = Math.sign(y) || 1; } if ((b.y < ATAS + 40 && y < 0) || (b.y > BAWAH - 40 && y > 0)) { y = 0; x = Math.sign(x) || (b.x < 500 ? 1 : -1); }
    const u = b.x + x * 165 * dt, v = b.y + y * 165 * dt; if (this.benda.some(o => Math.hypot(u - o.x, v - o.y) < o.r + 34)) return; b.x = clamp(u, KIRI + 20, KANAN - 20); b.y = clamp(v, ATAS + 20, BAWAH - 20);
  }

  /* ---------- masukan ---------- */
  point(type, p) {
    if (type === 'up' || type === 'cancel') return; if (type === 'down') { this.keyboard = false; this.emit('arah', { x: p.x, y: p.y }); }
    if (this.keyboard && type === 'hover') return;
    this.tuju = { x: clamp(p.x, KIRI - 60, KANAN + 60), y: clamp(p.y, ATAS - 60, BAWAH + 60) };
  }
  key(code, down) {
    if (!code) { this.tombol.clear(); return false; } if (!code.startsWith('Arrow')) return false;
    this.tombol[down ? 'add' : 'delete'](code); if (down) { this.keyboard = true; this.tuju = null; this.emit('arah', {}); } return true;
  }
  step(dt) {
    if (this.clock(dt)) return;
    const g = this.gerbang; g.pindah = Math.max(0, g.pindah - dt); for (const b of this.anak) this.kabur(b, dt); this.lepas(dt);
    if (this.fase === 'main') { this.lari(dt); if (this.state === 'play' && this.fase === 'main') this.rapat(dt); }
    else if ((this.pulih -= dt) <= 0) { this.fase = 'main'; this.me.kebal = KEBAL; this.emit('bangun', { x: this.me.x, y: this.me.y }); }
    while (this.anak.length < this.level.anak) this.datang();
  }
  /** Panah latihan: 0 menunjuk teman terdekat, 1 menunjuk gerbang. */
  saran() { return this.naga.length < 2 ? 0 : 1; }
  get terdekat() { return this.anak.reduce((a, b) => !a || jauh(b, this.me) < jauh(a, this.me) ? b : a, null); }
}

// pikir: jeda antarkeputusan. rabun: peluang tidak melihat bahaya. panjang: barisan yang dikumpulkan sebelum ke gerbang. meleset: salah arah.
const SKILL = {
  jago: { pikir: 0.07, rabun: 0, panjang: 9, meleset: 0.03 },
  biasa: { pikir: 0.16, rabun: 0.1, panjang: 6, meleset: 0.14 },
  ceroboh: { pikir: 0.34, rabun: 0.42, panjang: 4, meleset: 0.34 },
};
/** Lingkaran yang harus dihindari kepala dalam jangkauan sedetik ke depan: [x, y, jari-jari kuadrat]. */
function bahaya(g, jangkau) {
  const r = g.gerbang, semua = [...g.benda.map(b => [b.x, b.y, b.r + KEPALA]), ...g.kambing.filter(b => b.fase === 'jalan').map(b => [b.x, b.y, b.r + KEPALA]), ...g.badan.map(b => [b.x, b.y, BADAN])];
  if (!r.pindah) for (const o of [-1, 1]) semua.push([r.x + o * GERBANG, r.y, TIANG + KEPALA]);
  return semua.filter(([x, y, n]) => (x - g.me.x) ** 2 + (y - g.me.y) ** 2 < (jangkau + n) ** 2).map(([x, y, n]) => [x, y, (n + 12) ** 2]);
}
/** Mencoba beberapa arah dalam bayangan, lalu memilih yang aman dan paling dekat ke tujuan. */
function pilot(g, dt, skill = SKILL.biasa) {
  const { me } = g; if (g.state !== 'play' || g.fase !== 'main' || (g.rest = (g.rest ?? 0.2) - dt) > 0) return; g.rest = skill.pikir * (0.8 + g.rnd() * 0.4);
  const kurang = g.target - g.hits, r = g.gerbang; g.pulang = g.naga.length > 0 && !r.pindah && (g.pulang || g.naga.length >= Math.min(skill.panjang, kurang) || g.time < 9);
  let tuju; if (g.lewat.length && g.naga.length) g.pulang = false;
  if (g.pulang) { const sisi = g.sisi = me.y > r.y + 40 ? 1 : me.y < r.y - 40 ? -1 : g.sisi || 1, lurus = Math.abs(me.x - r.x) < 46; tuju = lurus ? { x: r.x, y: r.y - sisi * 120 } : { x: r.x, y: r.y + sisi * 150 }; }
  else tuju = g.terdekat || { x: 500, y: 560 };
  const awas = g.rnd() >= skill.rabun, L = g.laju, awasi = awas ? bahaya(g, L + 20) : []; let baik = me.a, nilai = Infinity;
  for (let i = -6; i <= 6; i++) {
    const mau = Math.atan2(tuju.y - me.y, tuju.x - me.x) + i * 0.42; let { x, y, a } = me, aman = 1, dekat = Infinity;
    for (let k = 1; k <= 14; k++) { a += clamp(putar(a, mau), -BELOK * 0.07, BELOK * 0.07); x = clamp(x + Math.cos(a) * L * 0.07, KIRI, KANAN); y = clamp(y + Math.sin(a) * L * 0.07, ATAS, BAWAH);
      const d = (x - tuju.x) ** 2 + (y - tuju.y) ** 2; if (d < dekat) dekat = d; if (me.kebal < k * 0.07 && awasi.some(b => (x - b[0]) ** 2 + (y - b[1]) ** 2 < b[2])) { aman = k / 15; break; } if (dekat < 1600) break;
    }
    const n = (1 - aman) * 4000 + Math.sqrt(dekat) + Math.abs(i) * 14; if (n < nilai) { nilai = n; baik = mau; }
  }
  baik += (g.rnd() - 0.5) * 2 * skill.meleset; g.tuju = { x: me.x + Math.cos(baik) * 200, y: me.y + Math.sin(baik) * 200 };
}
root.Sim = { Game, LEVELS, SKILL, pilot, poin, KIRI, KANAN, ATAS, BAWAH, SELA, GERBANG, JATUH, PINDAH, ANCANG, KEPALA, AMAN, GABUNG };
})(globalThis);
