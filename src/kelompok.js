// Urutan rak utama tetap mengikuti games.js. Kelompok ini untuk mencari tantangan dan bacaan sejenis.
import games from './games.js';

const tema = {
    'Main di halaman': ['ulur-tarik', 'petak-umpet', 'kelereng', 'panjat-pinang', 'engklek', 'gobak-sodor', 'panen-mangga', 'balap-karung', 'tendang-bola', 'usir-hama', 'bola-bekel', 'adu-gasing', 'perahu-kertas', 'ular-naga', 'makan-kerupuk', 'kunang-kunang', 'egrang', 'gebuk-bantal'],
    'Keliling kampung': ['bakso-malam', 'ronda-malam', 'kejar-setoran', 'pancing-kali', 'antar-surat', 'sate-bakar', 'batik-tulis', 'giring-bebek'],
    'Adu akal': ['congklak', 'kembalian', 'air-ngalir', 'kartu-jajan', 'racik-es', 'nyala-lampu', 'angkat-jemuran'],
};

export function kelompok(kecuali) {
    const daftar = Object.entries(tema);
    const sisa = Object.keys(games).filter(k => !daftar.some(([, isi]) => isi.includes(k)));
    if (sisa.length) daftar.push(['Game lainnya', sisa]);
    if (kecuali) daftar.sort(([, a], [, b]) => Number(b.includes(kecuali)) - Number(a.includes(kecuali)));
    return daftar.map(([judul, isi]) => ({ judul, kunci: isi.filter(k => games[k] && k !== kecuali) }))
        .filter(g => g.kunci.length);
}
