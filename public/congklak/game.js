// Congklak: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: 'Congklak', tegak: false, santai: true, levels: Sim.LEVELS, make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt), wait: 1.8,
  song: { tempo: 84, shift: -5, swing: 0.16, lead: [4, -1, -1, 3, 2, -1, 0, -1, 1, -1, 2, -1, -1, -1, -1, -1, 5, -1, -1, 4, 3, -1, 2, -1, 1, -1, 0, -1, -1, -1, -1, -1] },
  hud: g => ({ goal: g.state !== 'play' ? `Kamu ${g.show[7]}, ${g.level.foe} ${g.show[15]}` : g.side ? `Giliran ${g.level.foe}` : 'Giliranmu' }),
  facts: g => `${g.show[7]} biji di lumbung`, bintang: () => ['kumpulkan 56 biji', 'kumpulkan 65 biji'], dailyText: 'Lawan Pak RT dengan susunan biji yang sama untuk semua orang.',
  words: (g, day) => g.state === 'win' ? [g.why !== 'menang' ? 'Permainan selesai' : day === 6 && !g.daily ? 'Lumbung Mbah kalah!' : 'Lumbungmu penuh'] : g.why === 'seri' ? ['Seri!', 'Sama-sama 49 biji. Satu lagi untuk menentukan pemenang.'] : [`${g.level.foe} menang`, `${g.show[15]} lawan ${g.show[7]}. Cari lubang yang biji terakhirnya jatuh di lumbungmu, supaya main lagi.`],
  cara: ['Kumpulkan biji di lumbungmu lebih banyak daripada lawan.', 'Biji ditaruh satu per satu. Berhenti di lubang berisi: ambil semuanya dan jalan terus.', 'Berhenti di lumbungmu: main lagi. Di lubang kosongmu: tembak biji seberangnya.'],
  teach: [
    ['Biji terbanyak di lumbung yang menang. Ketuk salah satu lubangmu, yang lingkarannya putih.|Bisa juga panah dan Spasi.', (g, e) => e.some(x => x.type === 'ambil' && !x.side)],
    ['Biji ditaruh satu per satu. Kalau berhenti di lubang berisi, ambil semuanya dan jalan terus.', (g, e) => e.some(x => x.type === 'giliran')],
    ['Berhenti di lumbungmu: main lagi. Di lubang kosongmu: tembak biji seberangnya.', null],
  ],
  sfx(e, s, g, { buzz }) { if (e.type === 'taruh') s.hit(e.i === 7 || e.i === 15 ? 'ting' : 'tetes', e.i); if (e.type === 'ambil') s.hit('ambil'); if (e.type === 'tembak') { s.hit('untung', 1); buzz(30); } if (e.type === 'lagi' && !e.side) s.hit('untung', 3); if (e.type === 'kosong' || e.type === 'bukan') s.hit('salah'); },
});
