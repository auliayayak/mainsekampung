// Papan skor, langsung terhadap Firestore tiruan. Waktu dikirim sebagai angka, jadi ujinya tidak perlu menunggu.
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { firestore, kunciTiket } from '../../src/server/firestore.js';
import { bacaPapan, bibit, hapusNama, kirim, mulai, semuaPapan } from '../../src/server/papan.js';

process.env.GCLOUD_PROJECT = 'demo-uji-papan';
const db = firestore(), kunci = kunciTiket(), jam = teks => Date.parse(`${teks}+07:00`), PAGI = jam('2027-01-01T10:00:00'), a = 'a'.repeat(32), b = 'b'.repeat(32);
beforeEach(() => fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/demo-uji-papan/databases/(default)/documents`, { method: 'DELETE' }));

/** Main dari `waktu`, lalu kirim skornya `lama` detik kemudian. */
const main = (isi = {}, waktu = PAGI, lama = 125, game = 'ulur-tarik') => kirim(db, kunci, game, { run: mulai(kunci, game, waktu).run, player: a, name: 'Budi', score: 900, hits: 5, bonus: 2, ...isi }, waktu + lama * 1000);
const papan = async (waktu = PAGI, game = 'ulur-tarik') => (await semuaPapan(db, waktu))[game];
const ditolak = status => e => (assert.equal(e.status, status, e.stack), true);

test('pekan baru dimulai Senin WIB, kiriman dari Minggu tidak menimpa peringkat baru', async () => {
    const malam = jam('2027-01-03T23:59:00'), senin = malam + 60000;
    await main({ score: 1500 }, PAGI);
    assert.equal((await papan(malam)).mingguan[0].score, 1500);
    assert.deepEqual((await papan(senin)).mingguan, []);
    await main({ player: b, name: 'Sari', score: 800 }, senin);
    await main({ score: 2000 }, malam, 200);
    const hasil = await papan(senin);
    assert.deepEqual(hasil.mingguan.map(r => r.name), ['Sari']);
    assert.equal(hasil.semua[0].score, 2000);
});

test('semua orang mendapat bibit yang sama di hari yang sama', () => {
    const x = mulai(kunci, 'ulur-tarik', PAGI), y = mulai(kunci, 'ulur-tarik', PAGI);
    assert.equal(x.seed, y.seed); assert.notEqual(x.run, y.run);
    assert.notEqual(x.seed, mulai(kunci, 'ulur-tarik', PAGI + 864e5).seed); assert.notEqual(x.seed, bibit('congklak', '2027-01-01'));
});

test('hari berganti tengah malam WIB', () => {
    assert.equal(mulai(kunci, 'congklak', jam('2027-01-01T23:59:59')).period, '2027-01-01');
    assert.equal(mulai(kunci, 'congklak', jam('2027-01-02T00:00:00')).period, '2027-01-02');
});

test('skor diurutkan, dan pemain melihat barisnya sendiri', async () => {
    const satu = await main(); assert.deepEqual([satu.rank, satu.total, satu.best], [1, 1, 900]);
    const dua = await main({ player: b, name: 'Sari', score: 1200 }); assert.deepEqual([dua.rank, dua.total], [1, 2]);
    assert.deepEqual(dua.board, [{ rank: 1, name: 'Sari', score: 1200, me: true }, { rank: 2, name: 'Budi', score: 900, me: false }]);
    assert.deepEqual((await papan()).hari.map(r => r.name), ['Sari', 'Budi']);
});

test('kalau skornya sama, yang lebih dulu ada di atas', async () => {
    await main(); const dua = await main({ player: b, name: 'Sari' }, PAGI + 6e4);
    assert.equal(dua.rank, 2); assert.deepEqual(dua.board.map(r => r.name), ['Budi', 'Sari']);
});

test('hanya skor terbaik hari itu yang dihitung', async () => {
    await main({ score: 1000 }); assert.equal((await main({ score: 400 })).best, 1000);
    const naik = await main({ score: 1500 }); assert.deepEqual([naik.best, naik.total, naik.rank], [1500, 1, 1]);
    assert.deepEqual((await papan()).hari, [{ rank: 1, name: 'Budi', score: 1500 }]);
});

test('papan sepanjang masa memuat tiap pemain satu kali', async () => {
    const besok = PAGI + 864e5; await main({ score: 2000 }); await main({ score: 500 }, besok);
    assert.deepEqual(await papan(besok), { hari: [{ rank: 1, name: 'Budi', score: 500 }], mingguan: [{ rank: 1, name: 'Budi', score: 2000 }], semua: [{ rank: 1, name: 'Budi', score: 2000 }] });
    assert.deepEqual((await papan(besok + 864e5)).hari, [], 'papan kemarin tidak tampil sebagai papan hari ini');
});

test('papan berisi sepuluh besar, peringkat tetap dihitung dari semua pemain', async () => {
    for (let i = 0; i < 12; i++) await main({ player: i.toString(16).repeat(32), name: `Pemain ${i}`, score: 1000 + i });
    const akhir = await main({ player: 'f'.repeat(32), score: 500 }); assert.deepEqual([akhir.rank, akhir.total, akhir.board.length], [13, 13, 10]);
    const isi = await papan(); assert.equal(isi.hari.length, 10); assert.equal(isi.hari[0].name, 'Pemain 11'); assert.equal(isi.semua.length, 10);
});

test('permainan yang dimulai sebelum tengah malam masuk ke hari itu', async () => {
    const malam = jam('2027-01-01T23:59:00'); await main({ player: b, name: 'Sari', score: 700 }, jam('2027-01-02T00:00:05'), 30);
    const telat = await main({}, malam); assert.deepEqual(telat.board.map(r => r.name), ['Budi']); assert.equal(telat.total, 1);
    const isi = await papan(malam + 125e3); assert.deepEqual(isi.hari.map(r => r.name), ['Sari'], 'papan hari baru tidak tertimpa'); assert.deepEqual(isi.semua.map(r => r.name), ['Budi', 'Sari']);
});

test('satu permainan hanya bisa dikirim satu kali, walau ditekan bersamaan', async () => {
    const { run } = mulai(kunci, 'ulur-tarik', PAGI), hasil = await Promise.allSettled([main({ run }), main({ run }), main({ run })]);
    assert.equal(hasil.filter(h => h.status === 'fulfilled').length, 1); for (const h of hasil) if (h.status === 'rejected') ditolak(409)(h.reason);
    await assert.rejects(main({ run }), ditolak(409));
});

test('skor yang datang bersamaan tidak saling menimpa', async () => {
    await Promise.all([0, 1, 2, 3, 4].map(i => main({ player: String(i).repeat(32), name: `Pemain ${i}`, score: 600 + i })));
    assert.deepEqual((await papan()).hari.map(r => r.score), [604, 603, 602, 601, 600]);
});

test('skor yang mustahil ditolak', async () => {
    await assert.rejects(main({}, PAGI, 3), ditolak(422)); await assert.rejects(main({ score: 999999 }), ditolak(422)); await assert.rejects(main({ bonus: 6 }), ditolak(422));
    for (const isi of [{ score: 0 }, { score: '900' }, { score: 1.5 }, { hits: -1 }, { player: 'x' }, { run: 7 }]) await assert.rejects(main(isi), ditolak(422));
    for (const isi of [null, 'teks', []]) await assert.rejects(kirim(db, kunci, 'ulur-tarik', isi, PAGI), ditolak(422));
    assert.deepEqual(await papan(), { hari: [], mingguan: [], semua: [] });
});

test('tiket palsu, kedaluwarsa, atau milik game lain ditolak', async () => {
    const { run } = mulai(kunci, 'ulur-tarik', PAGI), [isi, cap] = run.split('.'), diubah = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(isi, 'base64url')), mulai: PAGI - 6e5 })).toString('base64url');
    for (const palsu of ['', 'x', 'x.y', isi, `${diubah}.${cap}`, mulai(Buffer.alloc(32), 'ulur-tarik', PAGI).run]) await assert.rejects(main({ run: palsu }), ditolak(409));
    await assert.rejects(main({}, PAGI, 3 * 86400), ditolak(409));
    await assert.rejects(main({ run, score: 50, hits: 1, bonus: 0 }, PAGI, 125, 'congklak'), ditolak(409));
});

test('nama diperiksa', async () => {
    for (const name of ['', 'A', 'NamaYangTerlaluPanjang', '<b>x</b>', 'b4ngs4t', 'kontol12', 'si shit', 'sh1t', 'an-jing', undefined]) await assert.rejects(main({ name }), e => ditolak(422)(e) && Array.isArray(e.isi.errors.name));
    for (const [i, name] of ['Shita', 'Ashita', 'Pornomo'].entries()) await main({ name, player: String(i).repeat(32), score: 100 });
    assert.equal((await main({ name: '  Siti   N. ' })).board[0].name, 'Siti N.');
});

test('kode pemain tidak pernah keluar dari server', async () => {
    const hasil = JSON.stringify([await main(), await semuaPapan(db, PAGI)]); assert.doesNotMatch(hasil, /[a-f0-9]{32}/);
});

test('tiap game punya papan sendiri', async () => {
    await main(); assert.deepEqual(await papan(PAGI, 'congklak'), { hari: [], mingguan: [], semua: [] });
});

test('halaman depan yang ramai hanya membaca Firestore sekali tiap 30 detik', async () => {
    let baca = 0; const hitung = { doc: r => db.doc(r), getAll: (...r) => { baca++; return db.getAll(...r); } }, T = PAGI + 30 * 864e5;
    await Promise.all(Array.from({ length: 50 }, () => bacaPapan(hitung, T))); await bacaPapan(hitung, T + 29e3); assert.equal(baca, 1); await bacaPapan(hitung, T + 31e3); assert.equal(baca, 2);
    await main({}, T); assert.equal((await bacaPapan(hitung, T + 126e3))['ulur-tarik'].hari.length, 1, 'skor baru langsung terbaca di mesin yang sama');
    await assert.rejects(bacaPapan({ doc: r => r, getAll: async () => { throw new Error('jatah habis'); } }, T + 200e3)); await bacaPapan(hitung, T + 201e3); // kegagalan tidak ikut disimpan
});

test('menghapus nama menyusun ulang papannya', async () => {
    await main({ score: 2000 }, PAGI - 864e5); await main({ score: 1500 }); await main({ player: b, name: 'Sari', score: 800 });
    const admin = getFirestore(initializeApp({ projectId: 'demo-uji-papan' }, 'admin')); // daftar tanggal butuh akses admin, yang hanya dikenali emulator lewat gRPC
    assert.equal(await hapusNama(admin, 'Budi'), 2); assert.equal(await hapusNama(admin, 'Budi'), 0);
    assert.deepEqual(await papan(), { hari: [{ rank: 1, name: 'Sari', score: 800 }], mingguan: [{ rank: 1, name: 'Sari', score: 800 }], semua: [{ rank: 1, name: 'Sari', score: 800 }] });
});

test('tiket lama dibersihkan sedikit demi sedikit', async () => {
    await main(); await main({ player: b }, PAGI + 4 * 864e5); assert.equal((await db.collection('terpakai').count().get()).data().count, 1);
});
