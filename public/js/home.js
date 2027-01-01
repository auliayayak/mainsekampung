// Halaman depan: langit yang bisa dimainkan, bintang yang terkumpul, dan papan skor.
(() => {
'use strict';
const { Game, STEP, clamp } = Sim, $ = (s, r = document) => r.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PILOT = { aim: 0.26, rest: [0.35, 1.1], aggr: 0.7, smart: true };

/* langit: permainan sungguhan, dengan pilot otomatis sampai pengunjung memegangnya */
const box = $('#langit'), cv = $('canvas', box), scene = new Scene(cv, { calm, maxPixels: 1.8e6 });
let game, last = 0, seen = true, siap = false, antre = 0, gulir = -1, mine = 0, lag = 0;
const fresh = () => { game = new Game({ width: scene.W, daily: true, seed: Math.floor(Math.random() * 1e9) }); game.t = 25; game.lives = 99; scene.clear(); };
const size = () => { const w = scene.W, r = box.getBoundingClientRect(); scene.ruang = r.width <= 860 ? $('.ajak').getBoundingClientRect().bottom - r.top : 0; /* di HP tulisannya selebar layar, jadi layangan terbang di bawahnya */ scene.resize(r.width, r.height); gulir = -1; if (!game || w !== scene.W) fresh(); };
const jalan = () => { if (siap && seen) antre ||= requestAnimationFrame(frame); };
// Warna beranda mengikuti waktu kampung (WIB). Arena Ulur Tarik tetap memakai jam permainan.
let warnaLangit, menitTerakhir;
const judulSore = $('.judul-rak h2').textContent;
function suasana() {
  const menit = Math.floor(Date.now() / 60000);
  if (menit !== menitTerakhir) {
    menitTerakhir = menit;
    const jam = (menit / 60 + 7) % 24;
    scene.waktu = jam < 5 || jam >= 19 ? 'malam' : jam < 10 ? 'pagi' : jam < 15 ? 'siang' : jam < 17.5 ? 'sore' : 'senja';
    box.dataset.waktu = scene.waktu;
    const judul = { pagi: 'Pagi ini main apa?', siang: 'Siang ini main apa?', malam: 'Malam ini main apa?' };
    $('.judul-rak h2').textContent = Alat.t(judul[scene.waktu] || judulSore);
    warnaLangit = { pagi: .18, siang: 0, sore: .34, senja: .67, malam: 1 }[scene.waktu];
  }
  return warnaLangit;
}
function frame(now) {
  antre = 0; jalan(); if (now - last < 9.5) return; // berhenti selama langitnya tidak terlihat; layar 120 Hz ke atas cukup separuhnya
  let dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
  if (!seen || document.hidden) return;
  const awal = suasana();
  if (calm && mine <= 0) { lag = dt = 0; if (gulir === scrollY) return; } else lag += dt; // gerak dikurangi: langit diam sampai pengunjung memegangnya
  gulir = scrollY;
  while (lag >= STEP) { lag -= STEP; if (kendali === null && (mine -= STEP) <= 0 && game.me.alive) { const foe = game.foes[0]; game.think(game.me, foe, STEP, PILOT); } game.time = 60; game.lives = 99; game.step(); }
  for (const e of game.events.splice(0)) scene.handle(e);
  scene.draw(game, dt, clamp(awal + scrollY / box.offsetHeight * 0.95, 0, 1));
}
const ukuran = new ResizeObserver(size);
ukuran.observe(box); ukuran.observe($('.ajak')); size();
new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; jalan(); }).observe(box);
const hold = on => { if (on && mine <= 0) game.me.hold = false; mine = 5; game.press(on); };
let kendali = null;
function tarik(id) { if (kendali !== null) return; kendali = id; hold(true); }
let sudahMencoba = false;
function lepas(id, selesai = false) {
  if (kendali === null || kendali !== id) return;
  kendali = null; hold(false);
  if (selesai && !sudahMencoba) {
    sudahMencoba = true;
    $('#petunjuk-langit').textContent = Alat.t("Lanjut adu layangan di");
  }
}
cv.addEventListener('pointerdown', e => { if (e.button || kendali !== null) return; try { cv.setPointerCapture(e.pointerId); } catch {} tarik(e.pointerId); });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(t, e => lepas(e.pointerId, t === 'pointerup'));
cv.addEventListener('keydown', e => {
  if (!['Space', 'Enter'].includes(e.code) || e.ctrlKey || e.altKey || e.metaKey) return;
  e.preventDefault(); if (!e.repeat) tarik(e.code);
});
cv.addEventListener('keyup', e => lepas(e.code, true));
cv.addEventListener('blur', () => lepas(kendali));
addEventListener('blur', () => lepas(kendali));
cv.addEventListener('click', e => { if (!e.detail && kendali === null) { tarik('klik'); lepas('klik', true); } });
cv.addEventListener('contextmenu', e => e.preventDefault());
if (calm) { for (let i = 0; i < 200; i++) game.step(); game.events.length = 0; }
document.fonts.ready.then(size); document.fonts.load('40px Chango').finally(() => { siap = true; jalan(); }); cv.addEventListener('contextrestored', () => { scene.ukuran = ''; size(); });

