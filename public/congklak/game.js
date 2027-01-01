// Congklak: teks, latihan, dan suara. Alurnya ada di inti/main.js.
Main({
  name: Alat.t("Congklak"), tegak: false, santai: true, levels: Sim.LEVELS, make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: (g, dt) => Sim.pilot(g, dt), wait: 1.8,
  song: { tempo: 84, shift: -5, swing: 0.16, lead: [4, -1, -1, 3, 2, -1, 0, -1, 1, -1, 2, -1, -1, -1, -1, -1, 5, -1, -1, 4, 3, -1, 2, -1, 1, -1, 0, -1, -1, -1, -1, -1] },
  duo: {
    intro: Alat.t("Bergantian di satu layar. Pilih lubang berlingkar putih."),
    hasil: g => [g.show[7] === 49 ? Alat.t("Seri!") : Alat.t("Pemain {0} menang!", g.show[7] > 49 ? 1 : 2),
      Alat.t("Pemain 1 dapat {0} biji, pemain 2 dapat {1}.", g.show[7], g.show[15])],
  },
  hud: g => g.duo ? { goal: Alat.t("Giliran pemain {0}", g.side + 1), score: g.show[7] + ' – ' + g.show[15] } : ({ goal: g.state !== 'play' ? Alat.t("Kamu {0}, {1} {2}", g.show[7], g.level.foe, g.show[15]) : g.side ? Alat.t("Giliran {0}", g.level.foe) : Alat.t("Giliranmu") }),
  facts: g => Alat.t("{0} biji di lumbung", g.show[7]), bintang: () => [Alat.t("kumpulkan 56 biji"), Alat.t("kumpulkan 65 biji")], dailyText: Alat.t("Lawan Pak RT dengan susunan biji yang sama untuk semua orang."),
  words: (g, day) => g.state === 'win' ? [g.why !== 'menang' ? Alat.t("Permainan selesai") : day === 6 && !g.daily ? Alat.t("Lumbung Mbah kalah!") : Alat.t("Lumbungmu penuh")] : g.why === 'seri' ? [Alat.t("Seri!"), Alat.t("Sama-sama 49 biji. Satu lagi untuk menentukan pemenang.")] : [Alat.t("{0} menang", g.level.foe), Alat.t("{0} lawan {1}. Cari lubang yang biji terakhirnya jatuh di lumbungmu, supaya main lagi.", g.show[15], g.show[7])],
  cara: [Alat.t("Kumpulkan biji di lumbungmu lebih banyak daripada lawan."), Alat.t("Biji ditaruh satu per satu. Berhenti di lubang berisi: ambil semuanya dan jalan terus."), Alat.t("Berhenti di lumbungmu: main lagi. Di lubang kosongmu: tembak biji seberangnya.")],
  teach: [
    [Alat.t("Biji terbanyak di lumbung yang menang. Ketuk salah satu lubangmu, yang lingkarannya putih.|Bisa juga panah dan Spasi."), (g, e) => e.some(x => x.type === 'ambil' && !x.side)],
    [Alat.t("Biji ditaruh satu per satu. Kalau berhenti di lubang berisi, ambil semuanya dan jalan terus."), (g, e) => e.some(x => x.type === 'giliran')],
    [Alat.t("Berhenti di lumbungmu: main lagi. Di lubang kosongmu: tembak biji seberangnya."), null],
  ],
  sfx(e, s, g, { buzz }) { if (e.type === 'taruh') s.hit(e.i === 7 || e.i === 15 ? 'ting' : 'tetes', e.i); if (e.type === 'ambil') s.hit('ambil'); if (e.type === 'tembak') { s.hit('untung', 1); buzz(30); } if (e.type === 'lagi' && (g.duo || !e.side)) s.hit('untung', 3); if (e.type === 'kosong' || e.type === 'bukan') s.hit('salah'); },
});
