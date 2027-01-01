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
};
