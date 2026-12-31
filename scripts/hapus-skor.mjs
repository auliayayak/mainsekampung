// npm run skor:hapus -- "Nama" : menghapus semua skor dengan nama itu dari papan skor.
import { createInterface } from 'node:readline/promises';
import { firestore } from '../src/server/firestore.js';
import { hapusNama } from '../src/server/papan.js';

const nama = process.argv[2];
if (!nama) { console.error('Tulis namanya persis seperti di papan skor: npm run skor:hapus -- "Nama"'); process.exit(1); }
const tanya = createInterface({ input: process.stdin, output: process.stdout }), jawab = await tanya.question(`Hapus semua skor milik "${nama}"? (y/t) `); tanya.close();
if (!/^y/i.test(jawab)) process.exit(0);
const jumlah = await hapusNama(firestore(), nama);
console.log(jumlah ? `${jumlah} skor dihapus. Halaman depan ikut berubah paling lama beberapa menit lagi.` : 'Tidak ada skor dengan nama itu.');
process.exit(jumlah ? 0 : 1);
