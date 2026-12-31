// Aturan semua game di atas kerangka bersama. Batas skor diuji di limits-*.test.cjs.
const { test } = require('node:test'), assert = require('node:assert/strict');
const { load, play, GAMES } = require('./main.cjs'), STEP = 1 / 60;
const run = (g, s) => { for (let i = 0; i < s * 60; i++) g.step(STEP); }, make = (slug, o) => new (load(slug).Sim.Game)({ seed: 5, day: 0, ...o });

for (const slug of GAMES.filter(s => s !== 'kelereng')) test(`${slug}: bisa dimenangkan tiap hari, bibit sama hasil sama`, () => {
  for (let day = 0; day < 7; day++) { let win = 0; for (let i = 1; i <= 6; i++) win += play(slug, { day, seed: i * 31 }, 'jago').state === 'win'; assert.ok(win >= 1, `hari ${day}: ${win}/6`); }
  const a = play(slug, { daily: true, seed: 42 }, 'biasa'), b = play(slug, { daily: true, seed: 42 }, 'biasa'); assert.deepEqual([a.score, a.hits, a.t], [b.score, b.hits, b.t]);
});
test('kelereng: ketapel menembak ke arah berlawanan, dan sentilan berkurang', () => {
  const g = make('kelereng'); g.point('down', { x: 500, y: 900 }); g.point('move', { x: 500, y: 1200 }); g.point('up', { x: 500, y: 1200 }); assert.ok(g.me.vy < -900, 'melaju ke atas'); assert.equal(g.shots, g.level.shots - 1); assert.equal(g.ready(), false);
});
test('kelereng: tarikan yang batal tidak menembak', () => { const g = make('kelereng'); g.point('down', { x: 500, y: 900 }); g.point('move', { x: 500, y: 1200 }); g.point('cancel'); assert.equal(g.shots, g.level.shots); });
test('bakso: mi mentah ditolak, yang matang bisa disajikan', () => {
  const g = make('bakso-malam'); g.queue[0] = { who: 0, order: { mi: 1, halus: 1 }, left: 30, max: 30, age: 1 }; g.add('mi'); assert.equal(g.lift(0), false); run(g, 2.1); assert.equal(g.lift(0), true); assert.equal(g.serve(0), false, 'belum lengkap'); g.add('halus'); assert.equal(g.serve(0), true); assert.equal(g.hits, 1); assert.equal(g.count, 0);
});
test('bakso: pembeli yang terlalu lama menunggu pergi', () => { const g = make('bakso-malam'); g.queue[0] = { who: 0, order: { mi: 1 }, left: 0.5, max: 30, age: 1 }; run(g, 0.6); assert.equal(g.lives, 2); });
test('engklek: salah kotak membuat berhenti, diam membuat kehujanan', () => {
  const g = make('engklek'), benar = g.rows[1].lane; g.jump((benar + 1) % 3); assert.equal(g.n, 0); assert.ok(g.trip > 0); run(g, 0.7); g.jump(benar); assert.equal(g.n, 1); run(g, 12); assert.equal(g.state, 'lose'); assert.equal(g.why, 'hujan');
});
test('kejar setoran: naik di satu halte, turun di halte tujuan', () => {
  const g = make('kejar-setoran'); g.build = () => {}; g.things = []; g.stops = [{ d: 700, kind: 'pasar', wait: [{ to: 'sekolah', who: 1 }], done: false }, { d: 1500, kind: 'sekolah', wait: [], done: false }]; g.steer(0); run(g, 2.6); assert.equal(g.aboard.length, 1); run(g, 3); assert.equal(g.aboard.length, 0); assert.equal(g.score, 50);
});
test('kejar setoran: halte hanya melayani lajur kiri', () => { const g = make('kejar-setoran'); g.build = () => {}; g.things = []; g.stops = [{ d: 700, kind: 'pasar', wait: [{ to: 'sekolah', who: 1 }], done: false }]; run(g, 3); assert.equal(g.aboard.length, 0); });
test('congklak: berhenti di lumbung main lagi, di lubang kosong menembak, lumbung lawan dilewati', () => {
  const { jalan } = load('congklak').Sim, kosong = () => Array(16).fill(0); let b = kosong(); b[5] = 2; b[0] = 1; assert.equal(jalan(b, 0, 5).again, true); assert.equal(b[7], 1);
  b = kosong(); b[0] = 1; b[13] = 5; jalan(b, 0, 0); assert.equal(b[7], 6); assert.equal(b[13], 0); b = kosong(); b[6] = 9; b[0] = 0; jalan(b, 0, 6); assert.equal(b[15], 0);
});
test('congklak: jumlah biji selalu 98', () => { for (let i = 1; i < 6; i++) { const g = play('congklak', { day: 4, seed: i }, 'biasa'); assert.equal(g.show.reduce((a, b) => a + b), 98); assert.equal(g.board.reduce((a, b) => a + b), 98); } });
test('petak umpet: tiang baru sah setelah yang jaga membuka mata', () => {
  const g = make('petak-umpet'), { TIANG } = load('petak-umpet').Sim; g.calm = true; g.phase = 'lari'; Object.assign(g.me, { x: TIANG.x, y: TIANG.y }); g.counting = 1; g.step(STEP); assert.equal(g.hits, 0); g.counting = 0; g.step(STEP); assert.equal(g.hits, 1); assert.equal(g.phase, 'sembunyi');
});
test('petak umpet: benda menutup pandangan, dan terlihat terlalu lama berarti ketahuan', () => {
  const g = make('petak-umpet'), s = g.seekers[0]; g.covers = [{ x: 500, y: 400, r: 58, kind: 'semak', s: 0 }]; g.goalCover = g.covers[0]; Object.assign(s, { x: 300, y: 400, a: 0 }); assert.equal(g.sees(s, { x: 420, y: 400 }), true); assert.equal(g.sees(s, { x: 610, y: 400 }), false); g.patrol = () => {}; g.counting = 0; Object.assign(g.me, { x: 400, y: 400 }); run(g, 1); assert.equal(g.lives, 2);
});
test('ronda: ketukan tepat, hampir, salah sisi, dan luput', () => {
  const g = make('ronda-malam'), n = g.notes[0]; g.t = n.t - 0.01; g.press(1 - n.lane); assert.equal(g.hits, 0); g.press(n.lane); assert.equal(n.r, 'pas'); assert.equal(g.score, 100); const m = g.notes[1]; g.t = m.t + 0.09; g.press(m.lane); assert.equal(m.r, 'bagus'); assert.equal(g.score, 150); const e = g.power; g.t = g.notes[2].t + 0.2; g.step(STEP); assert.equal(g.combo, 0); assert.ok(g.power < e);
});
test('ronda: dua lampion di sisi yang sama selalu cukup berjarak untuk satu jempol', () => { for (let day = 0; day < 7; day++) { const g = make('ronda-malam', { day }); for (const l of [0, 1]) { const t = g.notes.filter(n => n.lane === l).map(n => n.t); for (let i = 1; i < t.length; i++) assert.ok(t[i] - t[i - 1] > 0.15, `hari ${day}: ${t[i] - t[i - 1]}`); } } });
test('kembalian: hanya jumlah pas yang diterima, dan selalu bisa disusun dalam satu baki', () => {
  const g = make('kembalian'); run(g, 0.6); g.now.change = 3500; g.add(2000); g.add(1000); assert.equal(g.give(), false); g.add(500); assert.equal(g.give(), true); assert.equal(g.hits, 1); const { UANG } = load('kembalian').Sim;
  for (let day = 0; day < 7; day++) { const h = make('kembalian', { day, seed: 77 + day }); for (let i = 0; i < 300; i++) { const c = h.make(); let rest = c.change, n = 0; assert.ok(rest > 0); for (const u of [...UANG].reverse()) while (rest >= u) { rest -= u; n++; } assert.equal(rest, 0); assert.ok(n <= 12, `${c.change} butuh ${n} lembar`); } }
});
test('air ngalir: tiap papan punya jawaban, tidak pernah mulai dalam keadaan selesai', () => {
  for (let day = 0; day < 7; day++) for (let seed = 1; seed < 40; seed++) { const g = make('air-ngalir', { day, seed }); assert.equal(g.done, false); assert.ok(g.houses > 0); for (const c of g.cells) { if (c.rust) assert.equal(c.m, c.ans); c.m = c.ans; } g.flow(); assert.equal(g.done, true); assert.ok(g.cells.every(c => c.wet >= 0), 'semua pipa terisi'); }
});
test('air ngalir: pipa karatan tidak berputar', () => { const g = make('air-ngalir', { day: 3, seed: 9 }), i = g.cells.findIndex(c => c.rust); assert.ok(i >= 0); const m = g.cells[i].m; assert.equal(g.turn(i), false); assert.equal(g.cells[i].m, m); });
test('panjat pinang: jatuh di tengah menegakkan, terlalu ke pinggir meleset, terlalu miring roboh', () => {
  const g = make('panjat-pinang'), jatuh = dx => { g.air = { x: g.topX + dx, x0: 0, t: 0, who: 1 }; g.land(); }; jatuh(60); assert.equal(g.n, 1); const miring = g.lean; assert.ok(miring > 0); jatuh(0); assert.ok(g.lean < miring); jatuh(90); assert.equal(g.lives, 2); g.top.x = 640; jatuh(60); assert.equal(g.lives, 1); assert.ok(Math.abs(g.lean) < 1);
});
test('petunjuk bintang menyebut syarat bintang kedua dan ketiga', () => {
  const { readFileSync } = require('node:fs'), { join } = require('node:path'); let spec;
  for (const slug of ['ulur-tarik', ...GAMES]) {
    const Sim = load(slug).Sim; new Function('Sim', 'Scene', 'Main', 'Kampung', 'Alat', readFileSync(join(__dirname, '../../public', slug, 'game.js'), 'utf8'))(Sim, class {}, s => { spec = s; }, {}, load(slug).Alat);
    const g = make(slug), b = spec.bintang(g); assert.equal(b.length, 2, slug); assert.ok(b.every(t => t && !/undefined|NaN|\.$/.test(t)), `${slug}: ${b}`);
  }
  const g = make('air-ngalir'); g.state = 'win'; for (const [f, n] of [[0.36, 3], [0.34, 2], [0.13, 2], [0.11, 1]]) { g.time = g.level.time * f; assert.equal(g.stars(), n); }
});
