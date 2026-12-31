// Kembalian: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: 'Kembalian', levels: Sim.LEVELS, make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt),
  song: { tempo: 110, shift: 2, swing: 0.16, lead: [2, -1, 3, 4, -1, 3, 2, -1, 4, -1, 5, -1, 4, -1, -1, -1, 2, -1, 3, 4, -1, 6, 5, -1, 4, -1, 3, 2, 0, -1, -1, -1] },
  lifeName: 'kesempatan',
  hud: g => ({ lives: g.lives, max: 3, goal: g.daily ? `${g.hits} pembeli` : `${g.hits}/${g.level.goal} pembeli`, sun: 1 - g.time / g.level.time, hurry: g.time < 12 && g.state === 'play' }),
  facts: g => `${g.hits} pembeli dilayani`, bintang: () => ['paling banyak satu pembeli pergi', 'jangan ada pembeli yang pergi'], dailyText: 'Dua menit. Belanjaannya sama untuk semua orang.',
  words: (g, day) => g.state === 'win' ? [g.daily ? 'Warung tutup' : day === 6 ? 'Pantas jadi juragan' : 'Laci tidak nombok'] : g.why === 'magrib' ? ['Ibu sudah pulang', `Baru ${g.hits} dari ${g.level.goal} pembeli. Hitung naik dari harga ke uangnya: 3.500 tambah 1.500 jadi 5.000.`] : ['Pembeli pindah warung', 'Tiga orang pergi. Mulai dari pecahan terbesar yang masih muat.'],
  cara: ['Beri kembalian yang pas sebelum pembeli pergi.', 'Kembalian adalah uangnya dikurangi harga barang. Ketuk uang di laci, lalu Beri kembalian.', 'Salah ambil? Ketuk baki untuk mengembalikannya.'],
  teach: [
    ['Uangnya dikurangi harga barang, itulah kembaliannya. Ketuk uang di laci.|Atau angka 1 sampai 6.', (g, e) => e.some(x => x.type === 'uang')],
    ['Tambah sampai pas, lalu ketuk Beri kembalian. Ketuk baki untuk mengambil lagi.|Tombolnya Enter.', (g, e) => e.some(x => x.type === 'pas')],
    ['Bagus. Mulai sekarang pembeli punya batas sabar.', null],
  ],
  sfx(e, s, g, { buzz }) { if (e.type === 'uang') s.hit(e.n <= 1000 ? 'ting' : 'tetes', e.i); if (e.type === 'ambil') s.hit('belok'); if (e.type === 'penuh') s.hit('belok'); if (e.type === 'pas') { s.hit('untung', e.combo); buzz(20); } if (e.type === 'salah' || e.type === 'pergi') { s.hit('salah'); buzz(40); } },
});
