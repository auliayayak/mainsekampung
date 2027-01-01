Main({
  name: Alat.t("Panen Mangga"), levels: Sim.LEVELS, bintang: Sim.bintang, satuan: "{0} mangga",
  dailyText: Alat.t("Tampung mangga, hindari durian! Kumpulkan poin sebanyak mungkin dalam dua menit."),
  cara: [
    Alat.t("Tampung mangga, hindari durian!"),
    Alat.t("Ketuk jalur di bawah mangga atau pakai panah kiri dan kanan."),
    Alat.t("Pindah begitu buah melewati bibir keranjang."),
  ],
  teach: [
    [Alat.t("Ketuk jalur di bawah mangga atau pakai panah kiri dan kanan."), g => g.hits > 0],
    [Alat.t("Pindah begitu buah melewati bibir keranjang."), null],
  ],
});
