// Supaya situs bisa dipasang di layar HP seperti aplikasi.
const isi = {
    id: '/', name: 'Main Sekampung', short_name: 'Sekampung', description: 'Game kampung gratis, tanpa akun dan tanpa iklan.', lang: 'id', start_url: '/', scope: '/', display: 'standalone', background_color: '#1d2359', theme_color: '#1d2359', categories: ['games'],
    icons: [
        { src: '/img/ikon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/img/ikon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/img/ikon-penuh-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
};
export const GET = () => new Response(JSON.stringify(isi), { headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' } });
