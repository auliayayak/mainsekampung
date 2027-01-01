const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const { kode, lokal, kamusGame, halaman, alamat } = require('../../src/bahasa.js');
const games = require('../../src/games.js').default;

test('kamus lima bahasa menjaga parameter skor dan petunjuk tombol', () => {
  const slot = s => (s.match(/\{\d+\}|\|/g) || []).sort();
  for (const group of ['site','home','main', ...Object.keys(games)]) {
    const rows = require('../../src/bahasa/' + group + '.js').default;
    for (const [key, ...translations] of rows) {
      assert.equal(translations.length, kode.length - 1, key);
      for (const msg of translations) {
        assert.ok(msg.trim(), key);
        assert.deepEqual(slot(msg), slot(key), key + ' / ' + msg);
      }
    }
  }
});

test('alamat unik, bahasa Indonesia tetap tanpa awalan', () => {
  assert.equal(alamat('id', '/'), '/');
  assert.equal(alamat('ms', '/#game'), '/ms#game');
  assert.equal(new Set(kode.flatMap(k => halaman.map(p => alamat(k,p)))).size, kode.length * halaman.length);
  assert.equal(lokal('ms').games.congklak.name, 'Congkak');
  assert.equal(lokal('ms').games.kelereng.name, 'Guli');
});

test('menu, latihan, cerita dan tujuh hari tersedia untuk tiap game dan bahasa', () => {
  const read = path => readFileSync('public/' + path, 'utf8');
  for (const lang of kode) for (const slug of Object.keys(games)) {
    assert.ok(kamusGame[slug]);
    const { kamus, isi, games: daftar } = lokal(lang, slug, 'main');
    const context = {
      document: { documentElement: { lang }, getElementById: () => ({ textContent: JSON.stringify(kamus) }) },
      Scene: class {}, Kampung: {}, Main: s => { context.spec = s; },
    };
    for (const f of ['inti/alat.js', slug+'/sim.js', slug+'/game.js']) runInNewContext(read(f), context);
    const { spec, Alat } = context;
    assert.equal(spec.name, daftar[slug].name);
    assert.equal(Alat.url('/main/'+slug), alamat(lang, '/main/'+slug));
    assert.equal(spec.levels.length, 7);
    assert.ok(isi.cara.length && isi.asli.length && isi.tips.length && isi.harian);
    if (lang === 'id') continue;
    for (const day of spec.levels) for (const key of [day.title,day.hint].filter(Boolean))
      assert.ok(kamus[key] || key === 'Mbah Benang', slug + ': ' + key);
    for (const key of [...spec.cara, spec.dailyText, ...spec.teach.map(a=>a[0])]) {
      assert.ok(Object.values(kamus).includes(key), slug + ': ' + key);
    }
    assert.ok(![...isi.cara,...isi.tips,isi.harian].some(s => /\{\d+\}|\||undefined/.test(s)));
  }
});
