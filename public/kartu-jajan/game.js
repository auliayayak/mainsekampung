// Sel HTML mengikuti kanvas. Hanya kartu yang terbuka menyebutkan nama jajanan.
function aksesKartu(cv, view, live, bunyi) {
  const { t } = Alat;
  const nama = ['Mangga', 'Semangka', 'Klepon', 'Es stik', 'Kue lapis', 'Donat', 'Ketupat', 'Roti', 'Es krim', 'Panekuk'].map(n => t(n));
  const el = document.createElement('div'), grid = document.createElement('div'), kabar = document.createElement('span');
  el.hidden = true; el.className = 'akses-kartu';
  grid.setAttribute('role', 'grid'); grid.setAttribute('aria-label', t('Kartu Jajan'));
  kabar.setAttribute('role', 'status'); kabar.setAttribute('aria-atomic', 'true');
  el.append(grid, kabar); cv.after(el);
  let g, kartu, buka, ukuran, kursor;
  const tombol = [];
  function fokus() {
    if (live() && !g.diam) tombol[g.cursor]?.focus({ preventScroll: true });
  }
  function mulai(sim) {
    g = sim;
    kartu = ukuran = kursor = null;
    tombol.length = 0; grid.replaceChildren(); kabar.textContent = '';
    el.hidden = false;
    for (let r = 0; r < g.rows; r++) {
      const baris = document.createElement('div');
      baris.setAttribute('role', 'row'); grid.append(baris);
      for (let j = 0; j < g.cols; j++) {
        const i = tombol.length, sel = document.createElement('div'), b = document.createElement('button');
        sel.setAttribute('role', 'gridcell'); b.type = 'button';
        b.onfocus = () => { g.cursor = i; g.keyboard = true; };
        b.onclick = () => { if (live()) { bunyi(); g.pilih(i); majukan(); } };
        tombol.push(b); sel.append(b); baris.append(sel);
      }
    }
    majukan(); fokus();
  }
  function majukan() {
    if (ukuran !== view.ukuran) {
      ukuran = view.ukuran;
      const [x, y] = g.pusat(0), s = g.size * view.k;
      grid.style.left = view.ox + x * view.k - s / 2 + 'px';
      grid.style.top = view.oy + y * view.k - s / 2 + 'px';
      grid.style.setProperty('--sisi', s + 'px');
    }
    if (kursor !== g.cursor) {
      kursor = g.cursor;
      tombol.forEach((b, i) => b.tabIndex = i === kursor ? 0 : -1);
    }
    if (kartu === g.cards && buka === g.open.length) return;
    const baru = kartu && kartu !== g.cards;
    kartu = g.cards; buka = g.open.length;
    tombol.forEach((b, i) => {
      const cocok = kartu[i] < 0, terbuka = g.open.includes(i);
      const isi = cocok ? t('Sudah cocok') : terbuka ? nama[kartu[i]] : t('Tertutup');
      b.setAttribute('aria-label', t('Baris {0}, kolom {1}. {2}', Math.floor(i / g.cols) + 1, i % g.cols + 1, isi));
      b.setAttribute('aria-disabled', String(cocok || terbuka));
    });
    if (buka) {
      const isi = nama[kartu[g.open[buka - 1]]];
      kabar.textContent = buka === 1 ? isi : t(g.match ? '{0}. Cocok!' : '{0}. Belum cocok.', isi);
    } else kabar.textContent = baru ? t('Susunan kartu baru.') : '';
  }
  return { el, mulai, fokus, majukan };
}

Main({
  akses: aksesKartu,
  petunjuk: (sentuh, langkah) => !sentuh && langkah === 0 ? Alat.t("Pilih dengan panah. Tekan Spasi untuk membuka kartu.") : null,
  bantuan: (sentuh, cara) => [cara[0], cara[sentuh ? 1 : 2]],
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
