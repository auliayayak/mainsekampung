// Kejar Setoran: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: 'Kejar Setoran', levels: Sim.LEVELS, make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt), multi: true,
  song: { tempo: 124, shift: 0, wave: 'square', swing: 0.06, lead: [4, 4, -1, 3, 4, -1, 5, -1, 4, 3, 2, -1, 0, -1, 2, -1, 4, 4, -1, 5, 6, -1, 5, 4, 3, -1, 2, 1, 0, -1, -1, -1] },
  lifeName: 'ban', lifeIcon: '<circle cx="12" cy="12" r="9" fill="#1b1b2b" stroke="#fff" stroke-width="2.4"/><circle cx="12" cy="12" r="3.4" fill="#fff"/>',
  hud: g => ({ lives: g.lives, max: 3, goal: g.daily ? `${g.hits} penumpang` : `${g.score}/${g.level.goal} setoran`, sun: 1 - g.time / g.level.time, hurry: g.time < 12 && g.state === 'play' }),
  facts: g => `${g.hits} penumpang sampai`, bintang: () => ['paling banyak sekali menabrak', 'jangan menabrak apa pun'], dailyText: 'Dua menit. Rute dan lubangnya sama untuk semua orang.',
  words: (g, day) => g.state === 'win' ? [g.daily ? 'Masuk pangkalan' : day === 6 ? 'Juragan tersenyum' : 'Setoran aman'] : g.why === 'magrib' ? ['Setoran kurang', `Baru ${g.score} dari ${g.level.goal}. Lewati setiap halte, di lajur paling kiri.`] : ['Ban habis', 'Lihat jauh ke depan. Selalu ada satu lajur yang kosong.'],
  tujuanHarian: 'Antar penumpang sebanyak mungkin sebelum waktu habis.',
  cara: ['Antar penumpang sampai setorannya cukup sebelum magrib.', 'Ketuk kiri atau kanan untuk pindah lajur. Halte selalu di lajur paling kiri.', 'Turunkan penumpang di halte yang warnanya sama. Tabrakan merusak ban.'],
  teach: [
    ['Ketuk kiri atau kanan untuk pindah lajur.|Bisa juga panah kiri dan kanan.', (g, e) => e.some(x => x.type === 'belok')],
    ['Lewati kotak kuning di lajur kiri supaya penumpang naik.', (g, e) => e.some(x => x.type === 'naik')],
    ['Warna di bawah adalah tujuan mereka. Lewati halte dengan warna yang sama untuk menurunkan.', (g, e) => e.some(x => x.type === 'turun')],
    ['Mulai sekarang waktunya berjalan, dan tabrakan merusak ban.', null],
  ],
  sfx(e, s, g, { buzz }) { if (e.type === 'belok') s.hit('belok'); if (e.type === 'naik') s.hit('ambil'); if (e.type === 'turun') s.hit('untung', e.combo); if (e.type === 'sesak') s.hit('salah'); if (e.type === 'tabrak') { s.hit('tabrak'); buzz([70, 40, 70]); return 0.2; } },
});
