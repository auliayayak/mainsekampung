// npm run browser : memainkan game di Chrome sungguhan, dengan server hasil build dan Firestore tiruan.
// Tiap pemeriksaan memakai Chrome sendiri dan berjalan bersamaan. SHOTS=<folder> menyimpan tangkapan layar.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { open, sleep } from './chrome.mjs';
import { nyalakan } from './server.mjs';

const { base, matikan } = await nyalakan(), out = process.env.SHOTS;
if (out) mkdirSync(out, { recursive: true });

const PILOT = `window.__pilot=(g,dt)=>g.think(g.me,g.foes[0],dt,{aim:.18,rest:[.1,.4],aggr:.95,smart:true});`;
const until = async (p, code, ms = 15000) => { for (let t = 0; t < ms; t += 150) { if (await p.run('return ' + code)) return; await sleep(150); } throw new Error('menunggu terlalu lama: ' + code); };
const overflow = `const w=innerWidth,h=innerHeight;return [...document.querySelectorAll('#game button,#game a,#game h1,#game h2,#game p,#game input,#poin,#tegang,#target,.hari')].filter(e=>e.offsetParent&&!e.closest('.papan')).map(e=>[e.id||e.textContent.trim().slice(0,18),e.getBoundingClientRect()]).filter(([,r])=>r.width&&(r.left<-1||r.right>w+1||r.top<-1)).map(([n])=>n)`;
const game = '/main/ulur-tarik';
const checks = {
  async 'harian sampai papan skor'(shot) {
    const p = await open(base + game, { width: 390, height: 844, mobile: true });
    await p.run(PILOT + `localStorage.setItem('ulur-tarik:latihan','true');__game.daily()`); await until(p, `!document.querySelector('#hud').hidden`); await until(p, '__game.g.cuts>0', 25000); await sleep(1500); await p.run('__game.g.time=0.2');
    await until(p, `!document.querySelector('#panel').hidden`); await shot(p, 'harian-akhir');
    await p.run(`const n=document.querySelector('#nama');n.value='b4ngs4t';document.querySelector('#kirim').requestSubmit()`); await until(p, `document.querySelector('#salah').textContent!==''`);
    assert.equal(await p.run(`return document.querySelector('#salah').textContent`), 'Pilih nama lain, ya.');
    await p.run(`document.querySelector('#nama').value='Sari';document.querySelector('#kirim').requestSubmit()`); await until(p, `!document.querySelector('#hasil').hidden`); await shot(p, 'harian-papan');
    assert.match(await p.run(`return document.querySelector('#peringkat').textContent`), /Peringkat 1 dari 1/);
    const papan = await (await fetch(base + '/api/papan')).json(); assert.equal(papan['ulur-tarik'].hari[0].name, 'Sari');
    await p.run(`document.querySelector('#kembali').click()`); assert.match(await p.run(`return document.querySelector('#harian').textContent`), /^Tantangan harianSkormu di papan: [\d.]+$/);
    await p.send('Page.navigate', { url: base + '/#papan' }); await until(p, `!!document.querySelector('[data-juara=ulur-tarik]')`); assert.match(await p.run(`return document.querySelector('[data-juara=ulur-tarik]').textContent`), /Juara hari ini: SariKamu juaranya!/); return p;
  },
  async 'latihan dengan sentuhan dan tombol'(shot) {
    const p = await open(base + game, { width: 1024, height: 640 });
    const mouse = type => p.send('Input.dispatchMouseEvent', { type, x: 500, y: 300, button: 'left', clickCount: 1 }), key = type => p.send('Input.dispatchKeyEvent', { type, code: 'Space', key: ' ', windowsVirtualKeyCode: 32 });
    await p.run(`document.querySelector('#mulai').click()`); await sleep(300); await shot(p, 'latihan');
    const text = () => p.run(`return document.querySelector('#ajar span').textContent`); assert.match(await text(), /^Tahan/);
    await mouse('mousePressed'); await until(p, `/lepas/i.test(document.querySelector('#ajar span').textContent)`); await mouse('mouseReleased');
    await until(p, `/^Ketuk/.test(document.querySelector('#ajar span').textContent)`); const before = await p.run('return __game.g.me.spin'); await key('keyDown'); await sleep(50); await key('keyUp'); await sleep(200);
    assert.equal(await p.run('return __game.g.me.spin'), -before); assert.match(await text(), /^Seberangi/); assert.equal(await p.run('return __game.g.calm'), false);
    await p.send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'Escape', key: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(700); const t = await p.run('return __game.g.t'); await sleep(400); assert.equal(await p.run('return __game.g.t'), t); await shot(p, 'jeda');
    return p;
  },
  async 'menang membuka hari berikutnya'(shot) {
    const p = await open(base + game, { width: 1280, height: 720 });
    await p.run(`localStorage.setItem('ulur-tarik:latihan','true');${PILOT}__game.begin(0);const g=__game.g;while(g.state==='play'&&g.t<200){__pilot(g,1/60);g.step()}`); await until(p, `!document.querySelector('#panel').hidden`); await sleep(700); await shot(p, 'menang');
    assert.equal(await p.run('return __game.g.state'), 'win'); await p.run(`document.querySelector('#kembali').click()`); assert.equal(await p.run(`return document.querySelectorAll('#pilih button:not([disabled])').length`), 2);
    await p.run(`__game.begin(1);__game.g.time=.1`); await until(p, `!document.querySelector('#panel').hidden`); await sleep(600); await shot(p, 'magrib'); assert.equal(await p.run(`return document.querySelector('#judul').textContent`), 'Sudah magrib, pulang!');
    return p;
  },
  async 'server mati tidak menghentikan permainan'() {
    const p = await open(base + game, { width: 800, height: 600 });
    await p.run(`localStorage.setItem('ulur-tarik:latihan','true');window.fetch=()=>Promise.reject(new TypeError('x'));__game.daily()`); await until(p, `!document.querySelector('#hud').hidden`); assert.match(await p.run(`return document.querySelector('#kenalan').textContent`), /tidak bisa masuk papan: server tidak tersambung/); await p.run(`__game.g.score=100;__game.g.time=.1`); await until(p, `!document.querySelector('#panel').hidden`);
    assert.equal(await p.run(`return document.querySelector('#kirim').hidden`), true); assert.match(await p.run(`return document.querySelector('#kata').textContent`), /tidak bisa masuk papan/); return p;
  },
  async 'pemain baru dari tautan harian: latihan dulu, lalu tantangan'(shot) {
    const p = await open(base + '/main/kelereng?harian', { width: 390, height: 844, mobile: true }), ajar = () => p.run(`return document.querySelector('#ajar span').textContent`); await sleep(300); await shot(p, 'dari-tautan');
    assert.equal(await p.run(`return document.querySelector('#menu .utama').id`), 'harian'); await p.run(`document.querySelector('#harian').click()`); assert.match(await ajar(), /^Tarik/); assert.doesNotMatch(await ajar(), /Spasi/);
    await p.run(`__game.g.emit('sentil')`); await until(p, `/^Dorong/.test(document.querySelector('#ajar span').textContent)`); await p.run(`__game.g.emit('keluar',{x:500,y:500,n:100,combo:1,ball:{color:0,x:500,y:500}})`); await until(p, `document.querySelector('#lewati').textContent==='Mulai tantangan'`); await sleep(4500); assert.equal(await p.run(`return document.querySelector('#ajar').hidden`), false); await shot(p, 'latihan-akhir');
    await p.run(`document.querySelector('#lewati').click()`); await until(p, '__game.g.daily'); assert.equal(await p.run(`return localStorage.getItem('kelereng:latihan')`), 'true'); return p;
  },
  async 'latihan yang selesai sendiri bertanya sebelum tantangan'() {
    const p = await open(base + '/main/bakso-malam', { width: 390, height: 844, mobile: true }); await p.run(`__game.daily()`); for (let i = 0; i < 20 && await p.run(`return document.querySelector('#panel').hidden`); i++) { await p.run(`const g=__game.g,t=__game.spec.teach.find(s=>document.querySelector('#ajar span').textContent.startsWith(s[0].split('|')[0]));if(t)t[1]=()=>true`); await sleep(400); }
    await until(p, `!document.querySelector('#panel').hidden`, 6000); assert.equal(await p.run(`return document.querySelector('#lanjut').textContent`), 'Mulai tantangan'); await p.run(`document.querySelector('#lanjut').click()`); await until(p, '__game.g.daily'); return p;
  },
  async 'jeda: aturan, fokus, dan aba-aba sebelum lanjut'(shot) {
    const p = await open(base + '/main/engklek', { width: 390, height: 844, mobile: true }); await p.run(`localStorage.setItem('engklek:latihan','true');__game.begin(0)`); await sleep(300); await p.run(`document.querySelector('#jeda').click()`); await sleep(600); await shot(p, 'jeda-aturan');
    assert.equal(await p.run(`return document.querySelectorAll('#aturan li').length`), 3); assert.deepEqual(await p.run(`return ['#langit','#menu','#hud'].map(s=>document.querySelector(s).inert)`), [true, true, true]); const t = await p.run('return __game.g.t');
    await p.run(`document.querySelector('#lanjut').click()`); await sleep(700); assert.equal(await p.run('return __game.g.t'), t); assert.match(await p.run(`return document.querySelector('#hitung').textContent`), /^[123]$/); await shot(p, 'aba-aba'); await until(p, `__game.g.t>${t}`, 4000); assert.equal(await p.run(`return document.querySelector('#hitung').hidden`), true);
    await p.run(`document.querySelector('#jeda').click();document.querySelector('#kembali').click()`); assert.equal(await p.run('return document.activeElement.id'), 'harian'); await p.run(`document.querySelector('#tanya').click()`); await sleep(500); await shot(p, 'cara-main'); await p.run(`document.querySelector('#kembali').click()`); assert.equal(await p.run('return document.activeElement.id'), 'tanya'); return p;
  },
  async 'tiga kali kalah: boleh melewati hari itu'(shot) {
    const p = await open(base + '/main/kembalian', { width: 390, height: 844, mobile: true }); await p.run(`localStorage.setItem('kembalian:latihan','true')`);
    for (let i = 1; i <= 3; i++) { await p.run(`__game.begin(0);__game.g.finish('lose','pergi')`); await until(p, `!document.querySelector('#panel').hidden`); assert.equal(await p.run(`return document.querySelector('#kedua').hidden`), i < 3, `kalah ke-${i}`); }
    await sleep(600); await shot(p, 'boleh-lewat'); await p.run(`document.querySelector('#kedua').click()`); assert.equal(await p.run('return __game.g.index'), 1); await p.run('__game.menu()'); assert.equal(await p.run(`return document.querySelectorAll('#pilih button:not([disabled])').length`), 2); assert.equal(await p.run(`return document.querySelector('#mulai strong').textContent`), 'Mulai hari 2'); return p;
  },
  async 'ulangi dari jeda, rekor per hari, dan bintang berikutnya'(shot) {
    const p = await open(base + '/main/air-ngalir', { width: 390, height: 844, mobile: true }), kata = () => p.run(`return document.querySelector('#kata').textContent`), akhir = async (skor, sisa) => { await p.run(`__game.begin(0);const g=__game.g;g.score=${skor};g.time=g.level.time*${sisa};g.finish('win','cukup')`); await until(p, `!document.querySelector('#panel').hidden`); await sleep(500); return kata(); };
    await p.run(`__game.begin(0)`); await sleep(200); await p.run(`document.querySelector('#jeda').click()`); assert.equal(await p.run(`return document.querySelector('#kedua').textContent`), 'Ulangi latihan'); await p.run(`document.querySelector('#kedua').click()`); assert.equal(await p.run(`return document.querySelector('#ajar').hidden`), false);
    await p.run(`localStorage.setItem('air-ngalir:latihan','true');__game.begin(0);__game.g.score=50`); await sleep(200); await p.run(`document.querySelector('#jeda').click()`); await sleep(600); await shot(p, 'jeda-ulangi'); assert.equal(await p.run(`return document.querySelector('#kedua').textContent`), 'Ulangi hari\u00a01'); await p.run(`document.querySelector('#kedua').click()`); assert.deepEqual(await p.run(`return [__game.g.score,__game.g.index,document.querySelector('#panel').hidden]`), [0, 0, true]);
    const a = await akhir(500, 0.05); assert.match(a, /Bintang kedua: .*12% \(tadi \d%\)/); assert.doesNotMatch(a, /[Rr]ekor/); const b = await akhir(700, 0.25); assert.match(b, /Rekor barumu\. Bintang ketiga: .*35% \(tadi 2\d%\)/); await shot(p, 'rekor-baru'); const c = await akhir(600, 0.9); assert.match(c, /Rekormu 700\.$/);
    assert.equal(await p.run(`return document.querySelector('#poin').getAttribute('aria-live')`), 'off'); return p;
  },
  async 'kalah di tantangan harian tanpa poin: diberi tahu sebab dan caranya'(shot) {
    const p = await open(base + '/main/bakso-malam', { width: 320, height: 568, mobile: true }); await p.run(`localStorage.setItem('bakso-malam:latihan','true');__game.daily()`); await until(p, '__game.g.daily'); await p.run(`document.querySelector('#jeda').click()`); assert.equal(await p.run(`return document.querySelector('#kedua').hidden`), true); await p.run(`document.querySelector('#lanjut').click()`); await until(p, `document.querySelector('#hitung').hidden`, 4000);
    await p.run(`__game.g.finish('lose','pergi')`); await until(p, `!document.querySelector('#panel').hidden`); await sleep(600); await shot(p, 'harian-nol'); assert.match(await p.run(`return document.querySelector('#kata').textContent`), /^0 poin.*Dahulukan.*Kumpulkan poin dulu/); assert.equal(await p.run(`return document.querySelector('#kirim').hidden`), true); return p;
  },
  async 'kartu skor: lihat dan simpan di laptop'(shot) {
    for (const [width, height] of [[1280, 720], [740, 360], [320, 568]]) {
      const p = await open(base + '/main/kelereng', { width, height }); await p.run(`localStorage.setItem('kelereng:latihan','true');__game.begin(2);__game.g.score=1850;__game.g.finish('win','cukup')`); await until(p, `!document.querySelector('#panel').hidden`); await p.run(`document.querySelector('#bagikan').click()`); await until(p, `!document.querySelector('#berbagi').hidden&&document.querySelector('#kartu').naturalWidth===1080`); await sleep(700); await shot(p, `kartu-${width}`);
      const [nama, teks, keluar, sisa, fokus, latar] = await p.run(`const b=document.querySelector('#berbagi'),r=b.getBoundingClientRect();return [document.querySelector('#simpan').download,document.querySelector('#kartu').alt,[...b.querySelectorAll('*')].filter(e=>{const q=e.getBoundingClientRect();return q.left<r.left||q.right>r.right}).length,b.scrollHeight-b.clientHeight,document.activeElement.id,document.querySelector('#panel').hidden]`);
      assert.equal(nama, 'main-sekampung-kelereng.jpg'); assert.match(teks, /1\.850 poin di hari 3.*\/main\/kelereng$/); assert.equal(keluar, 0, `isi melebar di ${width}`); if (width > 500) assert.ok(sisa <= 0, `perlu digulir di ${width}`); assert.equal(fokus, 'berbagi-judul'); assert.equal(latar, true);
      await tekan(p, 'Escape'); assert.deepEqual(await p.run(`return [document.querySelector('#berbagi').hidden,document.querySelector('#panel').hidden,document.activeElement.id]`), [true, false, 'bagikan']); if (width === 1280) { await p.run(`document.querySelector('#lanjut').click()`); assert.equal(await p.run('return __game.g.state'), 'play'); } if (width === 320) return p; await p.close(); assert.deepEqual(p.errors, []);
    }
  },
  async 'kartu skor: HP langsung membuka menu berbagi, dengan peringkat setelah skor dikirim'() {
    const p = await open(base + '/main/congklak', { width: 390, height: 844, mobile: true }); await p.run(`localStorage.setItem('congklak:latihan','true');window.__kirim=[];navigator.canShare=d=>!!d.files;navigator.share=async d=>{__kirim.push([d.files[0].type,d.files[0].size,d.text])};const buat=Kartu.buat;window.__data=[];Kartu.buat=d=>{__data.push(d);return buat(d)};${OTO}__game.daily()`);
    await until(p, `!document.querySelector('#hud').hidden`); await until(p, '__game.g.hits>0', 40000); await sleep(1600); await p.run(`__game.g.finish('win','magrib')`); await until(p, `!document.querySelector('#kirim').hidden`); await p.run(`document.querySelector('#nama').value='Rini';document.querySelector('#kirim').requestSubmit()`); await until(p, `!document.querySelector('#hasil').hidden`); await sleep(1500); await p.run(`document.querySelector('#bagikan').click()`); await until(p, '__kirim.length===1');
    const [[jenis, ukuran, teks], data] = await p.run('return [__kirim[0],__data.at(-1)]'); assert.equal(jenis, 'image/jpeg'); assert.ok(ukuran > 40000 && ukuran < 900000, `ukuran kartu ${ukuran}`); assert.match(teks, /tantangan harian.*\/main\/congklak\?harian$/); assert.match(data.peringkat, /^Peringkat \d+ dari \d+ hari ini$/); assert.equal(data.pemain, 'Rini'); assert.equal(await p.run(`return document.querySelector('#berbagi').hidden`), true);
    await p.run(`navigator.share=async()=>{throw new Error('ditolak')};document.querySelector('#bagikan').click()`); await until(p, `!document.querySelector('#berbagi').hidden`); return p;
  },
  async 'game hari ini: kartu besar, tombol utama, papan, dan saran setelah main'() {
    const p = await open(base + '/', { width: 390, height: 844, mobile: true }), kunci = await p.run(`return Alat.gameHariIni([...document.querySelectorAll('[data-game]')].map(a=>a.dataset.game))`), alamat = `/main/${kunci}?harian`;
    assert.deepEqual(await p.run(`const a=document.querySelector('.rak li:first-child a');return [a.dataset.game,a.getAttribute('href'),a.querySelector('.label').textContent,document.querySelector('#ajakan').hidden,new URL(document.querySelector('#ajakan').href).pathname+new URL(document.querySelector('#ajakan').href).search,document.querySelector('#papan').dataset.kunci,document.querySelector('#ikut').getAttribute('href')]`), [kunci, alamat, 'Game hari ini', false, alamat, kunci, alamat]);
    const lain = GAMES.find(g => g !== kunci), usai = `__game.begin(0);__game.g.finish('win','cukup')`; await p.send('Page.navigate', { url: `${base}/main/${lain}` }); await until(p, `!!window.__game`); await p.run(`localStorage.setItem('${lain}:latihan','true');${usai}`); await until(p, `!document.querySelector('#panel').hidden`); assert.match(await p.run(`return document.querySelector('#lain').textContent`), /^Game hari ini/); assert.ok((await p.run(`return document.querySelector('#lain a').href`)).endsWith(alamat));
    await p.run(`localStorage.setItem('${kunci}:terakhir',JSON.stringify(Alat.tanggal()));${usai}`); await until(p, `!document.querySelector('#panel').hidden`); assert.match(await p.run(`return document.querySelector('#lain').textContent`), /^Coba juga/); return p;
  },
  async 'jalan ke papan skor: menu dan panel menang menunjuk tantangan harian'(shot) {
    const p = await open(base + '/main/congklak', { width: 320, height: 568, mobile: true }), menang = `__game.begin(0);__game.g.finish('win','cukup')`; assert.equal(await p.run(`return document.querySelector('#menu .utama').textContent`), 'Tantangan harianSkormu masuk papan skor');
    await p.run(`localStorage.setItem('congklak:latihan','true');${menang}`); await until(p, `!document.querySelector('#panel').hidden`); await sleep(600); await shot(p, 'masuk-320'); assert.deepEqual(await p.run(`const a=document.querySelector('#panel');return [document.querySelector('#masuk').hidden,a.scrollWidth-a.clientWidth]`), [false, 0]);
    await p.run(`document.querySelector('#masuk button').click()`); await until(p, '__game.g.daily'); await p.run(`localStorage.setItem('congklak:papan',JSON.stringify({hari:Alat.tanggal(),nama:'Rini',skor:900,dulu:0,terbaik:900}));${menang}`); await until(p, `!document.querySelector('#panel').hidden`); assert.equal(await p.run(`return document.querySelector('#masuk').hidden`), true);
    await p.send('Page.navigate', { url: base + '/' }); await until(p, `!!document.querySelector('[data-juara=congklak]')`); assert.match(await p.run(`return document.querySelector('[data-juara=congklak] .rinci').textContent`), /Rini900/); return p; // papan server belum memuatnya, jadi disisipkan dari browser
  },
  async 'papan skor gagal dibuka: diberi tahu, dan semua tantangan tetap terpasang'(shot) {
    const p = await open(base + '/robots.txt', { width: 820, height: 1100, mobile: true }); await p.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.fetch=()=>Promise.reject(new TypeError('x'))` }); await p.send('Page.navigate', { url: base + '/' }); await until(p, `/tidak bisa dibuka/.test(document.querySelector('#kabar')?.textContent)`); await shot(p, 'papan-gagal'); assert.equal(await p.run(`return document.querySelectorAll('[data-rebut]').length`), GAMES.length); assert.equal(await p.run(`return document.querySelector('#juara').hidden`), true); return p;
  },
  async 'main beruntun: dihitung sekali sehari, tampil di panel dan halaman depan'(shot) {
    const p = await open(base + '/main/kelereng', { width: 390, height: 844, mobile: true }), usai = `__game.begin(0);__game.g.finish('win','cukup')`, baca = `return [document.querySelector('#sore').hidden,document.querySelector('#sore strong').textContent,document.querySelectorAll('#sore .ya').length]`;
    await p.run(`localStorage.setItem('kelereng:latihan','true');localStorage.setItem('mainsekampung:beruntun',JSON.stringify({hari:Alat.kemarin(Alat.tanggal()),jumlah:3}));window.__catat=[];const f=window.fetch;window.fetch=(u,o)=>{__catat.push(u);return f(u,o)};${usai}`); await until(p, `!document.querySelector('#panel').hidden`); await sleep(600); await shot(p, 'sore-panel');
    assert.deepEqual(await p.run(baca), [false, '4 sore berturut-turut', 4]); assert.deepEqual(await p.run('return __catat'), ['/api/kelereng/main']); await p.run(usai); await until(p, `!document.querySelector('#panel').hidden`); assert.equal(await p.run(`return document.querySelector('#sore').hidden`), true);
    await p.send('Page.navigate', { url: base + '/' }); await until(p, `!!document.querySelector('.rak .label')&&!document.querySelector('#sore').hidden`); assert.deepEqual(await p.run(baca), [false, '4 sore berturut-turut. Sampai besok!', 4]);
    await p.run(`localStorage.setItem('mainsekampung:beruntun',JSON.stringify({hari:'2026-01-01',jumlah:9}));location.reload()`); await sleep(1200); assert.equal(await p.run(`return document.querySelector('#sore').hidden`), true); return p;
  },
  async 'langit di HP: layangan terbang di bawah tulisan'(shot) {
    for (const [width, height] of [[390, 664], [320, 568], [820, 1180]]) { const p = await open(base + '/', { width, height, mobile: true }); await sleep(900); await shot(p, `langit-${width}`); const [atas, bawah, lebar] = await p.run(`const b=document.querySelector('#langit').getBoundingClientRect(),a=document.querySelector('.ajak').getBoundingClientRect();return [a.bottom-b.top,b.height,document.documentElement.scrollWidth<=innerWidth]`); assert.ok(bawah - atas > 200, `langit tersisa ${Math.round(bawah - atas)} px di ${width}`); assert.equal(lebar, true); if (width === 820) return p; await p.close(); assert.deepEqual(p.errors, []); }
  },
  async 'menu game muat tanpa digulir di HP'() {
    const p = await open(base + '/main/kejar-setoran', { width: 390, height: 664, mobile: true }); for (const [w, h] of [[390, 664], [320, 568], [740, 360]]) { await p.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true }); await sleep(400); const sisa = await p.run(`const m=document.querySelector('#menu');return m.scrollHeight-m.clientHeight`); assert.ok(sisa <= 0, `menu lebih ${sisa} px di ${w}x${h}`); assert.deepEqual(await p.run(overflow), []); } return p;
  },
  async 'halaman cerita: terbaca dan menuju game'(shot) {
    const p = await open(base + '/cerita/congklak', { width: 390, height: 844, mobile: true }); await shot(p, 'cerita-hp'); for (const w of [1280, 820, 390, 320]) { await p.send('Emulation.setDeviceMetricsOverride', { width: w, height: 800, deviceScaleFactor: 1, mobile: w < 900 }); await sleep(250); assert.ok(await p.run('return document.documentElement.scrollWidth<=innerWidth'), `melebar di ${w}`); if (w === 1280) await shot(p, 'cerita-lebar'); }
    assert.equal(await p.run(`return document.querySelector('article .tombol').getAttribute('href')`), '/main/congklak'); await p.send('Page.navigate', { url: base + '/main/congklak' }); await until(p, '!!window.__game'); assert.equal(await p.run(`return document.querySelector('.asal').getAttribute('href')`), '/cerita/congklak'); return p;
  },
  async 'tanpa internet: halaman depan dan semua game tetap terbuka'(shot) {
    const lain = await nyalakan(), p = await open(lain.base + '/', { width: 390, height: 844, mobile: true, simpan: true }); await until(p, `(await navigator.serviceWorker.getRegistration())?.active?.state==='activated'`, 30000); lain.matikan(); await sleep(400);
    for (const a of ['/main/kelereng?harian', '/main/ronda-malam', '/main/panjat-pinang/']) { await p.send('Page.navigate', { url: lain.base + a }); await until(p, `!!window.__game&&location.pathname.startsWith('${a.split('?')[0]}')`); await p.run(`localStorage.setItem(document.querySelector('#game').dataset.slug+':latihan','true');__game.begin(0)`); await until(p, `__game.g.t>0.3&&document.fonts.check('40px Chango')`); }
    await p.send('Page.navigate', { url: lain.base + '/' }); await until(p, `!!document.querySelector('.rak .label')&&!/Memuat/.test(document.querySelector('#kabar').textContent)`); await p.run(`for(const i of document.images)i.loading='eager';await Promise.all([...document.images].map(i=>i.decode()))`); await shot(p, 'luring'); p.errors.length = 0; return p;
  },
  async 'gerak dikurangi: menu dan halaman depan diam'() {
    const p = await open(base + '/main/petak-umpet', { width: 1024, height: 700, reduced: true }); const t = await p.run('return __game.g.t'); await sleep(600); assert.equal(await p.run('return __game.g.t'), t); await p.run(`localStorage.setItem('petak-umpet:latihan','true');__game.begin(0)`); await until(p, '__game.g.t>0.2', 6000); return p;
  },
  async 'cincin fokus dan alamat salah'(shot) {
    const p = await open(base + game, { width: 1280, height: 800 }); for (let i = 0; i < 2; i++) for (const type of ['keyDown', 'keyUp']) await p.send('Input.dispatchKeyEvent', { type, code: 'Tab', key: 'Tab', windowsVirtualKeyCode: 9 }); await p.run(`document.querySelector('#mulai').focus()`); await sleep(200); await shot(p, 'fokus'); assert.match(await p.run(`return getComputedStyle(document.activeElement).boxShadow`), /10px/);
    const r = await fetch(base + '/tidak-ada'); assert.equal(r.status, 404); assert.match(await r.text(), /lang="id"[\s\S]*Layangannya nyasar/); return p;
  },
};
const GAMES = ['ulur-tarik', 'bakso-malam', 'kelereng', 'kejar-setoran', 'engklek', 'congklak', 'petak-umpet', 'ronda-malam', 'kembalian', 'air-ngalir', 'panjat-pinang'], OTO = `window.__pilot=Sim.pilot?(g,dt)=>Sim.pilot(g,dt,Sim.SKILL.jago):(g,dt)=>g.think(g.me,g.foes[0],dt,{aim:.18,rest:[.1,.4],aggr:.95,smart:true});`;
const tekan = async (p, code) => { const key = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Space: 32, Enter: 13, Backspace: 8, KeyF: 70, Digit2: 50, Digit1: 49, Digit3: 51, KeyQ: 81 }[code]; for (const type of ['keyDown', 'keyUp']) { await p.send('Input.dispatchKeyEvent', { type, code, key: code, windowsVirtualKeyCode: key }); await sleep(40); } };
const titik = (p, x, y) => p.run(`const V=__game.view,r=V.cv.getBoundingClientRect();return [r.left+V.ox+${x}*V.k,r.top+V.oy+${y}*V.k]`), sentuh = (p, type, [x, y] = [0, 0]) => p.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), ketuk = async (p, x, y) => { const q = await titik(p, x, y); await sentuh(p, 'touchStart', q); await sleep(50); await sentuh(p, 'touchEnd', q); await sleep(60); };

// Tiap game: tata letak di tiga ukuran layar, lalu tantangan harian sampai masuk papan skor.
for (const slug of GAMES) checks[`${slug}: tata letak dan papan skor`] = async shot => {
  const p = await open(`${base}/main/${slug}`, { width: 320, height: 568, mobile: true });
  for (const [w, h] of [[320, 568], [667, 375], [820, 1180]]) {
    await p.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true }); await p.run(`localStorage.clear();__game.menu()`); await sleep(350); await shot(p, `${slug}-menu-${w}`); assert.deepEqual(await p.run(overflow), [], `menu ${w}`); assert.ok(await p.run(`return document.querySelector('.pulang').getBoundingClientRect().right<document.querySelector('#alat').getBoundingClientRect().left`), `tombol pulang menabrak di ${w}`);
    if (w === 667) { await p.run('__game.begin(0)'); const tegak = !['ulur-tarik', 'congklak'].includes(slug); assert.equal(await p.run(`return !document.querySelector('#putar').hidden`), tegak, 'ajakan putar HP'); if (tegak) { await sleep(150); await shot(p, `${slug}-putar`); assert.deepEqual(await p.run(overflow), [], 'ajakan putar'); await p.run(`document.querySelector('#mendatar').click()`); await until(p, `document.querySelector('#hitung').hidden`, 4000); } }
    await p.run(`__game.begin(0);if(!Object.getOwnPropertyDescriptor(Object.getPrototypeOf(__game.g),'score')?.get)__game.g.score=12850`); await sleep(350); await shot(p, `${slug}-latihan-${w}`); assert.deepEqual(await p.run(overflow), [], `latihan ${w}`);
    await p.run(`localStorage.setItem('${slug}:latihan','true');${OTO}__game.begin(4)`); await sleep(900); await shot(p, `${slug}-main-${w}`); await p.run(`__game.g.finish('win','cukup')`); await until(p, `!document.querySelector('#panel').hidden`); await sleep(600); assert.deepEqual(await p.run(overflow), [], `panel ${w}`); if (w === 320) await shot(p, `${slug}-panel-${w}`);
  }
  await p.run(OTO + '__game.daily()'); await until(p, `!document.querySelector('#hud').hidden`); await until(p, '__game.g.hits>0', 40000); await sleep(1600); await p.run(`__game.g.finish('win','magrib')`); await until(p, `!document.querySelector('#kirim').hidden`);
  await p.run(`document.querySelector('#nama').value='Tono';document.querySelector('#kirim').requestSubmit()`); await until(p, `!document.querySelector('#hasil').hidden||document.querySelector('#salah').textContent`); assert.equal(await p.run(`return document.querySelector('#salah').textContent`), ''); const papan = await (await fetch(`${base}/api/papan`)).json(); assert.ok(papan[slug].hari.some(r => r.name === 'Tono')); return p;
};
const latihan = async (slug, mobile) => { const p = await open(`${base}/main/${slug}`, mobile ? { width: 390, height: 844, mobile: true } : { width: 1200, height: 700 }); await p.run(`__game.begin(0)`); await sleep(250); return p; }, teks = p => p.run(`return document.querySelector('#ajar').hidden?'':document.querySelector('#ajar span').textContent`);
Object.assign(checks, {
  async 'kelereng: ketapel dengan jari, lalu papan tombol'() {
    const p = await latihan('kelereng', true); await sentuh(p, 'touchStart', await titik(p, 500, 900)); for (const y of [950, 1050, 1200]) { await sentuh(p, 'touchMove', await titik(p, 500, y)); await sleep(40); } await sentuh(p, 'touchEnd', [0, 0]); await until(p, '__game.g.rolling'); await until(p, `/^Dorong/.test(document.querySelector('#ajar span').textContent)`, 2000); await until(p, '__game.g.ready()'); await until(p, `/^Dua/.test(document.querySelector('#ajar span').textContent)||/^Dorong/.test(document.querySelector('#ajar span').textContent)`);
    const a = await p.run('return __game.g.angle'); await p.send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'ArrowLeft', key: 'ArrowLeft', windowsVirtualKeyCode: 37 }); await sleep(250); await p.send('Input.dispatchKeyEvent', { type: 'keyUp', code: 'ArrowLeft', key: 'ArrowLeft', windowsVirtualKeyCode: 37 }); assert.ok(await p.run('return __game.g.angle') < a - 0.1);
    await p.run(`document.querySelector('#lewati').click()`); await p.send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'Space', key: ' ', windowsVirtualKeyCode: 32 }); await sleep(700); await p.send('Input.dispatchKeyEvent', { type: 'keyUp', code: 'Space', key: ' ', windowsVirtualKeyCode: 32 }); await until(p, '__game.g.rolling', 2000); return p;
  },
  async 'bakso-malam: latihan sampai tersaji, jari dan papan tombol'() {
    const p = await latihan('bakso-malam', true); await until(p, '__game.g.queue.some(Boolean)'); await ketuk(p, 134, 868); await until(p, '__game.g.pots[0]&&__game.g.pots[0].t>2.1'); await ketuk(p, 178, 668); assert.equal(await p.run('return __game.g.bowl.mi'), 1); await ketuk(p, 622, 868); await tekan(p, 'Digit3'); assert.equal(await p.run('return __game.g.bowl.halus'), 2); await sleep(80); assert.match(await teks(p), /^Ketuk pembeli/); await ketuk(p, 500, 420); assert.equal(await p.run('return __game.g.hits'), 1); return p;
  },
  async 'engklek: lompat dengan ketukan dan panah'() {
    const p = await latihan('engklek', true); for (let i = 0; i < 8; i++) { const l = await p.run('return __game.g.rows[__game.g.n+1].lane'); if (i % 2) await tekan(p, ['ArrowLeft', 'ArrowUp', 'ArrowRight'][l]); else await ketuk(p, [260, 500, 740][l], 600); await sleep(90); } assert.equal(await p.run('return __game.g.n'), 8); assert.match(await teks(p), /^Mulai sekarang hujan/); await p.run(`document.querySelector('#lewati').click()`); assert.equal(await p.run('return __game.g.calm'), false); return p;
  },
  async 'kejar-setoran: pindah lajur, latihan sampai penumpang turun'() {
    const p = await latihan('kejar-setoran', false); await tekan(p, 'ArrowRight'); assert.equal(await p.run('return __game.g.lane'), 2); await tekan(p, 'ArrowLeft'); await tekan(p, 'ArrowLeft'); await until(p, '__game.g.aboard.length>0', 9000); assert.match(await teks(p), /^Warna/); await p.run('__game.g.things=[]'); await until(p, '__game.g.hits>0', 14000); assert.equal(await p.run('return __game.g.lives'), 3); return p;
  },
  async 'congklak: ketukan, giliran lawan, dan panah'() {
    const p = await latihan('congklak', true); const [x, y] = await p.run('const q=__game.view.pos(2);return [q.x,q.y]'); await ketuk(p, x, y); assert.equal(await p.run('return __game.g.board[2]===0||__game.g.turns===1'), true); await until(p, `document.querySelector('#lewati').textContent==='Mulai'`, 40000); await p.run(`document.querySelector('#lewati').click()`); await until(p, '__game.g.turns>=2&&__game.g.ready()', 40000); const n = await p.run('return __game.g.turns'); await p.run('const g=__game.g;g.cursor=(g.board.findIndex((v,i)=>i<7&&v)+6)%7'); await tekan(p, 'ArrowRight'); await tekan(p, 'Space'); assert.equal(await p.run('return __game.g.turns'), n + 1); return p;
  },
  async 'petak-umpet: ketuk untuk bersembunyi, lalu sentuh tiang'() {
    const p = await latihan('petak-umpet', true), [x, y] = await p.run('const q=__game.g.goalCover;return [q.x,q.y]'); await ketuk(p, x, y); await until(p, `__game.g.phase==='lari'`, 9000); await sleep(80); assert.match(await teks(p), /^Matanya/); await p.run('__game.g.sees=()=>false'); await until(p, '__game.g.counting<=0'); await ketuk(p, 500, 590); await until(p, '__game.g.hits===1', 9000);
    const a = await p.run('return __game.g.me.x'); await p.send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'ArrowLeft', key: 'ArrowLeft', windowsVirtualKeyCode: 37 }); await until(p, `__game.g.me.x<${a - 25}`, 3000); await p.send('Input.dispatchKeyEvent', { type: 'keyUp', code: 'ArrowLeft', key: 'ArrowLeft', windowsVirtualKeyCode: 37 }); return p;
  },
  async 'ronda-malam: jari, papan tombol, dan dua jempol sekaligus'() {
    const p = await latihan('ronda-malam', true), saat = () => p.run(`const g=__game.g,n=g.notes.find(n=>!n.r&&n.t>g.t+.25);await new Promise(r=>{const f=()=>g.t>=n.t-.04?r():requestAnimationFrame(f);f()});return n.lane`); const tempat = [await titik(p, 270, 900), await titik(p, 730, 900)]; let l = await saat(); await sentuh(p, 'touchStart', tempat[l]); await sentuh(p, 'touchEnd'); assert.equal(await p.run('return __game.g.hits'), 1, await p.run('const g=__game.g;return `ketukan di ${g.t}, lampion di ${g.notes.slice(0,3).map(n=>n.t+n.r)}`')); l = await saat(); await tekan(p, l ? 'ArrowRight' : 'KeyF'); assert.equal(await p.run('return __game.g.hits'), 2);
    await p.run('window.sisi=[];const g=__game.g,f=g.press.bind(g);g.press=l=>{sisi.push(l);f(l)}'); const [a, b] = [await titik(p, 270, 900), await titik(p, 730, 900)], jari = ([x, y], id) => ({ x, y, id }); await p.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [jari(a, 0)] }); await p.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [jari(a, 0), jari(b, 1)] }); await sleep(60); await sentuh(p, 'touchEnd'); assert.deepEqual(await p.run('return sisi'), [0, 1]); return p;
  },
  async 'kembalian: susun uang dengan jari, lalu angka dan Enter'() {
    const p = await latihan('kembalian', true), siap = async n => { await until(p, '__game.g.now&&!__game.g.now.gone'); await p.run(`__game.g.now.change=${n}`); }; await siap(2500); await ketuk(p, 814, 872); await ketuk(p, 186, 872); await ketuk(p, 500, 872); assert.equal(await p.run('return __game.g.sum'), 3500); await ketuk(p, 300, 694); assert.equal(await p.run('return __game.g.sum'), 2500); await ketuk(p, 500, 1123); assert.equal(await p.run('return __game.g.hits'), 1);
    await sleep(80); assert.match(await teks(p), /^Bagus/); await p.run(`document.querySelector('#lewati').click()`); await siap(1500); await tekan(p, 'Digit2'); await tekan(p, 'Digit3'); await tekan(p, 'Backspace'); await tekan(p, 'Digit1'); await tekan(p, 'Enter'); assert.equal(await p.run('return __game.g.hits'), 2); return p;
  },
  async 'air-ngalir: putar pipa sampai papan pertama selesai'() {
    const p = await latihan('air-ngalir', true); await tekan(p, 'ArrowDown'); const i = await p.run('return __game.g.cursor'), s = await p.run(`return __game.g.cells[${i}].spin`); await tekan(p, 'Space'); assert.equal(await p.run(`return __game.g.cells[${i}].spin`), s + 1);
    const n = await p.run('return __game.g.cells.length'); for (let k = 0; k < n; k++) for (let t = 0; t < 4 && await p.run(`const g=__game.g;return !g.solved&&g.cells[${k}].m!==g.cells[${k}].ans`); t++) { const [x, y] = await p.run(`const g=__game.g,q=__game.view.size(g);return [q.x+(${k}%g.w+.5)*q.s,q.y+(Math.floor(${k}/g.w)+.5)*q.s]`); await ketuk(p, x, y); } assert.equal(await p.run('return __game.g.solved'), 1); await until(p, '!__game.g.wait||__game.g.wait<=0', 4000); assert.equal(await p.run('return __game.g.done'), false); return p;
  },
  async 'panjat-pinang: lepas dengan ketukan dan Spasi'() {
    const p = await latihan('panjat-pinang', true), saat = () => p.run(`const g=__game.g;await new Promise(r=>{const f=()=>!g.air&&g.ready<=0&&Math.abs(g.swingX-g.topX)<26?r():requestAnimationFrame(f);f()})`); await saat(); await ketuk(p, 500, 600); await until(p, '__game.g.n===1', 3000); await saat(); await tekan(p, 'Space'); await until(p, '__game.g.n===2', 3000); return p;
  },
  async 'halaman depan: semua game, papan, dan ukuran HP'(shot) {
    const { run } = await (await fetch(base + '/api/bakso-malam/mulai', { method: 'POST' })).json(); await sleep(1500); const kirim = await fetch(base + '/api/bakso-malam/skor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ run, player: 'c'.repeat(32), name: 'Wati', score: 150, hits: 1, bonus: 0 }) }); assert.equal(kirim.status, 200);
    const p = await open(base + '/', { width: 1440, height: 860 }); await until(p, `!/Memuat/.test(document.querySelector('#kabar').textContent)`); assert.match(await p.run(`return document.querySelector('[data-juara=bakso-malam] button').textContent`), /Bakso MalamJuara hari ini: Wati150/); assert.equal(await p.run(`return document.querySelector('[data-rebut=bakso-malam]')`), null); assert.match(await p.run(`return document.querySelector('[data-game=bakso-malam] .rekor').textContent`), /memimpin hari ini/); await sleep(300); await shot(p, 'depan'); assert.deepEqual(await p.run(`return [...document.querySelectorAll('.rak a')].map(a=>a.dataset.game).sort()`), [...GAMES].sort());
    await p.run(`for(const i of document.images)i.loading='eager';await Promise.all([...document.images].map(i=>i.decode()));document.querySelector('[data-juara=bakso-malam] button').click()`); const berat = await p.run(`return performance.getEntriesByType('resource').filter(r=>/\\.(webp|jpg)/.test(r.name)).reduce((a,r)=>a+r.transferSize,0)/1024`); assert.equal(await p.run(`return document.querySelector('.dukung a').href`), 'https://github.com/auliayayak/mainsekampung'); assert.ok(berat > 50 && berat < 400, `gambar halaman depan ${Math.round(berat)} KB`); assert.deepEqual(await p.run(`const l=document.querySelector('[data-juara=bakso-malam]');return [l.querySelector('button').getAttribute('aria-expanded'),l.querySelector('.rinci').hidden,l.querySelectorAll('.rinci .papan li').length>=2,l.querySelector('a').getAttribute('href')]`), ['true', false, true, '/main/bakso-malam?harian']);
    const full = async n => { const h = await p.run('return document.documentElement.scrollHeight'); if (out) writeFileSync(join(out, n + '.png'), await p.shot(true, { x: 0, y: 0, width: await p.run('return innerWidth'), height: h, scale: 0.7 })); }; await full('depan-penuh');
    for (const w of [390, 320]) { await p.send('Emulation.setDeviceMetricsOverride', { width: w, height: 760, deviceScaleFactor: 1, mobile: true }); await sleep(400); assert.ok(await p.run('return document.documentElement.scrollWidth<=innerWidth'), `melebar di ${w}`); assert.ok(await p.run(`const a=document.querySelector('.merek').getBoundingClientRect(),b=document.querySelector('.ke-papan').getBoundingClientRect();return a.right<b.left&&b.right<=innerWidth-16`), `kepala halaman sempit di ${w}`); if (w === 390) await full('depan-hp'); } return p;
  },
});

// node tests/js/browser.mjs [kata] [--fungsi | --kecepatan] : hanya pemeriksaan yang namanya memuat kata itu, atau hanya satu bagian
// --bagian=1/2 dan --bagian=2/2 membagi uji fungsi untuk dijalankan bersamaan; uji yang peka waktu dijalankan sendiri dengan --peka.
const args = process.argv.slice(2), only = args.find(a => !a.startsWith('--')), fungsi = !args.includes('--kecepatan'), laju = !args.includes('--fungsi');
// Uji yang mengejar ketukan sepersekian detik berjalan satu per satu setelah yang lain selesai.
const peka = n => ['dua jempol', 'lepas dengan ketukan', 'latihan dengan sentuhan'].some(k => n.includes(k));
let bad = 0, list = []; const semua = Object.entries(checks).filter(([n]) => fungsi && (!only || n.includes(only))); const [ke, dari] = (args.find(a => a.startsWith('--bagian=')) || '=1/1').split('=')[1].split('/').map(Number), sendiri = args.includes('--peka'); list = sendiri ? [] : semua.filter(([n]) => !peka(n)).filter((_, i) => i % dari === ke - 1); const next = async () => { for (let c; (c = list.shift());) { const [name, f] = c, shot = async (p, n) => { if (out) writeFileSync(join(out, n + '.png'), await p.shot()); }; let p; try { p = await f(shot); assert.deepEqual(p.errors.filter(e => !/422/.test(e)), []); console.log('ok   ' + name); } catch (e) { bad++; console.log('GAGAL ' + name + '\n  ' + e.message); } finally { await p?.close(); } } };
await Promise.all(dari > 1 ? [next(), next(), next()] : [next(), next(), next(), next()]); /* server uji melayani satu permintaan sekaligus; lebih dari empat Chrome membuatnya antre */ list = sendiri || dari === 1 ? semua.filter(([n]) => peka(n)) : []; await next();

// Kecepatan diukur paling akhir, satu per satu, supaya Chrome lain tidak mengganggu angkanya.
for (const slug of GAMES) if (laju && (!only || slug.includes(only))) {
  const p = await open(`${base}/main/${slug}`, { width: 1366, height: 768 }); await p.run(`localStorage.setItem('${slug}:latihan','true');${OTO}__game.begin(5)`); await sleep(1500);
  const ms = await p.run(`const a=[];let t=await new Promise(requestAnimationFrame);for(let i=0;i<150;i++){const n=await new Promise(requestAnimationFrame);a.push(n-t);t=n}a.sort((x,y)=>x-y);return [a[75],a[142],a.filter(x=>x>20).length]`);
  await p.close(); console.log(`${ms[0] < 17.5 && ms[2] < 15 ? 'ok   ' : (bad++, 'GAGAL ')}kecepatan ${slug}: ${ms[0].toFixed(1)} ms per frame (tengah), ${ms[1].toFixed(1)} ms (95%), ${ms[2]} dari 150 frame terlambat`);
}
matikan();
process.exit(bad ? 1 : 0);
