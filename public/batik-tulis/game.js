// Batik Tulis: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: Alat.t("Batik Tulis"), levels: Sim.LEVELS, barName: [Alat.t("Isi malam di canting"), Alat.t("Canting")], wait: 2.3,
  make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt),
  song: { tempo: 92, shift: 3, swing: 0.06, lead: [0,-1,2,3,4,-1,3,-1,2,-1,3,2,0,-1,-1,-1,4,-1,5,4,3,-1,2,-1,3,-1,2,0,2,-1,-1,-1] },
  hud: g => ({
    lives: g.lives, max: 3, sun: 1 - g.time / g.level.time, hurry: g.time < 10,
    bar: { value: g.isi, cls: g.isi < 0.22 ? 'tipis' : '' },
    goal: Alat.t("{0} kain", g.daily ? g.jadi : g.jadi + '/' + g.target),
  }),
  facts: g => Alat.t("{0} garis, {1} kain jadi", g.hits, g.jadi),
  bintang: () => [Alat.t("sisakan dua nyawa"), Alat.t("jangan keluar garis atau menetes sekali pun")],
  dailyText: Alat.t("Batik sebanyak mungkin dalam dua menit. Garis yang rapi sampai 200 poin, kain jadi dapat 200 lagi."),
  words: g => g.state === 'win' ? [g.daily ? Alat.t("Sudah magrib!") : Alat.t("Batiknya jadi!")] :
    g.why === 'coret' ? [Alat.t("Keluar garis!"), Alat.t("Pelan di tikungan. Angkat cantingnya kalau tanganmu mulai goyang.")] :
    g.why === 'netes' ? [Alat.t("Malamnya menetes!"), Alat.t("Mau berhenti sebentar? Angkat dulu cantingnya.")] :
    [Alat.t("Sudah magrib!"), Alat.t("Mulai dari ujung garis yang paling dekat, dan isi malam sambil lewat.")],
  cara: [
    Alat.t("Selesaikan semua kain sebelum magrib."),
    Alat.t("Tahan di titik merah, lalu ikuti garisnya sampai habis. Di papan tombol, pilih titik dengan panah, tekan Spasi, lalu tahan panah searah garis."),
    Alat.t("Isi canting di wajan kalau malamnya habis. Nyawa berkurang kalau keluar garis atau diam terlalu lama sampai menetes."),
  ],
  teach: [
    [Alat.t("Tahan di titik merah, lalu ikuti garisnya.|Atau tekan Spasi, lalu tahan panah searah garis."), g => g.hits > 0],
    [Alat.t("Malam (lilin batik) di canting tinggal sedikit. Ketuk wajan untuk mengisi.|Atau pilih wajan dengan panah bawah, lalu Spasi."), (g, e) => e.some(x => x.type === 'isi')],
    [Alat.t("Jangan diam di satu tempat, nanti malamnya menetes. Angkat cantingnya kalau mau istirahat."), null],
  ],
  sfx(e, s, g, { buzz }) {
    if (e.type === 'tempel') s.hit('tetes', 2);
    if (e.type === 'garis') { s.hit('ting'); buzz(12); }
    if (e.type === 'motif') { s.hit('cemplung'); s.hit('untung', Math.min(6, e.n)); buzz(25); }
    if (e.type === 'isi') s.hit('cemplung');
    if (e.type === 'putus') s.hit('belok');
    if (e.type === 'kosong') s.hit('salah');
    if (e.type === 'gagal') { s.hit('tabrak'); buzz(50); }
  },
  // Desir canting di kain mengikuti lajunya.
  after(g, s, jalan) { s.follow(jalan && g.aktif !== null ? 0.1 + g.laju / 1400 : 0, null); },
});
