Main({
  name: Alat.t("Kartu Jajan"), levels: Sim.LEVELS, bintang: Sim.bintang, satuan: "{0} pasang",
  dailyText: Alat.t("Buka dua kartu dengan jajanan yang sama. Kumpulkan poin sebanyak mungkin dalam dua menit."),
  cara: [
    Alat.t("Buka dua kartu dengan jajanan yang sama."),
    Alat.t("Ketuk dua kartu. Kalau cocok, keduanya terangkat."),
    Alat.t("Pakai panah lalu Spasi untuk memilih."),
  ],
  teach: [
    [Alat.t("Ketuk dua kartu. Kalau cocok, keduanya terangkat."), g => g.hits > 0],
    [Alat.t("Buka kartu baru dari satu sudut agar letaknya mudah diingat."), null],
  ],
});
