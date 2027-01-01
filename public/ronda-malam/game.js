// Ronda Malam: teks, latihan, dan suara. Iringannya mengikuti ketukan dari sim.js, jadi musik dan lampion selalu sejalan.
Main({
  name: Alat.t("Ronda Malam"), levels: Sim.LEVELS, make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt), multi: true, song: { diam: true }, barName: [Alat.t("Semangat ronda"), Alat.t("Semangat")],
  hud: g => ({ bar: { value: g.power, cls: g.power < 0.3 ? 'tipis' : g.power > 0.85 ? 'tajam' : '' }, goal: g.state === 'play' ? '' : Alat.t("{0}% kena", Math.floor(g.tepat * 100 + 1e-9)), sun: g.daily ? 1 - g.time / g.level.time : g.t / g.total }),
  facts: g => Alat.t("{0}% ketukan kena", Math.floor(g.tepat * 100 + 1e-9)), bintang: () => ['82% ketukan kena', '95% ketukan kena'], dailyText: Alat.t("Dua menit, makin lama makin cepat. Iramanya sama untuk semua orang."),
  words: (g, day) => g.state === 'win' ? [g.daily ? Alat.t("Sudah subuh!") : day === 6 ? Alat.t("Sekampung aman") : Alat.t("Malingnya kabur")] : [Alat.t("Ketiduran di pos"), Alat.t("Malingnya sudah lewat. Pukul saat lampion tepat di lingkaran, dengarkan ketukannya.")],
  cara: [Alat.t("Pukul kentongan tepat saat lampion sampai di lingkaran."), Alat.t("Lampion merah: ketuk sisi kiri. Lampion kuning: ketuk sisi kanan."), Alat.t("Kalau banyak yang lewat, semangat habis dan malingnya lolos.")],
  teach: [
    [Alat.t("Lampion merah di kiri: ketuk sisi kiri saat sampai di lingkaran.|Bisa juga panah kiri atau F."), (g, e, m) => (m.n = (m.n || 0) + e.filter(x => x.type === 'pukul' && x.r && !x.lane).length) >= 2],
    [Alat.t("Lampion kuning di kanan: ketuk sisi kanan.|Bisa juga panah kanan atau J."), (g, e, m) => (m.n = (m.n || 0) + e.filter(x => x.type === 'pukul' && x.r && x.lane).length) >= 2],
    [Alat.t("Kalau banyak yang lewat, semangat turun dan maling mendekat."), null],
  ],
  sfx(e, s, g, { buzz }) { if (e.type === 'ketuk') s.iringan(e.n, g.power); if (e.type === 'pukul') { s.kentongan(e.lane, e.r); if (e.r === 'pas') buzz(12); } if (e.type === 'kompak') s.hit('gift'); },
});
