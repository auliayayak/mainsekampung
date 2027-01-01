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
  c.save(); c.lineCap = 'round';
  c.strokeStyle = night ? '#2b2148' : '#8a5a3a'; c.lineWidth = 13;
  c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x, base - h * 0.6, tx, ty); c.stroke();
  c.setLineDash([3, 15]); c.strokeStyle = night ? '#3a325e' : '#ba8550'; c.lineWidth = 11; c.stroke(); c.setLineDash([]);
  c.translate(tx, ty);
  const hijau = night ? ['#282550', '#303161', '#3c4071'] : ['#1e7651', '#269158', '#41ac60'];
  // Pohon mangga di sela kelapa. Jumlah undian tetap supaya susunan rumah tidak bergeser.
  if (bend > 10) {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, r = 34 + rnd() * 13;
      const px = Math.cos(a) * (52 - i * 4), py = Math.sin(a) * 29 - i * 1.5;
      bulat(c, px, py, r, hijau[i < 4 ? 0 : 1]);
      bulat(c, px - 5, py - 8, r * 0.78, hijau[i < 4 ? 1 : 2]);
    }
    for (const [u, v] of [[-53,-12], [-23,26], [5,-33], [47,7]]) {
      lonjong(c, u, v, 6, 9, night ? '#4b4166' : '#ffbc32', 0.4);
      lonjong(c, u + 9, v - 6, 4, 9, hijau[0], -0.9);
    }
  } else {
    for (let i = 0; i < 9; i++) {
      c.save(); c.scale(i % 2 ? 1 : -1, 1); c.rotate(0.7 - Math.floor(i / 2) * 0.49 + bend / 180);
      c.scale(0.72 + rnd() * 0.32, 1);
      bentuk(c, 'M0 4 Q37 -63 99 12 Q81 4 72 6 L65 -8 L66 6 L49 4 L43 -11 L43 4 Q23 0 0 10Z', hijau[i % 3]);
      bentuk(c, 'M5 1 Q39 -30 85 3', null, night ? '#42406b' : '#68bc68', 2.5);
      c.restore();
    }
    for (const [u, v] of [[-10,6], [9,6], [0,15]]) {
      bulat(c, u, v, 9, night ? '#362951' : '#b17530');
      bulat(c, u - 2, v - 2, 6, night ? '#493459' : '#de9e32');
    }
  }
  c.restore();
}