/* tiga warga di ajakan GitHub; yang di tengah mengangkat bintang */
{
  const c = $('#warga').getContext('2d'); c.scale(2, 2);
  for (const [x, s, siapa, arms, look, pose, rasa] of [[92, 1.02, 3, 0, 1, 'tepuk', ''], [368, 1.1, 6, 0, -1, 'joget', 'kagum'], [230, 1.12, 4, 1, 0, '', 'tawa']]) Kampung.orang(c, x, 345, s, siapa, { mood: 0.95, t: 0.4, arms, look, pose, rasa, rata: siapa === 4 });
  c.translate(230, 56); c.rotate(-0.12); c.scale(4.4, 4.4); c.translate(-12, -12); const p = new Path2D('M12 1.8l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.6 5.7 21.2l1.5-7.1L1.8 9.2 9 8.4z'); c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = '#1d2359'; c.stroke(p); c.fillStyle = '#ffd23f'; c.fill(p);
}

/* mengajak teman: menu berbagi di HP, menyalin tautan di laptop */
{
  const b = $('#ajak-teman'), kata = b.textContent, isi = { title: 'Main Sekampung', text: Alat.t("Main layangan, congklak, dan game kampung lain, gratis di browser:"), url: location.origin + Alat.url('/') };
  b.addEventListener('click', async () => {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) try { return await navigator.share(isi); } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(isi.url); b.textContent = Alat.t("Tautan tersalin"); } catch { b.textContent = Alat.t("Gagal menyalin"); } setTimeout(() => { b.textContent = kata; }, 2200);
  });
  $('.dukung a').addEventListener('click', () => { try { localStorage.setItem('mainsekampung:github', '"sudah"'); } catch {} }); // ajakan yang sama di dalam game berhenti
}

