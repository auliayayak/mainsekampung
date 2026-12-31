import { jawab, rute } from '../../server/api.js';
import { firestore } from '../../server/firestore.js';
import { bacaPapan } from '../../server/papan.js';

export const prerender = false;
// Disimpan CDN Vercel selama satu menit, supaya jatah baca Firestore tidak habis oleh pengunjung halaman depan.
// CDN menganggap `?x=1` alamat baru, jadi alamat dengan tambahan diarahkan balik tanpa menyentuh Firestore.
export const GET = rute('papan', async (_, request) => new URL(request.url).search
    ? new Response(null, { status: 308, headers: { Location: '/api/papan', 'Cache-Control': 'public, max-age=86400' } })
    : jawab(await bacaPapan(firestore(), Date.now()), 200, { 'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' }));
