// Aturan Makan Kerupuk: gigitan, ikatan, bagian yang rontok, sambal, angin, tarikan palang, dan masukan.
const { test } = require('node:test'), assert = require('node:assert/strict');
const { load } = require('./main.cjs');
const { Sim, Alat } = load('makan-kerupuk'), TAU = Math.PI * 2;
const lama = (g, s) => { for (let i = 0; i < Math.round(s * 60); i++) g.step(Alat.STEP); };
const ada = (g, type) => g.events.filter(e => e.type === type);
/** Kerupuk yang diam tepat di bawah palang, tanpa putaran. */
const mulai = (opts = {}) => { const g = new Sim.Game({ day: 0, seed: 5, ...opts }); g.atur = n => n === 'irama' ? 2 : 0; g.ayun = () => {}; Object.assign(g.kerupuk, { a: 0, va: 0, putar: 0, vp: 0 }); return g; };
/** Menahan di titik kerupuk (sudut, jarak) selama `tahan` detik, lalu melepas dan menunggu selesai mengunyah. */
const gigit = (g, a, d, tahan = 0.6, tunggu = 0.7) => { const p = g.luar({ x: Math.cos(a) * d, y: Math.sin(a) * d }); g.point('down', p); lama(g, tahan); g.point('up', p); lama(g, tunggu); };
const utuh = g => g.kerupuk.sel.filter(s => s.ada).length;

