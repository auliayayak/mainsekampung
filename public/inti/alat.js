// Alat kecil untuk aturan semua game. Berjalan di browser dan di Node.
(function (root) {
'use strict';
const STEP = 1 / 60;
const lang = root.document?.documentElement.lang || 'id';
const locale = ({ en: 'en-GB', ms: 'ms-MY', su: 'su-ID', jv: 'jv-ID' })[lang] || 'id-ID';
const kamus = JSON.parse(root.document?.getElementById('kamus')?.textContent || '{}');
// Ganti parameter sekali saja agar nama pemain tidak dibaca sebagai pola terjemahan.
function t(kunci, ...nilai) {
  const teks = Object.hasOwn(kamus, kunci) ? kamus[kunci] : kunci;
  return nilai.length ? teks.replace(/\{(\d+)\}/g, (_, i) => nilai[i]) : teks;
}
const url = path => lang === 'id' ? path : '/' + lang + (path === '/' ? '' : path);
/** Angka acak yang bisa diulang: bibit sama, urutan sama. */
function random(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x9e3779b9) >>> 0;
    let z = s;
    z = Math.imul(z ^ (z >>> 16), 0x21f0aaad);
    z = Math.imul(z ^ (z >>> 15), 0x735a2d97);
    return ((z ^ (z >>> 15)) >>> 0) / 4294967296;
  };
}
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

/** Sama untuk menu dan beranda. Hari yang dilewati membuka hari berikutnya tanpa memberi bintang. */
function progres(bintang, lewati) {
  const won = HARI.map((_, i) => [1, 2, 3].includes(bintang?.[i]) ? bintang[i] : 0);
  const skip = Array.isArray(lewati) ? lewati : [];
  const batas = won.findIndex((n, i) => !n && !skip.includes(i));
  const next = batas < 0 ? HARI.length - 1 : batas;
  const total = won.reduce((a, b) => a + b, 0);
  const selesai = won.filter(Boolean).length;
  // Utamakan hari yang belum menang, termasuk yang pernah dilewati.
  const palingSedikit = Math.min(...won);
  const saran = palingSedikit === 3 ? null : won.indexOf(palingSedikit);
  return { won, next, total, selesai, saran };
}

/** Dasar semua permainan selain Ulur Tarik: status, waktu, skor, dan peristiwa untuk layar. */
class Dasar {
  constructor(opts, levels, harian) {
    this.rnd = random(opts.seed || 1); this.daily = !!opts.daily; this.index = opts.day || 0;
    this.level = this.daily ? { day: 'Hari ini', title: 'Tantangan harian', ...harian } : { day: HARI[this.index], ...levels[this.index] };
    this.time = this.level.time || 0; this.t = 0; this.state = 'play'; this.why = ''; this.end = 0;
    this.score = 0; this.hits = 0; this.bonus = 0; this.combo = 0; this.lives = this.level.lives ?? 3; this.lost = 0; this.calm = false; this.events = [];
  }
  emit(type, data) { this.events.push(Object.assign({ type }, data)); }
  finish(state, why) { if (this.state !== 'play') return; this.state = state; this.why = why; this.emit(state, { why }); }
  hurt(why) { this.lives--; this.lost++; this.combo = 0; if (this.lives <= 0) this.finish('lose', why); }
  pick(list) { return list[Math.floor(this.rnd() * list.length)]; }
  stars() { return this.state !== 'win' || this.daily ? 0 : Math.max(1, 3 - this.lost); }
  /** Mengurangi waktu; true kalau permainan sudah berhenti. */
  clock(dt) {
    this.t += dt;
    if (this.state !== 'play') { this.end += dt; return true; }
    if (this.level.time && !this.calm && (this.time -= dt) <= 0) { this.time = 0; this.finish(this.daily ? 'win' : 'lose', 'magrib'); return true; }
    return false;
  }
}

/* ---------- game hari ini ---------- */
const WIB = 7 * 36e5, SEHARI = 864e5;
/** Tanggal WIB, misalnya 2027-01-31. Tantangan harian berganti bersamanya. */
const tanggal = (waktu = Date.now()) => new Date(waktu + WIB).toISOString().slice(0, 10);
/** Satu game untuk semua orang di hari itu, bergiliran sampai semuanya kebagian. Urutan `kunci` tidak berpengaruh. */
const gameHariIni = (kunci, waktu = Date.now()) => [...kunci].sort()[Math.floor((waktu + WIB) / SEHARI) % kunci.length];
/** Jam penuh yang tersisa sampai tengah malam WIB. */
const sisaJam = (waktu = Date.now()) => Math.floor((SEHARI - (waktu + WIB) % SEHARI) / 36e5);
/** Berapa hari berturut-turut pemain main. `lama` = catatan sebelumnya, { hari, jumlah } atau null. */
const beruntun = (lama, hari = tanggal()) => lama?.hari >= hari ? lama : { hari, jumlah: lama?.hari === kemarin(hari) ? (lama.jumlah | 0) + 1 : 1 };
const kemarin = hari => new Date(Date.parse(hari) - SEHARI).toISOString().slice(0, 10);
/** Tujuh matahari kecil: yang menyala mengikuti hitungan, dan mulai lagi tiap minggu. */
const matahari = jumlah => Array.from({ length: 7 }, (_, i) => `<i${i <= (jumlah - 1) % 7 ? ' class="ya"' : ''}></i>`).join('');

/* ---------- tautan tantangan ---------- */
/** Ekor alamat yang membawa skor penantang: ?harian&dari=Budi&skor=2300&hari=2027-01-01. Tanpa nama kalau pemain belum menulisnya. */
const tautan = ({ nama = '', skor, hari }) => `?harian${nama ? `&dari=${encodeURIComponent(nama)}` : ''}&skor=${skor}&hari=${hari}`;
/** Membaca ekor alamat tadi. Siapa pun bisa mengetik isinya, jadi yang tidak wajar diabaikan: hasilnya null, atau nama kosong. Aturan nama sama dengan src/server/nama.js. */
function penantang(cari, hariIni = tanggal()) {
  const q = new URLSearchParams(cari), skor = q.get('skor') ?? '', hari = q.get('hari') ?? '', nama = (q.get('dari') ?? '').trim();
  if (!/^\d{1,7}$/.test(skor) || +skor < 1 || !/^\d{4}-\d\d-\d\d$/.test(hari) || Number.isNaN(Date.parse(hari)) || hari > hariIni) return null;
  return { nama: /^[\p{L}\p{N}][\p{L}\p{N} ._'-]{1,13}$/u.test(nama) ? nama : '', skor: +skor, hari };
}
/** Hanya teruskan data tantangan yang sah saat membuka aturan dan kembali ke game. */
function jalurHarian(cari) {
  const lawan = penantang(cari);
  return lawan ? tautan(lawan) : new URLSearchParams(cari).has('harian') ? '?harian' : '';
}
root.Alat = { STEP, random, clamp, HARI, progres, Dasar, tanggal, gameHariIni, sisaJam, beruntun, kemarin, matahari, tautan, penantang, jalurHarian, t, url, locale, JUMLAH_WARGA: 30 };
})(globalThis);
