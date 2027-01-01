import { createHash, randomBytes } from 'node:crypto';
import { getAuth } from 'firebase-admin/auth';
import { aplikasi } from './firestore.js';
import { capaian, koleksi, levelKostum } from '../capaian.js';
import { rapikan, salahNama } from './nama.js';
import { Tolak } from './papan.js';

export const umur = 30 * 86400;
const sidik = s => createHash('sha256').update(s).digest('hex');
const sesi = (db, token) => db.doc('sesi/' + sidik(token));

// Kedua jalur memakai sub Google yang sama agar dokumen warga dan skor lama tetap terhubung.
export async function masuk(db, sub, kini = Date.now(), { uid, authTime } = {}) {
    const id = sidik('google|' + sub), ref = db.doc('warga/' + id), token = randomBytes(32).toString('base64url');
    await db.runTransaction(async tx => {
        if (!(await tx.get(ref)).exists) {
            tx.create(ref, { nama: 'Warga ' + id.slice(0, 4), wajah: 0, sejak: kini, main: 0, rekor: {} });
        }
        tx.create(sesi(db, token), { id, sampai: kini + umur * 1000, ...(uid ? { uid, authTime } : {}) });
    });
    return token;
}

export async function pengguna(db, token, kini = Date.now()) {
    if (!/^[\w-]{43}$/.test(token ?? '')) return null;
    const data = (await sesi(db, token).get()).data();
    if (!data || data.sampai <= kini) return null;
    if (data.uid) {
        // Akun yang dinonaktifkan, dicabut, atau dilepas dari Google tidak boleh memakai sesi lama.
        let user;
        try { user = await getAuth(aplikasi()).getUser(data.uid); }
        catch (e) { if (e.code === 'auth/user-not-found') return null; throw e; }
        const google = user.providerData.find(p => p.providerId === 'google.com');
        if (user.disabled || !google || sidik('google|' + google.uid) !== data.id ||
            data.authTime * 1000 < Date.parse(user.tokensValidAfterTime)) return null;
    } else if (process.env.FIREBASE_WEB_API_KEY?.trim()) {
        // Sekali masuk ulang saat berpindah dari OAuth langsung ke Firebase.
        return null;
    }
    return db.doc('warga/' + data.id);
}

export async function keluar(db, token) {
    if (/^[\w-]{43}$/.test(token ?? '')) await sesi(db, token).delete();
}

export async function ubah(ref, data) {
    const nama = rapikan(data?.nama), wajah = data?.wajah, salah = salahNama(nama);
    if (salah) throw new Tolak(422, salah, 'name');
    if (!Number.isInteger(wajah) || wajah < 0 || wajah >= 60) throw new Tolak(422, 'Pilih wajah.');
    const kostum = data.kostum;
    if (kostum !== undefined) {
        if (!Number.isInteger(kostum) || !levelKostum[kostum] ||
            (kostum && capaian((await ref.get()).data()).level < levelKostum[kostum]))
            throw new Tolak(422, 'Kostum belum tersedia.');
    }
    await ref.update(kostum === undefined ? { nama, wajah } : { nama, wajah, kostum });
}

// Hanya skor yang lolos pemeriksaan tiket di transaksi papan boleh membuka lencana.
export function profil({ nama, wajah, kostum = 0, main, rekor, bintang = {}, terbuka = {}, diraih = {} }, id = '') {
    return { nama, wajah, kostum, main, rekor, bintang, terbuka, diraih, ruang: ruang(id), ...capaian({ main, rekor }) };
}

const ruang = id => sidik('progres|' + id).slice(0, 20);

// Bintang solo tidak memberi XP, lencana, atau skor publik. Ambil hasil terbaik
// per hari agar dua perangkat yang bermain luring tidak saling menimpa.
export async function sinkron(ref, data) {
    if (data.ruang !== ruang(ref.id)) throw new Tolak(409, 'Akun berganti.');
    if (!data.bintang || typeof data.bintang !== 'object' || Array.isArray(data.bintang))
        throw new Tolak(422, 'Progres tidak sah.');
    for (const [key, angka] of Object.entries(data.bintang)) {
        const hari = data.terbuka?.[key] ?? 0;
        if (!Number.isInteger(hari) || hari < 0 || hari > 6 ||
            !koleksi.includes(key) || !Array.isArray(angka) || angka.length !== 7 ||
            angka.some(n => !Number.isInteger(n) || n < 0 || n > 3)) throw new Tolak(422, 'Progres tidak sah.');
    }
    return ref.firestore.runTransaction(async tx => {
        const doc = (await tx.get(ref)).data(), bintang = doc.bintang ?? {}, terbuka = doc.terbuka ?? {};
        let berubah = false;
        for (const [key, angka] of Object.entries(data.bintang)) {
            const hari = Math.max(data.terbuka?.[key] ?? 0, terbuka[key] ?? 0);
            if (hari !== terbuka[key]) berubah = true;
            terbuka[key] = hari;
            bintang[key] = angka.map((n, i) => {
                const lama = bintang[key]?.[i] ?? 0;
                if (n > lama) berubah = true;
                return Math.max(n, lama);
            });
        }
        if (berubah) tx.update(ref, { bintang, terbuka });
        return profil({ ...doc, bintang, terbuka }, ref.id);
    });
}
