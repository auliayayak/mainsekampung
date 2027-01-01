import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getAuth } from 'firebase-admin/auth';
import { aplikasi, firestore } from '../../src/server/firestore.js';
import { konfigurasi, begin, selesai } from '../../src/server/google.js';
import { masuk, pengguna, ubah } from '../../src/server/akun.js';

const uri = 'https://contoh.test/api/google';
const env = { FIREBASE_WEB_API_KEY: 'kunci-uji', GOOGLE_REDIRECT_URI: uri };
const flow = { sessionId: 'sesi', state: 'acak', lang: 'id' };
const params = new URLSearchParams('code=kode&state=acak&lang=en');

test('Firebase mengikat kode ke sesi dan hanya menerima identitas Google terverifikasi', async () => {
    assert.equal(konfigurasi({ FIREBASE_WEB_API_KEY: 'contoh' }), null);
    assert.equal(konfigurasi({ ...env, GOOGLE_REDIRECT_URI: 'http://contoh.test/api/google' }), null);
    const config = konfigurasi({ ...env, GOOGLE_CLIENT_ID: 'lama', GOOGLE_CLIENT_SECRET: 'lama' });
    assert.ok(!config.client && config.secure);
    let ditukar = 0;
    const authUri = 'https://accounts.google.com/o/oauth2/v2/auth?response_type=code&state=acak';
    config.firebase = async (metode, isi) => {
        if (metode === 'createAuthUri') {
            assert.equal(isi.continueUri, uri);
            assert.equal(isi.providerId, 'google.com');
            assert.equal(isi.authFlowType, 'CODE_FLOW');
            assert.equal(isi.oauthScope, 'openid email');
            return { authUri, sessionId: flow.sessionId };
        }
        ditukar++;
        assert.equal(metode, 'signInWithIdp');
        assert.deepEqual(isi, { sessionId: 'sesi', requestUri: uri + '?code=kode&state=acak', returnSecureToken: true });
        return { localId: 'warga', providerId: 'google.com', idToken: 'ID' };
    };
    assert.deepEqual(await begin(config, 'id'), { url: authUri, flow });
    for (const q of ['state=lain&code=x', 'state=acak&code=x&code=y', 'state=acak&code=x&state=z', 'state=acak&code=x&error=ditolak']) {
        assert.equal(await selesai(config, new URLSearchParams(q), flow), null);
    }
    assert.equal(await selesai(config, params, { state: 'acak' }), null);
    assert.equal(ditukar, 0);
    const token = { uid: 'warga', auth_time: 123, firebase: {
        sign_in_provider: 'google.com', identities: { 'google.com': ['sub-lama'] },
    } };
    config.verifikasi = async id => { assert.equal(id, 'ID'); return token; };
    assert.deepEqual(await selesai(config, params, flow), { sub: 'sub-lama', uid: 'warga', authTime: 123 });
    token.uid = 'lain';
    assert.equal(await selesai(config, params, flow), null);
    token.uid = 'warga';
    token.firebase.sign_in_provider = 'password';
    assert.equal(await selesai(config, params, flow), null);
    token.firebase.sign_in_provider = 'google.com';
    token.firebase.identities = {};
    assert.equal(await selesai(config, params, flow), null);
    config.firebase = async () => { throw new Error('gagal'); };
    await assert.rejects(begin(config, 'id'), /gagal/);
});

test('Firebase mempertahankan profil Google lama dan memblokir sesi akun nonaktif', {
    skip: !process.env.FIREBASE_AUTH_EMULATOR_HOST || !process.env.FIRESTORE_EMULATOR_HOST,
}, async () => {
    const sub = '1234567890', db = firestore();
    delete process.env.FIREBASE_WEB_API_KEY;
    const lama = await masuk(db, sub), ref = await pengguna(db, lama);
    await ubah(ref, { nama: 'Rina', wajah: 31 });
    await ref.update({ main: 12, rekor: { balap: 27 }, bintang: { balap: [3, 0, 0, 0, 0, 0, 0] } });
    const profil = (await ref.get()).data();
    process.env.FIREBASE_WEB_API_KEY = env.FIREBASE_WEB_API_KEY;
    assert.equal(await pengguna(db, lama), null);
    const config = konfigurasi(env);
    // Emulator menerima token Google tiruan sebagai pengganti pengalihan ke Google.
    config.firebase = async metode => {
        assert.equal(metode, 'signInWithIdp');
        const host = process.env.FIREBASE_AUTH_EMULATOR_HOST;
        const postBody = new URLSearchParams({
            providerId: 'google.com',
            id_token: JSON.stringify({ sub, email: 'rina@example.test', email_verified: true }),
        }).toString();
        const res = await fetch('http://' + host + '/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=fake', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ requestUri: 'http://localhost', postBody, returnSecureToken: true }),
        });
        assert.equal(res.status, 200);
        return res.json();
    };
    const id = await selesai(config, params, flow);
    assert.equal(id.sub, sub);
    const sesi = await masuk(db, id.sub, Date.now(), id);
    const baru = await pengguna(db, sesi);
    assert.equal(baru.id, ref.id);
    assert.deepEqual((await baru.get()).data(), profil);
    await getAuth(aplikasi()).updateUser(id.uid, { disabled: true });
    assert.equal(await pengguna(db, sesi), null);
});
