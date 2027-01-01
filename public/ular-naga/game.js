// Ular Naga: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: Alat.t("Ular Naga"), levels: Sim.LEVELS,
  make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt),
  song: { tempo: 116, shift: -3, swing: 0.16, lead: [0,2,-1,2,3,-1,1,-1,0,2,-1,4,3,-1,-1,-1,5,-1,4,3,-1,4,2,-1,1,-1,3,1,0,-1,-1,-1] },
  hud: g => ({
    lives: g.lives, max: 3, sun: 1 - g.time / g.level.time, hurry: g.time < 10,
    goal: Alat.t("{0} anak", g.daily ? g.hits : g.hits + '/' + g.target),
  }),
  facts: g => Alat.t("{0} anak lewat gerbang", g.hits),
  bintang: () => [Alat.t("sisakan dua nyawa"), Alat.t("jangan menabrak sekali pun")],
  dailyText: Alat.t("Bawa anak sebanyak mungkin lewat gerbang dalam dua menit. Makin panjang barisannya, makin besar poinnya."),
  words: g => g.state === 'win' ? [g.daily ? Alat.t("Waktunya pulang!") : Alat.t("Semua lewat!")] :
    g.why === 'buntut' ? [Alat.t("Naganya kusut!"), Alat.t("Kalau barisannya sudah panjang, belok lebar. Lewatkan dulu ke gerbang sebelum menjemput lagi.")] :
    g.why === 'gerbang' ? [Alat.t("Menabrak penjaga gerbang!"), Alat.t("Luruskan dulu dari atas atau bawah, baru masuk tepat di tengah cahaya.")] :
    g.why === 'kambing' ? [Alat.t("Diseruduk kambing!"), Alat.t("Garis merah menunjukkan jalurnya. Tunggu kambingnya lewat, baru menyeberang.")] :
    g.why === 'benda' ? [Alat.t("Menabrak!"), Alat.t("Naga tidak bisa berhenti. Mulai belok dari jauh.")] :
    [Alat.t("Dipanggil pulang!"), Alat.t("Jemput beberapa anak dulu, lalu lewat gerbang sekaligus, supaya tidak bolak-balik.")],
  cara: [
    Alat.t("Jemput teman-temanmu dan bawa mereka lewat di bawah gerbang sebelum dipanggil pulang."),
    Alat.t("Sentuh atau geser ke tempat yang dituju, dan naganya lari ke sana. Di papan tombol, pakai panah."),
    Alat.t("Makin banyak yang lewat sekaligus, makin besar poinnya. Tapi jangan sampai menabrak buntutmu sendiri."),
  ],
  teach: [
    [Alat.t("Sentuh lapangan. Naganya lari ke sana.|Atau tekan panah."), (g, e) => e.some(x => x.type === 'arah')],
    [Alat.t("Jemput dua teman yang melambai. Mereka ikut di belakangmu."), g => g.naga.length > 1 || g.hits > 0],
    [Alat.t("Sekarang lewat di antara dua penjaga gerbang, dari atas atau bawah."), g => g.hits > 0],
    [Alat.t("Makin panjang barisannya, makin besar poinnya. Hindari buntutmu sendiri dan penjaga gerbangnya."), null],
  ],
  sfx(e, s, g, { buzz }) {
    if (e.type === 'ikut') s.hit('ambil');
    if (e.type === 'lulus') { s.hit('langkah', Math.min(7, e.n - 1)); buzz(12); }
    if (e.type === 'rombongan' && e.n >= 3) s.hit('untung', Math.floor(e.n / 3));
    if (e.type === 'pindah') s.hit('arrive');
    if (e.type === 'kambing') s.hit('angry');
    if (e.type === 'putus') { s.hit('salah'); buzz(30); }
    if (e.type === 'bangun') s.hit('flip');
    if (e.type === 'tabrak') { s.hit('tabrak'); buzz(50); }
  },
});
