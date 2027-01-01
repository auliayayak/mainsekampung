// Aturan Egrang: panjang langkah, tempat menapak, keseimbangan, bebek, gedebok, angin, dan jalur yang selalu bisa dilewati.
const { test } = require('node:test'), assert = require('node:assert/strict');
const { load } = require('./main.cjs');
const { Sim, Alat } = load('egrang');
const lama = (g, s) => { for (let i = 0; i < Math.round(s * 60); i++) g.step(Alat.STEP); };
const ada = (g, type) => g.events.filter(e => e.type === type);
const pulau = (i, x, w = 100, lain = {}) => ({ i, jenis: 'batu', x, w, geser: 0, tanda: x, bebek: null, beban: 0, rupa: 0, ...lain });
/** Jalur pasti: pijakan di 0, 250, 500, dan seterusnya. Tanpa angin. */
const mulai = (opts = {}, ubah = {}) => { const g = new Sim.Game({ day: 0, seed: 5, ...opts }); g.tunggu = 999; g.pulau = Array.from({ length: 15 }, (_, i) => pulau(i, i * 250, i ? 100 : 330, ubah[i])); g.events = []; return g; };
/** Tahan sampai ujung bambunya tiba di x, lalu lepas. */
const langkah = (g, x) => { g.point('down'); for (let i = 0; i < 200 && g.fase === 'ayun' && g.ujung < x - 3; i++) g.step(Alat.STEP); g.point('up'); lama(g, 0.1); };
const ketuk = g => { g.point('down'); g.step(Alat.STEP); g.point('up'); lama(g, 0.1); };

