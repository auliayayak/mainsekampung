import { konfigurasi, begin, selesai, namaSesi, kuki } from '../../server/google.js';
import { firestore } from '../../server/firestore.js';
import { masuk, umur } from '../../server/akun.js';
import { kode, alamat } from '../../bahasa.js';

export const prerender = false;
const arah = Location => new Response(null, { status: 303, headers: {
    Location, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer',
} });

export async function GET({ url, cookies }) {
    const p = url.searchParams;
    let lang = kode.includes(p.get('lang')) ? p.get('lang') : 'id';
    try {
        const config = konfigurasi();
        if (config) {
            const key = namaSesi(config.secure) + '-google';
            if (p.has('mulai')) {
                const { url, flow } = await begin(config, lang);
                cookies.set(key, JSON.stringify(flow), kuki(config.secure, 600));
                return arah(url);
            }
            const flow = cookies.get(key)?.json();
            cookies.delete(key, kuki(config.secure, 0));
            if (kode.includes(flow?.lang)) lang = flow.lang;
            const identitas = await selesai(config, p, flow);
            if (identitas) {
                const token = await masuk(firestore(), identitas.sub, Date.now(), identitas);
                cookies.set(namaSesi(config.secure), token, kuki(config.secure, umur));
                return arah(alamat(lang, '/') + '#profil');
            }
        }
    } catch {
        // Jangan catat kode, token, atau respons OAuth ke log.
    }
    return arah(alamat(lang, '/') + '#gagal-masuk');
}
