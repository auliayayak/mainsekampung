// Kembalian: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: Alat.t("Kembalian"), levels: Sim.LEVELS, make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt),
  song: { tempo: 110, shift: 2, swing: 0.16, lead: [2, -1, 3, 4, -1, 3, 2, -1, 4, -1, 5, -1, 4, -1, -1, -1, 2, -1, 3, 4, -1, 6, 5, -1, 4, -1, 3, 2, 0, -1, -1, -1] },
  lifeName: Alat.t("kesempatan"),
  hud: g => ({ lives: g.lives, max: 3, goal: g.daily ? Alat.t("{0} pembeli", g.hits) : Alat.t("{0}/{1} pembeli", g.hits, g.level.goal), sun: 1 - g.time / g.level.time, hurry: g.time < 12 && g.state === 'play' }),
  facts: g => Alat.t("{0} pembeli dilayani", g.hits), bintang: () => [Alat.t("paling banyak satu pembeli pergi"), Alat.t("jangan ada pembeli yang pergi")], dailyText: Alat.t("Dua menit. Belanjaannya sama untuk semua orang."),
  words: (g, day) => g.state === 'win' ? [g.daily ? Alat.t("Warung tutup") : day === 6 ? Alat.t("Pantas jadi juragan") : Alat.t("Laci tidak nombok")] : g.why === 'magrib' ? [Alat.t("Ibu sudah pulang"), Alat.t("Baru {0} dari {1} pembeli. Hitung naik dari harga ke uangnya: 3.500 tambah 1.500 jadi 5.000.", g.hits, g.level.goal)] : [Alat.t("Pembeli pindah warung"), Alat.t("Tiga orang pergi. Mulai dari pecahan terbesar yang masih muat.")],
  cara: [Alat.t("Beri kembalian yang pas sebelum pembeli pergi."), Alat.t("Kembalian adalah uangnya dikurangi harga barang. Ketuk uang di laci, lalu Beri kembalian."), Alat.t("Salah ambil? Ketuk baki untuk mengembalikannya.")],
  teach: [
    [Alat.t("Uangnya dikurangi harga barang, itulah kembaliannya. Ketuk uang di laci.|Atau angka 1 sampai 6."), (g, e) => e.some(x => x.type === 'uang')],
    [Alat.t("Tambah sampai pas, lalu ketuk Beri kembalian. Ketuk baki untuk mengambil lagi.|Tombolnya Enter."), (g, e) => e.some(x => x.type === 'pas')],
    [Alat.t("Bagus. Mulai sekarang pembeli punya batas sabar."), null],
  ],
  sfx(e, s, g, { buzz }) { if (e.type === 'uang') s.hit(e.n <= 1000 ? 'ting' : 'tetes', e.i); if (e.type === 'ambil') s.hit('belok'); if (e.type === 'penuh') s.hit('belok'); if (e.type === 'pas') { s.hit('untung', e.combo); buzz(20); } if (e.type === 'salah' || e.type === 'pergi') { s.hit('salah'); buzz(40); } },
});
