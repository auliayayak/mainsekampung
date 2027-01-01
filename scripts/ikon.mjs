// npm run ikon : membuat ikon untuk layar HP dan tab browser dari img/ikon.svg.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const dir = join(import.meta.dirname, '../public/img'), ringkas = b => sharp(b).png({ palette: true, quality: 95, effort: 10 }).toBuffer();

// Yang "penuh" tanpa sudut membulat, karena HP memotong bentuknya sendiri.
const svg = await readFile(join(dir, 'ikon.svg')), png = n => sharp(svg, { density: 72 * n / 64 * 1.01 }).resize(n, n).png().toBuffer();
const penuh = async (n, isi) => sharp({ create: { width: n, height: n, channels: 4, background: '#1d2359' } }).composite([{ input: await png(isi) }]).png().toBuffer();
for (const [nama, isi] of [['ikon-192', await png(192)], ['ikon-512', await png(512)], ['ikon-penuh-512', await penuh(512, 400)], ['ikon-180', await penuh(180, 180)]]) await writeFile(join(dir, `${nama}.png`), await ringkas(isi));
const kecil = await png(32), kepala = Buffer.alloc(22); kepala.writeUInt16LE(1, 2); kepala.writeUInt16LE(1, 4); kepala.set([32, 32, 0, 0, 1, 0, 32, 0], 6); kepala.writeUInt32LE(kecil.length, 14); kepala.writeUInt32LE(22, 18);
await writeFile(join(dir, '../favicon.ico'), Buffer.concat([kepala, kecil]));
