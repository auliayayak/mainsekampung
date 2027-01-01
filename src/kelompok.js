// Urutan rak utama tetap mengikuti games.js. Kelompok ini untuk mencari tantangan dan bacaan sejenis.
import games from './games.js';

const tema = {
    'Main di halaman': ['ulur-tarik', 'petak-umpet', 'kelereng', 'panjat-pinang', 'engklek', 'gobak-sodor'],
    'Keliling kampung': ['bakso-malam', 'ronda-malam', 'kejar-setoran'],
    'Adu akal': ['congklak', 'kembalian', 'air-ngalir'],
};

export function kelompok(kecuali) {
    const daftar = Object.entries(tema);
    const sisa = Object.keys(games).filter(k => !daftar.some(([, isi]) => isi.includes(k)));
    if (sisa.length) daftar.push(['Game lainnya', sisa]);
    if (kecuali) daftar.sort(([, a], [, b]) => Number(b.includes(kecuali)) - Number(a.includes(kecuali)));
    return daftar.map(([judul, isi]) => ({ judul, kunci: isi.filter(k => games[k] && k !== kecuali) }))
        .filter(g => g.kunci.length);
}
