// Situs hasil build lewat HTTP: halaman, alamat API, dan batas permintaan.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { after, before, test } from 'node:test';
import games from '../../src/games.js';
import { nyalakan } from '../js/server.mjs';

let situs; before(async () => { situs = await nyalakan(); }); after(() => situs.matikan());
const ambil = (alamat, opsi) => fetch(situs.base + alamat, opsi), kirim = (alamat, isi) => ambil(alamat, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: typeof isi === 'string' ? isi : JSON.stringify(isi) });

test('tiap game punya halaman, sampul, dan batas skor', async () => {
    const papan = await (await ambil('/api/papan')).json(); assert.deepEqual(Object.keys(papan), Object.keys(games));
    for (const [slug, game] of Object.entries(games)) {
        const r = await ambil(`/main/${slug}`); assert.equal(r.status, 200); const isi = await r.text(); assert.ok(isi.includes(`<h1`) && isi.includes(game.name) && isi.includes(`img/${slug}.jpg`), slug);
        for (const f of ['.jpg', '-640.webp', '-1200.webp']) assert.ok(existsSync(`public/img/${slug}${f}`), slug + f); for (const k of ['hit', 'bonus', 'max_hits', 'seconds_per_hit']) assert.equal(typeof game.limits[k], 'number', `${slug}: ${k}`);
    }
});

test('alamat yang salah mendapat halaman berbahasa Indonesia', async () => {
    for (const alamat of ['/tidak-ada', '/main/tidak-ada']) { const r = await ambil(alamat); assert.equal(r.status, 404); assert.match(await r.text(), /Halaman ini tidak ada[\s\S]*Pilih game/); }
    for (const game of ['tidak-ada', 'constructor']) assert.equal((await ambil(`/api/${game}/mulai`, { method: 'POST' })).status, 404);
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
