import { createHash, generateKeyPairSync } from 'node:crypto';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { initializeFirestore } from 'firebase-admin/firestore';

const emulator = () => !!process.env.FIRESTORE_EMULATOR_HOST;
let akun, db, kunci;

/** Kunci server dari Firebase, disimpan sebagai satu variabel berisi JSON. Tidak boleh sampai ke browser. */
function akunLayanan() {
    if (akun) return akun;
    if (emulator()) return (akun = akunTiruan());
    if (!process.env.FIREBASE_SERVICE_ACCOUNT) throw new Error('FIREBASE_SERVICE_ACCOUNT belum diisi. Lihat README.md bagian "Menayangkan".');
    return (akun = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT));
}

/** Emulator tidak memeriksa kunci, tapi mode REST tetap memintanya. Dengan kunci sekali pakai, uji melewati jalur yang sama dengan situs aslinya. */
function akunTiruan() {
    const project_id = process.env.GCLOUD_PROJECT ?? 'demo-mainsekampung', { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    return { project_id, client_email: `uji@${project_id}.iam.gserviceaccount.com`, private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) };
}

export function aplikasi() {
    return getApps().find(app => app.name === '[DEFAULT]') ??
        initializeApp({ projectId: akunLayanan().project_id, credential: cert(akunLayanan()) });
}

export function firestore() {
    if (db) return db;
    return (db = initializeFirestore(aplikasi(), { preferRest: true })); // REST lebih cepat bangun di fungsi serverless daripada gRPC
}

/** Kunci untuk menandatangani tiket main. Diturunkan dari kunci Firebase, supaya tidak ada rahasia kedua yang harus diatur. */
export function kunciTiket() {
    return (kunci ??= createHash('sha256').update('tiket-main|' + akunLayanan().private_key).digest());
}
