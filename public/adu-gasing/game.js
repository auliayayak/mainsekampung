// Adu Gasing: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: Alat.t("Adu Gasing"), levels: Sim.LEVELS, barName: [Alat.t("Putaran gasingmu"), Alat.t("Putaran")],
  make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt),
  song: { tempo: 122, shift: -2, swing: 0.1, lead: [2,-1,2,3,-1,4,-1,3,5,-1,4,-1,3,2,-1,-1,4,-1,4,5,-1,6,-1,5,4,-1,3,-1,2,0,-1,-1] },
  hud: g => ({
    lives: g.lives, max: 3, sun: 1 - g.time / g.level.time, hurry: g.time < 10,
    bar: { value: g.fase === 'main' ? g.me.putar : 0, cls: g.me.putar < 0.35 ? 'tipis' : '' },
    goal: Alat.t("{0} jatuh", g.daily ? g.hits : g.hits + '/' + g.target),
  }),
  facts: g => Alat.t("{0} gasing jatuh", g.hits),
  bintang: () => [Alat.t("sisakan dua nyawa"), Alat.t("jangan kalah sekali pun")],
  dailyText: Alat.t("Jatuhkan gasing sebanyak mungkin dalam dua menit. Beruntun tanpa kalah, poinnya makin besar."),
  words: g => g.state === 'win' ? [g.daily ? Alat.t("Sudah magrib!") : Alat.t("Tampahnya milikmu!")] :
    g.why === 'jatuh' ? [Alat.t("Terpental!"), Alat.t("Jangan berlama-lama di pinggir. Sentakan ke arah tengah bisa menyelamatkanmu.")] :
    g.why === 'rebah' ? [Alat.t("Kehabisan putaran!"), Alat.t("Serang lebih dulu. Yang menyentak kehilangan putaran lebih sedikit.")] :
    [Alat.t("Sudah magrib!"), Alat.t("Incar gasing yang paling dekat ke pinggir.")],
  cara: [
    Alat.t("Jatuhkan semua gasing lawan dari tampah sebelum magrib."),
    Alat.t("Ketuk untuk menyentak ke arah itu. Tahan untuk mengarahkan gasingmu. Di papan tombol, pakai panah dan Spasi."),
    Alat.t("Panah merah menunjukkan ke mana lawan akan menyentak. Menghindarlah, dan jangan sampai gasingmu keluar atau kehabisan putaran."),
  ],
  teach: [
    [Alat.t("Ketuk tampah untuk menyentak ke sana.|Atau tekan panah dan Spasi."), (g, e) => e.some(x => x.type === 'sentak')],
    [Alat.t("Tabrak gasing lawan sampai jatuh. Cincin putih berarti siap menyentak lagi.|Spasi tanpa panah menuju lawan terdekat."), g => g.hits > 0],
    [Alat.t("Kalau muncul panah merah, lawan mau menyentak ke situ. Menghindarlah, siapa tahu dia jatuh sendiri."), null],
  ],
  sfx(e, s, g, { buzz }) {
    if (e.type === 'sentak') s.hit('flip');
    if (e.type === 'ancang') s.hit('arrive');
    if (e.type === 'serang') s.hit('belok');
    if (e.type === 'bentur') { s.hit('tuk', e.keras * 3); if (e.aku) buzz(Math.round(8 + e.keras * 18)); }
    if (e.type === 'gugur') { s.hit('untung', g.combo); buzz(25); return 0.1; }
    if (e.type === 'kalah') { s.hit('tabrak'); buzz(60); }
  },
  // Dengung gasing mengikuti lajunya.
  after(g, s, jalan) { s.follow(jalan && g.fase === 'main' ? 0.15 + Math.hypot(g.me.vx, g.me.vy) / 1100 : 0, null); },
});
