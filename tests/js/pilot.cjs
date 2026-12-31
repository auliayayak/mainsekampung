// Pemain otomatis dengan beberapa tingkat keahlian, untuk mengukur kesulitan tanpa layar.
require('../../public/inti/alat.js'); require('../../public/ulur-tarik/sim.js');
const { Game, STEP } = globalThis.Sim;

const PILOTS = {
  jago:    { aim: 0.14, rest: [0.05, 0.25], aggr: 0.95, smart: true },
  biasa:   { aim: 0.30, rest: [0.30, 0.90], aggr: 0.75, smart: true },
  ceroboh: { aim: 0.60, rest: [0.50, 1.80], aggr: 0.50, smart: false },
  diam:    null,
};

function pilot(game, skill, dt) {
  const k = game.me;
  if (!skill || !k.alive) return;
  // Kejar layangan putus lebih dulu, lalu lawan yang paling dekat.
  const prey = game.loose.find(l => !l.mine && l.t > 0.3 && l.y < 640);
  if (prey && !k.hold && skill.smart) k.goal = { x: prey.x, y: prey.y };
  const foe = game.foes.slice().sort((a, b) => Math.hypot(a.x - k.x, a.y - k.y) - Math.hypot(b.x - k.x, b.y - k.y))[0];
  game.think(k, foe, dt, skill);
}

function play(opts, name) {
  const game = new Game(opts);
  while (game.state === 'play' && game.t < 400) { pilot(game, PILOTS[name], STEP); game.step(); }
  return game;
}

module.exports = { PILOTS, pilot, play };
