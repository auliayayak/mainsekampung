// Urutan tetap untuk lencana yang sudah dimiliki pemain.
import games from './games.js';
export const koleksi = Object.keys(games);
export const levelKostum = [1, 2, 3, 5];
export const lencanaUmum = ["Skor perdana","Keliling gang","Jagoan seribu","Rajin main","Jelajah kampung","Langganan","Gudang poin","Satu kampung"];
export const batas = [1, 3, 1000, 10, 10, 50, 10000, koleksi.length, ...koleksi.map(() => 1)];

export function capaian({ main, rekor }) {
    const skor = Object.values(rekor), total = skor.reduce((a, b) => a + b, 0);
    const nilai = [main, skor.length, Math.max(0, ...skor), main, skor.length, main, total, skor.length,
        ...koleksi.map(k => Number((rekor[k] ?? 0) > 0))];
    const xp = main * 20 + skor.length * 50 + Math.floor(total / 10);
    return {
        xp, level: Math.min(50, 1 + Math.floor(xp / 200)),
        nilai: nilai.map((n, i) => Math.min(n, batas[i])),
        lencana: nilai.map((n, i) => n >= batas[i]),
    };
}
