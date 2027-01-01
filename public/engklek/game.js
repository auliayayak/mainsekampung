// Engklek: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: Alat.t("Engklek"), levels: Sim.LEVELS, make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt), multi: true, barName: [Alat.t("Jarak dari hujan"), Alat.t("Jarak hujan")],
  song: { tempo: 132, shift: 5, lead: [0, 2, 4, -1, 4, 2, 4, -1, 5, 4, 2, -1, 0, -1, 2, -1, 0, 2, 4, -1, 5, 6, 5, -1, 4, 2, 1, -1, 0, -1, -1, -1] },
  hud(g) { const gap = (g.n - g.rain) / Sim.LEAD; return { goal: g.daily ? Alat.t("{0} kotak", g.n) : Alat.t("{0}/{1} kotak", g.n, g.level.rows), bar: { value: gap, cls: gap < 0.35 ? 'tipis' : '' }, sun: g.level.time ? 1 - g.time / g.level.time : null, hurry: g.level.time && g.time < 12 && g.state === 'play' }; },
  facts: g => Alat.t("{0} kotak dilompati", g.n), bintang: () => [Alat.t("paling banyak tiga kali salah injak"), Alat.t("jangan salah injak sekali pun")], dailyText: Alat.t("Lompat sejauh mungkin dalam dua menit. Hujannya makin cepat."),
  words: (g, day) => g.state === 'win' ? [g.daily ? Alat.t("Halaman habis!") : day === 6 ? Alat.t("Puncak gunung!") : Alat.t("Sampai gunung")] : [Alat.t("Basah kuyup"), Alat.t("Hujan menyusul di kotak {0}. Salah injak membuatmu berhenti sebentar, jadi lihat dua kotak ke depan.", g.n)],
  cara: [Alat.t("Lompat di kotak kapur sebelum hujan menyusul."), Alat.t("Ketuk sisi kiri, tengah, atau kanan sesuai letak kotak berikutnya."), Alat.t("Salah injak membuatmu berhenti sebentar, jadi lihat dua kotak ke depan.")],
  teach: [
    [Alat.t("Ketuk sisi kiri, tengah, atau kanan untuk melompat ke kotak berikutnya.|Bisa juga panah kiri, atas, dan kanan."), g => g.n >= 3],
    [Alat.t("Bagus. Terus lompat sampai kotak ke-8."), g => g.n >= 8],
    [Alat.t("Mulai sekarang hujan mengejar dari bawah. Jangan sampai tersusul!"), null],
  ],
  sfx(e, s, g, { buzz }) { if (e.type === 'lompat') s.hit('langkah', g.streak); if (e.type === 'koin') s.hit('ting'); if (e.type === 'lancar') s.hit('untung', 2); if (e.type === 'jatuh') { s.hit('salah'); buzz(40); } },
});
