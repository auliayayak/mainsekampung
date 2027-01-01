// Perahu Kertas: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: Alat.t("Perahu Kertas"), levels: Sim.LEVELS,
  make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt),
  song: { tempo: 108, shift: 2, swing: 0.14, lead: [0,-1,2,-1,4,3,-1,2,-1,4,-1,5,4,-1,2,-1,3,-1,2,0,-1,2,3,-1,4,-1,2,-1,0,-1,-1,-1] },
  hud: g => ({
    lives: g.lives, max: 3, sun: 1 - g.time / g.level.time, hurry: g.time < 10,
    goal: Alat.t("{0} gerbang", g.daily ? g.hits : g.hits + '/' + g.target),
  }),
  facts: g => Alat.t("{0} gerbang dilewati", g.hits),
  bintang: () => [Alat.t("sisakan dua nyawa"), Alat.t("jangan karam sekali pun")],
  dailyText: Alat.t("Lewati gerbang sebanyak mungkin dalam dua menit. Beruntun tanpa kelewatan, poinnya makin besar."),
  words: g => g.state === 'win' ? [g.daily ? Alat.t("Sudah magrib!") : Alat.t("Perahunya sampai!")] :
    g.why === 'batu' ? [Alat.t("Menabrak batu!"), Alat.t("Lihat batunya dari jauh, lalu dorong pelan dari sisi seberangnya.")] :
    g.why === 'sandal' ? [Alat.t("Ditabrak sandal!"), Alat.t("Ketuk air di antara perahu dan sandal. Keduanya akan saling menjauh.")] :
    g.why === 'pusaran' ? [Alat.t("Terhisap pusaran!"), Alat.t("Lewat di pinggirnya, dan ketuk di belakang perahu supaya lekas lolos.")] :
    [Alat.t("Sudah magrib!"), Alat.t("Ketuk di belakang perahu kalau jalannya lurus, supaya lebih cepat.")],
  cara: [
    Alat.t("Bawa perahu kertasmu lewat semua gerbang bambu sebelum magrib."),
    Alat.t("Ketuk air, dan riaknya mendorong perahu menjauh. Makin dekat ketukannya, makin kuat dorongannya. Di papan tombol, pakai panah."),
    Alat.t("Hindari batu, sandal, dan pusaran. Kelewatan gerbang tidak mengurangi nyawa, tapi hitungan beruntunnya mulai lagi."),
  ],
  teach: [
    [Alat.t("Ketuk air di sebelah perahu. Riaknya mendorong perahu menjauh.|Atau tekan panah ke arah yang kamu mau."), (g, e) => e.some(x => x.type === 'ciprat')],
    [Alat.t("Sekarang lewati gerbang bambunya. Mau ke kiri? Ketuk di kanan perahu.|Panah kiri dan kanan langsung menggeser perahu."), g => g.hits > 0],
    [Alat.t("Batu, sandal, dan pusaran bikin karam. Ketuk di depan perahu untuk mengerem, di belakangnya untuk melaju."), null],
  ],
  sfx(e, s, g, { buzz }) {
    if (e.type === 'ciprat') s.hit('tetes', 2 + Math.floor(Math.random() * 5));
    if (e.type === 'gerbang') { s.hit('untung', e.n); buzz(18); }
    if (e.type === 'lolos') s.hit('salah');
    if (e.type === 'tepi') s.hit('belok');
    if (e.type === 'ancang') s.hit('arrive');
    if (e.type === 'lompat') s.hit('flip');
    if (e.type === 'cebur') s.hit('cemplung');
    if (e.type === 'baru') s.hit('cemplung');
    if (e.type === 'karam') { s.hit('tabrak'); s.hit('cemplung'); buzz(50); }
  },
  // Gemericik air mengikuti laju perahu.
  after(g, s, jalan) { s.follow(jalan && g.fase === 'main' ? 0.1 + g.me.vd / 1500 : 0, null); },
});
