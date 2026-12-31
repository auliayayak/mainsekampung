// Dipakai limits-*.test.cjs: skor permainan jujur harus selalu lolos dari pemeriksaan server (config/games.php).
// Dipecah per berkas karena `node --test` menjalankan tiap berkas bersamaan.
const { test } = require('node:test'), assert = require('node:assert/strict'), { execFileSync } = require('node:child_process'), { join } = require('node:path');
const { play } = require('./main.cjs'), layang = require('./pilot.cjs');
const config = JSON.parse(execFileSync('php', ['-r', `echo json_encode(require 'config/games.php');`], { cwd: join(__dirname, '../..') }));
const cek = (slug, g, hits, bonus) => { const l = config[slug].limits, info = `${slug}: ${g.score} poin, ${hits} hit, ${bonus} bonus, ${g.t.toFixed(1)} detik`; assert.ok(hits <= Math.min(l.max_hits, g.t / l.seconds_per_hit), info); assert.ok(bonus <= Math.min(hits, l.max_bonus ?? hits), info); assert.ok(g.score <= hits * l.hit + bonus * l.bonus, info); };
module.exports = (slug, seeds, skills = ['jago', 'biasa']) => test(`${slug}: batas skor server tidak menolak permainan yang jujur`, () => {
  for (const i of seeds) { if (slug === 'ulur-tarik') for (const width of [560, 1400, 2400]) { const g = layang.play({ width, daily: true, seed: i * 7919 }, 'jago'); cek(slug, g, g.cuts, g.caught); } else for (const p of skills) { const g = play(slug, { daily: true, seed: i * 7919 }, p); if (g.hits) cek(slug, g, g.hits, g.bonus); } }
});
