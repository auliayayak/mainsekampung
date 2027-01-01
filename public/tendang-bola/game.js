Main({
  name: Alat.t("Tendang Bola"), levels: Sim.LEVELS, bintang: Sim.bintang, satuan: "{0} gol",
  dailyText: Alat.t("Bidik bintang tanpa kena tangkapan kiper. Kumpulkan poin sebanyak mungkin dalam dua menit."),
  cara: [
    Alat.t("Bidik bintang tanpa kena tangkapan kiper."),
    Alat.t("Ketuk bintang untuk menendang ke sana."),
    Alat.t("Pakai panah lalu Spasi untuk memilih."),
  ],
  teach: [
    [Alat.t("Ketuk bintang untuk menendang ke sana."), g => g.hits > 0],
    [Alat.t("Tendang saat kiper mulai menjauh. Bola perlu waktu untuk sampai."), null],
  ],
});
