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
    } else if (root.Kampung.hewan) { // penghuni atap
      const kucing = extra < 0.82; c.save();
      if (kucing) root.Kampung.hewan(c, 'kucing', x + w * 0.5, ridge - 4, 0.42, { aksi: extra < 0.72 ? '' : 'tidur', warna: night || extra < 0.68 ? 'hitam' : 'oren', bayang: false });
      else if (!night) for (const k of [0, 1]) root.Kampung.hewan(c, 'burung', x + w * (0.42 + k * 0.16), ridge - 4, 0.5, { arah: k ? -1 : 1, warna: k ? '#e2564d' : '#3d78b8', bayang: false });
      c.restore();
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
  { shirt: '#71b871', skin: '#b86e3f', hair: '#322035', style: 'rimba', motif: 'kamera', pants: '#5f4334' },
  { shirt: '#ef7038', skin: '#915133', hair: '#272036', style: 'kurir', motif: 'tas', pants: '#1f405c' },
  { shirt: '#ffd47b', skin: '#c38457', hair: '#3b2030', style: 'anggrek', motif: 'kebaya', pants: '#934057' },
  { shirt: '#196e87', skin: '#92573a', hair: '#2b1921', style: 'sepeda', motif: 'balap', wide: 1.08 },
  { shirt: '#eda652', skin: '#9d6440', hair: '#34212a', style: 'pensil', motif: 'cat', pants: '#174761' },
  { shirt: '#fe6255', skin: '#d38a53', hair: '#321c2a', style: 'jambul', motif: 'bola', pants: '#0b6156' },
  { shirt: '#6e569c', skin: '#b57044', hair: '#e7b438', style: 'jilbab', glasses: true, motif: 'tas', pants: '#533266' },
  { shirt: '#ebf3d3', skin: '#8f5233', hair: '#211824', style: 'tanjak', motif: 'beskap', wide: 1.13 },
  { shirt: '#ff858e', skin: '#97583a', hair: '#311b2b', style: 'bando', motif: 'kamera' },
  { shirt: '#36967d', skin: '#c78451', hair: '#50372f', style: 'pelaut', motif: 'kelasi', kumis: true },
  { shirt: '#b054b5', skin: '#a05a36', hair: '#391f2e', style: 'kepang', motif: 'bunga', hias: 'bunga', pants: '#2a3858' },
  { shirt: '#309a91', skin: '#86492f', hair: '#2c1c22', style: 'ikal', motif: 'jaket', glasses: true, pants: '#5a3058' },
  { shirt: '#e95d37', skin: '#c37c4e', hair: '#372432', style: 'caping', motif: 'overall', hias: 'selendang', pants: '#194952' },
  { shirt: '#2373b2', skin: '#e8a776', hair: '#42262c', style: 'bob', motif: 'kelasi', hias: 'bintang', pants: '#694236' },
  { shirt: '#367e60', skin: '#8b5035', hair: '#312432', style: 'blangkon', motif: 'beskap', kumis: true, pants: '#2a3858' },
  { shirt: '#f2ab3f', skin: '#b87745', hair: '#843e82', style: 'jilbab', motif: 'kebaya', hias: 'bunga', pants: '#5a3058' },
  { shirt: '#e63754', skin: '#c57f49', hair: '#321b26', style: 'cepak', motif: 'bola', hias: 'ikat', pants: '#194952' },
  { shirt: '#6f40ad', skin: '#8a4f39', hair: '#331f24', style: 'kuncir', motif: 'kamera', hias: 'pita', pants: '#694236' },
  { shirt: '#147c98', skin: '#b97847', hair: '#282130', style: 'belah', motif: 'lurik', hias: 'headset', pants: '#2a3858' },
  { shirt: '#ff8154', skin: '#e3a571', hair: '#332128', style: 'cepol', motif: 'cat', hias: 'bintang', pants: '#5a3058' },
  { shirt: '#824fb3', skin: '#925132', hair: '#267580', style: 'kupluk', motif: 'tas', hias: 'selendang', pants: '#194952' },
  { shirt: '#40c0aa', skin: '#b6724d', hair: '#452636', style: 'panjang', motif: 'garis', hias: 'bunga', pants: '#694236' },
  { shirt: '#e7d285', skin: '#8f5432', hair: '#302830', style: 'peci', motif: 'koko', glasses: true, pants: '#2a3858' },
  { shirt: '#34a76d', skin: '#ca8356', hair: '#b1392f', style: 'topi', motif: 'rompi', hias: 'selendang', pants: '#5a3058' },
  { shirt: '#ef657a', skin: '#945238', hair: '#157579', style: 'jilbab', motif: 'celemek', hias: 'bintang', pants: '#194952' },
  { shirt: '#245ab1', skin: '#b9774d', hair: '#2e1f20', style: 'jambul', motif: 'balap', hias: 'ikat', pants: '#694236' },
  { shirt: '#ac344d', skin: '#c88255', hair: '#282032', style: 'sanggul', motif: 'kawung', hias: 'bunga', pants: '#2a3858' },
  { shirt: '#f5b632', skin: '#9e5d3a', hair: '#2e2021', style: 'cepak', motif: 'kilat', hias: 'headset', pants: '#5a3058' },
  { shirt: '#268496', skin: '#e1a36a', hair: '#35252f', style: 'kepang', motif: 'tas', hias: 'pita', pants: '#194952' },
  { shirt: '#4274ab', skin: '#985334', hair: '#312333', style: 'ikal', motif: 'kelasi', hias: 'ikat', pants: '#694236' },
];
const namaWarga = 'Rani Bayu Ical Nisa Pak-Budi Maya Doni Amel Bu-Sri Pak-Darto Abah Nina Yudi Bagas Sari Dini Yana Wawan Murni Anto Dodo Vina Dika Lilis Raka Joko Rina Wati Rudi Mbah-Seno Hana Adit Ayu Gilang Intan Damar Imah Agung Icha Pak-Jaya Wulan Tio Nanda Arum Yanto Putri Tegar Tuti Ujang Dewi Jati Nala Reza Kiki Jihan Ali Tari Niko Lisa Kunto'.split(' ').map(n => n.replace('-', ' '));
/** Bentuk tubuh. kaki, badan, lebar, kepala = pengali ukuran; tinggi kepala ikut berubah. */
const BIASA = { kaki: 1, badan: 1, lebar: 1, kepala: 1 };
const TUBUH = {
  bocah: { kaki: 0.7, badan: 0.84, lebar: 0.9, kepala: 1.03 },
  jangkung: { kaki: 1.2, badan: 1.07, lebar: 0.93, kepala: 0.96 },
  gempal: { kaki: 0.86, badan: 0.97, lebar: 1.1, kepala: 1.02, perut: true },
  sepuh: { kaki: 0.8, badan: 0.92, lebar: 0.98, kepala: 1, bungkuk: true },
};
// Urutannya sama dengan WARGA: tubuh, ciri wajah, lalu barang bawaan (gambarnya di hewan.js).
const SOSOK = `biasa plester layangan, bocah ompong celengan, gempal nasi kerupuk, biasa lentik buku, sepuh keriput tongkat,
jangkung lentik ukulele, bocah plester gasing, biasa lentik esteh, sepuh keriput kipas, gempal alis sapu,
sepuh jenggot ikan, biasa bintik buku, bocah ompong kudalumping, biasa lentik gulali, biasa alis senter,
gempal nasi radio, jangkung alis cangkul, gempal bedak sayur, jangkung alis merpati, bocah bintik balon,
gempal alis jagung, biasa plester senter, jangkung bintik radio, bocah lentik gasing, jangkung alis wayang,
bocah ompong balon, biasa lentik kipas, biasa bintik angklung, bocah nasi esteh, sepuh keriput suling,
jangkung bintik senter, biasa alis surat, biasa bedak payung, biasa nasi esteh, bocah bintik buku,
jangkung plester bendera, biasa lentik sayur, jangkung jenggot wayang, biasa lentik gulali, gempal jenggot ikan,
bocah ompong bendera, biasa bintik merpati, biasa nasi cangkul, biasa lentik angklung, gempal alis suling,
jangkung bedak payung, biasa plester gasing, bocah lentik layangan, jangkung bintik ukulele, biasa bintik jagung,
biasa alis merpati, jangkung lentik esteh, biasa alis buku, bocah ompong kudalumping, biasa bedak sayur,
jangkung plester layangan, biasa lentik kipas, gempal nasi jagung, bocah bintik celengan, biasa plester ikan`.split(',').map(b => b.trim().split(' '));
WARGA.forEach((d, i) => { [d.tubuh, d.ciri, d.barang] = SOSOK[i]; });
// Urutannya sama dengan WARGA: bawahan lalu alas kaki. Siluet bawah membedakan warga walau wajahnya kecil.
const PAKAIAN = `celana sandal, rok sepatu, celana nyeker, gamis selop, sarung sandal, panjang sepatu, celana nyeker, rokpanjang sandal, jarik selop, sarung sandal,
celana sandal, rok sepatu, celana nyeker, panjang sepatu, panjang sepatu, celana sandal, panjang bot, jarik sandal, panjang sepatu, training sepatu,
panjang sepatu, panjang bot, panjang sepatu, rok sandal, jarik selop, rok sepatu, gamis selop, panjang sepatu, training sepatu, sarung sandal,
celana bot, panjang sepatu, jarik selop, training sepatu, celana sandal, celana sepatu, rokpanjang sepatu, sarung selop, rok sandal, panjang bot,
rok nyeker, panjang sepatu, panjang bot, rok sepatu, jarik selop, rokpanjang selop, celana sandal, rok sepatu, panjang sandal, celana sepatu,
panjang bot, rok sandal, sarung sandal, celana nyeker, gamis sandal, training sepatu, jarik selop, celana sandal, rok sandal, celana nyeker`.split(',').map(b => b.trim().split(' '));
// Urutannya sama dengan WARGA: rahang, mata, hidung, lalu teman setia kalau ada (gambarnya di hewan.js).
const RUPA = `lancip bulat kecil, tembem bulat kecil, kotak titik lebar, lonjong titik kecil, lonjong sayu besar, lancip bulat mancung, bulat titik kecil, tembem titik kecil, tembem sayu besar, kotak sayu besar,
lonjong sipit besar, tembem bulat kecil, bulat bulat lebar, lancip titik kecil, lonjong sipit mancung, tembem titik lebar, kotak sipit mancung anakayam, bulat titik lebar, kotak titik besar, tembem bulat lebar,
tembem sayu besar, kotak titik mancung, lancip bulat mancung, tembem titik lebar, lonjong sayu mancung, bulat bulat kecil, lonjong bulat mancung bayi, kotak titik lebar, bulat titik lebar, kotak sayu besar burung,
lancip titik mancung, lonjong sayu lebar, lancip sayu kecil, kotak titik besar, tembem bulat kecil, lonjong bulat mancung bilah, tembem titik mancung, lonjong sipit besar, bulat titik kecil, lonjong sayu lebar,
tembem bulat lebar, lonjong bulat besar kucing, lancip titik lebar, lancip titik kecil, kotak sipit besar, tembem bulat mancung, lancip bulat lebar, bulat titik lebar, lonjong titik mancung, lancip sipit kecil dengar,
kotak bulat besar, lonjong sayu kecil bayi, kotak bulat lebar, tembem titik lebar, lancip bulat kecil, lancip sipit mancung, tembem bulat kecil, kotak bulat lebar, lonjong titik kecil, kotak sayu besar`.split(',').map(b => b.trim().split(' '));
WARGA.forEach((d, i) => { [d.rahang, d.mata, d.hidung, d.teman] = RUPA[i]; });
const CELANA = ['#3a5f9e', '#7a3f63', '#3f6b57', '#7a4a33', '#a3423f', '#2f3f70'];
WARGA.forEach((d, i) => { [d.bawah, d.alas] = PAKAIAN[i]; d.pants ??= CELANA[i % CELANA.length]; });
// Pertahankan hasil pemetaan lama untuk dua dari tiap tiga kelompok nama tamu.
function wajah(nama) {
  const kode = [...nama].reduce((a, h) => (a * 37 + h.codePointAt(0)) >>> 0, 7);
  if (Math.floor(kode / 120) % 3 === 2) return 40 + kode % 20;
  return Math.floor(kode / 30) % 4 === 3 ? 30 + kode % 10 : kode % 30;
}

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

