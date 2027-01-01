// Gobak Sodor. Satu putaran adalah perjalanan pergi dan pulang.
Main({
  name: Alat.t("Gobak Sodor"), tegak: true, levels: Sim.LEVELS,
  make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt),
  song: { tempo: 115, shift: -2, swing: 0.08, lead: [2,-1,4,1,-1,3,2,-1,5,-1,3,-1,1,-1,-1,-1,2,4,-1,6,3,-1,1,-1,0,-1,-1,2,1,-1,-1,-1] },
  hud: g => ({
    lives: g.lives, max: 3, sun: 1 - g.time / g.level.time, hurry: g.time < 10,
    goal: (g.dir > 0 ? Alat.t("Pergi") : Alat.t("Pulang")) + ' · ' + (g.daily ? Alat.t("{0} garis", g.hits) : g.hits + '/' + (g.level.rows * g.level.laps * 2)),
  }),
  facts: g => Alat.t("{0} garis", g.hits),
  bintang: () => [Alat.t("sisakan dua nyawa"), Alat.t("hindari semua sentuhan")],
  dailyText: Alat.t("Lewati sebanyak mungkin garis dalam dua menit. Tiap kali pulang dapat 300 poin tambahan."),
  words: g => g.state === 'win' ? [g.daily ? Alat.t("Sudah magrib!") : Alat.t("Sampai rumah!")] :
    g.why === 'sentuh' ? [Alat.t("Kena!"), Alat.t("Tunggu tanda silang berubah jadi panah.")] : [Alat.t("Sudah magrib!"), Alat.t("Ketuk panah untuk langsung berlari.")],
  cara: [
    Alat.t("Lewati semua penjaga, lalu kembali ke garis awal."),
    Alat.t("Ketuk panah atau geser ke samping untuk memilih jalur lalu geser searah panah."),
    Alat.t("Hindari tanda silang. Di papan tombol, pilih jalur dengan panah kiri atau kanan lalu tekan Spasi."),
  ],
  teach: [
    [Alat.t("Kamu yang berbaju merah muda. Ketuk panah di kiri atau kanan untuk melewati penjaga.|Atau pilih dengan ← → lalu tekan Spasi."), g => g.hits > 0],
    [Alat.t("Sampai ujung, balik lagi. Tanda silang berarti penjaga bisa menyentuhmu."), null],
  ],
  sfx(e, s, g, { buzz }) {
    if (e.type === 'lari') s.hit('langkah', g.row);
    if (e.type === 'lolos') s.hit('tetes', g.hits);
    if (e.type === 'balik') s.hit('ting');
    if (e.type === 'pulang') s.hit('untung', 2);
    if (e.type === 'sentuh') { s.hit('tabrak'); buzz(50); }
  },
});
