import games from '../games.js';
import { Tolak } from './papan.js';

export const jawab = (isi, status = 200, header = {}) => new Response(JSON.stringify(isi), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...header } });

// Satu alamat internet bisa berisi satu sekolah atau satu jaringan seluler, jadi batasnya longgar. Tiap jenis permintaan punya
// jatah sendiri. Hitungannya ada di memori satu mesin server, jadi ini penahan kasar; saringan utamanya ada di papan.js.
const BATAS = 240, hitungan = new Map(); let menit = 0;
function terlaluSering(jenis, alamat) {
    const kini = Math.floor(Date.now() / 6e4); if (kini !== menit) { menit = kini; hitungan.clear(); }
    const kunci = `${jenis}|${alamat}`, n = (hitungan.get(kunci) ?? 0) + 1; hitungan.set(kunci, n); return n > BATAS;
}

/** Membungkus satu alamat API: memeriksa nama game dan batas permintaan, lalu mengubah kesalahan jadi jawaban yang bisa dibaca pemain. */
export const rute = (jenis, kerja) => async ({ params, request, clientAddress, cookies }) => {
    if (params.game !== undefined && !Object.hasOwn(games, params.game)) return jawab({ message: 'Game ini tidak ada.' }, 404);
    if (terlaluSering(jenis, clientAddress)) return jawab({ message: 'Terlalu sering mencoba. Tunggu satu menit.' }, 429);
    try { return await kerja(params.game, request, cookies); } catch (e) {
        if (e instanceof Tolak) return jawab(e.isi, e.status);
        console.error(e); // misalnya jatah harian Firestore habis
        return jawab({ message: 'Papan skor sedang tidak bisa dipakai. Coba lagi sebentar lagi.' }, 503);
    }
};