function house(c, x, w, ridge, base, rnd, night) {
  const roof = ROOFS[Math.floor(rnd() * ROOFS.length)], wall = WALLS[Math.floor(rnd() * WALLS.length)], dim = h => night ? mix(h, '#231c50', 0.62) : h, eave = ridge + 44 + rnd() * 16, hip = 0.18 + rnd() * 0.12;
  const n = Math.max(1, Math.floor((w - 40) / 62)), gap = (w - 20) / n;
  const teras = base - eave, warung = hip < 0.22, kusen = dim('#fff2cd'), kayu = dim('#854739');
  c.fillStyle = dim(wall); c.fillRect(x + 10, eave - 4, w - 20, teras + 4);
  c.fillStyle = BAYANG; c.fillRect(x + 10, eave, w - 20, 10); c.fillRect(x + 10, base - 11, w - 20, 11);
  for (let i = 0; i < n; i++) {
    const cx = x + 10 + gap * (i + 0.5), lit = rnd() < 0.7 && night;
    const y = eave + (warung ? 24 : 15), kaca = lit ? '#ffd86f' : dim('#396682');
    if (i === Math.floor(n / 2) && teras > 56) {
      kotak(c, cx - 21, y, 42, base - y, 2, kusen);
      kotak(c, cx - 17, y + 4, 34, base - y - 4, 1, kayu);
      kotak(c, cx - 12, y + 8, 24, 9, 1, kaca);
      kotak(c, cx - 12, y + 21, 24, base - y - 25, 2, BAYANG);
      bulat(c, cx + 11, y + 26, 2.4, dim('#ffcc56'));
      continue;
    }
    const h = Math.max(9, Math.min(31, base - y - 13));
    kotak(c, cx - 18, y, 36, h + 6, 2, kusen);
    kotak(c, cx - 15, y + 3, 30, h, 1, kaca);
    kotak(c, cx - 1.5, y, 3, h + 5, 0, kusen);
    kotak(c, cx - 21, y + h + 5, 42, 4, 1, kayu);
    if (lit) bulat(c, cx, y + h / 2, 32, 'rgba(255,212,92,.14)');
    if (hip > 0.25 && h > 22) {
      for (const o of [-1, 1]) {
        kotak(c, cx + o * 23 - 5, y, 10, h + 5, 2, dim('#248881'));
        lonjong(c, cx + o * 9, y + h - 3, 5, 11, dim('#28864d'), o * 0.7);
      }
      kotak(c, cx - 14, y + h - 1, 28, 9, 2, dim('#d86840'));
    }
  }
  if (warung) {
    const lebar = (w - 12) / 13;
    for (let i = 0; i < 13; i++) kotak(c, x + 6 + lebar * i, eave - 5, lebar + 0.5, 24, 7, i % 2 ? kusen : dim('#d74047'));
  }
  c.beginPath(); c.moveTo(x - 6, eave); c.lineTo(x + w * hip, ridge); c.lineTo(x + w * (1 - hip), ridge); c.lineTo(x + w + 6, eave); c.closePath();
  c.fillStyle = dim(roof); c.fill(); c.save(); c.clip();
  c.strokeStyle = night ? 'rgba(10,6,40,.32)' : 'rgba(80,20,30,.26)'; c.lineWidth = 2.4;
  for (let y = ridge + 9, r = 0; y < eave + 6; y += 10, r++) for (let tx = x - 10 + (r % 2) * 7; tx < x + w + 10; tx += 14) { c.beginPath(); c.arc(tx, y - 5, 7, 0.15, Math.PI - 0.15); c.stroke(); }
  if (!night) { c.fillStyle = 'rgba(255,244,190,.2)'; c.beginPath(); c.moveTo(x + w * 0.62, ridge); c.lineTo(x + w + 6, ridge); c.lineTo(x + w + 6, eave); c.lineTo(x + w * 0.78, eave); c.fill(); }
  c.restore(); c.fillStyle = dim(mix2(roof)); c.beginPath(); c.roundRect(x + w * hip - 5, ridge - 5, w * (1 - hip * 2) + 10, 9, 4); c.fill();
  kotak(c, x - 6, eave - 3, w + 12, 6, 3, dim(mix2(roof)));
  if (hip > 0.25) {
    c.save(); c.translate(x + w / 2, eave);
    bentuk(c, 'M-54 -2 L0 -42 L54 -2Z', dim(wall));
    bentuk(c, 'M-54 -2 L0 -42 L54 -2', null, dim(mix2(roof)), 9);
    for (const o of [-1, 0, 1]) kotak(c, o * 10 - 3, -20, 6, 12, 3, dim('#6a5060'));
    c.restore();
  }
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

/** Indeks lama tetap untuk tokoh yang punya peran tetap, misalnya Rini, Togar, dan Mbah. */
const WARGA = [
  { shirt: '#e6266e', skin: '#b9794a', hair: '#241a1c', style: 'cepak', motif: 'kilat' },
  { shirt: '#ffd23f', skin: '#c08150', hair: '#241a1c', style: 'kuncir', motif: 'overall', pants: '#0b5f6e' },
  { shirt: '#2f6fc4', skin: '#8f5a34', hair: '#1b1416', style: 'ikal', wide: 1.2, motif: 'garis' },
  { shirt: '#12a59b', skin: '#c98a58', hair: '#7a3fa0', style: 'jilbab', motif: 'bunga' },
  { shirt: '#fbfbf3', skin: '#a86c42', hair: '#eef0ee', style: 'peci', pants: '#863c45', motif: 'koko' },
  { shirt: '#ff8a1f', skin: '#c98a58', hair: '#241a1c', style: 'panjang', motif: 'garis' },
  { shirt: '#7ac043', skin: '#a86c42', hair: '#d8443a', style: 'topi', motif: 'kilat' },
  { shirt: '#c6b4e6', skin: '#c08150', hair: '#0c6b55', style: 'jilbab', glasses: true, motif: 'celemek' },
  { shirt: '#f5a6b0', skin: '#b9794a', hair: '#818299', style: 'sanggul', glasses: true, motif: 'bunga' },
  { shirt: '#3a78ad', skin: '#9c6239', hair: '#241a1c', style: 'botak', wide: 1.16, kumis: true, motif: 'koko' },
  { shirt: '#147e85', skin: '#925432', hair: '#231a27', style: 'pancing', motif: 'garis', pants: '#873c3a' },
  { shirt: '#ff6375', skin: '#d79660', hair: '#43222b', style: 'bob', glasses: true, motif: 'bunga' },
  { shirt: '#fffbdd', skin: '#b57044', hair: '#281b27', style: 'ikat', motif: 'kilat', pants: '#d93248' },
  { shirt: '#8055bb', skin: '#905139', hair: '#221724', style: 'kepang', motif: 'overall', pants: '#257398' },
  { shirt: '#149560', skin: '#c78451', hair: '#231827', style: 'helm', wide: 1.08, motif: 'jaket' },
  { shirt: '#e84955', skin: '#8a5036', hair: '#241827', style: 'bandana', motif: 'garis' },
  { shirt: '#4683bb', skin: '#ac663f', hair: '#3a2129', style: 'caping', motif: 'koko', pants: '#46573e' },
  { shirt: '#ffe398', skin: '#cc8956', hair: '#38202a', style: 'sanggul', motif: 'celemek' },
  { shirt: '#ff9843', skin: '#9a5632', hair: '#271a28', style: 'belah', kumis: true, wide: 1.13, motif: 'jaket' },
  { shirt: '#4dbbc0', skin: '#c8794e', hair: '#341d29', style: 'kupluk', glasses: true, motif: 'garis' },
  { shirt: '#fff4d5', skin: '#995636', hair: '#362332', style: 'koki', kumis: true, motif: 'celemek', wide: 1.1 },
  { shirt: '#f67926', skin: '#b86943', hair: '#221826', style: 'proyek', motif: 'rompi', pants: '#3e4665' },
  { shirt: '#8653c1', skin: '#cf875c', hair: '#2d1a2c', style: 'headphone', motif: 'kilat' },
  { shirt: '#39babb', skin: '#995438', hair: '#211526', style: 'cepol', motif: 'bunga', pants: '#99426a' },
  { shirt: '#8f4152', skin: '#bd8054', hair: '#34212e', style: 'blangkon', motif: 'lurik', pants: '#573347' },
  { shirt: '#e94761', skin: '#d68c57', hair: '#3a202a', style: 'pita', motif: 'overall', pants: '#416aa7' },
  { shirt: '#133f68', skin: '#874831', hair: '#f58c58', style: 'jilbab', motif: 'kawung', pants: '#833653' },
  { shirt: '#21846d', skin: '#c2794d', hair: '#2b1723', style: 'baret', glasses: true, motif: 'garis' },
  { shirt: '#ffca4a', skin: '#ae633c', hair: '#251b27', style: 'visor', motif: 'jaket', pants: '#106e65' },
  { shirt: '#643283', skin: '#9f5b38', hair: '#e0d3bd', style: 'ikal', kumis: true, motif: 'kawung', wide: 1.15 },
];
/** Satu nama selalu mendapat warga yang sama. */
const wajah = nama => [...nama].reduce((a, h) => (a * 37 + h.codePointAt(0)) >>> 0, 7) % WARGA.length;

const TINTA = '#291c36', BAYANG = 'rgba(49,13,51,.19)', KILAU = 'rgba(255,246,208,.35)';
const pola = new Map();
// Hanya untuk jalur tetap. Pakai ulang kurva yang sama di setiap bingkai.
function bentuk(c, path, warna, garis, tebal = 3) {
  if (!pola.has(path)) pola.set(path, new Path2D(path));
  const p = pola.get(path);
  if (warna) { c.fillStyle = warna; c.fill(p); }
  if (garis) { c.strokeStyle = garis; c.lineWidth = tebal; c.stroke(p); }
}
function garis(c, x, y, x2, y2, tebal, warna) {
  c.strokeStyle = warna; c.lineWidth = tebal; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
}
function bunga(c, x, y, r, warna) {
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) bulat(c, x + dx * r, y + dy * r, r * 0.86, warna);
  bulat(c, x, y, r * 0.8, '#ffbc27');
}

