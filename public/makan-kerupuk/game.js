// Makan Kerupuk: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: Alat.t("Makan Kerupuk"), levels: Sim.LEVELS,
  make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt),
  song: { tempo: 132, shift: 2, swing: 0.1, lead: [0,-1,0,2,4,-1,4,2,3,-1,3,1,2,-1,-1,-1,4,-1,4,5,7,-1,5,4,3,1,2,-1,0,-1,-1,-1] },
  hud: g => ({
    lives: g.lives, max: 3, sun: 1 - g.time / g.level.time, hurry: g.time < 10,
    goal: Alat.t("{0} kerupuk", g.daily ? g.habis : g.habis + '/' + g.target),
  }),
  facts: g => Alat.t("{0} kerupuk ludes", g.habis),
  bintang: () => [Alat.t("sisakan dua nyawa"), Alat.t("jangan jatuhkan satu kerupuk pun")],
  dailyText: Alat.t("Habiskan kerupuk sebanyak mungkin dalam dua menit. Gigitan besar yang beruntun bernilai paling banyak."),
  words: g => g.state === 'win' ? [g.daily ? Alat.t("Lombanya selesai!") : Alat.t("Juara makan kerupuk!")] :
    g.why === 'ikatan' ? [Alat.t("Kerupuknya jatuh semua!"), Alat.t("Kalau lingkaran mulutnya merah, geser menjauh dari pita dulu, baru lepas.")] :
    [Alat.t("Keduluan sebelah!"), Alat.t("Tahan sampai mulutnya terbuka penuh. Satu gigitan besar lebih cepat daripada tiga gigitan kecil.")],
  cara: [
    Alat.t("Habiskan kerupuknya sebelum lawan di sebelahmu selesai."),
    Alat.t("Sentuh kerupuk untuk menggigit. Tahan supaya mulutnya terbuka lebar, geser untuk membidik, lalu lepas. Di papan tombol, pakai panah dan Spasi."),
    Alat.t("Jangan gigit pitanya. Kalau putus, kerupuknya jatuh dan kamu kehilangan satu nyawa."),
  ],
  teach: [
    [Alat.t("Ketuk pinggir kerupuk untuk menggigitnya.|Atau geser dengan panah, lalu tekan Spasi."), (g, e) => e.some(x => x.type === 'gigit')],
    [Alat.t("Sekarang tahan sampai mulutnya terbuka lebar, lalu lepas."), (g, e) => e.some(x => x.type === 'gigit' && x.buka > 0.75)],
    [Alat.t("Habiskan sisanya. Lingkaran merah berarti pitanya ikut tergigit: geser menjauh dulu."), g => g.habis > 0],
    [Alat.t("Kerupuk yang jatuh mengurangi satu nyawa. Lawan di sebelah sudah siap!"), null],
  ],
  sfx(e, s, g, { buzz }) {
    if (e.type === 'mangap') s.hit('press');
    if (e.type === 'gigit') { s.hit('kriuk', e.buka); buzz(10 + Math.round(e.buka * 20)); }
    if (e.type === 'kosong') s.hit('tuk', 0);
    if (e.type === 'pedas') { s.hit('desis'); s.hit('angry'); buzz(40); }
    if (e.type === 'rontok' && !e.semua) s.hit('belok');
    if (e.type === 'jatuh') { s.hit('tabrak'); buzz(50); }
    if (e.type === 'ludes') s.hit('untung', g.habis);
    if (e.type === 'angin' || e.type === 'iseng') s.hit('arrive');
    if (e.type === 'tarik') s.hit('flip');
  },
});
