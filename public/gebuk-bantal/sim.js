// Gebuk Bantal: dua orang duduk di atas bambu, saling menggebuk sampai salah satunya nyemplung.
// Bantal diangkat ke atas dihindari dengan rebah, bantal diayun mendatar dihindari dengan nunduk. Yang luput jadi terbuka.
(function (root) {
'use strict';
const { Dasar, clamp, random } = root.Alat;
// Lama tiap gerakan, dalam detik. SAMPAI: dari tombol ditekan sampai bantal kita kena. AYUN: sama, untuk bantal lawan.
const SAMPAI = 0.13, GEBUK = 0.36, KELIT = 0.48, KENA = 0.34, JATUH = 1.15, NAIK = 0.85, MASUK = 1, AYUN = 0.16;
// PAS: berkelit paling lama segini sebelum bantalnya lewat. DAHULU: bagian awal ancang-ancang yang masih bisa didahului. SIMPAN: ketukan yang terlalu cepat tetap diingat.
// PAGI: selesai berkelit paling lama segini sebelum kena dihitung terlalu cepat, bukan tidak berkelit.
const PAS = 0.24, DAHULU = 0.38, SIMPAN = 0.18, PAGI = 0.6, CEBUR = 200;
const LAWAN_GERAK = { atas: 'rebah', datar: 'nunduk' };
// tahan: gebukan sampai jatuh. ancang: lama aba-aba. buka: lama terbuka. sakit: seberapa goyah kita kalau kena.
const JENIS = {
  bocah: { siapa: [6, 13, 23, 34], tahan: 4, ancang: 0.95, buka: 1.15, sakit: 0.3, diam: 0.85 },
  ibu: { siapa: [8, 17, 32, 56], tahan: 5, ancang: 0.82, buka: 1.05, sakit: 0.32, diam: 0.7 },
  bapak: { siapa: [9, 18, 20, 2], tahan: 7, ancang: 0.98, buka: 1.15, sakit: 0.46, diam: 0.9 },
  guling: { siapa: [14, 37, 44, 52], tahan: 6, ancang: 0.84, buka: 1, sakit: 0.4, diam: 0.7 },
  mbah: { siapa: [10], tahan: 8, ancang: 0.68, buka: 0.95, sakit: 0.42, diam: 0.55 },
};
const LEVELS = [
  ['Belajar duduk', 'Berkelit dulu, baru balas menggebuk. Jangan terburu-buru.', ['bocah', 'bocah'], 60, 1.12, [1], 1],
  ['Bantal tetangga', 'Makin besar badannya, makin susah dijatuhkan.', ['bocah', 'ibu', 'bapak'], 75, 1, [1], 1],
  ['Dua kali ayun', 'Kadang bantalnya datang dua kali. Berkelit dua kali juga.', ['ibu', 'bocah', 'bapak'], 80, 0.96, [1, 2], 1],
  ['Bambu licin', 'Bambunya dilumuri oli. Semua orang lebih gampang goyah.', ['bocah', 'bapak', 'ibu', 'bocah'], 85, 0.92, [1, 2], 1.3],
  ['Pura-pura', 'Ada yang pura-pura mengangkat bantal. Tunggu sampai dia yakin.', ['ibu', 'bocah', 'ibu', 'bapak'], 95, 0.9, [1, 2, 'tipu'], 1],
  ['Guling panjang', 'Sekarang bantalnya bisa datang tiga kali.', ['guling', 'ibu', 'guling', 'bapak'], 100, 0.88, [1, 2, 3], 1],
  ['Juara bertahan', 'Abah sudah sepuluh tahun tidak pernah basah.', ['ibu', 'guling', 'bapak', 'mbah'], 110, 0.84, [1, 2, 3, 'tipu'], 1],
].map(([title, hint, lawan, time, tempo, pola, licin]) => ({ title, hint, lawan, time, tempo, pola, licin }));
const HARIAN = { time: 120, lawan: [], tempo: 1, pola: [1], licin: 1 };
/** Poin satu gebukan. n = gebukan ke-n sejak terakhir kena. */
const poin = n => Math.min(100, 45 + n * 5);

class Game extends Dasar {
  constructor(opts) {
    super(opts, LEVELS, HARIAN);
    this.target = this.daily ? Infinity : this.level.lawan.length; this.bibit = (opts.seed || 1) * 31 + 7; this.urut = -1; this.keyboard = false;
    this.goyah = 0; this.gaya = 'siap'; this.lama = 0; this.antre = ''; this.kelit = false; this.sudah = false; this.bisa = {}; this.datang();
  }

  /* ---------- lawan ---------- */
  /** Lawan ke-n punya undian sendiri, jadi urutan jurusnya sama untuk semua pemain harian. */
  datang() {
    const n = ++this.urut, r = this.undi = random(this.bibit + n * 97); let jenis = this.level.lawan[n];
    if (this.daily) { const ada = ['bocah', 'ibu', 'bapak', 'guling'].slice(0, 1 + Math.ceil(n / 1.5)); jenis = n % 7 === 6 ? 'mbah' : ada[Math.floor(r() * ada.length)]; }
    const j = JENIS[jenis]; let siapa = j.siapa[Math.floor(r() * j.siapa.length)]; if (siapa === this.lawan?.siapa) siapa = j.siapa[(j.siapa.indexOf(siapa) + 1) % j.siapa.length];
    this.lawan = { ...j, jenis, siapa, goyah: 0, fase: 'masuk', lama: 0, sisa: 0, jurus: '', rangkai: [], awal: false, siaga: false, tipu: '', batas: 0 }; this.emit('datang', { jenis, siapa, n });
  }
  get tempo() { return this.calm ? 1.45 : this.daily ? Math.max(0.66, 1.06 - this.urut * 0.035) : this.level.tempo; }
  get pola() { return !this.daily ? this.level.pola : [1, 2, 'tipu', 3].slice(0, 1 + Math.floor((this.urut + 1) / 2)); }
  istirahat(kali = 1) { const f = this.lawan; f.fase = 'siap'; f.lama = 0; f.siaga = false; f.jurus = f.tipu = ''; f.rangkai = []; f.sisa = f.diam * (0.7 + this.undi() * 0.7) * kali; }
  /** Satu serangan: sekali, beberapa kali berurutan, atau diawali gerak tipu. */
  serang() {
    const f = this.lawan, r = this.undi, satu = () => r() < 0.5 ? 'atas' : 'datar';
    if (this.calm) f.rangkai = [!this.bisa.atas ? 'atas' : !this.bisa.datar ? 'datar' : satu()];
    else { const p = this.pola[Math.floor(r() * this.pola.length)], n = p === 'tipu' ? 1 : p; f.rangkai = Array.from({ length: n }, satu); if (p === 'tipu') f.tipu = f.rangkai[0]; }
    f.awal = true; this.ancang(f.tipu ? (f.tipu === 'atas' ? 'datar' : 'atas') : f.rangkai[0], 1);
  }
  ancang(jurus, kali) { const f = this.lawan; f.fase = 'ancang'; f.lama = 0; f.jurus = jurus; f.batas = f.ancang * this.tempo * kali; this.emit('ancang', { jurus }); }
  /** Detik sampai bantal lawan lewat, atau null kalau ia tidak sedang menyerang. */
  get tiba() { const f = this.lawan; return f.fase === 'ancang' ? f.batas - f.lama + AYUN : f.fase === 'ayun' ? AYUN - f.lama : null; }
  sampai() {
    const f = this.lawan, j = f.jurus; f.rangkai.shift(); f.awal = false;
    if (this.gaya === LAWAN_GERAK[j]) { this.kelit = true; this.bisa[j] = true; const pas = this.lama <= PAS; this.emit('kelit', { jurus: j, pas }); if (!f.rangkai.length) { f.fase = 'terbuka'; f.lama = 0; f.jurus = j; f.batas = f.buka * (this.calm ? 2.2 : pas ? 1.3 : 1); return; } }
    else if (this.gaya !== 'jatuh' && this.gaya !== 'naik') this.dihantam(j);
    if (f.rangkai.length && this.gaya !== 'jatuh' && this.state === 'play') this.ancang(f.rangkai[0], 0.68); else if (this.state === 'play') this.istirahat();
  }
  dihantam(jurus) {
    const sakit = this.lawan.sakit * this.level.licin; this.combo = 0; this.antre = ''; this.goyah = Math.min(this.calm ? 0.7 : 1, this.goyah + sakit);
    // Sebab kenanya ikut dikirim, supaya layar bisa menjelaskan: terlalu cepat, atau gerakan yang seharusnya.
    const benar = LAWAN_GERAK[jurus], sebab = this.lepas?.gaya === benar && this.t - this.lepas.t < PAGI ? 'pagi' : benar; this.lepas = null; this.ubah('kena'); this.emit('dihantam', { jurus, sakit, sebab });
    if (this.goyah < 1) return; this.ubah('jatuh'); this.emit('jatuh', {}); this.hurt('cebur');
  }
  gerakLawan(dt) {
    const f = this.lawan; f.lama += dt;
    if (f.fase === 'masuk') { if (f.lama >= MASUK) this.istirahat(0.6); }
    else if (f.fase === 'siap') { if (this.gaya !== 'jatuh' && this.gaya !== 'naik' && (f.sisa -= dt) <= 0) this.serang(); }
    else if (f.fase === 'ancang') {
      if (f.tipu && f.lama >= f.batas * 0.55) { const j = f.tipu; f.tipu = ''; f.awal = false; f.jurus = j; f.lama = f.batas * 0.24; this.emit('tipu', { jurus: j }); }
      else if (f.lama >= f.batas) { f.lama -= f.batas; f.fase = 'ayun'; this.emit('ayun', { jurus: f.jurus }); }
    } else if (f.fase === 'ayun') { if (f.lama >= AYUN) this.sampai(); }
    else if (f.fase === 'terbuka') { if (f.lama >= f.batas) this.istirahat(); }
    else if (f.fase === 'kena') { if (f.lama >= KENA) this.istirahat(0.7); }
    else if (f.fase === 'jatuh' && f.lama >= JATUH) { if (this.bonus >= this.target) this.finish('win', 'cukup'); else this.datang(); }
  }

  /* ---------- pemain ---------- */
  ubah(gaya) { this.gaya = gaya; this.lama = 0; this.kelit = this.sudah = false; }
  get sisa() { return { gebuk: GEBUK, rebah: KELIT, nunduk: KELIT, kena: KENA }[this.gaya] - this.lama; }
  aksi(nama) {
    if (this.state !== 'play') return;
    if (this.gaya !== 'siap') { if (this.sisa <= SIMPAN) this.antre = nama; return; }
    this.ubah(nama); this.emit(nama === 'gebuk' ? 'pukul' : 'elak', { gaya: nama });
  }
  /** Bantal kita sampai di tempat lawan. Hasilnya tergantung ia sedang apa. */
  pukul() {
    const f = this.lawan; this.sudah = true;
    if (f.fase === 'terbuka') return this.kenai(1);
    // Yang baru menangkis sudah siaga, jadi balasannya tidak bisa didahului. Tanpa ini, asal menggebuk terus bisa menang.
    if (f.fase === 'ancang' && f.awal && !f.siaga && f.lama <= f.batas * DAHULU) { f.fase = 'kena'; f.lama = 0; f.rangkai = []; f.tipu = ''; return this.kenai(1, true); }
    if (f.fase === 'ancang' || f.fase === 'ayun') return this.kenai(0.5);
    if (f.fase === 'siap') { this.ubah('kena'); this.combo = 0; this.goyah = Math.min(0.96, this.goyah + 0.1 * this.level.licin); f.sisa = Math.min(f.sisa, 0.2); f.siaga = true; return this.emit('tangkis', {}); }
    this.emit('kosong', {});
  }
  kenai(kuat, dahulu = false) {
    const f = this.lawan; this.hits++; this.combo++; const dapat = poin(this.combo); this.score += dapat; f.goyah += kuat * this.level.licin / f.tahan; const jatuh = f.goyah > 0.995;
    this.emit('gebuk', { n: this.combo, poin: dapat, kuat, dahulu, jatuh }); if (!jatuh) return;
    f.goyah = 1; f.fase = 'jatuh'; f.lama = 0; f.rangkai = []; this.bonus++; this.score += CEBUR; this.goyah = Math.max(0, this.goyah - 0.35); this.emit('cebur', { siapa: f.siapa, poin: CEBUR });
  }
  gerakPemain(dt) {
    this.lama += dt; const g = this.gaya;
    if (g === 'siap') { this.goyah = Math.max(0, this.goyah - dt * 0.045 / this.level.licin); return; }
    if (g === 'gebuk' && !this.sudah && this.lama >= SAMPAI) this.pukul();
    if (g === 'jatuh') { if (this.lama >= JATUH) { this.goyah = 0; this.ubah('naik'); this.emit('naik', {}); } return; }
    if (g === 'naik') { if (this.lama >= NAIK) this.ubah('siap'); return; }
    if (this.sisa > 0) return;
    if ((g === 'rebah' || g === 'nunduk') && !this.kelit) this.lepas = { gaya: g, t: this.t };
    // Berkelit tanpa ada yang dihindari membuat badan goyah, jadi tidak bisa asal goyang terus.
    if ((g === 'rebah' || g === 'nunduk') && !this.kelit && !this.calm) this.goyah = Math.min(0.96, this.goyah + 0.06 * this.level.licin);
    this.ubah('siap'); if (this.antre) { const a = this.antre; this.antre = ''; this.aksi(a); }
  }

  /* ---------- masukan ---------- */
  /** Layar dibagi tiga: kiri rebah, tengah nunduk, kanan gebuk. */
  point(type, p) { if (type !== 'down') return; this.keyboard = false; this.aksi(p.x < 1000 / 3 ? 'rebah' : p.x < 2000 / 3 ? 'nunduk' : 'gebuk'); }
  key(code, down, ulang) {
    const a = { ArrowLeft: 'rebah', KeyA: 'rebah', ArrowDown: 'nunduk', KeyS: 'nunduk', ArrowRight: 'gebuk', KeyD: 'gebuk', Space: 'gebuk', Enter: 'gebuk' }[code]; if (!a) return false;
    if (down && !ulang) { this.keyboard = true; this.aksi(a); } return true;
  }
  step(dt) { if (this.clock(dt)) { this.lama += dt; this.lawan.lama += dt; return; } this.gerakPemain(dt); if (this.state === 'play') this.gerakLawan(dt); }
}

// lihat: peluang membaca jurus dengan benar. cepat: berapa detik sebelum bantalnya lewat ia berkelit. jeda: sela antargebukan. rakus: gebukan asal per detik.
const SKILL = {
  jago: { lihat: 0.985, cepat: [0.1, 0.22], jeda: 0.02, rakus: 0 },
  biasa: { lihat: 0.84, cepat: [0.14, 0.42], jeda: 0.13, rakus: 0.05 },
  ceroboh: { lihat: 0.58, cepat: [0.05, 0.6], jeda: 0.3, rakus: 0.4 },
};
function pilot(g, dt, skill = SKILL.biasa) {
  if (g.state !== 'play' || g.gaya !== 'siap') return; const f = g.lawan, tiba = g.tiba;
  if (tiba != null) {
    if (g.kunci !== f.rangkai.length + f.jurus + g.urut) { g.kunci = f.rangkai.length + f.jurus + g.urut; const [a, b] = skill.cepat; g.saat = a + g.rnd() * (b - a); g.benar = g.rnd() < skill.lihat; }
    if (tiba <= g.saat) g.aksi(g.benar ? LAWAN_GERAK[f.jurus] : g.rnd() < 0.5 ? 'gebuk' : LAWAN_GERAK[f.jurus === 'atas' ? 'datar' : 'atas']); return;
  }
  g.kunci = ''; if (f.fase === 'terbuka') { if ((g.rest = (g.rest ?? skill.jeda) - dt) <= 0 && f.batas - f.lama > SAMPAI + 0.02) { g.aksi('gebuk'); g.rest = skill.jeda * (0.6 + g.rnd() * 0.8); } return; }
  g.rest = skill.jeda * 1.5; if (f.fase === 'siap' && g.rnd() < skill.rakus * dt) g.aksi('gebuk');
}
root.Sim = { Game, LEVELS, SKILL, JENIS, LAWAN_GERAK, pilot, poin, SAMPAI, GEBUK, KELIT, KENA, JATUH, NAIK, MASUK, AYUN, PAS, DAHULU, CEBUR };
})(globalThis);
