import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

/** Alamat berkas di public/ dengan sidik isinya, supaya browser mengambil ulang setelah berkasnya berubah. */
export const berkas = nama => `/${nama}?v=${createHash('sha256').update(readFileSync(`public/${nama}`)).digest('hex').slice(0, 8)}`;
