// Gebuk Bantal: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: Alat.t("Gebuk Bantal"), levels: Sim.LEVELS, barName: [Alat.t("Keseimbanganmu"), Alat.t("Seimbang")], wait: 1.8, multi: true,
  make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt),
  song: { tempo: 126, shift: 1, wave: 'square', swing: 0.2, lead: [0,-1,0,2,-1,4,-1,2,3,-1,3,4,-1,2,-1,-1,5,-1,4,2,-1,4,-1,3,2,-1,1,-1,0,-1,-1,-1] },
  hud: g => ({
    lives: g.lives, max: 3, sun: 1 - g.time / g.level.time, hurry: g.time < 10,
    bar: { value: g.gaya === 'jatuh' ? 0 : 1 - g.goyah, cls: g.goyah > 0.62 ? 'tipis' : '' },
    goal: Alat.t("{0} nyemplung", g.daily ? g.bonus : g.bonus + '/' + g.target),
  }),
  facts: g => Alat.t("{0} lawan nyemplung", g.bonus),
  bintang: () => [Alat.t("jatuh paling banyak sekali"), Alat.t("jangan sampai nyemplung")],
  dailyText: Alat.t("Ceburkan lawan sebanyak mungkin dalam dua menit. Gebuk beruntun tanpa kena supaya poinnya naik."),
  words: g => g.state === 'win' ? [g.daily ? Alat.t("Waktunya mandi!") : Alat.t("Juara bambu!")] :
    g.why === 'cebur' ? [Alat.t("Basah kuyup!"), Alat.t("Lihat daerah merahnya. Kalau tegak, rebah. Kalau mendatar, nunduk.")] :
    [Alat.t("Keburu magrib!"), Alat.t("Begitu bantalnya luput, langsung gebuk dua atau tiga kali.")],
  cara: [
    Alat.t("Ceburkan semua lawan sebelum magrib, dan jangan sampai ikut nyemplung."),
    Alat.t("Bantal diangkat ke atas: ketuk kiri untuk rebah. Bantal ditarik ke samping: ketuk tengah untuk nunduk. Di papan tombol, pakai panah kiri dan bawah."),
    Alat.t("Setelah bantalnya luput, lawan terbuka. Ketuk kanan atau tekan Spasi untuk menggebuk. Kalau dia masih siaga, gebukanmu ditangkis."),
  ],
  teach: [
    [Alat.t("Bantalnya diangkat ke atas? Ketuk kiri untuk rebah sebelum merahnya penuh.|Atau tekan panah kiri."), (g, e) => e.some(x => x.type === 'kelit' && x.jurus === 'atas')],
    [Alat.t("Dia terbuka! Ketuk kanan untuk menggebuk.|Spasi juga bisa."), (g, e) => e.some(x => x.type === 'gebuk')],
    [Alat.t("Kalau bantalnya mendatar, ketuk tengah untuk nunduk.|Atau tekan panah bawah."), (g, e) => e.some(x => x.type === 'kelit' && x.jurus === 'datar')],
    [Alat.t("Kalau garis keseimbanganmu habis, kamu nyemplung. Ceburkan dia duluan!"), null],
  ],
  sfx(e, s, g, { buzz }) {
    if (e.type === 'elak' || e.type === 'pukul') s.hit('belok');
    if (e.type === 'ancang') s.hit('arrive');
    if (e.type === 'tipu') s.hit('flip');
    if (e.type === 'ayun') s.hit('desis');
    if (e.type === 'kelit' && e.pas) s.hit('ting');
    if (e.type === 'gebuk') { s.hit('bantal', e.n); buzz(18); }
    if (e.type === 'tangkis') { s.hit('bantal', 0); buzz(12); }
    if (e.type === 'dihantam') { s.hit('bantal', 0); s.hit('salah'); buzz(45); }
    if (e.type === 'jatuh' || e.type === 'cebur') { setTimeout(() => s.hit('cemplung'), 440); if (e.type === 'cebur') s.hit('untung', g.bonus); buzz(60); return 0.12; }
  },
});
