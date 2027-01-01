Main({
  name: Alat.t("Balap Karung"), levels: Sim.LEVELS, bintang: Sim.bintang, satuan: "{0} lompatan",
  dailyText: Alat.t("Ikuti panah pertama untuk melompat sampai finis. Kumpulkan poin sebanyak mungkin dalam dua menit."),
  cara: [
    Alat.t("Ikuti panah pertama untuk melompat sampai finis."),
    Alat.t("Ketuk sisi kiri atau kanan, atau tekan panah yang sama."),
    Alat.t("Lirik panah berikutnya. Kadang arahnya sama dua kali."),
  ],
  teach: [
    [Alat.t("Ketuk sisi kiri atau kanan, atau tekan panah yang sama."), g => g.hits > 0],
    [Alat.t("Lirik panah berikutnya. Kadang arahnya sama dua kali."), null],
  ],
});
