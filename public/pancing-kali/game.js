Main({
  name: Alat.t("Pancing Kali"), levels: Sim.LEVELS, bintang: Sim.bintang, satuan: "{0} ikan",
  dailyText: Alat.t("Tarik kail saat ikan masuk di antara dua pelampung. Kumpulkan poin sebanyak mungkin dalam dua menit."),
  cara: [
    Alat.t("Tarik kail saat ikan masuk di antara dua pelampung."),
    Alat.t("Ketuk layar atau tekan Spasi untuk menarik kail."),
    Alat.t("Tunggu kepala ikan lewat dulu supaya badannya tepat di bawah kail."),
  ],
  teach: [
    [Alat.t("Ketuk layar atau tekan Spasi untuk menarik kail."), g => g.hits > 0],
    [Alat.t("Tunggu kepala ikan lewat dulu supaya badannya tepat di bawah kail."), null],
  ],
});
