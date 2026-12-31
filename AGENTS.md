# Main Sekampung

Baca `README.md` untuk susunan proyek dan cara uji.

- Semua kode, gambar, suara, dan teks di sini orisinal. Jangan menyalin dari proyek game lain yang tidak berlisensi.
- Game ada di `public/`: JavaScript biasa tanpa langkah build, jadi edit langsung. Halaman dan API ada di `src/` (Astro). Jangan mengirim framework JavaScript ke browser.
- Hanya kode di `src/server/` dan `src/pages/api/` yang boleh memakai Firebase. Kuncinya tidak boleh sampai ke browser atau ikut commit.
- Yang dipakai lebih dari satu game ada di `public/inti/`. Aturan di `sim.js` tidak boleh menyentuh layar, supaya bisa diuji di Node.
- Mengubah poin atau lawan di `sim.js`: samakan `limits` di `src/games.js`, lalu jalankan `npm test` dan `npm run balance`.
- Teks untuk pemain berbahasa Indonesia sehari-hari. Aturan warna, huruf, dan nada ada di bagian Merek di `README.md`.
