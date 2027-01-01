// Bola Bekel: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: Alat.t("Bola Bekel"), multi: true, levels: Sim.LEVELS,
  make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt),
  song: { tempo: 108, shift: 5, swing: 0.16, lead: [4,-1,2,-1,4,5,-1,2,3,-1,1,-1,3,4,-1,-1,5,-1,4,2,-1,4,-1,3,2,-1,1,0,-1,2,-1,-1] },
  hud: g => ({
    lives: g.lives, max: 3, sun: 1 - g.time / g.level.time, hurry: g.time < 10,
    goal: g.daily ? Alat.t("{0} biji", g.hits) : Alat.t("{0} biji", g.hits + '/' + g.target),
  }),
  facts: g => Alat.t("{0} biji", g.hits),
  bintang: () => [Alat.t("sisakan dua nyawa"), Alat.t("jangan gagal menangkap sekali pun")],
  dailyText: Alat.t("Ambil biji sebanyak mungkin dalam dua menit. Lantai yang bersih dapat 300 poin tambahan."),
  words: g => g.state === 'win' ? [g.daily ? Alat.t("Sudah magrib!") : Alat.t("Lantainya bersih!")] :
    g.why === 'kerikil' ? [Alat.t("Kena kerikil!"), Alat.t("Ketuk bijinya satu per satu kalau ada kerikil di dekatnya.")] :
    g.why === 'jatuh' ? [Alat.t("Bolanya lolos!"), Alat.t("Begitu kain penuh, langsung lihat bolanya.")] :
    [Alat.t("Sudah magrib!"), Alat.t("Langsung lempar lagi begitu bola tertangkap.")],
  cara: [
    Alat.t("Habiskan semua biji emas di lantai sebelum magrib."),
    Alat.t("Ketuk untuk melempar bola. Ambil biji sebanyak lingkaran di kain, lalu tangkap bolanya setelah memantul sekali."),
    Alat.t("Geser jari untuk menyapu beberapa biji. Di papan tombol, pilih biji dengan panah lalu tekan Spasi. Tahan Spasi sambil menekan panah untuk menyapu."),
  ],
  teach: [
    [Alat.t("Ketuk layar untuk melempar bola.|Atau tekan Spasi."), (g, e) => e.some(x => x.type === 'lempar')],
    [Alat.t("Ambil satu biji emas. Setelah bola memantul, ketuk bolanya.|Di papan tombol, Spasi untuk mengambil dan menangkap."), g => g.hits > 0],
    [Alat.t("Lingkaran di kain menunjukkan jumlah biji yang harus diambil. Geser jari untuk menyapu beberapa sekaligus."), null],
  ],
  sfx(e, s, g, { buzz }) {
    if (e.type === 'lempar') s.hit('ambil');
    if (e.type === 'ambil') { s.hit('langkah', e.n); buzz(10); }
    if (e.type === 'mantul') s.hit('tuk', 1);
    if (e.type === 'tangkap') s.hit('ting');
    if (e.type === 'tuntas') { s.hit('untung', Math.min(6, g.babak)); buzz(20); }
    if (e.type === 'gagal') { s.hit(e.why === 'kerikil' ? 'salah' : 'tabrak'); buzz(50); }
  },
});