function kaki(c, d, w) {
  const kain = d.pants || '#253568';
  for (const o of [-1, 1]) {
    const x = o * 16 * w;
    garis(c, x, -38, x, -9, 18, TINTA);
    garis(c, x, -38, x, -9, 13, d.skin);
    kotak(c, x - 15 * w, -61, 30 * w, 36, 6, TINTA);
    kotak(c, x - 12 * w, -58, 24 * w, 30, 4, kain);
    kotak(c, x - 12 * w, -34, 24 * w, 4, 1, KILAU);
    const sx = x + o * 4;
    kotak(c, sx - 15, -14, 30, 17, 8, TINTA);
    kotak(c, sx - 12, -11, 24, 11, 6, '#fff5d6');
    kotak(c, sx - 12, -13, 24, 9, 5, kain);
  }
  if (d.style === 'peci') {
    kotak(c, -33, -56, 66, 40, 6, TINTA);
    kotak(c, -30, -54, 60, 35, 4, kain);
    for (const x of [-18, 0, 18]) garis(c, x, -50, x, -21, 5, BAYANG);
    for (const y of [-38, -26]) garis(c, -28, y, 28, y, 3, '#f3ae58');
  }
}

function baju(c, d) {
  const kain = d.pants || '#23335c';
  kotak(c, -34, -122, 68, 76, 18, TINTA);
  kotak(c, -31, -120, 62, 71, 15, d.shirt);
  bentuk(c, 'M-17 -117 Q0 -90 17 -117', null, BAYANG, 6);
  switch (d.motif) {
    case 'overall':
    case 'celemek': {
      const warna = d.motif === 'celemek' ? '#ad2850' : kain;
      for (const o of [-1, 1]) {
        garis(c, o * 22, -114, o * 15, -83, 9, warna);
        bulat(c, o * 16, -93, 3, '#fff1a8');
      }
      kotak(c, -22, -89, 44, 40, 5, warna);
      kotak(c, -12, -82, 24, 17, 6, KILAU);
      break;
    }
    case 'garis':
      for (const y of [-96, -80, -64]) kotak(c, -31, y, 62, 7, 1, '#fff1ce');
      break;
    case 'rompi':
      for (const x of [-16, 16]) kotak(c, x - 5, -115, 10, 65, 2, '#ebf67c');
      for (const y of [-86, -71]) kotak(c, -31, y, 62, 7, 1, '#f5ffe4');
      garis(c, 0, -115, 0, -50, 4, TINTA);
      break;
    case 'lurik':
      for (const x of [-24, -8, 8, 24]) {
        kotak(c, x - 4, -111, 4, 58, 2, '#ffd28a');
        kotak(c, x + 2, -111, 3, 58, 1, TINTA);
      }
      break;
    case 'kawung':
      for (const x of [-14, 14]) for (const y of [-94, -69]) {
        for (const dx of [-1, 1]) for (const dy of [-1, 1])
          lonjong(c, x + dx * 5, y + dy * 5, 6.5, 3.3, '#ffcc79', dx * dy * Math.PI / 4);
        bulat(c, x, y, 2.5, '#fffcdf');
      }
      break;
    case 'bunga':
      for (const [x, y] of [[-14, -91], [13, -82], [-8, -65]]) bunga(c, x, y, 5, '#fff6de');
      break;
    case 'koko':
      kotak(c, -5, -115, 10, 57, 4, BAYANG);
      for (const y of [-99, -84, -69]) bulat(c, 0, y, 2.7, '#71364b');
      bentuk(c, 'M10 -91 H25 V-79 L18 -75 L10 -79Z', BAYANG);
      break;
    case 'jaket':
      bentuk(c, 'M-31 -103 L0 -83 L31 -103 V-93 L0 -73 L-31 -93Z', '#ffe98e');
      garis(c, 0, -110, 0, -51, 4, TINTA);
      break;
    case 'kilat':
      bentuk(c, 'M0 -101 H15 L4 -84 H15 L-9 -58 L-4 -77 H-15Z', '#ffdf43', '#fff8cf', 2);
      break;
  }
  bentuk(c, 'M14 -120 Q25 -54 2 -49 H16 Q31 -49 31 -65 V-105 Q31 -120 14 -120', BAYANG);
}

