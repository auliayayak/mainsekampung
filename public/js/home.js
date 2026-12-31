// Halaman depan: langit yang bisa dimainkan, bintang yang terkumpul, dan papan skor.
(() => {
'use strict';
const { Game, STEP, clamp } = Sim, $ = (s, r = document) => r.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PILOT = { aim: 0.26, rest: [0.35, 1.1], aggr: 0.7, smart: true };

/* langit: permainan sungguhan, dengan pilot otomatis sampai pengunjung memegangnya */
const box = $('#langit'), cv = $('canvas', box), scene = new Scene(cv, { calm, maxPixels: 1.8e6 });
let game, last = 0, seen = true, mine = 0, lag = 0;
const fresh = () => { game = new Game({ width: scene.W, daily: true, seed: Math.floor(Math.random() * 1e9) }); game.t = 25; game.lives = 99; scene.clear(); };
const size = () => { const w = scene.W, r = box.getBoundingClientRect(); scene.ruang = r.width <= 860 ? $('.ajak').getBoundingClientRect().bottom - r.top : 0; /* di HP tulisannya selebar layar, jadi layangan terbang di bawahnya */ scene.resize(r.width, r.height); if (!game || w !== scene.W) fresh(); };
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
  if (!seen || document.hidden) return;
  if (calm && mine <= 0) lag = 0; else lag += dt; // gerak dikurangi: langit diam sampai pengunjung memegangnya
  while (lag >= STEP) { lag -= STEP; if ((mine -= STEP) <= 0 && game.me.alive) { const foe = game.foes[0]; game.think(game.me, foe, STEP, PILOT); } game.time = 60; game.lives = 99; game.step(); }
  for (const e of game.events.splice(0)) scene.handle(e);
  scene.draw(game, dt, clamp(0.16 + scrollY / box.offsetHeight * 0.95, 0, 1));
}
new ResizeObserver(size).observe(box); size();
new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(box);
const hold = on => { if (on && mine <= 0) game.me.hold = false; mine = 5; game.press(on); };
cv.addEventListener('pointerdown', e => { if (e.button) return; try { cv.setPointerCapture(e.pointerId); } catch {} hold(true); });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(t, () => { if (mine > 0) hold(false); });
cv.addEventListener('contextmenu', e => e.preventDefault());
if (calm) { for (let i = 0; i < 200; i++) game.step(); game.events.length = 0; }
document.fonts.ready.then(size); document.fonts.load('40px Chango').finally(() => requestAnimationFrame(frame));

/* tiga warga di ajakan GitHub; yang di tengah mengangkat bintang */
{
  const c = $('#warga').getContext('2d'); c.scale(2, 2);
  for (const [x, s, siapa, arms, look] of [[92, 1.02, 3, 0, 1], [368, 1.02, 6, 0, -1], [230, 1.12, 4, 1, 0]]) Kampung.orang(c, x, 345, s, siapa, { mood: 0.95, t: 0.4, arms, look });
  c.translate(230, 56); c.rotate(-0.12); c.scale(4.4, 4.4); c.translate(-12, -12); const p = new Path2D('M12 1.8l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.6 5.7 21.2l1.5-7.1L1.8 9.2 9 8.4z'); c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = '#1d2359'; c.stroke(p); c.fillStyle = '#ffd23f'; c.fill(p);
}

/* bintang yang sudah dikumpulkan di browser ini */
for (const a of all('[data-game]')) { let n = 0; try { n = Object.values(JSON.parse(localStorage.getItem(a.dataset.game + ':bintang')) || {}).reduce((x, y) => x + y, 0); } catch {} if (n) { const s = document.createElement('span'); s.textContent = `Bintangmu ${n} dari 21`; a.querySelector('.info').append(s); } }

/* main beruntun: hanya tampil kalau hitungannya masih berjalan */
{
  let c = null; try { c = JSON.parse(localStorage.getItem('mainsekampung:beruntun')); } catch {}
  const hari = Alat.tanggal(), n = c?.jumlah | 0, sudah = c?.hari === hari;
  if (n && (sudah || c.hari === Alat.kemarin(hari))) {
    $('#sore span').innerHTML = Alat.matahari(n); $('#sore').hidden = false;
    $('#sore strong').textContent = sudah ? (n > 1 ? `${n} sore berturut-turut. Sampai besok!` : 'Kamu sudah main hari ini. Sampai besok!') : n > 1 ? `${n} sore berturut-turut. Main hari ini supaya jadi ${n + 1}.` : 'Kemarin kamu main. Main hari ini supaya jadi 2 sore berturut-turut.';
  }
}

/* memasang di layar HP: tombolnya hanya muncul kalau browser mengizinkan */
addEventListener('beforeinstallprompt', e => { e.preventDefault(); $('#pasang').hidden = false; $('#pasang button').onclick = async () => { $('#pasang').hidden = true; await e.prompt(); }; });

/* papan skor: menyusul setelah halaman tampil, supaya halaman depan tidak menunggu server */
const ribu = n => n.toLocaleString('id-ID'), buat = (tag, isi, kelas = '') => Object.assign(document.createElement(tag), { textContent: isi, className: kelas });
const kotak = all('[data-isi]'), isi = (d, el) => $('.kosong', d).replaceWith(el);
fetch('/api/papan').then(r => r.ok ? r.json() : Promise.reject(r.status)).then(papan => {
  for (const d of kotak) {
    const jenis = d.parentElement.id, baris = papan[d.dataset.isi][jenis], nama = d.dataset.nama;
    if (!baris.length) { isi(d, buat('p', `${jenis === 'hari' ? `Papan ${nama} masih kosong hari ini.` : `Belum ada skor ${nama}.`} Skor pertama bisa jadi milikmu.`, 'kosong')); continue; }
    const ol = buat('ol', '', 'papan'); for (const b of baris) { const li = document.createElement('li'); li.append(buat('b', b.rank), buat('span', b.name), buat('strong', ribu(b.score))); ol.append(li); } isi(d, ol);
    if (jenis === 'hari') $(`[data-game="${d.dataset.isi}"] .jenis`).after(buat('span', `${baris[0].name} memimpin hari ini, ${ribu(baris[0].score)}`, 'rekor'));
  }
}).catch(() => { for (const d of kotak) if ($('.kosong', d)) isi(d, buat('p', navigator.onLine ? 'Papan skor sedang tidak bisa dibuka. Muat ulang halaman ini sebentar lagi.' : 'Papan skor butuh internet. Semua gamenya tetap bisa dimainkan.', 'kosong')); });

/* pilihan game di papan skor */
const buttons = all('[data-papan]'); for (const b of buttons) b.addEventListener('click', () => { for (const o of buttons) o.setAttribute('aria-pressed', o === b); for (const d of all('[data-isi]')) d.hidden = d.dataset.isi !== b.dataset.papan; });

/* tab */
const tabs = all('[role=tab]'), pick = t => { for (const o of tabs) { const on = o === t; o.setAttribute('aria-selected', on); o.tabIndex = on ? 0 : -1; $('#' + o.getAttribute('aria-controls')).hidden = !on; } };
tabs.forEach((t, i) => { t.addEventListener('click', () => pick(t)); t.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = tabs[(i + 1) % tabs.length]; pick(n); n.focus(); } }); });
})();
