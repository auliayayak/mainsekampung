import games from '../games.js';

/** Semua halaman yang boleh ditemukan mesin pencari. */
export function GET({ site }) {
    const kunci = Object.keys(games), alamat = ['/', ...kunci.map(k => `/main/${k}`), ...kunci.map(k => `/cerita/${k}`)];
    return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${alamat.map(a => `<url><loc>${new URL(a, site)}</loc></url>`).join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
