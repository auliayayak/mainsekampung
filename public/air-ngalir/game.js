// Air Ngalir: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: Alat.t("Air Ngalir"), levels: Sim.LEVELS, make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt, { gap: 0.8, err: 0.05 }), multi: true, wait: 1.6,
  song: { tempo: 88, shift: 7, swing: 0.1, wave: 'sine', lead: [4, -1, 2, -1, 5, -1, 2, -1, 4, -1, 2, -1, 3, -1, -1, -1, 4, -1, 2, -1, 6, -1, 5, -1, 4, -1, 1, -1, 2, -1, -1, -1] },
  hud: g => ({ goal: Alat.t("Papan {0}, {1}/{2} rumah", g.daily ? g.solved + 1 : Math.min(g.solved + 1, g.level.boards.length) + '/' + g.level.boards.length, g.lit, g.houses), sun: 1 - g.time / g.level.time, hurry: g.time < 15 && g.state === 'play' }),
  facts: g => Alat.t("{0} rumah kebagian air", g.hits), bintang: g => [12, 35].map(n => Alat.t("selesai saat sisa waktu masih {0}% (tadi {1}%)", n, Math.floor(g.time / g.level.time * 100))), dailyText: Alat.t("Dua menit. Papannya sama untuk semua orang, makin lama makin besar."),
  words: (g, day) => g.state === 'win' ? [g.daily ? Alat.t("Keburu azan") : day === 6 ? Alat.t("Sekampung segar") : Alat.t("Air ngalir lagi")] : [Alat.t("Belum sempat mandi"), Alat.t("{0} dari {1} rumah sudah tersambung. Mulai dari pojok: pipa siku di sana cuma punya satu arah.", g.lit, g.houses)],
  tujuanHarian: Alat.t("Alirkan air dari toren oranye ke semua rumah untuk membuka papan berikutnya."),
  cara: [Alat.t("Alirkan air dari toren oranye ke semua rumah. Tiap hari ada dua papan."), Alat.t("Ketuk pipa untuk memutarnya. Pipa yang biru sudah ada airnya."), Alat.t("Mulai dari pojok: pilihannya paling sedikit.")],
  teach: [
    [Alat.t("Ketuk pipa untuk memutarnya.|Bisa juga panah, lalu Spasi."), (g, e) => e.some(x => x.type === 'putar')],
    [Alat.t("Sambungkan dari toren oranye. Pipa yang biru sudah ada airnya."), (g, e) => e.some(x => x.type === 'rumah' || x.type === 'ngalir')],
    [Alat.t("Satu rumah dapat air. Sambungkan semuanya sebelum magrib. Tiap hari ada dua papan."), null],
  ],
  sfx(e, s, g, { buzz }) { if (e.type === 'putar') s.hit('belok'); if (e.type === 'karat') s.hit('salah'); if (e.type === 'rumah') s.hit('cemplung'); if (e.type === 'ngalir') { s.hit('untung', 2); buzz(40); } },
});