// Satu pembacaan progres untuk pintasan, ringkasan dan bintang pada kartu game.
function baca(kunci) {
  try { return JSON.parse(localStorage.getItem(Simpan.kunci(kunci))); } catch { return null; }
}
const panelProgres = $('#progres'), daftarProgres = all('[data-progres]', panelProgres);
function tampilkanProgres() {
  const link = $('#lanjut-main'), terakhir = baca('mainsekampung:lanjut');
  const panel = panelProgres, daftar = daftarProgres;
  const berjalan = [], ulangi = [], baru = [], lengkap = [];
  const hari = Alat.HARI.length, maks = hari * 3;
  let bintang = 0, selesai = 0;
  link.hidden = true;
  for (const item of daftar) {
    const slug = item.dataset.progres, path = Alat.url('/main/' + slug);
    const g = Alat.progres(baca(slug + ':bintang'), baca(slug + ':lewati'));
    bintang += g.total;
    selesai += g.selesai;
    if (terakhir?.slug === slug && Number.isInteger(terakhir.day) && terakhir.day >= 0 && terakhir.day <= g.next) {
      link.href = path + '?lanjut';
      $('strong', link).textContent = $('strong', item).textContent;
      $('small', link).textContent = Alat.t("Hari {0} · {1}/21 bintang", terakhir.day + 1, g.total);
      link.hidden = false;
    }
    const kartu = $('[data-game="' + slug + '"] .info');
    let label = $('.koleksi', kartu);
    if (g.total) {
      if (!label) { label = document.createElement('span'); label.className = 'koleksi'; kartu.append(label); }
      label.textContent = Alat.t("Bintangmu {0} dari 21", g.total);
    } else label?.remove();

    const ulang = g.selesai === hari || (g.saran !== null && g.saran < g.next);
    const kelompok = g.saran === null ? lengkap : g.selesai === hari ? ulangi : g.total || g.next ? berjalan : baru;
    kelompok.push(item.parentElement);
    $('small', item).textContent = Alat.t("{0}/{1} bintang", g.total, maks);
    $('b', item).textContent = g.saran === null ? Alat.t("Bintang lengkap!") :
      ulang ? Alat.t("Ulangi hari {0}", g.saran + 1) :
      g.saran === 0 ? Alat.t("Mulai hari 1") : Alat.t("Lanjut hari {0}", g.saran + 1);
    item.href = g.saran === null ? path : path + '?solo=' + (g.saran + 1);
    item.classList.toggle('lengkap', g.saran === null);
  }
  const kapasitas = daftar.length * maks;
  const jumlah = Alat.t("{0}/{1} bintang", bintang, kapasitas);
  const rampung = Alat.t("{0}/{1} hari selesai", selesai, daftar.length * hari);
  $('#solo-profil strong').textContent = jumlah;
  $('#solo-profil span').textContent = rampung;
  panel.hidden = !bintang;
  if (!bintang) { panel.open = false; return; }
  // Pertahankan fokus pemain saat tab lain memperbarui bintang.
  const list = $('ul', panel);
  if (!list.contains(document.activeElement)) list.replaceChildren(...berjalan, ...ulangi, ...baru, ...lengkap);
  $('summary strong', panel).textContent = jumlah;
  $('summary span', panel).textContent = rampung;
  Object.assign($('progress', panel), { max: kapasitas, value: bintang });
}
tampilkanProgres();
addEventListener('pageshow', tampilkanProgres);
addEventListener('progres-akun', tampilkanProgres);
addEventListener('storage', e => {
  if (!e.key || e.key === 'mainsekampung:lanjut' || /:(bintang|lewati)$/.test(e.key)) tampilkanProgres();
});

