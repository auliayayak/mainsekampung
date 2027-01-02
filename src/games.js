// Semua game di Main Sekampung, urut seperti di halaman depan. Kunci = alamat game: /main/<kunci>.
// Berkasnya ada di public/<kunci>/ (sim.js, scene.js, game.js), sampulnya di public/img/<kunci>.jpg.
//
// 'limits' dipakai server untuk menolak skor yang mustahil. Samakan dengan aturan di sim.js; `npm test` memeriksanya.
//   hit / bonus        poin terbesar untuk satu hit dan satu bonus
//   max_hits           hit terbanyak dalam satu tantangan
//   seconds_per_hit    rata-rata tercepat yang masuk akal, dihitung dengan jam server
//   max_bonus          batas bonus; tanpa ini, bonus tidak boleh melebihi hit

export default {
    'ulur-tarik': {
        name: 'Ulur Tarik',
        kind: 'adu layangan',
        tagline: 'Putuskan benang lawan sebelum magrib.',
        description: 'Adu layangan di atas atap kampung. Tahan untuk menarik, lepas untuk mengulur, lalu gesek benang lawan sampai putus. Gratis di browser.',
        limits: { hit: 250 * 5, bonus: 75, max_hits: 70, seconds_per_hit: 1.4 },
    },
    'bakso-malam': {
        name: 'Bakso Malam',
        kind: 'masak cepat',
        tagline: 'Antrean panjang, mi jangan sampai lembek.',
        description: 'Jaga gerobak bakso di malam hari. Rebus mi, racik pesanan, dan sajikan sebelum pembeli pergi. Gratis di browser.',
        limits: { hit: 200, bonus: 0, max_hits: 90, seconds_per_hit: 1.1 },
    },
    'petak-umpet': {
        name: 'Petak Umpet',
        kind: 'mengendap',
        tagline: 'Sentuh tiang sebelum ketahuan.',
        description: 'Bersembunyi, tunggu yang jaga menoleh, lalu lari menyentuh tiang. Petak umpet kampung menjelang magrib, gratis di browser.',
        limits: { hit: 200, bonus: 0, max_hits: 60, seconds_per_hit: 2 },
    },
    'kelereng': {
        name: 'Kelereng', duo: true,
        kind: 'bidik dan sentil',
        tagline: 'Keluarkan kelereng dari lingkaran.',
        description: 'Sentil kelerengmu dan keluarkan kelereng lain dari lingkaran kapur. Tujuh hari, tujuh halaman, gratis di browser.',
        limits: { hit: 100 * 5, bonus: 0, max_hits: 160, seconds_per_hit: 0.4 },
    },
    'ronda-malam': {
        name: 'Ronda Malam',
        kind: 'game irama',
        tagline: 'Pukul kentongan, usir maling.',
        description: 'Pukul kentongan kiri dan kanan tepat pada ketukannya, supaya maling tidak berani lewat. Game irama gratis di browser.',
        limits: { hit: 100 * 3, bonus: 0, max_hits: 700, seconds_per_hit: 0.15 },
    },
    'panjat-pinang': {
        name: 'Panjat Pinang',
        kind: 'susun ke atas',
        tagline: 'Susun warga sampai ke hadiah.',
        description: 'Lepaskan warga yang berayun tepat di atas pundak temannya, jaga susunan tetap tegak, dan ambil hadiah di puncak. Gratis di browser.',
        limits: { hit: 200, bonus: 100, max_hits: 160, seconds_per_hit: 0.6 },
    },
    'congklak': {
        name: 'Congklak', duo: true,
        kind: 'adu strategi',
        tagline: 'Tujuh lubang, tujuh lawan, satu lumbung.',
        description: 'Congklak melawan warga kampung, dari Ucil sampai Mbah. Aturan Indonesia: jalan terus, tembak, dan giliran tambahan. Gratis di browser.',
        limits: { hit: 50, bonus: 1000, max_bonus: 1, max_hits: 98, seconds_per_hit: 0.15 },
    },
    'kejar-setoran': {
        name: 'Kejar Setoran',
        kind: 'narik angkot',
        tagline: 'Penumpang naik, lubang dihindari, setoran aman.',
        description: 'Bawa angkot menembus jalan kampung. Jemput penumpang, antar ke tujuan, dan hindari lubang. Gratis di browser.',
        limits: { hit: 100, bonus: 0, max_hits: 200, seconds_per_hit: 0.6 },
    },
    'kembalian': {
        name: 'Kembalian',
        kind: 'hitung cepat',
        tagline: 'Jaga warung, jangan sampai nombok.',
        description: 'Hitung uang kembali dan berikan pecahan yang pas sebelum pembeli pergi. Latihan berhitung di warung, gratis di browser.',
        limits: { hit: 200, bonus: 0, max_hits: 90, seconds_per_hit: 1 },
    },
    'engklek': {
        name: 'Engklek',
        kind: 'lompat cepat',
        tagline: 'Lompat sebelum hujan menghapus kapurnya.',
        description: 'Lompat di kotak kapur yang benar, hindari pecahan genteng, dan jangan sampai tersusul hujan. Permainan refleks gratis di browser.',
        limits: { hit: 30, bonus: 50, max_hits: 1000, seconds_per_hit: 0.11 },
    },
    'gobak-sodor': {
        name: 'Gobak Sodor',
        kind: 'adu gesit',
        tagline: 'Lewati penjaga, lalu pulang tanpa tersentuh.',
        description: 'Cari celah di antara penjaga garis kapur. Geser atau ketuk untuk lari bolak-balik sebelum magrib. Main Gobak Sodor gratis di browser.',
        limits: { hit: 100, bonus: 300, max_hits: 270, max_bonus: 33, seconds_per_hit: 0.44 },
    },
    'air-ngalir': {
        name: 'Air Ngalir',
        kind: 'teka-teki pipa',
        tagline: 'Putar pipanya, semua rumah kebagian air.',
        description: 'Putar pipa sampai air dari toren mengalir ke semua rumah. Teka-teki kampung gratis di browser.',
        limits: { hit: 100, bonus: 0, max_hits: 250, seconds_per_hit: 0.3 },
    },
    'panen-mangga': {
        name: 'Panen Mangga', kind: 'tangkap buah',
        tagline: 'Tampung mangga, hindari durian!',
        description: 'Tampung mangga, hindari durian! Ketuk jalur di bawah mangga atau pakai panah kiri dan kanan. Pindah begitu buah melewati bibir keranjang.',
        limits: { hit: 100, bonus: 0, max_hits: 121, seconds_per_hit: 0.98 },
    },
    'pancing-kali': {
        name: 'Pancing Kali', kind: 'adu waktu',
        tagline: 'Tarik kail saat ikan masuk di antara dua pelampung.',
        description: 'Tarik kail saat ikan masuk di antara dua pelampung. Ketuk layar atau tekan Spasi untuk menarik kail. Tunggu kepala ikan lewat dulu supaya badannya tepat di bawah kail.',
        limits: { hit: 100, bonus: 0, max_hits: 150, seconds_per_hit: 0.79 },
    },
    'balap-karung': {
        name: 'Balap Karung', kind: 'balap arah',
        tagline: 'Ikuti panah pertama untuk melompat sampai finis.',
        description: 'Ikuti panah pertama untuk melompat sampai finis. Ketuk sisi kiri atau kanan, atau tekan panah yang sama. Lirik panah berikutnya. Kadang arahnya sama dua kali.',
        limits: { hit: 100, bonus: 0, max_hits: 462, seconds_per_hit: 0.21 },
    },
    'kartu-jajan': {
        name: 'Kartu Jajan', kind: 'cari pasangan',
        tagline: 'Buka dua kartu dengan jajanan yang sama.',
        description: 'Buka dua kartu dengan jajanan yang sama. Ketuk dua kartu. Kalau cocok, keduanya terangkat. Buka kartu baru dari satu sudut agar letaknya mudah diingat.',
        limits: { hit: 100, bonus: 0, max_hits: 286, seconds_per_hit: 0.24 },
    },
    'usir-hama': {
        name: 'Usir Hama', kind: 'adu refleks',
        tagline: 'Usir ulat sebelum daun habis dimakan.',
        description: 'Usir ulat sebelum daun habis dimakan. Ketuk ulat hijau. Biarkan kupu-kupu terbang. Lihat seluruh kebun dari tengah. Ulat selalu pindah tempat.',
        limits: { hit: 100, bonus: 0, max_hits: 445, seconds_per_hit: 0.26 },
    },
    'racik-es': {
        name: 'Racik Es', kind: 'ingat urutan',
        tagline: 'Hafalkan pesanan es dari kiri ke kanan.',
        description: 'Hafalkan pesanan es dari kiri ke kanan. Setelah gambar tertutup, ketuk bahan sesuai urutan. Sebut nama bahan pelan-pelan sebelum mulai meracik.',
        limits: { hit: 100, bonus: 0, max_hits: 40, seconds_per_hit: 2.5 },
    },
    'antar-surat': {
        name: 'Antar Surat', kind: 'cari jalan',
        tagline: 'Antar surat ke rumah bertanda amplop.',
        description: 'Antar surat ke rumah bertanda amplop. Ketuk petak sebelah atau pakai panah untuk melangkah. Cari jalan memutar kalau pohon menutup gang.',
        limits: { hit: 100, bonus: 0, max_hits: 135, seconds_per_hit: 0.4 },
    },
    'tendang-bola': {
        name: 'Tendang Bola', kind: 'adu penalti',
        tagline: 'Bidik bintang tanpa kena tangkapan kiper.',
        description: 'Bidik bintang tanpa kena tangkapan kiper. Ketuk bintang untuk menendang ke sana. Tendang saat kiper mulai menjauh. Bola perlu waktu untuk sampai.',
        limits: { hit: 100, bonus: 0, max_hits: 207, seconds_per_hit: 0.57 },
    },
    'nyala-lampu': {
        name: 'Nyala Lampu', kind: 'teka-teki sakelar',
        tagline: 'Nyalakan semua lampu di gang.',
        description: 'Nyalakan semua lampu di gang. Ketuk lampu untuk membalik nyalanya dan empat tetangga di atas, bawah, kiri, kanan. Ketuk lampu yang sama dua kali untuk membatalkan perubahan.',
        limits: { hit: 100, bonus: 0, max_hits: 110, seconds_per_hit: 0.23 },
    },
    'sate-bakar': {
        name: 'Sate Bakar', kind: 'jaga bara',
        tagline: 'Matangkan kedua sisi sate sebelum gosong.',
        description: 'Matangkan kedua sisi sate sebelum gosong. Ketuk saat penanda masuk hijau. Sekali untuk membalik, sekali lagi untuk mengangkat. Dahulukan penanda yang paling kanan di tiap garis.',
        limits: { hit: 100, bonus: 0, max_hits: 220, seconds_per_hit: 0.49 },
    },
    'bola-bekel': {
        name: 'Bola Bekel', kind: 'adu tangkas',
        tagline: 'Lempar, sapu bijinya, tangkap bolanya.',
        description: 'Lempar bola, sapu biji emas sebanyak yang diminta, lalu tangkap bolanya setelah satu pantulan. Main bola bekel di teras rumah, gratis di browser.',
        limits: { hit: 100, bonus: 300, max_hits: 200, max_bonus: 33, seconds_per_hit: 0.6 },
    },
    'adu-gasing': {
        name: 'Adu Gasing', kind: 'adu dorong',
        tagline: 'Sentak lawan sampai jatuh dari tampah.',
        description: 'Ketuk untuk menyentakkan gasingmu, dorong lawan sampai jatuh dari tampah, dan hindari panah merah. Adu gasing di lapangan RT, gratis di browser.',
        limits: { hit: 200, bonus: 0, max_hits: 120, seconds_per_hit: 0.8 },
    },
    'batik-tulis': {
        name: 'Batik Tulis', kind: 'ikuti garis',
        tagline: 'Ikuti garisnya, jangan sampai menetes.',
        description: 'Ikuti garis motif dengan canting, isi malam dari wajan, lalu lihat kainnya dicelup sampai motifnya muncul. Membatik di halaman kampung, gratis di browser.',
        limits: { hit: 200, bonus: 200, max_hits: 150, max_bonus: 45, seconds_per_hit: 1 },
    },
    'perahu-kertas': {
        name: 'Perahu Kertas', kind: 'dorong riak',
        tagline: 'Ketuk airnya, perahunya jangan karam.',
        description: 'Ketuk air selokan, lalu riaknya mendorong perahu kertasmu lewat gerbang bambu. Hindari batu, sandal hanyut, dan pusaran. Main habis hujan, gratis di browser.',
        limits: { hit: 200, bonus: 0, max_hits: 120, seconds_per_hit: 1 },
    },
    'ular-naga': {
        name: 'Ular Naga', kind: 'barisan panjang',
        tagline: 'Jemput teman, lewati gerbang, jangan kusut.',
        description: 'Jemput teman satu per satu sampai naganya panjang, lalu bawa lewat di bawah gerbang tangan. Jangan menabrak buntut sendiri. Main ular naga gratis di browser.',
        limits: { hit: 200, bonus: 0, max_hits: 150, seconds_per_hit: 0.6 },
    },
    'makan-kerupuk': {
        name: 'Makan Kerupuk', kind: 'adu cepat',
        tagline: 'Gigit dari pinggir, pitanya jangan putus.',
        description: 'Tahan untuk membuka mulut, bidik kerupuk yang berayun, lalu lepas untuk menggigit. Jangan sampai talinya putus. Lomba makan kerupuk tujuh belasan, gratis di browser.',
        limits: { hit: 200, bonus: 150, max_hits: 300, max_bonus: 40, seconds_per_hit: 0.4 },
    },
    'kunang-kunang': {
        name: 'Kunang-Kunang', kind: 'tarik lingkaran',
        tagline: 'Lingkari cahayanya, tawonnya jangan ikut.',
        description: 'Tarik selendang mengelilingi kunang-kunang di sawah, kumpulkan di toples, lalu lepaskan lagi. Awas tawon dan kelelawar. Main malam hari, gratis di browser.',
        limits: { hit: 60, bonus: 150, max_hits: 400, max_bonus: 40, seconds_per_hit: 0.25 },
    },
    'giring-bebek': {
        name: 'Giring Bebek', kind: 'giring kawanan',
        tagline: 'Dorong dari belakang, jangan sampai tercerai.',
        description: 'Berdiri di belakang bebek, lalu giring semuanya ke kandang sebelum magrib. Awas padi tetangga, sepeda, dan biawak. Gembala bebek di sawah, gratis di browser.',
        limits: { hit: 100, bonus: 150, max_hits: 200, max_bonus: 40, seconds_per_hit: 0.6 },
    },
    'angkat-jemuran': {
        name: 'Angkat Jemuran', kind: 'sambung yang sama',
        tagline: 'Mendung datang, jemurannya jangan basah.',
        description: 'Tarik garis lewat pakaian yang sama di tali jemuran, lalu angkat sebelum hujan. Awas jepitan lepas, kucing, dan kambing lapar. Main gratis di browser.',
        limits: { hit: 100, bonus: 0, max_hits: 700, seconds_per_hit: 0.15 },
    },
    'egrang': {
        name: 'Egrang', kind: 'atur langkah',
        tagline: 'Langkahnya diukur, jangan nyemplung.',
        description: 'Tahan untuk mengayun kaki bambu, lepas untuk menapak di tempat kering. Seberangi gang yang tergenang, awas bebek dan angin. Main egrang gratis di browser.',
        limits: { hit: 200, bonus: 100, max_hits: 230, max_bonus: 60, seconds_per_hit: 0.5 },
    },
    'gebuk-bantal': {
        name: 'Gebuk Bantal', kind: 'adu bantal',
        tagline: 'Berkelit dulu, baru balas menggebuk.',
        description: 'Duduk di atas bambu, hindari ayunan bantal lawan, lalu gebuk sampai dia nyemplung ke empang. Lomba gebuk bantal tujuh belasan, gratis di browser.',
        limits: { hit: 100, bonus: 200, max_hits: 150, max_bonus: 25, seconds_per_hit: 0.8 },
    },
};
