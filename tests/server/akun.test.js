import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nyalakan } from '../js/server.mjs';
import { konfigurasi, begin, selesai } from '../../src/server/google.js';
import { masuk, pengguna, profil, ubah, umur, sinkron } from '../../src/server/akun.js';
import { firestore, kunciTiket } from '../../src/server/firestore.js';
import { kirim, mulai } from '../../src/server/papan.js';

test('Google memakai PKCE, state dan nonce. Hanya identitas terverifikasi yang diterima', async () => {
    const config = konfigurasi({ GOOGLE_CLIENT_ID: 'contoh', GOOGLE_CLIENT_SECRET: 'uji', GOOGLE_REDIRECT_URI: 'http://localhost:4321/api/google' });
    const { url, flow } = await begin(config, 'id'), q = new URL(url).searchParams;
    assert.equal(q.get('scope'), 'openid');
    assert.equal(q.get('code_challenge_method'), 'S256');
    assert.ok(q.get('code_challenge'));
    assert.equal(q.get('nonce'), flow.nonce);
    const params = new URLSearchParams({ state: q.get('state'), code: 'contoh' });
    let nonce = 'lain', n = 0;
    config.client.getToken = async args => {
        n++; assert.equal(args.codeVerifier, flow.codeVerifier);
        return { tokens: { id_token: 'contoh' } };
    };
    config.client.verifyIdToken = async ({ audience }) => {
        assert.equal(audience, config.id);
        return { getPayload: () => ({ sub: 'warga', nonce }) };
    };
    assert.equal(await selesai(config, params, { ...flow, state: 'lain' }), null);
    assert.equal(n, 0);
    assert.equal(await selesai(config, params, flow), null);
    nonce = flow.nonce;
    assert.deepEqual(await selesai(config, params, flow), { sub: 'warga' });
});

test('daftar sekali, profil lintas sesi dan lencana hanya dari transaksi sah', async () => {
    process.env.GCLOUD_PROJECT = 'demo-akun';
    const db = firestore(), token = await masuk(db, 'orang-1'), ref = await pengguna(db, token);
    await ubah(ref, { nama: 'Ayu', wajah: 31 });
    await assert.rejects(ubah(ref, { nama: 'Ayu', wajah: 60 }));
    await assert.rejects(ubah(ref, { nama: '<tag>', wajah: 1 }));
    await assert.rejects(ubah(ref, { nama: 'Ayu', wajah: 31, kostum: 1 }));
    const kedua = await pengguna(db, await masuk(db, 'orang-1'));
    assert.equal(kedua.id, ref.id);
    assert.equal((await kedua.get()).get('nama'), 'Ayu');
    assert.equal(await pengguna(db, token, Date.now() + umur * 1000 + 100), null);
    const k = kunciTiket(), waktu = Date.now();
    for (const game of ['panen-mangga', 'sate-bakar', 'antar-surat']) {
        const data = { run: mulai(k, game, waktu).run, player: 'f'.repeat(32), name: 'Ayu', score: 1000, hits: 10, bonus: 0 };
        await assert.rejects(kirim(db, k, game, data, waktu, ref));
        const hasil = await kirim(db, k, game, data, waktu + 40000, ref);
        assert.equal(hasil.hadiah.xp, 170);
        assert.equal(hasil.board[0].wajah, 31);
        assert.ok(hasil.hadiah.lencana.some(i => i >= 8));
        await assert.rejects(kirim(db, k, game, data, waktu + 41000, ref));
    }
    const p = profil((await kedua.get()).data());
    assert.equal(p.main, 3);
    assert.equal(p.xp, 510);
    assert.equal(p.level, 3);
    await ubah(ref, { nama: 'Ayu', wajah: 31, kostum: 2 });
    assert.equal((await kedua.get()).get('kostum'), 2);
    await assert.rejects(ubah(ref, { nama: 'Ayu', wajah: 31, kostum: 3 }));
    assert.ok(p.diraih['sate-bakar']);
    assert.equal(p.rekor['sate-bakar'], 1000);
    assert.equal(p.lencana.length, 35);
    assert.deepEqual(p.lencana.slice(0, 5), [true, true, true, false, false]);
    assert.equal(profil((await (await pengguna(db, await masuk(db, 'orang-2'))).get()).data()).main, 0);
});

