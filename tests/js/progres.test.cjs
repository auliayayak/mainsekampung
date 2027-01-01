const { test } = require('node:test');
const assert = require('node:assert/strict');
const { progres } = require('./main.cjs').load('congklak').Alat;

test('progres: hari dilewati terbuka tetapi belum menang', () => {
  const g = progres({ 0: 3, 2: 2 }, [1]);
  assert.deepEqual([g.total, g.selesai, g.next, g.saran], [5, 2, 3, 1]);
  const ulang = progres({ 0: 3, 1: 1, 2: 2 }, [1]);
  assert.deepEqual([ulang.total, ulang.selesai, ulang.next, ulang.saran], [6, 3, 3, 3]);
});

test('progres: tujuh hari selesai mengutamakan bintang paling sedikit', () => {
  const g = progres([3, 2, 1, 3, 1, 2, 3]);
  assert.deepEqual([g.total, g.selesai, g.next, g.saran], [15, 7, 6, 2]);
  const penuh = progres(Array(7).fill(3));
  assert.deepEqual([penuh.total, penuh.selesai, penuh.next, penuh.saran], [21, 7, 6, null]);
});

test('progres: penyimpanan kosong atau rusak tidak memberi bintang maupun membuka hari', () => {
  for (const data of [null, undefined, true, '1111111', { 0: 4, 1: 0.5, 2: -1, 3: '3', 7: 2 }]) {
    const g = progres(data, '0123456');
    assert.deepEqual([g.total, g.selesai, g.next, g.saran], [0, 0, 0, 0]);
  }
});

test('progres: saran selalu bisa dimainkan untuk setiap kombinasi menang dan lewati', () => {
  for (let n = 0; n < 3 ** 7; n++) {
    const hasil = Array.from({ length: 7 }, (_, i) => Math.floor(n / 3 ** i) % 3);
    const g = progres(hasil.map(v => v === 1 ? 3 : 0), hasil.flatMap((v, i) => v === 2 ? [i] : []));
    if (g.saran !== null) assert.ok(g.saran >= 0 && g.saran <= g.next);
  }
});