/** Kain yang menutup lutut dan jatuh sampai mata kaki. */
const KAIN = new Set(['sarung', 'jarik', 'gamis', 'rokpanjang', 'rok']);
/** Alas kaki. Titik nol = tumit di tanah, sudah termasuk kemiringan saat melangkah. */
function alasKaki(c, d, kain) {
  const sol = d.sol || '#f6c343';
  switch (d.alas) {
    case 'sandal':
    case 'nyeker':
      kotak(c, -14, -13, 28, 16, 8, TINTA);
      if (d.alas === 'sandal') kotak(c, -14, -4, 28, 6, 3, sol);
      kotak(c, -11, -11, 22, d.alas === 'sandal' ? 8 : 11, 5, d.skin);
      if (d.alas === 'sandal') bentuk(c, 'M-10 -4 L0 -11 L10 -4', null, '#ef3f6b', 4);
      else for (const x of [-5, 0, 5]) garis(c, x, -4, x, -1, 2, BAYANG);
      return;
    case 'bot':
      kotak(c, -14, -29, 28, 32, 8, TINTA); kotak(c, -16, -14, 32, 17, 8, TINTA);
      kotak(c, -11, -26, 22, 24, 6, '#ffc93c'); kotak(c, -13, -11, 26, 11, 6, '#ffc93c');
      kotak(c, -11, -26, 22, 5, 2, '#fff0b3'); kotak(c, -13, -3, 26, 3, 1.5, '#a8632a');
      return;
    case 'selop':
      kotak(c, -14, -12, 28, 15, 7, TINTA); kotak(c, -11, -9, 22, 6, 4, d.skin);
      kotak(c, -12, -7, 24, 8, 4, mix2(kain)); bulat(c, 0, -4, 2.6, '#ffd667');
      return;
    default:
      kotak(c, -15, -14, 30, 17, 8, TINTA);
      kotak(c, -12, -11, 24, 11, 6, '#fff5d6');
      kotak(c, -12, -13, 24, 9, 5, kain);
  }
}
/** Rok, sarung, dan jarik. Bagian bawahnya terangkat dan melebar saat kaki melangkah. */
function kainBawah(c, d, w, gerak, condong) {
  const jenis = d.bawah || 'sarung', kain = jenis === 'gamis' ? d.shirt : d.pants || '#253568';
  c.save(); c.translate(0, -60);
  c.transform(w * (1 + gerak * 0.14), 0, condong, 1 - gerak * (jenis === 'rok' ? 0.12 : 0.24), 0, 0); c.translate(0, 60);
  if (jenis === 'rok') {
    bentuk(c, 'M-29 -62 H29 L45 -30 Q23 -22 0 -24 Q-23 -22 -45 -30Z', kain, TINTA, 6);
    bentuk(c, 'M-15 -57 L-22 -29 M0 -57 V-28 M15 -57 L22 -29', null, BAYANG, 4);
    bentuk(c, 'M-40 -34 Q-21 -27 0 -29 Q21 -27 40 -34', null, KILAU, 4);
  } else if (jenis === 'gamis' || jenis === 'rokpanjang') {
    bentuk(c, 'M-30 -62 H30 Q36 -34 45 -13 Q22 -4 0 -6 Q-22 -4 -45 -13 Q-36 -34 -30 -62Z', kain, TINTA, 6);
    bentuk(c, 'M-12 -57 Q-16 -34 -21 -11 M10 -57 Q13 -34 19 -11', null, BAYANG, 5);
    if (jenis === 'gamis') {
      bentuk(c, 'M-40 -19 Q-20 -11 0 -13 Q20 -11 40 -19', null, '#ffe08a', 4);
      for (const x of [-28, -9, 10, 28]) bulat(c, x, -24 + Math.abs(x) * -0.06, 2.6, '#fff6de');
    } else bentuk(c, 'M-38 -24 Q-20 -17 0 -19 Q20 -17 38 -24', null, KILAU, 4);
  } else {
    const jarik = jenis === 'jarik';
    bentuk(c, jarik ? 'M-31 -62 H31 Q36 -38 28 -11 Q0 -5 -28 -11 Q-36 -38 -31 -62Z' : 'M-33 -62 H33 Q38 -36 35 -12 Q0 -5 -35 -12 Q-38 -36 -33 -62Z', kain, TINTA, 6);
    if (jarik) { // batik dengan wiru di depan
      for (const [x, y] of [[-20, -48], [-21, -28], [16, -50], [18, -30], [-4, -38]]) {
        for (const a of [-1, 1]) lonjong(c, x + a * 3.4, y, 4.4, 2.4, '#f2c068', a * 0.8);
        bulat(c, x, y, 1.6, '#fff3cf');
      }
      bentuk(c, 'M2 -59 L9 -10 M8 -59 L16 -10', null, '#f2c068', 2.6); bentuk(c, 'M5 -59 L12 -10', null, BAYANG, 3);
    } else { // sarung kotak-kotak
      for (const x of [-20, 0, 20]) garis(c, x, -58, x * 1.08, -11, 5, BAYANG);
      for (const y of [-44, -24]) { garis(c, -32, y, 32, y, 6, 'rgba(255,239,196,.34)'); garis(c, -32, y, 32, y, 2, '#ffd98c'); }
      for (const x of [-10, 10]) garis(c, x, -58, x * 1.08, -10, 2, '#ffd98c');
    }
  }
  c.restore();
}
function kaki(c, d, w, pose, langkah, lompat) {
  const kain = d.pants || '#253568', bawah = d.bawah || (d.style === 'peci' ? 'sarung' : 'celana');
  const rok = KAIN.has(bawah), panjang = bawah === 'panjang' || bawah === 'training';
  for (const o of [-1, 1]) {
    // Lutut terangkat saat melangkah, kaki tumpuan tetap menyentuh tanah.
    const tekuk = pose === 'engklek' ? (1 + o * langkah) / 2 : pose === 'lari' ? Math.max(0, o * langkah) : 0;
    const renggang = pose === 'jaga' ? 0.27 : pose === 'lari' ? 0.24 * Math.abs(langkah) : 0;
    c.save();
    c.translate(o * 14 * w, -55);
    c.rotate(-o * (renggang + tekuk * 0.39 + lompat * 0.12));
    c.scale(1, 1 - tekuk * 0.22 - lompat * 0.1);
    c.translate(-o * 14 * w, 55);
    const x = o * 16 * w;
    c.save(); c.translate(x, -32); c.rotate(-o * tekuk * 0.91);
    if (d.teman === 'bilah' && o > 0) { // kaki palsu lari: soket lalu bilah melengkung
      bentuk(c, 'M1 13 Q-9 17 -6 24 Q-3 30 13 30', null, TINTA, 14); bentuk(c, 'M1 13 Q-9 17 -6 24 Q-3 30 13 30', null, '#37cedc', 8);
      kotak(c, -12, -9, 24, 24, 7, TINTA); kotak(c, -9, -6, 18, 18, 5, '#ffcf35');
      c.restore();
      if (!rok) { kotak(c, x - 15 * w, -61, 30 * w, 36, 6, TINTA); kotak(c, x - 12 * w, -58, 24 * w, 30, 4, kain); kotak(c, x - 12 * w, -34, 24 * w, 4, 1, KILAU); }
      c.restore(); continue;
    }
    garis(c, 0, -6, 0, 23, 18, TINTA);
    garis(c, 0, -6, 0, 23, 13, d.skin);
    if (panjang && d.alas === 'bot') { garis(c, 0, -4, 0, 9, 27, TINTA); garis(c, 0, -4, 0, 9, 21, kain); } // celana masuk ke bot
    c.save(); c.translate(o * 4, 32); c.rotate(o * tekuk * 0.6); alasKaki(c, d, kain); c.restore();
    if (panjang && d.alas !== 'bot') {
      kotak(c, -13, -12, 26, 34, 6, TINTA); kotak(c, -10, -12, 20, 31, 4, kain);
      if (bawah === 'training') kotak(c, o > 0 ? 4 : -8, -12, 4, 31, 1, '#fff6de');
      else kotak(c, -10, 14, 20, 5, 2, KILAU);
    }
    c.restore();
    if (!rok) {
      kotak(c, x - 15 * w, -61, 30 * w, 36, 6, TINTA);
      kotak(c, x - 12 * w, -58, 24 * w, panjang ? 33 : 30, 4, kain);
      if (!panjang) kotak(c, x - 12 * w, -34, 24 * w, 4, 1, KILAU);
      if (bawah === 'training') kotak(c, x + (o > 0 ? 5 * w : -9 * w), -58, 4, 33, 1, '#fff6de');
    }
    c.restore();
  }
  if (rok) kainBawah(c, d.bawah ? d : { ...d, bawah }, w, Math.min(1, (pose === 'engklek' ? 0.55 : pose === 'jaga' ? 0.7 : 0) + (pose === 'lari' ? Math.abs(langkah) : 0) + lompat * 0.8), pose === 'lari' ? langkah * 0.1 : 0);
}
/** Duduk jongkok: lutut di samping badan, telapak tetap di tanah. */
function jongkok(c, d, w) {
  const bawah = d.bawah || (d.style === 'peci' ? 'sarung' : 'celana'), rok = KAIN.has(bawah), kain = bawah === 'gamis' ? d.shirt : d.pants || '#253568';
  for (const o of [-1, 1]) {
    garis(c, o * 33 * w, -28, o * 25 * w, -8, 19, TINTA); garis(c, o * 33 * w, -28, o * 25 * w, -8, 13, bawah === 'panjang' || bawah === 'training' ? kain : d.skin);
    c.save(); c.translate(o * 27 * w, 0); alasKaki(c, d, kain); c.restore();
    garis(c, o * 12 * w, -20, o * 32 * w, -31, 31, TINTA); garis(c, o * 12 * w, -20, o * 32 * w, -31, 25, kain);
  }
  if (rok) { c.save(); c.scale(w, 1); bentuk(c, 'M-34 -40 H34 Q44 -24 30 -12 Q0 -4 -30 -12 Q-44 -24 -34 -40Z', kain, TINTA, 6); c.restore(); }
}

