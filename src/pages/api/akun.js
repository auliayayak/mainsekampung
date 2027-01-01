import { jawab } from '../../server/api.js';
import { firestore } from '../../server/firestore.js';
import { keluar, pengguna, profil, ubah, sinkron } from '../../server/akun.js';
import { konfigurasi, kuki, namaSesi, tokenSesi } from '../../server/google.js';
import { Tolak } from '../../server/papan.js';

export const prerender = false;
const gagal = () => jawab({}, 503);
export async function GET({ cookies }) {
    try {
        const token = tokenSesi(cookies), ref = token && await pengguna(firestore(), token);
        return jawab({ google: !!konfigurasi(), profil: ref ? profil((await ref.get()).data(), ref.id) : null });
    } catch { return gagal(); }
}

export async function POST({ cookies, request }) {
    if (request.headers.get('x-kampung') !== 'profil' || request.headers.get('content-type') !== 'application/json') return jawab({}, 403);
    try {
        const token = tokenSesi(cookies);
        if (!token) return jawab({}, 401);
        const data = await request.json().catch(() => null);
        if (data?.keluar) {
            await keluar(firestore(), token);
            const secure = !!konfigurasi()?.secure;
            cookies.delete(namaSesi(secure), kuki(secure, 0));
            return jawab({ profil: null });
        }
        const ref = await pengguna(firestore(), token);
        if (!ref) return jawab({}, 401);
        if (data?.aksi === 'sinkron') return jawab({ profil: await sinkron(ref, data) });
        await ubah(ref, data);
        return jawab({ profil: profil((await ref.get()).data(), ref.id) });
    } catch (e) { return e instanceof Tolak ? jawab(e.isi, e.status) : gagal(); }
}