test('gigitan hanya menghapus yang ada di dalam lingkaran mulut', () => {
  const g = mulai(), semua = utuh(g); gigit(g, 0, 130); const e = ada(g, 'gigit')[0]; assert.equal(g.hits, 1); assert.equal(e.n, semua - utuh(g)); assert.equal(g.score, Sim.poin(e.n, 0));
  const q = { x: 130, y: 0 }; for (const s of g.kerupuk.sel) { const d = Math.hypot(s.x - q.x, s.y - q.y); if (d < Sim.LEBAR - 1) assert.ok(!s.ada); if (d > Sim.LEBAR + 1) assert.ok(s.ada); }
});
test('makin lama ditahan, makin besar gigitannya', () => {
  const a = mulai(), b = mulai(); gigit(a, 1, 130, 0.02); gigit(b, 1, 130, 0.6); assert.ok(ada(b, 'gigit')[0].n > ada(a, 'gigit')[0].n * 2); assert.ok(a.hits && a.mulut >= Sim.KECIL); assert.equal(ada(b, 'gigit')[0].buka, 1);
});
test('ikatan yang tergigit menjatuhkan kerupuk dan mengurangi satu nyawa', () => {
  const g = mulai(), p = g.luar({ x: 30, y: 0 }); g.point('down', p); lama(g, 0.6); assert.ok(g.rawan); g.point('up', p); lama(g, 0.1);
  assert.deepEqual([g.lives, g.hits, g.score, utuh(g)], [2, 0, 0, 0]); assert.ok(ada(g, 'rontok')[0].semua); const id = g.kerupuk.id; lama(g, Sim.GANTI + 0.1); assert.equal(g.kerupuk.id, id + 1); assert.ok(utuh(g) > 400);
  for (let i = 0; i < 2; i++) { Object.assign(g.kerupuk, { a: 0, putar: 0 }); gigit(g, 0, 20, 0.6, Sim.GANTI + 0.2); } assert.deepEqual([g.state, g.why, g.lives], ['lose', 'ikatan', 0]);
});
test('bagian yang terputus dari ikatan rontok tanpa poin', () => {
  const g = mulai(), k = g.kerupuk; for (const s of k.sel) if (Math.abs(s.x - 80) < 13 && !(Math.abs(s.y) < 13)) s.ada = false; const jauh = k.sel.filter(s => s.ada && s.x > 93).length, sebelum = g.score;
  for (const s of k.sel) if (Math.abs(s.x - 80) < 13) s.ada = false; g.lepaskan(); const e = ada(g, 'rontok')[0]; assert.equal(e.sel.length, jauh); assert.ok(!e.semua); assert.equal(g.score, sebelum); assert.ok(k.sel.every(s => !s.ada || s.x < 93));
});
test('sambal membuat mulut berhenti sebentar, tetapi tidak wajib dimakan', () => {
  const g = mulai(), k = g.kerupuk; for (const s of k.sel) s.pedas = Math.hypot(s.x - 122, s.y) < 44; k.penuh = k.sel.filter(s => s.d > Sim.INTI && !s.pedas).length;
  gigit(g, 0, 125, 0.6, 0.5); assert.equal(g.me.fase, 'pedas'); assert.equal(g.lives, 3); assert.equal(g.combo, 0); gigit(g, 3, 130, 0.1, 0.1); assert.equal(g.hits, 1); lama(g, Sim.PEDAS); gigit(g, 3, 130); assert.equal(g.hits, 2);
  const h = mulai(); for (const s of h.kerupuk.sel) { s.pedas = s.x > 100; if (s.d > Sim.INTI && !s.pedas) s.ada = false; } assert.equal(h.sisa, 0);
});
test('kerupuk yang ludes memberi 150 poin, dan cukup banyak berarti menang', () => {
  const g = mulai(); for (let n = 0; n < 2; n++) { for (let i = 0; i < 14 && g.habis === n; i++) gigit(g, i * 0.9, 112); assert.equal(g.habis, n + 1); if (n < 1) { lama(g, Sim.GANTI); Object.assign(g.kerupuk, { a: 0, putar: 0 }); } }
  assert.deepEqual([g.state, g.bonus, g.lives, g.stars()], ['win', 2, 3, 3]); assert.equal(g.score, ada(g, 'gigit').reduce((n, e) => n + e.poin, 0) + 300);
});
test('menggigit angin hanya memutus hitungan beruntun', () => {
  const g = mulai(); gigit(g, 0, 130); assert.equal(g.combo, 1); g.point('down', { x: 60, y: 1000 }); lama(g, 0.3); g.point('up', { x: 60, y: 1000 }); lama(g, 0.4); assert.equal(ada(g, 'kosong').length, 1); assert.deepEqual([g.combo, g.lives, g.hits], [0, 3, 1]);
});
test('sentuhan yang dibatalkan tidak menggigit', () => { const g = mulai(), p = g.luar({ x: 120, y: 0 }); g.point('down', p); lama(g, 0.4); g.point('cancel'); lama(g, 0.5); assert.deepEqual([g.hits, g.me.fase, g.me.buka], [0, 'santai', 0]); });
test('angin dan tarikan palang selalu didahului aba-aba', () => {
  for (const jenis of ['angin', 'iseng']) {
    const g = new Sim.Game({ day: jenis === 'angin' ? 3 : 5, seed: 8 }); g.giliran = 0; lama(g, 0.05); assert.equal(g.gangguan.jenis, jenis); assert.equal(g.kerupuk.vn, 0); const a = g.kerupuk.naik; lama(g, Sim.ANCANG - 0.2); assert.equal(g.kerupuk.naik, a); lama(g, 0.4); if (jenis === 'iseng') assert.ok(ada(g, 'tarik').length && g.kerupuk.naik > 20); lama(g, 2); assert.equal(g.gangguan, null);
  }
});
test('kerupuk tetap di layar walau dipukul angin dan digigit terus', () => {
  for (const day of [3, 5, 6]) for (let seed = 1; seed < 8; seed++) { const g = new Sim.Game({ day, seed }); while (g.state === 'play') { Sim.pilot(g, Alat.STEP, Sim.SKILL.ceroboh); g.step(Alat.STEP); const q = g.ikatan; assert.ok(q.x > 190 && q.x < 810 && q.y > 300 && q.y < 860, `${q.x} ${q.y}`); } }
});
test('dalam dan luar saling membalik', () => { const g = mulai(); Object.assign(g.kerupuk, { a: 0.3, putar: 1.1, naik: 30 }); const p = g.luar({ x: 70, y: -40 }), q = g.dalam(p); assert.ok(Math.abs(q.x - 70) < 1e-6 && Math.abs(q.y + 40) < 1e-6); });
test('papan tombol membidik dari pinggir, dan ikatan kembali aman saat tombol dilepas di luar jendela', () => {
  const g = mulai(); assert.ok(g.key('ArrowUp', true)); assert.ok(g.keyboard); const y = g.tuju.y; lama(g, 0.1); assert.ok(g.tuju.y < y - 40); g.key('ArrowUp', false); g.key('Space', true); lama(g, 0.3); g.key('Space', true, true); g.key('Space', false); lama(g, 0.3); assert.equal(g.hits, 1);
  lama(g, 0.5); g.key('Space', true); lama(g, 0.2); g.key('', false); lama(g, 0.3); assert.equal(g.hits, 1); assert.equal(g.key('KeyA', true), false);
});
test('latihan tidak mengurangi nyawa dan waktu, dan tanpa sambal', () => {
  const g = mulai(); g.calm = true; const t = g.time; gigit(g, 0, 20, 0.6, Sim.GANTI + 0.2); assert.deepEqual([g.lives, g.time, g.state], [3, t, 'play']); const h = new Sim.Game({ day: 6, seed: 3 }); h.calm = true; h.gantung(); assert.ok(h.kerupuk.sel.every(s => !s.pedas));
});
test('poin satu gigitan tidak melewati 200', () => { assert.equal(Sim.poin(9999, 99), 200); assert.ok(Sim.poin(40, 3) > Sim.poin(40, 0)); });
