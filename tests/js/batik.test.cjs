// Aturan Batik Tulis: menempel, mengikuti garis, malam, tetesan, angin, celupan, dan papan tombol.
const { test } = require('node:test'), assert = require('node:assert/strict');
const { load } = require('./main.cjs');
const { Sim, Alat } = load('batik-tulis');
const mulai = (day = 0, seed = 5) => new Sim.Game({ day, seed });
const lama = (g, s) => { for (let i = 0; i < s * 60; i++) g.step(Alat.STEP); };
const di = (g, s, i = 0) => g.layar(g.titik(g.garis[i], s));
/** Jari mengikuti garis i dengan kecepatan wajar, dari sambungannya sampai `sampai`. */
const telusur = (g, i = 0, sampai = g.garis[i].panjang) => { const h = g.garis[i]; g.point('down', di(g, h.s, i)); g.step(Alat.STEP); for (let s = h.s; s < sampai && !h.tuntas; s += 8) { g.point('move', di(g, s, i)); g.step(Alat.STEP); } g.point('move', di(g, sampai, i)); lama(g, 0.2); g.point('up'); };
const ada = (g, type) => g.events.filter(e => e.type === type);

test('menelusuri garis sampai ujung memberi poin, dan garis yang rapi nilainya penuh', () => {
  const g = mulai(); telusur(g); assert.deepEqual([g.hits, g.score, g.lives], [1, 200, 3]); assert.ok(g.isi < 0.65); assert.ok(g.garis[0].lilin.length > 80);
});
test('garis terbuka bisa dimulai dari ujung mana pun, dan lingkaran bisa diputari ke dua arah', () => {
  const g = mulai(), ujung = g.garis[0].p.at(-1); g.point('down', g.layar(ujung)); g.step(Alat.STEP); assert.equal(g.aktif, 0); assert.deepEqual([...g.garis[0].p[0]], [...ujung]);
  for (const balik of [false, true]) { const h = mulai(1), k = h.garis[0], p = balik ? [...k.p].reverse() : [...k.p]; h.point('down', h.layar(p[0])); h.step(Alat.STEP); for (const q of p) { h.point('move', h.layar(q)); h.step(Alat.STEP); } lama(h, 0.2); assert.equal(h.hits, 1, String(balik)); assert.equal(h.lives, 3); }
});
test('keluar garis mengurangi satu nyawa, garisnya tetap, dan jari harus diangkat dulu', () => {
  const g = mulai(); g.point('down', di(g, 0)); g.step(Alat.STEP); for (let s = 0; s < 300; s += 8) { g.point('move', di(g, s)); g.step(Alat.STEP); }
  const s = g.garis[0].s; g.point('move', { x: 500, y: 660 }); g.step(Alat.STEP); assert.equal(g.lives, 2); assert.equal(g.garis[0].s, s); assert.equal(ada(g, 'gagal')[0].why, 'coret');
  g.point('move', di(g, s)); lama(g, 0.1); assert.equal(g.aktif, null); g.point('up'); telusur(g); assert.equal(g.hits, 1);
});
test('hanya lewat di dekat titik lain tidak dihukum, dan gerakan yang terlalu cepat hanya memutus', () => {
  const g = mulai(); g.point('down', di(g, 0)); g.step(Alat.STEP); assert.equal(g.aktif, 0); g.point('move', { x: 500, y: 1000 }); g.step(Alat.STEP); assert.deepEqual([g.aktif, g.lives], [null, 3]);
  telusur(g, 0, 120); g.point('down', di(g, g.garis[0].s)); g.step(Alat.STEP); for (let s = g.garis[0].s; s < 220; s += 8) { g.point('move', di(g, s)); g.step(Alat.STEP); }
  g.point('move', di(g, 640)); g.step(Alat.STEP); assert.deepEqual([g.aktif, g.lives], [null, 3]); assert.equal(ada(g, 'putus').length, 1);
});
test('diam terlalu lama menetes, mengangkat canting aman', () => {
  const g = mulai(); g.point('down', di(g, 0)); lama(g, g.level.netes - 0.2); assert.equal(g.lives, 3); g.point('up'); lama(g, 3); assert.equal(g.lives, 3);
  g.point('down', di(g, 0)); lama(g, g.level.netes + 0.1); assert.equal(g.lives, 2); assert.equal(ada(g, 'gagal')[0].why, 'netes');
});
test('malam habis menghentikan garis, wajan mengisinya, lalu garis disambung', () => {
  const g = mulai(); g.isi = 0.2; telusur(g); assert.equal(g.hits, 0); assert.ok(Math.abs(g.garis[0].s - 340) < 2); assert.ok(ada(g, 'kosong').length >= 1);
  g.point('down', Sim.WAJAN); g.step(Alat.STEP); g.point('up'); assert.equal(g.isi, 1); telusur(g); assert.deepEqual([g.hits, g.lives], [1, 3]);
});
test('kain jadi memberi bonus, waktunya berhenti selama dicelup, lalu motif berikutnya dibentangkan', () => {
  const g = mulai(); for (const i of [0, 1, 2]) { g.isi = 1; telusur(g, i); } assert.deepEqual([g.jadi, g.bonus, g.fase, g.score], [1, 1, 'celup', 800]);
  const sisa = g.time; lama(g, 1); assert.ok(Math.abs(g.time - sisa) < 1e-6); lama(g, Sim.CELUP); assert.deepEqual([g.fase, g.motif], ['canting', 'kawung']);
  for (const i of [0, 1, 2, 3]) { g.isi = 1; telusur(g, i); } assert.equal(g.state, 'win'); assert.equal(g.stars(), 3);
});
test('angin mencondongkan kain, dan titik di layar ikut bergeser', () => {
  const g = mulai(4); lama(g, 0.9); assert.ok(Math.abs(g.condong) > 0.03); const q = g.titik(g.garis[0], 0), p = g.layar(q), k = g.kain(p); assert.ok(Math.abs(p.x - q[0]) > 3); assert.ok(Math.abs(k[0] - q[0]) < 1e-9);
});
test('semua motif muat di kain, berjarak sama, dan titik mulainya tidak berimpit', () => {
  for (const [nama, buat] of Object.entries(Sim.MOTIF)) {
    const awal = [];
    for (const { p, tutup } of buat()) {
      assert.ok(p.length > 25, nama); for (const [x, y] of p) assert.ok(Math.abs(x - Sim.TENGAH.x) < 360 && Math.abs(y - Sim.TENGAH.y) < 255, `${nama}: ${x}, ${y}`);
      for (let i = 1; i < p.length; i++) assert.ok(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) < 8.1, nama); awal.push(p[0], ...(tutup ? [] : [p.at(-1)]));
    }
    awal.forEach((a, i) => awal.slice(i + 1).forEach(b => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 60, `${nama}: titik mulai terlalu rapat`)));
  }
});
test('tantangan harian memakai kedelapan motif sebelum ada yang berulang', () => {
  const g = new Sim.Game({ daily: true, seed: 9 }), keluar = [g.motif]; for (let i = 0; i < 7; i++) { g.gelar(); keluar.push(g.motif); } assert.equal(new Set(keluar).size, 8); assert.equal(g.angin, 0); g.jadi = 20; assert.ok(g.angin <= 0.05);
});
test('papan tombol: panah memilih, Spasi menempelkan dan mengangkat, panah searah memajukan', () => {
  const g = mulai(), tekan = c => { g.key(c, true, false); g.key(c, false); }; tekan('ArrowDown'); assert.equal(g.cursor, 1); tekan('ArrowUp'); assert.equal(g.cursor, 0);
  tekan('Space'); assert.equal(g.aktif, 0); g.key('ArrowLeft', true, false); lama(g, 0.3); assert.equal(g.garis[0].s, 0, 'berlawanan arah'); g.key('ArrowLeft', false);
  g.key('ArrowRight', true, false); lama(g, 0.5); assert.ok(g.garis[0].s > 80); tekan('Space'); assert.equal(g.aktif, null); tekan('Space'); g.key('ArrowRight', false); g.key('ArrowRight', true, false); lama(g, 2.5); assert.equal(g.hits, 1); assert.equal(g.lives, 3); g.key('ArrowRight', false);
  for (let i = 0; i < 3; i++) tekan('ArrowDown'); assert.equal(g.cursor, -1); tekan('Space'); assert.equal(g.isi, 1); assert.ok(g.cursor >= 0); assert.equal(g.key('KeyQ', true), false);
});
test('setiap motif bisa diselesaikan dengan papan tombol saja', () => {
  const arah = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }, pilihan = [-1, 0, 1].flatMap(x => [-1, 0, 1].map(y => [x, y])).filter(([x, y]) => x || y);
  for (const motif of Object.keys(Sim.MOTIF)) {
    const g = mulai(); g.level.motif = [motif, motif]; g.level.time = g.time = 900; g.gelar();
    for (let n = 0; n < 9000 && !g.jadi; n++) {
      if (g.aktif === null) { g.isi = 1; g.tombol.clear(); g.cursor = g.garis.findIndex(h => !h.tuntas); g.key('Space', true); }
      const h = g.garis[g.aktif], a = g.titik(h, h.s), b = g.titik(h, h.s + 40), [x, y] = pilihan.map(([x, y]) => [x, y, ((b[0] - a[0]) * x + (b[1] - a[1]) * y) / Math.hypot(x, y)]).sort((p, q) => q[2] - p[2])[0];
      for (const [k, [u, v]] of Object.entries(arah)) g.tombol[(u && u === x) || (v && v === y) ? 'add' : 'delete'](k);
      g.step(Alat.STEP);
    }
    assert.deepEqual([g.jadi, g.lives], [1, 3], motif);
  }
});
test('latihan: salah tidak mengurangi nyawa, berhenti setelah satu garis, dan wajan tetap bisa diisi', () => {
  const g = mulai(); g.calm = true; assert.equal(g.saran(), 0); g.point('down', di(g, 0)); lama(g, 2); assert.equal(g.lives, 3); g.point('up'); telusur(g); assert.equal(g.hits, 1); assert.ok(g.isi <= 0.15);
  telusur(g, 1); assert.equal(g.hits, 1); g.point('down', Sim.WAJAN); g.point('up'); assert.equal(g.isi, 1);
  const h = mulai(); h.calm = true; telusur(h); h.cursor = -1; h.key('Space', true); h.key('Space', false); assert.equal(h.isi, 1);
});