function lengan(c, d, o, angkat, t) {
  const siku = angkat ? -128 : -85, x = angkat ? 54 : 38;
  const y = angkat ? -162 - Math.sin(t * 9 + o) * 6 : -63;
  c.save(); c.scale(o, 1);
  for (const [tebal, warna] of [[20, TINTA], [14, d.skin]]) {
    c.strokeStyle = warna; c.lineWidth = tebal; c.beginPath();
    c.moveTo(25, -108); c.lineTo(angkat ? 52 : 43, siku); c.lineTo(x, y); c.stroke();
    bulat(c, x, y, tebal * 0.56, warna);
  }
  if (angkat) bulat(c, x - 7, y + 2, 4.5, d.skin);
  const sx = angkat ? 39 : 35, sy = angkat ? -119 : -95;
  garis(c, 24, -107, sx, sy, 26, TINTA);
  garis(c, 24, -107, sx, sy, 20, d.shirt);
  garis(c, sx - 3, sy - 3, sx + 3, sy + 3, 4, KILAU);
  c.restore();
}

function rambut(c, d) {
  const h = d.hair;
  switch (d.style) {
    case 'koki':
      bentuk(c, 'M-32 -13 L-34 -30 C-52 -36 -36 -58 -18 -48 Q0 -65 17 -48 C35 -57 52 -36 34 -30 L32 -13Z', '#fffbe9', TINTA);
      bentuk(c, 'M-33 -26 H33 V-15 H-33Z', '#d4d5e5');
      bentuk(c, 'M-18 -39 L-15 -28 M0 -44 V-28 M18 -39 L15 -28', null, '#d4d5e5', 4);
      return;
    case 'proyek':
      bentuk(c, 'M-39 -16 Q-38 -44 0 -44 Q38 -44 39 -16Z', '#ffaf12', TINTA);
      kotak(c, -8, -47, 16, 32, 5, '#ffe669');
      for (const x of [-20, 20]) garis(c, x, -34, x, -20, 5, '#d47b10');
      kotak(c, -45, -22, 90, 15, 7, TINTA); kotak(c, -42, -19, 84, 9, 5, '#ffd335');
      return;
    case 'headphone':
      bentuk(c, 'M-39 1 Q-40 -43 0 -43 Q40 -43 39 1 L21 -19 Q9 -9 -24 -13Z', h);
      bentuk(c, 'M-42 -2 C-45 -60 45 -60 42 -2', null, TINTA, 10);
      bentuk(c, 'M-42 -2 C-45 -60 45 -60 42 -2', null, '#37cedc', 5);
      for (const o of [-1, 1]) {
        kotak(c, o * 40 - 10, -11, 20, 32, 9, TINTA);
        kotak(c, o * 42 - 5, -7, 10, 24, 5, '#37cedc');
      }
      return;
    case 'blangkon':
      bentuk(c, 'M-38 -4 Q-43 -43 0 -42 Q43 -43 38 -4 L0 -17Z', '#63312c', TINTA);
      bentuk(c, 'M-35 -21 L0 -28 L35 -21 M-34 -12 L0 -20 L34 -12', null, '#ffbd71', 3);
      bentuk(c, 'M-12 -32 L0 -42 L12 -32 L0 -19Z', '#ed9744', TINTA);
      bulat(c, 0, -31, 4, '#fff2ac');
      return;
    case 'baret':
      bentuk(c, 'M-37 0 Q-44 -44 0 -40 Q40 -40 37 0 L25 -14 H-25Z', h);
      bentuk(c, 'M-36 -13 Q-63 -36 -15 -42 Q35 -49 37 -23 L32 -15Z', '#e04956', TINTA);
      garis(c, -4, -43, -7, -48, 5, TINTA);
      bulat(c, 20, -26, 6, '#ffdb6d');
      return;
    case 'visor':
      bentuk(c, 'M-38 -1 Q-41 -44 0 -42 Q41 -44 38 -1 L29 -15 H-29Z', h);
      kotak(c, -39, -26, 78, 13, 6, '#fff7c8');
      bentuk(c, 'M-40 -15 Q0 -23 39 -15 L48 -4 Q0 -11 -42 -6Z', '#0aa794', TINTA);
      return;
    case 'jilbab':
      bentuk(c, 'M-36 -4 Q-35 -42 0 -42 Q35 -42 36 -4 Q27 -25 4 -27 Q-13 -12 -36 -4Z', h);
      bentuk(c, 'M-35 18 Q-9 55 34 34 Q6 67 -32 44Z', h);
      bentuk(c, 'M-30 31 Q-8 49 26 40', null, KILAU, 3);
      bunga(c, 26, 36, 4, '#fff3b3');
      return;
    case 'peci':
      for (const o of [-1, 1]) lonjong(c, o * 33, -12, 5, 12, h, o * 0.2);
      bentuk(c, 'M-36 -15 L-33 -42 Q-32 -50 -24 -50 H24 Q32 -50 33 -42 L36 -15 Q0 -21 -36 -15Z', '#201e37', '#171328');
      bentuk(c, 'M-29 -29 L-27 -43 H15 Q-17 -41 -29 -29', '#45415a');
      bentuk(c, 'M-33 -21 Q0 -26 33 -21', null, '#e3a746', 3);
      return;
    case 'botak':
      for (const o of [-1, 1]) lonjong(c, o * 34, -8, 5, 11, h, o * 0.27);
      lonjong(c, -13, -24, 9, 4, KILAU, -0.4);
      return;
    case 'topi':
    case 'helm': {
      const helm = d.style === 'helm', warna = helm ? '#13ac75' : h;
      bentuk(c, 'M-40 -7 Q-39 -46 0 -46 Q39 -46 40 -7Z', warna, TINTA);
      if (helm) {
        for (const o of [-1, 1]) kotak(c, o * 37 - 7, -16, 14, 35, 7, TINTA);
        bentuk(c, 'M-5 -45 H5 L8 -12 H-8Z', '#fff5cf');
      } else {
        bulat(c, 0, -46, 4, TINTA);
        bulat(c, 0, -30, 10, '#fff4cc');
        bulat(c, 0, -30, 5, warna);
      }
      bentuk(c, 'M-41 -13 Q-8 -21 36 -14 Q51 -11 47 -5 Q45 -2 31 -5 Q-5 -12 -41 -5Z', warna, TINTA);
      bentuk(c, 'M-31 -22 Q-28 -33 -17 -36', null, KILAU, 5);
      return;
    }
    case 'pancing':
      bentuk(c, 'M-33 -18 L-28 -40 Q-27 -47 0 -45 Q27 -47 28 -40 L33 -18Z', '#ffbb30', TINTA);
      kotak(c, -32, -28, 64, 10, 2, '#bb4d32');
      bentuk(c, 'M-32 -20 Q0 -24 32 -20 L47 -6 Q52 2 37 -2 Q0 -17 -37 -2 Q-52 2 -47 -6Z', '#ffcf46', TINTA);
      return;
    case 'caping':
      bentuk(c, 'M-56 -11 L-5 -48 Q0 -52 5 -48 L56 -11Z', '#f8b13e', TINTA);
      bentuk(c, 'M-38 -13 L0 -49 L30 -11Z', '#ffda71');
      bentuk(c, 'M-56 -10 Q0 -22 56 -10', null, '#71373a', 6);
      return;
    case 'kupluk':
      bulat(c, 1, -45, 9, TINTA); bulat(c, 1, -45, 6, '#ffc546');
      bentuk(c, 'M-36 -16 Q-33 -44 0 -43 Q33 -44 36 -16Z', '#aa3957', TINTA);
      kotak(c, -40, -28, 80, 19, 8, TINTA); kotak(c, -37, -25, 74, 13, 5, '#e93563');
      for (let x = -28; x < 36; x += 10) garis(c, x, -22, x, -15, 3, BAYANG);
      kotak(c, 15, -23, 13, 9, 2, '#ffda74');
      return;
    case 'ikal':
    case 'bandana':
      for (const [x, y, r] of [[-30,-16,12], [-21,-27,15], [-6,-33,14], [10,-31,16], [24,-25,13], [33,-14,10]]) bulat(c, x, y, r, h);
      bentuk(c, 'M-29 -30 Q-25 -38 -18 -36 M-13 -39 Q-8 -45 0 -40', null, KILAU, 4);
      if (d.style === 'bandana') bentuk(c, 'M-38 -18 Q0 -27 38 -18 L38 -8 Q0 -17 -38 -8Z', '#ffda43');
      return;
    case 'pita':
    case 'cepol':
    case 'bob':
      bentuk(c, 'M-39 3 Q-44 -43 0 -43 Q44 -43 39 3 L29 -15 H13 L7 -23 L7 -14 H-28Z', h);
      if (d.style === 'pita') {
        bentuk(c, 'M18 -33 Q-8 -59 -6 -32 Q-6 -17 18 -29 Q45 -12 40 -36 Q36 -51 18 -33Z', '#ff395b', TINTA);
        bulat(c, 17, -31, 6, '#ffda54');
      }
      break;
    case 'kuncir':
    case 'kepang':
      bentuk(c, 'M-38 0 Q-43 -43 0 -43 Q43 -43 38 0 Q13 -7 4 -25 Q-6 -10 -38 0Z', h);
      for (const o of [-1, 1]) bunga(c, o * 36, -13, 4.6, d.style === 'kepang' ? '#ffcd3a' : '#ff466a');
      break;
    case 'sanggul':
    case 'panjang':
    case 'belah':
      bentuk(c, 'M-38 1 Q-44 -37 -14 -37 Q-6 -46 16 -40 Q43 -34 37 1 L17 -23 Q5 -11 -22 -15Z', h);
      if (d.style === 'panjang') garis(c, 20, -23, 29, -15, 6, '#ffcd3a');
      if (d.style === 'sanggul') bunga(c, 28, -26, 5.5, '#f34d6c');
      break;
    default:
      bentuk(c, 'M-37 0 Q-44 -20 -29 -32 L-36 -39 Q-23 -39 -17 -36 Q-11 -44 10 -45 L6 -39 Q43 -41 37 0 L26 -19 L10 -14 L13 -21 Q-1 -12 -24 -16Z', h);
      if (d.style === 'ikat') {
        kotak(c, -39, -24, 78, 13, 5, '#fff7df');
        kotak(c, -39, -24, 78, 7, 4, '#e23140');
        bulat(c, -37, -18, 7, '#e23140');
      }
  }
  bentuk(c, 'M-24 -25 Q-20 -30 -12 -31', null, KILAU, 4);
}

