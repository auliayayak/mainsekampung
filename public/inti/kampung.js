// Gambar yang dipakai bersama: langit, rumah, pohon, orang, tulisan, dan percikan. Semua digambar lewat kode.
(function (root) {
'use strict';
const { random, clamp } = root.Alat, FLOOR = 967;
const TAU = Math.PI * 2;

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join()})`; };
const along = (stops, t) => { const n = (stops.length - 1) * clamp(t, 0, 1), i = Math.min(stops.length - 2, Math.floor(n)); return mix(stops[i], stops[i + 1], n - i); };
const ease = (a, b, t) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

const SKY = {
  top:  ['#1c93d2', '#3d8fd6', '#5a5fb4', '#1d2359'],
  mid:  ['#8fe0ee', '#fde8cc', '#ffa57c', '#8a4a86'],
  low:  ['#fff3bd', '#ffd564', '#ffab4a', '#f0604f'],
  far:  ['#7cc0dc', '#a9a3d6', '#a0619b', '#46316f'],
  near: ['#45a58f', '#5b9b8f', '#6d4f80', '#33285c'],
  sun:  ['#fffbe0', '#fff0a0', '#ffc24d', '#ff5b42'],
};

/* ---------- kampung ---------- */
const ROOFS = ['#d8532f', '#b93f2b', '#e27a3c', '#2f8f6b', '#c94a34', '#3a78ad'], WALLS = ['#9fd3a8', '#f5a6b0', '#8fcbe0', '#f8d468', '#f4efe2', '#c6b4e6'], WASH = ['#e6266e', '#ffd23f', '#12a59b', '#ffffff', '#3a78ad', '#ff8a1f'];
function palm(c, x, base, h, rnd, night) {
  const bend = (rnd() - 0.5) * 60, tx = x + bend, ty = base - h;
  c.strokeStyle = night ? '#2b2148' : '#8a5a3a'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x, base - h * 0.6, tx, ty); c.stroke();
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 1.12 + i / 8 * Math.PI * 1.24, L = 74 + rnd() * 24, ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.55 + 34;
    c.fillStyle = night ? (i % 2 ? '#2f2f63' : '#28285a') : (i % 2 ? '#2f9a55' : '#22804a');
    c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(a) * L * 0.55, ty + Math.sin(a) * L * 0.8 - 20, ex, ey); c.quadraticCurveTo(tx + Math.cos(a) * L * 0.45, ty + Math.sin(a) * L * 0.5 + 8, tx, ty + 8); c.fill();
  }
  c.fillStyle = night ? '#3a2c55' : '#c98b2f'; for (const o of [-7, 5]) { c.beginPath(); c.arc(tx + o, ty + 9, 7, 0, TAU); c.fill(); }
}
function house(c, x, w, ridge, base, rnd, night) {
  const roof = ROOFS[Math.floor(rnd() * ROOFS.length)], wall = WALLS[Math.floor(rnd() * WALLS.length)], dim = h => night ? mix(h, '#231c50', 0.62) : h, eave = ridge + 44 + rnd() * 16, hip = 0.18 + rnd() * 0.12;
  c.fillStyle = dim(wall); c.fillRect(x + 10, eave - 4, w - 20, base - eave + 4);
  c.fillStyle = night ? 'rgba(10,6,40,.3)' : 'rgba(40,20,80,.16)'; c.fillRect(x + 10, eave - 4, w - 20, 11);
  const n = Math.max(1, Math.floor((w - 40) / 62)), gap = (w - 20) / n;
  for (let i = 0; i < n; i++) {
    const wx = x + 10 + gap * (i + 0.5) - 14, lit = rnd() < 0.7 && night;
    c.fillStyle = dim('#ffffff'); c.fillRect(wx - 3, eave + 17, 34, 37); c.fillStyle = lit ? '#ffd45c' : dim('#3b6f86'); c.fillRect(wx, eave + 20, 28, 31);
    c.fillStyle = dim('#ffffff'); c.fillRect(wx + 12.5, eave + 20, 3, 31); if (lit) { c.fillStyle = 'rgba(255,212,92,.16)'; c.beginPath(); c.arc(wx + 14, eave + 35, 34, 0, TAU); c.fill(); }
  }
  c.beginPath(); c.moveTo(x - 6, eave); c.lineTo(x + w * hip, ridge); c.lineTo(x + w * (1 - hip), ridge); c.lineTo(x + w + 6, eave); c.closePath();
  c.fillStyle = dim(roof); c.fill(); c.save(); c.clip();
  c.strokeStyle = night ? 'rgba(10,6,40,.32)' : 'rgba(80,20,30,.26)'; c.lineWidth = 2.4;
  for (let y = ridge + 9, r = 0; y < eave + 6; y += 10, r++) for (let tx = x - 10 + (r % 2) * 7; tx < x + w + 10; tx += 14) { c.beginPath(); c.arc(tx, y - 5, 7, 0.15, Math.PI - 0.15); c.stroke(); }
  if (!night) { c.fillStyle = 'rgba(255,244,190,.2)'; c.beginPath(); c.moveTo(x + w * 0.62, ridge); c.lineTo(x + w + 6, ridge); c.lineTo(x + w + 6, eave); c.lineTo(x + w * 0.78, eave); c.fill(); }
  c.restore(); c.fillStyle = dim(mix2(roof)); c.beginPath(); c.roundRect(x + w * hip - 5, ridge - 5, w * (1 - hip * 2) + 10, 9, 4); c.fill();
}
const mix2 = h => '#' + rgb(h).map(v => Math.round(v * 0.76).toString(16).padStart(2, '0')).join('');

function town(c, W, bottom, night) {
  const rnd = random(77), dim = h => night ? mix(h, '#231c50', 0.62) : h;
  c.fillStyle = night ? '#231f4c' : '#2b8250'; c.fillRect(-10, 868, W + 20, bottom - 868);
  // pohon di belakang rumah
  for (let x = -40; x < W + 60; x += 120 + rnd() * 90) {
    const leaf = ['#3aa564', '#2f9158', '#57b45f'][Math.floor(rnd() * 3)]; c.fillStyle = night ? '#2a2658' : leaf;
    for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x + (rnd() - 0.5) * 90, 868 - rnd() * 34, 27 + rnd() * 17, 0, TAU); c.fill(); }
  }
  for (let x = W * 0.07; x < W; x += 330 + rnd() * 260) palm(c, x, 930, 150 + rnd() * 34, rnd, night);
  // rumah
  for (let x = -50; x < W + 20;) {
    const w = 170 + rnd() * 110, ridge = 846 + rnd() * 26; house(c, x, w, ridge, bottom, rnd, night);
    const extra = rnd();
    if (extra < 0.3) { // toren air
      const tx = x + w * 0.5; c.strokeStyle = dim('#6d7480'); c.lineWidth = 4; c.beginPath(); for (const o of [-18, 18]) { c.moveTo(tx + o, ridge + 2); c.lineTo(tx + o * 0.8, ridge - 14); } c.stroke();
      c.fillStyle = dim('#ff8a1f'); c.beginPath(); c.roundRect(tx - 23, ridge - 58, 46, 45, 7); c.fill(); c.fillStyle = dim('#d96a0c'); for (const y of [-47, -36, -25]) c.fillRect(tx - 23, ridge + y, 46, 3); c.beginPath(); c.roundRect(tx - 12, ridge - 65, 24, 9, 4); c.fill();
    } else if (extra < 0.62) { // antena
      const tx = x + w * 0.4; c.strokeStyle = dim('#59606e'); c.lineWidth = 3; c.beginPath(); c.moveTo(tx, ridge); c.lineTo(tx, ridge - 62); for (let i = 0; i < 4; i++) { const L = 22 - i * 4; c.moveTo(tx - L, ridge - 60 + i * 9); c.lineTo(tx + L, ridge - 60 + i * 9); } c.stroke();
    }
    x += w + 8 + rnd() * 22;
  }
  // tembok dak tempat para pemain berdiri
  const top = FLOOR; c.fillStyle = dim('#dfe5df'); c.fillRect(-10, top, W + 20, bottom - top); c.fillStyle = dim('#ffffff'); c.fillRect(-10, top - 4, W + 20, 9);
  c.fillStyle = night ? 'rgba(10,6,40,.3)' : 'rgba(30,60,90,.14)'; c.fillRect(-10, top + 5, W + 20, 6);
  for (let x = 14; x < W; x += 46) { c.fillStyle = dim('#b7c4be'); c.beginPath(); c.arc(x, top + 30, 9, 0, TAU); c.fill(); }
  // jemuran di antara para pemain
  for (const f of [0.215, 0.39, 0.61, 0.785]) {
    const x = W * f, L = Math.min(118, W * 0.09); c.strokeStyle = dim('#7b5a3c'); c.lineWidth = 4; c.beginPath(); for (const o of [-L / 2, L / 2]) { c.moveTo(x + o, top); c.lineTo(x + o, top - 50); } c.stroke();
    c.strokeStyle = dim('#ffffff'); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - L / 2, top - 47); c.quadraticCurveTo(x, top - 40, x + L / 2, top - 47); c.stroke();
    const n = Math.floor(L / 27); for (let i = 0; i < n; i++) { const sx = x - L / 2 + (i + 0.5) * L / n; c.fillStyle = dim(WASH[Math.floor(rnd() * WASH.length)]); c.beginPath(); c.moveTo(sx - 11, top - 43); c.lineTo(sx + 11, top - 43); c.lineTo(sx + 12, top - 35); c.lineTo(sx + 7, top - 34); c.lineTo(sx + 7, top - 17); c.lineTo(sx - 7, top - 17); c.lineTo(sx - 7, top - 34); c.lineTo(sx - 12, top - 35); c.fill(); }
  }
}
function cloud(c, x, y, s, light, shade) {
  const blobs = [[-70, 8, 34], [-34, -12, 44], [12, -26, 54], [58, -6, 42], [92, 10, 28]];
  c.fillStyle = shade; c.beginPath(); for (const [bx, by, r] of blobs) { c.moveTo(x + (bx + r) * s, y + (by + 9) * s); c.arc(x + bx * s, y + (by + 9) * s, r * s, 0, TAU); } c.fill();
  c.fillStyle = light; c.beginPath(); for (const [bx, by, r] of blobs) { c.moveTo(x + (bx + r) * s - 5 * s, y + (by - 2) * s); c.arc(x + (bx + 4) * s, y + (by - 2) * s, r * 0.9 * s, 0, TAU); } c.fill();
}


/** Tulisan judul dengan garis tepi. */
// Chango sulit dibaca kalau kecil, jadi teks di bawah 44 memakai Gabarito.
function tulis(c, s, x, y, size, color = '#fff', edge = '#2a1a52', align = 'center') { c.font = /^[\d.]+$/.test(s) ? `900 ${size * 1.12}px Gabarito, sans-serif` : size < 44 ? `800 ${size * 1.08}px Gabarito, sans-serif` : `${size}px Chango, sans-serif`; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (edge) { c.strokeStyle = edge; c.lineWidth = size * 0.24; c.strokeText(s, x, y); } c.fillStyle = color; c.fillText(s, x, y); }
const kotak = (c, x, y, w, h, r, color) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const bulat = (c, x, y, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const lonjong = (c, x, y, rx, ry, color, a = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill(); };

/** Orang menghadap depan. (x, y) = telapak kaki, tinggi sekitar 200 x s. mood: 0 marah sampai 1 senang. */
const WARGA = [
  { shirt: '#e6266e', skin: '#b9794a', hair: '#241a1c', style: 'cepak' }, { shirt: '#ffd23f', skin: '#c08150', hair: '#241a1c', style: 'kuncir' },
  { shirt: '#2f6fc4', skin: '#8f5a34', hair: '#1b1416', style: 'cepak', wide: 1.2 }, { shirt: '#12a59b', skin: '#c98a58', hair: '#7a3fa0', style: 'jilbab' },
  { shirt: '#fbfbf3', skin: '#a86c42', hair: '#eef0ee', style: 'peci' }, { shirt: '#ff8a1f', skin: '#c98a58', hair: '#241a1c', style: 'panjang' },
  { shirt: '#7ac043', skin: '#a86c42', hair: '#d8443a', style: 'topi' }, { shirt: '#c6b4e6', skin: '#c08150', hair: '#0c6b55', style: 'jilbab' },
  { shirt: '#f5a6b0', skin: '#b9794a', hair: '#8b8f98', style: 'sanggul' }, { shirt: '#3a78ad', skin: '#9c6239', hair: '#241a1c', style: 'botak' },
];
/** Satu nama selalu mendapat warga yang sama. */
const wajah = nama => [...nama].reduce((a, h) => (a * 31 + h.codePointAt(0)) >>> 0, 7) % WARGA.length;
function orang(c, x, y, s, who, { mood = 0.8, t = 0, arms = 0, legs = true, look = 0 } = {}) {
  const d = typeof who === 'number' ? WARGA[who % WARGA.length] : who, w = d.wide || 1, bob = Math.sin(t * 3 + x * 0.05) * 2; c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
  if (legs) { lonjong(c, 0, 0, 46 * w, 9, 'rgba(30,16,60,.25)'); for (const o of [-1, 1]) { c.strokeStyle = d.skin; c.lineWidth = 15; c.beginPath(); c.moveTo(o * 15 * w, -46); c.lineTo(o * 17 * w, -8); c.stroke(); c.strokeStyle = d.pants || '#22306b'; c.lineWidth = 24 * w; c.beginPath(); c.moveTo(o * 13 * w, -58); c.lineTo(o * 15 * w, -36); c.stroke(); lonjong(c, o * 20 * w, -4, 14, 7, '#5a3a2a'); } }
  c.translate(0, bob * 0.6);
  if (d.style === 'jilbab') { c.fillStyle = d.hair; c.beginPath(); c.moveTo(-40, -150); c.quadraticCurveTo(-56, -84, -30, -72); c.lineTo(30, -72); c.quadraticCurveTo(56, -84, 40, -150); c.fill(); }
  if (d.style === 'panjang') kotak(c, -42, -176, 84, 82, 26, d.hair);
  c.strokeStyle = d.skin; c.lineWidth = 15; for (const o of [-1, 1]) { c.beginPath(); c.moveTo(o * 29 * w, -108); if (arms > 0.5) { c.lineTo(o * 52 * w, -128); c.lineTo(o * 54 * w, -164 - Math.sin(t * 9 + o) * 6); } else { c.lineTo(o * 42 * w, -84); c.lineTo(o * 34 * w, -62); } c.stroke(); }
  kotak(c, -33 * w, -122, 66 * w, 74, 21, d.shirt); kotak(c, 6 * w, -122, 27 * w, 74, 18, 'rgba(30,16,60,.12)');
  if (d.style === 'jilbab') { c.fillStyle = d.hair; c.beginPath(); c.moveTo(-34, -132); c.quadraticCurveTo(0, -78, 34, -132); c.fill(); }
  const hy = -156; for (const o of [-1, 1]) if (d.style !== 'jilbab') bulat(c, o * 36, hy + 4, 8, d.skin);
  if (d.style === 'jilbab') bulat(c, 0, hy - 3, 43, d.hair); bulat(c, 0, hy, d.style === 'jilbab' ? 33 : 37, d.skin);
  c.fillStyle = d.hair;
  if (['cepak', 'kuncir', 'panjang', 'sanggul'].includes(d.style)) { c.beginPath(); c.arc(0, hy - 3, 38.5, Math.PI * 1.03, Math.PI * 1.97); c.quadraticCurveTo(12, hy - 24, -4, hy - 20); c.quadraticCurveTo(-24, hy - 20, -38, hy - 6); c.fill(); }
  if (d.style === 'kuncir') for (const o of [-1, 1]) lonjong(c, o * 45, hy - 6, 11, 19, d.hair, o * 0.4); if (d.style === 'sanggul') bulat(c, 0, hy - 44, 17, d.hair);
  if (d.style === 'topi') { c.beginPath(); c.arc(0, hy - 6, 39, Math.PI, TAU); c.fill(); kotak(c, -44, hy - 13, 88, 11, 5, mix2(d.hair)); }
  if (d.style === 'peci') { kotak(c, -33, hy - 50, 66, 33, 7, '#1b1b2b'); c.strokeStyle = '#eef0ee'; c.lineWidth = 7; c.beginPath(); c.moveTo(-15, hy + 17); c.quadraticCurveTo(0, hy + 9, 15, hy + 17); c.stroke(); }
  const shut = Math.sin(t * 0.9 + x) > 0.985; for (const o of [-1, 1]) { if (shut) { c.strokeStyle = '#20151a'; c.lineWidth = 4; c.beginPath(); c.moveTo(o * 13 - 5 + look * 5, hy + 1); c.lineTo(o * 13 + 5 + look * 5, hy + 1); c.stroke(); } else bulat(c, o * 13 + look * 5, hy, 5, '#20151a'); if (mood < 0.4) { c.strokeStyle = '#20151a'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(o * 21, hy - 14 + mood * 8); c.lineTo(o * 7, hy - 8 + mood * 4); c.stroke(); } if (mood > 0.6) lonjong(c, o * 23, hy + 11, 7, 4.5, 'rgba(230,60,90,.3)'); }
  c.strokeStyle = '#20151a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-10, hy + 19); c.quadraticCurveTo(0, hy + 19 + (mood - 0.4) * 24, 10, hy + 19); c.stroke(); c.restore();
}

/** Latar bertulisan digambar sekali, jadi harus diulang kalau hurufnya baru selesai dimuat. */
const siapHuruf = () => document.fonts.check('40px Chango') && document.fonts.check('800 40px Gabarito');
/** Kanvas dengan arena tetap di tengah. Dunia di luar arena tetap digambar sampai tepi layar. */
class Panggung {
  constructor(canvas, { calm = false } = {}) { this.cv = canvas; this.c = canvas.getContext('2d', { alpha: false }); this.calm = calm; this.fx = []; this.words = []; this.shake = 0; this.t = 0; this.AW = 1000; this.AH = 1200; }
  resize(w, h) {
    const kunci = [w, h, root.devicePixelRatio, this.hemat, !!this.menu, !!this.bare, this.bawah || 0, JSON.stringify(this.fokus), siapHuruf()].join(); if (kunci === this.ukuran) return; this.ukuran = kunci; // ukuran sama: latarnya masih bisa dipakai
    const narrow = w <= 720 && !(h <= 520 && w >= 500), top = this.bare ? 0 : narrow ? 146 : 74, sisa = h - top - 8 - (this.bawah || 0), dpr = Math.min(root.devicePixelRatio || 1, 2, Math.sqrt(2.4e6 / Math.max(1, w * h))) * (this.hemat || 1); this.arena?.(w, sisa);
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr); const k = Math.min(w / this.AW, sisa / this.AH); this.k = k; this.s = k * dpr; this.ox = (w - this.AW * k) / 2; this.oy = top + (sisa - this.AH * k) * 0.5;
    if (this.menu && w > 560 && w > h) this.ox = Math.max(this.ox, w * 0.97 - this.AW * k);
    if (this.fokus) { const f = this.fokus; this.k = w / f.w; this.s = this.k * dpr; this.ox = w / 2 - f.x * this.k; this.oy = h / 2 - f.y * this.k; }
    this.L = -this.ox / this.k; this.T = -this.oy / this.k; this.R = this.L + w / this.k; this.B = this.T + h / this.k;
    this.back = document.createElement('canvas'); this.back.width = this.cv.width; this.back.height = this.cv.height; const b = this.back.getContext('2d'); this.place(b); this.latar?.(b);
  }
  place(c, dx = 0, dy = 0) { const d = this.s / this.k; c.setTransform(this.s, 0, 0, this.s, (this.ox + dx) * d, (this.oy + dy) * d); }
  toWorld(x, y) { const r = this.cv.getBoundingClientRect(); return { x: (x - r.left - this.ox) / this.k, y: (y - r.top - this.oy) / this.k }; }
  mulai(dt) { const c = this.c; this.t += dt; let x = 0, y = 0; if (this.shake > 0.3) { x = (Math.random() - 0.5) * this.shake; y = (Math.random() - 0.5) * this.shake; this.shake *= Math.pow(0.001, dt * 1.6); } c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(this.back, 0, 0); this.place(c, x, y); return c; }
  getar(n) { if (!this.calm) this.shake = n; }
  percik(x, y, n, colors, speed = 300, kind = 'titik', g = 500) { if (this.calm) n = Math.ceil(n / 3); for (let i = 0; i < n && this.fx.length < 260; i++) { const a = Math.random() * TAU, v = speed * (0.3 + Math.random() * 0.8); this.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g, t: 0, life: 0.4 + Math.random() * 0.5, r: 4 + Math.random() * 6, a, kind, color: colors[i % colors.length] }); } }
  kata(x, y, text, color = '#fff', size = 54) { if (this.menu) return; const h = Math.min(text.length * size * 0.42, (this.R - this.L) / 2); x = clamp(x, this.L + h, this.R - h); this.words.push({ x: clamp(x, this.L + 140, this.R - 140), y, text, color, size, t: 0 }); }
  selesai(dt) {
    const c = this.c; for (const p of this.fx) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 2; p.vy += p.g * dt; c.globalAlpha = clamp(1.6 - p.t / p.life * 1.6, 0, 1); if (p.kind === 'kertas') { c.save(); c.translate(p.x, p.y); c.rotate(p.a + p.t * 6); c.fillStyle = p.color; c.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2 * Math.abs(Math.cos(p.t * 9))); c.restore(); } else bulat(c, p.x, p.y, p.r * (p.kind === 'asap' ? 1 + p.t * 5 : 1), p.color); }
    for (const w of this.words) { w.t += dt; c.globalAlpha = clamp(3.4 - w.t * 2.8, 0, 1); const pop = this.calm ? 1 : 1 + 0.45 * Math.exp(-w.t * 9) * Math.cos(w.t * 22); tulis(c, w.text, w.x, w.y - w.t * 60, w.size * pop, w.color); } c.globalAlpha = 1; this.fx = this.fx.filter(p => p.t < p.life); this.words = this.words.filter(w => w.t < 1.2);
  }
  clear() { this.fx = []; this.words = []; this.shake = 0; }
}
root.Kampung = { TAU, rgb, mix, mix2, along, ease, SKY, FLOOR, WARGA, house, palm, town, cloud, tulis, kotak, bulat, lonjong, orang, wajah, Panggung };
})(globalThis);
