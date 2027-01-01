import { OAuth2Client, CodeChallengeMethod } from 'google-auth-library';
import { randomBytes } from 'node:crypto';
import { getAuth } from 'firebase-admin/auth';
import { aplikasi } from './firestore.js';

const google = 'google.com';

async function identitas(key, metode, isi) {
    const url = new URL('https://identitytoolkit.googleapis.com/v1/accounts:' + metode);
    url.searchParams.set('key', key);
    const res = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isi), redirect: 'error', signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error('Firebase Authentication tidak menerima permintaan.');
    return res.json();
}

export function konfigurasi(env = process.env) {
    const { GOOGLE_CLIENT_ID: id, GOOGLE_CLIENT_SECRET: secret, GOOGLE_REDIRECT_URI: uri } = env;
    const key = env.FIREBASE_WEB_API_KEY?.trim();
    if (!URL.canParse(uri) || (!key && (!id || !secret))) return null;
    const u = new URL(uri);
    const lokal = u.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(u.hostname);
    if (u.pathname !== '/api/google' || u.search || u.hash || u.username || u.password ||
        (u.protocol !== 'https:' && !lokal)) return null;
    // Firebase mengelola klien OAuth Google. Jangan jatuh kembali ke OAuth lama jika login gagal.
    if (key) return {
        uri: u.href, secure: !lokal, firebase: (metode, isi) => identitas(key, metode, isi),
        verifikasi: token => getAuth(aplikasi()).verifyIdToken(token, true),
    };
    return { client: new OAuth2Client(id, secret, uri), id, secure: u.protocol === 'https:' };
}

const acak = () => randomBytes(32).toString('base64url');
export async function begin({ client, firebase, uri }, lang) {
    if (firebase) {
        // Kode harus kembali ke server dalam query URL.
        const { authUri, sessionId } = await firebase('createAuthUri', {
            providerId: google, continueUri: uri, authFlowType: 'CODE_FLOW', oauthScope: 'openid email',
            customParameter: { prompt: 'select_account' },
        });
        const url = new URL(authUri), state = url.searchParams.get('state');
        if (url.origin !== 'https://accounts.google.com' || !sessionId || !state ||
            url.searchParams.get('response_type') !== 'code') throw new Error('Pengalihan Google tidak sah.');
        return { url: url.href, flow: { state, sessionId, lang } };
    }
    const state = acak(), nonce = acak();
    const { codeVerifier, codeChallenge } = await client.generateCodeVerifierAsync();
    const url = client.generateAuthUrl({
        scope: ['openid'], state, nonce, prompt: 'select_account',
        code_challenge: codeChallenge, code_challenge_method: CodeChallengeMethod.S256,
    });
    return { url, flow: { state, nonce, codeVerifier, lang } };
}

export async function selesai({ client, id, firebase, uri, verifikasi }, params, flow) {
    const code = params.get('code');
    if (!code || !flow?.state || params.get('state') !== flow.state || params.has('error') ||
        params.getAll('state').length !== 1 || params.getAll('code').length !== 1) return null;
    if (firebase) {
        if (!flow.sessionId) return null;
        const callback = new URL(uri);
        callback.search = new URLSearchParams({ code, state: flow.state }).toString();
        const hasil = await firebase('signInWithIdp', {
            requestUri: callback.href, sessionId: flow.sessionId, returnSecureToken: true,
        });
        if (!hasil.idToken || hasil.needConfirmation || hasil.providerId !== google) return null;
        const token = await verifikasi(hasil.idToken);
        const ids = token.firebase?.identities?.[google];
        if (!token.uid || token.uid !== hasil.localId || token.firebase?.sign_in_provider !== google ||
            !Array.isArray(ids) || ids.length !== 1 || typeof ids[0] !== 'string' || !ids[0] ||
            !Number.isSafeInteger(token.auth_time)) return null;
        return { sub: ids[0], uid: token.uid, authTime: token.auth_time };
    }
    if (!flow.nonce || !flow.codeVerifier) return null;
    const { tokens } = await client.getToken({ code, codeVerifier: flow.codeVerifier });
    const ticket = await client.verifyIdToken({ idToken: tokens.id_token, audience: id });
    const payload = ticket.getPayload();
    if (!payload?.sub || payload.nonce !== flow.nonce) return null;
    return { sub: payload.sub };
}

export const kuki = (secure, maxAge) => ({ httpOnly: true, sameSite: 'lax', secure, path: '/', maxAge });
export const namaSesi = secure => secure ? '__Host-kampung' : 'kampung';
export const tokenSesi = cookies => cookies.get(namaSesi(!!konfigurasi()?.secure))?.value;
