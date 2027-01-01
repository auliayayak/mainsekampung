Main({
  name: Alat.t("Usir Hama"), levels: Sim.LEVELS, bintang: Sim.bintang, satuan: "{0} ulat",
  dailyText: Alat.t("Usir ulat sebelum daun habis dimakan. Kumpulkan poin sebanyak mungkin dalam dua menit."),
  cara: [
    Alat.t("Usir ulat sebelum daun habis dimakan."),
    Alat.t("Ketuk ulat hijau. Biarkan kupu-kupu terbang."),
    Alat.t("Pakai panah lalu Spasi untuk memilih."),
  ],
  teach: [
    [Alat.t("Ketuk ulat hijau. Biarkan kupu-kupu terbang."), g => g.hits > 0],
    [Alat.t("Lihat seluruh kebun dari tengah. Ulat selalu pindah tempat."), null],
  ],
});
