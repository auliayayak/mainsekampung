// Kunang-Kunang: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: Alat.t("Kunang-Kunang"), levels: Sim.LEVELS,
  make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt),
  song: { tempo: 88, shift: -5, wave: 'sine', swing: 0.2, lead: [4,-1,-1,2,-1,3,-1,-1,1,-1,2,-1,0,-1,-1,-1,5,-1,-1,4,-1,2,3,-1,2,-1,1,-1,0,-1,-1,-1] },
  hud: g => ({
    lives: g.lives, max: 3, sun: 1 - g.time / g.level.time, hurry: g.time < 10,
    goal: Alat.t("{0} ekor", g.daily ? g.hits : g.hits + '/' + g.target),
  }),
  facts: g => Alat.t("{0} kunang-kunang", g.hits),
  bintang: () => [Alat.t("sisakan dua nyawa"), Alat.t("jangan tersengat atau robek sekali pun")],
  dailyText: Alat.t("Lingkari kunang-kunang sebanyak mungkin dalam dua menit. Makin banyak dalam satu lingkaran, makin besar poinnya."),
  words: g => g.state === 'win' ? [g.daily ? Alat.t("Waktunya pulang!") : Alat.t("Semua dilepas lagi!")] :
    g.why === 'tawon' ? [Alat.t("Tersengat tawon!"), Alat.t("Kalau tanda seru muncul di atas tawon, angkat jarimu. Selendangnya lepas dan kamu aman.")] :
    g.why === 'kelelawar' ? [Alat.t("Selendangnya robek!"), Alat.t("Titik-titik merah muda menunjukkan jalur kelelawar. Lepas selendangnya sampai ia lewat.")] :
    [Alat.t("Keburu mengantuk!"), Alat.t("Tunggu beberapa ekor berkumpul, lalu lingkari sekaligus. Lebih cepat daripada satu per satu.")],
  cara: [
    Alat.t("Kumpulkan kunang-kunang sebelum waktunya tidur. Nanti semuanya dilepas lagi."),
    Alat.t("Geser jarimu mengelilingi kunang-kunang sampai selendangnya bertemu ujungnya. Di papan tombol, tekan Spasi, lalu berkeliling dengan panah."),
    Alat.t("Jangan ikut melingkari tawon, dan jangan biarkan kelelawar menyambar selendangmu. Keduanya mengurangi satu nyawa."),
  ],
  teach: [
    [Alat.t("Geser jarimu mengelilingi kunang-kunang sampai ujungnya bertemu.|Atau tekan Spasi, lalu berkeliling dengan panah."), (g, e) => e.some(x => x.type === 'tangkap')],
    [Alat.t("Sekarang tangkap tiga ekor atau lebih dalam satu lingkaran."), (g, e) => e.some(x => x.type === 'tangkap' && x.n >= 3)],
    [Alat.t("Tawon jangan sampai ikut terlingkar. Kalau ada tanda seru di atasnya, lepas dulu selendangnya."), null],
  ],
  sfx(e, s, g, { buzz }) {
    if (e.type === 'bentang') s.hit('flip');
    if (e.type === 'tangkap') { s.hit('untung', Math.min(6, e.n - 1)); buzz(12 + Math.min(30, e.n * 5)); }
    if (e.type === 'penuh') s.hit('gift');
    if (e.type === 'kosong' || e.type === 'padam') s.hit('tuk', 0);
    if (e.type === 'sengat') { s.hit('angry'); s.hit('tabrak'); buzz(50); }
    if (e.type === 'robek') { s.hit('snapped'); buzz(50); }
    if (e.type === 'kelelawar' || e.type === 'angin') s.hit('arrive');
  },
});
