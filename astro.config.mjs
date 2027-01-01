import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import vercel from '@astrojs/vercel';
import { readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { halaman } from './src/bahasa.js';

const { SITE_URL, VERCEL, VERCEL_PROJECT_PRODUCTION_URL } = process.env;

// Semua halaman dibuat saat build. Hanya alamat di src/pages/api yang berjalan di server.
export default defineConfig({
    site: SITE_URL ?? (VERCEL_PROJECT_PRODUCTION_URL ? `https://${VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:4321'),
    trailingSlash: 'never',
    compressHTML: true,
    // Menu dan navigasi yang sama di 45 halaman cukup diunduh sekali saat memasang game.
    integrations: [{
        name: 'halaman-luring',
        hooks: {
            'astro:build:generated': async ({ dir }) => {
                const isi = await Promise.all(halaman.map(async path => {
                    const file = path === '/' ? 'index.html' : path.slice(1) + '/index.html';
                    return [path, await readFile(new URL(file, dir), 'utf8')];
                }));
                await writeFile(new URL('halaman.bin', dir), gzipSync(JSON.stringify(isi), { level: 9 }));
            },
        },
    }],
    devToolbar: { enabled: false },
    adapter: VERCEL ? vercel() : node({ mode: 'standalone' }), // di laptop: `npm run build` lalu `npm start`
});
