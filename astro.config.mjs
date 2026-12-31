import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import vercel from '@astrojs/vercel';

const { SITE_URL, VERCEL, VERCEL_PROJECT_PRODUCTION_URL } = process.env;

// Semua halaman dibuat saat build. Hanya alamat di src/pages/api yang berjalan di server.
export default defineConfig({
    site: SITE_URL ?? (VERCEL_PROJECT_PRODUCTION_URL ? `https://${VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:4321'),
    trailingSlash: 'never',
    compressHTML: true,
    devToolbar: { enabled: false },
    adapter: VERCEL ? vercel() : node({ mode: 'standalone' }), // di laptop: `npm run build` lalu `npm start`
});