test('bintang dan hari terbuka menyatu lintas perangkat tanpa mengubah XP', async () => {
    const db = firestore(), ref = await pengguna(db, await masuk(db, 'progres-uji'));
    const { ruang } = profil((await ref.get()).data(), ref.id), game = 'sate-bakar';
    const kirimProgres = (nilai, hari) => sinkron(ref, { ruang, bintang: { [game]: nilai }, terbuka: { [game]: hari } });
    await assert.rejects(kirimProgres([4, 0, 0, 0, 0, 0, 0], 0));
    await assert.rejects(kirimProgres([1, 0, 0, 0, 0, 0, 0], 7));
    await assert.rejects(sinkron(ref, { ruang: 'lain', bintang: {} }));
    await assert.rejects(sinkron(ref, { ruang, bintang: { palsu: [1, 0, 0, 0, 0, 0, 0] } }));
    await Promise.all([kirimProgres([3, 0, 0, 0, 0, 0, 0], 1), kirimProgres([1, 2, 0, 0, 0, 0, 0], 3)]);
    const p = profil((await ref.get()).data(), ref.id);
    assert.deepEqual(p.bintang[game], [3, 2, 0, 0, 0, 0, 0]);
    assert.equal(p.terbuka[game], 3);
    assert.equal(p.xp, 0);
    assert.ok(!p.lencana.some(Boolean));
});

test('API profil privat, perubahan profil, dan pencabutan sesi', async () => {
    delete process.env.FIREBASE_WEB_API_KEY;
    process.env.GOOGLE_CLIENT_ID = 'contoh.apps.googleusercontent.com';
    process.env.GOOGLE_CLIENT_SECRET = 'contoh';
    process.env.GOOGLE_REDIRECT_URI = 'http://localhost:4321/api/google';
    const { base, matikan } = await nyalakan();
    try {
        const mulai = await fetch(base + '/api/google?mulai&lang=ms', { redirect: 'manual' });
        const lokasi = new URL(mulai.headers.get('location'));
        assert.equal(lokasi.origin, 'https://accounts.google.com');
        assert.equal(lokasi.searchParams.get('redirect_uri'), process.env.GOOGLE_REDIRECT_URI);
        const cookie = mulai.headers.get('set-cookie');
        assert.match(cookie, /HttpOnly/i);
        assert.match(cookie, /SameSite=Lax/i);
        const tolak = await fetch(base + '/api/google?code=contoh&state=salah', {
            redirect: 'manual', headers: { cookie: cookie.split(';')[0] },
        });
        assert.equal(tolak.headers.get('location'), '/ms#gagal-masuk');
        const { initializeApp } = await import('firebase-admin/app');
        const { getFirestore } = await import('firebase-admin/firestore');
        const db = getFirestore(initializeApp({ projectId: 'demo-uji-' + new URL(base).port }, 'uji-api-akun'));
        const token = await masuk(db, 'uji-http'), url = base + '/api/akun';
        const headers = { cookie: 'kampung=' + token, 'content-type': 'application/json', 'x-kampung': 'profil' };
        const post = data => fetch(url, { method: 'POST', headers, body: JSON.stringify(data) });
        assert.equal((await (await fetch(url)).json()).profil, null);
        assert.equal((await fetch(url, { method: 'POST', headers: {cookie: headers.cookie} })).status, 403);
        const r = await post({ nama: 'Yaya', wajah: 33, main: 999 });
        assert.equal(r.status, 200);
        assert.equal(r.headers.get('cache-control'), 'no-store');
        const { profil } = await r.json();
        assert.equal(profil.nama, 'Yaya');
        assert.equal(profil.main, 0);
        const api = base + '/api/balap-karung/';
        const { run } = await (await fetch(api + 'mulai', { method: 'POST' })).json();
        await new Promise(ok => setTimeout(ok, 500));
        const skor = await fetch(api + 'skor', {
            method: 'POST', headers, body: JSON.stringify({ run, name: 'Yaya', player: 'c'.repeat(32), score: 100, hits: 1, bonus: 0 }),
        });
        assert.equal(skor.status, 200);
        const hasil = await (await fetch(url, { headers })).json();
        assert.equal(hasil.profil.lencana[0], true);
        assert.equal(hasil.profil.rekor['balap-karung'], 100);
        assert.equal((await post({ keluar: true })).status, 200);
        assert.equal((await post({ nama: 'Udin', wajah: 3 })).status, 401);
        assert.equal((await (await fetch(url, { headers })).json()).profil, null);
    } finally { matikan(); }
});