test('makin lama ditahan makin panjang langkahnya, sampai mentok lalu menapak sendiri', () => {
  const ujung = s => { const g = mulai(); g.point('down'); lama(g, s); return g.ujung; }; assert.ok(ujung(0.3) < ujung(0.5)); assert.ok(ujung(0.5) < ujung(0.7));
  const g = mulai(), batas = g.tumpu + Sim.JANGKAU; g.point('down'); let jauh = 0; for (let i = 0; i < 120; i++) { jauh = Math.max(jauh, g.ujung); g.step(Alat.STEP); } assert.ok(Math.abs(jauh - batas) < 0.01); assert.notEqual(g.fase, 'ayun');
});
test('menapak di tanda merah beruntun menaikkan poin, meleset mengulang dari awal', () => {
  const g = mulai(); langkah(g, 250); assert.deepEqual([g.hits, g.score, g.combo, g.posisi], [1, 140, 1, 1]); langkah(g, 500); assert.equal(g.score, 300); langkah(g, 785); assert.deepEqual([g.score, g.combo, g.lives], [400, 0, 3]);
  assert.deepEqual([0, 1, 2, 4, 9].map(Sim.poin), [100, 140, 160, 200, 200]);
});
test('jatuh di air mengurangi nyawa, kakinya kembali ke tempat kering', () => {
  const g = mulai(), awal = [...g.kaki]; langkah(g, 190); assert.equal(ada(g, 'jatuh')[0].why, 'cebur'); assert.equal(g.lives, 2); g.point('down'); assert.equal(g.fase, 'jatuh'); g.point('up'); lama(g, Sim.JATUH); assert.equal(g.fase, 'diri'); assert.deepEqual([...g.kaki], awal);
});
test('melompati satu pijakan memberi bonus', () => { const g = mulai({}, { 2: { x: 350, tanda: 350, w: 90 } }); g.pulau[1].x = g.pulau[1].tanda = 230; g.pulau[1].w = 80; langkah(g, 350); assert.deepEqual([g.posisi, g.hits, g.bonus, g.score], [2, 1, 1, 240]); });
test('berdiri diam bikin jatuh, ketukan singkat memulihkan dan tetap di tempat kering', () => {
  const g = mulai(); lama(g, g.level.diam + 0.1); assert.equal(ada(g, 'jatuh')[0].why, 'goyah'); assert.equal(g.lives, 2);
  const h = mulai(); langkah(h, 212); assert.equal(h.posisi, 1); for (let i = 0; i < 12; i++) { lama(h, 1.5); ketuk(h); assert.ok(h.goyah < 0.05); assert.ok(h.kaki.every(x => h.di(x))); } assert.equal(h.lives, 3); assert.equal(h.posisi, 1);
});
test('bebek di tengah jalur tidak boleh diinjak, tapi boleh setelah lewat', () => {
  const g = mulai({}, { 1: { bebek: { mulai: Sim.BEBEK.datang } } }); langkah(g, 250); assert.equal(ada(g, 'jatuh')[0].why, 'bebek'); assert.equal(g.lives, 2);
  const h = mulai({}, { 1: { bebek: { mulai: Sim.BEBEK.datang + Sim.BEBEK.tengah + Sim.BEBEK.pergi } } }); langkah(h, 250); assert.equal(h.posisi, 1); assert.equal(h.lives, 3);
});
test('gedebok tenggelam kalau ditunggui, dan timbul lagi setelah ditinggal', () => {
  const g = mulai({}, { 1: { jenis: 'gedebok', w: 150 } }); langkah(g, 250); lama(g, Sim.TAHAN); assert.equal(ada(g, 'jatuh')[0].why, 'tenggelam'); assert.equal(g.lives, 2); lama(g, Sim.JATUH); assert.ok(g.pulau[1].beban < 0.1);
  const h = mulai({}, { 1: { jenis: 'gedebok', w: 150 } }); langkah(h, 250); lama(h, 0.5); assert.ok(h.pulau[1].beban > 0.2); langkah(h, 500); lama(h, 1); assert.equal(h.pulau[1].beban, 0); assert.equal(h.lives, 3);
});
test('angin mengubah laju ayunan setelah aba-aba', () => { const g = mulai({ day: 5 }), biasa = g.laju; g.tunggu = 0; lama(g, 0.1); assert.equal(ada(g, 'angin').length, 1); assert.equal(g.laju, biasa); g.angin.arah = 1; lama(g, Sim.ANCANG); assert.ok(g.laju > biasa); g.angin.arah = -1; assert.ok(g.laju < biasa); });
test('pijakan berikutnya selalu terjangkau, di semua hari dan tantangan harian', () => {
  for (const opts of [0, 1, 2, 3, 4, 5, 6].map(day => ({ day })).concat({ daily: true })) for (let seed = 1; seed <= 60; seed++) {
    const g = new Sim.Game({ ...opts, seed }); g.posisi = 90; g.panjang();
    for (let i = 1; i < g.pulau.length; i++) { const a = g.pulau[i - 1], b = g.pulau[i], info = `${JSON.stringify(opts)} bibit ${seed} pijakan ${i}`, kiri = b.x - b.w / 2, kanan = a.x + a.w / 2;
      assert.ok(kiri - kanan >= 30, info + ' menempel'); assert.ok(kiri + 12 - (a.w < 190 ? a.x - a.w / 2 : kanan - 20) < Sim.JANGKAU, info + ' terlalu jauh'); assert.ok(Math.abs(b.tanda - b.x) < b.w / 2 - 20, info + ' tandanya di tepi'); }
  }
});
test('jalur harian sama untuk semua pemain, apa pun cara mainnya', () => {
  const jalur = s => { const g = new Sim.Game({ daily: true, seed: 77 }); while (g.state === 'play' && g.posisi < 20) { Sim.pilot(g, Alat.STEP, Sim.SKILL[s]); g.step(Alat.STEP); } return JSON.stringify(g.pulau.slice(0, 14).map(p => [p.jenis, p.x, p.w])); }; assert.equal(jalur('jago'), jalur('ceroboh'));
});
test('papan tombol: tahan dan lepas Spasi, pengulangan tombol diabaikan', () => {
  const g = mulai(); assert.equal(g.key('Space', true), true); for (let i = 0; i < 200 && g.ujung < 247; i++) { g.key('Space', true, true); g.step(Alat.STEP); } g.key('Space', false); lama(g, 0.1); assert.equal(g.posisi, 1); assert.equal(g.key('KeyP', true), false);
});
test('jeda di tengah ayunan tidak menghukum', () => { const g = mulai(), awal = [...g.kaki]; g.point('down'); lama(g, 0.4); g.point('cancel'); lama(g, 0.2); assert.equal(g.fase, 'diri'); assert.equal(g.lives, 3); assert.deepEqual([...g.kaki], awal); });
test('sampai finis berarti menang, kehabisan waktu berarti keburu magrib', () => {
  const g = mulai(); g.target = 2; langkah(g, 250); langkah(g, 500); assert.equal(g.state, 'win'); assert.equal(g.stars(), 3); const h = mulai(); for (let i = 0; h.state === 'play' && i < 9999; i++) { if (i % 60 === 0) ketuk(h); h.step(Alat.STEP); } assert.equal(h.why, 'magrib');
});
test('latihan tidak mengurangi nyawa', () => { const g = mulai(); g.calm = true; langkah(g, 190); lama(g, 12); assert.equal(g.lives, 3); assert.equal(g.state, 'play'); });
