// Petak Umpet: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: 'Petak Umpet', levels: Sim.LEVELS, make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt),
  song: { tempo: 92, shift: -3, swing: 0.2, lead: [0, -1, -1, 2, -1, -1, 1, -1, 0, -1, -1, 3, -1, 2, -1, -1, 4, -1, -1, 3, -1, -1, 2, -1, 1, -1, 0, -1, -1, -1, -1, -1] },
  lifeName: 'kesempatan',
  hud: g => ({ lives: g.lives, max: 3, goal: g.daily ? `${g.hits} tiang` : `${g.hits}/${g.level.goal} tiang`, sun: 1 - g.time / g.level.time, hurry: g.time < 12 && g.state === 'play' }),
  facts: g => `${g.hits} kali menyentuh tiang`, bintang: () => ['paling banyak sekali ketahuan', 'jangan ketahuan sekali pun'], dailyText: 'Dua menit. Halaman dan yang jaga sama untuk semua orang.',
  words: (g, day) => g.state === 'win' ? [g.daily ? 'Dipanggil pulang!' : day === 6 ? 'Raja petak umpet' : 'Hong, aman!'] : g.why === 'magrib' ? ['Sudah gelap, pulang!', `Baru ${g.hits} dari ${g.level.goal}. Pilih jalur lewat belakang benda, tidak perlu memutar jauh.`] : ['Gantian jaga', 'Tiga kali ketahuan. Tunggu sorot matanya lewat, baru keluar.'],
  cara: ['Sentuh tiang tanpa ketahuan yang jaga.', 'Ketuk tempat yang dituju. Di belakang benda, kamu tidak terlihat.', 'Tunggu sorot matanya lewat, baru lari ke tiang.'],
  teach: [
    ['Yang jaga sedang menghitung. Ketuk tempat yang menyala untuk bersembunyi di sana.|Bisa juga dengan panah.', (g, e) => e.some(x => x.type === 'sembunyi')],
    ['Matanya terbuka. Tunggu ia menoleh ke arah lain, lalu lari sentuh tiang.', (g, e) => e.some(x => x.type === 'benteng'), true],
  ],
  sfx(e, s, g, { buzz }) {
    if (e.type === 'hitung') s.hit('tuk', 0); if (e.type === 'buka') s.hit('arrive'); if (e.type === 'curiga') s.hit('angry'); if (e.type === 'sembunyi') s.hit('ambil');
    if (e.type === 'benteng') { s.hit('untung', e.combo); buzz(30); return 0.25; } if (e.type === 'ketahuan') { s.hit('tabrak'); buzz([60, 40, 60]); return 0.3; }
  },
});
