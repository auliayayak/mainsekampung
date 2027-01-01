import { createHash, randomBytes } from 'node:crypto';
import { rapikan, salahNama } from './nama.js';
import { Tolak } from './papan.js';

export const umur = 30 * 86400;
const sidik = s => createHash('sha256').update(s).digest('hex');
const sesi = (db, token) => db.doc('sesi/' + sidik(token));

// Hanya sub Google yang dipakai. Nama asli dan surel tidak disimpan.
export async function masuk(db, sub, kini = Date.now()) {
    const id = sidik('google|' + sub), ref = db.doc('warga/' + id), token = randomBytes(32).toString('base64url');
    await db.runTransaction(async tx => {
        if (!(await tx.get(ref)).exists) {
            tx.create(ref, { nama: 'Warga ' + id.slice(0, 4), wajah: 0, sejak: kini, main: 0, rekor: {} });
        }
        tx.create(sesi(db, token), { id, sampai: kini + umur * 1000 });
    });
    return token;
}

export async function pengguna(db, token, kini = Date.now()) {
    if (!/^[\w-]{43}$/.test(token ?? '')) return null;
    const data = (await sesi(db, token).get()).data();
    if (!data || data.sampai <= kini) return null;
    return db.doc('warga/' + data.id);
}

export async function keluar(db, token) {
    if (/^[\w-]{43}$/.test(token ?? '')) await sesi(db, token).delete();
}

export async function ubah(ref, data) {
    const nama = rapikan(data?.nama), wajah = data?.wajah, salah = salahNama(nama);
    if (salah) throw new Tolak(422, salah, 'name');
    if (!Number.isInteger(wajah) || wajah < 0 || wajah >= 40) throw new Tolak(422, 'Pilih wajah.');
    await ref.update({ nama, wajah });
}

// Hanya skor yang lolos pemeriksaan tiket di transaksi papan boleh membuka lencana.
export function profil({ nama, wajah, main, rekor }) {
    const skor = Object.values(rekor);
    const lencana = [main >= 1, skor.length >= 3, skor.some(n => n >= 1000), main >= 10, skor.length >= 10];
    return { nama, wajah, main, rekor, lencana };
}
