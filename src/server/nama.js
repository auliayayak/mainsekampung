// Daftar pendek untuk kata yang jelas kasar. Sisanya dihapus lewat `npm run skor:hapus`.
// DI_MANA_SAJA ditolak walau disisipkan di tengah nama. UTUH hanya ditolak sebagai kata utuh, karena juga ada di nama orang (Shita, Pornomo).
const DI_MANA_SAJA = ['anjing', 'bangsat', 'kontol', 'memek', 'ngentot', 'jembut', 'bajingan', 'fuck', 'bitch', 'nigger', 'nigga', 'hitler'];
const UTUH = ['anjg', 'kntl', 'mmk', 'ngntt', 'pepek', 'shit', 'porn', 'porno'];
const ANGKA = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' };

export const rapikan = nama => String(nama ?? '').replace(/\s+/gu, ' ').trim();

export function sopan(nama) {
    const kecil = nama.toLowerCase(), polos = kecil.replace(/[013457]/g, a => ANGKA[a]), rapat = polos.replace(/[^a-z]/g, '');
    if (DI_MANA_SAJA.some(kata => rapat.includes(kata))) return false;
    return ![rapat, ...polos.split(/[^a-z]+/), ...kecil.split(/[^a-z]+/)].some(kata => UTUH.includes(kata));
}

/** Kalimat untuk pemain kalau namanya tidak bisa dipakai, atau null kalau boleh. */
export function salahNama(nama) {
    const panjang = [...nama].length;
    if (!panjang) return 'Tulis nama dulu.';
    if (panjang < 2) return 'Nama paling sedikit 2 huruf.';
    if (panjang > 14) return 'Nama paling panjang 14 huruf.';
    if (!/^[\p{L}\p{N}][\p{L}\p{N} ._'-]*$/u.test(nama)) return 'Nama hanya boleh berisi huruf, angka, spasi, titik, dan strip.';
    return sopan(nama) ? null : 'Pilih nama lain, ya.';
}
