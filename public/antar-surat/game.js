Main({
  name: Alat.t("Antar Surat"), levels: Sim.LEVELS, bintang: Sim.bintang, satuan: "{0} surat",
  dailyText: Alat.t("Antar surat ke rumah bertanda amplop. Kumpulkan poin sebanyak mungkin dalam dua menit."),
  cara: [
    Alat.t("Antar surat ke rumah bertanda amplop."),
    Alat.t("Ketuk petak sebelah atau pakai panah untuk melangkah."),
    Alat.t("Cari jalan memutar kalau pohon menutup gang."),
  ],
  teach: [
    [Alat.t("Ketuk petak sebelah atau pakai panah untuk melangkah."), g => g.hits > 0],
    [Alat.t("Cari jalan memutar kalau pohon menutup gang."), null],
  ],
});
