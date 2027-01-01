const test = require('node:test');
const assert = require('node:assert/strict');
const { existsSync, readdirSync, readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const { load } = require('./main.cjs');

const box = vm.createContext({});
for (const file of ['alat.js', 'kampung.js']) {
  vm.runInContext(readFileSync(join(__dirname, '../../public/inti', file), 'utf8'), box, { filename: file });
}
const { WARGA, wajah } = box.Kampung;

test('tiap warga punya sosok, dan semua pose, raut, barang, serta hewan bisa digambar', () => {
  const layar = vm.createContext({ Path2D: class {} });
  for (const file of ['alat.js', 'kampung.js', 'hewan.js', 'lewat.js', 'tempat.js']) {
    vm.runInContext(readFileSync(join(__dirname, '../../public/inti', file), 'utf8'), layar, { filename: file });
  }
  // Kanvas tiruan: semua ukuran harus berupa angka, dan save/restore harus seimbang.
  let dalam = 0;
  const c = new Proxy({}, {
    get: (_, nama) => (...isi) => {
      if (nama === 'save') dalam++;
      if (nama === 'restore') dalam--;
      for (const v of isi) if (typeof v === 'number') assert.ok(Number.isFinite(v), String(nama));
      return { addColorStop() {} };
    },
    set: () => true,
  });
  const { Kampung: K } = layar;
  const gambar = (...a) => { K.orang(c, 0, 0, 1, ...a); assert.equal(dalam, 0); };
  for (const [i, d] of K.WARGA.entries()) {
    assert.ok(d.tubuh === 'biasa' || K.TUBUH[d.tubuh], 'tubuh ' + i);
    assert.ok(K.BARANG[d.barang], 'barang ' + i);
    assert.match(d.bawah, /^(celana|panjang|training|rok|rokpanjang|sarung|jarik|gamis)$/, 'bawahan ' + i);
    assert.match(d.rahang, /^(bulat|lonjong|lancip|kotak|tembem)$/, 'rahang ' + i);
    assert.match(d.mata, /^(titik|bulat|sipit|sayu)$/, 'mata ' + i);
    assert.match(d.hidung, /^(kecil|lebar|besar|mancung)$/, 'hidung ' + i);
    assert.ok(!d.teman || K.TEMAN[d.teman] || ['bilah', 'dengar'].includes(d.teman), 'teman ' + i);
    assert.match(d.alas, /^(sepatu|sandal|nyeker|bot|selop)$/, 'alas kaki ' + i);
    for (const pose of ['', 'lari', 'engklek', 'jaga', 'jongkok']) gambar(i, { pose, langkah: 0.8, lompat: 0.5 });
    gambar(i, { pose: 'bawa', t: 1 }); gambar(i, { rata: true });
    K.penonton(c, 0, 0, 1, i, { t: 1 }); assert.equal(dalam, 0);
  }
  for (const pose of ['', 'lari', 'jaga', 'engklek', 'hitung', ...Object.keys(K.GAYA)]) for (const t of [0, 1]) gambar(4, { pose, t });
  for (const rasa of Object.keys(K.RAUT)) for (const i of [1, 8]) gambar(i, { rasa });
  for (const bawa of Object.keys(K.BARANG)) for (const t of [0, 1]) gambar(0, { bawa, t });
  for (const jenis of Object.keys(K.HEWAN)) for (const aksi of ['', 'jalan', 'tidur', 'patuk', 'kokok', 'renang', 'makan', 'terbang']) {
    K.hewan(c, jenis, 0, 0, 1, { t: 1, aksi }); assert.equal(dalam, 0);
  }
  // Rombongan yang melintas, siang dan malam, termasuk saat gerak dikurangi (t = 0).
  for (const [nama, [lebar, lukis]] of Object.entries(K.ROMBONGAN)) for (const t of [0, 1.3]) for (const malam of [false, true]) {
    assert.ok(lebar > 0, nama); lukis(c, t, malam); assert.equal(dalam, 0, nama);
  }
  for (let t = 0; t < 400; t += 7) { K.lewat(c, Object.keys(K.ROMBONGAN), -300, 1300, 200, t); assert.equal(dalam, 0); }
  for (const t of [0, 1]) { K.ondel(c, 0, 0, 1, t, t); K.perahu(c, 0, 0, 1, 10, t); assert.equal(dalam, 0); }
  // Penanda tempat dan suasana, siang dan malam, bergerak dan diam.
  for (const malam of [false, true]) {
    for (const jenis of Object.keys(K.TEMPAT)) for (const t of [null, 0, 1.7]) { K.tempat(c, [[jenis, 10, 0.8]], 400, { malam, t }); assert.equal(dalam, 0, jenis); }
    for (let hari = 0; hari < 7; hari++) {
      assert.ok(K.suasana(hari, malam).nama);
      for (const t of [0, 0.4, 9.3, 77]) { K.cuaca(c, { hari, malam, L: -200, R: 1200, T: -150, B: 1300, cakrawala: 400, atap: hari % 2 ? 50 : undefined }, t); assert.equal(dalam, 0); }
    }
    assert.equal(new Set(K.SUASANA[malam ? 'malam' : 'siang'].map(s => s.nama)).size, 7);
  }
  for (const index of [0, 6]) assert.equal(K.hariSuasana({ index }), index);
  assert.ok([0, 1, 2, 3, 4, 5, 6].includes(K.hariSuasana({ daily: true, index: 0 })));
  // Warga rekaan sebuah game tidak perlu punya sosok.
  gambar({ shirt: '#ffffff', skin: '#c98a58', hair: '#d8443a', style: 'topi' }, { pose: 'bawa' });
});

test('semua indeks warga di simulasi punya gambar dan bisa muncul sebagai avatar', () => {
  assert.equal(box.Alat.JUMLAH_WARGA, WARGA.length);
  const muncul = new Set();
  for (let i = 0; i < 1000; i++) {
    const nama = 'Warga ' + i;
    const id = wajah(nama);
    assert.ok(WARGA[id]);
    assert.equal(wajah(nama), id);
    muncul.add(id);
  }
  assert.equal(muncul.size, WARGA.length);
});

test('setiap potret punya nama dan kesempatan yang sama untuk tampil sebagai tamu', () => {
  const nama = box.Kampung.namaWarga;
  assert.equal(nama.length, WARGA.length);
  assert.equal(new Set(nama).size, WARGA.length);
  const hasil = new Map();
  for (let i = 0; i < 360; i++) {
    const id = wajah(String.fromCharCode(400 + i));
    hasil.set(id, (hasil.get(id) || 0) + 1);
  }
  for (let i = 0; i < WARGA.length; i++) assert.equal(hasil.get(i), 6);
});

test('tiga kostum dapat dipakai semua warga tanpa mengubah wajah atau baju asli', () => {
  for (const [i, asli] of WARGA.entries()) {
    assert.equal(box.Kampung.busana(i, 0), asli);
    const gaya = [1, 2, 3].map(k => box.Kampung.busana(i, k));
    assert.equal(new Set(gaya.map(d => d.shirt)).size, 3);
    for (const d of gaya) {
      assert.notEqual(d, asli);
      assert.equal(d.skin, asli.skin);
      assert.equal(d.style, asli.style);
    }
  }
});

test('petunjuk latihan Sate Bakar menunggu tusuk yang sama matang di kedua sisi', () => {
  const { Sim } = load('sate-bakar');
  const g = new Sim.Game({ day: 0, seed: 12 });
  g.calm = true;
  g.update(3);
  assert.equal(g.saran(), 0);
  g.aksi(0);
  assert.equal(g.saran(), undefined);
  g.update(2.5);
  assert.equal(g.saran(), 0);
});

test('antrean Kembalian bergilir satu kampung sebelum mengulang', () => {
  const { Sim } = load('kembalian');
  const g = new Sim.Game({ day: 0, seed: 8 });
  const antrean = Array.from({ length: WARGA.length }, () => g.make().who);
  assert.equal(new Set(antrean).size, WARGA.length);
  assert.equal(g.make().who, antrean[0]);
});

const wargaPertama = {
  'bakso-malam': g => { g.step(0.35); return g.queue.find(Boolean).who; },
  'kejar-setoran': g => g.stops[0].wait[0].who,
  'panjat-pinang': g => g.hang,
  kembalian: g => g.line[0].who,
};
for (const [slug, pilih] of Object.entries(wargaPertama)) {
  test(slug + ' bisa dimulai dengan setiap warga', () => {
    const { Sim } = load(slug);
    const ids = new Set();
    for (let seed = 1; seed <= 500 && ids.size < WARGA.length; seed++) {
      const id = pilih(new Sim.Game({ day: 0, seed }));
      assert.ok(WARGA[id]);
      ids.add(id);
    }
    assert.equal(ids.size, WARGA.length);
  });
}

test('rombongan yang dipanggil setiap game memang ada gambarnya', () => {
  const folder = join(__dirname, '../../public'), ada = readFileSync(join(folder, 'inti/lewat.js'), 'utf8');
  let jumlah = 0;
  for (const slug of readdirSync(folder)) {
    const file = join(folder, slug, 'scene.js');
    if (!existsSync(file)) continue;
    const daftar = [...readFileSync(file, 'utf8').matchAll(/(?:rombongan = |lewat(?:\?\.)?\(c, (?:bulan \? )?)(\[[^\]]+\])/g)];
    for (const [, isi] of daftar) for (const nama of isi.match(/\w+/g)) { jumlah++; assert.match(ada, new RegExp('^  ' + nama + ': \\[', 'm'), slug + ': ' + nama); }
  }
  assert.ok(jumlah > 20);
});

test('penanda tempat yang dipanggil setiap game memang ada gambarnya', () => {
  const folder = join(__dirname, '../../public'), ada = readFileSync(join(folder, 'inti/tempat.js'), 'utf8');
  let jumlah = 0;
  for (const slug of readdirSync(folder)) {
    const file = join(folder, slug, 'scene.js');
    if (!existsSync(file)) continue;
    for (const [, nama] of readFileSync(file, 'utf8').matchAll(/\['(\w+)', (?:-?\d+|w \* [\d.]+), [\d.]+\]/g)) { jumlah++; assert.match(ada, new RegExp('^  ' + nama + ': \\{ diam', 'm'), slug + ': ' + nama); }
  }
  assert.ok(jumlah > 25, String(jumlah));
});
