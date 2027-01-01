// Gambar Kelereng: halaman tanah dilihat dari atas, lingkaran kapur, pagar bambu, dan kelereng kaca.
(function (root) {
'use strict';
const { random, clamp } = root.Alat, { TAU, Panggung, bulat, lonjong, kotak, tulis, mix2 } = root.Kampung, { R, CX, CY, YARD } = root.Sim;
const GLASS = [['#2fb7d6', '#fff', 1], ['#e6266e', '#ffd23f'], ['#5bbf4a', '#fff', 2], ['#ff8a1f', '#1d2359'], ['#7a5fd0', '#ffd23f', 2], ['#1f7ae0', '#ff6b5e'], ['#ffd23f', '#d8443a', 1]];

const GACO = [['#fbfdf8', '#e6266e'], ['#fbfdf8', '#1759bb']];

// Dua deret gaco menunjukkan jatah sentilan. Label tetap terbaca tanpa membedakan warna.
function jatah(c, g) {
  for (const side of [0, 1]) {
    const x = side ? 750 : 250, y = 904;
    const aktif = g.side === side && g.state === 'play';
    const sisa = g.sisaSentilan(side);
    kotak(c, x - 158, y - 39, 316, 78, 28, '#1d2359');
    if (aktif) kotak(c, x - 151, y - 32, 302, 64, 22, '#ffd23f');
    tulis(c, 'P' + (side + 1), x - 108, y, 37, aktif ? '#1d2359' : '#fff', null);
    for (let i = 0; i < Sim.RONDE; i++) {
      const u = x - 48 + i * 42;
      if (i < sisa) gundu(c, u, y, 17, GACO[side], 0.5);
      else bulat(c, u, y, 12, aktif ? '#b97a11' : '#505994');
    }
  }
}

// Inti kaca ikut berputar, pantulan langit tetap di kanan atas.
const PITA = [
  new Path2D('M-1 -.18 C-.3 -.94 .25 .64 1 -.1 C.32 1 -.35 -.32 -1 -.18Z'),
  new Path2D('M-1 0 Q0 -.64 1 0 Q0 .64 -1 0 M-.43 0 Q0 .23 .43 0 Q0 -.23 -.43 0'),
  new Path2D('M-.94 -.31 Q-.43 .1 0 -.2 Q.47 -.55 .94 -.31 Q.34 -.31 0 0 Q-.52 .35 -.94 -.31 M-.94 .31 Q-.47 .55 0 .2 Q.43 -.1 .94 .31 Q.52 -.35 0 0 Q-.34 .31 -.94 .31'),
];
function gundu(c, x, y, r, [a, b, motif = 0], spin = 0, shade = true) {
  c.save(); c.translate(x, y); c.scale(r, r);
  if (shade) {
    lonjong(c, -0.34, 0.42, 1.12, 0.92, 'rgba(70,24,40,.34)', -0.5);
    lonjong(c, -0.68, 0.87, 0.29, 0.1, 'rgba(255,235,147,.55)', 0.5);
  }
  bulat(c, 0, 0, 1, mix2(a));
  bulat(c, 0, 0, 0.93, a);
  c.save(); c.rotate(spin); c.fillStyle = b; c.fill(PITA[motif], 'evenodd'); c.restore();
  const bias = c.createRadialGradient(0.28, -0.36, 0, 0, 0, 1);
  bias.addColorStop(0, 'rgba(255,255,255,.62)');
  bias.addColorStop(0.63, 'rgba(255,255,255,0)');
  bias.addColorStop(0.88, 'rgba(37,14,61,.28)');
  bias.addColorStop(1, 'rgba(37,14,61,.06)');
  bulat(c, 0, 0, 1, bias);
  c.strokeStyle = 'rgba(255,255,255,.57)'; c.lineWidth = 0.09; c.lineCap = 'round';
  c.beginPath(); c.arc(0, 0, 0.78, 0.72, 2.1); c.stroke();
  lonjong(c, 0.34, -0.49, 0.24, 0.14, '#fff', 0.62);
  bulat(c, 0.61, -0.19, 0.075, '#fff');
  c.restore();
}
function daun(c, x, y, a, s, color) { c.save(); c.translate(x, y); c.rotate(a); lonjong(c, -4, 5, 26 * s, 11 * s, 'rgba(70,24,40,.2)'); c.fillStyle = color; c.beginPath(); c.moveTo(-28 * s, 0); c.quadraticCurveTo(0, -19 * s, 28 * s, 0); c.quadraticCurveTo(0, 19 * s, -28 * s, 0); c.fill(); c.strokeStyle = 'rgba(60,30,20,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-28 * s, 0); c.lineTo(26 * s, 0); c.stroke(); c.restore(); }
function sandal(c, x, y, a, color) { c.save(); c.translate(x, y); c.rotate(a); for (const o of [-1, 1]) { c.save(); c.translate(o * 34, o * 9); lonjong(c, -7, 9, 25, 56, 'rgba(70,24,40,.3)'); lonjong(c, 0, 0, 25, 56, mix2(color)); lonjong(c, 0, -3, 22, 52, '#fbfdf8'); c.strokeStyle = color; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-17, 8); c.quadraticCurveTo(-8, -20, 0, -28); c.quadraticCurveTo(8, -20, 17, 8); c.stroke(); c.restore(); } c.restore(); }

class Halaman extends Panggung {
  mulaiGame() { this.gone = []; this.guide = 0; }
  latar(c) {
    const rnd = random(12), { L, T, R: X, B } = this, w = X - L, h = B - T; c.fillStyle = '#4fae5c'; c.fillRect(L, T, w, h);
    for (let i = 0; i < w * h / 5200; i++) { const x = L + rnd() * w, y = T + rnd() * h; c.strokeStyle = rnd() < 0.5 ? '#3f9850' : '#74c766'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5, y - 14); c.moveTo(x, y); c.lineTo(x - 7, y - 11); c.stroke(); }
    // tanah halaman
    kotak(c, YARD.l - 34, YARD.t - 34, YARD.r - YARD.l + 68, YARD.b - YARD.t + 68, 40, '#c97f45'); kotak(c, YARD.l - 14, YARD.t - 14, YARD.r - YARD.l + 28, YARD.b - YARD.t + 28, 26, '#eab06a');
    c.save(); c.beginPath(); c.roundRect(YARD.l - 14, YARD.t - 14, YARD.r - YARD.l + 28, YARD.b - YARD.t + 28, 26); c.clip();
    for (let i = 0; i < 26; i++) lonjong(c, rnd() * 1000, rnd() * 1200, 60 + rnd() * 120, 26 + rnd() * 40, rnd() < 0.5 ? 'rgba(255,214,140,.3)' : 'rgba(190,104,52,.16)', rnd() * 3); for (let i = 0; i < 260; i++) bulat(c, rnd() * 1000, rnd() * 1200, 1.5 + rnd() * 3.5, rnd() < 0.5 ? 'rgba(140,70,40,.4)' : 'rgba(255,236,190,.6)');
    // bayangan daun mangga dari atas kanan
    c.fillStyle = 'rgba(120,40,60,.13)'; for (let i = 0; i < 46; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * 330; c.beginPath(); c.ellipse(930 + Math.cos(a) * d, 90 + Math.sin(a) * d * 0.8, 44, 17, rnd() * 3, 0, TAU); c.fill(); } c.restore();
    // lingkaran kapur: goresan tidak rata
    for (const [r, wd, al] of [[R, 11, 0.95], [R + 3, 5, 0.5]]) { c.strokeStyle = `rgba(255,255,255,${al})`; c.lineWidth = wd; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU + 0.4, q = r + Math.sin(i * 1.7) * 2 + Math.sin(i * 0.31) * 4; c[i ? 'lineTo' : 'moveTo'](CX + Math.cos(a) * q, CY + Math.sin(a) * q); } c.stroke(); }
    // pagar bambu
    const bambu = (x, y, len, up) => { c.save(); c.translate(x, y); if (up) c.rotate(Math.PI / 2); kotak(c, -6, 8, len, 22, 11, 'rgba(70,24,40,.28)'); kotak(c, 0, -11, len, 23, 11, '#b98a2c'); kotak(c, 0, -11, len, 13, 7, '#f0c851'); for (let i = 60; i < len - 20; i += 118) { kotak(c, i, -12, 8, 25, 3, '#8f6518'); } c.restore(); };
    bambu(YARD.l - 24, YARD.t - 22, 948); bambu(YARD.l - 24, YARD.b + 22, 948); bambu(YARD.l - 22, YARD.t - 26, 1142, true); bambu(YARD.r + 22, YARD.t - 26, 1142, true);
    for (const [x, y] of [[YARD.l - 22, YARD.t - 22], [YARD.r + 22, YARD.t - 22], [YARD.l - 22, YARD.b + 22], [YARD.r + 22, YARD.b + 22]]) { bulat(c, x - 5, y + 7, 22, 'rgba(70,24,40,.3)'); bulat(c, x, y, 21, '#8f6518'); bulat(c, x, y, 15, '#f0c851'); bulat(c, x, y, 7, '#8f6518'); }
    for (const [x, y, a, s, k] of [[150, 160, 0.5, 1, '#e27a3c'], [860, 960, -0.7, 0.9, '#d8a52f'], [130, 900, 2, 0.8, '#7ab648'], [905, 700, 1.2, 0.7, '#e27a3c']]) daun(c, x, y, a, s, k); sandal(c, 160, 1070, -0.35, '#1f7ae0');
    if (this.L < -260) { sandal(c, -190, 300, 0.4, '#e6266e'); for (let i = 0; i < 5; i++) this.pot(c, -170 - (i % 2) * 90, 560 + i * 130, rnd); } if (this.R > 1260) for (let i = 0; i < 6; i++) this.pot(c, 1170 + (i % 2) * 90, 170 + i * 180, rnd);
  }
  pot(c, x, y, rnd) { if (x < this.L - 60 || x > this.R + 60) return; lonjong(c, x - 22, y + 26, 62, 46, 'rgba(20,50,40,.3)'); bulat(c, x, y, 46, '#b9502e'); bulat(c, x, y, 36, '#5a3022'); const leaf = ['#1f8a4c', '#2fa55a', '#e6266e'][Math.floor(rnd() * 3)]; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + rnd(); lonjong(c, x + Math.cos(a) * 34, y + Math.sin(a) * 34, 34, 13, i % 2 ? leaf : '#3dbb67', a); } bulat(c, x, y, 9, '#ffd23f'); }
  handle(e, g) {
    if (e.type === 'giliran') { this.gone = []; this.guide = 0; }
    if (e.type === 'keluar') { this.gone.push({ ...e.ball, t: 0 }); this.percik(e.x, e.y, 12, ['#fff', GLASS[e.ball.color][0], '#ffd23f'], 280); this.kata(e.x, e.y - 40, '+' + e.n, e.combo > 1 ? '#ffd23f' : '#fff', 44 + Math.min(4, e.combo) * 8); }
    if (e.type === 'tuk' && e.v > 300) this.percik(e.x, e.y, 4, ['#fff'], 160); if (e.type === 'batu') this.percik(e.x, e.y, 5, ['#d9d2c4', '#fff'], 180);
    if (e.type === 'sentil') { this.percik(g.me.x, g.me.y, 8, ['#d99a58', '#f3c88c'], 170, 'asap', 0); this.guide = 0; } if (e.type === 'diam' && e.n >= 3) { this.kata(CX, CY, e.n >= 5 ? Alat.t("Borongan!") : Alat.t("{0} sekaligus!", e.n), '#ffd23f', 92); this.getar(9); }
    if (e.type === 'win') this.percik(CX, CY, 70, ['#e6266e', '#ffd23f', '#12a59b', '#fff'], 700, 'kertas');
  }
  bidik(c, g) { // titik-titik ke arah sentilan, berhenti di benda pertama
    const me = g.me, p = g.pull(), show = p.power > 0.06 || g.turning; this.guide += ((show ? 1 : 0.35) - this.guide) * 0.2; const dx = Math.cos(p.angle), dy = Math.sin(p.angle), far = show ? 150 + p.power * 620 : 130; let hit = null, d = me.r + 14;
    for (; d < far && !hit; d += 6) { const x = me.x + dx * d, y = me.y + dy * d; if (x < YARD.l + me.r || x > YARD.r - me.r || y < YARD.t + me.r || y > YARD.b - me.r) break; hit = g.balls.find(b => b !== me && Math.hypot(b.x - x, b.y - y) < b.r + me.r) || g.stones.find(o => Math.hypot(o.x - x, o.y - y) < o.r + me.r); }
    c.globalAlpha = this.guide; for (let q = me.r + 20 + (this.t * 60) % 30; q < d - 8; q += 30) bulat(c, me.x + dx * q, me.y + dy * q, 6.5 - q / 220, '#fff'); if (hit && show) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(me.x + dx * d, me.y + dy * d, me.r, 0, TAU); c.stroke(); } c.globalAlpha = 1;
    if (p.power > 0.06) { const q = me.r + 26 + p.power * 130, col = p.power > 0.8 ? '#e6266e' : p.power > 0.45 ? '#ff8a1f' : '#ffd23f'; c.lineCap = 'round'; for (const [wd, k] of [[24, '#2a1a52'], [14, col]]) { c.strokeStyle = k; c.lineWidth = wd; c.beginPath(); c.moveTo(me.x - dx * (me.r + 16), me.y - dy * (me.r + 16)); c.lineTo(me.x - dx * q, me.y - dy * q); c.stroke(); } }
  }
  tamu(c, t) { // hewan di rumput, di luar pagar supaya tidak disangka rintangan
    const { hewan } = root.Kampung;
    if (this.B > 1290) { hewan(c, 'kucing', 800, 1292, 0.95, { t, aksi: 'tidur' }); hewan(c, 'ayam', 180, 1296, 0.9, { t, warna: 'betina', aksi: 'patuk' }); for (const k of [0, 1, 2]) hewan(c, 'anakayam', 272 + k * 52, 1298 + (k & 1) * 12, 0.9, { t: t + k * 1.3, aksi: 'patuk' }); }
    if (this.L < -230) { hewan(c, 'ayam', -150, 640, 1.1, { t, aksi: 'patuk' }); hewan(c, 'kambing', -170, 1010, 1, { t, aksi: 'makan' }); }
    if (this.R > 1230) { hewan(c, 'kucing', 1150, 560, 1.1, { t, lirik: -1 }); hewan(c, 'ayam', 1150, 960, 1, { t, arah: -1, warna: 'betina', aksi: 'patuk' }); for (const k of [0, 1]) hewan(c, 'anakayam', 1080 - k * 8, 985 + k * 42, 1, { t: t + k, arah: -1, aksi: 'patuk' }); }
  }
  draw(g, dt) {
    const c = this.mulai(dt); this.tamu(c, this.calm ? 0 : this.t); for (const p of g.puddles) { lonjong(c, p.x, p.y, p.r * 1.08, p.r * 0.98, '#b0713f', p.s); lonjong(c, p.x, p.y, p.r, p.r * 0.9, '#58a9c9', p.s); lonjong(c, p.x + p.r * 0.1, p.y - p.r * 0.12, p.r * 0.78, p.r * 0.62, '#83cbe0', p.s); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(p.x, p.y, p.r * 0.62, 4.1, 5); c.stroke(); }
    for (const o of g.stones) { lonjong(c, o.x - 13, o.y + 15, o.r * 1.1, o.r * 0.95, 'rgba(70,24,40,.36)'); c.save(); c.translate(o.x, o.y); c.rotate(o.s * 6); c.fillStyle = '#7d7f92'; c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, q = o.r * (0.94 + (i * 7 % 4) * 0.03); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); c.restore(); lonjong(c, o.x + o.r * 0.12, o.y - o.r * 0.16, o.r * 0.72, o.r * 0.62, '#a4a7b8'); lonjong(c, o.x + o.r * 0.25, o.y - o.r * 0.36, o.r * 0.3, o.r * 0.17, '#d5d8e2', 0.4); }
    if (g.duo) jatah(c, g);
    for (const b of g.balls) { const v = Math.hypot(b.vx, b.vy); b.spin = (b.spin || 0) + v * dt * 0.018; if (!b.me) gundu(c, b.x, b.y, b.r, GLASS[b.color], b.spin); }
    for (const b of this.gone || []) { b.t += dt; b.x += b.vx * dt * 0.6; b.y += b.vy * dt * 0.6; b.vx *= 1 - dt * 3; b.vy *= 1 - dt * 3; const f = clamp(1 - (b.t - 0.35) * 2.4, 0, 1); if (f > 0) { c.globalAlpha = f; gundu(c, b.x, b.y, b.r * (0.7 + f * 0.3), GLASS[b.color], b.t * 9); c.globalAlpha = 1; } } if (this.gone) this.gone = this.gone.filter(b => b.t < 0.8);
    const me = g.me; if (g.ready() || g.charge > 0) this.bidik(c, g); if (g.ready()) { c.strokeStyle = `rgba(255,255,255,${0.55 + 0.35 * Math.sin(this.t * 5)})`; c.lineWidth = 6; c.beginPath(); c.arc(me.x, me.y, me.r + 11, 0, TAU); c.stroke(); } gundu(c, me.x, me.y, me.r, GACO[g.side || 0], me.spin);
    if (!g.duo) for (let i = 0; i < g.shots; i++) gundu(c, 905 - (i % 6) * 48, 1098 - Math.floor(i / 6) * 48, 17, ['#fbfdf8', '#e6266e'], 0.4); this.selesai(dt);
  }
}
root.Scene = Halaman;
})(globalThis);
