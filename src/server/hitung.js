// Hitungan main per game, tanpa apa pun tentang pemainnya. Dibaca di Firebase Console:
//   main/total       jumlah sejak awal, satu angka tiap game
//   main/<tanggal>   jumlah satu hari (WIB)
import { FieldValue } from 'firebase-admin/firestore';
import { tanggal } from './papan.js';

const JEDA = 3e4; let tunggu = new Map(), terakhir = 0;
const tambah = (game, n) => tunggu.set(game, (tunggu.get(game) ?? 0) + n);

/** Mencatat satu permainan. Ditulis paling sering 30 detik sekali tiap mesin server, supaya jatah tulis Firestore tidak bisa dihabiskan
 *  lewat sini. Akibatnya angkanya bisa sedikit kurang kalau mesinnya dimatikan sebelum sempat menulis. */
export async function catatMain(db, game, waktu) {
    tambah(game, 1); if (waktu - terakhir < JEDA) return;
    const kirim = tunggu; tunggu = new Map(); terakhir = waktu;
    const isi = Object.fromEntries([...kirim].map(([g, n]) => [g, FieldValue.increment(n)])), tulis = db.batch();
    for (const d of ['total', tanggal(waktu)]) tulis.set(db.doc(`main/${d}`), isi, { merge: true });
    try { await tulis.commit(); } catch (e) { for (const [g, n] of kirim) tambah(g, n); throw e; }
}
