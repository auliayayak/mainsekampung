import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '../..'), masuk = join(root, 'dist/server/entry.mjs');

/** Menyalakan situs hasil build di porta acak. Tiap pemanggil mendapat basis data tiruan sendiri. */
export async function nyalakan({ papan = true } = {}) {
    if (!existsSync(masuk)) throw new Error('Jalankan `npm run build` dulu.');
    if (papan && !process.env.FIRESTORE_EMULATOR_HOST) throw new Error('Butuh emulator Firestore: node scripts/emulator.mjs <perintah>');
    const port = 8400 + Math.floor(Math.random() * 1500), base = `http://127.0.0.1:${port}`;
    const server = spawn(process.execPath, [masuk], { cwd: root, env: { ...process.env, HOST: '127.0.0.1', PORT: port, GCLOUD_PROJECT: `demo-uji-${port}` }, stdio: ['ignore', 'ignore', 'inherit'] });
    for (let i = 0; i < 100; i++) { try { await fetch(base + '/robots.txt'); return { base, matikan: () => server.kill() }; } catch { await new Promise(r => setTimeout(r, 100)); } }
    server.kill(); throw new Error('Server uji tidak menyala.');
}
