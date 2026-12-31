// node tests/js/balance.cjs [game ...] : persentase menang, bintang, dan lama main tiap hari untuk tiap pilot.
// Tiap baris dihitung di thread sendiri.
const { Worker, isMainThread, parentPort, workerData } = require('node:worker_threads');
const { availableParallelism } = require('node:os');
const GAMES = require('./main.cjs').GAMES, N = { congklak: 16, kelereng: 12 };

if (!isMainThread) {
  const { slug, name, width } = workerData, n = N[slug] || 40;
  const play = slug === 'ulur-tarik' ? (o => require('./pilot.cjs').play({ ...o, width }, name)) : (o => require('./main.cjs').play(slug, o, name));
  const cells = Array.from({ length: 7 }, (_, day) => { let win = 0, stars = 0, time = 0; for (let i = 1; i <= n; i++) { const g = play({ day, seed: i * 977 }); if (g.state === 'win') { win++; stars += g.stars(); } time += g.t; } return `${String(Math.round(win / n * 100)).padStart(3)}% ${(win ? stars / win : 0).toFixed(1)}* ${String(Math.round(time / n)).padStart(3)}d`; });
  const daily = Array.from({ length: n }, (_, i) => play({ daily: true, seed: 20270101 + i })).sort((a, b) => a.score - b.score), m = daily[n >> 1];
  parentPort.postMessage(`${(slug + (width ? ' ' + width : '')).padEnd(16)} ${name.padEnd(8)} ${cells.join(' | ')} | harian ${m.score} (${Math.round(m.t)}d)`);
} else {
  const pilih = process.argv.slice(2), jobs = [], row = (slug, width) => ['jago', 'biasa', 'ceroboh', 'diam'].forEach(name => jobs.push({ slug, name, width }));
  const ikut = s => !pilih.length || pilih.includes(s); for (const s of GAMES) if (ikut(s)) row(s); if (ikut('ulur-tarik')) { row('ulur-tarik', 560); row('ulur-tarik', 1400); }
  const out = [], next = async () => { for (let i; (i = jobs.findIndex(j => !j.taken)) >= 0;) { const j = jobs[i]; j.taken = true; out[i] = await new Promise((ok, no) => new Worker(__filename, { workerData: j }).on('message', ok).on('error', no)); } };
  Promise.all(Array.from({ length: Math.max(2, availableParallelism() - 2) }, next)).then(() => console.log(out.join('\n')));
}
