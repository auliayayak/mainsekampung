// Memuat aturan tiap game di ruang terpisah (semuanya memakai nama global Sim) dan memainkannya dengan pilot.
const vm = require('node:vm'), { readFileSync } = require('node:fs'), { join } = require('node:path'), dir = join(__dirname, '../../public'), cache = {};
/** Semua game yang memakai kerangka bersama. Ulur Tarik punya pilot sendiri di pilot.cjs. */
const GAMES = ['bakso-malam', 'kelereng', 'kejar-setoran', 'engklek', 'congklak', 'petak-umpet', 'ronda-malam', 'kembalian', 'air-ngalir', 'panjat-pinang', 'gobak-sodor', 'panen-mangga', 'pancing-kali', 'balap-karung', 'kartu-jajan', 'usir-hama', 'racik-es', 'antar-surat', 'tendang-bola', 'nyala-lampu', 'sate-bakar', 'bola-bekel', 'adu-gasing', 'batik-tulis', 'perahu-kertas', 'ular-naga', 'makan-kerupuk', 'kunang-kunang', 'giring-bebek', 'angkat-jemuran', 'egrang', 'gebuk-bantal'];
function load(slug) {
  if (cache[slug]) return cache[slug]; const box = vm.createContext({}); for (const f of ['inti/alat.js', slug + '/sim.js']) vm.runInContext(readFileSync(join(dir, f), 'utf8'), box, { filename: f });
  return (cache[slug] = vm.runInContext('({ Sim, Alat })', box));
}
function play(slug, opts, name) {
  const { Sim, Alat } = load(slug), g = new Sim.Game(opts), skill = Sim.SKILL[name];
  while (g.state === 'play' && g.t < 600) { if (skill) Sim.pilot(g, Alat.STEP, skill); g.step(Alat.STEP); g.events.length = 0; }
  return g;
}
module.exports = { load, play, GAMES };
