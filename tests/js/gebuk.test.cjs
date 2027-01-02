// Aturan Gebuk Bantal: berkelit sesuai arah, saat terbuka, tangkisan, gerak tipu, jatuh, dan undian yang sama untuk semua pemain harian.
const { test } = require('node:test'), assert = require('node:assert/strict');
const { load } = require('./main.cjs');
const { Sim, Alat } = load('gebuk-bantal');
const lama = (g, s) => { for (let i = 0; i < Math.round(s * 60); i++) g.step(Alat.STEP); };
const ada = (g, type) => g.events.filter(e => e.type === type);
/** Lawan sudah duduk dan tidak menyerang sampai disuruh. */
const mulai = (opts = {}) => { const g = new Sim.Game({ day: 0, seed: 5, ...opts }); lama(g, Sim.MASUK + 0.05); g.lawan.sisa = 1e9; g.events = []; return g; };
const serang = (g, ...rangkai) => { g.lawan.rangkai = rangkai; g.lawan.awal = true; g.ancang(rangkai[0], 1); };
/** Majukan sampai bantal lawan tinggal `s` detik lagi. */
const tunggu = (g, s) => { for (let i = 0; i < 300 && !(g.tiba <= s); i++) g.step(Alat.STEP); };
const buka = g => { serang(g, 'atas'); tunggu(g, 0.15); g.aksi('rebah'); lama(g, 0.2); g.lama = 9; g.step(Alat.STEP); };

