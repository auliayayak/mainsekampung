import { jawab, rute } from '../../../server/api.js';
import { firestore, kunciTiket } from '../../../server/firestore.js';
import { pengguna } from '../../../server/akun.js';
import { tokenSesi } from '../../../server/google.js';
import { kirim } from '../../../server/papan.js';

export const prerender = false;
export const POST = rute('skor', async (game, request, cookies) => {
    const db = firestore(), token = tokenSesi(cookies);
    const akun = token ? await pengguna(db, token) : null;
    return jawab(await kirim(db, kunciTiket(), game, await request.json().catch(() => null), Date.now(), akun));
});
