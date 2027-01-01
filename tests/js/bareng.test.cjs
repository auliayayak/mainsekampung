const { test } = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./main.cjs');
const make = (slug, opts) => new (load(slug).Sim.Game)({ day: 0, seed: 42, ...opts });
const tick = (g, frames = 30) => { for (let i = 0; i < frames; i++) g.step(1 / 60); };

test('congklak berdua: giliran kedua menunggu sentuhan, arah tombol mengikuti papan', () => {
  const g = make('congklak', { duo: true });
  assert.equal(g.play(8), false);
  g.play(1);
  tick(g, 1200);
  assert.ok(g.ready());
  assert.equal(g.side, 1);
  assert.equal(g.turns, 1);
  g.key('ArrowRight', true);
  assert.equal(g.cursor, 10);
  g.point('down', {}, { pick: () => 0 });
  assert.equal(g.turns, 1);
  g.point('down', {}, { pick: () => 10 });
  assert.equal(g.turns, 2);
  assert.equal(g.board.reduce((a,b) => a+b), 98);
  assert.equal(make('congklak', { duo: true, daily: true }).duo, false);
});

test('congklak berdua: P2 membuka dari lubangnya dengan papan tombol', () => {
  const g = make('congklak', { duo: true, first: 1 });
  assert.deepEqual([g.side, g.cursor], [1, 11]);
  assert.equal(g.play(3), false);
  g.key('Space', true);
  assert.equal(g.turns, 1);
  assert.equal(g.board[11], 0);
  assert.equal(make('congklak', { first: 1 }).side, 0);
  assert.equal(make('congklak', { daily: true, duo: true, first: 1 }).side, 0);
});

test('congklak berdua: langkah tambahan, kedua sisi manusia, 98 biji tanpa bintang', () => {
  const g = make('congklak', { duo: true });
  g.play(0);
  tick(g, 300);
  assert.equal(g.side, 0);
  assert.ok(g.ready());
  for (let i = 0; i < 200 && g.state === 'play'; i++) {
    const list = load('congklak').Sim.moves(g.board, g.side);
    assert.ok(g.play(list[0]));
    for (let j = 0; !g.ready() && g.state === 'play' && j < 1000; j++) g.step(.25);
  }
  assert.notEqual(g.state, 'play');
  assert.equal(g.show[7] + g.show[15], 98);
  assert.equal(g.stars(), 0);
});

function tungguDiam(g) {
  for (let i = 0; g.rolling && i < 600; i++) g.step(1 / 60);
  assert.ok(!g.rolling);
}

test('kelereng berdua: susunan sama tiap pasangan, berganti setelah dua sentilan', () => {
  const g = make('kelereng', { duo: true });
  const susunan = () => g.balls.map(b => [b.x, b.y, b.r, b.color]);
  let dulu;
  for (let ronde = 1; ronde <= 5; ronde++) {
    const awal = susunan();
    assert.notDeepEqual(awal, dulu);
    assert.deepEqual([g.round, g.side], [ronde, 0]);
    g.shoot(-Math.PI / 2, 1);
    g.shoot(0, 1); // sentilan saat masih bergerak diabaikan
    assert.equal(g.shots, 11 - 2 * ronde);
    tungguDiam(g);
    assert.deepEqual(susunan(), awal);
    assert.equal(g.side, 1);
    assert.equal(g.round, ronde);
    const sebelum = g.points[0];
    tick(g, 100);
    assert.ok(g.ready());
    g.shoot(-Math.PI / 2, 1);
    tungguDiam(g);
    assert.deepEqual([...g.points], [sebelum, sebelum]);
    dulu = awal;
  }
  assert.equal(g.state, 'win');
  assert.equal(g.why, 'seri');
  assert.ok(g.hits > 0);
  assert.equal(g.score, g.hits);
  assert.equal(g.shots, 0);
  assert.equal(g.stars(), 0);
  assert.equal(g.ready(), false);
});