function ekspresi(c, d, mood, look, tutup) {
  const kumis = d.kumis || d.style === 'peci', senang = mood > 0.87;
  c.translate(look * 3, 0);
  for (const o of [-1, 1]) {
    const x = o * 14, iris = x + look * 2;
    if (mood > 0.55) lonjong(c, o * 23, 12, 7, 4.5, 'rgba(248,79,76,.49)');
    if (d.glasses) {
      bulat(c, x, 2, 12.7, TINTA);
      bulat(c, x, 2, 9.5, d.skin);
      bulat(c, x, 2, 9.5, 'rgba(255,242,228,.22)');
    }
    if (tutup) garis(c, iris - 4, 2, iris + 4, 2, 3.6, TINTA);
    else {
      lonjong(c, iris, 1, 5.2, 6.6, '#211428');
      bulat(c, iris - 1.5, -1.6, 1.9, '#fff6db');
    }
    const y = d.glasses ? -14 : -10;
    if (mood < 0.4) garis(c, o * 20, y - 3, o * 9, y + 4, 3.5, TINTA);
    else {
      c.strokeStyle = TINTA; c.lineWidth = 3; c.beginPath(); c.moveTo(o * 19, y);
      c.quadraticCurveTo(o * 14, y - 4, o * 9, y); c.stroke();
    }
  }
  if (d.glasses) garis(c, -3, 1, 3, 1, 3.5, TINTA);
  c.translate(0, kumis ? 5 : 0);
  if (senang) {
    bentuk(c, 'M-11 15 Q0 18 11 15 C10 30 -10 30 -11 15Z', '#471830', TINTA, 2.5);
    bentuk(c, 'M-6 23 Q0 18 6 23 Q0 28 -6 23', '#ff7783');
  } else {
    c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.moveTo(-9, 18);
    c.quadraticCurveTo(0, 18 + (mood - 0.43) * 23, 9, 18); c.stroke();
  }
  if (kumis) bentuk(c, 'M0 6 Q12 3 20 14 Q6 17 0 12 Q-6 17 -20 14 Q-12 3 0 6Z', d.hair);
}

