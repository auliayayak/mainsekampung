// npm run gambar : membuat versi WebP kecil dari sampul tiap game untuk halaman depan. Dijalankan juga oleh `npm run sampul`.
// Sampul .jpg tetap dipakai untuk pratinjau link dan kartu skor.
import { stat } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import games from '../src/games.js';

const dir = join(import.meta.dirname, '../public/img'); let total = 0;
for (const slug of Object.keys(games)) for (const lebar of [640, 1200]) {
    const keluar = join(dir, `${slug}-${lebar}.webp`); await sharp(join(dir, `${slug}.jpg`)).resize(lebar).webp({ quality: 80 }).toFile(keluar);
    if (lebar === 640) total += (await stat(keluar)).size;
}
console.log(`Sampul kecil untuk ${Object.keys(games).length} game, ${Math.round(total / 1024)} KB untuk ukuran 640.`);
