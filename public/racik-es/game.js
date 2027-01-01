Main({
  name: Alat.t("Racik Es"), levels: Sim.LEVELS, bintang: Sim.bintang, satuan: "{0} gelas",
  dailyText: Alat.t("Hafalkan pesanan es dari kiri ke kanan. Kumpulkan poin sebanyak mungkin dalam dua menit."),
  cara: [
    Alat.t("Hafalkan pesanan es dari kiri ke kanan."),
    Alat.t("Setelah gambar tertutup, ketuk bahan sesuai urutan."),
    Alat.t("Pakai panah lalu Spasi untuk memilih."),
  ],
  teach: [
    [Alat.t("Setelah gambar tertutup, ketuk bahan sesuai urutan."), g => g.hits > 0],
    [Alat.t("Sebut nama bahan pelan-pelan sebelum mulai meracik."), null],
  ],
});