test('rebah menghindari bantal dari atas, nunduk menghindari yang mendatar', () => {
  for (const [jurus, gaya, selamat] of [['atas', 'rebah', true], ['datar', 'nunduk', true], ['atas', 'nunduk', false], ['datar', 'rebah', false]]) {
    const g = mulai(); serang(g, jurus); tunggu(g, 0.2); g.aksi(gaya); lama(g, 0.3); assert.equal(ada(g, 'kelit').length, selamat ? 1 : 0, jurus + gaya); assert.equal(ada(g, 'dihantam').length, selamat ? 0 : 1, jurus + gaya); assert.equal(g.lawan.fase === 'terbuka', selamat);
  }
});
test('berkelit terlalu cepat tetap kena', () => { const g = mulai(); serang(g, 'atas'); tunggu(g, Sim.KELIT + 0.12); g.aksi('rebah'); tunggu(g, 0.02); lama(g, 0.1); assert.equal(ada(g, 'dihantam').length, 1); });
test('berkelit di saat terakhir membuat lawan terbuka lebih lama', () => {
  const batas = s => { const g = mulai(); serang(g, 'datar'); tunggu(g, s); g.aksi('nunduk'); tunggu(g, 0.02); lama(g, 0.1); assert.equal(g.lawan.fase, 'terbuka'); return g.lawan.batas; }; assert.ok(batas(0.12) > batas(0.42));
});
test('lawan yang terbuka bisa digebuk beruntun dan poinnya naik', () => {
  const g = mulai(); buka(g); assert.equal(g.lawan.fase, 'terbuka'); g.aksi('gebuk'); lama(g, Sim.GEBUK + 0.03); g.aksi('gebuk'); lama(g, Sim.SAMPAI + 0.03); assert.deepEqual([g.hits, g.combo, g.score], [2, 2, 105]); assert.ok(Math.abs(g.lawan.goyah - 2 / g.lawan.tahan) < 1e-9); assert.deepEqual([1, 2, 11, 40].map(Sim.poin), [50, 55, 100, 100]);
});
test('lawan yang siaga menangkis, kita yang goyah', () => { const g = mulai(); g.aksi('gebuk'); lama(g, 0.2); assert.equal(ada(g, 'tangkis').length, 1); assert.equal(g.hits, 0); assert.ok(g.goyah > 0.05); assert.ok(g.lawan.sisa <= 0.2); });
test('menggebuk di awal ancang-ancang membatalkan serangan, kalau telat tetap kena', () => {
  const g = mulai(); serang(g, 'atas', 'datar'); g.aksi('gebuk'); lama(g, 0.2); assert.equal(ada(g, 'gebuk')[0].dahulu, true); assert.equal(g.lawan.fase, 'kena'); lama(g, 0.6); assert.equal(ada(g, 'dihantam').length, 0);
  const h = mulai(); serang(h, 'atas'); tunggu(h, 0.3); h.aksi('gebuk'); lama(h, 0.5); assert.equal(ada(h, 'gebuk')[0].dahulu, false); assert.equal(ada(h, 'dihantam').length, 1); assert.equal(h.combo, 0);
});
test('serangan beruntun baru membuka lawan setelah ayunan terakhir', () => {
  const g = mulai({ day: 2 }); serang(g, 'atas', 'datar'); tunggu(g, 0.15); g.aksi('rebah'); lama(g, 0.2); assert.equal(g.lawan.fase, 'ancang'); assert.equal(g.lawan.jurus, 'datar'); tunggu(g, 0.15); g.aksi('nunduk'); lama(g, 0.2); assert.equal(g.lawan.fase, 'terbuka'); assert.equal(ada(g, 'kelit').length, 2);
});
test('gerak tipu berganti arah dan masih memberi waktu untuk membaca', () => {
  const g = mulai({ day: 4 }); g.lawan.rangkai = ['datar']; g.lawan.tipu = 'datar'; g.ancang('atas', 1); for (let i = 0; i < 200 && !ada(g, 'tipu').length; i++) g.step(Alat.STEP); assert.equal(g.lawan.jurus, 'datar'); assert.ok(g.tiba > 0.5, `${g.tiba}`); tunggu(g, 0.15); g.aksi('nunduk'); lama(g, 0.2); assert.equal(g.lawan.fase, 'terbuka');
});
test('keseimbangan habis berarti nyemplung: nyawa berkurang, lalu naik lagi', () => {
  const g = mulai(); g.goyah = 0.9; serang(g, 'atas'); tunggu(g, 0.02); lama(g, 0.1); assert.equal(g.gaya, 'jatuh'); assert.equal(g.lives, 2); g.aksi('gebuk'); assert.equal(g.gaya, 'jatuh'); lama(g, Sim.JATUH + Sim.NAIK + 0.1); assert.equal(g.gaya, 'siap'); assert.ok(g.goyah < 0.01);
  const h = mulai(); h.lives = 1; h.goyah = 0.9; serang(h, 'atas'); tunggu(h, 0.02); lama(h, 0.1); assert.deepEqual([h.state, h.why], ['lose', 'cebur']);
});
test('asal goyang membuat badan goyah, tapi tidak langsung jatuh', () => { const g = mulai(); for (let i = 0; i < 60; i++) { g.aksi('rebah'); lama(g, Sim.KELIT + 0.03); } assert.ok(g.goyah > 0.5 && g.goyah < 1); assert.equal(g.lives, 3); });
test('ketukan yang sedikit terlalu cepat diingat', () => { const g = mulai(); g.aksi('nunduk'); lama(g, Sim.KELIT - 0.1); g.aksi('rebah'); lama(g, 0.15); assert.equal(g.gaya, 'rebah'); });
test('menceburkan semua lawan berarti menang, kehabisan waktu berarti keburu magrib', () => {
  const g = mulai(); g.bonus = 1; g.lawan.goyah = 0.9; buka(g); g.aksi('gebuk'); lama(g, 0.2); assert.equal(ada(g, 'cebur').length, 1); assert.equal(g.bonus, 2); assert.equal(g.score, 250); lama(g, Sim.JATUH); assert.equal(g.state, 'win'); assert.equal(g.stars(), 3);
  const h = mulai(); lama(h, h.level.time); assert.equal(h.why, 'magrib');
});
test('lawan dan jurus harian sama untuk semua pemain, apa pun cara mainnya', () => {
  const urutan = s => { const g = new Sim.Game({ daily: true, seed: 77 }), siapa = [], jurus = {}; while (g.state === 'play' && g.t < 120) { Sim.pilot(g, Alat.STEP, Sim.SKILL[s]); g.step(Alat.STEP); for (const e of g.events.splice(0)) { if (e.type === 'datang') siapa.push(e.siapa); if (e.type === 'ancang') (jurus[g.urut] ||= []).push(e.jurus); } } return { siapa, jurus }; };
  const a = urutan('jago'), b = urutan('biasa'), n = Math.min(a.siapa.length, b.siapa.length); assert.ok(n > 3); assert.deepEqual(a.siapa.slice(0, n), b.siapa.slice(0, n)); assert.equal(a.jurus[0][0], b.jurus[0][0]);
});
test('layar dibagi tiga, panah dan Spasi sama artinya, pengulangan tombol diabaikan', () => {
  for (const [x, kode, gaya] of [[120, 'ArrowLeft', 'rebah'], [500, 'ArrowDown', 'nunduk'], [880, 'Space', 'gebuk']]) { const g = mulai(); g.point('down', { x, y: 600 }); assert.equal(g.gaya, gaya); const h = mulai(); assert.equal(h.key(kode, true, true), true); assert.equal(h.gaya, 'siap'); h.key(kode, true); assert.equal(h.gaya, gaya); } assert.equal(mulai().key('KeyP', true), false);
});
test('latihan mengajarkan kedua arah dan tidak mengurangi nyawa', () => {
  const g = new Sim.Game({ day: 0, seed: 3 }); g.calm = true; lama(g, 25); assert.equal(g.lives, 3); assert.equal(g.state, 'play'); assert.ok(ada(g, 'ancang').length > 2); assert.ok(ada(g, 'ancang').every(e => e.jurus === 'atas'));
  for (let i = 0; i < 1800; i++) { Sim.pilot(g, Alat.STEP, Sim.SKILL.jago); g.step(Alat.STEP); } assert.deepEqual({ ...g.bisa }, { atas: true, datar: true });
});
/** Gambar game di kanvas tiruan, sambil menghitung jalur yang dibuat. */
const panggung = () => {
  const vm = require('node:vm'), { readFileSync } = require('node:fs'), { join } = require('node:path'), diam = () => {}, hitung = { jalur: 0 };
  const c = new Proxy({}, { get: (isi, k) => k in isi ? isi[k] : k === 'measureText' ? () => ({ width: 100 }) : /Gradient|Pattern/.test(String(k)) ? () => ({ addColorStop: diam }) : diam, set: (isi, k, v) => (isi[k] = v, true) });
  const kanvas = () => ({ width: 390, height: 844, style: {}, getContext: () => c }), layar = vm.createContext({ Path2D: class { constructor() { hitung.jalur++; } }, document: { createElement: kanvas, getElementById: () => null, documentElement: { lang: 'id' }, fonts: { check: () => true, addEventListener: diam } }, matchMedia: () => ({ matches: false }), devicePixelRatio: 1, addEventListener: diam }); layar.window = layar;
  for (const f of ['inti/alat.js', 'inti/kampung.js', 'inti/hewan.js', 'gebuk-bantal/sim.js', 'gebuk-bantal/scene.js']) vm.runInContext(readFileSync(join(__dirname, '../../public', f), 'utf8'), layar, { filename: f });
  const { Sim: S, Scene } = vm.runInContext('({ Sim, Scene })', layar), V = new Scene(kanvas(), { calm: false }); V.resize(390, 844); return { S, V, hitung };
};
test('gambar memakai ulang jalur yang sama, jadi memori tidak terus bertambah', () => {
  const { S, V, hitung } = panggung();
  // Hari bambu licin: ikan, bendera, dan tetesan oli semuanya bergerak.
  const putar = () => { const g = new S.Game({ day: 3, seed: 5 }); V.mulaiGame(g); for (let i = 0; i < 1200; i++) { S.pilot(g, Alat.STEP, S.SKILL.biasa); g.step(Alat.STEP); for (const e of g.events.splice(0)) V.handle(e, g); V.draw(g, 1 / 60); } };
  putar(); const awal = hitung.jalur; assert.ok(awal > 0); putar(); assert.equal(hitung.jalur - awal, 0);
});
test('setelah kalah, lawan kembali duduk dan tidak terus mengayun', () => {
  const { S, V } = panggung();
  for (const fase of ['ayun', 'ancang']) for (const jurus of ['atas', 'datar']) {
    const g = new S.Game({ day: 1, seed: 5 }); V.mulaiGame(g); lama(g, S.MASUK + 0.1); g.lawan.rangkai = [jurus]; g.ancang(jurus, 1); if (fase === 'ayun') while (g.lawan.fase !== 'ayun') g.step(Alat.STEP);
    g.finish('lose', 'cebur'); for (let i = 0; i < 180; i++) { g.step(Alat.STEP); V.draw(g, 1 / 60); const r = V.rig.dia; for (const k of ['m', 'a', 'k']) assert.ok(Math.abs(r[k]) < 3, `${fase} ${jurus} ${k} ${r[k]}`); for (const k of ['x', 'y']) assert.ok(Math.abs(r[k]) < 200, `${fase} ${jurus} ${k} ${r[k]}`); } assert.ok(Math.abs(V.rig.dia.m) < 0.1, 'duduk lagi');
  }
});
test('lawan yang kembar dengan pemain diganti, nama dan wajahnya sama-sama ikut', () => { const { V } = panggung(); for (const siapa of [9, 20]) { V.siapa = siapa; const r = V.rupa({ siapa }); assert.notEqual(r, siapa); assert.equal(V.rupa({ siapa: 14 }), 14); } });
test('asal menggebuk terus tidak bisa menang setelah hari pertama', () => {
  for (const jeda of [0, 0.3, 0.47, 0.6]) for (let day = 1; day < 7; day++) for (let seed = 1; seed <= 12; seed++) {
    const g = new Sim.Game({ day, seed: seed * 7919 }); let nanti = 0; while (g.state === 'play') { if (g.t >= nanti) { g.aksi('gebuk'); nanti = g.t + jeda; } g.step(Alat.STEP); g.events.length = 0; } assert.equal(g.state, 'lose', `hari ${day + 1}, tiap ${jeda} detik, undian ${seed}`);
  }
});
test('balasan setelah tangkisan tidak bisa didahului, serangan berikutnya bisa lagi', () => {
  const g = mulai(); g.aksi('gebuk'); while (g.lawan.fase !== 'ancang') g.step(Alat.STEP); g.lawan.rangkai = [g.lawan.jurus]; g.ubah('siap'); g.events = []; g.aksi('gebuk'); lama(g, 0.2); assert.equal(ada(g, 'gebuk')[0].dahulu, false); assert.equal(g.lawan.fase, 'ancang');
  while (g.lawan.fase !== 'siap') g.step(Alat.STEP); lama(g, Sim.KENA); g.goyah = 0; g.events = []; serang(g, 'atas'); g.aksi('gebuk'); lama(g, 0.2); assert.equal(ada(g, 'gebuk')[0].dahulu, true);
});
test('kena hantaman selalu disertai sebabnya', () => {
  const sebab = (jurus, gaya, s) => { const g = mulai(); serang(g, jurus); if (gaya) { tunggu(g, s); g.aksi(gaya); } tunggu(g, 0.02); lama(g, 0.1); return ada(g, 'dihantam')[0].sebab; };
  assert.equal(sebab('atas', 'rebah', Sim.KELIT + 0.12), 'pagi'); assert.equal(sebab('datar', 'nunduk', Sim.KELIT + 0.12), 'pagi'); assert.equal(sebab('atas', 'nunduk', 0.2), 'rebah'); assert.equal(sebab('datar', 'rebah', 0.2), 'nunduk'); assert.equal(sebab('atas'), 'rebah'); assert.equal(sebab('atas', 'nunduk', Sim.KELIT + 0.12), 'rebah');
});
