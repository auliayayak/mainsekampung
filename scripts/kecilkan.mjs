// npm run gambar : membuat versi WebP kecil dari sampul tiap game untuk halaman depan, dan ikon dari img/ikon.svg. Dijalankan juga oleh `npm run sampul`.
// Sampul .jpg tetap dipakai untuk pratinjau link dan kartu skor.
import { readFile, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import games from '../src/games.js';

const dir = join(import.meta.dirname, '../public/img'); let total = 0;
for (const slug of Object.keys(games)) for (const lebar of [640, 1200]) {
    const keluar = join(dir, `${slug}-${lebar}.webp`); await sharp(join(dir, `${slug}.jpg`)).resize(lebar).webp({ quality: 80 }).toFile(keluar);
    if (lebar === 640) total += (await stat(keluar)).size;
}

// Ikon untuk layar HP dan tab browser. Yang "penuh" tanpa sudut membulat, karena HP memotong bentuknya sendiri.
const svg = await readFile(join(dir, 'ikon.svg')), png = n => sharp(svg, { density: 72 * n / 64 * 1.01 }).resize(n, n).png().toBuffer();
const penuh = async (n, isi) => sharp({ create: { width: n, height: n, channels: 4, background: '#1d2359' } }).composite([{ input: await png(isi) }]).png().toBuffer();
for (const [nama, isi] of [['ikon-192', await png(192)], ['ikon-512', await png(512)], ['ikon-penuh-512', await penuh(512, 400)], ['ikon-180', await penuh(180, 180)]]) await writeFile(join(dir, `${nama}.png`), isi);
const kecil = await png(32), kepala = Buffer.alloc(22); kepala.writeUInt16LE(1, 2); kepala.writeUInt16LE(1, 4); kepala.set([32, 32, 0, 0, 1, 0, 32, 0], 6); kepala.writeUInt32LE(kecil.length, 14); kepala.writeUInt32LE(22, 18);
await writeFile(join(dir, '../favicon.ico'), Buffer.concat([kepala, kecil]));

console.log(`Sampul kecil untuk ${Object.keys(games).length} game, ${Math.round(total / 1024)} KB untuk ukuran 640.`);