test('kelereng berdua: P2 membuka tiap ronde, jatah dan skor tetap milik masing-masing', () => {
  const g = make('kelereng', { duo: true, first: 1 });
  const jatah = () => [g.sisaSentilan(0), g.sisaSentilan(1)];
  for (let ronde = 1; ronde <= 5; ronde++) {
    const awal = JSON.stringify(g.balls);
    assert.deepEqual([g.round, g.side], [ronde, 1]);
    assert.deepEqual(jatah(), [6 - ronde, 6 - ronde]);
    g.shoot(-Math.PI / 2, 1);
    assert.deepEqual(jatah(), [6 - ronde, 5 - ronde]);
    tungguDiam(g);
    assert.deepEqual([g.round, g.side], [ronde, 0]);
    assert.equal(JSON.stringify(g.balls), awal);
    g.shoot(0, 0.2);
    tungguDiam(g);
  }
  assert.deepEqual(jatah(), [0, 0]);
  assert.equal(g.state, 'win');
  assert.ok(g.hits > 0);
  assert.deepEqual([...g.points], [0, g.hits]);
  assert.equal(g.stars(), 0);
});

test('kelereng berdua: batal menyentil dan jeda tidak memakan giliran', () => {
  const g = make('kelereng', { duo: true });
  g.point('down', { x: 500, y: 700 });
  g.point('cancel');
  g.point('up', { x: 500, y: 1000 });
  g.key('Space', true); tick(g); g.key('', false); g.key('Space', false);
  assert.deepEqual([g.side, g.shots, g.score], [0, 10, 0]);
  g.point('down', { x: 500, y: 700 }); g.point('up', { x: 500, y: 1000 });
  assert.equal(g.side, 0);
  tungguDiam(g);
  assert.deepEqual([g.side, g.shots, g.points[0], g.points[1]], [1, 9, 2, 0]);
  g.key('Space', true); tick(g, 72); g.key('Space', false);
  tungguDiam(g);
  assert.deepEqual([g.round, g.side, g.shots], [2, 0, 8]);
});

test('kelereng berdua: giliran terakhir tetap dihitung, aturan harian tetap terpisah', () => {
  const g = make('kelereng', { duo: true });
  for (let i = 0; i < 9; i++) { g.shoot(0, 0.2); tungguDiam(g); }
  assert.deepEqual([...g.points], [0, 0]);
  g.shoot(-Math.PI / 2, 1);
  assert.equal(g.state, 'play');
  tungguDiam(g);
  assert.ok(g.points[1] > g.points[0]);
  assert.equal(g.why, 'selesai');
  const harian = make('kelereng', { daily: true, duo: true });
  assert.equal(harian.duo, false);
  assert.equal(harian.shots, 12);
});

test('gobak-sodor: geser, batal sentuh, latihan aman dan waktu berhenti', () => {
  const g = make('gobak-sodor');
  g.calm = true;
  const swipe = (x, y) => { g.point('down', { x: 500, y: 600 }); g.point('up', { x, y }); tick(g); };
  swipe(500, 300);
  assert.deepEqual([g.hits, g.lives, g.time], [0, 3, g.level.time]);
  g.point('down', { x: 200, y: 300 });
  g.point('cancel'); g.point('up', { x: 200, y: 300 });
  assert.equal(g.move, null);
  swipe(200, 600);
  assert.equal(g.lane, -1);
  swipe(500, 300);
  assert.deepEqual([g.hits, g.row, g.score], [1, 1, 100]);
});

test('gobak-sodor: berangkat, berbalik, bonus pulang dan skor harian', () => {
  for (const daily of [false, true]) {
    const g = make('gobak-sodor', { daily });
    const rows = g.level.rows;
    for (let i = 0; i < rows * 2; i++) {
      assert.equal(g.dir, i < rows ? 1 : -1);
      g.lane = [-1, 0, 1].find(lane => g.free(lane));
      g.key(i < rows ? 'ArrowUp' : 'ArrowDown', true);
      g.key('Space', true);
      tick(g);
    }
    assert.deepEqual([g.row, g.laps, g.hits, g.bonus, g.score], [0, 1, rows*2, 1, rows*200+300]);
    assert.equal(g.state, daily ? 'play' : 'win');
    assert.equal(g.stars(), daily ? 0 : 3);
  }
});

test('gobak-sodor: tiga sentuhan penjaga mengakhiri permainan', () => {
  const g = make('gobak-sodor');
  for (let i = 0; i < 3; i++) {
    const lane = [-1, 0, 1].find(l => !g.free(l));
    g.dash(lane);
    tick(g);
  }
  assert.deepEqual([g.state, g.why, g.lives, g.score], ['lose', 'sentuh', 0, 0]);
});
