Main({
  name: Alat.t("Nyala Lampu"), levels: Sim.LEVELS, bintang: Sim.bintang, satuan: "{0} gang",
  dailyText: Alat.t("Nyalakan semua lampu di gang. Kumpulkan poin sebanyak mungkin dalam dua menit."),
  cara: [
    Alat.t("Nyalakan semua lampu di gang."),
    Alat.t("Ketuk lampu untuk membalik nyalanya dan empat tetangga di atas, bawah, kiri, kanan."),
    Alat.t("Pakai panah lalu Spasi untuk memilih."),
  ],
  teach: [
    [Alat.t("Ketuk lampu untuk membalik nyalanya dan empat tetangga di atas, bawah, kiri, kanan."), g => g.hits > 0],
    [Alat.t("Ketuk lampu yang sama dua kali untuk membatalkan perubahan."), null],
  ],
});
