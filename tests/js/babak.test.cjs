const test = require('node:test');
const assert = require('node:assert/strict');
const { load, GAMES, play } = require('./main.cjs');

const buat = (slug, seed = 11, day = 0) => new (load(slug).Sim.Game)({ day, seed });
const maju = (g, n) => { for (let i = 0; i < n; i++) g.step(1 / 60); };
const sentuh = (g, i) => {
  const [x, y] = g.indeks ? g.pusat(i) : [1000 * (i + .5) / g.cols, 870];
  g.point('down', { x, y });
  g.point('up', { x, y });
};
const tekan = (g, code) => { assert.ok(g.key(code, true, false)); g.key(code, false); };
function tombol(g, i) {
  if (g.langkah) {
    const d = i - (g.pos ?? g.cursor);
    if (g.queue || d) tekan(g, g.queue ? (i ? 'ArrowRight' : 'ArrowLeft') :
      Math.abs(d) === 1 ? (d === 1 ? 'ArrowRight' : 'ArrowLeft') : (d > 0 ? 'ArrowDown' : 'ArrowUp'));
    else tekan(g, 'Space');
    return;
  }
  const dy = Math.floor(i / g.cols) - Math.floor(g.cursor / g.cols), dx = i % g.cols - g.cursor % g.cols;
  for (let j = 0; j < Math.abs(dy); j++) tekan(g, dy > 0 ? 'ArrowDown' : 'ArrowUp');
  for (let j = 0; j < Math.abs(dx); j++) tekan(g, dx > 0 ? 'ArrowRight' : 'ArrowLeft');
  tekan(g, 'Space');
}

for (const slug of GAMES.filter(k => load(k).Sim.Game.prototype instanceof load(k).Alat.Babak)) {
  test(slug + ': latihan lewat sentuhan dan tombol, lalu berhenti sampai pemain siap', () => {
    for (const input of [sentuh, tombol]) {
      const g = buat(slug); g.calm = true;
      for (let i = 0; i < 1800 && !g.hits; i++) {
        if (!g.wait) {
          const opsi = g.saran();
          if (opsi != null) input(g, opsi);
        }
        maju(g, 1);
      }
      maju(g, 120);
      assert.deepEqual([g.hits, g.score, g.lives, g.time], [1, 100, 3, g.level.time], input.name);
      g.calm = false; maju(g, 1);
      assert.ok(g.time < g.level.time);
    }
    assert.equal(play(slug, { day: 0, seed: 11 }, 'diam').state, 'lose');
  });
}
test('petak di luar papan diabaikan dan kartu tidak bisa berpasangan dengan dirinya sendiri', () => {
  const g = buat('kartu-jajan'); maju(g, 30);
  g.point('down', { x: -50, y: 0 }); assert.equal(g.open.length, 0);
  sentuh(g, 0); sentuh(g, 0); assert.equal(g.open.length, 1); assert.equal(g.score, 0);
});
test('sakelar sudut mengubah tiga lampu dan langkah yang sama memulihkan keadaan', () => {
  const g = buat('nyala-lampu', 42, 6), awal = g.lampu.slice(); maju(g, 18);
  sentuh(g, 0); assert.equal(g.lampu.filter((v, i) => v !== awal[i]).length, 3);
  maju(g, 14); sentuh(g, 0); assert.deepEqual(g.lampu, awal);
});
test('semua alamat kurir dapat dijangkau tanpa memotong pagar', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const g = buat('antar-surat', seed, 6);
    for (let i = 0; i < 25 && !g.hits; i++) {
      const j = g.saran();
      assert.ok(g.tetangga(g.pos).includes(j));
      sentuh(g, j); maju(g, 10);
    }
    assert.equal(g.hits, 1);
  }
});
