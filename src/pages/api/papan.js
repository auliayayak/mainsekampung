import { jawab, rute } from '../../server/api.js';
import { firestore } from '../../server/firestore.js';
import { semuaPapan } from '../../server/papan.js';

export const prerender = false;
// Disimpan CDN Vercel selama satu menit, supaya jatah baca Firestore tidak habis oleh pengunjung halaman depan.
export const GET = rute('papan', async () => jawab(await semuaPapan(firestore(), Date.now()), 200, { 'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' }));
