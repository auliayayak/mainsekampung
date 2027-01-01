// Panjat Pinang: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: 'Panjat Pinang', levels: Sim.LEVELS, make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt), multi: true, barName: ['Tegaknya susunan', 'Tegak'], wait: 1.6,
  song: { tempo: 126, shift: 0, swing: 0.04, lead: [0, 0, 2, -1, 4, 4, 2, -1, 5, -1, 4, 2, 4, -1, -1, -1, 0, 0, 2, -1, 4, 4, 5, -1, 6, -1, 5, 4, 2, -1, 0, -1] },
  lifeName: 'kesempatan',
  hud: g => { const f = 1 - Math.abs(g.lean); return { lives: g.lives, max: 3, bar: { value: f, cls: f < 0.35 ? 'tipis' : '' }, goal: g.daily ? `${g.n} orang` : `${g.n}/${g.level.goal} orang`, sun: g.level.time ? 1 - g.time / g.level.time : null, hurry: g.level.time && g.time < 12 && g.state === 'play' }; },
  facts: g => `${g.hits} warga tersusun`, bintang: () => ['paling banyak sekali jatuh', 'jangan ada yang jatuh'], dailyText: 'Dua menit, tiga kesempatan. Susun setinggi mungkin.',
  words: (g, day) => g.state === 'win' ? [g.daily ? 'Lomba ditutup' : day === 6 ? 'Sepedanya dapat!' : 'Hadiahnya turun'] : g.why === 'roboh' ? ['Roboh bareng-bareng', 'Kalau susunan condong ke kanan, jatuhkan orang berikutnya sedikit ke kiri.'] : ['Mandi lumpur', 'Tiga orang meleset. Lepaskan sedikit sebelum tepat di atas, karena jatuhnya butuh waktu.'],
  tujuanHarian: 'Tumpuk warga di pundak temannya tanpa menjatuhkan mereka.',
  cara: ['Susun warga sampai ke hadiah di puncak.', 'Ketuk untuk melepas warga yang berayun, tepat di atas susunan.', 'Kalau susunan condong, jatuhkan orang berikutnya sedikit ke sisi sebaliknya.'],
  teach: [
    ['Ketuk layar untuk melepas warga yang berayun, tepat di atas susunan.|Bisa juga Spasi.', (g, e) => e.some(x => x.type === 'naik')],
    ['Makin tengah makin tegak. Susun dua orang lagi.', (g, e, m) => (m.n = (m.n || 0) + e.filter(x => x.type === 'naik').length) >= 2],
    ['Garis Tegak di atas menunjukkan kuatnya susunan. Kalau habis, roboh.', null],
  ],
  sfx(e, s, g, { buzz }) { if (e.type === 'lepas') s.hit('belok'); if (e.type === 'naik') { s.hit(e.pas ? 'untung' : 'langkah', e.pas ? e.combo : g.n); buzz(e.pas ? 25 : 10); } if (e.type === 'hadiah') s.hit('gift'); if (e.type === 'luput') { s.hit('stuck'); buzz(50); } if (e.type === 'roboh') { s.hit('tabrak'); buzz([80, 40, 80]); return 0.3; } },
});
