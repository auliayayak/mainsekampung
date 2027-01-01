// npm run sampul : membuat ulang gambar sampul tiap game dari gambar game itu sendiri dan pratinjau situsnya (sampul.jpg).
// Semua ukuran dibuat langsung dari gambar tanpa kompresi: AVIF untuk halaman, WebP untuk browser lama, JPG untuk pratinjau tautan dan kartu skor.
import { join } from 'node:path';
import sharp from 'sharp';
import { open } from './chrome.mjs';
import { nyalakan } from './server.mjs';
const root = join(import.meta.dirname, '../..'), { base, matikan } = await nyalakan({ papan: false }), kecil = process.argv.includes('--kecil'), only = process.argv.slice(2).filter(k => k !== '--kecil');
const maju = 'const go=(s)=>{for(let i=0;i<s*60;i++){g.step(1/60);for(const e of g.events.splice(0))V.handle(e,g)}};', kamera = (x, y, w) => `V.menu=false;V.bare=true;V.fokus={x:${x},y:${y},w:${w}};V.resize(1200,630);`;
const STAGE = {
  'panen-mangga': kamera(500, 826, 1220) + `g=new Sim.Game({day:4,seed:42});g.buah=[{lane:0,y:710,mangga:true},{lane:2,y:630,mangga:false},{lane:1,y:652,mangga:true}];V.draw(g,1/60);`,
  'pancing-kali': kamera(452, 461, 1640) + `g=new Sim.Game({day:4,seed:42});g.fase=.48;g.tali=.3;g.kena=true;V.draw(g,1/60);`,
  'balap-karung': kamera(500, 505, 1180) + `g=new Sim.Game({day:4,seed:42});g.hits=9;g.wait=.1;g.time=13;V.draw(g,1/60);`,
  'kartu-jajan': kamera(500, 395, 1300) + `g=new Sim.Game({day:4,seed:42});g.open=[0,2,3,5,6,7,9,11];V.draw(g,1/60);`,
  'usir-hama': kamera(500, 400, 1180) + `g=new Sim.Game({day:4,seed:42});g.hama=1;g.kupu=2;g.sisa=g.batas*.5;V.draw(g,1/60);`,
  'racik-es': kamera(500, 552, 1200) + `g=new Sim.Game({day:4,seed:42});g.lapis=3;g.resep=[1,0,2,0];V.draw(g,1/60);`,
  'bola-bekel': kamera(500, 590, 1270) + `g=new Sim.Game({day:4,seed:42});V.mulaiGame(g);${maju}go(1);g.babak=1;g.tebar();g.jeda=0;g.biji=[[215,705,.5],[790,700,-.6],[500,800,.2],[45,790,-.3],[950,800,.7],[690,835,-1]].map(([x,y,a])=>({x,y,a,kerikil:false,ambil:false,simpan:false}));g.lempar();g.ambil(5);g.events.length=0;g.ball={x:520,h:185};g.udara=.5;V.draw(g,1/60);`,
  'adu-gasing': kamera(500, 668, 1290) + `g=new Sim.Game({day:6,seed:42});V.mulaiGame(g);const L=(jenis,x,y,o)=>({...Sim.JENIS[jenis],jenis,id:jenis,x,y,vx:0,vy:0,putar:1,turun:0,dorong:0,oleng:0,fase:'jalan',t:1,...o});g.tunggu=9;g.lawan=[L('kayu',176,-92,{vx:500,putar:.45}),L('mbah',-250,96,{fase:'ancang',t:.02,arah:-.34}),L('bambu',238,168)];Object.assign(g.me,{x:84,y:-52,turun:0,kebal:0,dorong:0,jeda:.3,vx:400});for(let i=0;i<5;i++)V.bayang.push({x:-20+i*20,y:-8-i*9,t:.13-i*.025});V.handle({type:'bentur',x:132,y:-74,keras:1},g);V.draw(g,1/60);V.shake=0;V.draw(g,.05);`,
  'batik-tulis': kamera(500, 628, 1400) + `V.rombongan=null;V.kompor=()=>{};g=new Sim.Game({day:1,seed:42});V.mulaiGame(g);for(const h of g.garis){h.lilin=h.p;h.tuntas=true}g.fase='celup';g.jeda=9;V.handle({type:'motif',motif:'kawung',n:1},g);V.celup.t=.29;V.draw(g,0);const q=g.garis[1].p[74];V.pena={x:q[0],y:q[1]};V.fx=[];V.draw(g,0);`,
  'perahu-kertas': kamera(500, 716, 1080) + `g=new Sim.Game({day:1,seed:42});g.cam=g.me.d=860;V.mulaiGame(g);Object.assign(g.me,{u:-20,vu:150,vd:330});g.benda=[{jenis:'gerbang',u:95,d:1010,w:112,nomor:1},{jenis:'sandal',u:-205,d:960,r:42,vu:0,vd:0,a:.5,s:.2},{jenis:'batu',u:170,d:1330,r:56,s:.8},{jenis:'gerbang',u:-60,d:1580,w:112,nomor:2},{jenis:'kodok',sisi:-1,u:-240,dari:-240,ke:0,d:1230,t:0,fase:'duduk'},{jenis:'gerbang',u:80,d:2160,w:112,nomor:3}];g.riak=[{u:-165,d:800,kuat:1,t:.2,kena:new Set()}];V.t=.9;V.draw(g,0);V.fx=[];V.draw(g,0);`,
  'ular-naga': kamera(500, 772, 1090) + `g=new Sim.Game({day:1,seed:42});V.mulaiGame(g);g.gerbang.x=330;g.gerbang.y=770;const T=[[1010,742],[900,690],[700,640],[500,612],[372,640],[330,740],[330,850],[378,950],[490,1008],[620,1010],[716,962],[742,930]];g.s=0;g.jejak=[[0,...T[0]]];for(let i=0;i<T.length-1;i++)for(let k=1;k<=20;k++){const [a,b,d,e]=[T[Math.max(0,i-1)],T[i],T[i+1],T[Math.min(T.length-1,i+2)]],u=k/20,z=n=>.5*(2*b[n]+(d[n]-a[n])*u+(2*a[n]-5*b[n]+4*d[n]-e[n])*u*u+(3*b[n]-a[n]-3*d[n]+e[n])*u*u*u),q=g.jejak.at(-1),x=z(0),y=z(1);g.s+=Math.hypot(x-q[1],y-q[2]);g.jejak.push([g.s,x,y])}Object.assign(g.me,{x:742,y:930,a:-.5,mau:-.5});g.naga=Array.from({length:17},(_,i)=>({id:i+1,s:(i+1)*62,p:0,gabung:1,x:0,y:0}));g.benda=[];g.anak=[[880,880,2],[176,930,7],[560,820,12]].map(([x,y,id])=>({x,y,id,t:2,iseng:false,tenaga:0,dari:null}));V.t=1.2;V.draw(g,0);V.fx=[];V.words=[];V.draw(g,0);`,
  'makan-kerupuk': kamera(500, 672, 1150) + `g=new Sim.Game({day:2,seed:42});V.mulaiGame(g);const k=g.kerupuk;k.a=-.1;k.va=0;k.putar=0;k.ragam=2;k.t=5;k.pedas=[[-96,62,42]];const B=[[30,172,84],[128,112,84]];for(const s of k.sel){s.pedas=Math.hypot(s.x+96,s.y-62)<42;s.ada=!B.some(b=>Math.hypot(s.x-b[0],s.y-b[1])<b[2])}k.gigitan=B;k.v=2;g.time=34;const q=g.luar({x:118,y:-62});Object.assign(g.me,{x:q.x,y:q.y,buka:1,fase:'mangap'});V.t=1.2;V.draw(g,0);V.fx=[];V.words=[];V.draw(g,0);`,
  'kunang-kunang': kamera(500, 742, 1290) + `g=new Sim.Game({day:0,seed:42});V.mulaiGame(g);g.ganggu=()=>{};const P=[[470,560],[548,520],[616,584],[560,640],[488,668],[640,690],[180,520],[246,600],[830,470],[880,560],[300,770]];g.kunang=P.map(([x,y],i)=>({id:i+1,kel:0,x,y,vx:i%2?40:-40,vy:0,g:i,t:2,a:0,r:0}));Object.assign(g.tawon[0],{x:828,y:706,vx:-40,vy:0,marah:0});const k=[];for(let i=0;i<=46;i++){const a=2.5+i/46*5.55;k.push({x:556+Math.cos(a)*(196+Math.sin(a*2)*10),y:612+Math.sin(a)*(158+Math.cos(a*3)*8)})}g.kain=k;g.me={...k.at(-1)};V.isi=7;V.t=1.2;V.draw(g,0);V.fx=[];V.words=[];V.draw(g,0);`,
  'giring-bebek': kamera(500, 582, 1140) + `g=new Sim.Game({day:4,seed:42});V.mulaiGame(g);g.padi=[{x:206,y:600,makan:0,botak:0,ada:0}];g.pintu={x:690,ke:690};const P=[[690,520,0],[640,566,1],[722,590,0],[570,604,0],[660,640,0],[592,668,1],[510,668,0],[604,730,0],[520,744,1],[442,724,0]];g.bebek=P.map(([x,y,warna],i)=>({id:i+1,x,y,warna,vx:130,vy:-120,arah:1,g:i,tuju:null,panik:i===9?.5:0,kenyang:0,bosan:0,basah:false,bandel:i===8}));Object.assign(g.me,{x:262,y:846,vx:210,vy:-120,arah:1});V.langkah=1.1;g.gangguan={jenis:'biawak',fase:'kabur',arah:1,t:3,x:866,y:800};V.kandang=[[300,410,0],[420,392,1],[520,414,0],[905,418,0]].map(([x,y,warna],i)=>({id:i+30,x,y,tx:x,ty:y,warna,arah:i%2?1:-1}));V.t=1.3;V.draw(g,0);V.fx=[];V.words=[];V.draw(g,0);`,
  'angkat-jemuran': kamera(500, 462, 1290) + `g=new Sim.Game({day:3,seed:42});V.mulaiGame(g);['01342','20023','13204','42130','31423'].forEach((b,r)=>[...b].forEach((n,k)=>{g.tali[r][k].jenis=+n}));g.time=g.level.time*.47;g.rantai=[g.tali[0][0],g.tali[1][1],g.tali[1][2]];g.tali[2][0].kucing=true;g.tali[2][2].longgar=3;g.awan={k:3,t:2.2,guyur:true};for(const t of g.tali)if(!t[3].longgar)t[3].basah=4;V.t=1.2;V.draw(g,0);V.fx=[];V.words=[];V.draw(g,0);`,
  'antar-surat': kamera(500, 729, 1080) + `g=new Sim.Game({day:4,seed:42});g.pos=11;g.tujuan=13;g.pagar=new Set([7,16,19,14,5,3]);V.draw(g,1/60);`,
  'tendang-bola': kamera(500, 570, 1180) + `g=new Sim.Game({day:4,seed:42});g.target=0;g.fase=.8;g.bola=0;g.wait=.34;V.draw(g,1/60);`,
  'nyala-lampu': kamera(500, 592, 1250) + `g=new Sim.Game({day:4,seed:42});g.lampu=[true,false,true,false,true,true,true,true,false];V.draw(g,1/60);`,
  'sate-bakar': kamera(500, 458, 1540) + `g=new Sim.Game({day:4,seed:42});g.sate.forEach((s,i)=>s.panas=.42+i*.32);V.draw(g,1/60);`,
  'ulur-tarik': `g.foes=[];g.spawnT=0;g.spawn('mbah');const f=g.foes[0],m=g.me;Object.assign(f,{hx:V.W*.9,x:V.W*.24,y:250,a:-2.5,hold:true,safe:0,hp:200});Object.assign(m,{hx:V.W*.12,x:V.W*.72,y:300,a:-.5,hold:true,safe:0});for(let i=0;i<30;i++)V.draw(g,1/60,.42);const k=Sim.cross(m,f);g.contacts=k?[{...k,win:1,force:1}]:[];V.words=[];for(let i=0;i<8;i++)V.draw(g,1/60,.42);`,
  // Gambar pratinjau situs: judul di kiri, adu layangan di kanan.
  sampul: `g.foes=[];g.spawnT=0;g.spawn('mbah');const f=g.foes[0],m=g.me;Object.assign(f,{hx:V.W*.97,x:V.W*.66,y:570,a:-2.5,hold:true,safe:0,hp:200});Object.assign(m,{hx:V.W*.5,x:V.W*.91,y:170,a:-.5,hold:true,safe:0});for(let i=0;i<30;i++)V.draw(g,1/60,.42);const k=Sim.cross(m,f);g.contacts=k?[{...k,win:1,force:1}]:[];V.words=[];for(let i=0;i<8;i++)V.draw(g,1/60,.42);
    await document.fonts.load('40px Chango');await document.fonts.load('800 40px Gabarito');const c=V.cv.getContext('2d');c.setTransform(V.cv.width/1200,0,0,V.cv.height/630,0,0);c.textAlign='left';c.textBaseline='alphabetic';c.lineJoin='round';c.strokeStyle='#1d2359';c.fillStyle='#fff';for(const [t,font,y,w] of [['Main','104px Chango',150,20],['Sekampung','104px Chango',256,20],['31 game kampung, langsung di browser','800 34px Gabarito',318,10]]){c.font=font;c.lineWidth=w;c.strokeText(t,56,y);c.fillText(t,56,y)}`,
  kelereng: kamera(500, 560, 940) + `g=new Sim.Game({day:1,seed:12});V.mulaiGame(g);${maju}g.shoot(-1.56,1);go(.62);V.words=[];V.draw(g,1/60);`,
  'bakso-malam': kamera(500, 505, 1260) + `g=new Sim.Game({day:5,seed:4});V.mulaiGame(g);g.queue=[{who:1,order:{mi:1,halus:2,sawi:1},left:20,max:24,age:2},{who:37,order:{bihun:1,urat:3,sambal:1},left:15,max:24,age:2},{who:3,order:{mi:1,urat:1,tahu:1,pangsit:1},left:22,max:24,age:2}];g.pots=[{id:'mi',t:3},{id:'bihun',t:1}];g.bowl={mi:1,halus:2,sawi:1};for(let i=0;i<40;i++)V.draw(g,1/60);`,
  'kejar-setoran': kamera(500, 740, 1120) + `g=new Sim.Game({day:2,seed:9});V.mulaiGame(g);${maju}go(1);g.dist=2000;g.v=480;g.lane=0;g.x=372;g.vx=-420;g.safe=0;g.aboard=[{to:'pasar',who:1},{to:'kebun',who:2},{to:'sekolah',who:3}];g.stops=[{d:2170,kind:'pasar',done:false,wait:[{to:'sekolah',who:3},{to:'kebun',who:1}]}];g.things=[{kind:'motor',lane:1,d:2110,len:90,v:190,s:.2,who:5},{kind:'lubang',lane:2,d:2220,len:60,v:0,s:.7},{kind:'mobil',lane:2,d:1960,len:170,v:150,s:.05},{kind:'lubang',lane:1,d:2330,len:60,v:0,s:.3}];V.draw(g,1/60);`,
  engklek: kamera(500, 760, 1080) + `g=new Sim.Game({day:4,seed:21});V.mulaiGame(g);for(let i=0;i<9;i++){g.jump(g.rows[g.n+1].lane);for(let k=0;k<7;k++)g.step(1/60)}g.events.length=0;V.cam=g.n;g.rain=g.n-1.15;g.hop=.5;g.jump=()=>{};for(let i=0;i<2;i++)V.draw(g,1/60);`,
  'gobak-sodor': kamera(500, 260, 1170) + `g=new Sim.Game({day:2,seed:4});g.row=3;g.guards[3].phase=.67;g.dash();g.step(.13);V.draw(g,1/60);`,
  congklak: kamera(650, 436, 1330) + `g=new Sim.Game({day:6,seed:3});V.mulaiGame(g);${maju}g.play(3);go(1.5);V.words=[];V.fx=[];g.mood=.25;for(let i=0;i<12;i++)V.draw(g,1/60);`,
  'petak-umpet': kamera(500, 610, 1130) + `g=new Sim.Game({day:3,seed:5});V.mulaiGame(g);g.covers=[[215,470,'semak'],[790,455,'gerobak'],[300,800,'guci'],[745,770,'tikar'],[930,650,'drum'],[80,690,'pisang']].map(([x,y,kind],i)=>({x,y,kind,r:58,s:i%2*.8}));g.goalCover=g.covers[2];g.phase='lari';g.counting=0;Object.assign(g.me,{x:300,y:800,dir:0});Object.assign(g.seekers[0],{x:560,y:560,a:-.42});V.draw(g,1/60);`,
  'ronda-malam': kamera(500, 650, 1400) + `g=new Sim.Game({day:3,seed:8});V.mulaiGame(g);for(;g.t<15.4;){Sim.pilot(g,1/60,Sim.SKILL.jago);g.step(1/60);for(const e of g.events.splice(0))V.handle(e,g);V.draw(g,1/60)};V.words=[];V.draw(g,1/60);`,
  kembalian: kamera(500, 440, 1300) + `g=new Sim.Game({day:2,seed:6});V.mulaiGame(g);${maju}go(.5);Object.assign(g.now,{who:24,items:[4,3],total:4500,pay:10000,change:5500,left:20,max:25,age:2});g.tray=[5000,500];for(let i=0;i<20;i++)V.draw(g,1/60);`,
  'air-ngalir': kamera(500, 610, 1480) + `g=new Sim.Game({day:4,seed:15});V.mulaiGame(g);g.cells.forEach((c,i)=>{if(i<g.w*2+2)c.m=c.ans});g.flow();for(let i=0;i<150;i++)V.draw(g,1/60);`,
  'panjat-pinang': kamera(500, 640, 1330) + `g=new Sim.Game({day:0,seed:4});V.mulaiGame(g);for(;g.n<5;){Sim.pilot(g,1/60,Sim.SKILL.jago);g.step(1/60);for(const e of g.events.splice(0))V.handle(e,g);V.draw(g,1/60)};for(;!(g.phase%6.283>.5&&g.phase%6.283<.8);){Sim.pilot(g,1/60,Sim.SKILL.jago);g.step(1/60);for(const e of g.events.splice(0))V.handle(e,g);V.draw(g,1/60)};V.words=[];V.fx=[];V.draw(g,1/60);`,
};
const simpan = async (nama, png) => {
  if (nama !== 'sampul') await sharp(png).resize(448).avif({ quality: 56, effort: 7, chromaSubsampling: '4:4:4' }).toFile(join(root, 'public/img', nama + '-448.avif'));
  if (kecil) return;
  const ke = (lebar, akhir) => [sharp(png).resize(lebar), join(root, 'public/img', nama + akhir)], [jpg, alamat] = ke(1200, '.jpg'); await jpg.jpeg({ quality: 88, mozjpeg: true }).toFile(alamat); if (nama === 'sampul') return;
  for (const [lebar, mutu] of [[640, 60], [960, 60], [1400, 58], [2100, 50]]) { const [g, f] = ke(lebar, `-${lebar}.avif`); await g.avif({ quality: mutu, effort: 7, chromaSubsampling: '4:4:4' }).toFile(f); }
  for (const lebar of [640, 1200]) { const [g, f] = ke(lebar, `-${lebar}.webp`); await g.webp({ quality: 80, effort: 6 }).toFile(f); }
};
const list = Object.entries(STAGE).filter(([k]) => !only.length || only.includes(k)), next = async () => { for (let j; (j = list.shift());) { const p = await open(`${base}/main/${j[0] === 'sampul' ? 'ulur-tarik' : j[0]}`, { width: 1200, height: 630, dpr: 2 }); try {
  const url = await p.run(`const s=document.createElement('style');s.textContent='#game>:not(#langit),body>:not(main){display:none!important}';document.head.append(s);const raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;await new Promise(r=>setTimeout(r,200));await new Promise(r=>raf(()=>raf(r)));const V=__game.view;let g=__game.g;${j[1]};return V.cv.toDataURL('image/png')`); /* diambil dalam panggilan yang sama, supaya tidak tertimpa bingkai menu */ await simpan(j[0], Buffer.from(url.split(',')[1], 'base64')); console.log('ok', j[0], p.errors.join()); } catch (e) { console.log('GAGAL', j[0], e.message); process.exitCode = 1; } await p.close(); } };
// Lembar karakter memakai gambar yang sama dengan game, sepuluh per baris.
async function warga() {
  const p = await open(base + '/main/bakso-malam');
  try {
    const gambar = await p.run(`
      const cv = document.createElement('canvas'), c = cv.getContext('2d');
      cv.width = 1900; cv.height = Math.ceil(Kampung.WARGA.length / 10) * 330 + 8;
      c.fillStyle = '#fff1cf'; c.fillRect(0, 0, cv.width, cv.height);
      Kampung.WARGA.forEach((d, i) => Kampung.orang(c, 82 + 190 * (i % 10), 306 + Math.floor(i / 10) * 330, 1.05, d, {
        pose: 'bawa', t: .4, mood: [.95,.8,.9,1,.82][i % 5], look: i % 3 - 1,
      }));
      return cv.toDataURL();
    `);
    await sharp(Buffer.from(gambar.split(',')[1], 'base64')).png({ palette: true, quality: 92, effort: 10 }).toFile(join(root, 'docs/gambar/warga.png'));
    console.log('ok warga');
  } finally { await p.close(); }
}
try {
  await Promise.all([next(), next(), next()]);
  if (!kecil && (!only.length || only.includes('warga'))) await warga();
} finally { matikan(); }
