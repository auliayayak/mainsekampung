// Air Ngalir: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: 'Air Ngalir', levels: Sim.LEVELS, make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt, { gap: 0.8, err: 0.05 }), multi: true, wait: 1.6,
  song: { tempo: 88, shift: 7, swing: 0.1, wave: 'sine', lead: [4, -1, 2, -1, 5, -1, 2, -1, 4, -1, 2, -1, 3, -1, -1, -1, 4, -1, 2, -1, 6, -1, 5, -1, 4, -1, 1, -1, 2, -1, -1, -1] },
  hud: g => ({ goal: `Papan ${g.daily ? g.solved + 1 : Math.min(g.solved + 1, g.level.boards.length) + '/' + g.level.boards.length}, ${g.lit}/${g.houses} rumah`, sun: 1 - g.time / g.level.time, hurry: g.time < 15 && g.state === 'play' }),
  facts: g => `${g.hits} rumah kebagian air`, bintang: g => [12, 35].map(n => `selesai saat sisa waktu masih ${n}% (tadi ${Math.floor(g.time / g.level.time * 100)}%)`), dailyText: 'Dua menit. Papannya sama untuk semua orang, makin lama makin besar.',
  words: (g, day) => g.state === 'win' ? [g.daily ? 'Keburu azan' : day === 6 ? 'Sekampung segar' : 'Air ngalir lagi'] : ['Belum sempat mandi', `${g.lit} dari ${g.houses} rumah sudah tersambung. Mulai dari pojok: pipa siku di sana cuma punya satu arah.`],
  tujuanHarian: 'Alirkan air dari toren oranye ke semua rumah untuk membuka papan berikutnya.',
  cara: ['Alirkan air dari toren oranye ke semua rumah. Tiap hari ada dua papan.', 'Ketuk pipa untuk memutarnya. Pipa yang biru sudah ada airnya.', 'Mulai dari pojok: pilihannya paling sedikit.'],
  teach: [
    ['Ketuk pipa untuk memutarnya.|Bisa juga panah, lalu Spasi.', (g, e) => e.some(x => x.type === 'putar')],
    ['Sambungkan dari toren oranye. Pipa yang biru sudah ada airnya.', (g, e) => e.some(x => x.type === 'rumah' || x.type === 'ngalir')],
    ['Satu rumah dapat air. Sambungkan semuanya sebelum magrib. Tiap hari ada dua papan.', null],
  ],
  sfx(e, s, g, { buzz }) { if (e.type === 'putar') s.hit('belok'); if (e.type === 'karat') s.hit('salah'); if (e.type === 'rumah') s.hit('cemplung'); if (e.type === 'ngalir') { s.hit('untung', 2); buzz(40); } },
});
