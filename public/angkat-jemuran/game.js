// Angkat Jemuran: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: Alat.t("Angkat Jemuran"), levels: Sim.LEVELS,
  make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt),
  song: { tempo: 118, shift: 1, wave: 'triangle', swing: 0.2, lead: [2,-1,4,2,-1,1,-1,0,1,-1,3,1,-1,0,-1,-1,2,-1,4,5,-1,4,-1,2,3,-1,2,1,0,-1,-1,-1] },
  hud: g => ({
    lives: g.lives, max: 3, sun: 1 - g.time / g.level.time, hurry: g.time < 10,
    goal: Alat.t("{0} potong", g.daily ? g.hits : g.hits + '/' + g.target),
  }),
  facts: g => Alat.t("{0} potong diangkat", g.hits),
  bintang: () => [Alat.t("sisakan dua nyawa"), Alat.t("jangan ada yang jatuh atau dimakan")],
  dailyText: Alat.t("Angkat jemuran sebanyak mungkin dalam dua menit. Makin panjang tarikannya, makin besar poinnya."),
  words: g => g.state === 'win' ? [g.daily ? Alat.t("Hujan turun!") : Alat.t("Semua kering!")] :
    g.why === 'jatuh' ? [Alat.t("Jemurannya jatuh!"), Alat.t("Yang jepitannya lepas boleh diangkat sendirian. Ketuk sebelum lingkaran merahnya penuh.")] :
    g.why === 'kambing' ? [Alat.t("Kambingnya kenyang!"), Alat.t("Ketuk kambingnya begitu sampai di bawah tali. Mengangkat pakaian yang digigit juga bisa.")] :
    [Alat.t("Keburu hujan!"), Alat.t("Tarikan tiga potong cepat ketemu, tapi yang panjang lebih hemat waktu. Coba cari yang miring juga.")],
  cara: [
    Alat.t("Angkat jemuran sebanyak yang diminta sebelum hujan turun."),
    Alat.t("Tarik garis lewat tiga pakaian atau lebih yang sama dan bersebelahan, lalu lepas. Di papan tombol, tekan Spasi untuk mulai, panah untuk menyambung, dan Spasi lagi untuk mengangkat."),
    Alat.t("Yang jepitannya lepas boleh diangkat sendirian. Kalau sampai jatuh, atau dimakan kambing, nyawamu berkurang satu."),
  ],
  teach: [
    [Alat.t("Tarik garis lewat tiga pakaian yang sama, lalu lepas.|Atau Spasi, panah, lalu Spasi lagi."), (g, e) => e.some(x => x.type === 'angkat')],
    [Alat.t("Ada jepitan yang lepas! Ketuk pakaian yang bertanda seru.|Atau pilih dengan panah, lalu tekan Spasi dua kali."), (g, e, m) => { if (!g.semua.some(p => p.id === m.id)) { if (m.id) return true; m.id = g.semua.find(p => p.longgar)?.id; } return false; }],
    [Alat.t("Makin panjang tarikannya, makin besar poinnya. Angkat semuanya sebelum mendung sampai."), null],
  ],
  sfx(e, s, g, { buzz }) {
    if (e.type === 'sambung') s.hit('langkah', e.n);
    if (e.type === 'mundur') s.hit('belok');
    if (e.type === 'angkat') { s.hit('untung', Math.min(6, e.n - 2)); buzz(10 + Math.min(30, e.n * 4)); }
    if (e.type === 'kurang' || e.type === 'tahan') s.hit('tuk', 0);
    if (e.type === 'longgar') s.hit('ting');
    if (e.type === 'jatuh') { s.hit('stuck'); buzz(50); }
    if (e.type === 'awan' || e.type === 'kucing') s.hit('arrive');
    if (e.type === 'guyur') s.hit('desis');
    if (e.type === 'turun') s.hit('ambil');
    if (e.type === 'angin') s.hit('desis');
    if (e.type === 'kambing') s.hit('embek');
    if (e.type === 'usir') s.hit('gift');
    if (e.type === 'dimakan') { s.hit('kriuk', 1); s.hit('salah'); buzz(50); }
  },
});