const busana = (i, kostum) => kostum ? BUSANA[kostum]?.[i] ?? WARGA[i] : WARGA[i];
const BUSANA = [null,
  { motif: 'kilat', hias: 'ikat', shirt: '#1561bf', pants: '#202557' },
  { motif: 'kamera', hias: 'headset', shirt: '#0e876f', pants: '#532c58' },
  { motif: 'balap', hias: 'bintang', shirt: '#ca1551', pants: '#3b257c' },
].map(pola => pola && WARGA.map(d => ({ ...d, ...pola })));

function baju(c, d, perut = false) {
  const kain = d.pants || '#23335c';
  kotak(c, -34, -122, 68, 76, 18, TINTA);
  if (perut) { lonjong(c, 0, -73, 42, 29, TINTA); lonjong(c, 0, -73, 39, 26, d.shirt); }
  kotak(c, -31, -120, 62, 71, 15, d.shirt);
  bentuk(c, 'M-17 -117 Q0 -90 17 -117', null, BAYANG, 6);
  switch (d.motif) {
    case 'kamera':
      for (const o of [-1, 1]) garis(c, o * 21, -114, o * 14, -84, 5, TINTA);
      kotak(c, -10, -97, 20, 9, 3, TINTA);
      kotak(c, -25, -92, 50, 34, 6, TINTA);
      kotak(c, -22, -89, 44, 10, 3, '#dbe5e3');
      bulat(c, 0, -74, 13, '#697697'); bulat(c, 0, -74, 9, '#141834');
      bulat(c, -3, -77, 3, '#8deded'); bulat(c, 17, -84, 3, '#ff7048');
      break;
    case 'tas':
      garis(c, 24, -112, -22, -65, 10, '#582e32');
      kotak(c, -32, -84, 42, 36, 6, '#582e32');
      kotak(c, -29, -81, 36, 30, 4, '#b95d35');
      kotak(c, -29, -81, 36, 14, 4, '#ffb745');
      kotak(c, -14, -72, 7, 11, 2, '#fff4be');
      break;
    case 'kebaya':
      bentuk(c, 'M-23 -114 Q-13 -99 0 -92 Q13 -99 23 -114 M0 -92 V-49', null, '#ad3454', 7);
      for (const y of [-91, -74, -57]) bunga(c, 0, y, 4, '#fff6d1');
      break;
    case 'balap':
      bentuk(c, 'M-31 -80 L31 -109 V-86 L-31 -57Z', '#a6ea4b');
      bentuk(c, 'M-31 -80 L31 -109 V-102 L-31 -73Z', '#fff');
      break;
    case 'cat':
      kotak(c, -23, -100, 46, 51, 6, '#21496f');
      for (const [x, y, warna] of [[-10, -86, '#ff5d75'], [10, -68, '#ffce49'], [11, -91, '#99e6ce']]) {
        bulat(c, x, y, 6, warna); bulat(c, x - 6, y + 8, 2.5, warna);
      }
      break;
    case 'bola':
      bulat(c, 0, -80, 19, '#fff3cf');
      bentuk(c, 'M0 -89 L9 -82 L6 -73 H-6 L-9 -82Z M-6 -98 H6 L0 -93Z M-17 -76 L-15 -86 L-11 -80Z M17 -76 L15 -86 L11 -80Z M-10 -65 L-5 -70 L-2 -62Z M10 -65 L5 -70 L2 -62Z', TINTA);
      break;
    case 'beskap':
      bentuk(c, 'M-18 -114 L9 -98 V-50', null, '#9c572c', 4);
      for (const y of [-93, -77, -61]) bulat(c, 16, y, 4, '#dc8d28');
      kotak(c, -25, -88, 21, 5, 2, '#8d463e');
      break;
    case 'kelasi':
      bentuk(c, 'M-28 -115 L0 -88 L28 -115 V-99 L0 -75 L-28 -99Z', '#fffde7');
      bentuk(c, 'M0 -84 L-13 -59 L0 -64 L13 -59Z', '#ee4348');
      break;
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

// Gaya tangan: siku lalu telapak. Sisi kiri dicerminkan, jadi x selalu dihitung menjauhi badan.
const GAYA = {
  dada: (o, t) => o > 0 ? [52, -126, 66 + Math.sin(t * 8) * 9, -163] : null,
  tepuk: (o, t) => [47, -80, 9 + 13 * Math.abs(Math.sin(t * 8)), -92],
  joget: (o, t) => { const a = Math.sin(t * 6 || 0.9) * o; return [53, -102 - a * 15, 64 - a * 5, -113 - a * 42]; },
  pinggang: () => [61, -87, 33, -65],
  dagu: o => o > 0 ? [45, -76, 15, -113] : [45, -74, 4, -72],
  tunjuk: o => o > 0 ? [56, -106, 88, -119] : null,
  pegang: () => [55, -92, 50, -100],
  pancing: o => o > 0 ? [49, -88, 45, -112] : [40, -76, -17, -99],
  lapor: o => o > 0 ? [57, -118, 31, -169] : null,
  angkat: o => o > 0 ? [53, -84, 60, -113] : null,
  tanah: o => o > 0 ? [52, -88, 58, -98] : null,
  jinjing: o => o > 0 ? [49, -86, 55, -72] : null,
  dekap: () => [47, -75, 19, -70],
};
GAYA.tiup = o => o > 0 ? [48, -84, 25, -92] : [40, -80, -11, -106];
GAYA.tunggang = o => o > 0 ? [47, -82, 25, -72] : [46, -80, 2, -68];
GAYA.jongkok = () => [47, -79, 33, -57];
GAYA.dorong = (o, t) => [o > 0 ? 50 : -2, -86, (o > 0 ? 74 : -54) + Math.sin(t * 7) * 1.5, -83];
GAYA.pikul = (o, t) => o > 0 ? [52, -118, 38, -134 + Math.sin(t * 7) * 2] : null;
/** Gaya yang tangannya melintas di depan badan. */
const DEPAN = new Set(['tepuk', 'pinggang', 'dagu', 'pancing', 'dekap', 'jongkok', 'dorong', 'tiup', 'tunggang']);
/** Baju adat dan jaket berlengan panjang; yang berjilbab selalu berlengan panjang, apa pun kostumnya. */
const LENGAN_PANJANG = new Set(['koko', 'beskap', 'kebaya', 'lurik', 'jaket']);
const lenganPanjang = d => d.style === 'jilbab' || LENGAN_PANJANG.has(d.motif);
function lengan(c, d, o, angkat, t, pose, langkah, lompat) {
  let ex = angkat ? 52 : 43, ey = angkat ? -128 : -85, x = angkat ? 54 : 38;
  let y = angkat ? -162 - Math.sin(t * 9 + o) * 6 : -63;
  const gaya = GAYA[pose]?.(o, t);
  if (gaya) [ex, ey, x, y] = gaya;
  else if (pose === 'jaga') {
    ex = 51; ey = -102; x = 72; y = -115;
  } else if (pose === 'engklek') {
    ex = 50; ey = -100 - lompat * 9; x = 71; y = -97 - lompat * 29 + o * langkah * 12;
  } else if (pose === 'lari') {
    ex = 43; ey = -84; x = 49 - o * langkah * 10; y = -88 + o * langkah * 20;
  }
  c.save(); c.scale(o, 1);
  for (const [tebal, warna] of [[20, TINTA], [14, d.skin]]) {
    c.strokeStyle = warna; c.lineWidth = tebal; c.beginPath();
    c.moveTo(25, -108); c.lineTo(ex, ey); c.lineTo(x, y); c.stroke();
    bulat(c, x, y, tebal * 0.56, warna);
  }
  if (lenganPanjang(d)) { // sampai pergelangan, telapak tetap terlihat
    const u = x - ex, v = y - ey, p = Math.max(0.35, 1 - 9 / Math.hypot(u, v));
    for (const [tebal, warna] of [[22, TINTA], [16, d.shirt]]) {
      c.strokeStyle = warna; c.lineWidth = tebal; c.lineCap = tebal > 20 ? 'butt' : 'round'; c.beginPath();
      c.moveTo(25, -108); c.lineTo(ex, ey); c.lineTo(ex + u * (tebal > 20 ? p + 0.06 : p - 0.16), ey + v * (tebal > 20 ? p + 0.06 : p - 0.16)); c.stroke();
    }
    c.lineCap = 'round';
  }
  if (angkat && !gaya) bulat(c, x - 7, y + 2, 4.5, d.skin);
  if (pose === 'tunjuk' && o > 0) { garis(c, x, y, x + 17, y - 4, 13, TINTA); garis(c, x, y, x + 17, y - 4, 7, d.skin); }
  if (pose === 'dada' && o > 0) for (const a of [-0.55, 0, 0.55]) {
    const u = x + Math.sin(a) * 15, v = y - Math.cos(a) * 15;
    garis(c, x, y, u, v, 11, TINTA); garis(c, x, y, u, v, 6, d.skin);
  }
  if (pose === 'dada' && o > 0) bulat(c, x, y, 7.5, d.skin);
  const sx = pose && (gaya || !GAYA[pose]) ? (25 + ex) / 2 : angkat ? 39 : 35;
  const sy = pose && (gaya || !GAYA[pose]) ? (-108 + ey) / 2 : angkat ? -119 : -95;
  garis(c, 24, -107, sx, sy, 26, TINTA);
  garis(c, 24, -107, sx, sy, 20, d.shirt);
  garis(c, sx - 3, sy - 3, sx + 3, sy + 3, 4, KILAU);
  c.restore();
}

/** Rahang. Setengah lingkaran atas selalu sama supaya semua rambut dan topi tetap pas. */
const RAHANG = {
  bulat: 'A37.5 37.5 0 0 1 -37.5 0Z',
  lonjong: 'C37.5 25 21 45 0 45 C-21 45 -37.5 25 -37.5 0Z',
  lancip: 'C37.5 19 20 42 0 42 C-20 42 -37.5 19 -37.5 0Z',
  kotak: 'C38.5 24 31 40 10 40 H-10 C-31 40 -38.5 24 -37.5 0Z',
  tembem: 'C45 17 35 40.5 0 40.5 C-35 40.5 -45 17 -37.5 0Z',
};
for (const k in RAHANG) RAHANG[k] = 'M-37.5 0 A37.5 37.5 0 0 1 37.5 0 ' + RAHANG[k];
function muka(c, d) {
  const garisMuka = RAHANG[d.rahang] || RAHANG.bulat;
  bentuk(c, garisMuka, d.skin);
  c.save(); c.clip(pola.get(garisMuka));
  bentuk(c, 'M23 -27 Q37 -7 28 11 Q8 44 -29 23 L-40 60 H60 V-27Z', BAYANG);
  c.restore();
  bentuk(c, garisMuka, null, TINTA, 3);
}
function hidung(c, d) {
  const gelap = mix(d.skin, '#5a1f2c', 0.34), terang = mix(d.skin, '#ffe9cf', 0.4);
  if (d.hidung === 'besar') { lonjong(c, 0, 6.5, 7.5, 5.6, gelap); lonjong(c, -1, 5.2, 5.6, 4, mix(d.skin, '#e0564a', 0.22)); bulat(c, -2.6, 3.8, 1.5, terang); }
  else if (d.hidung === 'lebar') { bentuk(c, 'M-7 8 Q-6 3.500 -2.500 6 Q0 8.500 2.500 6 Q6 3.500 7 8', null, gelap, 3); }
  else if (d.hidung === 'mancung') { bentuk(c, 'M1 -5 Q6.500 4 5.500 7 Q2 9.500 -2.500 8', null, gelap, 2.8); }
  else bentuk(c, 'M-3 6.500 Q0 9.500 3 6.500', null, gelap, 2.8);
}
/** Mata sehari-hari. Raut kuat di RAUT menggantikannya. */
function mata(c, d, o, x, lirik) {
  const kacamata = d.glasses ? 0.86 : 1;
  c.save(); c.translate(x, 1); c.scale(kacamata, kacamata);
  if (d.mata === 'bulat') {
    lonjong(c, 0, 0, 8.6, 9.4, TINTA); lonjong(c, 0, 1.4, 6.8, 7.2, '#fffdf4');
    lonjong(c, lirik * 1.8, 1, 5.4, 6.6, '#6a3424'); lonjong(c, lirik * 1.8, 1, 3.6, 4.8, '#1c1022'); bulat(c, lirik * 1.8 - 1.8, -1.6, 2, '#fff');
    bentuk(c, 'M-9 -2.500 Q0 -13 9 -2.500', null, TINTA, 3.4);
  } else if (d.mata === 'sipit') {
    lonjong(c, lirik * 2, 1.5, 6, 4.2, '#211428'); bulat(c, lirik * 2 - 1.6, 0.4, 1.4, '#fff6db');
    bentuk(c, 'M-8.500 0.500 Q0 -5 8.500 0.500', null, TINTA, 3.2);
  } else {
    lonjong(c, lirik * 2, 0, 5.2, 6.6, '#211428'); bulat(c, lirik * 2 - 1.5, -2.2, 1.9, '#fff6db');
    if (d.mata === 'sayu') { // kelopak setengah turun dan kantung mata
      bentuk(c, 'M-8 -1.500 Q0 -4 8 -1.500 V-9 H-8Z', d.skin); bentuk(c, 'M-8 -1 Q0 -4 8 -1', null, TINTA, 3);
      bentuk(c, 'M-5 9.500 Q0 11.500 5 9.500', null, BAYANG, 2);
    }
  }
  if (d.ciri === 'lentik') for (const k of [0, 1]) garis(c, lirik * 2 + o * (d.mata === 'bulat' ? 7 : 5), -3 - k * 2.4, lirik * 2 + o * ((d.mata === 'bulat' ? 12 : 9) - k), -5 - k * 4, 2.2, TINTA);
  c.restore();
}

function rambut(c, d) {
  const h = d.hair;
  switch (d.style) {
    case 'rimba':
      bentuk(c, 'M-35 -21 Q-27 -48 0 -47 Q27 -48 35 -21Z', '#ffc665', TINTA);
      kotak(c, -33, -29, 66, 11, 4, '#75523c');
      bentuk(c, 'M-35 -21 L-51 -12 Q-54 -1 -36 -6 Q0 -16 36 -6 Q54 -1 51 -12 L35 -21Z', '#ffdf91', TINTA);
      lonjong(c, 23, -32, 5, 12, '#368752', 0.64);
      return;
    case 'kurir':
      bentuk(c, 'M-38 -16 Q-37 -45 0 -45 Q37 -45 38 -16Z', '#f6692f', TINTA);
      bentuk(c, 'M-37 -18 H38 L49 -8 L-38 -11Z', '#30325c', TINTA);
      kotak(c, -13, -36, 26, 15, 2, '#fff6df');
      bentuk(c, 'M-12 -35 L0 -27 L12 -35', null, '#b44535', 3);
      return;
    case 'anggrek':
      bentuk(c, 'M-39 4 Q-44 -37 -6 -42 Q40 -44 39 6 Q23 -3 14 -25 Q-15 -10 -29 -16Z', h);
      for (const [x, y, r] of [[25,-33,6],[36,-21,5],[37,-9,4]]) bunga(c, x, y, r, '#ffe1e6');
      break;
    case 'sepeda':
      bentuk(c, 'M-40 -6 Q-47 -45 0 -45 Q47 -45 40 -6 Q0 -19 -40 -6Z', '#a6ea4b', TINTA);
      for (const o of [-1, 1]) {
        garis(c, o * 8, -36, o * 10, -21, 7, '#134158');
        garis(c, o * 22, -30, o * 27, -19, 6, '#134158');
        garis(c, o * 36, -9, o * 34, 11, 6, TINTA);
      }
      return;
    case 'pensil':
      bentuk(c, 'M-39 3 Q-43 -43 0 -40 Q41 -43 38 2 L28 -15 L-25 -13Z', h);
      bentuk(c, 'M-39 -20 Q-48 -39 -21 -46 H12 Q46 -41 38 -21Z', '#28899d', TINTA);
      garis(c, 31, -5, 43, -36, 6, '#ffbd42'); garis(c, 43, -36, 44, -39, 6, '#ff788a');
      bulat(c, -14, -30, 5, '#ffcc55'); bulat(c, -3, -35, 3, '#fc6190');
      return;
    case 'jambul':
      bentuk(c, 'M-37 3 Q-45 -25 -21 -33 L-27 -44 Q-8 -44 0 -38 L-4 -52 Q20 -53 29 -30 Q40 -26 37 3 L29 -12 Q10 -22 -1 -15 L-27 -17Z', h);
      bentuk(c, 'M-36 -23 Q0 -31 36 -23', null, '#fdf4dd', 10);
      bentuk(c, 'M-36 -23 Q0 -31 36 -23', null, '#18995e', 4);
      return;
    case 'tanjak':
      bentuk(c, 'M-38 -5 L-38 -30 L-23 -49 L24 -24 L39 -30 L35 -4 Q0 -24 -38 -5Z', '#195969', TINTA);
      bentuk(c, 'M-34 -14 L34 -26 M-29 -39 L-4 -25', null, '#ffca50', 4);
      bulat(c, 1, -22, 7, '#ffde7a'); bulat(c, 1, -22, 3, '#b43448');
      return;
    case 'bando':
      bentuk(c, 'M-39 7 Q-46 -40 -6 -42 Q39 -46 38 4 Q22 -6 16 -21 Q0 -12 -29 -13Z', h);
      bentuk(c, 'M-37 -6 C-32 -48 28 -54 38 -5', null, '#ffaf45', 7);
      bunga(c, -31, -25, 7, '#fff6e9');
      return;
    case 'pelaut':
      bentuk(c, 'M-35 -17 L-43 -34 Q0 -54 43 -34 L35 -17Z', '#fffbe9', TINTA);
      kotak(c, -38, -23, 76, 11, 4, '#25315d');
      bulat(c, 0, -32, 7, '#237c93'); bulat(c, 0, -32, 3, '#ffd571');
      return;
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

/** Ciri kecil di kulit, di bawah mata dan mulut. */
function ciriWajah(c, d) {
  switch (d.ciri) {
    case 'bedak': // bedak dingin sehabis mandi sore
      for (const o of [-1, 1]) { lonjong(c, o * 22, 13, 9, 7, 'rgba(255,250,236,.72)', o * 0.3); lonjong(c, o * 18, 19, 5, 3, 'rgba(255,250,236,.6)'); }
      lonjong(c, 1, -13, 9, 4, 'rgba(255,250,236,.5)'); break;
    case 'bintik': for (const [x, y] of [[-24, 9], [-19, 13], [-26, 15], [24, 9], [19, 13], [26, 15]]) bulat(c, x, y, 1.8, 'rgba(84,34,30,.6)'); break;
    case 'keriput':
      for (const o of [-1, 1]) bentuk(c, o < 0 ? 'M-29 1 L-25 3 M-29 7 L-25 7 M-16 15 Q-20 19 -18 24' : 'M29 1 L25 3 M29 7 L25 7 M16 15 Q20 19 18 24', null, 'rgba(70,24,30,.5)', 2.4);
      break;
    case 'jenggot': bentuk(c, 'M-30 12 Q-29 44 0 48 Q29 44 30 12 Q22 29 10 27 Q0 23 -10 27 Q-22 29 -30 12Z', d.hair); break;
    case 'plester':
      c.save(); c.translate(24, 15); c.rotate(-0.5); kotak(c, -10, -4.5, 20, 9, 4, TINTA); kotak(c, -8.5, -3, 17, 6, 3, '#ffd9a8');
      kotak(c, -3, -3, 6, 6, 1, '#f2a779'); c.restore(); break;
    case 'nasi': lonjong(c, 17, 22, 3.6, 2.2, '#fffdf0', -0.6); break; // sebutir nasi tertinggal di pipi
  }
}
/** Raut kuat yang menggantikan wajah sehari-hari. */
const RAUT = {
  tawa(c, d) {
    for (const o of [-1, 1]) { c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.moveTo(o * 14 - 7, 4); c.quadraticCurveTo(o * 14, -9, o * 14 + 7, 4); c.stroke(); }
    bentuk(c, 'M-15 12 Q0 16 15 12 C14 36 -14 36 -15 12Z', '#471830', TINTA, 3);
    bentuk(c, 'M-8 27 Q0 20 8 27 Q0 33 -8 27', '#ff7783');
    if (d.ciri === 'ompong') { kotak(c, -9, 14, 6, 6, 1.5, '#fffdf0'); kotak(c, 4, 14, 6, 6, 1.5, '#fffdf0'); }
    else bentuk(c, 'M-12 13.500 Q0 17 12 13.500 L10 19 Q0 21 -10 19Z', '#fffdf0');
  },
  kaget(c, d, look) {
    for (const o of [-1, 1]) {
      const r = d.glasses ? 9 : 10;
      bulat(c, o * 14, 0, r + 2, TINTA); bulat(c, o * 14, 0, r, '#fff'); bulat(c, o * 14 + look * 3, 0, 3.8, TINTA);
      c.strokeStyle = TINTA; c.lineWidth = 3.4; c.beginPath(); c.moveTo(o * 21, -17); c.quadraticCurveTo(o * 14, -23, o * 8, -19); c.stroke();
    }
    lonjong(c, 0, 23, 7.5, 9.5, TINTA); lonjong(c, 0, 25, 4.5, 5.5, '#d54c62');
    bentuk(c, 'M39 -24 Q47 -10 40 -7 Q31 -8 39 -24Z', '#79dcf5', TINTA, 2.6);
  },
  marah(c) {
    for (const o of [-1, 1]) {
      lonjong(c, o * 23, 13, 8, 5, 'rgba(240,48,52,.6)');
      lonjong(c, o * 14, 3, 5.4, 5.4, '#211428'); bulat(c, o * 14 - 1.5, 1, 1.7, '#fff6db');
      garis(c, o * 24, -11, o * 7, -3, 5.5, TINTA);
    }
    kotak(c, -12, 15, 24, 11, 4, TINTA); kotak(c, -9.5, 17, 19, 7, 2, '#fffdf0');
    for (const x of [-4, 1, 6]) garis(c, x - 1, 17, x - 1, 24, 1.8, TINTA);
    for (const o of [-1, 1]) { lonjong(c, o * 46, -25, 9, 6, '#fff7e6', -o * 0.5); lonjong(c, o * 55, -33, 6, 4, '#fff7e6', -o * 0.5); } // uap dari telinga
  },
  sedih(c) {
    for (const o of [-1, 1]) {
      lonjong(c, o * 14, 2, 6.6, 7.6, '#211428'); bulat(c, o * 14 - 2, -1, 2.5, '#fff6db'); bulat(c, o * 14 + 2, 5, 1.8, '#bfeeff');
      garis(c, o * 22, -8, o * 9, -14, 3.6, TINTA);
    }
    c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.arc(0, 28, 9, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    bentuk(c, 'M22 10 Q30 23 23 27 Q14 25 22 10Z', '#79dcf5', TINTA, 2.4);
  },
  kagum(c) {
    for (const o of [-1, 1]) {
      c.save(); c.translate(o * 14, 0); bentuk(c, 'M0 -12 L3.500 -4 L12 -3 L5.500 3 L7.500 11 L0 6.500 L-7.500 11 L-5.500 3 L-12 -3 L-3.500 -4Z', '#ffd63f', TINTA, 3); c.restore();
      lonjong(c, o * 24, 14, 7, 4.5, 'rgba(248,79,76,.55)');
    }
    bentuk(c, 'M-9 16 Q0 13 9 16 C9 32 -9 32 -9 16Z', '#471830', TINTA, 3); bentuk(c, 'M-5 25 Q0 21 5 25 Q0 29 -5 25', '#ff7783');
  },
  kantuk(c) {
    for (const o of [-1, 1]) { c.strokeStyle = TINTA; c.lineWidth = 3.6; c.beginPath(); c.arc(o * 14, -1, 6.5, 0.25, Math.PI - 0.25); c.stroke(); }
    lonjong(c, 0, 21, 5, 4, TINTA); bulat(c, 15, 13, 11, TINTA); bulat(c, 15, 13, 8.5, '#b9ecfb'); bulat(c, 12, 10, 2.6, '#fff');
  },
  iseng(c) {
    lonjong(c, -14, 1, 5.6, 7, '#211428'); bulat(c, -15.5, -1.6, 2, '#fff6db');
    c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.moveTo(7, 3); c.quadraticCurveTo(14, -7, 21, 3); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.moveTo(-20, -11); c.quadraticCurveTo(-14, -17, -8, -12); c.stroke();
    bentuk(c, 'M-3 20 H11 V26 Q4 35 -3 26Z', '#ff7783', TINTA, 3); c.lineWidth = 4; c.beginPath(); c.moveTo(-11, 15); c.quadraticCurveTo(1, 24, 13, 15); c.stroke();
  },
};
function ekspresi(c, d, mood, look, tutup, rasa = '') {
  const kumis = d.kumis || d.style === 'peci', senang = mood > 0.87;
  c.translate(look * 3, 0);
  ciriWajah(c, d); hidung(c, d);
  const raut = RAUT[rasa || (mood >= 0.99 ? 'tawa' : mood <= 0.06 ? 'marah' : '')];
  if (raut) {
    if (d.glasses) { for (const o of [-1, 1]) { bulat(c, o * 14, 2, 14.5, TINTA); bulat(c, o * 14, 2, 11.5, mix(d.skin, '#fff2e4', 0.25)); } garis(c, -2, 1, 2, 1, 3.5, TINTA); }
    c.save(); if (d.glasses && raut !== RAUT.kaget) { c.translate(0, 1); c.scale(0.95, 0.95); } raut(c, d, look); c.restore();
    if (kumis) { c.translate(0, 1); bentuk(c, 'M0 6 Q12 3 20 14 Q6 17 0 12 Q-6 17 -20 14 Q-12 3 0 6Z', d.hair); }
    return;
  }
  for (const o of [-1, 1]) {
    const x = o * 14, iris = x + look * 2;
    if (mood > 0.55) lonjong(c, o * 23, 12, 7, 4.5, 'rgba(248,79,76,.49)');
    if (d.glasses) {
      bulat(c, x, 2, 12.7, TINTA);
      bulat(c, x, 2, 9.5, d.skin);
      bulat(c, x, 2, 9.5, 'rgba(255,242,228,.22)');
    }
    if (tutup) garis(c, iris - 4, 2, iris + 4, 2, 3.6, TINTA);
    else mata(c, d, o, x, look);
    const y = d.glasses || d.mata === 'bulat' ? -14 : -10;
    if (mood < 0.4) garis(c, o * 20, y - 3, o * 9, y + 4, 3.5, TINTA);
    else {
      c.strokeStyle = TINTA; c.lineWidth = d.ciri === 'alis' ? 5.5 : 3; c.beginPath(); c.moveTo(o * 19, y);
      c.quadraticCurveTo(o * 14, y - 4, o * 9, y); c.stroke();
    }
  }
  if (d.glasses) garis(c, -3, 1, 3, 1, 3.5, TINTA);
  c.translate(0, kumis ? 5 : 0);
  if (senang) {
    bentuk(c, 'M-11 15 Q0 18 11 15 C10 30 -10 30 -11 15Z', '#471830', TINTA, 2.5);
    bentuk(c, 'M-6 23 Q0 18 6 23 Q0 28 -6 23', '#ff7783');
    if (d.ciri === 'ompong') for (const x of [-6.5, 2]) kotak(c, x, 16.5, 4.5, 4.5, 1, '#fffdf0');
  } else {
    c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.moveTo(-9, 18);
    c.quadraticCurveTo(0, 18 + (mood - 0.43) * 23, 9, 18); c.stroke();
  }
  if (kumis) bentuk(c, 'M0 6 Q12 3 20 14 Q6 17 0 12 Q-6 17 -20 14 Q-12 3 0 6Z', d.hair);
}

/**
 * Orang menghadap depan. (x, y) = telapak kaki, tinggi sekitar 200 x s. mood: 0 marah sampai 1 senang.
 * rasa: raut kuat (lihat RAUT). pose: 'engklek', 'lari', 'jaga', 'hitung', 'bawa', 'jongkok', atau salah satu GAYA.
 * rata: semua setinggi sama, untuk potret dan untuk permainan yang menghitung tinggi badan.
 */
function orang(c, x, y, s, who, {
  mood = 0.8, t = 0, arms = 0, legs = true, look = 0, shadow = true,
  pose = '', langkah = 0, lompat = 0, rasa = '', bawa = '', rata = false,
} = {}) {
  const d = typeof who === 'number' ? WARGA[who % WARGA.length] : who, k = rata ? BIASA : TUBUH[d.tubuh] || BIASA;
  const w = (d.wide || 1) * k.lebar, bob = Math.sin(t * 3 + x * 0.05) * 1.2, h = d.hair;
  const benda = pose === 'bawa' ? bawa || d.barang : bawa, cara = benda && (root.Kampung.PEGANG?.[benda] || 'angkat');
  const gaya = cara || pose, depan = DEPAN.has(gaya), joget = pose === 'joget' ? Math.sin(t * 6 || 0.9) : 0;
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
  if (legs && shadow) lonjong(c, 0, 0, 46 * w, 9, 'rgba(30,16,60,.25)');
  if (legs) { c.save(); c.scale(1, k.kaki); if (pose === 'jongkok') jongkok(c, d, w); else kaki(c, d, w, joget ? 'engklek' : pose, joget || langkah, lompat); c.restore(); }
  c.translate(joget * 5, bob - (pose === 'jongkok' ? 29 : 55) * k.kaki - Math.abs(joget) * 3); c.rotate(joget * 0.07);
  // Dari sini (0, 0) = pinggang.
  c.save(); c.scale(1, k.badan); c.translate(0, 55);
  if (d.style === 'jilbab') bentuk(c, 'M-43 -151 Q-58 -76 -36 -74 H36 Q58 -76 43 -151Z', h, TINTA);
  if (d.style === 'panjang' || d.style === 'bob') kotak(c, -43, -182, 86, d.style === 'bob' ? 62 : 102, 21, h);
  const pegang = o => lengan(c, d, o, arms > 0.5, t, gaya, langkah, lompat);
  const taruh = () => {
    if (!benda || !root.Kampung.barang) return;
    const [, , u, v] = GAYA[cara](1, t), tengah = cara === 'dekap' || cara === 'tunggang';
    root.Kampung.barang(c, benda, tengah ? 0 : u * w, tengah ? -74 : v, { t, tanah: 55 * k.kaki / k.badan - 55 - v, rona: parseInt(d.shirt.slice(1), 16) % 3 });
  };
  c.save(); c.scale(w, 1);
  if (pose !== 'hitung' && !depan) { c.save(); c.scale(1 / w, 1); taruh(); c.restore(); for (const o of [-1, 1]) pegang(o); }
  const teman = bagian => { if (d.teman) root.Kampung.teman?.(c, d, bagian, t, rata); };
  teman('bahu'); baju(c, d, k.perut); teman('badan');
  if (depan) { c.save(); c.scale(1 / w, 1); taruh(); c.restore(); for (const o of [-1, 1]) pegang(o); }
  c.restore(); c.restore();
  c.translate(k.bungkuk ? 4 : 0, -101 * k.badan + (k.bungkuk ? 8 : 0));
  c.rotate((t ? Math.sin(t * 1.5 + x) * 0.025 : 0) + (k.bungkuk ? 0.05 : 0) + (gaya === 'dagu' ? 0.09 : 0) - joget * 0.13);
  c.save(); c.scale(k.kepala, k.kepala);
  kepala(c, d, mood, look, t > 0 && Math.sin(t * 1.6 + x) > 0.994, rasa);
  teman('kepala');
  c.restore();
  if (pose === 'hitung') for (const o of [-1, 1]) {
    garis(c, o * 28 * w, 50, o * 36 * w, 25, 24, TINTA);
    garis(c, o * 28 * w, 50, o * 36 * w, 25, 18, d.shirt);
    garis(c, o * 36 * w, 25, o * 14, 1, 20, TINTA);
    garis(c, o * 36 * w, 25, o * 14, 1, 14, lenganPanjang(d) ? d.shirt : d.skin);
    bulat(c, o * 14, 1, 13, TINTA); bulat(c, o * 14, 1, 10, d.skin);
  }
  c.restore();
}

/** Penonton: tiap warga punya tingkahnya sendiri, dan tetap sama selama ia menonton. */
const TINGKAH = ['bawa', 'dada', 'tepuk', 'bawa', 'joget', 'sorak', 'bawa', 'pinggang', 'lompat', 'tunjuk', 'bawa', 'tepuk', 'jongkok'];
function penonton(c, x, y, s, who, { giliran = who, ...o } = {}) {
  const pose = TINGKAH[((giliran * 7 + 3) % TINGKAH.length + TINGKAH.length) % TINGKAH.length], sorak = pose === 'sorak' || pose === 'lompat';
  const naik = pose === 'lompat' && !o.pose ? Math.abs(Math.sin((o.t || 0.35) * 5)) : 0;
  if (naik) lonjong(c, x, y, 46 * s, 9 * s, 'rgba(30,16,60,.2)');
  orang(c, x, y - naik * 24 * s, s, who, { mood: giliran % 3 ? 0.92 : 1, pose: sorak ? '' : pose, arms: sorak ? 1 : 0, lompat: naik, shadow: !naik, ...o });
}

// Titik pusat wajah. Ulur Tarik memakai kepala yang sama pada pose menarik benang.
function kepala(c, d, mood, look, tutup, rasa = '') {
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
    if (d.teman === 'dengar' && o > 0) { bentuk(c, 'M38 -8 Q52 -7 47 11 Q45 17 39 13', null, TINTA, 8); bentuk(c, 'M38 -8 Q52 -7 47 11 Q45 17 39 13', null, '#37cedc', 4); } // alat bantu dengar
  }
  muka(c, d);
  rambut(c, d);
  if (d.hias === 'bunga') {
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      lonjong(c, -34 + 9 * Math.cos(a), -22 + 9 * Math.sin(a), 8, 5, '#fff6dd', a);
    }
    bulat(c, -34, -22, 5, '#ff9d21');
  } else if (d.hias === 'ikat') {
    bentuk(c, 'M30 -23 Q58 -43 59 -29 L43 -15 L60 -8 L56 3 L30 -10Z', '#f63948', TINTA);
    bentuk(c, 'M-39 -28 Q0 -19 39 -28 V-14 Q0 -8 -39 -14Z', '#f63948', TINTA);
    bentuk(c, 'M-38 -20 Q0 -14 38 -20 V-15 Q0 -9 -38 -15Z', '#fff4de');
  } else if (d.hias === 'bintang') {
    bentuk(c, 'M31 -40 L35 -31 L46 -30 L38 -23 L40 -12 L31 -18 L22 -12 L24 -23 L16 -30 L27 -31Z', '#ffd241', TINTA, 2);
  } else if (d.hias === 'pita') {
    bentuk(c, 'M-26 -32 Q-51 -57 -49 -28 Q-49 -11 -26 -25 Q-5 -10 -8 -36 Q-8 -51 -26 -32Z', '#ff427b', TINTA);
    bulat(c, -27, -29, 6, '#ffec7a');
  } else if (d.hias === 'headset') {
    bentuk(c, 'M-41 0 C-46 -64 46 -64 41 0', null, '#ffc232', 7);
    for (const o of [-1, 1]) {
      kotak(c, o * 41 - 10, -10, 20, 32, 8, TINTA);
      kotak(c, o * 41 - 6, -6, 12, 24, 5, '#ffb429');
    }
    garis(c, 42, 13, 25, 24, 4, TINTA); bulat(c, 24, 24, 5, TINTA);
  } else if (d.hias === 'selendang') {
    bentuk(c, 'M-31 29 L-22 60 L2 43 L30 49 L33 26 Q0 40 -31 29Z', '#ed4163', TINTA);
    garis(c, -18, 42, 15, 38, 4, '#ffda50');
  }
  ekspresi(c, d, mood, look, tutup, rasa);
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
// Arena potret. Latar kampung dan pernak-pernik digambar sekali tiap ukuran.
class Lapangan extends Panggung {
  /** tempat: penanda di belakang rumah (lihat tempat.js). Langitnya mengikuti suasana hari. */
  kampung(c, horizon, sky, tanah, malam = false, tempat = []) {
    const { L, R, T, B } = this, r = Alat.random(33), K = root.Kampung, s = K.suasana?.(this.hari, malam) || {};
    this.cakrawala = horizon; this.malam = malam; this.tempat = tempat; // isi this.atap kalau ada tenda: hujan dan lampion mulai di bawahnya
    const warna = c.createLinearGradient(0, T, 0, horizon), campur = (h, m) => m ? mix(h, ...m) : h;
    warna.addColorStop(0, campur(sky, s.atas)); warna.addColorStop(1, campur(malam ? '#9f619b' : '#ffe3a3', s.bawah));
    c.fillStyle = warna; c.fillRect(L, T, R - L, B - T);
    const [x0, tinggi, jari, surya] = s.surya || [770, 290, 94, malam ? '#fff1bb' : '#ffdd75'];
    if (s.bulan === 'sabit') K.sabit(c, x0, horizon - tinggi, 78, surya);
    else if (s.surya !== null) bulat(c, x0, horizon - tinggi, jari, surya);
    if (malam) {
      for (let i = 0; i < 160; i++) bulat(c, L + r() * (R - L), T + r() * (horizon - T), r() * 3, '#fff8cf');
    } else {
      const [terang, teduh] = s.awanWarna || ['#fff7dd', '#ffdbb9'];
      for (let x = L; x < R; x += 520 * (s.awan || 1)) cloud(c, x, horizon - 290 - r() * 150, 1.6, terang, teduh);
    }
    if (s.pelangi) K.pelangi(c, 400, horizon + 30, 440);
    K.tempat?.(c, tempat, horizon, { malam });
    c.save(); c.translate(L, horizon - 940); town(c, R - L, 990, malam); c.restore();
    c.fillStyle = tanah; c.fillRect(L, horizon, R - L, B - horizon);
    for (let i = 0; i < 250; i++) lonjong(c, L + r() * (R - L), horizon + r() * (B - horizon), 4 + r() * 22, 4, i % 2 ? '#fff5c52e' : '#4327521c');
    if (s.selubung) { c.fillStyle = s.selubung; c.fillRect(L, T, R - L, B - T); }
  }
  resize(w, h) { this.layar = [w, h]; super.resize(w, h); }
  /** Latar digambar ulang hanya saat harinya berganti. */
  ikutiHari(g) {
    const hari = root.Kampung.hariSuasana?.(g);
    if (hari === this.hari || !this.layar) return;
    this.hari = hari; this.ukuran = ''; this.resize(...this.layar);
  }
  fokusPetak(c, g, i, x, y, w, h = w) {
    if (!g.keyboard || g.cursor !== i) return;
    c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 30);
    c.lineWidth = 18; c.strokeStyle = '#241442'; c.stroke();
    c.lineWidth = 9; c.strokeStyle = '#fff'; c.stroke();
  }
  mulaiGame() { this.aksi = this.pas = this.luput = null; }
  /** Langit yang hidup, digambar di belakang semua benda permainan. */
  hidup(c, t) {
    const { L, R, cakrawala: y } = this;
    root.Kampung.tempat?.(c, this.tempat, y, { malam: this.malam, t }); root.Kampung.cuaca?.(c, this, t);
    if (this.malam) root.Kampung.kunang(c, L, R, y - 190, 210, t, 16);
    else root.Kampung.kawanan(c, L, R, this.langit ?? y - 330, t);
    // Hanya game yang cakrawalanya lega yang mengisi `rombongan` (lihat lewat.js).
    if (this.rombongan) root.Kampung.lewat(c, this.rombongan, L, R, y + 8, t, { malam: this.malam, ...this.lintasan });
  }
  /** Raut warga yang ikut bereaksi: senang sesudah berhasil, kaget sesudah luput. */
  raut(g, biasa = '') {
    if (g.state === 'win') return 'tawa';
    if (g.state === 'lose') return 'sedih';
    const baru = (e, lama) => e && this.t - e.at < lama;
    if (baru(this.luput, 0.9) && !(this.pas?.at > this.luput.at)) return 'kaget';
    return baru(this.pas, 0.8) ? 'tawa' : biasa;
  }
  pemain(defaultId) { return this.menu || this.bare ? defaultId : root.Simpan?.pemain ?? defaultId; }
  gerak(jenis, lama) {
    const e = jenis === 'pas' ? this.pas : this.aksi;
    if (this.calm || !e || e.type !== jenis) return 0;
    const fase = (this.t - e.at) / lama;
    return fase >= 1 ? 0 : Math.sin(fase * Math.PI);
  }
  handle(e, g) {
    if (!['pas', 'win', 'lose', 'luput'].includes(e.type)) {
      this.aksi = { ...e, at: this.t, i: g.cursor };
    }
    if (e.type === 'pas') {
      this.pas = { ...e, at: this.t };
      this.percik(e.x, e.y, 15, ['#fff5cb', '#ffca26', '#ff548b'], 310);
      this.kata(e.x, e.y - 64, '+100', '#ffe337');
    }
    if (e.type === 'luput') { this.luput = { ...e, at: this.t }; this.getar(13); this.kata(e.x, e.y - 58, '×', '#ff719a', 88); }
  }
  draw(g, dt) {
    this.ikutiHari(g);
    const c = this.mulai(dt);
    c.save(); c.lineJoin = c.lineCap = 'round';
    this.hidup(c, this.calm ? 0 : this.t);
    this.main(c, g, this.calm ? 0 : this.t);
    if (g.calm && !g.hits && !g.wait && g.t > 1 && this.tunjuk) {
      const i = g.saran();
      if (i != null) {
        const [x, y] = this.tunjuk(g, i);
        c.translate(x, y + (this.calm ? 0 : 8 * Math.sin(this.t * 5)));
        bentuk(c, 'M-19 -70 H19 V-39 H45 L0 6 L-45 -39 H-19Z', '#fff4c5', TINTA, 8);
      }
    }
    c.restore(); this.selesai(dt);
  }
}

// Bahan kedai es dan kartu jajan. Tiap siluet juga bisa dibedakan tanpa warna.
function jajan(c, x, y, i, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const tinta = '#392047';
  if (i === 0) {
    bentuk(c, 'M-36 -47 C10 -86 87 -23 44 38 C12 82 -64 63 -56 21 Q-55 5 -36 -47Z', '#ff9d21', tinta, 7);
    lonjong(c, -3, -6, 40, 51, '#ffce30', .4);
    lonjong(c, -18, -21, 10, 20, '#fff590', .45);
    bentuk(c, 'M-18 -47 Q-4 -95 47 -69 Q23 -32 -18 -47Z', '#64c843', tinta, 6);
  } else if (i === 1) {
    bentuk(c, 'M-72 18 L0 -62 L72 18 Q0 110 -72 18Z', '#56c563', tinta, 7);
    bentuk(c, 'M-61 6 L0 -61 L61 6 Q0 83 -61 6Z', '#ff486b', '#fff8bf', 6);
    for (const a of [-1, 0, 1]) lonjong(c, a * 24, a ? 5 : -16, 5, 9, tinta, -a * .45);
  } else if (i === 2) {
    for (const a of [-1, 1, 0]) {
      const h = a ? 13 : -27;
      bulat(c, a * 34, h, 36, tinta); bulat(c, a * 34, h, 30, '#48ab66');
      bulat(c, a * 34 - 3, h - 5, 24, '#9bda54');
      for (let j = 0; j < 6; j++) lonjong(c, a * 34 + 17 * Math.sin(j), h - 6 + 16 * Math.cos(j), 5, 3, '#ffffcf', j);
    }
  } else if (i === 3) {
    kotak(c, -10, 20, 20, 52, 9, '#d88e53');
    kotak(c, -45, -70, 90, 110, 32, tinta); kotak(c, -38, -63, 76, 96, 26, '#ff5993');
    kotak(c, -24, -49, 14, 55, 7, '#ffced5');
  } else if (i === 4) {
    kotak(c, -65, -54, 130, 108, 18, tinta);
    for (let j = 0; j < 6; j++) kotak(c, -58, 30 - j * 16, 116, 18, 6, ['#ff528b', '#fff3bc', '#58b994'][j % 3]);
  } else if (i === 5) {
    bulat(c, 0, 0, 65, tinta); bulat(c, 0, 0, 58, '#de8135'); bulat(c, 0, -5, 51, '#944232');
    for (let j = 0; j < 16; j++) lonjong(c, 36 * Math.cos(j * 2.4), 36 * Math.sin(j * 2.4), 7, 3, j % 2 ? '#ffdc5a' : '#fff', j);
    bulat(c, 0, 0, 20, tinta);
  } else if (i === 6) {
    bentuk(c, 'M-65 17 Q-51 -30 0 -62 Q53 -33 65 17 L0 65Z', '#38aa74', tinta, 8);
    bentuk(c, 'M0 -57 L0 58 L58 17Z', '#227859');
    garis(c, -55, 6, 48, 29, 10, '#ffde89');
  } else if (i === 7) {
    lonjong(c, 0, 0, 70, 48, tinta, -.55); lonjong(c, 0, 0, 63, 41, '#e19b3c', -.55);
    for (const a of [-26, 0, 26]) garis(c, a - 14, -a * .6 - 15, a + 5, -a * .6, 11, '#ffe89d');
  } else if (i === 8) {
    bentuk(c, 'M-42 0 L42 0 L0 75Z', '#d97737', tinta, 7);
    bulat(c, 0, -22, 51, tinta); bulat(c, 0, -22, 44, '#ffc3dd'); bulat(c, 2, -63, 15, '#eb324f');
  } else {
    for (let j = 0; j < 3; j++) { lonjong(c, 0, 33 - j * 23, 66, 31, tinta); lonjong(c, 0, 30 - j * 23, 60, 26, '#ffbd52'); }
    kotak(c, -20, -40, 40, 21, 6, '#fff3a3');
  }
  c.restore();
}

root.Kampung = { TAU, rgb, mix, mix2, along, ease, SKY, FLOOR, WARGA, busana, namaWarga, house, palm, town, cloud, tulis, kotak, bulat, lonjong, baju, kepala, orang, penonton, TUBUH, RAUT, GAYA, DEPAN, PAKAIAN, TINTA, BAYANG, wajah, Panggung, Lapangan, bentuk, garis, jajan };
})(globalThis);
