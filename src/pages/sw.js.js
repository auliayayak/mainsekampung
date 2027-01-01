// Service worker: menyimpan semua game di HP pemain supaya bisa dimainkan tanpa internet.
// Daftarnya disusun saat build. Kalau ada berkas yang berubah, sidiknya berubah dan browser menyimpan ulang yang berubah saja.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import games from '../games.js';
import { kode as bahasa, halaman, alamat as rute } from '../bahasa.js';
import { berkas } from '../versi.js';

const kunci = Object.keys(games);
const terjemahan = Object.fromEntries(bahasa.slice(1).map(k => [k, halaman.map(path => rute(k, path))]));
const tetap = ['/img/ikon.svg', '/fonts/chango.woff2', '/fonts/gabarito.woff2'];
const isi = folder => readdirSync(`public/${folder}`).filter(f => /\.(js|css)$/.test(f)).map(f => `${folder}/${f}`);
const bersidik = ['img/langit-bahasa.svg', ...['css', 'js', 'inti', ...kunci].flatMap(isi), ...kunci.map(k => `img/${k}-640.avif`)].map(berkas);

const sumber = folder => readdirSync(folder, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => `${f.parentPath}/${f.name}`).sort();
const sidik = createHash('sha256').update(bersidik.join()); for (const f of [...tetap.map(t => `public${t}`), ...sumber('src')]) sidik.update(readFileSync(f));

const kode = `const SIMPANAN = 'sekampung-${sidik.digest('hex').slice(0, 10)}', ISI = ${JSON.stringify(['/halaman.bin', ...tetap, ...bersidik])};
// Hanya simpan halaman tambahan untuk bahasa yang dipakai. Aset dan logika game dipakai bersama.
const bahasa = ${JSON.stringify(terjemahan)};
const halamanUtama = ${JSON.stringify(halaman)};
async function pasangHalaman(c) {
  try {
    const r = await fetch('/halaman.bin', { cache: 'no-store' });
    const isi = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json();
    if (isi.length !== halamanUtama.length || isi.some(([path, html], i) => path !== halamanUtama[i] || !html)) throw Error();
    await Promise.all(isi.map(([path, html]) => c.put(path, new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))));
  } catch {
    // Saat pengembangan dan di browser lama, simpan halaman satu per satu.
    await c.addAll(halamanUtama);
  }
}
const menunggu = new Map();
async function simpanBahasa(k) {
  const c = await caches.open(SIMPANAN);
  if (!await c.match(bahasa[k][0])) await c.addAll(bahasa[k]);
}
self.addEventListener('message', e => {
  const k = e.data?.bahasa;
  if (!Object.hasOwn(bahasa, k)) return;
  if (!menunggu.has(k)) menunggu.set(k, simpanBahasa(k).finally(() => menunggu.delete(k)));
  e.waitUntil(menunggu.get(k));
});
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(SIMPANAN), baru = [];
  for (const u of ISI) { if (u === '/halaman.bin') continue; const lama = u.includes('?v=') && await caches.match(u); if (lama) await c.put(u, lama); else baru.push(u); }
  await Promise.all([c.addAll(baru), pasangHalaman(c)]); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('sekampung-') && n !== SIMPANAN).map(n => caches.delete(n))))));

// Halaman: dari internet dulu supaya selalu terbaru; kalau tidak ada jawaban dalam empat detik, dari simpanan.
async function halaman(r) {
  const alamat = new URL(r.url).pathname.replace(/(.)\\/$/, '$1'), simpan = await caches.match(alamat), jaringan = fetch(r);
  if (!simpan) return jaringan.catch(async () => {
    const path = alamat.replace(/^\\/(en|ms|jv|su)(?=\\/|$)/, '') || '/';
    return (await caches.match(path)) || (await caches.match('/')) || Response.error();
  });
  return Promise.race([jaringan, new Promise(ok => setTimeout(ok, 4000, simpan))]).catch(() => simpan);
}
// Berkas: dari simpanan dulu, karena alamatnya berubah kalau isinya berubah.
async function berkas(r) {
  const ada = await caches.match(r); if (ada) return ada;
  try {
    const j = await fetch(r); if (j.ok && r.url.includes('-640.webp')) { const c = j.clone(); caches.open(SIMPANAN).then(s => s.put(r, c)).catch(() => {}); } // browser tanpa AVIF: sampulnya disimpan saat dilihat
    return j;
  } catch (e) { const kecil = await caches.match(r.url.replace(/-\\d+\\.(avif|webp)/, '-640.$1'), { ignoreSearch: true }); if (kecil) return kecil; throw e; } // tanpa internet: ukuran apa pun diganti yang tersimpan
}
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(r.mode === 'navigate' ? halaman(r) : berkas(r));
});
`;
export const GET = () => new Response(kode, { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
