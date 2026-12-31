// Kelereng: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: 'Kelereng', santai: true, levels: Sim.LEVELS, make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt),
  song: { tempo: 96, shift: 3, lead: [2, -1, 4, -1, 3, 2, -1, 0, 2, -1, 5, -1, 4, -1, -1, -1, 6, -1, 5, 4, -1, 3, 2, -1, 0, -1, 2, -1, 1, -1, -1, -1] },
  hud: g => ({ goal: g.daily ? `${g.hits} keluar, sisa ${g.shots}` : `${Math.min(g.hits, g.level.goal)}/${g.level.goal} keluar, sisa ${g.shots}` }),
  facts: g => `${g.hits} kelereng keluar`, bintang: () => ['sisakan satu sentilan', 'sisakan dua sentilan'], dailyText: 'Dua belas sentilan. Letak kelerengnya sama untuk semua orang.',
  words: (g, day) => g.state === 'win' ? [g.daily ? 'Kelereng istirahat' : day === 6 ? 'Juara kampung!' : 'Kantongmu penuh'] : ['Sentilan habis', `Baru ${g.hits} dari ${g.level.goal} yang keluar. Bidik yang bergerombol, lalu tarik penuh.`],
  cara: ['Dorong kelereng warna keluar dari lingkaran kapur.', 'Tarik ke belakang seperti ketapel, lalu lepas. Jumlah sentilannya terbatas.', 'Beberapa keluar sekaligus nilainya lebih besar.'],
  teach: [
    ['Tarik ke belakang seperti ketapel, lalu lepas.|Atau panah kiri dan kanan, lalu tahan Spasi.', (g, e) => e.some(x => x.type === 'sentil')],
    ['Dorong kelereng warna sampai keluar dari lingkaran kapur.', (g, e) => e.some(x => x.type === 'keluar')],
    ['Dua sekaligus nilainya lebih besar. Mulai sekarang sentilannya dihitung.', null],
  ],
  sfx(e, s, g, { buzz }) {
    if (e.type === 'tuk' || e.type === 'batu') s.hit('tuk', Math.min(2, e.v / 500)); if (e.type === 'pagar') s.hit('tuk', 0); if (e.type === 'sentil') s.hit('ambil');
    if (e.type === 'keluar') { s.hit('untung', e.combo); buzz(20); if (e.combo === 3) return 0.35; }
  },
});
