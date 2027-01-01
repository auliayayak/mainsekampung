// Giring Bebek: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: Alat.t("Giring Bebek"), levels: Sim.LEVELS,
  make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt),
  song: { tempo: 108, shift: -2, wave: 'triangle', swing: 0.26, lead: [0,-1,2,-1,4,-1,2,0,-1,1,-1,3,-1,-1,1,-1,2,-1,4,-1,5,4,-1,2,3,-1,1,-1,0,-1,-1,-1] },
  hud: g => ({
    lives: g.lives, max: 3, sun: 1 - g.time / g.level.time, hurry: g.time < 10,
    goal: Alat.t("{0} bebek", g.daily ? g.hits : g.hits + '/' + g.target),
  }),
  facts: g => Alat.t("{0} bebek pulang", g.hits),
  bintang: () => [Alat.t("sisakan dua nyawa"), Alat.t("jaga padi dan semua bebek sampai selesai")],
  dailyText: Alat.t("Giring bebek sebanyak mungkin dalam dua menit. Makin rapat masuknya, makin besar poinnya."),
  words: g => g.state === 'win' ? [g.daily ? Alat.t("Sudah magrib!") : Alat.t("Semua sudah pulang!")] :
    g.why === 'padi' ? [Alat.t("Padi tetangga habis!"), Alat.t("Kalau tanda seru muncul di atas padi, giring bebeknya keluar sebelum lingkarannya penuh.")] :
    g.why === 'sepeda' ? [Alat.t("Keserempet sepeda!"), Alat.t("Tunggu di bawah jalan saat ada tanda seru. Seberangkan bebek setelah sepedanya lewat.")] :
    g.why === 'biawak' ? [Alat.t("Diganggu biawak!"), Alat.t("Begitu biawak muncul, tinggalkan kawanan sebentar dan datangi. Ia kabur kalau kamu dekat.")] :
    [Alat.t("Keburu magrib!"), Alat.t("Jangan kejar satu per satu. Kumpulkan dulu sampai rapat, lalu dorong dari belakang.")],
  cara: [
    Alat.t("Giring semua bebek masuk kandang sebelum magrib."),
    Alat.t("Geser jarimu ke belakang bebek. Mereka lari menjauh darimu, jadi berdirilah di sisi yang berlawanan dengan pintu. Di papan tombol, pakai panah."),
    Alat.t("Jangan biarkan bebek menghabiskan padi tetangga, tertabrak sepeda, atau digigit biawak. Masing-masing mengurangi satu nyawa."),
  ],
  teach: [
    [Alat.t("Geser jarimu ke lingkaran merah muda, di belakang bebek. Mereka lari menjauh darimu.|Atau pakai panah."), (g, e) => e.some(x => x.type === 'masuk')],
    [Alat.t("Giring sisanya ke pintu. Kalau terpencar, kumpulkan dulu."), (g, e) => e.some(x => x.type === 'lengkap')],
    [Alat.t("Bebek yang ditinggal suka mampir ke padi. Giring keluar sebelum tanda serunya penuh."), null],
  ],
  sfx(e, s, g, { buzz }) {
    if (e.type === 'masuk') { s.hit('tetes', e.combo * 2); buzz(10); }
    if (e.type === 'lengkap') { s.hit('untung', Math.min(6, g.bonus)); buzz(30); }
    if (e.type === 'kaget') s.hit('kwek', e.x / 1000);
    if (e.type === 'datang') s.hit('kwek', 0.4);
    if (e.type === 'cebur') s.hit('cemplung');
    if (e.type === 'ngemil') s.hit('belok');
    if (e.type === 'usir') s.hit('gift');
    if (e.type === 'biawak') s.hit('angry');
    if (e.type === 'sepeda') s.hit('ting');
    if (e.type === 'terbang') { s.hit('tabrak'); buzz(50); }
    if (e.type === 'padi') { s.hit('salah'); buzz(50); }
  },
});
