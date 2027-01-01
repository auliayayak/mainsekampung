Main({
  name: Alat.t("Sate Bakar"), levels: Sim.LEVELS, bintang: Sim.bintang, satuan: "{0} tusuk",
  dailyText: Alat.t("Matangkan kedua sisi sate sebelum gosong. Kumpulkan poin sebanyak mungkin dalam dua menit."),
  cara: [
    Alat.t("Matangkan kedua sisi sate sebelum gosong."),
    Alat.t("Ketuk saat penanda masuk hijau. Sekali untuk membalik, sekali lagi untuk mengangkat."),
    Alat.t("Pakai panah lalu Spasi untuk memilih."),
  ],
  teach: [
    [Alat.t("Ketuk saat penanda masuk hijau. Sekali untuk membalik, sekali lagi untuk mengangkat."), g => g.sate.some(s => s.balik)],
    [Alat.t("Tunggu tanda centang di tusuk yang tadi kamu balik. Ketuk lagi untuk mengangkatnya."), g => g.hits > 0],
    [Alat.t("Dahulukan penanda yang paling kanan di tiap garis."), null],
  ],
});
