// npm run browser : memainkan game di Chrome sungguhan, dengan server hasil build dan Firestore tiruan.
// Tiap pemeriksaan memakai Chrome sendiri dan berjalan bersamaan. SHOTS=<folder> menyimpan tangkapan layar.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { AsyncLocalStorage } from 'node:async_hooks';
import { open as bukaChrome, sleep } from './chrome.mjs';

// Jika pemeriksaan gagal sebelum mengembalikan halaman, tutup Chrome miliknya
// tanpa mengganggu pemeriksaan lain yang masih berjalan.
const sesiChrome = new AsyncLocalStorage();
async function open(...args) {
  const p = await bukaChrome(...args), sesi = sesiChrome.getStore();
  if (sesi) {
    const tutup = p.close;
    sesi.add(p);
    p.close = async () => { if (sesi.delete(p)) await tutup(); };
  }
  return p;
}
import { nyalakan } from './server.mjs';

const { base, matikan } = await nyalakan(), out = process.env.SHOTS;
if (out) mkdirSync(out, { recursive: true });

const PILOT = `window.__pilot=(g,dt)=>g.think(g.me,g.foes[0],dt,{aim:.18,rest:[.1,.4],aggr:.95,smart:true});`;
const until = async (p, code, ms = 15000) => { for (let t = 0; t < ms; t += 150) { if (await p.run('return ' + code)) return; await sleep(150); } throw new Error('menunggu terlalu lama: ' + code); };
const overflow = `const w=innerWidth,h=innerHeight;return [...document.querySelectorAll('#game button,#game a,#game h1,#game h2,#game p,#game input,#poin,#tegang,#target,.hari')].filter(e=>e.offsetParent&&!e.closest('.papan')).map(e=>[e.id||e.textContent.trim().slice(0,18),e.getBoundingClientRect()]).filter(([,r])=>r.width&&(r.left<-1||r.right>w+1||r.top<-1)).map(([n])=>n)`;
const game = '/main/ulur-tarik';
const checks = {
  async 'Kartu Jajan: posisi, pasangan dan petunjuk sesuai perangkat'() {
    const p = await open(base + '/main/kartu-jajan', { width: 1280, height: 800 });
    await p.run('__game.begin(0)');
    await until(p, "!__game.g.wait && !!document.querySelector('.akses-kartu button')");
    assert.match(await p.run("return document.querySelector('#ajar span').textContent"), /Spasi/);
    const sel = '.akses-kartu button';
    assert.equal(await p.run(`return [...document.querySelectorAll('${sel}')].filter(b=>b.ariaLabel.endsWith('Tertutup')).length`), 6);
    const tekan = async code => {
      for (const type of ['keyDown','keyUp']) await p.send('Input.dispatchKeyEvent',{type,code,key:code==='Space'?' ':code});
    };
    await tekan('ArrowRight');
    assert.match(await p.run('return document.activeElement.ariaLabel'), /Baris 1, kolom 2/);
    await tekan('Space');
    await until(p, "__game.g.open.length===1 && !document.activeElement.ariaLabel.includes('Tertutup')");
    await p.run(`const g=__game.g,i=g.cards.findIndex((v,j)=>j!==1&&v===g.cards[1]);document.querySelectorAll('${sel}')[i].click()`);
    await until(p, "document.querySelector('.akses-kartu [role=status]').textContent.includes('Cocok!')");
    await p.run("localStorage.setItem('kartu-jajan:latihan','true');__game.begin(0)");
    await until(p, "!__game.g.wait");
    await p.run(`const g=__game.g,b=document.querySelectorAll('${sel}');b[0].click();b[g.cards.lastIndexOf(g.cards[0])].click()`);
    await until(p, "document.querySelector('.akses-kartu button').ariaLabel.endsWith('Sudah cocok')");
    await p.run("document.querySelector('#jeda').click()");
    assert.equal(await p.run("return document.querySelector('.akses-kartu').inert"),true);
    assert.match(await p.run("return document.querySelector('#aturan').textContent"),/Spasi/);
    return p;
  },
  async 'katalog HP: pencarian, favorit dan riwayat'() {
    const p = await open(base + '/', { width: 390, height: 844, mobile: true });
    await until(p, "!!document.querySelector('#cari-game')?.oninput");
    const hasil = "return [...document.querySelectorAll('.rak li:not([hidden]) [data-game]')].map(a=>a.dataset.game)";
    const grup = await p.run("const j=document.querySelector('#jenis-game');j.selectedIndex=1;j.onchange();return j.value.split(' ').sort()");
    assert.deepEqual((await p.run(hasil)).sort(), grup);
    await p.run("document.querySelector('#temuan button').click()");
    await p.run("const c=document.querySelector('#cari-game');c.value='SATÉ';c.oninput()");
    assert.deepEqual(await p.run(hasil), ['sate-bakar']);
    await p.run("document.querySelector('.rak li:not([hidden]) .favorit').click();document.querySelector('#temuan button').click();document.querySelector('[data-pilah=favorit]').click()");
    assert.deepEqual(await p.run(hasil), ['sate-bakar']);
    assert.equal(await p.run("return document.querySelector('.rak li:not([hidden])').offsetWidth === document.querySelector('.rak').clientWidth"), true);
    await p.run("document.querySelector('.rak li:not([hidden]) .favorit').click()");
    assert.deepEqual(await p.run(hasil), []);
    await p.run("localStorage.setItem('mainsekampung:riwayat',JSON.stringify(['kelereng']));dispatchEvent(new Event('pageshow'));document.querySelector('[data-pilah=riwayat]').click()");
    assert.deepEqual(await p.run(hasil), ['kelereng']);
    return p;
  },
  async 'lencana baru: kirim skor lalu buka hadiah di profil'(shot) {
    const { initializeApp } = await import('firebase-admin/app');
    const { getFirestore } = await import('firebase-admin/firestore');
    const { masuk } = await import('../../src/server/akun.js');
    const db = getFirestore(initializeApp({ projectId: 'demo-uji-' + new URL(base).port }, 'hadiah-browser'));
    const p = await open(base + '/robots.txt', { width: 390, height: 844, mobile: true });
    await p.send('Network.setCookie', { name: 'kampung', value: await masuk(db, 'hadiah-browser'), url: base, httpOnly: true, path: '/' });
    await p.send('Page.navigate', { url: base + '/main/balap-karung' });
    await until(p, '!!window.__game');
    await p.run("localStorage.setItem('balap-karung:latihan','true');return __game.daily()");
    await until(p, "__game.g.daily && !document.querySelector('#hud').hidden");
    await sleep(600);
    await p.run("__game.g.hits=1;__game.g.score=100;__game.g.finish('win','cukup')");
    await until(p, "!document.querySelector('#kirim').hidden");
    await p.run("document.querySelector('#nama').value='Rina';document.querySelector('#kirim').requestSubmit()");
    await until(p, "!document.querySelector('#hadiah-akun').hidden");
    assert.match(await p.run("return document.querySelector('#hadiah-akun').textContent"),/Skor perdana.*Balap Karung/);
    await p.run("document.querySelector('#hadiah-akun').click()");
    await until(p, "document.querySelectorAll('#lencana .baru.dapat').length===2");
    assert.ok(await p.run("return document.querySelector('#profil').open && document.activeElement.matches('#lencana .baru') && document.querySelector('#tab-lencana').ariaSelected==='true'"));
    assert.ok(await p.run("return document.querySelector('#profil').getBoundingClientRect().bottom <= innerHeight"));
    await shot(p, 'profil-lencana');
    await p.run("document.querySelector('#tab-pencapaian').click()");
    assert.equal(await p.run("return document.querySelector('#rekor-akun li:not([hidden]) strong').textContent"), '100');
    await shot(p, 'profil-pencapaian');
    return p;
  },
  async 'profil tamu: ketiga tab muat dalam lima bahasa'(shot) {
    const p = await open(base + '/robots.txt', { width: 320, height: 640, mobile: true });
    for (const lang of ['en','ms','jv','su','id']) {
      await p.send('Page.navigate', { url: base + (lang === 'id' ? '/' : '/' + lang) + '#profil' });
      await until(p, `document.documentElement?.lang==='${lang}' && document.querySelector('#profil')?.open && !document.querySelector('#tamu').hidden`);
      await p.run("await document.fonts.ready");
      for (const id of ['profil','lencana','pencapaian']) {
        assert.ok(await p.run(`
          const d=document.querySelector('#profil');
          d.querySelector('#tab-${id}').click();
          return d.getBoundingClientRect().bottom <= innerHeight &&
            [...d.querySelectorAll('.dalam,.tab-profil,[role=tab],h2'),d].every(e=>e.scrollWidth<=e.clientWidth+1);
        `), lang + ' ' + id);
      }
    }
    await p.send('Emulation.setDeviceMetricsOverride', {width:1280,height:800,deviceScaleFactor:1,mobile:false});
    await p.run("document.querySelector('#tab-profil').click()");
    await shot(p,'profil-desktop');
    return p;
  },
  async 'profil Google: edit wajah dan nama lalu keluar di HP'(shot) {
    // Identitas pengujian hanya masuk ke emulator. Tidak ada rute login khusus untuk pengujian.
    assert.ok(process.env.FIRESTORE_EMULATOR_HOST);
    const { initializeApp } = await import('firebase-admin/app');
    const { getFirestore } = await import('firebase-admin/firestore');
    const { masuk } = await import('../../src/server/akun.js');
    const db = getFirestore(initializeApp({ projectId: 'demo-uji-' + new URL(base).port }, 'profil-browser'));
    const token = await masuk(db, 'profil-browser');
    const p = await open(base + '/robots.txt', { width: 320, height: 640, mobile: true });
    await p.send('Network.setCookie', { name: 'kampung', value: token, url: base, httpOnly: true, path: '/' });
    await p.send('Page.navigate', { url: base + '/#profil' });
    await until(p, "document.querySelector('#profil')?.open && !document.querySelector('#sunting').hidden");
    await p.run("document.querySelector('[data-arah=\"-1\"]').click();document.querySelector('#panggilan').value='Tari';document.querySelector('#sunting').requestSubmit()");
    await until(p, "document.querySelector('#status-akun').textContent==='Profil tersimpan.'");
    assert.deepEqual(await p.run("const d=document.querySelector('#profil'),p=(await(await fetch('/api/akun')).json()).profil;return [p.nama,p.wajah,d.scrollWidth<=d.clientWidth,d.querySelectorAll('#lencana li').length]"), ['Tari',59,true,41]);
    await shot(p, 'profil');
    assert.equal(await p.run("return document.querySelectorAll('#kostum option:disabled').length"), 3);
    await p.run("document.querySelector('#pilih-warga summary').click()");
    await until(p, "document.querySelectorAll('#galeri button').length === 60");
    assert.deepEqual(await p.run("const g=document.querySelector('#galeri'),b=g.querySelector('[aria-pressed=true]');return [g.querySelectorAll('[tabindex=\\\"0\\\"]').length,b.offsetTop>=g.scrollTop,b.offsetTop+b.offsetHeight<=g.scrollTop+g.clientHeight]"), [1,true,true]);
    await p.run("const b=document.querySelector('#galeri [aria-pressed=true]');b.focus();b.dispatchEvent(new KeyboardEvent('keydown',{key:'Home',bubbles:true}));document.activeElement.click()");
    assert.equal(await p.run("return document.querySelector('#draf').hidden"),false);
    const tekan = key => p.run(`document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'${key}',bubbles:true}))`);
    const aktif = () => p.run(`const t=document.activeElement,p=document.querySelectorAll('#profil [role=tabpanel]:not([hidden])');return [t.id,t.ariaSelected,p.length,p[0].id]`);
    await p.run("document.querySelector('#tab-profil').focus()");
    await tekan('ArrowRight');
    assert.deepEqual(await aktif(), ['tab-lencana','true',1,'panel-lencana']);
    await tekan('End');
    assert.deepEqual(await aktif(), ['tab-pencapaian','true',1,'panel-pencapaian']);
    assert.ok(await p.run("return !document.querySelector('#tanpa-rekor').hidden"));
    await tekan('ArrowRight');
    assert.deepEqual(await aktif(), ['tab-profil','true',1,'panel-profil']);
    assert.equal(await p.run("return document.querySelector('#draf').hidden"),false);
    await p.run("document.querySelector('#batal-edit').click()");
    assert.match(await p.run("return document.querySelector('#pilih-warga b').textContent"), /60\/60/);
    await p.run("const i=document.querySelector('#panggilan');i.value='Rini';i.dispatchEvent(new Event('input'));window.teksKartu=[];HTMLAnchorElement.prototype.click=()=>{};const asli=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(...a){if(this.canvas.width===1080)teksKartu.push(a[0]);return asli.apply(this,a)};document.querySelector('#kartu-profil').click()");
    await until(p, "teksKartu.includes('Rini')");
    assert.equal(await p.run("return (await(await fetch('/api/akun')).json()).profil.nama"),'Rini');
    await p.run("document.querySelector('#tab-lencana').click();document.querySelector('#lihat-medali').click()");
    assert.equal(await p.run("return document.querySelectorAll('#lencana img').length"), 33);
    await p.run("document.querySelector('#tab-profil').click()");
    await p.run("window.normalFetch=window.fetch;window.fetch=async()=>new Response('{}',{status:503});Simpan.catat('sate-bakar',[2,1])");
    await until(p, "!document.querySelector('.sinkron button').hidden");
    assert.match(await p.run("return document.querySelector('.sinkron').textContent"),/Belum tersinkron/);
    await p.run("window.fetch=normalFetch;document.querySelector('.sinkron button').click();localStorage.setItem('sate-bakar:bintang','[1]');Simpan.catat('sate-bakar',[3,1])");
    await until(p, "document.querySelector('.sinkron span').textContent==='Bintang tersinkron' && localStorage.getItem(''+JSON.parse(localStorage.getItem('mainsekampung:ruang')).ruang+':antrean')==='{}'");
    await until(p, "localStorage.getItem(Simpan.kunci('sate-bakar:bintang'))==='[3,1,0,0,0,0,0]'");
    assert.equal(await p.run("return (await(await fetch('/api/akun')).json()).profil.bintang['sate-bakar'][0]"), 3);
    await p.run("document.querySelector('#keluar').click()");
    await until(p, "!document.querySelector('#tamu').hidden");
    assert.equal(await p.run("return localStorage.getItem(Simpan.kunci('sate-bakar:bintang'))"), '[1]');
    assert.equal(await p.run("return document.querySelector('#judul-lencana span').textContent"),'Pratinjau lencana');
    assert.equal(await p.run("return (await(await fetch('/api/akun')).json()).profil"), null);
    await p.run("document.querySelector('#tab-pencapaian').click()");
    assert.deepEqual(await p.run("return [document.querySelector('#pencapaian').hidden,document.querySelector('#capaian-tamu').hidden,document.querySelector('#solo-profil strong').textContent]"),[true,false,'1/693 bintang']);
    await shot(p,'profil-tamu');
    if (await p.run("return !document.querySelector('#capaian-tamu button').hidden")) {
      await p.run("document.querySelector('#capaian-tamu button').click()");
      assert.ok(await p.run("return document.activeElement.matches('#tamu a')"));
    }
    return p;
  },
  async 'bahasa: panel dapat dibuka, ditutup dan dipilih dengan papan tombol'() {
    const p = await open(base + '/main/congklak?harian#menu', { width: 1280, height: 800 });
    const key = async (code, value) => {
      // Chrome memicu klik bawaan Enter melalui keypress saat keyDown membawa teks.
      for (const type of ['keyDown','keyUp']) await p.send('Input.dispatchKeyEvent',{
        type, code, key:code, windowsVirtualKeyCode:value, text:code==='Enter' && type==='keyDown' ? '\r' : '',
      });
    };
    await p.run("document.querySelector('#bahasa').focus()");
    await key('Enter', 13);
    await until(p,"document.querySelector('#pilih-bahasa').open");
    assert.deepEqual(await p.run(`const d=document.querySelector('#pilih-bahasa');
      return [d.querySelectorAll('[data-path]').length,d.querySelectorAll('[aria-current]').length,
        d.querySelector('[aria-current]')===document.activeElement,document.activeElement.lang]`), [5,1,true,'id']);
    await key('ArrowUp', 38);
    assert.equal(await p.run("return document.activeElement.lang"), 'su');
    await key('Escape', 27);
    await until(p,"!document.querySelector('#pilih-bahasa').open");
    assert.equal(await p.run("return document.activeElement.id"), 'bahasa');
    await key('Enter', 13);
    await key('ArrowDown', 40);
    assert.equal(await p.run("return document.activeElement.lang"), 'en');
    await key('Enter', 13);
    await until(p,"location.pathname==='/en/main/congklak' && !!window.__game");
    assert.deepEqual(await p.run("return [location.search,location.hash,localStorage.getItem('mainsekampung:bahasa')]"),['?harian','#menu','en']);
    return p;
  },
  async 'bahasa: sentuhan, panel mendatar dan tombol kembali ke cerita'() {
    const p = await open(base + '/cerita/congklak?harian', { width: 568, height: 320, mobile: true });
    const tap = async selector => {
      const point = selector ? await p.run(`const r=document.querySelector('${selector}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]`) : [10,50];
      await sentuh(p,'touchStart',point); await sentuh(p,'touchEnd');
      await sleep(300);
    };
    await tap('#bahasa');
    assert.ok(await p.run(`const d=document.querySelector('#pilih-bahasa');return d.open &&
      d.scrollWidth===d.clientWidth && [...d.querySelectorAll('button')].every(b=>b.offsetHeight>=44)`));
    await tap(null);
    assert.ok(await p.run("return !document.querySelector('#pilih-bahasa').open"));
    await tap('#bahasa');
    await tap('.tutup-bahasa');
    assert.ok(await p.run("return !document.querySelector('#pilih-bahasa').open"));
    await tap('#bahasa');
    await tap('#pilih-bahasa [lang=ms]');
    await until(p,"location.pathname==='/ms/cerita/congklak' && !!document.querySelector('article a')");
    assert.equal(await p.run("return document.querySelector('article a').search"), '?harian');
    return p;
  },
  async 'bahasa: undangan, progres dan navigasi bertahan saat bahasa diganti'() {
    const q = '?harian&dari=Ani&skor=300&hari=2025-01-01';
    const p = await open(base + '/main/kelereng' + q, { width: 320, height: 568, mobile: true });
    await p.run("localStorage.setItem('kelereng:bintang', JSON.stringify({0:3}))");
    for (const [lang, nama] of [['ms','Guli'], ['jv','Nèker'], ['su','Kaléci'], ['en','Kelereng'], ['id','Kelereng']]) {
      const prefix = lang === 'id' ? '' : '/' + lang;
      await p.run(`document.querySelector('#bahasa').click();document.querySelector('#pilih-bahasa [lang=${lang}]').click()`);
      await until(p, `document.documentElement?.lang==='${lang}'&&!!window.__game`);
      assert.deepEqual(await p.run(`return [location.pathname,location.search,document.querySelector('h1').innerText,document.querySelector('#tantang strong').textContent,document.querySelector('.asal').pathname,document.querySelectorAll('#pilih button:enabled').length]`),
        [prefix+'/main/kelereng',q,nama,'Ani',prefix+'/cerita/kelereng',2]);
      assert.equal(await p.run("return document.querySelector('.bahasa').getBoundingClientRect().right < document.querySelector('#alat').getBoundingClientRect().left"), true);
    }
    return p;
  },
  async 'bahasa: pilihan disimpan dan cerita Melayu bisa dibaca tanpa internet'() {
    const lain = await nyalakan(), p = await open(lain.base + '/', {width:390,height:844,mobile:true,simpan:true});
    try {
      await p.run("document.querySelector('#bahasa').click();document.querySelector('#pilih-bahasa [lang=ms]').click()");
      await until(p, "document.documentElement?.lang==='ms'&&!!document.querySelector('.rak .label')");
      await until(p, "!!(await caches.match('/ms/cerita/congklak'))", 35000);
    } finally { lain.matikan(); }
    await sleep(400);
    await p.send('Page.navigate',{url:lain.base+'/cerita/congklak?harian'});
    await until(p, "location.pathname==='/ms/cerita/congklak'&&!!document.querySelector('article a')");
    assert.deepEqual(await p.run("return [document.querySelector('h1').textContent,document.querySelector('article a').pathname,document.querySelector('article a').search]"),['Cara main Congkak','/ms/main/congklak','?harian']);
    await p.run("document.querySelector('article a').click()");
    await until(p, "!!window.__game&&document.documentElement?.lang==='ms'");
    assert.equal(await p.run("return __game.spec.name"),'Congkak');
    p.errors.length=0; // permintaan jaringan ke server yang dimatikan memang gagal
    return p;
  },
  async 'harian sampai papan skor'(shot) {
    const p = await open(base + game, { width: 390, height: 844, mobile: true });
    await p.run(PILOT + `localStorage.setItem('ulur-tarik:latihan','true');__game.daily()`); await until(p, `!document.querySelector('#hud').hidden`); await until(p, '__game.g.cuts>0', 25000); await sleep(1500); await p.run('__game.g.time=0.2');
    await until(p, `!document.querySelector('#panel').hidden`); await shot(p, 'harian-akhir');
    await p.run(`const n=document.querySelector('#nama');n.value='b4ngs4t';document.querySelector('#kirim').requestSubmit()`); await until(p, `document.querySelector('#salah').textContent!==''`);
    assert.equal(await p.run(`return document.querySelector('#salah').textContent`), 'Pilih nama lain, ya.');
    await p.run(`document.querySelector('#nama').value='Sari';document.querySelector('#kirim').requestSubmit()`); await until(p, `!document.querySelector('#hasil').hidden`); await shot(p, 'harian-papan');
    assert.match(await p.run(`return document.querySelector('#peringkat').textContent`), /Peringkat 1 dari 1/);
    assert.deepEqual(await p.run("return [document.activeElement.id,document.activeElement.getAttribute('role')]"), ['peringkat', 'status']);
    const papan = await (await fetch(base + '/api/papan')).json(); assert.equal(papan['ulur-tarik'].hari[0].name, 'Sari');
    await p.run(`document.querySelector('#kembali').click()`); assert.match(await p.run(`return document.querySelector('#harian').textContent`), /^Tantangan harianSkormu di papan: [\d.]+$/);
    await p.send('Page.navigate', { url: base + '/#papan' }); await until(p, `!!document.querySelector('[data-juara=ulur-tarik]')`); assert.match(await p.run(`return document.querySelector('[data-juara=ulur-tarik]').textContent`), /Juara hari ini: SariKamu juaranya!/); return p;
  },
  async 'persiapan harian yang dibatalkan tidak mengganti hari yang dipilih'(shot) {
    const p = await open(base + game + '?harian', { width: 390, height: 844, mobile: true });
    await p.run(`
      window.fetch = (url, opts) => url.endsWith('/mulai') ? new Promise((resolve, reject) => {
        window.sinyal = opts.signal;
        window.sukses = () => resolve(new Response(JSON.stringify({seed: 12, run: 'uji'})));
        window.gagal = () => reject(new TypeError('putus'));
      }) : Promise.resolve(new Response('{}'));
      document.querySelector('#harian').click();
      document.querySelector('#lewati').click();
    `);
    await until(p, "document.querySelector('#persiapan').open");
    const t = await p.run('return __game.g.t');
    await sleep(350); await shot(p, 'menyiapkan');
    assert.equal(await p.run('return __game.g.t'), t);
    for (const akhir of ['sukses', 'gagal']) {
      if (akhir === 'gagal') await p.run("__game.menu();document.querySelector('#harian').click()");
      assert.equal(await p.run("return document.activeElement.id"), 'batal');
      if (akhir === 'sukses') await tekan(p, 'Escape');
      else await p.run("document.querySelector('#batal').click()");
      await until(p, "!document.querySelector('#persiapan').open");
      assert.equal(await p.run("return sinyal.aborted"), true);
      await p.run(`document.querySelector('#mode-hari').click();document.querySelector('#pilih button').click();window.sesi=__game.g;window.${akhir}()`);
      await sleep(250);
      assert.equal(await p.run('return __game.g===sesi && !__game.g.daily'), true);
    }
    return p;
  },
  async 'status tanpa papan, meter dan petunjuk jeda mengikuti mode'(shot) {
    const p = await open(base + game + '?harian', { width: 320, height: 568, mobile: true });
    assert.match(await p.run("return document.querySelector('#menu .ket').textContent"), /Dua menit/);
    await p.run("localStorage.setItem('ulur-tarik:latihan','true');window.fetch=()=>Promise.reject(new TypeError('putus'));await __game.daily()");
    assert.equal(await p.run("return document.querySelector('#persiapan').open && document.querySelector('#hud').hidden"), true);
    assert.match(await p.run("return document.querySelector('#kendala').textContent"), /server tidak tersambung/);
    await shot(p, 'gagal-mulai');
    await p.run("document.querySelector('#tanpa-papan').click()");
    await until(p, '__game.g.t>0.8');
    assert.equal(await p.run("return document.querySelector('#kenalan strong').innerText"), 'Main tanpa papan skor');
    assert.equal(await p.run("return document.querySelector('#lokal').offsetHeight>0"), true);
    assert.deepEqual(await p.run(`return ['#tegang','.hari'].map(s=>document.querySelector(s).getAttribute('role'))`), ['meter','progressbar']);
    await shot(p, 'tanpa-papan'); await p.run("document.querySelector('#jeda').click()");
    const info = await p.run("return document.querySelector('#panel').innerText");
    assert.match(info, /Tanpa papan skor.*Dua menit/); assert.doesNotMatch(info, /semua lawan/);
    await p.run("document.querySelector('#kembali').click();document.querySelector('#mode-hari').click();document.querySelector('#pilih button').click()");
    assert.equal(await p.run("return document.querySelector('#lokal').hidden"), true);
    return p;
  },
  async 'bantuan dan coba lagi tetap menuju tantangan harian'() {
    const p = await open(base + game + '?harian', { width: 390, height: 844, mobile: true });
    await p.run(`
      window.percobaan=0;
      window.fetch=async url=>{
        if(!url.endsWith('/mulai')) return new Response('{}');
        if(!percobaan++) return new Response('{}',{status:503});
        return new Response(JSON.stringify({seed:12,run:'uji',period:Alat.tanggal()}));
      };
      for(const id of ['tanya','lanjut','lewati']) document.getElementById(id).click();
    `);
    await until(p, "document.activeElement.id==='coba-lagi'");
    const t = await p.run('return __game.g.t');
    await sleep(400);
    assert.equal(await p.run('return __game.g.t'), t);
    await p.run("document.querySelector('#coba-lagi').click()");
    await until(p, '__game.g.daily && __game.g.t>0.8');
    assert.deepEqual(await p.run("return [percobaan,document.querySelector('#lokal').hidden,document.querySelector('#kenalan strong').innerText]"), [2,true,'Tantangan harian']);
    return p;
  },
  async 'persiapan harian di HP mendatar menampilkan semua pilihan saat server membatasi permintaan'() {
    const p = await open(base + game + '?harian', { width: 568, height: 320, mobile: true });
    await p.run("localStorage.setItem('ulur-tarik:latihan','true');window.fetch=async()=>new Response('{}',{status:429});await __game.daily()");
    assert.match(await p.run("return document.querySelector('#kendala').innerText"), /semenit lagi/);
    assert.equal(await p.run(`
      const d=document.querySelector('#persiapan');
      return d.open && d.scrollHeight<=d.clientHeight && d.scrollWidth<=d.clientWidth &&
        [...d.querySelectorAll('button')].every(b=>b.offsetHeight>=44);
    `), true);
    await tekan(p, 'Escape');
    assert.equal(await p.run("return !document.querySelector('#persiapan').open && !document.querySelector('#menu').hidden"), true);
    return p;
  },
  async 'undangan tetap ada setelah membaca cerita dan mencoba latihan'() {
    const q = '?harian&dari=Ani%20A&skor=900&hari=2025-01-01';
    const p = await open(base + game + q + '&lain=x', { width: 320, height: 568, mobile: true });
    assert.deepEqual(await p.run("return ['#mulai','#pilih','#syarat','.asal'].map(s=>document.querySelector(s).offsetHeight>0)"), [false,false,false,true]);
    await p.run("document.querySelector('.asal').click()");
    await until(p, "!!document.querySelector('article .tombol')");
    assert.deepEqual(await p.run("return [location.search,...Array.from(document.querySelectorAll('article .tombol'),a=>a.search)]"), [q,q,q]);
    assert.equal(await p.run("return document.querySelector('.pulang').getBoundingClientRect().bottom<=document.querySelector('.sampul img').getBoundingClientRect().top"), true);
    await p.run("document.querySelector('article .tombol').click()");
    await until(p, '!!window.__game');
    assert.equal(await p.run("return document.querySelector('#tantang strong').textContent"), 'Ani A');
    await p.run("for(const id of ['tanya','lanjut','lewati']) document.getElementById(id).click()");
    await until(p, '__game.g.daily');
    assert.match(await p.run("return document.querySelector('#kenalan').innerText"), /Kejar 900 poin/);
    return p;
  },
  async 'beranda berganti hari WIB dan layangan bisa dimainkan lewat Spasi'() {
    const p = await open(base + '/robots.txt', { width: 390, height: 844, mobile: true, reduced: true });
    await p.send('Page.addScriptToEvaluateOnNewDocument', { source: `
      Date.now=()=>Date.parse('2027-01-01T23:55:00+07:00');
      window.jumlah=0;
      window.fetch=async url=>{ if(url==='/api/akun')return new Response('{"profil":null,"google":false}');jumlah++;const data=[1,2,3].map(rank=>({rank,name:'WWWWWWWWWWWWWW',score:12500-rank}));
        return new Response(JSON.stringify(Object.fromEntries([...document.querySelectorAll('[data-game]')].map(a=>[a.dataset.game,{hari:data,semua:data}])))) };
    ` });
    await p.send('Page.navigate', {url:base+'/'});
    await until(p,"!!document.querySelector('[data-juara]')");
    assert.equal(await p.run("return document.querySelector('.ke-rak').offsetHeight>=44"), true);
    assert.equal(await p.run("document.querySelector('.panggung').scrollIntoView();return [...document.querySelectorAll('.podium strong')].every(e=>e.getBoundingClientRect().bottom<=e.parentElement.getBoundingClientRect().bottom)"), true);
    await p.run("scrollTo(0,0);document.querySelector('.langit canvas').focus();window.aksi=[];const orig=Sim.Game.prototype.press;Sim.Game.prototype.press=function(on){aksi.push(on);return orig.call(this,on)}");
    await tekan(p, 'Space');
    assert.deepEqual(await p.run('return [aksi,scrollY]'), [[true,false],0]);
    assert.equal(await p.run("return document.querySelector('.ajak p a').pathname"), game);
    assert.match(await p.run("return document.querySelector('.ajak p').textContent"), /Lanjut adu layangan di Ulur Tarik/);
    await p.run("Date.now=()=>Date.parse('2027-01-02T00:05:00+07:00');window.dispatchEvent(new Event('pageshow'))");
    await until(p,"jumlah===2 && !!document.querySelector('[data-juara]')");
    assert.equal(await p.run(`const slug=Alat.gameHariIni([...document.querySelectorAll('[data-game]')].map(a=>a.dataset.game));return document.querySelector('#papan').dataset.kunci===slug&&document.querySelector('.rak a').dataset.game===slug&&document.querySelector('#ajakan').href.endsWith('/'+slug+'?harian')&&document.querySelectorAll('.rak .rekor').length===document.querySelectorAll('[data-game]').length`), true);
    return p;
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
    await p.run(`localStorage.setItem('ulur-tarik:latihan','true');window.fetch=()=>Promise.reject(new TypeError('x'));await __game.daily();document.querySelector('#tanpa-papan').click()`);
    await until(p, `!document.querySelector('#hud').hidden`);
    assert.match(await p.run(`return document.querySelector('#kenalan').textContent`), /tidak bisa masuk papan karena server tidak tersambung/);
    await p.run(`__game.g.score=100;__game.g.time=.1`); await until(p, `!document.querySelector('#panel').hidden`);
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
    const [[jenis, ukuran, teks], data] = await p.run('return [__kirim[0],__data.at(-1)]'); assert.equal(jenis, 'image/jpeg'); assert.ok(ukuran > 40000 && ukuran < 900000, `ukuran kartu ${ukuran}`); assert.match(teks, /tantangan harian.*\/main\/congklak\?harian&dari=Rini&skor=\d+&hari=\d{4}-\d\d-\d\d$/); assert.match(data.peringkat, /^Peringkat \d+ dari \d+ hari ini$/); assert.equal(data.pemain, 'Rini'); assert.equal(await p.run(`return document.querySelector('#berbagi').hidden`), true);
    await p.run(`navigator.share=async()=>{throw new Error('ditolak')};document.querySelector('#bagikan').click()`); await until(p, `!document.querySelector('#berbagi').hidden`); return p;
  },
  async 'tautan tantangan: penantang tampil, skornya disusul, lalu disandingkan'(shot) {
    const p = await open(base + '/robots.txt', { width: 390, height: 844, mobile: true }), hari = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10), buka = async q => { await p.send('Page.navigate', { url: base + '/main/kelereng?harian' + q }); await until(p, '!!window.__game&&location.search.length>5'); await sleep(400); };
    await buka('&dari=Budi&skor=300&hari=' + hari); await p.run("localStorage.setItem('kelereng:latihan','true')"); await shot(p, 'tantang-menu'); const isi = "return ['#tantang strong','#tantang span','#harian strong'].map(s=>document.querySelector(s).textContent)"; assert.deepEqual(await p.run(isi), ['Budi', ' menantangmu: 300 poin. Bisa lebih?', 'Terima tantangan']);
    await p.run("document.querySelector('#harian').click()"); await until(p, '__game.g.daily'); assert.match(await p.run("return document.querySelector('#kenalan').textContent"), /^Kejar 300 poin/); await p.run('__game.g.score=300'); await sleep(200); assert.doesNotMatch(await p.run("return document.querySelector('#kenalan').textContent"), /terlewati/); await p.run('__game.g.score=450'); await until(p, "/^Budi terlewati!/.test(document.querySelector('#kenalan').textContent)", 2000); await shot(p, 'tantang-salip');
    await p.run("__game.g.hits=5;__game.g.finish('win','cukup')"); await until(p, "!document.querySelector('#panel').hidden"); await sleep(700); await shot(p, 'tantang-menang'); const hasil = "return [document.querySelector('#duel p').textContent,[...document.querySelectorAll('#duel li')].map(l=>l.textContent).join(),document.querySelector('#bagikan').textContent,document.querySelector('#dukung').hidden]"; assert.deepEqual(await p.run(hasil), ['Kamu mengalahkan Budi, lebih 150 poin!', '1Kamu450,2Budi300', 'Tantang balik', true]);
    await p.run("document.querySelector('#lanjut').click()"); await until(p, "document.querySelector('#panel').hidden&&__game.g.state==='play'"); await p.run("__game.g.score=100;__game.g.finish('win','cukup')"); await until(p, "!document.querySelector('#panel').hidden"); assert.deepEqual(await p.run(hasil), ['Kurang 200 poin dari Budi.', '1Budi300,2Kamu100', 'Tantang teman', true]);
    await buka('&skor=2300&hari=2026-12-30'); assert.deepEqual(await p.run(isi), ['Temanmu', ' menantangmu: 2.300 poin pada 30 Desember. Bisa lebih?', 'Terima tantangan']);
    await buka('&dari=Wwwwwww%20Wwwwww&skor=9999999&hari=2026-12-30'); for (const [w, h] of [[390, 664], [320, 568], [740, 360], [1280, 720]]) { await p.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 900 }); await sleep(400); await shot(p, 'tantang-' + w); assert.deepEqual(await p.run(overflow), [], 'menu ' + w); const sisa = await p.run("const m=document.querySelector('#menu');return m.scrollHeight-m.clientHeight"); assert.ok(sisa <= 0, `menu tantangan lebih ${sisa} px di ${w}x${h}`); }
    await buka('&dari=%3Cb%3E&skor=abc&hari=' + hari); assert.equal(await p.run("return document.querySelector('#tantang').hidden"), true); return p;
  },
  async 'ajakan bintang GitHub: sekali sehari, dan berhenti setelah dibuka'(shot) {
    const p = await open(base + '/main/kelereng', { width: 320, height: 568, mobile: true }), menang = async () => { await p.run("__game.begin(0);__game.g.finish('win','cukup')"); await until(p, "!document.querySelector('#panel').hidden"); assert.equal(await p.run("return document.querySelector('#panel').contains(document.querySelector('#dukung'))"), false); return p.run("document.querySelector('#kembali').click();return !document.querySelector('#dukung').hidden"); };
    await p.run("localStorage.setItem('kelereng:latihan','true')"); assert.equal(await menang(), true); await sleep(700); await p.run("document.querySelector('#menu').scrollTop=9999"); await shot(p, 'dukung-320'); assert.equal(await p.run("const a=document.querySelector('#menu');return a.scrollWidth-a.clientWidth"), 0); assert.equal(await menang(), false);
    await p.run("localStorage.setItem('mainsekampung:github','\"2026-01-01\"')"); assert.equal(await menang(), true); await p.run("const a=document.querySelector('#dukung a');a.addEventListener('click',e=>e.preventDefault());a.click();"); assert.equal(await p.run("return localStorage.getItem('mainsekampung:github')"), '"sudah"'); assert.equal(await menang(), false);
    await p.send('Page.navigate', { url: base + '/' }); await until(p, "!!document.querySelector('#ajak-teman')"); await p.run("window.__ajak=[];navigator.share=async d=>{__ajak.push(d.url)};document.querySelector('#ajak-teman').scrollIntoView({block:'center',behavior:'instant'})"); await sleep(400); await shot(p, 'dukung-depan'); await p.run("document.querySelector('#ajak-teman').click()"); await until(p, '__ajak.length===1'); assert.equal(await p.run('return __ajak[0]'), base + '/'); return p;
  },
  async 'podium: pemegang rekor tampil selama hari itu masih kosong'(shot) {
    const p = await open(base + '/robots.txt', { width: 1366, height: 768 }); await p.send('Page.addScriptToEvaluateOnNewDocument', { source: "window.fetch=async()=>new Response(JSON.stringify(Object.fromEntries(" + JSON.stringify(GAMES) + ".map(g=>[g,{hari:[],semua:[{rank:1,name:'Popon',score:3140}]}]))))" });
    await p.send('Page.navigate', { url: base + '/' }); await until(p, "/^Belum ada skor/.test(document.querySelector('#kabar')?.textContent)"); assert.deepEqual(await p.run("return [document.querySelector('#pusat .kecil').textContent,...[...document.querySelectorAll('.podium li')].map(l=>l.textContent.trim())]"), ['Rekor sepanjang masa', '1Popon3.140', '2Kamu?', '3Temanmu?']); await p.run("document.querySelector('#papan').scrollIntoView({behavior:'instant'})"); await sleep(1500); await shot(p, 'podium-rekor'); return p;
  },
  async 'game hari ini: kartu besar, tombol utama, papan, dan saran setelah main'() {
    const p = await open(base + '/', { width: 390, height: 844, mobile: true }), kunci = await p.run(`return Alat.gameHariIni([...document.querySelectorAll('[data-game]')].map(a=>a.dataset.game))`), alamat = `/main/${kunci}?harian`;
    assert.deepEqual(await p.run(`const a=document.querySelector('.rak li:first-child a');return [a.dataset.game,a.getAttribute('href'),a.querySelector('.label').textContent,document.querySelector('#ajakan').hidden,new URL(document.querySelector('#ajakan').href).pathname+new URL(document.querySelector('#ajakan').href).search,document.querySelector('#papan').dataset.kunci,document.querySelector('#ikut').getAttribute('href')]`), [kunci, alamat, 'Game hari ini', false, alamat, kunci, alamat]);
    const lain = GAMES.find(g => g !== kunci), usai = `__game.begin(0);__game.g.finish('win','cukup')`; await p.send('Page.navigate', { url: `${base}/main/${lain}` }); await until(p, `!!window.__game`); await p.run(`localStorage.setItem('${lain}:latihan','true');${usai}`); await until(p, `!document.querySelector('#panel').hidden`); assert.match(await p.run(`return document.querySelector('#lain').textContent`), /^Game hari ini/); assert.ok((await p.run(`return document.querySelector('#lain a').href`)).endsWith(alamat));
    await p.run(`localStorage.setItem('${kunci}:terakhir',JSON.stringify(Alat.tanggal()));${usai}`); await until(p, `!document.querySelector('#panel').hidden`); assert.match(await p.run(`return document.querySelector('#lain').textContent`), /^Coba juga/); return p;
  },
  async 'jalan ke papan skor: menu dan panel menang menunjuk tantangan harian'(shot) {
    const p = await open(base + '/main/congklak', { width: 320, height: 568, mobile: true }), menang = `__game.begin(0);__game.g.finish('win','cukup')`; assert.equal(await p.run(`return document.querySelector('#menu .utama').textContent`), 'Tantangan harianKirim skor setelah main');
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
    const kecil = await open(base + '/main/panjat-pinang', { width: 500, height: 360, mobile: true });
    try {
      assert.deepEqual(await kecil.run(overflow), [], 'Hari 7 harus tetap terlihat di HP mendatar');
      assert.ok(await kecil.run("return document.querySelector('.asal').getBoundingClientRect().height>=44"));
    } finally { await kecil.close(); }
    const p = await open(base + '/main/kejar-setoran', { width: 390, height: 664, mobile: true }); for (const [w, h] of [[390, 664], [320, 568], [740, 360]]) { await p.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true }); await sleep(400); const sisa = await p.run(`const m=document.querySelector('#menu');return m.scrollHeight-m.clientHeight`); assert.ok(sisa <= 0, `menu lebih ${sisa} px di ${w}x${h}`); assert.deepEqual(await p.run(overflow), []); } return p;
  },
  async 'halaman cerita: terbaca dan menuju game'(shot) {
    const p = await open(base + '/cerita/congklak', { width: 390, height: 844, mobile: true }); await shot(p, 'cerita-hp'); for (const w of [1280, 820, 390, 320]) { await p.send('Emulation.setDeviceMetricsOverride', { width: w, height: 800, deviceScaleFactor: 1, mobile: w < 900 }); await sleep(250); assert.ok(await p.run('return document.documentElement.scrollWidth<=innerWidth'), `melebar di ${w}`); if (w === 1280) await shot(p, 'cerita-lebar'); }
    assert.equal(await p.run(`return document.querySelector('article .tombol').getAttribute('href')`), '/main/congklak'); await p.send('Page.navigate', { url: base + '/main/congklak' }); await until(p, '!!window.__game'); assert.equal(await p.run(`return document.querySelector('.asal').getAttribute('href')`), '/cerita/congklak'); return p;
  },
  async 'tanpa internet: halaman depan dan semua game tetap terbuka'(shot) {
    const lain = await nyalakan(), p = await open(lain.base + '/', { width: 390, height: 844, mobile: true, simpan: true }); await until(p, `(await navigator.serviceWorker.getRegistration())?.active?.state==='activated'`, 30000); lain.matikan(); await sleep(400);
    for (const a of ['/main/kelereng?harian', '/main/ronda-malam', '/main/panjat-pinang/', '/main/gobak-sodor']) { await p.send('Page.navigate', { url: lain.base + a }); await until(p, `!!window.__game&&location.pathname.startsWith('${a.split('?')[0]}')`); await p.run(`localStorage.setItem(document.querySelector('#game').dataset.slug+':latihan','true');__game.begin(0)`); await until(p, `__game.g.t>0.3&&document.fonts.check('40px Chango')`); }
    await p.send('Page.navigate', { url: lain.base + '/main/kelereng?berdua' });
    await until(p, "location.pathname==='/main/kelereng' && window.__game?.g.duo");
    await p.run("__game.g.shoot(-Math.PI/2,1)");
    await until(p, "__game.g.duo && __game.g.side===1 && __game.g.ready()");
    await p.send('Page.navigate', { url: lain.base + '/main/congklak' });
    await until(p, "!!window.__game && document.querySelector('#berdua')?.hidden===false");
    await p.run("document.querySelector('#berdua').click();__game.g.play(0)");
    await until(p, "__game.g.duo && __game.g.show[7]===1");
    await p.send('Page.navigate', { url: lain.base + '/' }); await until(p, `!!document.querySelector('.rak .label')&&!/Memuat/.test(document.querySelector('#kabar').textContent)`); await p.run(`for(const i of document.images)i.loading='eager';await Promise.all([...document.images].map(i=>i.decode()))`); await shot(p, 'luring');
    assert.equal(await p.run("return document.querySelector('#lanjut-main').getAttribute('href')"), '/main/gobak-sodor?lanjut');
    await p.run("document.querySelector('#lanjut-main').click()");
    await until(p, "location.pathname==='/main/gobak-sodor' && window.__game?.g.index===0 && document.querySelector('#menu').hidden");
    p.errors.length = 0; return p;
  },
  async 'gerak dikurangi: menu dan halaman depan diam'() {
    const p = await open(base + '/main/petak-umpet', { width: 1024, height: 700, reduced: true }); const t = await p.run('return __game.g.t'); await sleep(600); assert.equal(await p.run('return __game.g.t'), t); await p.run(`localStorage.setItem('petak-umpet:latihan','true');__game.begin(0)`); await until(p, '__game.g.t>0.2', 6000); return p;
  },
  async 'layar diam tidak digambar terus, dan bangun saat dibutuhkan'(shot) {
    const p = await open(base + '/main/bakso-malam', { width: 390, height: 844, mobile: true }), gambar = async ms => { const n = await p.run('return __n'); await sleep(ms); return await p.run('return __n') - n; }, bergerak = async () => until(p, '__n>' + (await p.run('return __n') + 10), 5000);
    await p.run("localStorage.setItem('bakso-malam:latihan','true');window.__n=0;const V=__game.view,d=V.draw;V.draw=function(...a){__n++;return d.apply(this,a)};__game.begin(0)"); await bergerak();
    await p.run("document.querySelector('#jeda').click()"); await sleep(500); assert.equal(await gambar(700), 0, 'jeda: diam'); await p.send('Emulation.setDeviceMetricsOverride', { width: 700, height: 900, deviceScaleFactor: 1, mobile: true }); await sleep(500); assert.ok(await p.run('return __n') > 0); assert.ok(await p.run("const c=document.querySelector('#langit'),d=c.getContext('2d').getImageData(c.width>>1,c.height-20,1,1).data;return d[0]+d[1]+d[2]>0"), 'layar berputar saat jeda: tetap bergambar'); await shot(p, 'jeda-diputar');
    const t = await p.run('return __game.g.t'); await p.run("document.querySelector('#lanjut').click()"); await until(p, '__game.g.t>' + t, 4000); await bergerak(); await p.run("__game.g.finish('lose','pergi')"); await until(p, "!document.querySelector('#panel').hidden"); await sleep(3200); assert.equal(await gambar(700), 0, 'panel hasil: diam'); await p.run("document.querySelector('#lanjut').click()"); await bergerak(); return p;
  },
  async 'layar 120 Hz digambar separuhnya, dan HP pelan mendapat kanvas lebih ringan'() {
    const p = await open(base + '/robots.txt', { width: 390, height: 844, mobile: true, dpr: 2 }); await p.send('Page.addScriptToEvaluateOnNewDocument', { source: "window.__hz=120;let t0=0;window.requestAnimationFrame=f=>{const n=performance.now();t0=Math.max(n,t0+1000/__hz);const t=t0;return setTimeout(()=>f(t),t-n)}" });
    await p.send('Page.navigate', { url: base + '/main/kelereng' }); await until(p, '!!window.__game'); await p.run("localStorage.setItem('kelereng:latihan','true');window.__n=0;const V=__game.view,d=V.draw;V.draw=function(...a){__n++;return d.apply(this,a)};__game.begin(0)"); await sleep(300); const [n, dt] = await p.run("const n=__n,t=performance.now();await new Promise(r=>setTimeout(r,1500));return [__n-n,performance.now()-t]"); assert.ok(n / dt * 1000 < 75, Math.round(n / dt * 1000) + ' gambar per detik'); assert.equal(await p.run('return __game.view.hemat'), undefined);
    const lebar = await p.run('return __game.view.cv.width'); await p.run('window.__hz=28'); await until(p, '__game.view.hemat===.75', 9000); assert.equal(await p.run('return __game.view.cv.width'), Math.round(lebar * 0.75)); return p;
  },
  async 'sampul tajam di semua layar, dan browser tanpa AVIF tetap bergambar'(shot) {
    const ukur = "for(const i of document.images)i.loading='eager';await Promise.all([...document.images].map(i=>i.decode()));return [...document.querySelectorAll('picture img')].filter(i=>i.offsetWidth).map(i=>{const perlu=Math.max(i.offsetWidth,i.offsetHeight*1200/630)*devicePixelRatio,[,nama,lebar,jenis]=i.currentSrc.match(/img[/](.+)-([0-9]+)[.]([a-z]+)/);return {rak:!!i.closest('.rak'),nama,jenis,lebar:+lebar,perlu:Math.round(perlu)}})";
    for (const [width, height, dpr, mobile] of [[390, 844, 3, true], [360, 740, 2, true], [320, 568, 2, true], [820, 1180, 2, true], [1366, 768, 1, false], [1440, 900, 2, false]]) for (const alamat of ['/', '/cerita/congklak']) {
      const p = await open(base + alamat, { width, height, dpr, mobile }); await sleep(300); for (const g of await p.run(ukur)) { const k = alamat + ' ' + width + 'x' + dpr + ' ' + JSON.stringify(g); assert.equal(g.jenis, 'avif', k); assert.ok(g.lebar >= Math.min(g.perlu, 2100) * 0.85, 'buram: ' + k); if (g.rak) assert.ok(g.lebar <= Math.max(640, g.perlu * 1.75), 'terlalu besar: ' + k); } assert.deepEqual(p.errors, []); await p.close();
    }
    const p = await open(base + '/robots.txt', { width: 390, height: 844, dpr: 2, mobile: true }); await p.send('Emulation.setDisabledImageTypes', { imageTypes: ['avif'] }); await p.send('Page.navigate', { url: base + '/' }); await until(p, "!!document.querySelector('.rak .label')"); const lama = await p.run(ukur); assert.ok(lama.length > 11 && lama.every(g => g.jenis === 'webp')); await shot(p, 'tanpa-avif'); return p;
  },
  async 'cincin fokus dan alamat salah'(shot) {
    const p = await open(base + game, { width: 1280, height: 800 }); for (let i = 0; i < 2; i++) for (const type of ['keyDown', 'keyUp']) await p.send('Input.dispatchKeyEvent', { type, code: 'Tab', key: 'Tab', windowsVirtualKeyCode: 9 }); await p.run(`document.querySelector('#mulai').focus()`); await sleep(200); await shot(p, 'fokus'); assert.match(await p.run(`return getComputedStyle(document.activeElement).boxShadow`), /10px/);
    const r = await fetch(base + '/tidak-ada'); assert.equal(r.status, 404); assert.match(await r.text(), /lang="id"[\s\S]*Layangannya nyasar/); return p;
  },
};
const GAMES = ['ulur-tarik', 'bakso-malam', 'kelereng', 'kejar-setoran', 'engklek', 'congklak', 'petak-umpet', 'ronda-malam', 'kembalian', 'air-ngalir', 'panjat-pinang', 'gobak-sodor', 'panen-mangga', 'pancing-kali', 'balap-karung', 'kartu-jajan', 'usir-hama', 'racik-es', 'antar-surat', 'tendang-bola', 'nyala-lampu', 'sate-bakar', 'bola-bekel', 'adu-gasing', 'batik-tulis', 'perahu-kertas', 'ular-naga', 'makan-kerupuk', 'kunang-kunang', 'giring-bebek', 'angkat-jemuran', 'egrang', 'gebuk-bantal'], OTO = `window.__pilot=Sim.pilot?(g,dt)=>Sim.pilot(g,dt,Sim.SKILL.jago):(g,dt)=>g.think(g.me,g.foes[0],dt,{aim:.18,rest:[.1,.4],aggr:.95,smart:true});`;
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
  // HUD masih terlihat di balik panel hasil. Tunggu sampai ronde harian benar-benar dimulai.
  await p.run(OTO + 'await __game.daily()');
  assert.equal(await p.run("return !!__game.g.daily && document.querySelector('#lokal').hidden && !document.querySelector('#hud').hidden"), true, 'tantangan dengan papan skor');
  await until(p, '__game.g.hits>0', 40000); await sleep(1600);
  await p.run(`__game.g.finish('win','magrib')`); await until(p, `!document.querySelector('#kirim').hidden`);
  await p.run(`document.querySelector('#nama').value='Tono';document.querySelector('#kirim').requestSubmit()`); await until(p, `!document.querySelector('#hasil').hidden||document.querySelector('#salah').textContent`); assert.equal(await p.run(`return document.querySelector('#salah').textContent`), ''); const papan = await (await fetch(`${base}/api/papan`)).json(); assert.ok(papan[slug].hari.some(r => r.name === 'Tono')); return p;
};
const latihan = async (slug, mobile) => { const p = await open(`${base}/main/${slug}`, mobile ? { width: 390, height: 844, mobile: true } : { width: 1200, height: 700 }); await p.run(`__game.begin(0)`); await sleep(250); return p; }, teks = p => p.run(`return document.querySelector('#ajar').hidden?'':document.querySelector('#ajar span').textContent`);
Object.assign(checks, {
  async 'kelereng: ketapel dengan jari, lalu papan tombol'() {
    // Tarikan pendek agar susunan acak tidak langsung menang sebelum uji papan tombol.
    const p = await latihan('kelereng', true); await sentuh(p, 'touchStart', await titik(p, 500, 900)); for (const y of [920, 940, 960]) { await sentuh(p, 'touchMove', await titik(p, 500, y)); await sleep(40); } await sentuh(p, 'touchEnd', [0, 0]); await until(p, '__game.g.rolling'); await until(p, `/^Dorong/.test(document.querySelector('#ajar span').textContent)`, 2000); await until(p, '__game.g.ready()'); await until(p, `/^Dua/.test(document.querySelector('#ajar span').textContent)||/^Dorong/.test(document.querySelector('#ajar span').textContent)`);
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
  async 'progres: bintang, hari terlewat dan pilihan solo di HP'() {
    const p = await open(base + '/ms', { width: 320, height: 568, mobile: true });
    assert.ok(await p.run("return document.querySelector('#progres').hidden"));
    await p.run(`
      localStorage.setItem('gobak-sodor:bintang', '{"0":3,"2":1}');
      localStorage.setItem('gobak-sodor:lewati', '[1]');
      localStorage.setItem('congklak:bintang', '[3,2,1,3,3,3,3]');
      localStorage.setItem('kelereng:bintang', 'rusak');
      dispatchEvent(new Event('pageshow'));
      document.querySelector('#progres summary').click();
    `);
    assert.deepEqual(await p.run(`
      const panel=document.querySelector('#progres');
      return [panel.open,panel.querySelector('summary strong').textContent,panel.querySelector('summary span').textContent,
        panel.querySelectorAll('a').length,panel.querySelector('a').getAttribute('href'),
        panel.querySelector('[data-progres=congklak]').getAttribute('href'),document.documentElement.scrollWidth<=innerWidth];
    `), [true,'22/693 bintang','9/231 hari selesai',33,'/ms/main/gobak-sodor?solo=2','/ms/main/congklak?solo=3',true]);
    await p.run("document.querySelector('[data-progres=gobak-sodor]').click()");
    await until(p, "window.__game?.g.index===1 && document.querySelector('#menu').hidden");
    assert.ok(await p.run("return !__game.g.daily && location.search==='' && document.documentElement.lang==='ms'"));
    await p.send('Page.navigate',{url:base+'/ms/main/congklak?solo=7'});
    await until(p,"location.pathname==='/ms/main/congklak' && !!window.__game");
    assert.ok(await p.run("return __game.g.index===6 && !__game.g.daily"));
    await p.send('Page.navigate',{url:base+'/ms/main/gobak-sodor?solo=7'});
    await until(p,"location.pathname==='/ms/main/gobak-sodor' && !!window.__game");
    assert.ok(await p.run("return !document.querySelector('#menu').hidden && document.querySelector('#pilih li:last-child button').disabled"));
    return p;
  },
  async 'progres: semua bintang, pembaruan tab lain, dan penyimpanan dikosongkan'() {
    const p = await open(base + '/', {width:1280,height:820});
    await p.run(`
      for (const a of document.querySelectorAll('[data-game]')) localStorage.setItem(a.dataset.game+':bintang', '[3,3,3,3,3,3,3]');
      dispatchEvent(new StorageEvent('storage',{key:'congklak:bintang'}));
      document.querySelector('#progres').open=true;
    `);
    assert.deepEqual(await p.run(`
      const d=document.querySelector('#progres');
      return [d.querySelector('summary strong').textContent, d.querySelector('summary span').textContent,
        d.querySelectorAll('.lengkap').length,d.querySelectorAll('a[href*="?solo"]').length,document.querySelectorAll('.rak .koleksi').length];
    `), ['693/693 bintang','231/231 hari selesai',33,0,33]);
    assert.ok(await p.run("localStorage.clear();dispatchEvent(new StorageEvent('storage'));return document.querySelector('#progres').hidden && !document.querySelector('.rak .koleksi')"));
    return p;
  },
  async 'lanjut main: game hari ini tetap membuka mode solo'() {
    const p = await open(base + '/', { width: 360, height: 740, mobile: true });
    const slug = await p.run(`const slug=document.querySelector('.rak a').dataset.game;
      localStorage.setItem('mainsekampung:lanjut', JSON.stringify({slug,day:0}));
      window.dispatchEvent(new Event('pageshow'));return slug`);
    assert.equal(await p.run("return document.querySelector('#lanjut-main').getAttribute('href')"), '/main/'+slug+'?lanjut');
    await p.run("document.querySelector('#lanjut-main').click()");
    await until(p, "!!window.__game && document.querySelector('#menu').hidden");
    assert.ok(await p.run("return !__game.g.daily && location.search===''"));
    return p;
  },
  async 'gobak-sodor: latihan sentuh dan lanjut main dalam bahasa Melayu'() {
    const p = await open(base + '/main/gobak-sodor', { width: 390, height: 844, mobile: true });
    await p.run("document.querySelector('#mulai').click()");
    await ketuk(p, 210, 1050);
    await until(p, '__game.g.hits===1');
    await p.run("document.querySelector('#lewati').click();__game.g.finish('win','pulang')");
    await until(p, "!document.querySelector('#panel').hidden");
    await p.send('Page.navigate', { url: base + '/ms' });
    await until(p, "document.querySelector('#lanjut-main')?.hidden===false");
    assert.match(await p.run("return document.querySelector('#lanjut-main').textContent"), /Galah Panjang.*Hari 2 · 3[/]21 bintang/s);
    await p.run("document.querySelector('#lanjut-main').click()");
    await until(p, "location.pathname==='/ms/main/gobak-sodor' && window.__game?.g.index===1");
    assert.equal(await p.run("return document.querySelector('#menu').hidden"), true);
    return p;
  },
  async 'berdua: dari beranda ke hasil dan pindah game dalam bahasa Melayu'() {
    const p = await open(base + '/ms', { width: 320, height: 568, mobile: true });
    assert.deepEqual(await p.run(`return [...document.querySelectorAll('.bareng a')].map(a=>
      [a.getAttribute('href'),a.getAttribute('aria-label'),a.offsetHeight>=44 && a.getBoundingClientRect().right<=innerWidth])`),
      [['/ms/main/kelereng?berdua','Main Guli berdua',true],['/ms/main/congklak?berdua','Main Congkak berdua',true]]);
    await p.run("document.querySelector('.bareng a').click()");
    await until(p, "location.pathname==='/ms/main/kelereng' && window.__game?.g.duo && !location.search");
    assert.ok(await p.run("return !__game.g.daily && document.querySelector('#menu').hidden"));
    await p.run("__game.g.finish('win','seri')");
    await until(p, "!document.querySelector('#panel').hidden");
    assert.equal(await p.run("return document.querySelector('#lain a').textContent"), 'Main Congkak berdua');
    await p.run("document.querySelector('#lain a').click()");
    await until(p, "location.pathname==='/ms/main/congklak' && window.__game?.g.duo && !location.search");
    assert.ok(await p.run("return !__game.g.daily && !localStorage.getItem('mainsekampung:lanjut')"));
    await p.run("document.querySelector('#jeda').click()");
    assert.ok(await p.run("return document.querySelector('#lain').hidden"));
    await p.send('Page.navigate', { url: base + '/ms/main/congklak?harian&berdua' });
    await until(p, "location.search==='?harian&berdua' && !!window.__game");
    assert.ok(await p.run("return !__game.g.duo && !document.querySelector('#menu').hidden && document.querySelector('#berdua').hidden"));
    await p.send('Page.navigate', { url: base + '/ms/main/engklek?berdua' });
    await until(p, "location.pathname==='/ms/main/engklek' && !!window.__game");
    assert.ok(await p.run("return !__game.g.duo && !document.querySelector('#menu').hidden"));
    return p;
  },
  async 'berdua: pembuka bergantian, rekap hanya menghitung pertandingan selesai'() {
    const p = await open(base + '/main/kelereng?berdua', { width: 320, height: 568, mobile: true });
    const klik = id => p.run(`document.querySelector('#${id}').click()`);
    const hasil = async (a, b, jumlah) => {
      await p.run(`const g=__game.g;g.points=[${a},${b}];g.finish('win','selesai')`);
      await until(p, "!document.querySelector('#panel').hidden");
      assert.deepEqual(await p.run(`return [...document.querySelectorAll('#rekap:not([hidden]) dd')].map(x=>Number(x.textContent))`), jumlah);
      assert.equal(await p.run("return document.querySelector('#judul').textContent"),
        a === b ? 'Seri!' : 'Pemain '+(a>b?1:2)+' menang!');
    };
    await hasil(3, 1, [1, 0, 0]);
    await klik('lanjut');
    assert.equal(await p.run('return __game.g.side'), 1);
    await klik('jeda');
    assert.ok(await p.run("return document.querySelector('#rekap').hidden"));
    await klik('kedua');
    assert.equal(await p.run('return __game.g.side'), 1);
    await hasil(4, 4, [1, 1, 0]);
    await klik('lanjut');
    assert.equal(await p.run('return __game.g.side'), 0);
    await hasil(1, 3, [1, 1, 1]);
    await klik('kembali');
    await klik('berdua');
    assert.equal(await p.run('return __game.g.side'), 0);
    await hasil(1, 2, [0, 0, 1]);
    await klik('kembali');
    await klik('mulai');
    await klik('jeda');
    assert.ok(await p.run("return !__game.g.duo && document.querySelector('#rekap').hidden"));
    return p;
  },
  async 'kelereng: main berdua di satu HP tanpa mengubah progres solo'() {
    const p = await open(base + '/ms/main/kelereng', { width: 390, height: 844, mobile: true });
    await p.run(`
      localStorage.setItem('mainsekampung:lanjut','{"slug":"congklak","day":1}');
      localStorage.setItem('kelereng:bintang','{"0":3}');
      document.querySelector('#berdua').click();
    `);
    assert.ok(await p.run("return __game.g.duo && __game.g.side===0 && document.querySelector('#ajar').hidden"));
    const awal = await p.run("return __game.g.balls.map(b=>[b.x,b.y,b.color])");
    await sentuh(p,'touchStart',await titik(p,500,660));
    await sentuh(p,'touchMove',await titik(p,500,990));
    await sentuh(p,'touchEnd');
    await until(p,"__game.g.side===1 && __game.g.ready()");
    assert.deepEqual(await p.run("return __game.g.balls.map(b=>[b.x,b.y,b.color])"), awal);
    await p.run("document.querySelector('#jeda').click()");
    assert.ok(await p.run("return document.querySelector('#aturan').textContent.includes('5 pusingan')"));
    await p.run(`document.querySelector('#lanjut').click();
      const g=__game.g;
      for(let i=0;i<9;i++){
        g.shoot(-Math.PI/2,1);
        for(let j=0;j<600 && g.rolling;j++)g.step(1/60);
      }`);
    await until(p,"!document.querySelector('#panel').hidden");
    assert.deepEqual(await p.run(`return [document.querySelector('#judul').textContent,
      document.querySelector('#kirim').hidden,document.querySelector('#bintang').hidden,
      localStorage.getItem('mainsekampung:lanjut'),localStorage.getItem('kelereng:bintang'),
      localStorage.getItem('mainsekampung:beruntun'),localStorage.getItem('kelereng:rekor')]`),
      ['Seri!',true,true,'{"slug":"congklak","day":1}','{"0":3}',null,null]);
    await p.run("document.querySelector('#lanjut').click()");
    assert.ok(await p.run("return __game.g.duo && __game.g.side===1 && __game.g.shots===10 && __game.g.points.every(x=>x===0)"));
    return p;
  },
  async 'congklak: dua pemain berbagi layar tanpa mengubah progres solo'() {
    const p = await open(base + '/main/congklak', { width: 390, height: 844, mobile: true });
    await p.run("document.querySelector('#berdua').click()");
    await p.run(`const g=__game.g; g.play(1);for(let i=0;i<300&&!g.ready();i++)g.step(.25)`);
    await until(p, "document.querySelector('#target').textContent==='Giliran pemain 2'");
    await sleep(950);
    assert.ok(await p.run("return __game.g.ready() && __game.g.side===1"));
    await tekan(p, 'Space');
    assert.equal(await p.run("return __game.g.turns"), 2);
    await p.run("const g=__game.g; for(let i=0;i<300&&!g.ready();i++)g.step(.25);g.close()");
    await until(p, "!document.querySelector('#panel').hidden");
    assert.deepEqual(await p.run("return ['congklak:bintang','congklak:kalah','mainsekampung:lanjut','mainsekampung:beruntun'].map(k=>localStorage.getItem(k))"), [null,null,null,null]);
    assert.ok(await p.run("return document.querySelector('#kirim').hidden && document.querySelector('#bintang').hidden"));
    assert.equal(await p.run("return document.querySelector('#lain a').getAttribute('href')"), '/main/kelereng?berdua');
    await p.run("document.querySelector('#lanjut').click()");
    assert.ok(await p.run("return __game.g.duo && __game.g.side===1 && __game.g.cursor===11 && __game.g.turns===0"));
    return p;
  },
  async 'gebuk-bantal: latihan dengan jari, dua jempol, lalu papan tombol'() {
    const p = await latihan('gebuk-bantal', true); assert.match(await teks(p), /^Bantalnya diangkat ke atas/);
    // Tunggu bantalnya hampir lewat, lalu ketuk tombol yang cocok: seperti pemain melihat daerah merahnya penuh.
    const hampir = jurus => p.run(`const g=__game.g;await new Promise(r=>{const f=()=>g.lawan.jurus==='${jurus}'&&g.tiba!=null&&g.tiba<.3&&g.gaya==='siap'?r():setTimeout(f,4);f()})`), tombol = async i => { const q = await titik(p, 170 + i * 330, await p.run('return __game.view.tinggiTombol')); await sentuh(p, 'touchStart', q); await sentuh(p, 'touchEnd'); };
    assert.ok(await p.run("const V=__game.view,k=document.querySelector('#ajar').getBoundingClientRect(),r=V.cv.getBoundingClientRect();return r.top+V.oy+(V.tinggiTombol+80)*V.k<=k.top"), 'tombol tidak tertutup kotak latihan');
    await hampir('atas'); await tombol(0); await until(p, "document.querySelector('#ajar span').textContent.startsWith('Dia terbuka')"); await until(p, "__game.g.gaya==='siap'"); await tombol(2); await until(p, '__game.g.hits>0'); await until(p, "document.querySelector('#ajar span').textContent.startsWith('Kalau bantalnya mendatar')");
    await hampir('datar'); await tombol(1); await until(p, "document.querySelector('#ajar span').textContent.startsWith('Kalau garis')"); assert.equal(await p.run('return __game.g.lives'), 3);
    await p.run("localStorage.setItem('gebuk-bantal:latihan','true');__game.begin(0);window.gerak=[];const g=__game.g,f=g.aksi.bind(g);g.aksi=a=>{gerak.push(a);f(a)}"); const y = await p.run('return __game.view.tinggiTombol'), [a, b] = [await titik(p, 170, y), await titik(p, 830, y)], jari = ([x, y], id) => ({ x, y, id });
    await p.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [jari(a, 0)] }); await p.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [jari(a, 0), jari(b, 1)] }); await sleep(60); await sentuh(p, 'touchEnd'); assert.deepEqual(await p.run('return gerak'), ['rebah', 'gebuk']);
    for (const k of ['ArrowLeft', 'ArrowDown', 'Space']) await tekan(p, k); assert.deepEqual(await p.run('return gerak.slice(2)'), ['rebah', 'nunduk', 'gebuk']); return p;
  },
  async 'egrang: latihan dengan jari, lalu papan tombol'() {
    const p = await latihan('egrang', true); assert.match(await teks(p), /^Tahan layar untuk mengayun kaki/);
    // Jari ditahan sampai ujung bambunya di atas tanda merah, seperti pemain melihat lingkarannya kuning.
    for (const n of [1, 2]) { await until(p, "__game.g.fase==='diri'"); const q = await titik(p, 500, 700); await sentuh(p, 'touchStart', q); await p.run("await new Promise(r=>{const g=__game.g,f=()=>g.fase!=='ayun'||g.ujung>=g.pulau[g.posisi+1].tanda-14?r():setTimeout(f,4);f()})"); await sentuh(p, 'touchEnd', q); await until(p, `__game.g.hits>=${n}`); }
    await until(p, "document.querySelector('#ajar span').textContent.startsWith('Berdiri diam')&&__game.g.fase==='diri'"); await p.run("const V=__game.view.cv,r=V.getBoundingClientRect(),o={pointerId:7,clientX:r.left+150,clientY:r.top+500,bubbles:true};V.dispatchEvent(new PointerEvent('pointerdown',o));await new Promise(r=>setTimeout(r,60));V.dispatchEvent(new PointerEvent('pointerup',o))");
    await until(p, "document.querySelector('#ajar span').textContent.startsWith('Injak tanda merah')"); assert.equal(await p.run('return __game.g.lives'), 3);
    await p.run("localStorage.setItem('egrang:latihan','true');__game.begin(0)"); const spasi = type => p.send('Input.dispatchKeyEvent', { type, code: 'Space', key: 'Space', windowsVirtualKeyCode: 32 });
    await sleep(300); await spasi('keyDown'); await p.run("await new Promise(r=>{const g=__game.g,f=()=>g.fase!=='ayun'||g.ujung>=g.pulau[1].tanda-14?r():setTimeout(f,4);f()})"); await spasi('keyUp'); await until(p, '__game.g.posisi===1'); assert.ok(await p.run('return __game.g.keyboard&&__game.g.lives===3')); return p;
  },
  async 'angkat-jemuran: latihan dengan jari, lalu papan tombol'() {
    const p = await latihan('angkat-jemuran', true); assert.match(await teks(p), /^Tarik garis lewat tiga/);
    const jalur = await p.run('return __game.g.saran(3).map(o=>{const q=Sim.pusat(o.r,o.k);return [q.x,q.y]})'); assert.equal(jalur.length, 3);
    for (const [i, [x, y]] of jalur.entries()) { await sentuh(p, i ? 'touchMove' : 'touchStart', await titik(p, x, y)); await sleep(60); } assert.equal(await p.run('return __game.g.rantai.length'), 3); await sentuh(p, 'touchEnd');
    await until(p, "__game.g.hits===3&&document.querySelector('#ajar span').textContent.startsWith('Ada jepitan')"); await sleep(400);
    await ketuk(p, ...await p.run('const o=__game.g.semua.find(o=>o.longgar),q=Sim.pusat(o.r,o.k);return [q.x,q.y]')); await until(p, "document.querySelector('#ajar span').textContent.startsWith('Makin panjang')"); assert.deepEqual(await p.run('return [__game.g.hits,__game.g.lives]'), [4, 3]);
    await p.run("localStorage.setItem('angkat-jemuran:latihan','true');__game.begin(0);const g=__game.g;g.tali[2].forEach((o,k)=>{o.jenis=k>1?0:1});"); await sleep(300); for (const k of ['Space', 'ArrowRight', 'ArrowRight']) await tekan(p, k); assert.equal(await p.run('return __game.g.keyboard&&__game.g.rantai.length'), 3); await tekan(p, 'Space'); assert.equal(await p.run('return __game.g.hits'), 3); return p;
  },
  async 'giring-bebek: latihan dengan jari, lalu papan tombol'() {
    const p = await latihan('giring-bebek', true); assert.match(await teks(p), /^Geser jarimu ke lingkaran merah muda/);
    // Jari mengikuti tempat berdiri yang disarankan, sama seperti lingkaran di layar.
    const giring = async selesai => { await sentuh(p, 'touchStart', await titik(p, 250, 720)); for (let i = 0; i < 160 && !await p.run(`return ${selesai}`); i++) { const s = await p.run('const s=__game.g.saran();return s&&[s.x,s.y]'); if (s) await sentuh(p, 'touchMove', await titik(p, ...s)); await sleep(60); } await sentuh(p, 'touchEnd'); };
    await giring('__game.g.hits>=1'); await until(p, "document.querySelector('#ajar span').textContent.startsWith('Giring sisanya')||document.querySelector('#ajar span').textContent.startsWith('Bebek yang ditinggal')");
    await giring('__game.g.bonus>=1'); await until(p, "document.querySelector('#ajar span').textContent.startsWith('Bebek yang ditinggal')"); assert.equal(await p.run('return __game.g.lives'), 3);
    await p.run("localStorage.setItem('giring-bebek:latihan','true');__game.begin(0)"); await sleep(300); const x = await p.run('return __game.g.me.x'); for (let i = 0; i < 4; i++) await tekan(p, 'ArrowRight'); assert.ok(await p.run('return __game.g.keyboard&&__game.g.me.x') > x + 20); return p;
  },
  async 'kunang-kunang: latihan dengan jari, lalu papan tombol'() {
    const p = await latihan('kunang-kunang', true); assert.match(await teks(p), /^Geser jarimu mengelilingi/);
    // Kawanan dan tawon dihentikan di tempat yang pasti, supaya lingkarannya tidak bergantung pada keberuntungan.
    const susun = () => p.run("const g=__game.g;g.hidup=()=>{};g.tawon.forEach(w=>{w.x=880;w.y=900});g.kunang.forEach((f,i)=>{f.x=440+i%4*40;f.y=560+(i>>2)*40})");
    const lingkar = async (r, n = 22) => { const di = a => titik(p, 500 + Math.cos(a) * r, 600 + Math.sin(a) * r); await sentuh(p, 'touchStart', await di(0)); for (let i = 1; i <= n; i++) { await sentuh(p, 'touchMove', await di(i / 20 * Math.PI * 2)); await sleep(16); } await sentuh(p, 'touchEnd'); await sleep(200); };
    await susun(); await lingkar(150, 9); assert.equal(await p.run('return __game.g.hits'), 0); await lingkar(150); assert.ok(await p.run('return __game.g.hits>=3&&__game.g.lives===3')); assert.match(await teks(p), /^Sekarang tangkap tiga/);
    await p.run('delete __game.g.hidup'); await until(p, '__game.g.kunang.length>=8'); await susun(); await lingkar(150); assert.match(await teks(p), /^Tawon jangan sampai/);
    await p.run("localStorage.setItem('kunang-kunang:latihan','true');__game.begin(0)"); await sleep(300); await tekan(p, 'Space'); assert.ok(await p.run('return __game.g.keyboard&&__game.g.tahan')); const x = await p.run('return __game.g.me.x'); await tekan(p, 'ArrowLeft'); assert.ok(await p.run('return __game.g.me.x') < x); await until(p, '__game.g.kain.length>1'); await tekan(p, 'Space'); assert.ok(await p.run('return !__game.g.tahan&&!__game.g.kain.length')); return p;
  },
  async 'makan-kerupuk: latihan dengan jari, lalu papan tombol'() {
    const p = await latihan('makan-kerupuk', true), di = async (a, d) => titik(p, ...await p.run(`const q=__game.g.luar({x:${Math.cos(a) * d},y:${Math.sin(a) * d}});return [q.x,q.y]`)), siap = () => until(p, "!__game.g.jeda&&__game.g.me.fase==='santai'");
    const besar = async a => { await siap(); await sentuh(p, 'touchStart', await di(a, 118)); await until(p, '__game.g.me.buka===1'); await sentuh(p, 'touchMove', await di(a, 118)); await sleep(50); await sentuh(p, 'touchEnd'); await sleep(140); };
    assert.match(await teks(p), /^Ketuk pinggir kerupuk/); const q = await di(0.4, 145); await sentuh(p, 'touchStart', q); await sleep(40); await sentuh(p, 'touchEnd'); await until(p, '__game.g.hits===1'); await sleep(80); assert.match(await teks(p), /^Sekarang tahan/);
    await besar(1.3); await sleep(80); assert.match(await teks(p), /^Habiskan sisanya/); for (let i = 2; i < 24 && !await p.run('return __game.g.habis'); i++) await besar(1.3 + i * 0.9);
    assert.ok(await p.run('return __game.g.habis>0&&__game.g.lives===3')); await sleep(80); assert.match(await teks(p), /^Kerupuk yang jatuh/);
    await p.run("localStorage.setItem('makan-kerupuk:latihan','true');__game.begin(0)"); await sleep(300); await tekan(p, 'ArrowDown'); assert.ok(await p.run('return __game.g.keyboard&&__game.g.tuju.y>640')); await tekan(p, 'Space'); await until(p, "__game.g.hits===1||__game.g.events.length>=0&&__game.g.me.fase==='kunyah'"); return p;
  },
  async 'ular-naga: latihan dengan jari, lalu papan tombol'() {
    const p = await latihan('ular-naga', true), ke = async kode => ketuk(p, ...await p.run(`const g=__game.g;return ${kode}`));
    assert.match(await teks(p), /^Sentuh lapangan/); await ke('[500,900]'); await sleep(80); assert.match(await teks(p), /^Jemput dua teman/); await until(p, '__game.g.saran()===0');
    for (let i = 0; i < 60 && await p.run('return __game.g.naga.length<2&&!__game.g.hits'); i++) { await ke('[g.terdekat.x,g.terdekat.y]'); await sleep(150); }
    await sleep(80); assert.match(await teks(p), /^Sekarang lewat di antara/); // dekati dari bawah atau atas, lalu lurus lewat tengah
    for (let i = 0; i < 90 && !await p.run('return __game.g.hits'); i++) { await ke('(()=>{const m=g.me,q=g.gerbang,o=g.sisiUji??=(m.y>q.y?1:-1);return Math.abs(m.x-q.x)<36||g.lewat.length?[q.x,q.y-o*170]:[q.x,q.y+o*190]})()'); await sleep(90); }
    assert.ok(await p.run('return __game.g.hits>0')); await sleep(80); assert.match(await teks(p), /^Makin panjang barisannya/); assert.equal(await p.run('return __game.g.lives'), 3);
    await p.run("localStorage.setItem('ular-naga:latihan','true');__game.begin(0)"); await sleep(200); await tekan(p, 'ArrowRight'); await until(p, 'Math.abs(__game.g.me.a)<.2'); assert.ok(await p.run('return __game.g.keyboard&&__game.g.lives===3')); return p;
  },
  async 'perahu-kertas: latihan dengan jari, lalu papan tombol'() {
    const p = await latihan('perahu-kertas', true), sebelah = n => p.run(`const g=__game.g,q=g.layar(g.me.u+${n},g.me.d);return [q.x,q.y]`);
    await until(p, '__game.g.saran()===0'); assert.match(await teks(p), /^Ketuk air di sebelah/); await ketuk(p, ...await sebelah(110)); await until(p, '__game.g.me.vu<-40'); await sleep(80); assert.match(await teks(p), /^Sekarang lewati gerbang/);
    for (let i = 0; i < 60 && !await p.run('return __game.g.hits'); i++) { const beda = await p.run('const g=__game.g;return g.tujuan.u-g.me.u-g.me.vu*.6'); if (Math.abs(beda) > 45) await ketuk(p, ...await sebelah(-Math.sign(beda) * (Math.abs(beda) > 130 ? 110 : 210))); await sleep(180); }
    assert.equal(await p.run('return __game.g.hits'), 1); await sleep(80); assert.match(await teks(p), /^Batu, sandal, dan pusaran/);
    await p.run("localStorage.setItem('perahu-kertas:latihan','true');__game.begin(0)"); await sleep(200); await tekan(p, 'ArrowRight'); await until(p, '__game.g.me.vu>40'); assert.ok(await p.run('return __game.g.keyboard&&__game.g.lives===3')); return p;
  },
  async 'batik-tulis: latihan dengan jari, isi malam, lalu papan tombol'() {
    const p = await latihan('batik-tulis', true), ikut = async (dari, ke) => { await sentuh(p, 'touchStart', await titik(p, ...dari)); await sentuh(p, 'touchMove', await titik(p, ...ke)); };
    assert.match(await teks(p), /^Tahan di titik merah/); const jalan = await p.run('const g=__game.g.garis[0];return g.p.filter((_,i)=>i%5===0||i===g.p.length-1)');
    await ikut(jalan[0], jalan[1]); for (const q of jalan.slice(2)) { await sentuh(p, 'touchMove', await titik(p, ...q)); await sleep(50); } await until(p, '__game.g.hits===1', 3000); await sentuh(p, 'touchEnd'); await sleep(80); assert.match(await teks(p), /^Malam \(lilin batik\)/);
    assert.ok(await p.run('return __game.g.isi<.2')); await ketuk(p, ...await p.run('return [Sim.WAJAN.x,Sim.WAJAN.y]')); assert.equal(await p.run('return __game.g.isi'), 1); await sleep(80); assert.match(await teks(p), /^Jangan diam/);
    await p.run("localStorage.setItem('batik-tulis:latihan','true');__game.begin(0)"); await tekan(p, 'Space'); await p.send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'ArrowRight', key: 'ArrowRight', windowsVirtualKeyCode: 39 }); await until(p, '__game.g.hits===1', 6000); await p.send('Input.dispatchKeyEvent', { type: 'keyUp', code: 'ArrowRight', key: 'ArrowRight', windowsVirtualKeyCode: 39 }); assert.ok(await p.run('return __game.g.keyboard&&__game.g.lives===3')); return p;
  },
  async 'adu-gasing: latihan dengan jari, lalu papan tombol'() {
    const p = await latihan('adu-gasing', true), kata = () => teks(p), arah = (x, y) => p.run(`return [Sim.X+${x},Sim.Y+${y}*Sim.PIPIH]`);
    await until(p, '__game.g.siap&&__game.g.saran()===0'); assert.match(await kata(), /^Ketuk tampah/); await ketuk(p, ...await arah(-200, 0)); assert.ok(await p.run('return __game.g.me.vx<-200||__game.g.me.x<-20')); await sleep(80); assert.match(await kata(), /^Tabrak gasing/);
    await until(p, '__game.g.siap', 4000); await p.run('const g=__game.g,f=g.lawan[0];Object.assign(f,{x:360,y:0,vx:0,vy:0});Object.assign(g.me,{x:220,y:0,vx:0,vy:0})'); await ketuk(p, ...await arah(400, 0)); await until(p, '__game.g.hits===1', 4000); await sleep(80); assert.match(await kata(), /^Kalau muncul panah/);
    await p.run("localStorage.setItem('adu-gasing:latihan','true');__game.begin(1);__game.g.tunggu=1e9"); await until(p, '__game.g.siap'); await tekan(p, 'Space'); assert.ok(await p.run('return __game.g.keyboard&&__game.g.me.jeda>0')); return p;
  },
  async 'bola-bekel: latihan dengan jari, sapuan, lalu papan tombol'() {
    const p = await latihan('bola-bekel', true), bola = () => p.run('const b=__game.g.ball;return [b.x,Sim.LANTAI-b.h]');
    await until(p, '__game.g.jeda<=0'); await ketuk(p, 500, 500); assert.equal(await p.run('return __game.g.fase'), 'udara'); assert.match(await teks(p), /^Ambil satu/);
    const [x, y] = await p.run('const b=__game.g.biji[0];return [b.x,b.y]'); await ketuk(p, x, y); assert.equal(await p.run('return __game.g.genggam'), 1);
    await until(p, '__game.g.bisaTangkap', 4000); await ketuk(p, ...await bola()); assert.equal(await p.run('return __game.g.hits'), 1); await sleep(80); assert.match(await teks(p), /^Lingkaran/);
    await p.run("localStorage.setItem('bola-bekel:latihan','true');__game.begin(2);__game.g.biji.forEach((b,i)=>Object.assign(b,{x:150+i*130,y:900}))");
    await until(p, '__game.g.jeda<=0'); await ketuk(p, 500, 500); await sentuh(p, 'touchStart', await titik(p, 60, 1000)); for (const x of [60, 240, 420]) await sentuh(p, 'touchMove', await titik(p, x, 900)); await sentuh(p, 'touchEnd'); assert.equal(await p.run('return __game.g.genggam'), 2);
    await p.run("__game.begin(1)"); await until(p, '__game.g.jeda<=0'); await tekan(p, 'Space'); await tekan(p, 'Space'); await until(p, '__game.g.bisaTangkap', 4000); await tekan(p, 'Space'); assert.equal(await p.run('return __game.g.hits'), 1); return p;
  },
  async 'panjat-pinang: lepas dengan ketukan dan Spasi'() {
    const p = await latihan('panjat-pinang', true), saat = () => p.run(`const g=__game.g;await new Promise(r=>{const f=()=>!g.air&&g.ready<=0&&Math.abs(g.swingX-g.topX)<26?r():requestAnimationFrame(f);f()})`); await saat(); await ketuk(p, 500, 600); await until(p, '__game.g.n===1', 3000); await saat(); await tekan(p, 'Space'); await until(p, '__game.g.n===2', 3000); return p;
  },
  async 'halaman depan: semua game, papan, dan ukuran HP'(shot) {
    const { run } = await (await fetch(base + '/api/bakso-malam/mulai', { method: 'POST' })).json(); await sleep(1500); const kirim = await fetch(base + '/api/bakso-malam/skor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ run, player: 'c'.repeat(32), name: 'Wati', score: 150, hits: 1, bonus: 0 }) }); assert.equal(kirim.status, 200);
    const p = await open(base + '/', { width: 1440, height: 860 }); await until(p, `!/Memuat/.test(document.querySelector('#kabar').textContent)`); assert.match(await p.run(`return document.querySelector('[data-juara=bakso-malam] button').textContent`), /Bakso MalamJuara hari ini: (Wati|Tono)[\d.]+$/); /* Tono dari uji Bakso Malam bisa lebih dulu masuk papan yang sama */ assert.match(await p.run(`return document.querySelector('[data-juara=bakso-malam] .rinci').textContent`), /Wati150/); assert.equal(await p.run(`return document.querySelector('[data-rebut=bakso-malam]')`), null); assert.match(await p.run(`return document.querySelector('[data-game=bakso-malam] .rekor').textContent`), /memimpin hari ini/); await sleep(300); await shot(p, 'depan'); assert.deepEqual(await p.run(`return [...document.querySelectorAll('.rak a')].map(a=>a.dataset.game).sort()`), [...GAMES].sort());
    assert.match(await p.run("return document.querySelector('[data-juara=bakso-malam] .kejar a').getAttribute('href')"), /^\/main\/bakso-malam\?harian&dari=(Wati|Tono)&skor=/);
    await p.run(`for(const i of document.images)i.loading='eager';await Promise.all([...document.images].map(i=>i.decode()));document.querySelector('[data-juara=bakso-malam] button').click()`); const berat = await p.run(`return performance.getEntriesByType('resource').filter(r=>/\\.(avif|webp|jpg)/.test(r.name)).reduce((a,r)=>a+r.transferSize,0)/1024`); assert.equal(await p.run(`return document.querySelector('.dukung a').href`), 'https://github.com/auliayayak/mainsekampung'); assert.ok(berat > 50 && berat < 580, `gambar halaman depan ${Math.round(berat)} KB`); assert.deepEqual(await p.run(`const l=document.querySelector('[data-juara=bakso-malam]');return [l.querySelector('button').getAttribute('aria-expanded'),l.querySelector('.rinci').hidden,l.querySelectorAll('.rinci .papan li').length>=2,l.querySelector('a').getAttribute('href')]`), ['true', false, true, '/main/bakso-malam?harian']);
    const full = async n => { const h = await p.run('return document.documentElement.scrollHeight'); if (out) writeFileSync(join(out, n + '.png'), await p.shot(true, { x: 0, y: 0, width: await p.run('return innerWidth'), height: h, scale: 0.7 })); }; await full('depan-penuh');
    for (const w of [390, 320]) { await p.send('Emulation.setDeviceMetricsOverride', { width: w, height: 760, deviceScaleFactor: 1, mobile: true }); await sleep(400); assert.ok(await p.run('return document.documentElement.scrollWidth<=innerWidth'), `melebar di ${w}`); assert.ok(await p.run(`const a=document.querySelector('.merek').getBoundingClientRect(),b=document.querySelector('.ke-papan').getBoundingClientRect();return a.right<b.left&&b.right<=innerWidth-16`), `kepala halaman sempit di ${w}`); if (w === 390) await full('depan-hp'); } return p;
  },
});