// Filter memakai kartu asli agar tautan harian, rekor dan progres selalu sama.
const rak = $('.rak'), cari = $('#cari-game'), tombol = all('[data-pilah]');
const jenis = $('#jenis-game');
const hasil = $('#temuan span'), reset = $('#temuan button');
const kunciFavorit = 'mainsekampung:favorit', kunjungan = 'mainsekampung:riwayat';
let pilihan = 'semua';
const daftarLokal = key => { const x = baca(key); return Array.isArray(x) ? x : []; };
const normal = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
function saring() {
  const teks = normal(cari.value), kategori = jenis.value.split(' '), aktif = !!teks || !!jenis.value || pilihan !== 'semua';
  const suka = daftarLokal(kunciFavorit), baru = daftarLokal(kunjungan);
  const grup = pilihan === 'favorit' ? suka : pilihan === 'riwayat' ? baru : pilihan.split(' ');
  $('[data-pilah="riwayat"]').hidden = !baru.length && pilihan !== 'riwayat';
  for (const b of tombol) b.setAttribute('aria-pressed', String(b.dataset.pilah === pilihan));
  rak.classList.toggle('disaring', aktif);
  let n = 0;
  for (const a of all('[data-game]', rak)) {
    const k = a.dataset.game, li = a.parentElement;
    const label = [$('h3', a).textContent, $('.jenis', a).textContent, k.replaceAll('-', ' ')].join(' ');
    li.hidden = (!!jenis.value && !kategori.includes(k)) || (pilihan !== 'semua' && !grup.includes(k)) || !normal(label).includes(teks);
    li.style.order = pilihan === 'riwayat' ? baru.indexOf(k) : '';
    $('.favorit', li).setAttribute('aria-pressed', String(suka.includes(k)));
    if (!li.hidden) n++;
  }
  rak.classList.toggle('tunggal', aktif && n === 1);
  hasil.textContent = !aktif ? '' : n ? Alat.t('{0} game', n) : Alat.t(pilihan === 'favorit' && !suka.length ?
    'Belum ada favorit. Ketuk hati di sampul game yang kamu suka.' : 'Belum ada yang cocok. Coba nama lain.');
  reset.hidden = !aktif;
}
for (const b of tombol) b.onclick = () => { pilihan = b.dataset.pilah; saring(); };
reset.onclick = () => { pilihan = 'semua'; cari.value = ''; jenis.value = ''; saring(); cari.focus(); };
cari.oninput = jenis.onchange = saring;
for (const b of all('.favorit', rak)) b.onclick = () => {
  const k = $('[data-game]', b.parentElement).dataset.game, suka = new Set(daftarLokal(kunciFavorit));
  if (suka.has(k)) suka.delete(k); else suka.add(k);
  try { localStorage.setItem(Simpan.kunci(kunciFavorit), JSON.stringify([...suka])); }
  catch { hasil.textContent = Alat.t('Favorit tidak tersimpan. Izinkan penyimpanan di browser.'); return; }
  saring();
  if (b.parentElement.hidden) $('[data-pilah="favorit"]').focus();
};
saring();
addEventListener('pageshow', saring);
addEventListener('progres-akun', saring);
addEventListener('storage', e => { if (!e.key || [kunciFavorit, kunjungan].map(Simpan.kunci).includes(e.key)) saring(); });

/* main beruntun: hanya tampil kalau hitungannya masih berjalan */
function tampilkanRentetan() {
  const c = baca('mainsekampung:beruntun');
  $('#sore').hidden = true;
  const hari = Alat.tanggal(), n = c?.jumlah | 0, sudah = c?.hari === hari;
  if (n && (sudah || c.hari === Alat.kemarin(hari))) {
    $('#sore span').innerHTML = Alat.matahari(n); $('#sore').hidden = false;
    $('#sore strong').textContent = sudah ? (n > 1 ? Alat.t("{0} sore berturut-turut. Sampai besok!", n) : Alat.t("Kamu sudah main hari ini. Sampai besok!")) : n > 1 ? Alat.t("{0} sore berturut-turut. Main hari ini supaya jadi {1}.", n, n + 1) : Alat.t("Kemarin kamu main. Main hari ini supaya jadi 2 sore berturut-turut.");
  }
}

tampilkanRentetan();
addEventListener('progres-akun', tampilkanRentetan);
addEventListener('pageshow', tampilkanRentetan);

/* memasang di layar HP: tombolnya hanya muncul kalau browser mengizinkan */
addEventListener('beforeinstallprompt', e => { e.preventDefault(); $('#pasang').hidden = false; $('#pasang button').onclick = async () => { $('#pasang').hidden = true; await e.prompt(); }; });

/* ---------- papan skor ---------- */
const ribu = n => n.toLocaleString(Alat.locale), buat = (tag, isi, kelas = '') => Object.assign(document.createElement(tag), { textContent: isi, className: kelas });
const PANAH = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const bagian = $('#papan'), kabar = $('#kabar'), kelompok = $('.kelompok').cloneNode(true);

