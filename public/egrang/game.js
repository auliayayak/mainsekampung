// Egrang: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: Alat.t("Egrang"), levels: Sim.LEVELS, barName: [Alat.t("Keseimbanganmu"), Alat.t("Seimbang")], wait: 1.7,
  make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt),
  song: { tempo: 112, shift: 3, wave: 'triangle', swing: 0.26, lead: [0,-1,2,-1,4,-1,2,-1,3,-1,5,4,-1,2,-1,-1,1,-1,3,-1,5,-1,3,-1,4,2,-1,1,0,-1,-1,-1] },
  hud: g => ({
    lives: g.lives, max: 3, sun: 1 - g.time / g.level.time, hurry: g.time < 10,
    bar: { value: 1 - g.goyah, cls: g.goyah > 0.62 ? 'tipis' : '' },
    goal: Alat.t("{0} pijakan", g.daily ? g.hits : g.posisi + '/' + g.target),
  }),
  facts: g => Alat.t("{0} pijakan dilewati", g.hits + g.bonus),
  bintang: () => [Alat.t("sisakan dua nyawa"), Alat.t("sampai finis tanpa jatuh")],
  dailyText: Alat.t("Lewati pijakan sebanyak mungkin dalam dua menit. Injak tanda merah berturut-turut supaya poinnya naik."),
  words: g => g.state === 'win' ? [g.daily ? Alat.t("Waktunya pulang!") : Alat.t("Sampai finis!")] :
    g.why === 'cebur' ? [Alat.t("Nyemplung!"), Alat.t("Lihat lingkaran di bawah ujung bambu. Lepas saat warnanya kuning.")] :
    g.why === 'goyah' ? [Alat.t("Kehilangan keseimbangan!"), Alat.t("Jangan berdiri diam. Ketuk sebentar untuk jalan di tempat, lalu cari langkah berikutnya.")] :
    g.why === 'bebek' ? [Alat.t("Bebeknya kaget!"), Alat.t("Tunggu sampai bebeknya lewat. Sambil menunggu, ketuk sebentar supaya tidak goyah.")] :
    g.why === 'tenggelam' ? [Alat.t("Gedeboknya tenggelam!"), Alat.t("Begitu menapak di gedebok, langsung siapkan langkah berikutnya.")] :
    [Alat.t("Keburu magrib!"), Alat.t("Pijakan yang berdekatan bisa dilompati dengan satu langkah panjang. Itu menghemat waktu.")],
  cara: [
    Alat.t("Sampai ke finis sebelum magrib tanpa nyemplung ke genangan."),
    Alat.t("Tahan layar untuk mengayun satu kaki, lalu lepas untuk menapak. Makin lama ditahan, makin panjang langkahnya. Di papan tombol, tahan Spasi."),
    Alat.t("Berdiri diam membuatmu goyah. Ketuk sebentar untuk jalan di tempat. Nyemplung, goyah, atau menginjak bebek mengurangi satu nyawa."),
  ],
  teach: [
    [Alat.t("Tahan layar untuk mengayun kaki. Lepas saat lingkarannya kuning.|Atau tahan dan lepas Spasi."), (g, e, m) => (m.n = (m.n || 0) + e.filter(x => x.type === 'tapak').length) >= 2],
    [Alat.t("Berdiri diam bikin goyah. Ketuk sebentar untuk jalan di tempat.|Spasi juga bisa."), (g, e) => e.some(x => x.type === 'ditempat')],
    [Alat.t("Injak tanda merah berturut-turut supaya poinnya naik. Sampai finis sebelum magrib, ya."), null],
  ],
  sfx(e, s, g, { buzz }) {
    if (e.type === 'ayun') s.hit('belok');
    if (e.type === 'tapak') { s.hit('bambu', e.n); if (e.pas) s.hit(e.n >= 3 ? 'untung' : 'ting', Math.min(6, e.n - 2)); buzz(e.pas ? 18 : 9); }
    if (e.type === 'geser' || e.type === 'ditempat') s.hit('bambu', 0);
    if (e.type === 'jatuh') { s.hit(e.why === 'bebek' ? 'kwek' : e.why === 'goyah' ? 'tabrak' : 'cemplung', 1); buzz(50); }
    if (e.type === 'angin') s.hit('desis');
  },
});
