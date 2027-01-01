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