/** Orang menghadap depan. (x, y) = telapak kaki, tinggi sekitar 200 x s. mood: 0 marah sampai 1 senang. */
function orang(c, x, y, s, who, { mood = 0.8, t = 0, arms = 0, legs = true, look = 0, shadow = true } = {}) {
  const d = typeof who === 'number' ? WARGA[who % WARGA.length] : who, w = d.wide || 1;
  const bob = Math.sin(t * 3 + x * 0.05) * 1.2, h = d.hair;
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
  if (legs && shadow) lonjong(c, 0, 0, 46 * w, 9, 'rgba(30,16,60,.25)');
  if (legs) kaki(c, d, w);
  c.translate(0, bob);
  if (d.style === 'jilbab') bentuk(c, 'M-43 -151 Q-58 -76 -36 -74 H36 Q58 -76 43 -151Z', h, TINTA);
  if (d.style === 'panjang' || d.style === 'bob') kotak(c, -43, -182, 86, d.style === 'bob' ? 62 : 102, 21, h);
  c.save(); c.scale(w, 1);
  for (const o of [-1, 1]) lengan(c, d, o, arms > 0.5, t);
  baju(c, d);
  c.restore();
  c.translate(0, -156);
  kepala(c, d, mood, look, t > 0 && Math.sin(t * 1.6 + x) > 0.994);
  c.restore();
}

