// Kejar Setoran: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: Alat.t("Kejar Setoran"), levels: Sim.LEVELS, make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt), multi: true,
  song: { tempo: 124, shift: 0, wave: 'square', swing: 0.06, lead: [4, 4, -1, 3, 4, -1, 5, -1, 4, 3, 2, -1, 0, -1, 2, -1, 4, 4, -1, 5, 6, -1, 5, 4, 3, -1, 2, 1, 0, -1, -1, -1] },
  lifeName: Alat.t("ban"), lifeIcon: '<circle cx="12" cy="12" r="9" fill="#1b1b2b" stroke="#fff" stroke-width="2.4"/><circle cx="12" cy="12" r="3.4" fill="#fff"/>',
  hud: g => ({ lives: g.lives, max: 3, goal: g.daily ? Alat.t("{0} penumpang", g.hits) : Alat.t("{0}/{1} setoran", g.score, g.level.goal), sun: 1 - g.time / g.level.time, hurry: g.time < 12 && g.state === 'play' }),
  facts: g => Alat.t("{0} penumpang sampai", g.hits), bintang: () => [Alat.t("paling banyak sekali menabrak"), Alat.t("jangan menabrak apa pun")], dailyText: Alat.t("Dua menit. Rute dan lubangnya sama untuk semua orang."),
  words: (g, day) => g.state === 'win' ? [g.daily ? Alat.t("Masuk pangkalan") : day === 6 ? Alat.t("Juragan tersenyum") : Alat.t("Setoran aman")] : g.why === 'magrib' ? [Alat.t("Setoran kurang"), Alat.t("Baru {0} dari {1}. Lewati setiap halte, di lajur paling kiri.", g.score, g.level.goal)] : [Alat.t("Ban habis"), Alat.t("Lihat jauh ke depan. Selalu ada satu lajur yang kosong.")],
  tujuanHarian: Alat.t("Antar penumpang sebanyak mungkin sebelum waktu habis."),
  cara: [Alat.t("Antar penumpang sampai setorannya cukup sebelum magrib."), Alat.t("Ketuk kiri atau kanan untuk pindah lajur. Halte selalu di lajur paling kiri."), Alat.t("Turunkan penumpang di halte yang warnanya sama. Tabrakan merusak ban.")],
  teach: [
    [Alat.t("Ketuk kiri atau kanan untuk pindah lajur.|Bisa juga panah kiri dan kanan."), (g, e) => e.some(x => x.type === 'belok')],
    [Alat.t("Lewati kotak kuning di lajur kiri supaya penumpang naik."), (g, e) => e.some(x => x.type === 'naik')],
    [Alat.t("Warna di bawah adalah tujuan mereka. Lewati halte dengan warna yang sama untuk menurunkan."), (g, e) => e.some(x => x.type === 'turun')],
    [Alat.t("Mulai sekarang waktunya berjalan, dan tabrakan merusak ban."), null],
  ],
  sfx(e, s, g, { buzz }) { if (e.type === 'belok') s.hit('belok'); if (e.type === 'naik') s.hit('ambil'); if (e.type === 'turun') s.hit('untung', e.combo); if (e.type === 'sesak') s.hit('salah'); if (e.type === 'tabrak') { s.hit('tabrak'); buzz([70, 40, 70]); return 0.2; } },
});