// node tests/js/browser.mjs [kata] [--fungsi | --kecepatan] : hanya pemeriksaan yang namanya memuat kata itu, atau hanya satu bagian
// --bagian=1/2 dan --bagian=2/2 membagi uji fungsi untuk dijalankan bersamaan; uji yang peka waktu dijalankan sendiri dengan --peka.
const args = process.argv.slice(2), only = args.find(a => !a.startsWith('--')), fungsi = !args.includes('--kecepatan'), laju = !args.includes('--fungsi');
// Uji yang mengejar ketukan sepersekian detik berjalan satu per satu setelah yang lain selesai.
const peka = n => ['dua jempol', 'lepas dengan ketukan', 'latihan dengan sentuhan', 'latihan dengan jari'].some(k => n.includes(k));
let bad = 0, list = []; const semua = Object.entries(checks).filter(([n]) => fungsi && (!only || n.includes(only))); const [ke, dari] = (args.find(a => a.startsWith('--bagian=')) || '=1/1').split('=')[1].split('/').map(Number), sendiri = args.includes('--peka'); list = sendiri ? [] : semua.filter(([n]) => !peka(n)).filter((_, i) => i % dari === ke - 1); const next = async () => {
  for (let c; (c = list.shift());) {
    const [name, f] = c, sesi = new Set();
    const shot = async (p, n) => { if (out) writeFileSync(join(out, n + '.png'), await p.shot()); };
    try {
      const p = await sesiChrome.run(sesi, () => f(shot));
      assert.deepEqual(p.errors.filter(e => !/422/.test(e)), []);
      console.log('ok   ' + name);
    } catch (e) {
      bad++;
      console.log('GAGAL ' + name + '\n  ' + e.message);
    } finally {
      await Promise.all([...sesi].map(p => p.close()));
    }
  }
};
await Promise.all(dari > 1 ? [next(), next(), next()] : [next(), next(), next(), next()]); /* server uji melayani satu permintaan sekaligus; lebih dari empat Chrome membuatnya antre */ list = sendiri || dari === 1 ? semua.filter(([n]) => peka(n)) : []; await next();

// Kecepatan diukur paling akhir, satu per satu, supaya Chrome lain tidak mengganggu angkanya.
for (const slug of GAMES) if (laju && (!only || slug.includes(only))) {
  const p = await open(`${base}/main/${slug}`, { width: 1366, height: 768 }); await p.run(`localStorage.setItem('${slug}:latihan','true');${OTO}__game.begin(5)`); await sleep(1500);
  const ms = await p.run(`const a=[];let t=await new Promise(requestAnimationFrame);for(let i=0;i<150;i++){const n=await new Promise(requestAnimationFrame);a.push(n-t);t=n}a.sort((x,y)=>x-y);return [a[75],a[142],a.filter(x=>x>20).length]`);
  await p.close(); console.log(`${ms[0] < 17.5 && ms[2] < 15 ? 'ok   ' : (bad++, 'GAGAL ')}kecepatan ${slug}: ${ms[0].toFixed(1)} ms per frame (tengah), ${ms[1].toFixed(1)} ms (95%), ${ms[2]} dari 150 frame terlambat`);
}
matikan();
process.exit(bad ? 1 : 0);
