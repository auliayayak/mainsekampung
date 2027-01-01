// Bakso Malam: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: Alat.t("Bakso Malam"), levels: Sim.LEVELS, make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt),
  song: { tempo: 116, shift: -2, swing: 0.22, lead: [0, -1, 2, 3, -1, 4, -1, 3, 2, -1, 0, -1, 2, -1, -1, -1, 5, -1, 4, 3, -1, 4, -1, 2, 3, -1, 2, 0, -1, 0, -1, -1] },
  lifeName: Alat.t("kesempatan"),
  hud: g => ({ lives: g.lives, max: 3, goal: g.daily ? Alat.t("{0} mangkuk", g.hits) : Alat.t("{0}/{1} mangkuk", g.hits, g.level.goal), sun: 1 - g.time / g.level.time, hurry: g.time < 12 && g.state === 'play' }),
  facts: g => Alat.t("{0} mangkuk tersaji", g.hits), bintang: () => [Alat.t("paling banyak satu pembeli pergi"), Alat.t("jangan ada pembeli yang pergi")], dailyText: Alat.t("Dua menit. Urutan pembelinya sama untuk semua orang."),
  words: (g, day) => g.state === 'win' ? [g.daily ? Alat.t("Kuah habis!") : day === 6 ? Alat.t("Sekampung kenyang") : Alat.t("Gerobak laris")] : g.why === 'magrib' ? [Alat.t("Kuah keburu dingin"), Alat.t("Baru {0} dari {1} mangkuk. Rebus mi untuk pembeli berikutnya sambil meracik.", g.hits, g.level.goal)] : [Alat.t("Pembeli pulang lapar"), Alat.t("Tiga orang pergi. Dahulukan yang garisnya sudah merah.")],
  cara: [Alat.t("Sajikan pesanan sebelum garis sabar pembeli habis."), Alat.t("Rebus mi atau bihun, angkat saat lingkarannya hijau, lalu tambah isinya sesuai gambar."), Alat.t("Ketuk pembeli untuk menyajikan. Salah racik? Ketuk mangkuk untuk membuang.")],
  teach: [
    [Alat.t("Ada yang pesan. Ketuk Mi untuk merebus.|Atau tekan angka 1."), (g, e) => e.some(x => x.type === 'rebus')],
    [Alat.t("Tunggu lingkarannya hijau, lalu ketuk panci.|Tombolnya Q."), (g, e) => e.some(x => x.type === 'angkat')],
    [Alat.t("Tambah dua Bakso, sesuai gambar pesanan.|Tombolnya 3."), g => g.bowl.halus === 2 || g.hits > 0],
    [Alat.t("Ketuk pembelinya untuk menyajikan. Salah racik? Ketuk mangkuk untuk membuang."), (g, e) => e.some(x => x.type === 'saji'), true],
  ],
  sfx(e, s, g, { buzz }) {
    const n = { rebus: 'cemplung', matang: 'ting', angkat: 'ambil', isi: 'tetes', buang: 'cemplung', salah: 'salah', mentah: 'salah', lembek: 'salah', penuh: 'belok' }[e.type]; if (n) s.hit(n, g.count);
    if (e.type === 'saji') { s.hit('untung', e.combo); buzz(20); } if (e.type === 'pergi') { s.hit('salah'); buzz([50, 40, 50]); }
  },
});