/* panggung malam di belakang podium */
{
  const wadah = $('.panggung'), kanvas = $('.panggung>canvas'), c = kanvas.getContext('2d'), { bulat, kotak, town } = Kampung;
  new ResizeObserver(() => {
    const w = wadah.clientWidth, h = wadah.clientHeight, d = Math.min(devicePixelRatio || 1, 2), k = h / 700, W = w / k; kanvas.width = w * d; kanvas.height = h * d; c.setTransform(k * d, 0, 0, k * d, 0, 0);
    const langit = c.createLinearGradient(0, 0, 0, 620); langit.addColorStop(0, '#2b2f7d'); langit.addColorStop(0.6, '#7a3f9a'); langit.addColorStop(1, '#ff8a5c'); c.fillStyle = langit; c.fillRect(0, 0, W, 700);
    const acak = Alat.random(5); for (let i = 0; i < 26; i++) bulat(c, acak() * W, acak() * 300, 1.5 + acak() * 2.5, 'rgba(255,244,200,.75)');
    c.save(); c.translate(0, -330); town(c, W, 1030, true); c.restore();
    for (const [y, turun, geser] of [[120, 70, 0], [150, 96, 0.5]]) { // dua untai lampu, seperti malam tujuh belasan
      c.strokeStyle = '#141842'; c.lineWidth = 4; c.beginPath(); c.moveTo(-10, y); c.quadraticCurveTo(W / 2, y + turun * 2, W + 10, y); c.stroke();
      const n = Math.round(W / 92); for (let i = 0; i < n; i++) { const t = (i + 0.5 + geser * 0.5) / n, x = W * t, ly = y + turun * 4 * t * (1 - t) + 15, warna = ['#ffd23f', '#ff5c97', '#8fe0ee'][i % 3]; c.globalAlpha = 0.22; bulat(c, x, ly, 25, warna); c.globalAlpha = 1; bulat(c, x, ly, 9, warna); }
    }
    kotak(c, -10, 652, W + 20, 60, 0, '#6b3f2a'); kotak(c, -10, 652, W + 20, 10, 0, '#a8683f'); c.fillStyle = 'rgba(30,16,60,.35)'; for (let x = 60; x < W; x += 120) c.fillRect(x, 662, 4, 40);
  }).observe(wadah);
}
/** Avatar pilihan pemain dipertahankan, termasuk jika ada dua yang sama. */
function podium(baris, kosong) {
  const dipakai = [];
  all('.podium li').forEach((li, i) => {
    const b = baris[i], cv = $('canvas', li), c = cv.getContext('2d'); let siapa = b ? b.wajah ?? Kampung.wajah(b.name) : [4, 3, 6][i];
    if (b?.wajah == null) while (dipakai.includes(siapa)) siapa = (siapa + 1) % Kampung.WARGA.length;
    dipakai.push(siapa);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, cv.width, cv.height); c.scale(2, 2); Kampung.orang(c, 65, 209, 0.97, Kampung.busana(siapa, b?.kostum), { mood: 0.95 - i * 0.12, t: 0.4, arms: b && !i ? 1 : 0, look: [0, 1, -1][i], rata: true, rasa: b && !i ? 'tawa' : '', pose: b ? ['', 'tepuk', 'pinggang'][i] : '' });
    if (!b) { c.globalCompositeOperation = 'source-in'; c.fillStyle = '#1d2359'; c.fillRect(0, 0, 130, 220); } // tempat yang belum terisi: bayangan orang
    li.className = b ? (b.me ? 'aku' : '') : 'lowong'; $('span', li).textContent = b ? b.name : i === baris.length ? kosong[0] : kosong[1]; $('strong', li).textContent = b ? ribu(b.score) : '';
  });
}
podium([], ['', '']);
new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { $('.podium').classList.add('naik'); o.disconnect(); } }, { threshold: 0.35 }).observe($('.podium'));