// Titik pusat wajah. Ulur Tarik memakai kepala yang sama pada pose menarik benang.
function kepala(c, d, mood, look, tutup) {
  const h = d.hair;
  c.save();
  if (d.style === 'cepol') for (const o of [-1, 1]) {
    bulat(c, o * 33, -31, 16, h);
    garis(c, o * 22, -35, o * 34, -21, 5, '#ff9ab3');
  }
  if (d.style === 'sanggul') { bulat(c, 0, -39, 16, h); kotak(c, -16, -42, 32, 5, 2, '#fdba3a'); }
  if (d.style === 'jilbab') {
    bulat(c, 0, -1, 45, TINTA); bulat(c, 0, -1, 42, h);
    c.scale(0.9, 0.9);
  } else for (const o of [-1, 1]) {
    if (d.style === 'kuncir') lonjong(c, o * 43, -2, 11, 19, h, -o * 0.36);
    if (d.style === 'kepang') {
      for (let i = 0; i < 5; i++) bulat(c, o * (39 + (i % 2) * 3), i * 11, 10 - i * 0.6, h);
      bulat(c, o * 39, 43, 5, '#ffcd3a');
    }
    bulat(c, o * 36, 5, 10, TINTA); bulat(c, o * 36, 5, 7, d.skin);
    bulat(c, o * 37, 6, 3.6, BAYANG);
  }
  bulat(c, 0, 0, 39, TINTA); bulat(c, 0, 0, 36, d.skin);
  bentuk(c, 'M23 -27 A36 36 0 0 1 -27 23 Q8 46 28 11 Q36 -7 23 -27', BAYANG);
  rambut(c, d);
  ekspresi(c, d, mood, look, tutup);
  c.restore();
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
root.Kampung = { TAU, rgb, mix, mix2, along, ease, SKY, FLOOR, WARGA, house, palm, town, cloud, tulis, kotak, bulat, lonjong, baju, kepala, orang, wajah, Panggung };
})(globalThis);
