const { test } = require('node:test'), assert = require('node:assert/strict'), { play } = require('./main.cjs');
test('kelereng: bisa dimenangkan tiap hari, bibit sama hasil sama', () => {
  for (let day = 0; day < 7; day++) { let win = 0; for (let i = 1; i <= 6; i++) win += play('kelereng', { day, seed: i * 31 }, 'biasa').state === 'win'; assert.ok(win >= 1, `hari ${day}: ${win}/6`); }
  const a = play('kelereng', { daily: true, seed: 42 }, 'biasa'), b = play('kelereng', { daily: true, seed: 42 }, 'biasa'); assert.deepEqual([a.score, a.hits, a.t], [b.score, b.hits, b.t]);
});
