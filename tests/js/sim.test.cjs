// node --test tests/js/ : aturan game, tanpa browser.
require('../../public/inti/alat.js'); require('../../public/ulur-tarik/sim.js');
const { test } = require('node:test'), assert = require('node:assert/strict'), { readFileSync } = require('node:fs'), { join } = require('node:path');
const { Game, DAYS, FOES, STEP, GROUND, cross } = globalThis.Sim, { play } = require('./pilot.cjs');
const run = (g, s) => { for (let i = 0; i < s / STEP; i++) g.step(); };
const duel = () => { const g = new Game({ day: 0, seed: 3 }); run(g, 2.2); const f = g.foes[0], me = g.me; g.think = () => {}; Object.assign(f, { hx: 900, x: 400, y: 400, hold: false, v: 70, safe: 0 }); Object.assign(me, { x: 900, y: 300, a: Math.PI, safe: 0 }); return { g, f, me }; };

test('benang bersilangan hanya kalau benar-benar bertemu', () => {
  assert.ok(cross({ hx: 0, x: 100, y: 0 }, { hx: 100, x: 0, y: 0 }));
  assert.equal(cross({ hx: 0, x: 0, y: 0 }, { hx: 100, x: 100, y: 0 }), null);
});
test('yang menarik menggerus, yang diam tergerus', () => {
  const { g, f, me } = duel(); g.press(true); run(g, 0.3); assert.ok(f.hp < f.max - 5, 'lawan tergerus'); assert.ok(me.hp > 98, 'pemain utuh');
});
test('ketukan cepat membalik putaran, tarikan panjang tidak', () => {
  const g = new Game({ day: 0, seed: 1 }); g.press(true); run(g, 0.05); g.press(false); assert.equal(g.me.spin, -1); g.press(true); run(g, 0.4); g.press(false); assert.equal(g.me.spin, -1);
});
test('menukik ke kabel menghabiskan layangan', () => {
  const g = new Game({ day: 0, seed: 1 }); g.me.a = Math.PI / 2; g.me.y = GROUND - 20; g.press(true); run(g, 0.4); assert.equal(g.lives, 2); assert.equal(g.me.alive, false); run(g, 1.3); assert.equal(g.me.alive, true);
});
test('bibit yang sama memberi permainan yang sama', () => {
  const a = play({ width: 1400, daily: true, seed: 42 }, 'jago'), b = play({ width: 1400, daily: true, seed: 42 }, 'jago'); assert.deepEqual([a.score, a.cuts, a.t], [b.score, b.cuts, b.t]);
});
test('tiap hari bisa dimenangkan, dan diam saja selalu kalah', () => {
  DAYS.forEach((d, day) => { let win = 0; for (let i = 1; i <= 12; i++) { win += play({ width: 900, day, seed: i * 31 }, 'jago').state === 'win'; if (i < 4) assert.equal(play({ width: 900, day, seed: i }, 'diam').state, 'lose', d.day); } assert.ok(win >= 4, `${d.day}: ${win}/12`); });
});
