# Main Sekampung

Portal game browser berbahasa Indonesia, dengan sebelas game bertema kampung:

| Game | Kunci | Jenis |
|---|---|---|
| Ulur Tarik | `ulur-tarik` | adu layangan |
| Bakso Malam | `bakso-malam` | masak cepat |
| Petak Umpet | `petak-umpet` | mengendap |
| Kelereng | `kelereng` | bidik dan sentil |
| Ronda Malam | `ronda-malam` | game irama |
| Panjat Pinang | `panjat-pinang` | susun ke atas |
| Kejar Setoran | `kejar-setoran` | narik angkot |
| Engklek | `engklek` | lompat cepat |
| Congklak | `congklak` | adu strategi |
| Kembalian | `kembalian` | hitung cepat |
| Air Ngalir | `air-ngalir` | teka-teki pipa |

Tiap game punya latihan singkat, tujuh hari dengan bintang, tantangan harian, dan papan skor sendiri.

Laravel 13, SQLite, HTML, CSS, dan JavaScript murni. Tidak ada langkah build dan tidak ada paket npm. Semua gambar dan suara dibuat lewat kode.

## Menjalankan

Dengan Laravel Herd: buka `http://mainsekampung.test`. Tanpa Herd:

```bash
composer install
cp .env.example .env && php artisan key:generate
php artisan migrate
php artisan serve
```

## Isi

| Bagian | Berkas |
|---|---|
| Daftar game dan batas skor | `config/games.php` |
| Aturan, gambar, dan teks tiap game | `public/<kunci>/sim.js`, `scene.js`, `game.js` |
| Kerangka bersama: menu, hari, jeda, kirim skor | `public/inti/main.js`, `main.css` |
| Gambar bersama: langit, rumah, orang, percikan | `public/inti/kampung.js` |
| Suara dan musik | `public/inti/suara.js` |
| Angka acak, waktu, dan nyawa | `public/inti/alat.js` |
| Halaman game (satu untuk semua) | `resources/views/game.blade.php` |
| Halaman depan | `resources/views/home.blade.php`, `public/js/home.js` |
| Papan skor | `app/Http/Controllers/ScoreController.php`, `app/Support/Leaderboard.php` |

## Menambah game

1. Tambahkan satu entri di `config/games.php`. Halaman depan, alamat, dan papan skornya ikut muncul.
2. Buat `public/<kunci>/sim.js` (aturan, tujuh hari, dan `pilot`), `scene.js` (gambar), dan `game.js` (teks dan latihan). Contoh paling ringkas: `public/kelereng/`. Yang perlu diisi di `game.js` selain teks menang dan kalah:
   - `cara`: tiga kalimat aturan, tampil di "Cara main" dan saat jeda. Kalimat pertama menyebut tujuannya.
   - `teach`: langkah latihan. Teks setelah tanda `|` hanya tampil di perangkat dengan papan tombol. Langkah terakhir yang hanya memberi tahu diisi `null`, supaya menunggu ditekan.
   - `barName`: nama garis ukuran di layar, versi lengkap untuk pembaca layar dan versi pendek yang tampil.
   - `santai: true` untuk game tanpa waktu (tidak perlu hitungan 3-2-1 setelah jeda), dan `tegak: false` kalau gamenya nyaman di HP mendatar.
3. Tambahkan kuncinya ke daftar di `tests/js/main.cjs`, `limits-semua.test.cjs`, dan `browser.mjs`, serta adegan sampulnya di `sampul.mjs`.
4. Jalankan `npm run balance` untuk menyetel kesulitan, `npm run sampul`, lalu semua uji di bawah.
5. Lihat rak di halaman depan. Pola kartunya (`.rak` di `public/css/home.css`) pas untuk kelipatan sebelas; jumlah lain meninggalkan ruang kosong di baris terakhir, jadi sesuaikan polanya.

## Merek

- Warna ada di `:root` dalam `public/css/site.css`. Jambu untuk tombol utama, kunyit untuk tombol kedua, malam untuk garis tepi dan teks.
- Judul memakai Chango putih bergaris tepi malam. Teks dan angka memakai Gabarito.
- Tiap game punya latar dan warna utama sendiri; orang, rumah, dan pohon diambil dari `inti/kampung.js` supaya tetap satu kampung.
- Teks kecil di dalam gambar game memakai ukuran minimal 36 pada arena selebar 1000, supaya setinggi 14 px di HP.
- Teks: bahasa sehari-hari, pendek, sedikit bercanda. Kalau pemain kalah, sebutkan apa yang bisa dicoba.

## Papan skor

- Tantangan harian memakai bibit acak yang sama untuk semua orang dan berganti tengah malam WIB.
- Server mencatat jam mulai, menerima tiap permainan satu kali, dan menolak skor yang mustahil untuk lama mainnya.
- Batas permintaan ada di `app/Providers/AppServiceProvider.php`: 240 per menit untuk tiap alamat internet, dihitung terpisah untuk mulai, kirim skor, dan melihat papan.
- Permainan berjalan di browser, jadi orang yang niat tetap bisa memalsukan skor yang masuk akal. Untuk lomba berhadiah, ini belum cukup.
- Hapus nama yang tidak pantas: `php artisan skor:hapus "Nama"`.

## Uji

```bash
php artisan test              # papan skor
npm test                      # aturan game
npm run balance               # tingkat kesulitan tiap hari menurut pemain otomatis
npm run browser               # game sungguhan di Chrome, dengan basis data sementara
npm run sampul                # membuat ulang gambar sampul tiap game
```

Uji browser bisa dibagi dua supaya lebih cepat. Jalankan `--fungsi --bagian=1/2` dan `--fungsi --bagian=2/2` bersamaan, lalu `--fungsi --peka`, lalu `--kecepatan`, masing-masing sebagai argumen `node tests/js/browser.mjs`.

## Sebelum tayang

Isi `.env` di server: `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://alamat-anda`. Simpan `database/database.sqlite` di disk yang tidak hilang saat deploy.

Font: Chango dan Gabarito, keduanya SIL Open Font License (`public/fonts/OFL-*.txt`).
