// Ronda Malam: teks, latihan, dan suara. Iringannya mengikuti ketukan dari sim.js, jadi musik dan lampion selalu sejalan.
Main({
  name: 'Ronda Malam', levels: Sim.LEVELS, make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt), multi: true, song: { diam: true }, barName: ['Semangat ronda', 'Semangat'],
  hud: g => ({ bar: { value: g.power, cls: g.power < 0.3 ? 'tipis' : g.power > 0.85 ? 'tajam' : '' }, goal: g.state === 'play' ? '' : `${Math.floor(g.tepat * 100 + 1e-9)}% kena`, sun: g.daily ? 1 - g.time / g.level.time : g.t / g.total }),
  facts: g => `${Math.floor(g.tepat * 100 + 1e-9)}% ketukan kena`, bintang: () => ['82% ketukan kena', '95% ketukan kena'], dailyText: 'Dua menit, makin lama makin cepat. Iramanya sama untuk semua orang.',
  words: (g, day) => g.state === 'win' ? [g.daily ? 'Sudah subuh!' : day === 6 ? 'Sekampung aman' : 'Malingnya kabur'] : ['Ketiduran di pos', 'Malingnya sudah lewat. Pukul saat lampion tepat di lingkaran, dengarkan ketukannya.'],
  cara: ['Pukul kentongan tepat saat lampion sampai di lingkaran.', 'Lampion merah: ketuk sisi kiri. Lampion kuning: ketuk sisi kanan.', 'Kalau banyak yang lewat, semangat habis dan malingnya lolos.'],
  teach: [
    ['Lampion merah di kiri: ketuk sisi kiri saat sampai di lingkaran.|Bisa juga panah kiri atau F.', (g, e, m) => (m.n = (m.n || 0) + e.filter(x => x.type === 'pukul' && x.r && !x.lane).length) >= 2],
    ['Lampion kuning di kanan: ketuk sisi kanan.|Bisa juga panah kanan atau J.', (g, e, m) => (m.n = (m.n || 0) + e.filter(x => x.type === 'pukul' && x.r && x.lane).length) >= 2],
    ['Kalau banyak yang lewat, semangat turun dan maling mendekat.', null],
  ],
  sfx(e, s, g, { buzz }) { if (e.type === 'ketuk') s.iringan(e.n, g.power); if (e.type === 'pukul') { s.kentongan(e.lane, e.r); if (e.r === 'pas') buzz(12); } if (e.type === 'kompak') s.hit('gift'); },
});
