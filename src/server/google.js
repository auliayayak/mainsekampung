import { OAuth2Client, CodeChallengeMethod } from 'google-auth-library';
import { randomBytes } from 'node:crypto';

export function konfigurasi(env = process.env) {
    const { GOOGLE_CLIENT_ID: id, GOOGLE_CLIENT_SECRET: secret, GOOGLE_REDIRECT_URI: uri } = env;
    if (!id || !secret || !uri) return null;
    const u = new URL(uri);
    if (u.pathname !== '/api/google' || u.search || u.hash ||
        (u.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(u.hostname))) return null;
    return { client: new OAuth2Client(id, secret, uri), id, secure: u.protocol === 'https:' };
}

const acak = () => randomBytes(32).toString('base64url');
export async function begin({ client }, lang) {
    const state = acak(), nonce = acak();
    const { codeVerifier, codeChallenge } = await client.generateCodeVerifierAsync();
    const url = client.generateAuthUrl({
        scope: ['openid'], state, nonce, prompt: 'select_account',
        code_challenge: codeChallenge, code_challenge_method: CodeChallengeMethod.S256,
    });
    return { url, flow: { state, nonce, codeVerifier, lang } };
}

export async function selesai({ client, id }, params, flow) {
    const code = params.get('code');
    if (!code || !flow?.state || !flow.nonce || !flow.codeVerifier || params.get('state') !== flow.state) return null;
    const { tokens } = await client.getToken({ code, codeVerifier: flow.codeVerifier });
    const ticket = await client.verifyIdToken({ idToken: tokens.id_token, audience: id });
    const payload = ticket.getPayload();
    if (!payload?.sub || payload.nonce !== flow.nonce) return null;
    return payload.sub;
}

export const kuki = (secure, maxAge) => ({ httpOnly: true, sameSite: 'lax', secure, path: '/', maxAge });
export const namaSesi = secure => secure ? '__Host-kampung' : 'kampung';
export const tokenSesi = cookies => cookies.get(namaSesi(process.env.GOOGLE_REDIRECT_URI?.startsWith('https:')))?.value;
