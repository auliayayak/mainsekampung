// Kelereng: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: Alat.t("Kelereng"), santai: true, levels: Sim.LEVELS, make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt),
  song: { tempo: 96, shift: 3, lead: [2, -1, 4, -1, 3, 2, -1, 0, 2, -1, 5, -1, 4, -1, -1, -1, 6, -1, 5, 4, -1, 3, 2, -1, 0, -1, 2, -1, 1, -1, -1, -1] },
  hud: g => ({ goal: g.daily ? Alat.t("{0} keluar, sisa {1}", g.hits, g.shots) : Alat.t("{0}/{1} keluar, sisa {2}", Math.min(g.hits, g.level.goal), g.level.goal, g.shots) }),
  facts: g => Alat.t("{0} kelereng keluar", g.hits), bintang: () => [Alat.t("sisakan satu sentilan"), Alat.t("sisakan dua sentilan")], dailyText: Alat.t("Dua belas sentilan. Letak kelerengnya sama untuk semua orang."),
  words: (g, day) => g.state === 'win' ? [g.daily ? Alat.t("Kelereng istirahat") : day === 6 ? Alat.t("Juara kampung!") : Alat.t("Kantongmu penuh")] : [Alat.t("Sentilan habis"), Alat.t("Baru {0} dari {1} yang keluar. Bidik yang bergerombol, lalu tarik penuh.", g.hits, g.level.goal)],
  cara: [Alat.t("Dorong kelereng warna keluar dari lingkaran kapur."), Alat.t("Tarik ke belakang seperti ketapel, lalu lepas. Jumlah sentilannya terbatas."), Alat.t("Beberapa keluar sekaligus nilainya lebih besar.")],
  teach: [
    [Alat.t("Tarik ke belakang seperti ketapel, lalu lepas.|Atau panah kiri dan kanan, lalu tahan Spasi."), (g, e) => e.some(x => x.type === 'sentil')],
    [Alat.t("Dorong kelereng warna sampai keluar dari lingkaran kapur."), (g, e) => e.some(x => x.type === 'keluar')],
    [Alat.t("Dua sekaligus nilainya lebih besar. Mulai sekarang sentilannya dihitung."), null],
  ],
  sfx(e, s, g, { buzz }) {
    if (e.type === 'tuk' || e.type === 'batu') s.hit('tuk', Math.min(2, e.v / 500)); if (e.type === 'pagar') s.hit('tuk', 0); if (e.type === 'sentil') s.hit('ambil');
    if (e.type === 'keluar') { s.hit('untung', e.combo); buzz(20); if (e.combo === 3) return 0.35; }
  },
});
