// Situs hasil build lewat HTTP: halaman, alamat API, dan batas permintaan.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { after, before, test } from 'node:test';
import games from '../../src/games.js';
import { kode, halaman } from '../../src/bahasa.js';
import { gunzipSync } from 'node:zlib';
import { nyalakan } from '../js/server.mjs';

let situs; before(async () => { situs = await nyalakan(); }); after(() => situs.matikan());
const ambil = (alamat, opsi) => fetch(situs.base + alamat, opsi), kirim = (alamat, isi) => ambil(alamat, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: typeof isi === 'string' ? isi : JSON.stringify(isi) });

test('tiap game punya halaman, sampul, dan batas skor', async () => {
    const papan = await (await ambil('/api/papan')).json(); assert.deepEqual(Object.keys(papan), Object.keys(games));
    for (const [slug, game] of Object.entries(games)) {
        const r = await ambil(`/main/${slug}`); assert.equal(r.status, 200); const isi = await r.text(); assert.ok(isi.includes(`<h1`) && isi.includes(game.name) && isi.includes(`img/${slug}.jpg`), slug);
        for (const f of ['.jpg', '-640.webp', '-1200.webp', '-448.avif', '-640.avif', '-960.avif', '-1400.avif', '-2100.avif']) assert.ok(existsSync(`public/img/${slug}${f}`), slug + f); for (const k of ['hit', 'bonus', 'max_hits', 'seconds_per_hit']) assert.equal(typeof game.limits[k], 'number', `${slug}: ${k}`);
    }
});

test('alamat yang salah mendapat halaman berbahasa Indonesia', async () => {
    for (const alamat of ['/tidak-ada', '/main/tidak-ada']) { const r = await ambil(alamat); assert.equal(r.status, 404); assert.match(await r.text(), /Halaman ini tidak ada[\s\S]*Pilih game/); }
    for (const game of ['tidak-ada', 'constructor']) assert.equal((await ambil(`/api/${game}/mulai`, { method: 'POST' })).status, 404);
});

test('mesin pencari menemukan semua halaman', async () => {
    const peta = await (await ambil('/sitemap.xml')).text(), alamat = [...peta.matchAll(/<loc>([^<]+)</g)].map(m => new URL(m[1]).pathname); assert.equal(alamat.length, kode.length * (1 + 2 * Object.keys(games).length));
    for (const a of alamat) { const r = await ambil(a), isi = await r.text(); assert.equal(r.status, 200, a); assert.equal(new URL(isi.match(/rel="canonical" href="([^"]+)"/)[1]).pathname, a); assert.ok(!isi.includes('noindex')); if (!a.includes('/cerita/')) assert.ok(JSON.parse(isi.match(/ld\+json">([^<]+)</)[1])['@type'], a); }
    assert.match(await (await ambil('/robots.txt')).text(), /Sitemap: http.*\/sitemap\.xml/); assert.match(await (await ambil('/tidak-ada')).text(), /noindex/); assert.ok((await (await ambil('/favicon.ico')).arrayBuffer()).byteLength > 500);
});

test('kode bahasa, tautan alternatif dan pemasangan sesuai dengan alamat pilihan', async () => {
    for (const lang of kode) {
        const awal = lang === 'id' ? '' : '/' + lang;
        const page = await (await ambil(awal + '/main/ulur-tarik')).text();
        assert.ok(page.includes(`<html lang="${lang}"`));
        for (const other of [...kode, 'x-default']) {
            const match = page.match(new RegExp(`hreflang="${other}" href="([^"]+)"`));
            assert.ok(match, other);
            assert.equal(new URL(match[1]).pathname, (['id','x-default'].includes(other) ? '' : '/' + other) + '/main/ulur-tarik');
        }
        const manifest = await (await ambil(awal + '/manifest.webmanifest')).json();
        assert.equal(manifest.lang, lang);
        assert.equal(manifest.start_url, awal || '/');
        assert.equal(manifest.id, '/');
    }
});

test('daftar simpanan tanpa internet hanya memuat berkas yang ada', async () => {
    const isi = JSON.parse(gunzipSync(await (await ambil('/halaman.bin')).arrayBuffer()));
    assert.deepEqual(isi.map(([path]) => path), halaman);
    for (const [path, html] of isi) assert.equal(html, await (await ambil(path)).text(), path);
    const kode = await (await ambil('/sw.js')).text(), daftar = JSON.parse(kode.match(/ISI = (\[.*?\]);/)[1]); let berat = 0; assert.ok(daftar.length > 60);
    for (const a of daftar) { const r = await ambil(a); assert.equal(r.status, 200, a); assert.ok(!r.redirected, a); berat += (await r.arrayBuffer()).byteLength; } assert.ok(berat < 1.65e6, `${Math.round(berat / 1024)} KB`);
    const manifes = await (await ambil('/manifest.webmanifest')).json(); for (const i of manifes.icons) assert.equal((await ambil(i.src)).status, 200, i.src);
});

test('hitungan main dijawab kosong, hanya untuk game yang ada', async () => {
    assert.equal((await kirim('/api/kelereng/main', {})).status, 204); assert.equal((await kirim('/api/tidak-ada/main', {})).status, 404);
});

test('tambahan di alamat papan tidak bisa melewati cache', async () => {
    const r = await ambil('/api/papan?x=1', { redirect: 'manual' }); assert.equal(r.status, 308); assert.equal(r.headers.get('location'), '/api/papan'); assert.match((await ambil('/api/papan')).headers.get('cache-control'), /s-maxage=60/);
});

test('kiriman yang rusak ditolak dengan rapi', async () => {
    for (const isi of ['bukan json', 'null', '{}']) { const r = await kirim('/api/ulur-tarik/skor', isi); assert.equal(r.status, 422); assert.equal(typeof (await r.json()).message, 'string'); }
});

test('banyak pemain bisa berbagi satu alamat internet, dan jatah tiap jenis permintaan terpisah', async () => {
    const mulai = async () => (await ambil('/api/ulur-tarik/mulai', { method: 'POST' })); const { run } = await (await mulai()).json();
    const sisa = 60 - new Date().getSeconds(); if (sisa < 12) await new Promise(r => setTimeout(r, sisa * 1000 + 100)); // jatah dihitung per menit jam
    const status = []; for (let i = 0; i < 6; i++) status.push(...await Promise.all(Array.from({ length: 41 }, async () => (await mulai()).status)));
    assert.ok(status.filter(s => s === 201).length >= 200); assert.equal(status.at(-1), 429);
    await new Promise(r => setTimeout(r, 1500));
    const r = await kirim('/api/ulur-tarik/skor', { run, player: 'a'.repeat(32), name: 'Budi', score: 100, hits: 1, bonus: 0 }); assert.equal(r.status, 200, await r.clone().text()); assert.equal((await r.json()).rank, 1);
});
