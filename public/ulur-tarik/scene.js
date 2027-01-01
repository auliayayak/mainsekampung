// Semua gambar Ulur Tarik: langit, kampung, pemain, layangan, dan efek. Tidak ada berkas gambar.
// Dipakai halaman game dan langit di halaman depan.
(function (root) {
'use strict';
const { HAND, GROUND, FOES } = root.Sim, { random, clamp } = root.Alat, { TAU, along, ease, SKY, town, cloud, tulis } = root.Kampung;
/* ---------- layangan ---------- */
const LOOK = {
  aku:    { a: '#e6266e', b: '#ffd23f', c: '#ffffff', size: 1 },
  ucil:   { a: '#f3f1e4', b: '#8b8f8c', c: '#d8443a', size: 0.86 },
  rini:   { a: '#12a59b', b: '#ffe066', c: '#0b5f6e', size: 0.92 },
  togar:  { a: '#c92a2a', b: '#1b1b2b', c: '#ffffff', size: 1.24 },
  kembar: { a: '#ff8a1f', b: '#ffffff', c: '#1b1b2b', size: 0.96 },
  kembar2:{ a: '#7ac043', b: '#ffffff', c: '#1b1b2b', size: 0.96 },
  mbah:   { a: '#0e7a4b', b: '#ffcf33', c: '#d3222a', size: 1.4 },
};
const look = k => LOOK[k.type === 'kembar' && k.twin ? 'kembar2' : k.type];

function sail(c) { // bentuk layangan aduan: bahu lebar, perut melengkung
  c.beginPath(); c.moveTo(0, -48);
  c.quadraticCurveTo(-20, -28, -50, -12); c.quadraticCurveTo(-26, 18, 0, 46);
  c.quadraticCurveTo(26, 18, 50, -12); c.quadraticCurveTo(20, -28, 0, -48); c.closePath();
}
const eye = (c, x, y, r, dark) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = dark; c.beginPath(); c.arc(x + r * 0.2, y - r * 0.15, r * 0.52, 0, TAU); c.fill(); };

const PATTERN = {
  aku(c, l) { // matahari sore
    c.fillStyle = l.c; c.fillRect(-60, 10, 120, 8); c.fillRect(-60, 24, 120, 6);
    c.fillStyle = l.b; c.beginPath(); c.arc(0, -8, 15, 0, TAU); c.fill();
    c.strokeStyle = l.b; c.lineWidth = 4; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 19, -8 + Math.sin(a) * 19); c.lineTo(Math.cos(a) * 25, -8 + Math.sin(a) * 25); c.stroke(); }
  },
  ucil(c, l) { // kertas koran bekas
    c.fillStyle = l.b; for (let y = -34; y < 40; y += 7) for (const x of [-46, -14, 18]) c.fillRect(x, y, 26, 2.4);
    c.fillStyle = '#5c605e'; c.fillRect(-30, -22, 60, 7); c.fillStyle = l.c; c.beginPath(); c.moveTo(0, 46); c.lineTo(-18, 24); c.lineTo(18, 24); c.fill();
  },
  rini(c, l) {
    c.fillStyle = l.c; c.beginPath(); c.moveTo(0, -48); c.lineTo(50, -12); c.lineTo(0, 46); c.fill();
    c.fillStyle = l.b; for (const [x, y, r] of [[0, -4, 17], [-28, -11, 8], [28, -11, 8], [0, 27, 8]]) { c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.fill(); }
  },
  togar(c, l) { // banteng
    c.fillStyle = l.b; c.beginPath(); c.moveTo(-50, -12); c.lineTo(0, 4); c.lineTo(50, -12); c.lineTo(0, 46); c.fill();
    c.strokeStyle = l.c; c.lineWidth = 6; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 9, -10); c.quadraticCurveTo(s * 30, -8, s * 27, -23); c.stroke(); }
    for (const s of [-1, 1]) { c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(s * 5, 6); c.lineTo(s * 17, 1); c.lineTo(s * 13, 11); c.fill(); }
    c.strokeStyle = l.c; c.lineWidth = 3; c.beginPath(); c.arc(0, 22, 5, 0.2, Math.PI - 0.2); c.stroke();
  },
  kembar(c, l) { // ikan
    c.strokeStyle = l.b; c.lineWidth = 4; for (const y of [10, 22, 34]) { c.beginPath(); c.arc(0, y - 14, 17, 0.5, Math.PI - 0.5); c.stroke(); }
    eye(c, -17, -14, 9, l.c); eye(c, 17, -14, 9, l.c);
    c.fillStyle = l.c; c.beginPath(); c.arc(0, -32, 4, 0, Math.PI); c.fill();
  },
  mbah(c, l) { // naga
    c.fillStyle = l.b; c.beginPath(); c.moveTo(0, -48); c.lineTo(-16, -22); c.lineTo(16, -22); c.fill();
    c.strokeStyle = l.b; c.lineWidth = 4; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 10, -20); c.quadraticCurveTo(s * 34, -26, s * 44, -12); c.stroke(); }
    eye(c, -15, -8, 9, l.c); eye(c, 15, -8, 9, l.c);
    c.fillStyle = l.c; c.beginPath(); c.moveTo(-22, 8); c.quadraticCurveTo(0, 20, 22, 8); c.quadraticCurveTo(10, 34, 0, 36); c.quadraticCurveTo(-10, 34, -22, 8); c.fill();
    c.fillStyle = '#fff'; for (const x of [-14, -5, 5, 14]) { c.beginPath(); c.moveTo(x - 4, 11 + (Math.abs(x) < 9 ? 3 : 0)); c.lineTo(x + 4, 11 + (Math.abs(x) < 9 ? 3 : 0)); c.lineTo(x, 21); c.fill(); }
  },
};