/* Skor yang pernah dikirim dari browser ini. Papan dari server bisa terlambat beberapa menit, jadi skor hari ini disisipkan sendiri. */
const punyaku = slug => { try { return JSON.parse(localStorage.getItem(Simpan.kunci(slug + ':papan'))); } catch { return null; } };
function denganku(baris, aku, skor, hariIni) {
  if (!aku || !skor) return baris;
  let isi = baris.map(b => ({ ...b, me: b.name === aku.nama && b.score === skor }));
  if (aku.hari === hariIni && !isi.some(b => b.me)) isi = [...isi.filter(b => !(b.name === aku.nama && b.score === aku.dulu)), { name: aku.nama, score: skor, me: true, wajah: Simpan.wajah, kostum: Simpan.kostum }].sort((a, b) => b.score - a.score).slice(0, 10).map((b, i) => ({ ...b, rank: i + 1 }));
  return isi;
}
const jarak = (juara, skor) => juara.me ? Alat.t("Kamu juaranya!") : juara.score > skor ? Alat.t("Skormu {0}, kurang {1} dari {2}.", ribu(skor), ribu(juara.score - skor), juara.name) : Alat.t("Skormu {0}, sama dengan {1}.", ribu(skor), juara.name);

function daftarSkor(judul, baris, kosong, slug, tanggal) {
  const d = buat('div', ''); d.append(buat('h4', judul)); if (!baris.length) { d.append(buat('p', kosong)); return d; }
  const ol = buat('ol', '', 'papan');
  for (const b of baris) {
    const li = buat('li', '', b.me ? 'aku' : '');
    const kejar = slug && !b.me;
    const nama = buat(kejar ? 'a' : 'span', b.name);
    if (kejar) {
      nama.href = Alat.url('/main/' + slug) + Alat.tautan({ nama: b.name, skor: b.score, hari: tanggal });
      nama.setAttribute('aria-label', Alat.t('Kejar skor {0}', b.name));
      li.className = 'kejar';
    }
    li.append(buat('b', b.rank), nama, buat('strong', ribu(b.score)));
    ol.append(li);
  }
  d.append(ol);
  return d;
}
function barisJuara({ slug, nama, hari, mingguan, semua, aku }, hariIni) {
  const li = buat('li', ''), b = buat('button', ''), juara = (hari[0] || semua[0]), skor = hari[0] ? aku?.hari === hariIni && aku.skor : aku?.terbaik, teks = buat('span', '', 'teks'), rinci = buat('div', '', 'rinci'), main = buat('a', Alat.t("Main"), 'tombol kuning');
  li.dataset.juara = slug; b.type = 'button'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', rinci.id = 'rinci-' + slug); rinci.hidden = true;
  teks.append(buat('span', nama, 'game'), buat('span', `${hari[0] ? Alat.t("Juara hari ini") : Alat.t("Rekor")}: ${juara.name}`)); if (skor) teks.append(buat('span', jarak(juara, skor), 'aku'));
  const gambar = $(`[data-rebut="${slug}"] picture`).cloneNode(true); b.append(gambar, teks, buat('strong', ribu(juara.score))); b.insertAdjacentHTML('beforeend', PANAH);
  main.href = Alat.url(`/main/${slug}?harian`); main.setAttribute('aria-label', Alat.t("Main tantangan {0}", nama)); rinci.append(daftarSkor(Alat.t("Hari ini"), hari, Alat.t("Belum ada skor hari ini."), slug, hariIni), daftarSkor(Alat.t("Pekan ini"), mingguan, Alat.t("Belum ada skor pekan ini.")), daftarSkor(Alat.t("Sepanjang masa"), semua, ''));
  b.addEventListener('click', () => { rinci.hidden = !rinci.hidden; b.setAttribute('aria-expanded', !rinci.hidden); }); li.append(b, main, rinci); return li;
}
async function muatPapan() {
  const { kunci: utama, hari: hariIni } = bagian.dataset;
  if (!hariIni) return;
  let papan;
  try {
    const r = await fetch('/api/papan');
    if (!r.ok) throw new Error(r.status);
    papan = await r.json();
    if (!all('[data-rebut]').every(a => Array.isArray(papan[a.dataset.rebut]?.hari) && Array.isArray(papan[a.dataset.rebut]?.semua))) throw new Error(Alat.t("Papan belum lengkap"));
  } catch {
    if (bagian.dataset.hari === hariIni) kabar.textContent = navigator.onLine ? Alat.t("Papan skor sedang tidak bisa dibuka. Muat ulang halaman ini sebentar lagi.") : Alat.t("Papan skor butuh internet. Semua gamenya tetap bisa dimainkan.");
    return;
  }
  if (bagian.dataset.hari !== hariIni) return;
  const game = all('[data-rebut]').map(a => { const slug = a.dataset.rebut, aku = punyaku(slug); return { slug, nama: a.textContent, aku, hari: denganku(papan[slug].hari, aku, aku?.hari === hariIni && aku.skor, hariIni), mingguan: papan[slug].mingguan || [], semua: denganku(papan[slug].semua, aku, aku?.terbaik, hariIni) }; });
  const pusat = game.find(g => g.slug === utama), [juara] = pusat.hari, rekor = pusat.semua[0]; podium(juara ? pusat.hari : pusat.semua, [Alat.t("Kamu?"), Alat.t("Temanmu?")]);
  if (!juara && rekor) { bagian.dataset.rekor = '1'; $('#pusat .kecil').textContent = Alat.t("Rekor sepanjang masa"); }
  kabar.textContent = !juara ? rekor ? Alat.t("Belum ada skor {0} hari ini. Skor pertama langsung memimpin.", pusat.nama) : Alat.t("Podium {0} masih kosong. Skor pertama langsung jadi juara.", pusat.nama) : pusat.aku?.hari === hariIni ? jarak(juara, pusat.aku.skor) + (juara.me ? Alat.t(" Bertahan sampai tengah malam?") : Alat.t(" Naik lagi?")) : Alat.t("{0} memimpin {1} dengan {2} poin.", juara.name, pusat.nama, ribu(juara.score));
  const ada = game.filter(g => g.semua.length || g.hari.length).sort((a, b) => (b.slug === utama) - (a.slug === utama) || b.hari.length - a.hari.length || b.semua.length - a.semua.length);
  $('#juara').append(...ada.map(g => barisJuara(g, hariIni))); $('#juara').hidden = !ada.length; for (const g of ada) $(`[data-rebut="${g.slug}"]`).parentElement.remove();
  for (const grup of all('.kelompok>div')) grup.hidden = !grup.querySelector('[data-rebut]');
  $('#rebutan').hidden = ada.length === game.length; if (ada.length) $('#rebutan h3').textContent = Alat.t("Belum ada juara, rebut duluan");
  for (const g of game) if (g.hari.length) $(`[data-game="${g.slug}"] .jenis`).after(buat('span', Alat.t("{0} memimpin hari ini, {1}", g.hari[0].name, ribu(g.hari[0].score)), 'rekor'));
}
bagian.addEventListener('gantihari', () => {
  delete bagian.dataset.rekor;
  $('#juara').replaceChildren(); $('#juara').hidden = true;
  $('.kelompok').replaceWith(kelompok.cloneNode(true));
  $('#rebutan').hidden = false; $('#rebutan h3').textContent = Alat.t("Pilih tantanganmu");
  for (const r of all('.rak .rekor')) r.remove();
  podium([], ['', '']); kabar.textContent = Alat.t("Memuat papan skor…");
  muatPapan();
});
muatPapan();
})();
