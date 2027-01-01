// Giring Bebek: bebek lari menjauh dari penggembala dan senang berkumpul. Berdiri di belakang kawanan, lalu dorong ke pintu kandang.
// Bebek yang dibiarkan akan mampir ke padi tetangga. Sepeda dan biawak datang dengan aba-aba.
(function (root) {
'use strict';
const { Dasar, clamp } = root.Alat, TAU = Math.PI * 2;
// PAGAR: garis pagar kandang. Penggembala boleh lebih ke pinggir daripada bebek, supaya bebek di pojok tetap bisa digiring.
const PAGAR = 452, PINTU = 84, KIRI = 124, KANAN = 876, ATAS = PAGAR + 34, BAWAH = 968, TEPI = 14, DASAR = 1090;
// TAKUT: jarak bebek mulai menjauh. KAGET: terlalu dekat, bebek lari berpencar.
const TAKUT = 235, KAGET = 62, LARI = 265, LANGKAH = 470, SANTAI = 38;
const MAKAN = 2.6, BOTAK = 9, RAPAT = 2.4, ANCANG = 1.6, NGEBUT = 560, JALAN = 690, USIR = 170, RAYAP = 150;
const PADI = [[206, 612], [794, 612], [206, 872], [794, 872]], PW = 172, PH = 150, GW = 92, GH = 56;
const LEVELS = [
  ['Pulang kandang', 'Berdiri di belakang bebek, lalu dorong pelan-pelan ke pintu.', 12, 60, 4, 1, 0, false, false, false, false],
  ['Habis hujan', 'Bebek betah di genangan. Dekati supaya mau keluar.', 20, 70, 5, 2, 2, false, false, false, false],
  ['Pintunya pindah', 'Lihat dulu pintunya terbuka di mana, baru mulai menggiring.', 24, 75, 6, 2, 0, true, false, false, false],
  ['Jalan kampung', 'Tunggu sepedanya lewat, lalu seberangkan semuanya.', 24, 80, 6, 1, 0, false, true, false, false],
  ['Ada biawak', 'Biawak mengincar bebek yang paling jauh darimu. Datangi supaya kabur.', 24, 80, 6, 2, 0, false, false, true, false],
  ['Si bandel', 'Yang berjambul suka jalan sendiri. Giring ia kembali ke kawanan.', 28, 90, 7, 3, 1, false, false, false, true],
  ['Menjelang magrib', 'Sepeda, biawak, genangan, dan si bandel datang semua.', 26, 100, 6, 2, 1, true, true, true, true],
].map(([title, hint, target, time, isi, padi, genangan, pindah, sepeda, biawak, bandel]) => ({ title, hint, target, time, isi, padi, genangan, pindah, sepeda, biawak, bandel }));
const HARIAN = { time: 120, isi: 4, padi: 2, genangan: 1, pindah: true, sepeda: true, biawak: false, bandel: false };
/** Poin seekor bebek: makin rapat masuknya, makin besar. Paling tinggi 100. */
const poin = beruntun => 50 + 10 * Math.min(5, beruntun);

const jarak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const diPadi = (p, b, lebih = 0) => Math.abs(b.x - p.x) < PW / 2 + lebih && Math.abs(b.y - p.y) < PH / 2 + lebih;
const diAir = (a, b) => ((b.x - a.x) / GW) ** 2 + ((b.y - a.y) / GH) ** 2 < 1;
const tengah = list => ({ x: list.reduce((n, b) => n + b.x, 0) / list.length, y: list.reduce((n, b) => n + b.y, 0) / list.length });

class Game extends Dasar {
  constructor(opts) {
    super(opts, LEVELS, HARIAN);
    this.target = this.daily ? Infinity : this.level.target; this.nomor = this.rombongan = 0; this.jalan = this.level.sepeda;
    this.me = { x: 500, y: 1040, vx: 0, vy: 0, arah: 1 }; this.ke = { x: 500, y: 1040 }; this.tombol = new Set(); this.keyboard = false;
    this.pintu = { x: 500, ke: 500 }; this.bebek = []; this.hilang = 0; this.istirahat = 0; this.terakhir = -9; this.gangguan = null; this.giliran = 5;
    this.tata(); this.datang();
  }
  /** Tantangan harian bertambah sulit tiap dua rombongan. */
  atur(nama) {
    const n = this.rombongan; if (!this.daily) return this.level[nama];
    return { isi: Math.min(8, 4 + Math.floor(n / 2)), biawak: n >= 3, bandel: n >= 4 && n % 2 === 0 }[nama] ?? this.level[nama];
  }

  /* ---------- halaman ---------- */
  acak(list) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  /** Petak padi di pinggir, genangan di tengah. Jalan kampung harus tetap kosong. */
  tata() {
    this.padi = this.acak(this.jalan ? PADI.slice(2) : PADI).slice(0, this.level.padi).map(([x, y]) => ({ x, y, makan: 0, botak: 0 }));
    this.genangan = this.acak(this.jalan ? [[400, 590], [600, 590], [500, 850]] : [[390, 700], [610, 700], [500, 840], [500, 610]]).slice(0, this.level.genangan).map(([x, y]) => ({ x: x + (this.rnd() - 0.5) * 50, y }));
  }
  /** Rombongan baru berjalan masuk dari sisi yang tidak ada padinya. */
  datang() {
    const nomor = ++this.rombongan, isi = this.atur('isi'), masuk = [[500, 1180, 360 + this.rnd() * 280, 890]];
    if (!this.jalan) for (const [x, y] of PADI) if (!this.padi.some(p => p.x === x && p.y === y)) masuk.push([x < 500 ? -110 : 1110, y, x < 500 ? 300 : 700, clamp(y, 690, 900)]);
    const [x, y, kx, ky] = nomor === 1 ? [500, 1180, 500, 820] : this.pick(masuk); this.hilang = 0;
    if (nomor === 1) { this.me.x = this.ke.x = 250; this.me.y = this.ke.y = 720; }
    for (let i = 0; i < isi; i++) {
      const a = i * 2.4, r = 30 * Math.sqrt(i), b = { id: ++this.nomor, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: 0, vy: 0, arah: x > 500 ? -1 : 1, g: this.rnd() * TAU, warna: this.rnd() < 0.3 ? 1 : 0, bandel: this.atur('bandel') && i === isi - 1, tuju: { x: kx + Math.cos(a) * r, y: ky + Math.sin(a) * r }, panik: 0, kenyang: 0, bosan: 0, basah: false };
      if (nomor === 1) { b.x = b.tuju.x; b.y = b.tuju.y; b.tuju = null; }
      this.bebek.push(b);
    }
    if (this.level.pindah) this.pintu.ke = this.pick([230, 500, 770].filter(q => q !== this.pintu.ke));
    this.emit('datang', { nomor, isi });
  }

  /* ---------- bebek ---------- */
  hidup(dt) {
    const { me, bebek } = this, pelan = this.calm ? 0.85 : 1, p = this.pintu; p.x += clamp(p.ke - p.x, -520 * dt, 520 * dt);
    for (const b of bebek) {
      b.panik = Math.max(0, b.panik - dt); b.kenyang = Math.max(0, b.kenyang - dt); b.bosan = Math.max(0, b.bosan - dt);
      let x = 0, y = 0, batas = LARI * pelan;
      if (b.tuju) { // masih berjalan masuk; belum peduli pada siapa pun
        const d = jarak(b, b.tuju); if (d < 26) b.tuju = null; else { x = (b.tuju.x - b.x) / d * 230; y = (b.tuju.y - b.y) / d * 230; }
      } else {
        const d = jarak(b, me) || 1, takut = b.bandel ? TAKUT * 0.8 : TAKUT, desak = clamp(1 - (d - KAGET) / (takut - KAGET), 0, 1);
        if (d < KAGET && !b.panik) { b.panik = 0.75; b.belok = (this.rnd() - 0.5) * 2.4; this.emit('kaget', { x: b.x, y: b.y }); }
        if (b.panik) { const a = Math.atan2(b.y - me.y, b.x - me.x) + (b.belok || 0); x = Math.cos(a) * 330; y = Math.sin(a) * 330; batas = 330 * pelan; }
        else {
          if (desak) { const v = LARI * Math.sqrt(desak); x += (b.x - me.x) / d * v; y += (b.y - me.y) / d * v; }
          // Kawanan: mendekat ke teman, ikut arahnya, tapi tidak berimpitan.
          let n = 0, tx = 0, ty = 0, ax = 0, ay = 0;
          for (const o of bebek) { if (o === b || o.tuju) continue; const r = jarak(o, b) || 1; if (r < 300) { n++; tx += o.x; ty += o.y; ax += o.vx; ay += o.vy; } if (r < 62) { const q = (62 - r) / 62 * 190; x += (b.x - o.x) / r * q; y += (b.y - o.y) / r * q; } }
          if (n) { const r = Math.hypot(tx / n - b.x, ty / n - b.y) || 1, kuat = b.bandel ? 0 : Math.min(1, r / 90) * (desak ? 62 : 24); x += (tx / n - b.x) / r * kuat + ax / n * (b.bandel ? 0 : 0.28); y += (ty / n - b.y) / r * kuat + ay / n * (b.bandel ? 0 : 0.28); }
          if (!desak) this.luang(b, dt, tambah => { x += tambah.x; y += tambah.y; });
          // Dekat pintu, bebek tahu jalan pulang.
          const px = p.x - b.x, py = PAGAR - 20 - b.y, r = Math.hypot(px, py); if (r < 175) { x = x * 0.55 + px / r * 190; y = y * 0.55 + py / r * 190; }
        }
        // Menjauh sedikit dari tepi supaya tidak menempel.
        if (b.x < KIRI + 60) x += (KIRI + 60 - b.x) * 3; if (b.x > KANAN - 60) x -= (b.x - KANAN + 60) * 3; if (b.y > BAWAH - 60) y -= (b.y - BAWAH + 60) * 3;
      }
      const air = !b.tuju && this.genangan.find(a => diAir(a, b)); if (air && !b.basah) this.emit('cebur', { x: b.x, y: b.y }); b.basah = !!air;
      if (air && !b.panik && !b.bosan) { batas = jarak(b, me) < 150 ? 190 * pelan : 14; if (batas > 100) { b.keluar = (b.keluar || 0) + dt; if (b.keluar > 0.5) { b.bosan = 5; b.keluar = 0; } } }
      const v = Math.hypot(x, y); if (v > batas) { x *= batas / v; y *= batas / v; }
      const q = Math.min(1, dt * 6.5); b.vx += (x - b.vx) * q; b.vy += (y - b.vy) * q; b.x += b.vx * dt; b.y += b.vy * dt; if (Math.abs(b.vx) > 14) b.arah = b.vx < 0 ? -1 : 1;
      if (!b.tuju) { b.x = clamp(b.x, KIRI, KANAN); const diPintu = Math.abs(b.x - p.x) < PINTU - 18; if (!diPintu || b.y > ATAS) b.y = clamp(b.y, ATAS, BAWAH); if (diPintu && b.y <= ATAS + 4) b.masuk = true; }
    }
    for (const b of bebek.filter(b => b.masuk)) if (this.state === 'play') this.masuk(b); // bebek terakhir menutup hitungan
  }
  /** Yang tidak sedang digiring berjalan-jalan, dan tertarik pada padi atau genangan terdekat. */
  luang(b, dt, tambah) {
    b.g += (Math.sin(this.t * 0.7 + b.id * 2.1)) * dt * 1.4; const laju = b.bandel ? 100 : SANTAI; tambah({ x: Math.cos(b.g) * laju, y: Math.sin(b.g) * laju });
    const minat = [...(b.kenyang ? [] : this.padi.filter(p => !p.botak)), ...(b.bosan ? [] : this.genangan)].map(p => [jarak(p, b), p]).filter(([d]) => d < 250).sort((a, c) => a[0] - c[0])[0];
    if (minat && minat[0] > 24) tambah({ x: (minat[1].x - b.x) / minat[0] * 64, y: (minat[1].y - b.y) / minat[0] * 64 });
  }
  masuk(b) {
    this.bebek = this.bebek.filter(o => o !== b); this.combo = this.t - this.terakhir < RAPAT ? this.combo + 1 : 0; this.terakhir = this.t;
    const dapat = poin(this.combo); this.hits++; this.score += dapat; this.emit('masuk', { x: b.x, y: b.y, poin: dapat, combo: this.combo, warna: b.warna, bandel: b.bandel, id: b.id });
    if (!this.bebek.length) this.beres(); if (this.hits >= this.target) this.finish('win', 'cukup');
  }
  beres() { if (!this.hilang) { this.bonus++; this.score += 150; this.emit('lengkap', { x: this.pintu.x, y: PAGAR }); } this.istirahat = 0.9; }
  /** Bebek terbang pergi dan tidak kembali. */
  lepas(b, why) { this.bebek = this.bebek.filter(o => o !== b); this.hilang++; this.emit('terbang', { x: b.x, y: b.y, warna: b.warna, why }); this.hurt(why); if (!this.bebek.length) this.beres(); }
  geger(p, r, lama) { for (const b of this.bebek) if (!b.tuju && jarak(b, p) < r) { b.panik = lama; b.belok = (this.rnd() - 0.5) * 2.6; } }

  /* ---------- gangguan ---------- */
  kebun(dt) {
    for (const p of this.padi) {
      if (p.botak) { p.botak = Math.max(0, p.botak - dt); continue; }
      const makan = this.bebek.filter(b => !b.tuju && !b.panik && !b.kenyang && diPadi(p, b)); p.ada = makan.length;
      if (!makan.length) { p.makan = Math.max(0, p.makan - dt * 1.5); continue; }
      if (!p.makan) this.emit('ngemil', { x: p.x, y: p.y }); p.makan += dt;
      if (p.makan >= MAKAN) { p.makan = 0; p.ada = 0; p.botak = BOTAK; for (const b of makan) b.kenyang = 7; this.emit('padi', { x: p.x, y: p.y }); if (!this.calm) { this.hilang++; this.hurt('padi'); } }
    }
  }
  ganggu(dt) {
    const g = this.gangguan; if (this.calm) return;
    if (!g) {
      const ada = ['sepeda', 'biawak'].filter(n => this.atur(n)); if (!ada.length || !this.bebek.length || (this.giliran -= dt) > 0) return;
      const jenis = this.pick(ada), arah = this.rnd() < 0.5 ? -1 : 1; this.giliran = (jenis === 'sepeda' ? 6 : 4) + this.rnd() * 2.5;
      this.gangguan = jenis === 'sepeda' ? { jenis, arah, t: 0, x: arah > 0 ? -130 : 1130, y: JALAN, kena: false } : { jenis, arah: this.me.x > 500 ? 1 : -1, t: 0, x: this.me.x > 500 ? 8 : 992, y: 570 + this.rnd() * 380, fase: 'intip' };
      this.emit(jenis, { x: this.gangguan.x, y: this.gangguan.y }); return;
    }
    g.t += dt; if (g.t < ANCANG) return;
    if (g.jenis === 'sepeda') {
      g.x += g.arah * NGEBUT * dt; if (g.x < -260 || g.x > 1260) { this.gangguan = null; return; }
      const kena = !g.kena && this.bebek.find(b => !b.tuju && Math.abs(b.x - g.x - g.arah * 20) < 62 && Math.abs(b.y - g.y) < 40);
      if (kena) { g.kena = true; this.geger(kena, 300, 1.2); this.lepas(kena, 'sepeda'); }
      return;
    }
    if (g.fase === 'intip') g.fase = 'kejar';
    if (g.fase === 'kejar' && jarak(g, this.me) < USIR) { g.fase = 'kabur'; this.emit('usir', { x: g.x, y: g.y }); }
    if (g.fase === 'kabur') { const pergi = g.x < 500 ? -1 : 1; g.arah = pergi; g.x += pergi * 420 * dt; if (g.x < -160 || g.x > 1160) this.gangguan = null; return; }
    const incar = this.incaran(); if (!incar) { g.fase = 'kabur'; return; }
    const d = jarak(g, incar) || 1; g.x += (incar.x - g.x) / d * RAYAP * dt; g.y += (incar.y - g.y) / d * RAYAP * dt; if (Math.abs(incar.x - g.x) > 8) g.arah = incar.x < g.x ? -1 : 1;
    if (d < 46) { g.fase = 'kabur'; this.geger(incar, 240, 0.9); this.lepas(incar, 'biawak'); }
  }
  /** Bebek yang diincar biawak: yang paling jauh dari penggembala. */
  incaran() { const g = this.gangguan, ada = this.bebek.filter(b => !b.tuju); return g?.jenis === 'biawak' && ada.length ? ada.reduce((a, b) => jarak(b, this.me) > jarak(a, this.me) ? b : a) : null; }

  /* ---------- penggembala ---------- */
  point(type, p) {
    if (type === 'cancel') { this.ke = { x: this.me.x, y: this.me.y }; return; }
    if (!p || type === 'up' || (type === 'hover' && this.keyboard)) return; this.keyboard = false;
    this.ke = { x: clamp(p.x, TEPI, 1000 - TEPI), y: clamp(p.y, ATAS, DASAR) };
  }
  key(code, down) {
    if (!code) { this.tombol.clear(); if (this.keyboard) this.ke = { x: this.me.x, y: this.me.y }; return false; }
    if (!code.startsWith('Arrow')) return false;
    if (down) this.keyboard = true; this.tombol[down ? 'add' : 'delete'](code); return true;
  }
  gerak(dt) {
    const m = this.me, ada = k => this.tombol.has(k) ? 1 : 0; let x, y, laju = LANGKAH;
    if (this.keyboard) { x = ada('ArrowRight') - ada('ArrowLeft'); y = ada('ArrowDown') - ada('ArrowUp'); laju *= 0.86; } else { x = this.ke.x - m.x; y = this.ke.y - m.y; }
    const n = Math.hypot(x, y), v = this.keyboard ? (n ? laju : 0) : Math.min(laju, n * 9), q = Math.min(1, dt * 14);
    m.vx += ((n ? x / n * v : 0) - m.vx) * q; m.vy += ((n ? y / n * v : 0) - m.vy) * q; m.x = clamp(m.x + m.vx * dt, TEPI, 1000 - TEPI); m.y = clamp(m.y + m.vy * dt, ATAS, DASAR); if (Math.abs(m.vx) > 30) m.arah = m.vx < 0 ? -1 : 1;
  }
  step(dt) {
    if (this.clock(dt)) return; this.gerak(dt); this.hidup(dt); if (this.state !== 'play') return; this.kebun(dt); if (this.state === 'play') this.ganggu(dt);
    if (this.state === 'play' && !this.bebek.length && (this.istirahat -= dt) <= 0) this.datang();
  }

  /** Tempat berdiri yang baik: di belakang bebek yang tercecer, atau di belakang kawanan kalau sudah rapat. */
  saran() {
    const ada = this.bebek.filter(b => !b.tuju); if (!ada.length) return null;
    const pintu = { x: this.pintu.ke, y: PAGAR }, makan = ada.filter(b => this.padi.some(p => p.ada && diPadi(p, b))), c = tengah(ada), jauh = ada.reduce((a, b) => jarak(b, c) > jarak(a, c) ? b : a), cerai = jarak(jauh, c) > 90 + ada.length * 13;
    const giring = makan.length ? tengah(makan) : cerai ? jauh : c, lain = ada.filter(b => b !== jauh), ke = makan.length ? { x: 500, y: giring.y - 60 } : cerai && lain.length && jarak(jauh, pintu) > 260 ? tengah(lain) : pintu;
    const d = jarak(giring, ke) || 1, r = makan.length || cerai ? 125 : 120 + Math.sqrt(ada.length) * 16; return { x: clamp(giring.x + (giring.x - ke.x) / d * r, TEPI, 1000 - TEPI), y: clamp(giring.y + (giring.y - ke.y) / d * r, ATAS, DASAR), giring };
  }
}

// pikir: seberapa sering memperbarui arah. goyang: seberapa melenceng. lalai: peluang tidak menghiraukan sepeda dan biawak.
const SKILL = {
  jago: { pikir: 0.1, goyang: 8, lalai: 0.03 },
  biasa: { pikir: 0.34, goyang: 38, lalai: 0.25 },
  ceroboh: { pikir: 0.8, goyang: 95, lalai: 0.7 },
};
function pilot(g, dt, skill = SKILL.biasa) {
  if (g.state !== 'play' || (g.rest = (g.rest ?? 0) - dt) > 0) return; g.rest = skill.pikir * (0.7 + g.rnd() * 0.6);
  const s = g.saran(), q = g.gangguan; if (q && q !== g.lihat) { g.lihat = q; g.awas = g.rnd() >= skill.lalai; }
  if (q?.jenis === 'biawak' && q.fase !== 'kabur' && g.awas && g.bebek.length) { g.point('move', { x: q.x, y: q.y }); return; }
  if (!s) { g.point('move', { x: g.me.x, y: Math.max(g.me.y, 760) }); return; }
  let { x, y } = s; const c = s.giring;
  // Sepeda sedang lewat: beri ruang supaya yang belum menyeberang tidak terdorong ke jalan.
  if (q?.jenis === 'sepeda' && g.awas && q.arah * (q.x - c.x) < 90 && Math.min(...g.bebek.map(b => b.y)) > JALAN + 10) { const d = jarak(g.me, c) || 1; x = c.x + (g.me.x - c.x) / d * (TAKUT + 20); y = c.y + (g.me.y - c.y) / d * (TAKUT + 20); }
  // Memutar, tidak menerobos kawanan.
  const mx = x - g.me.x, my = y - g.me.y, n = Math.hypot(mx, my) || 1, u = clamp(((c.x - g.me.x) * mx + (c.y - g.me.y) * my) / n, 0, n), dx = g.me.x + mx / n * u - c.x, dy = g.me.y + my / n * u - c.y, d = Math.hypot(dx, dy);
  if (u > 30 && u < n - 10 && d < 150) { const sisi = (my * (c.x - g.me.x) - mx * (c.y - g.me.y)) > 0 ? 1 : -1; x = c.x + (-my / n) * sisi * 215; y = c.y + (mx / n) * sisi * 215; if (x < TEPI || x > 1000 - TEPI || y < ATAS || y > DASAR) { x = c.x - (-my / n) * sisi * 215; y = c.y - (mx / n) * sisi * 215; } }
  g.point('move', { x: x + (g.rnd() - 0.5) * 2 * skill.goyang, y: y + (g.rnd() - 0.5) * 2 * skill.goyang });
}
root.Sim = { Game, LEVELS, SKILL, pilot, poin, diPadi, diAir, PAGAR, PINTU, KIRI, KANAN, ATAS, BAWAH, TEPI, DASAR, TAKUT, KAGET, MAKAN, BOTAK, RAPAT, ANCANG, NGEBUT, JALAN, USIR, PW, PH, GW, GH };
})(globalThis);
