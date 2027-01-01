// Aturan Perahu Kertas: riak, gerbang, rintangan, tikungan, pandangan, dan papan tombol.
const { test } = require('node:test'), assert = require('node:assert/strict');
const { load } = require('./main.cjs');
const { Sim, Alat } = load('perahu-kertas');
const lama = (g, s) => { for (let i = 0; i < s * 60; i++) g.step(Alat.STEP); };
const ada = (g, type) => g.events.filter(e => e.type === type);
/** Selokan lurus tanpa isi, supaya tiap uji menaruh bendanya sendiri. */
const mulai = (day = 0) => { const g = new Sim.Game({ day, seed: 5 }); g.susun = () => {}; return g; };
const gerbang = (d, u = 0, w = 110) => ({ jenis: 'gerbang', d, u, w, nomor: 0 });

test('riak mendorong perahu menjauh, dan yang dekat lebih kuat', () => {
  const geser = n => { const g = mulai(); g.ciprat(n, 0); lama(g, 0.6); return g.me.u; };
  assert.ok(geser(80) < -60); assert.ok(geser(-80) > 60); assert.ok(geser(80) < geser(220)); assert.ok(geser(220) < -10); assert.equal(geser(Sim.JANGKAU + 20), 0);
});
test('mengetuk di belakang atau tepat di perahu mempercepat, di depan mengerem', () => {
  const laju = d => { const g = mulai(); g.ciprat(0, d); lama(g, 0.25); return g.me.vd; }, biasa = mulai().arus;
  assert.ok(laju(-90) > biasa + 100); assert.ok(laju(0) > biasa + 100); assert.ok(laju(120) < biasa - 50);
});
test('mengetuk bertubi-tubi dibatasi, dan laju perahu ada batasnya', () => {
  const g = mulai(); let n = 0; for (let i = 0; i < 180; i++) { if (g.ciprat(0, g.me.d - 20)) n++; g.step(Alat.STEP); assert.ok(g.me.vd <= Sim.MAKS); } assert.ok(n <= 24, String(n));
});
test('gerbang memberi poin yang naik selama beruntun, kelewatan hanya memutus hitungan', () => {
  const g = mulai(); g.benda = [gerbang(100), gerbang(200), gerbang(300, 250, 50), gerbang(400)]; lama(g, 2.2);
  assert.deepEqual([g.hits, g.score, g.lives], [3, 320, 3]); assert.equal(ada(g, 'lolos').length, 1); assert.equal(g.combo, 1);
});
test('batu mengurangi satu nyawa, lalu perahu baru turun di tempat lega dan kebal sebentar', () => {
  const g = mulai(), batu = { jenis: 'batu', u: 0, d: 150, r: 50, s: 0 }; g.benda = [batu]; lama(g, 1); assert.deepEqual([g.lives, g.fase, ada(g, 'karam')[0].why], [2, 'karam', 'batu']);
  lama(g, 0.9); assert.equal(g.fase, 'main'); assert.ok(g.me.kebal > 0); assert.ok(Math.abs(g.me.u) >= 120); lama(g, 2); assert.equal(g.lives, 2);
});
test('sandal ikut terdorong riak, dan ketukan di tengah menjauhkan keduanya', () => {
  const g = mulai(2), s = { jenis: 'sandal', u: 150, d: 20, r: 42, vu: 0, vd: 0, a: 0, s: 0 }; g.benda = [s]; g.ciprat(75, 10); lama(g, 0.4); assert.ok(s.u > 200); assert.ok(g.me.u < -60); assert.equal(g.lives, 3);
});
test('pusaran menarik perahu, dan menelannya hanya di tengah', () => {
  const g = mulai(3), b = { jenis: 'pusaran', u: 120, d: 200, r: 165, inti: 30, arah: 1 }; g.benda = [b]; lama(g, 0.8); assert.ok(g.me.u > 8);
  const h = mulai(3); h.benda = [{ ...b, u: 0 }]; lama(h, 1.2); assert.equal(h.lives, 2); assert.equal(ada(h, 'karam')[0].why, 'pusaran');
});
test('kodok memberi aba-aba sebelum lompat, lalu riaknya mendorong tanpa mengurangi nyawa', () => {
  const g = mulai(4), k = { jenis: 'kodok', sisi: 1, u: 258, dari: 258, ke: 90, d: 330, t: 0, fase: 'duduk' }; g.level.belok = 0; g.benda = [k]; lama(g, 0.3); assert.equal(k.fase, 'ancang'); assert.equal(g.riak.length, 0);
  lama(g, 1); assert.equal(k.fase, 'pergi'); assert.equal(ada(g, 'cebur').length, 1); assert.ok(g.me.vu < -20); assert.equal(g.lives, 3);
});
test('tikungan menyeret perahu ke sisi luar, dan dinding hanya memantulkan', () => {
  const g = mulai(1); g.level.belok = 1.5; const arah = Math.sign(-g.lengkung(300)); lama(g, 1.6); assert.equal(Math.sign(g.me.u), arah);
  const h = mulai(); h.me.vu = 460; h.me.u = 100; lama(h, 1.5); assert.equal(h.lives, 3); assert.ok(Math.abs(h.me.u) <= Sim.LEBAR - 34); assert.equal(ada(h, 'tepi').length, 1);
});
test('titik layar dan titik air saling membalik, juga di tikungan', () => {
  const g = mulai(6); g.cam = 1234; for (const [u, d] of [[0, 1234], [-200, 1100], [250, 1900], [90, 2300]]) { const q = g.air(g.layar(u, d)); assert.ok(Math.abs(q.u - u) < 1e-6 && Math.abs(q.d - d) < 1e-6, `${u}, ${d}`); }
  assert.ok(Math.abs(g.air({ x: 990, y: Sim.Y }).u) <= Sim.LEBAR); assert.ok(Number.isFinite(g.air({ x: 0, y: -400 }).d));
});
test('semua rintangan menyisakan jalan selebar perahu', () => {
  for (const day of [0, 1, 2, 3, 4, 5, 6]) for (let seed = 1; seed < 40; seed++) {
    const g = new Sim.Game({ day, seed }); g.cam = 9000; g.depan = 9330; g.susun(); const batu = g.benda.filter(b => b.jenis === 'batu');
    for (const b of batu) { const baris = batu.filter(o => Math.abs(o.d - b.d) < 130).sort((p, q) => p.u - q.u); let dari = -Sim.LEBAR, lega = 0; for (const o of baris) { lega = Math.max(lega, o.u - o.r - dari); dari = o.u + o.r; } lega = Math.max(lega, Sim.LEBAR - dari); assert.ok(lega > 140, `hari ${day + 1}, bibit ${seed}: ${lega}`); }
  }
});
test('papan tombol: panah menggeser ke arahnya, menahan mengulang, dan melepas berhenti', () => {
  const g = mulai(); assert.ok(g.key('ArrowLeft', true, false)); lama(g, 0.3); assert.ok(g.me.vu < -50); lama(g, 0.5); assert.ok(ada(g, 'ciprat').length >= 2); g.key('ArrowLeft', false); const n = ada(g, 'ciprat').length; lama(g, 1); assert.equal(ada(g, 'ciprat').length, n);
  g.key('Space', true, false); lama(g, 0.25); assert.ok(g.me.vd > g.arus + 60); g.key('', false); assert.equal(g.tombol.size, 0); assert.equal(g.key('KeyQ', true), false);
});
test('jari yang ditahan terus membuat riak sampai diangkat', () => {
  const g = mulai(), p = g.layar(150, 0); g.point('down', p); lama(g, 1); const n = ada(g, 'ciprat').length; assert.ok(n >= 3); g.point('up'); lama(g, 1); assert.equal(ada(g, 'ciprat').length, n);
});
test('ngebut terus pun tidak melampaui batas server', async () => {
  const { default: config } = await import('../../src/games.js'), l = config['perahu-kertas'].limits, g = new Sim.Game({ daily: true, seed: 3 }); g.rintang = () => {};
  while (g.state === 'play') { g.me.vd = Sim.MAKS; g.me.u = g.tujuan?.u ?? 0; g.step(Alat.STEP); } assert.ok(g.hits > 90 && g.hits <= l.max_hits && g.hits * l.seconds_per_hit <= g.t, `${g.hits} dalam ${g.t}`); assert.ok(g.score <= g.hits * l.hit);
});
test('latihan: tanpa rintangan, tidak mengurangi nyawa, dan berhenti setelah satu gerbang', () => {
  const g = new Sim.Game({ day: 0, seed: 5 }); g.calm = true; g.step(Alat.STEP); assert.ok(!g.wait); assert.ok(g.benda.every(b => b.jenis === 'gerbang')); assert.equal(g.saran(), 0);
  while (!g.hits && g.t < 60) { Sim.pilot(g, Alat.STEP, Sim.SKILL.jago); g.step(Alat.STEP); } const d = g.me.d; lama(g, 1); assert.deepEqual([g.hits, g.lives, g.me.d], [1, 3, d]); g.calm = false; lama(g, 0.5); assert.ok(g.me.d > d);
});
