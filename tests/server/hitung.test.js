// Hitungan main per game, terhadap Firestore tiruan.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { firestore } from '../../src/server/firestore.js';
import { catatMain } from '../../src/server/hitung.js';

process.env.GCLOUD_PROJECT = 'demo-uji-hitung';
const T = Date.parse('2027-01-01T23:59:00+07:00');

test('hitungan ditulis paling sering 30 detik sekali, tidak ada yang hilang, dan memuat angka saja', async () => {
    await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/demo-uji-hitung/databases/(default)/documents`, { method: 'DELETE' });
    const db = firestore(), isi = async d => (await db.doc(`main/${d}`).get()).data(); let tulis = 0;
    const hitung = { doc: a => db.doc(a), batch: () => { tulis++; return db.batch(); } };
    await catatMain(hitung, 'kelereng', T); for (let i = 1; i < 20; i++) await catatMain(hitung, i % 2 ? 'kelereng' : 'congklak', T + i * 1000); assert.equal(tulis, 1); assert.deepEqual(await isi('total'), { kelereng: 1 });
    const rusak = { doc: a => db.doc(a), batch: () => ({ set() {}, commit: async () => { throw new Error('jatah habis'); } }) }; await assert.rejects(catatMain(rusak, 'kelereng', T + 31e3));
    await catatMain(hitung, 'congklak', T + 62e3); assert.deepEqual(await isi('total'), { kelereng: 12, congklak: 10 }); assert.deepEqual(await isi('2027-01-01'), { kelereng: 1 }); assert.deepEqual(await isi('2027-01-02'), { kelereng: 11, congklak: 10 });
});