function kite(c, k, size, night) {
  const l = look(k), draw = PATTERN[k.type], s = size * l.size;
  c.save(); c.translate(k.x, k.y); c.rotate(k.a + Math.PI / 2); c.scale(s, s);
  sail(c); c.fillStyle = l.a; c.fill();
  c.save(); c.clip(); draw(c, l);
  const g = c.createLinearGradient(-40, -30, 45, 40); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(30,16,70,${0.2 + night * 0.18})`);
  c.fillStyle = g; c.fillRect(-60, -60, 120, 120); c.restore();
  c.strokeStyle = 'rgba(92,52,24,.85)'; c.lineWidth = 2.6; c.lineCap = 'round'; // rangka bambu
  c.beginPath(); c.moveTo(0, -48); c.lineTo(0, 46); c.moveTo(-50, -12); c.quadraticCurveTo(0, -38, 50, -12); c.stroke();
  sail(c); c.strokeStyle = 'rgba(40,20,50,.55)'; c.lineWidth = 2; c.stroke();
  c.restore();
}

/* ---------- pemain di atas atap ---------- */
const { WARGA, baju, kepala, bulat, kotak, lonjong } = root.Kampung;
const KID = {
  aku:    { ...WARGA[0], size: 1 },
  ucil:   { ...WARGA[6], shirt: '#ffffff', pants: '#d8443a', skin: '#c98a58', size: 0.8 },
  rini:   { ...WARGA[1], size: 0.94 },
  togar:  { ...WARGA[2], pants: '#1b1b2b', size: 1.22 },
  kembar: { ...WARGA[12], shirt: '#ff8a1f', pants: '#35523a', size: 0.9 },
  kembar2:{ ...WARGA[12], shirt: '#7ac043', pants: '#35523a', size: 0.9 },
  mbah:   { ...WARGA[4], size: 1.05 },
};
function kid(c, k, t) {
  const d = KID[k.type === 'kembar' && k.twin ? 'kembar2' : k.type], s = d.size, w = d.wide || 1;
  const dir = k.x < k.hx ? -1 : 1, pull = k.hold ? 1 : 0;
  const foot = HAND + 74, bob = Math.sin(t * 3 + k.hx) * 1.2, lean = -dir * (3 + pull * 7);
  const tangan = dir * 21 * s;
  c.save(); c.translate(k.hx - tangan, foot); c.lineCap = 'round'; c.lineJoin = 'round';
  lonjong(c, 0, 2, 24 * s, 5, 'rgba(30,16,60,.28)');
  for (const o of [-1, 1]) {
    const x = o * 8 * s * w * (1 + pull * 0.35);
    c.strokeStyle = d.skin; c.lineWidth = 7 * s;
    c.beginPath(); c.moveTo(o * 6 * s * w, -20 * s); c.lineTo(x, -2); c.stroke();
    kotak(c, o * 7 * s * w - 6 * s * w, -29 * s, 12 * s * w, 16 * s, 3, d.pants || '#22306b');
    lonjong(c, x + o * 1.5, -1, 6 * s, 3 * s, '#291c36');
  }
  if (d.style === 'peci') {
    kotak(c, -15 * s, -30 * s, 30 * s, 26 * s, 3, d.pants);
    for (const x of [-9, 0, 9]) kotak(c, x * s, -28 * s, 2, 23 * s, 1, '#ba7358');
    for (const y of [-15, -9]) kotak(c, -15 * s, y * s, 30 * s, 2, 1, '#ffc776');
  }
  c.save(); c.translate(lean * 0.35, bob); c.rotate(lean * 0.008);
  c.save(); c.translate(0, -4 * s); c.scale(0.44 * s * w, 0.44 * s); baju(c, d); c.restore();
  // Tangan belakang menggenggam gulungan bambu.
  c.strokeStyle = d.skin; c.lineWidth = 7 * s; c.beginPath();
  c.moveTo(-dir * 12 * s * w, -48 * s); c.lineTo(-dir * 19 * s * w, -37 * s); c.lineTo(-dir * 8 * s, -32 * s); c.stroke();
  c.save(); c.translate(-dir * 8 * s, -33 * s); c.rotate(dir * 0.32);
  kotak(c, -10, -3, 20, 6, 2, '#8b4926'); kotak(c, -6, -6, 12, 12, 2, '#eda74e');
  kotak(c, -4, -5, 8, 10, 1, '#fffde2'); c.restore();
  c.translate(0, -70 * s); c.scale(0.45 * s, 0.45 * s);
  kepala(c, d, k.angry ? 0.1 : pull ? 0.52 : 0.9, dir * 1.3, false);
  c.restore();
  // Ujung benang tetap di (k.hx, HAND).
  c.beginPath(); c.moveTo(dir * 10 * s * w + lean, -50 * s);
  c.lineTo(dir * (27 - pull * 4) * s, -55 * s); c.lineTo(tangan, HAND - foot);
  c.strokeStyle = '#291c36'; c.lineWidth = 9 * s; c.stroke();
  c.strokeStyle = d.skin; c.lineWidth = 6.5 * s; c.stroke();
  bulat(c, tangan, HAND - foot, 5 * s, d.skin); c.restore();
}

function cables(c, W, night) { // batas aman: di bawah kabel ini layangan nyangkut
  const n = Math.max(2, Math.round(W / 460)), gap = W / n, y = GROUND + 8;
  c.strokeStyle = night ? '#191440' : '#3b3f55'; c.lineCap = 'round';
  for (let i = 0; i <= n; i++) { const x = i * gap; c.lineWidth = 9; c.beginPath(); c.moveTo(x, y - 16); c.lineTo(x, HAND + 74); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(x - 26, y - 2); c.lineTo(x + 26, y - 2); c.stroke(); }
  c.lineWidth = 2.2; for (const o of [-20, 0, 20]) for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(i * gap + o, y - 4); c.quadraticCurveTo((i + 0.5) * gap + o, y + 20 + Math.abs(o) * 0.2, (i + 1) * gap + o, y - 4); c.stroke(); }
}
/* ---------- panggung ---------- */
class Scene {
  constructor(canvas, opts = {}) {
    this.cv = canvas; this.c = canvas.getContext('2d', { alpha: false }); this.calm = !!opts.calm; this.maxPixels = opts.maxPixels || 2.4e6;
    this.fx = []; this.words = []; this.lines = []; this.trails = new Map(); this.shake = 0; this.t = 0; this.W = 1400;
    const rnd = random(5); this.clouds = Array.from({ length: 7 }, (_, i) => ({ x: (i + rnd() * 0.6) / 7, y: 110 + rnd() * 330, s: 0.55 + rnd() * 0.75, v: 5 + rnd() * 8 }));
    this.birds = Array.from({ length: 5 }, (_, i) => ({ x: i * 34 + rnd() * 14, y: Math.abs(i - 2) * 17 + rnd() * 8, p: rnd() * 6 }));
  }

  /** Mengembalikan lebar dunia untuk ukuran layar ini. */
  resize(w, h) {
    const kunci = [w, h, root.devicePixelRatio, this.hemat, this.ruang || 0].join(); if (kunci === this.ukuran) return this.W; this.ukuran = kunci; // ukuran sama: kampungnya masih bisa dipakai
    const dpr = Math.min(root.devicePixelRatio || 1, 2, Math.sqrt(this.maxPixels / Math.max(1, w * h))) * (this.hemat || 1);
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
    const lega = h - (this.ruang || 0); this.W = clamp(Math.round(1000 * w / lega), 560, 2400); this.s = this.cv.width / this.W; this.tall = this.cv.height / this.s;
    // Layar tegak: sisa tinggi dibagi untuk langit di atas (tempat angka) dan tembok di bawah (tempat jempol).
    this.oy = Math.max(0, this.tall - 1000) * (this.ruang ? 1 : 0.5); // `ruang` = piksel di atas yang dipakai tulisan, dibiarkan kosong
    this.bottom = this.tall - this.oy;
    this.towns = []; clearTimeout(this.nanti); this.nanti = setTimeout(() => this.kota(1), 1200); // kampung malam menyusul setelah halaman tenang
    return this.W;
  }
  /** Gambar kampung siang (0) atau malam (1), dibuat sekali untuk tiap ukuran layar. */
  kota(malam) {
    if (this.towns[malam]) return this.towns[malam];
    const o = document.createElement('canvas'), y0 = 620; o.width = this.cv.width; o.height = Math.max(1, Math.ceil((this.bottom - y0) * this.s));
    const c = o.getContext('2d'); c.setTransform(this.s, 0, 0, this.s, 0, -y0 * this.s); town(c, this.W, this.bottom, !!malam); cables(c, this.W, !!malam); return (this.towns[malam] = { o, y0 });
  }
  toWorld(x, y) { const r = this.cv.getBoundingClientRect(); return { x: (x - r.left) / r.width * this.W, y: (y - r.top) / r.height * this.tall - this.oy }; }

  /* efek */
  burst(x, y, n, colors, speed = 260, kind = 'spark') { if (this.calm) n = Math.ceil(n / 3); for (let i = 0; i < n && this.fx.length < 260; i++) { const a = Math.random() * TAU, v = speed * (0.3 + Math.random() * 0.8); this.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.35 + Math.random() * (kind === 'paper' ? 1.1 : 0.35), r: kind === 'paper' ? 5 + Math.random() * 6 : 2 + Math.random() * 3, a, kind, color: colors[i % colors.length] }); } }
  word(x, y, text, color = '#fff', size = 46) { if (this.menu) return; this.words.push({ x: clamp(x, 110, this.W - 110), y: Math.max(110 - this.oy, y), text, color, size, t: 0 }); }
  handle(e) { // peristiwa dari sim yang punya gambar
    const l = e.foe ? LOOK[e.foe] : null;
    if (e.type === 'cut' || e.type === 'snapped' || e.type === 'stuck') {
      this.burst(e.x, e.y, 26, [l.a, l.b, '#fff'], 330, 'paper'); if (e.type !== 'stuck') this.lines.push({ x0: e.hx, x1: e.x, y1: e.y, t: 0, color: e.mine ? '#fff' : l.a });
      if (!this.calm) this.shake = e.mine ? 16 : 9;
      if (e.mine) this.word(e.x, e.y - 60, e.type === 'stuck' ? Alat.t("Nyangkut!") : Alat.t("Putus!"), '#ff6b5e', 58);
    }
    if (e.type === 'points') { this.word(e.x, e.y - 40, '+' + e.n, '#ffe45c', 54); if (e.combo > 1) this.word(e.x, e.y - 98, Alat.t("Kombo ") + e.combo, '#fff', 40); }
    if (e.type === 'catch') { this.burst(e.x, e.y, 16, ['#ffe45c', '#fff'], 240); this.word(e.x, e.y - 40, Alat.t("Dapat! +") + e.n, '#9ff2c4', 46); }
    if (e.type === 'gift') { this.burst(e.x, e.y, 20, ['#ffe45c', '#7fe8ff', '#fff'], 260); this.word(e.x, e.y - 46, e.kind === 'gelasan' ? Alat.t("Benang gelasan!") : Alat.t("Benang baru!"), '#ffe45c', 46); }
    if (e.type === 'angry') this.word(e.x, e.y - 60, Alat.t("Ngamuk!"), '#ff8a6b', 46);
    if (e.type === 'call') this.word(e.x, e.y - 90, Alat.t("Bantu Mbah!"), '#ffe45c', 46);
  }

  string(hx, x, y, k, color, width) {
    const c = this.c; k.sag = (k.sag ?? 0) + ((k.hold ? 0 : 1) - (k.sag ?? 0)) * 0.12;
    const mx = (hx + x) / 2, my = (HAND + y) / 2, buzz = k.hold && !this.calm ? Math.sin(this.t * 70) * 1.4 : 0;
    c.beginPath(); c.moveTo(hx, HAND); c.quadraticCurveTo(mx + buzz, my + k.sag * 34, x, y);
    c.strokeStyle = 'rgba(28,16,60,.35)'; c.lineWidth = width + 2.4; c.stroke();
    const worn = k.hp / k.max < 0.35; if (worn) c.setLineDash([13, 4 + Math.sin(this.t * 22) * 2]);
    c.strokeStyle = worn ? '#ff6b5e' : color; c.lineWidth = width; c.stroke(); c.setLineDash([]);
  }

  tail(k, dt) { // ekor mengikuti jejak layangan
    const spec = { rini: [2, 7, 5], mbah: [1, 17, 15], aku: [1, 9, 5], ucil: [1, 6, 4] }[k.type]; if (!spec) return;
    const [count, n, w] = spec, c = this.c, l = look(k), size = l.size, gap = 13 * size;
    let p = this.trails.get(k); const bx = k.x - Math.cos(k.a) * 44 * size, by = k.y - Math.sin(k.a) * 44 * size;
    if (!p) this.trails.set(k, p = Array.from({ length: n }, (_, i) => ({ x: bx, y: by + i * gap })));
    p[0].x = bx; p[0].y = by;
    for (let i = 1; i < n; i++) { const q = p[i], o = p[i - 1]; q.y += 60 * dt; q.x += Math.sin(this.t * 6 + i) * 24 * dt; const d = Math.hypot(q.x - o.x, q.y - o.y) || 1; q.x = o.x + (q.x - o.x) / d * gap; q.y = o.y + (q.y - o.y) / d * gap; }
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (k.type === 'mbah') { for (let i = n - 1; i > 0; i--) { c.fillStyle = i % 2 ? l.a : l.b; c.beginPath(); c.arc(p[i].x, p[i].y, w * (1.25 - i / n), 0, TAU); c.fill(); if (i % 2) { c.fillStyle = l.c; c.beginPath(); c.arc(p[i].x, p[i].y, w * 0.42 * (1.2 - i / n), 0, TAU); c.fill(); } } return; }
    for (let j = 0; j < count; j++) { const o = count > 1 ? (j ? 9 : -9) : 0; c.strokeStyle = j ? l.c : l.b; c.lineWidth = w; c.beginPath(); c.moveTo(p[0].x + o, p[0].y); for (let i = 1; i < n; i++) c.lineTo(p[i].x + o, p[i].y); c.stroke(); }
  }

  gift(b) {
    const c = this.c, y = b.y + Math.sin(b.t * 3) * 4, g = b.kind === 'gelasan';
    c.save(); c.translate(b.x, y); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -20); c.lineTo(0, -4); c.stroke();
    c.fillStyle = g ? '#ffcf33' : '#9ff2c4'; c.beginPath(); c.ellipse(0, -44, 25, 29, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-9, -53, 6, 10, 0.5, 0, TAU); c.fill();
    c.fillStyle = '#c98b4a'; for (const o of [-5, 25]) { c.beginPath(); c.roundRect(-23, o, 46, 8, 3); c.fill(); } c.fillStyle = g ? '#fff3b0' : '#fff'; c.fillRect(-16, 3, 32, 22);
    c.strokeStyle = g ? '#e09a00' : '#12a59b'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-16, 8 + i * 5); c.lineTo(16, 5 + i * 5); c.stroke(); }
    if (g) { c.fillStyle = '#fff'; const s = 5 + Math.sin(b.t * 8) * 2; c.beginPath(); c.moveTo(18, -4 - s); c.lineTo(20, -4); c.lineTo(18, -4 + s); c.lineTo(16, -4); c.fill(); }
    c.restore();
  }

  /** dusk: 0 sore, 1 magrib. */
  draw(g, dt, dusk) {
    const c = this.c, W = this.W, top = -this.oy, night = ease(0.6, 1, dusk); this.t += dt;
    let sx = 0, sy = 0; if (this.shake > 0.3) { sx = (Math.random() - 0.5) * this.shake; sy = (Math.random() - 0.5) * this.shake; this.shake *= Math.pow(0.001, dt * 1.6); }
    c.setTransform(this.s, 0, 0, this.s, sx * this.s, (this.oy + sy) * this.s);
    const sky = c.createLinearGradient(0, top, 0, 850); sky.addColorStop(0, along(SKY.top, dusk)); sky.addColorStop(0.52, along(SKY.mid, dusk)); sky.addColorStop(1, along(SKY.low, dusk));
    c.fillStyle = sky; c.fillRect(-30, top - 30, W + 60, this.tall + 60);
    if (night > 0.05) { const rnd = random(9); c.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { const x = rnd() * W, y = top + rnd() * (460 - top), r = 0.8 + rnd() * 1.5; c.globalAlpha = night * (0.4 + rnd() * 0.5); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.globalAlpha = 1; }
    // matahari
    const bulan = this.waktu === 'malam';
    const ux = W * 0.7, uy = bulan ? 270 : 360 + ease(0, 1, dusk) * 440, col = bulan ? '#fff7cf' : along(SKY.sun, dusk), glow = c.createRadialGradient(ux, uy, 30, ux, uy, 420);
    if (bulan) { glow.addColorStop(0, '#d5edff66'); glow.addColorStop(.5, '#acdfff1a'); glow.addColorStop(1, '#acdfff00'); }
    else { glow.addColorStop(0, 'rgba(255,240,170,.75)'); glow.addColorStop(0.3, 'rgba(255,214,120,.28)'); glow.addColorStop(1, 'rgba(255,190,90,0)'); } c.fillStyle = glow; c.fillRect(ux - 420, uy - 420, 840, 840);
    c.fillStyle = col; c.beginPath(); c.arc(ux, uy, 66 + dusk * 16, 0, TAU); c.fill();
    if (bulan) {
      for (const [x, y, r] of [[-21,-26,17],[29,16,12],[-6,42,8]]) Kampung.bulat(c, ux+x, uy+y, r, '#eadba8');
    }
    for (const q of this.clouds) { q.x += (q.v + g.wind * 0.25) * dt / W; if (q.x > 1.15) q.x -= 1.3; if (q.x < -0.15) q.x += 1.3; cloud(c, q.x * W, q.y - this.oy * 0.4, q.s, along(['#ffffff', '#fff6e0', '#ffd9b8', '#a9749f'], dusk), along(['#cfeaf0', '#ffd9a8', '#f0987f', '#6a4584'], dusk)); }
    // gunung
    c.fillStyle = along(SKY.far, dusk); c.beginPath(); c.moveTo(-20, 860); c.lineTo(-20, 760); c.quadraticCurveTo(W * 0.12, 735, W * 0.22, 600); c.quadraticCurveTo(W * 0.25, 575, W * 0.28, 600); c.quadraticCurveTo(W * 0.38, 740, W * 0.6, 765); c.quadraticCurveTo(W * 0.8, 772, W + 20, 700); c.lineTo(W + 20, 860); c.fill();
    c.fillStyle = along(SKY.near, dusk); c.beginPath(); c.moveTo(-20, 900); c.lineTo(-20, 800); for (let i = 0; i <= 12; i++) c.lineTo(i / 12 * (W + 40) - 20, 800 + Math.sin(i * 1.9) * 16); c.lineTo(W + 20, 900); c.fill();
    // burung pulang
    c.strokeStyle = `rgba(40,30,80,${0.45 + dusk * 0.3})`; c.lineWidth = 3; c.lineCap = 'round'; const fx = (this.t * 34) % (W + 700) - 350;
    for (const b of this.birds) { const x = fx + b.x, y = 250 + b.y, f = Math.sin(this.t * 7 + b.p) * 6; c.beginPath(); c.moveTo(x - 11, y - f); c.quadraticCurveTo(x - 4, y - 4, x, y); c.quadraticCurveTo(x + 4, y - 4, x + 11, y - f); c.stroke(); }

    for (const i of [0, 1]) { if (i && night < 0.01) break; const n = this.kota(i); c.globalAlpha = i ? night : 1; c.drawImage(n.o, 0, n.y0, W, n.o.height / this.s); } c.globalAlpha = 1;

    if (this.waktu) {
      // Seekor kucing lewat di tepi jalan. Bentuk tetap terbaca saat gerak dikurangi.
      const t = this.calm ? 0 : this.t;
      c.save(); c.translate(((t * 45 + W * .35) % (W + 180)) - 90, 960);
      const bulu = bulan ? '#80536a' : '#c8612f';
      for (const i of [-1, 1]) {
        const kaki = Math.sin(t * 11) * i * 6;
        Kampung.garis(c, i * 15, -15, i * 15 + kaki, -2, 8, bulu);
      }
      c.lineCap = 'round'; c.strokeStyle = bulu; c.lineWidth = 9;
      c.beginPath(); c.moveTo(-18, -15); c.quadraticCurveTo(-57, -21, -42 + Math.sin(t * 2) * 8, -48); c.stroke();
      Kampung.lonjong(c, 0, -17, 27, 14, bulu);
      Kampung.bentuk(c, 'M9 -33 L8 -53 L23 -44 L39 -54 L40 -33Z', bulu);
      Kampung.bulat(c, 24, -30, 17, bulu);
      for (const o of [-1, 1]) Kampung.bulat(c, 27 + o * 7, -30, 2.7, bulan ? '#ffdf86' : '#29163b');
      c.restore();
      if (bulan || this.waktu === 'senja') for (let i = 0; i < 16; i++) {
        const x = W * (i + .5) / 16 + Math.sin(t + i) * 25, y = 715 + Math.cos(t * .8 + i * 4) * 114;
        const r = 3 + 1.4 * Math.sin(t * 2 + i * 5);
        Kampung.bulat(c, x, y, r * 2.8, '#ffef8444'); Kampung.bulat(c, x, y, r, '#fff680');
      }
      if (this.waktu === 'pagi') for (let j = 0; j < 4; j++) {
        c.save(); c.translate((t * 32 + j * 61 + W * .54) % (W + 60), 314 + 39 * Math.sin(j * 4));
        c.scale(1, .6 + .36 * Math.cos(t * 4 + j));
        Kampung.bentuk(c, 'M-20 -9 Q-5 -10 0 2 Q6 -10 20 -9', null, '#392954', 4); c.restore();
      }
    }
    const all = g.foes.concat(g.me); for (const k of all) kid(c, k, this.t);
    for (const l of g.loose) { l.trail ??= {}; kite(c, l, 1, night); if (!l.mine) { c.strokeStyle = `rgba(255,255,255,${0.55 + Math.sin(this.t * 9) * 0.35})`; c.lineWidth = 4; c.setLineDash([10, 12]); c.lineDashOffset = -this.t * 40; c.beginPath(); c.arc(l.x, l.y, 72, 0, TAU); c.stroke(); c.setLineDash([]); } }
    for (const b of g.gifts) this.gift(b);
    for (const f of g.foes) this.string(f.hx, f.x, f.y, f, look(f).a, f.type === 'togar' ? 5 : 3);
    const me = g.me; if (me.alive) this.string(me.hx, me.x, me.y, me, me.sharp > 0 ? '#ffe45c' : '#ffffff', me.sharp > 0 ? 5 : 3.6);
    for (const f of g.foes) { this.tail(f, dt); kite(c, f, 1, night); if (f.hp < f.max) this.gauge(f, f.angry ? '#ff5b42' : '#fff'); }
    if (me.alive) {
      if (!me.hold && g.state === 'play') this.aim(me);
      this.tail(me, dt); c.globalAlpha = me.safe > 0 && Math.sin(this.t * 22) > 0.2 ? 0.55 : 1; kite(c, me, 1.06, night); c.globalAlpha = 1;
      if (me.hp < me.max) this.gauge(me, me.hp < 35 ? '#ff5b42' : '#9ff2c4');
      if (g.state === 'play' && me.y > GROUND - 130 && Math.sin(me.a) > 0.1 && me.hold) this.warn(me);
    }
    if (this.trails.size > 12) for (const k of this.trails.keys()) if (!k.alive) this.trails.delete(k);
    for (const p of g.contacts) { this.burst(p.x, p.y, p.force > 0.5 ? 2 : 1, p.win > 0 ? ['#fff6b0', '#ffd23f'] : ['#ff6b5e', '#ffb199'], 210); c.fillStyle = p.win > 0 ? '#fff6b0' : '#ff6b5e'; c.beginPath(); c.arc(p.x, p.y, 6 + p.force * 5 + Math.random() * 4, 0, TAU); c.fill(); }
    this.effects(dt);
  }

  gauge(k, color) { const c = this.c, r = 66 * look(k).size, f = clamp(k.hp / k.max, 0, 1); c.lineCap = 'round'; c.strokeStyle = 'rgba(28,16,60,.45)'; c.lineWidth = 9; c.beginPath(); c.arc(k.x, k.y, r, Math.PI * 0.75, Math.PI * 0.25); c.stroke(); if (f > 0) { c.strokeStyle = color; c.lineWidth = 5; c.beginPath(); c.arc(k.x, k.y, r, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * f)); c.stroke(); } }
  aim(k) { // titik-titik ke arah hidung, dan panah arah putar
    const c = this.c, dx = Math.cos(k.a), dy = Math.sin(k.a); c.fillStyle = '#fff';
    for (let i = 0; i < 8; i++) { const r = 74 + i * 29 + (this.calm ? 0 : (this.t * 40) % 29); c.globalAlpha = 0.95 - i * 0.105; c.beginPath(); c.arc(k.x + dx * r, k.y + dy * r, 5.4 - i * 0.4, 0, TAU); c.fill(); } c.globalAlpha = 1;
    const a = k.a + k.spin * 0.75, b = k.a + k.spin * 1.5, r = 84, x = k.x + Math.cos(b) * r, y = k.y + Math.sin(b) * r, h = b + k.spin * Math.PI / 2;
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(k.x, k.y, r, a, b, k.spin < 0); c.stroke();
    c.beginPath(); c.moveTo(x + Math.cos(h) * 13, y + Math.sin(h) * 13); c.lineTo(x + Math.cos(h + 2.3) * 13, y + Math.sin(h + 2.3) * 13); c.lineTo(x + Math.cos(h - 2.3) * 13, y + Math.sin(h - 2.3) * 13); c.fillStyle = '#fff'; c.fill();
  }
  warn(k) { this.text(Alat.t("Awas kabel!"), k.x, k.y - 86, 34, '#ffe45c'); }
  text(s, x, y, size, color) { tulis(this.c, s, x, y, size, color); }
  effects(dt) {
    const c = this.c;
    for (const l of this.lines) { l.t += dt; const f = Math.min(1, l.t * 1.8); c.globalAlpha = 1 - f; c.strokeStyle = l.color; c.lineWidth = 3; c.beginPath(); c.moveTo(l.x0, HAND); c.bezierCurveTo(l.x0 + 60 * f, HAND - 200 * (1 - f), l.x1 - 90 * f, l.y1 + (HAND - l.y1) * f + 60, l.x1 + 40 * f, l.y1 + (HAND - l.y1) * f); c.stroke(); }
    for (const p of this.fx) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 2.4; p.vy = p.vy * (1 - dt * 2.4) + (p.kind === 'paper' ? 130 : 260) * dt; c.globalAlpha = clamp(1.6 - p.t / p.life * 1.6, 0, 1); c.fillStyle = p.color; if (p.kind === 'paper') { c.save(); c.translate(p.x, p.y); c.rotate(p.a + p.t * 6); c.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2 * Math.abs(Math.cos(p.t * 9))); c.restore(); } else { c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); } }
    for (const w of this.words) { w.t += dt; c.globalAlpha = clamp(3.4 - w.t * 2.6, 0, 1); const pop = this.calm ? 1 : 1 + 0.45 * Math.exp(-w.t * 9) * Math.cos(w.t * 22); this.text(w.text, w.x, w.y - w.t * 46, w.size * pop, w.color); }
    c.globalAlpha = 1; this.lines = this.lines.filter(l => l.t < 0.56); this.fx = this.fx.filter(p => p.t < p.life); this.words = this.words.filter(w => w.t < 1.3);
  }
  clear() { this.fx = []; this.words = []; this.lines = []; this.trails.clear(); this.shake = 0; }
}

/** Potret kecil satu lawan untuk kartu perkenalan. */
function portrait(canvas, type) {
  const c = canvas.getContext('2d'), s = canvas.width / 120; c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, 120, 120);
  kite(c, { type, x: 60, y: 60, a: -Math.PI / 2 + 0.22 }, 1 / Math.max(1, LOOK[type].size) * 1.02, 0);
}

root.Scene = Scene; root.Scene.portrait = portrait; root.Scene.names = Object.fromEntries(Object.entries(FOES).map(([k, f]) => [k, f.name]));
})(globalThis);
