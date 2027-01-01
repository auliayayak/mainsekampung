// Gambar Batik Tulis: kain mori di gawangan bambu, canting tembaga, wajan malam, dan kain jadi di jemuran.
(function (root) {
'use strict';
const { clamp } = root.Alat, { TAU, Lapangan, bentuk, garis, kotak, bulat, lonjong, orang, hewan, penonton } = root.Kampung, { MOTIF, TENGAH, LEBAR, TINGGI, ATAS, WAJAN, CELUP } = root.Sim;
const tinta = '#241442', jambu = '#ed3372', kunyit = '#ffc928', KIRI = TENGAH.x - LEBAR / 2, TALI = 128;
// Pewarna tiap motif. dasar: celupan, isi: warna kedua, malam: bekas malam yang tetap putih gading.
const WARNA = {
  lereng: ['#7a3517', '#d98a35'], kawung: ['#1d3a8a', '#5f9be8'], parang: ['#9c1f3c', '#ff9f5a'], truntum: ['#3a1b66', '#c77be0'],
  mega: ['#12508f', '#63c7e8'], ceplok: ['#0f5f50', '#74cf94'], sekar: ['#a3245f', '#ffa3b8'], mina: ['#0d5c74', '#5fd0c4'],
};
// Nama motif tidak diterjemahkan.
const NAMA = { lereng: 'Lereng', kawung: 'Kawung', parang: 'Parang', truntum: 'Truntum', mega: 'Mega Mendung', ceplok: 'Ceplok', sekar: 'Sekar', mina: 'Mina' };
const halus = f => f <= 0 ? 0 : f >= 1 ? 1 : 1 - (1 - f) ** 3;
/** Garis lengkung lewat daftar titik. */
function jalur(c, p, a = 0, b = p.length - 1) { c.beginPath(); for (let i = a; i <= b; i++) c.lineTo(p[i][0], p[i][1]); }
function coret(c, p, tebal, warna, a, b) { jalur(c, p, a, b); c.strokeStyle = warna; c.lineWidth = tebal; c.stroke(); }

/** Kain yang sudah dicelup: motif kecil berulang di latar, garis pemain di tengah, cecek, dan pinggiran tumpal.
    Malam menahan warna di mana pun jatuhnya, jadi noda pemain ikut tertinggal. */
function kainJadi(motif, lilin, noda) {
  const cv = document.createElement('canvas'), c = cv.getContext('2d'), [dasar, isi] = WARNA[motif], gading = '#fff3d3', s = 0.3; cv.width = LEBAR; cv.height = TINGGI;
  c.lineCap = c.lineJoin = 'round'; c.fillStyle = dasar; c.fillRect(0, 0, LEBAR, TINGGI); c.translate(-KIRI, -ATAS);
  const pemain = lilin.flatMap(p => p.titik), jauh = (x, y, titik, n) => titik.every(([u, v]) => (u - x) ** 2 + (v - y) ** 2 > n * n);
  // Ulangan yang terlalu dekat dengan garis pemain dilewati utuh, tidak dipotong. Tempat kosongnya diisi cecek.
  const contoh = MOTIF[motif](), latar = [];
  for (let j = -1; j < 5; j++) for (let i = -1; i < 5; i++) {
    const x = KIRI + i * 236 + (j & 1 ? 118 : 0) + 46, y = ATAS + j * 164 + 54, salin = contoh.map(g => ({ tutup: g.tutup, p: g.p.map(([u, v]) => [x + (u - TENGAH.x) * s, y + (v - TENGAH.y) * s]) })), sebagian = salin.flatMap(g => g.p.filter((_, k) => k % 6 === 0));
    if (!sebagian.every(([u, v]) => jauh(u, v, pemain, 50))) continue;
    latar.push(...sebagian);
    for (const g of salin) { jalur(c, g.p); if (g.tutup) { c.globalAlpha = 0.28; c.fillStyle = isi; c.fill(); } c.globalAlpha = 0.66; c.strokeStyle = isi; c.lineWidth = 4.6; c.stroke(); } c.globalAlpha = 1;
  }
  // Lingkaran diisi penuh. Awan yang terbuka diisi berlapis, makin ke dalam makin terang.
  for (const p of lilin) if (p.tutup || (motif === 'mega' && p.lapis < 3)) { jalur(c, p.titik); c.globalAlpha = p.tutup ? 0.5 : 0.3; c.fillStyle = isi; c.fill(); } c.globalAlpha = 1;
  for (let j = 0; j < 14; j++) for (let i = 0; i < 21; i++) { const x = KIRI + i * 40 + (j & 1) * 20, y = ATAS + 62 + j * 37; if (jauh(x, y, pemain, 48) && jauh(x, y, latar, 27)) bulat(c, x, y, 3.4, isi); }
  // Cecek: titik-titik kecil yang mengiringi garis di kedua sisinya, tidak pernah bertumpuk di sudut.
  const cecek = [];
  for (const { titik: t } of lilin) for (let i = 3; i < t.length - 3; i += 3) {
    const [x, y] = t[i], [u, v] = t[i + 2], [p, q] = t[i - 2], n = Math.hypot(u - p, v - q) || 1;
    for (const k of [-25, 25]) { const a = x - (v - q) / n * k, b = y + (u - p) / n * k; if (jauh(a, b, cecek, 17) && jauh(a, b, pemain, 20)) { cecek.push([a, b]); bulat(c, a, b, 4.2, gading); } }
  }
  for (const p of lilin) { coret(c, p.titik, 21, gading); coret(c, p.titik, 5, isi); }
  for (const n of noda) cipratan(c, n, gading);
  c.setTransform(1, 0, 0, 1, 0, 0);
  for (const atas of [true, false]) {
    c.save(); if (!atas) { c.translate(0, TINGGI); c.scale(1, -1); }
    kotak(c, 0, 0, LEBAR, 48, 0, dasar); c.beginPath(); for (let i = 0; i < 20; i++) { c.moveTo(i * 40, 0); c.lineTo(i * 40 + 20, 35); c.lineTo(i * 40 + 40, 0); } c.fillStyle = isi; c.fill();
    for (let i = 0; i < 20; i++) { bulat(c, i * 40 + 20, 12, 5, gading); bulat(c, i * 40, 31, 4, gading); } kotak(c, 0, 42, LEBAR, 6, 0, gading); c.restore();
  }
  return cv;
}
/** Malam yang menetes atau tercoret di luar garis. */
function cipratan(c, n, warna) {
  const netes = n.why === 'netes', [x, y] = netes ? n.dari : n.ke; if (!netes) garis(c, n.dari[0], n.dari[1], x, y, 11, warna);
  for (const [u, v, r] of [[0, 0, 27], [25, 15, 11], [-27, 9, 9], [7, -30, 8], [-12, 29, 7]]) bulat(c, x + u, y + v, r * (netes ? 1 : 0.62), warna);
}
/** Canting: cucuk di (x, y), gagangnya ke kanan atas supaya tidak tertutup jari. */
function canting(c, x, y, isi, s = 1, miring = 0) {
  c.save(); c.translate(x, y); c.rotate(miring); c.scale(s, s); c.lineCap = c.lineJoin = 'round';
  garis(c, 78, -66, 196, -172, 33, tinta); garis(c, 78, -66, 196, -172, 20, '#d99a52'); garis(c, 80, -73, 190, -172, 6, '#f8cf8f');
  for (const f of [0.35, 0.72]) { const a = 78 + 118 * f, b = -66 - 106 * f; garis(c, a - 7, b - 8, a + 7, b + 8, 6, '#9a5d2a'); }
  bentuk(c, 'M0 0 Q3 -30 32 -40', null, tinta, 19); bentuk(c, 'M0 0 Q3 -30 32 -40', null, '#e88a4a', 8);
  bentuk(c, 'M22 -66 Q18 -28 52 -24 Q88 -24 92 -60 Q94 -84 78 -92 L26 -84Z', '#c9622c', tinta, 9);
  c.save(); c.globalAlpha *= 0.6; bentuk(c, 'M33 -62 Q32 -39 52 -35', null, '#ffc794', 7); c.restore();
  // Permukaan malam di mangkuk kecilnya turun mengikuti isinya.
  lonjong(c, 53, -84, 32, 14, tinta, -0.14); lonjong(c, 53, -84, 25, 9, isi > 0 ? '#5a260f' : '#8d3f1c', -0.14);
  if (isi > 0.02) lonjong(c, 53, -84 + 3 * (1 - isi), 23 * (0.45 + 0.55 * isi), 8 * (0.45 + 0.55 * isi), '#ffb52e', -0.14);
  c.restore();
}

root.Scene = class extends Lapangan {
  mulaiGame() { super.mulaiGame(); this.celup = null; this.jemur = []; this.gelar = -9; this.pena = null; this.tetes = 0; }
  latar(c) {
    this.kampung(c, 268, '#7fd0d8', '#dc8a4c', false, [['joglo', 250, 0.62], ['gunung', 690, 0.6]]);
    this.rombongan = ['jamu', 'onthel', 'becak', 'balon']; this.lintasan = { s: 0.48, awal: 0.75 };
    const { L, R, B } = this, r = root.Alat.random(12);
    // Halaman sanggar: bata terakota yang menuju satu titik hilang.
    c.fillStyle = '#c96f45'; c.fillRect(L, 352, R - L, B - 352); c.fillStyle = '#8c4335'; c.fillRect(L, 346, R - L, 12);
    for (let i = 0, y = 358; y < B; i++) { const h = Math.min(58, 15 + i * 4); for (let k = -50; k < 51; k++) { const u = (k + (i & 1) / 2) * 0.25, x = 500 + u * (y - 60), w = 0.25 * (y - 60); if (x + w < L || x > R) continue; kotak(c, x + 3, y + 2, w - 5, h - 4, 5, ['#d67c4d', '#ce7347', '#de8856', '#c76c43'][Math.floor(r() * 4)]); } y += h; }
    const teduh = c.createLinearGradient(0, 358, 0, 470); teduh.addColorStop(0, 'rgba(70,20,50,.3)'); teduh.addColorStop(1, 'rgba(70,20,50,0)'); c.fillStyle = teduh; c.fillRect(L, 358, R - L, 112);
    // Tikar pandan di depan gawangan.
    lonjong(c, 500, 1190, 560, 60, 'rgba(60,18,44,.25)');
    c.save(); c.beginPath(); c.moveTo(70, 1030); c.lineTo(930, 1030); c.lineTo(1010, 1192); c.lineTo(-10, 1192); c.closePath(); c.fillStyle = '#16787c'; c.strokeStyle = tinta; c.lineWidth = 10; c.stroke(); c.fill(); c.clip();
    for (let i = -12; i < 13; i++) { const x = 500 + i * 41, z = 500 + i * 48.8; c.fillStyle = ['#1e9693', '#e9d9a4', '#1e9693', '#16787c'][(i + 12) % 4]; c.beginPath(); c.moveTo(x, 1030); c.lineTo(x + 41, 1030); c.lineTo(z + 48.8, 1192); c.lineTo(z, 1192); c.fill(); }
    for (let y = 1036, i = 0; y < 1192; y += 13, i++) for (let k = 0; k < 46; k++) kotak(c, -20 + k * 46 + (i & 1) * 23, y, 23, 7, 3, 'rgba(16,40,70,.16)');
    c.restore();
    // Tiang jemuran bambu di kedua sisi, dan gentong pewarna di layar lebar.
    for (const x of [26, 974]) { lonjong(c, x, 408, 32, 9, 'rgba(60,18,44,.3)'); garis(c, x, 404, x, TALI - 26, 20, tinta); garis(c, x, 404, x, TALI - 26, 11, '#9cbf4e'); garis(c, x - 2, 404, x - 2, TALI - 24, 3, '#d5e58d'); for (const y of [190, 268, 340]) garis(c, x - 6, y, x + 6, y, 5, '#5d7f2b'); }
    c.strokeStyle = tinta; c.lineWidth = 5; c.beginPath(); c.moveTo(26, TALI - 12); c.quadraticCurveTo(500, TALI + 22, 974, TALI - 12); c.stroke();
    for (const [x, y, s, w] of [[-190, 900, 1, '#2d56c4'], [-360, 800, 0.85, '#c42a5c'], [1190, 900, 1, '#7a3517'], [1365, 800, 0.85, '#128a72']]) {
      if (x < L - 120 || x > R + 120 || (this.menu && x < 0)) continue;
      c.save(); c.translate(x, y); c.scale(s, s); lonjong(c, 8, 4, 112, 26, 'rgba(60,18,44,.3)'); bentuk(c, 'M-74 -150 Q-122 -80 -62 0 H62 Q122 -80 74 -150Z', '#a5502f', tinta, 9); bentuk(c, 'M-62 -138 Q-100 -76 -50 -10 H-24 Q-74 -76 -36 -138Z', '#d27a4c');
      lonjong(c, 0, -150, 84, 25, tinta); lonjong(c, 0, -150, 75, 18, '#7e3a24'); lonjong(c, 0, -146, 66, 13, w); lonjong(c, -20, -149, 26, 4, 'rgba(255,255,255,.5)'); c.restore();
    }
  }
  handle(e, g) {
    if (e.type === 'garis') {
      this.pas = { ...e, at: this.t }; this.percik(e.x, e.y, 14, ['#fff5cb', kunyit, '#ff8a3c'], 300);
      this.kata(e.x, e.y - 46, '+' + e.poin, '#ffe337', 58); if (e.rapi > 0.85) this.kata(e.x, e.y - 112, Alat.t("Rapi!"), '#fff', 50); return;
    }
    if (e.type === 'motif') { this.celup = { t: 0, motif: e.motif, cv: kainJadi(e.motif, g.garis.map((h, lapis) => ({ titik: h.lilin, tutup: h.tutup, lapis })), g.noda), mekar: false }; this.words = []; return; }
    if (e.type === 'gagal') { this.luput = { ...e, at: this.t }; this.getar(12); this.percik(e.x, e.y, 9, ['#a8611c', '#ffb52e'], 220); this.kata(e.x, e.y - 84, e.why === 'netes' ? Alat.t("Menetes!") : Alat.t("Keluar garis!"), '#ff9ab5', 58); return; }
    if (e.type === 'putus') { this.kata(e.x, e.y - 84, Alat.t("Pelan-pelan!"), '#fff', 50); return; }
    if (e.type === 'kosong') { this.haus = this.t; this.kata(e.x, e.y - 84, Alat.t("Malamnya habis!"), '#fff', 50); return; }
    if (e.type === 'isi') { this.celupan = this.t; this.percik(e.x, e.y - 30, 9, ['#ffb52e', '#ffe08d', '#c9622c'], 240); }
  }
  tunjuk(g) { const q = g.layar(g.titik(g.garis[0], g.garis[0].s)); return [q.x, q.y - 34]; }

  /* ---------- kain ---------- */
  mori(c, buka = 1) {
    const t = TINGGI * buka; kotak(c, KIRI - 5, ATAS - 5, LEBAR + 10, t + 10, 6, tinta); kotak(c, KIRI, ATAS, LEBAR, t, 3, '#fff6e2');
    c.save(); c.beginPath(); c.rect(KIRI, ATAS, LEBAR, t); c.clip();
    for (let x = KIRI + 26; x < KIRI + LEBAR; x += 76) kotak(c, x, ATAS, 30, t, 0, 'rgba(214,176,140,.13)');
    kotak(c, KIRI, ATAS, LEBAR, 20, 0, 'rgba(120,64,60,.2)'); c.restore();
  }
  pola(c, g, t) {
    const denyut = t ? 0.5 + 0.5 * Math.sin(t * 5) : 0.5;
    for (const h of g.garis) if (!h.tuntas) { const a = Math.round(h.s / 8); coret(c, h.p, 42, '#f6dcc4', a); }
    g.garis.forEach((h, i) => {
      if (h.tuntas) return; const a = Math.round(h.s / 8);
      c.setLineDash([2, 17]); coret(c, h.p, 9, i === g.aktif ? jambu : '#8a5a72', a); c.setLineDash([]);
    });
    for (const h of g.garis) if (h.lilin.length) {
      // Malam yang masih basah mengilap di dekat ujungnya.
      coret(c, h.lilin, 23, '#6e3210'); coret(c, h.lilin, 16, '#c9742a'); c.save(); c.translate(-2, -3); coret(c, h.lilin, 4, '#ffc46b'); c.restore();
    }
    for (const n of g.noda) { const [x, y] = n.why === 'netes' ? n.dari : n.ke; cipratan(c, n, '#8a4317'); lonjong(c, x - 7, y - 8, 8, 5, '#d98a45', -0.4); }
    if (g.fase !== 'canting' || g.state !== 'play') return;
    g.garis.forEach((h, i) => {
      if (h.tuntas || i === g.aktif) return;
      const ujung = h.s || h.tutup ? [[g.titik(h, h.s), g.titik(h, h.s + 48)]] : [[h.p[0], h.p[6]], [h.p.at(-1), h.p.at(-7)]];
      for (const [[x, y], [u, v]] of ujung) {
        c.save(); c.translate(x, y); bulat(c, 0, 0, 27 + 5 * denyut, 'rgba(237,51,114,.26)'); bulat(c, 0, 0, 21, tinta); bulat(c, 0, 0, 16, jambu);
        c.rotate(Math.atan2(v - y, u - x)); bentuk(c, 'M-4 -7 L5 0 L-4 7', null, '#fff', 5); c.restore();
      }
      if (g.keyboard && i === g.cursor) { const [x, y] = g.titik(h, h.s); this.cincin(c, x, y, 42); }
    });
  }
  cincin(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.lineWidth = 18; c.strokeStyle = tinta; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#fff'; c.stroke(); }
  /** Tempat kain ke-i di tali jemuran. Talinya melengkung sedikit. */
  gantungan(i) { const x = 128 + i * 124; return [x, TALI + 5 - ((x - 500) / 474) ** 2 * 17]; }
  /** Warna naik dari bawah, kain terbuka utuh, lalu terbang ke jemuran. */
  celupan_(c, g, dt) {
    const e = this.celup; e.t += dt; const diam = this.calm, naik = diam ? 1 : halus(clamp((e.t - 0.1) / 0.85, 0, 1)), batas = ATAS + TINGGI * (1 - naik);
    const pindah = diam || g.state !== 'play' ? 0 : halus((e.t - 1.72) / 0.42), [gx, gy] = this.gantungan(this.jemur.length % 7);
    const s = 1 + (0.13 - 1) * pindah, x = KIRI + (gx - 52 - KIRI) * pindah, y = ATAS + (gy - ATAS) * pindah - 90 * Math.sin(pindah * Math.PI);
    if (pindah < 1) {
      if (naik < 1) { this.mori(c); this.pola(c, g, 0); } else if (!pindah) this.mori(c);
      c.save(); c.translate(x, y); c.scale(s, s);
      if (pindah) kotak(c, -6, -6, LEBAR + 12, TINGGI + 12, 6, tinta);
      c.beginPath(); c.moveTo(0, TINGGI); c.lineTo(LEBAR, TINGGI); for (let i = 20; i >= 0; i--) c.lineTo(i * 40, naik < 1 ? Math.max(0, batas - ATAS + Math.sin(i * 1.15 + e.t * 9) * 15 + Math.sin(i * 0.5) * 12) : 0); c.closePath(); c.clip();
      c.drawImage(e.cv, 0, 0); c.restore();
      if (naik < 1 && !diam) { const warna = WARNA[e.motif][0]; for (let i = 0; i < 2; i++) this.percik(KIRI + Math.random() * LEBAR, batas + 20, 1, [warna, WARNA[e.motif][1]], 120); }
    }
    if (!e.mekar && naik >= 1) { e.mekar = true; this.pas = { type: 'pas', at: this.t }; this.percik(500, 660, 46, [kunyit, jambu, '#35c4c9', '#fff'], 720, 'kertas'); this.kata(500, 176, Alat.t("{0} jadi! +200", NAMA[e.motif]), '#fff', 52); }
  }
  /** Setelah celupan selesai, kainnya disimpan di tali dan mori baru turun dari palang. */
  jemurkan() { const e = this.celup, kecil = document.createElement('canvas'), c = kecil.getContext('2d'); kecil.width = 208; kecil.height = 156; c.drawImage(e.cv, 0, 0, 208, 156); this.jemur.push({ cv: kecil, t: this.t }); this.celup = null; this.gelar = this.t; }

  /* ---------- kompor ---------- */
  kompor(c, g, t) {
    const { x, y } = WAJAN, perlu = g.isi < 0.22 && g.state === 'play' && g.fase === 'canting', api = t ? Math.sin(t * 13) * 4 : 0;
    lonjong(c, x + 8, y + 88, 132, 24, 'rgba(20,20,52,.38)');
    bentuk(c, `M${x - 92} ${y + 20} L${x - 74} ${y + 88} H${x + 74} L${x + 92} ${y + 20}Z`, '#b4472f', tinta, 10); bentuk(c, `M${x - 82} ${y + 26} L${x - 67} ${y + 81} H${x - 42} L${x - 54} ${y + 26}Z`, '#dd7350');
    bentuk(c, `M${x - 34} ${y + 82} V${y + 62} Q${x - 30} ${y + 42} ${x} ${y + 42} Q${x + 30} ${y + 42} ${x + 34} ${y + 62} V${y + 82}Z`, '#3b1230', tinta, 6);
    c.save(); c.translate(x, y + 82); c.scale(1, 1 + api * 0.03); bentuk(c, 'M-24 0 Q-27 -18 -13 -30 Q-9 -19 0 -36 Q10 -20 14 -28 Q27 -16 24 0Z', '#ff7a2b'); bentuk(c, 'M-13 0 Q-14 -11 -4 -19 Q0 -11 7 -17 Q15 -8 13 0Z', '#ffe066'); c.restore();
    for (const o of [-1, 1]) { c.strokeStyle = tinta; c.lineWidth = 20; c.beginPath(); c.arc(x + o * 122, y - 12, 19, 0, TAU); c.stroke(); c.strokeStyle = '#8b90b4'; c.lineWidth = 9; c.stroke(); }
    bentuk(c, `M${x - 124} ${y - 14} Q${x - 92} ${y + 50} ${x} ${y + 52} Q${x + 92} ${y + 50} ${x + 124} ${y - 14}Z`, '#565b86', tinta, 10); bentuk(c, `M${x - 104} ${y + 4} Q${x - 78} ${y + 38} ${x - 22} ${y + 42}`, null, '#9fa5cc', 8);
    lonjong(c, x, y - 14, 130, 40, tinta); lonjong(c, x, y - 14, 120, 32, '#8b90b4'); lonjong(c, x, y - 11, 106, 25, '#7a360f'); lonjong(c, x, y - 8, 100, 21, '#f0982a'); lonjong(c, x - 30, y - 14, 42, 7, '#ffd778');
    for (let i = 0; i < 4; i++) { const f = t ? (t * 0.7 + i * 0.27) % 1 : 0.5, a = x - 58 + i * 40, b = y - 6 + (i % 2) * 7; c.globalAlpha = f < 0.85 ? 1 : 0; lonjong(c, a, b, 4 + 9 * f, 2 + 4 * f, '#ffe7a3'); lonjong(c, a, b + 1, 2 + 7 * f, 1 + 2.6 * f, '#f0982a'); } c.globalAlpha = 1;
    if (t) for (let i = 0; i < 3; i++) { const f = (t * 0.35 + i / 3) % 1; c.globalAlpha = 0.34 * Math.sin(f * Math.PI); c.save(); c.translate(x - 54 + i * 52, y - 36 - f * 46); bentuk(c, 'M0 0 Q-14 -16 0 -32 T0 -62', null, '#fff', 9); c.restore(); } c.globalAlpha = 1;
    if (perlu || (g.keyboard && g.cursor < 0)) { const d = t ? 5 * Math.sin(t * 7) : 0; for (const [w, l] of [[tinta, 18], ['#fff', 9]]) { c.strokeStyle = w; c.lineWidth = l; c.beginPath(); c.ellipse(x, y - 13, 150 + d, 58 + d, 0, 0, TAU); c.stroke(); } }
    if (perlu && g.aktif === null) { c.save(); c.translate(x, y - 72 + (t ? 6 * Math.sin(t * 7) : 0)); bentuk(c, 'M-17 -52 H17 V-28 H38 L0 8 L-38 -28 H-17Z', '#fff4c5', tinta, 8); c.restore(); }
  }
  main(c, g, t) {
    const dt = clamp(this.t - (this.tadi ?? this.t), 0, 0.05), rasa = this.raut(g); this.tadi = this.t;
    const u = g.ujung && g.layar(g.ujung), lihat = u ? u.x : 500, lirik = o => clamp((lihat - o) / 380, -1, 1), mbah = !g.daily && g.index === 6;
    if (this.celup && g.fase === 'canting') this.jemurkan();
    this.jemur.slice(-7).forEach((k, i, a) => { const mulai = this.jemur.length - a.length, [x, y] = this.gantungan((mulai + i) % 7), ayun = t ? Math.sin(t * 1.6 + x) * 0.035 : 0; c.save(); c.translate(x, y); c.rotate(ayun); kotak(c, -56, -4, 112, 86, 4, tinta); c.drawImage(k.cv, -52, 0, 104, 78); for (const o of [-38, 38]) kotak(c, o - 5, -13, 10, 23, 3, jambu); c.restore(); });
    // Warga mengintip dari balik kain.
    penonton(c, 208, 466, 1.02, 14, { t, rata: true, pose: 'dada', look: lirik(208), rasa });
    orang(c, 500, 466, 1.02, mbah ? 29 : 44, { t: t && t + 1, rata: true, pose: 'dada', look: lirik(500), rasa });
    orang(c, 792, 466, 1.02, this.pemain(0), { t: t && t + 2, rata: true, pose: 'dada', look: lirik(792), rasa });
    if (this.L < -250 && !this.menu) { penonton(c, -210, 600, 1.15, 45, { t, rasa }); hewan(c, 'ayam', -60, 1120, 1.2, { t, aksi: 'patuk' }); }
    if (this.R > 1250) { penonton(c, 1200, 600, 1.15, 58, { t: t && t + 1, rasa }); }
    // Gawangan bambu: dua kaki dan satu palang.
    for (const x of [KIRI - 40, KIRI + LEBAR + 40]) { lonjong(c, x, 1034, 58, 14, 'rgba(60,18,44,.34)'); garis(c, x - 38, 1030, x + 38, 1030, 30, tinta); garis(c, x - 38, 1030, x + 38, 1030, 18, '#a96a2c'); garis(c, x, 1024, x, ATAS - 34, 32, tinta); garis(c, x, 1024, x, ATAS - 34, 20, '#dda04c'); garis(c, x - 5, 1018, x - 5, ATAS - 34, 5, '#ffdc92'); for (const y of [520, 690, 860]) garis(c, x - 9, y, x + 9, y, 6, '#9a5d2a'); }
    c.save(); c.transform(1, 0, g.condong, 1, -g.condong * ATAS, 0);
    c.globalAlpha = 0.24; kotak(c, KIRI + 14, ATAS + 16, LEBAR + 8, TINGGI + 8, 8, '#3c122c'); c.globalAlpha = 1;
    if (this.celup) this.celupan_(c, g, dt);
    else {
      const buka = this.calm ? 1 : halus((this.t - this.gelar) / 0.32); this.mori(c, buka);
      c.save(); if (buka < 1) { c.beginPath(); c.rect(KIRI, ATAS, LEBAR, TINGGI * buka); c.clip(); } this.pola(c, g, t); c.restore();
      // Tetesan membesar selama cantingnya diam: peringatan sebelum jatuh.
      if (g.ujung && g.diam > 0.28) { const f = clamp((g.diam - 0.28) / (g.level.netes - 0.28), 0, 1), [x, y] = g.ujung, k = t ? Math.sin(t * 46) * 3 * f : 0; bulat(c, x + k, y + 7, 17 + 27 * f, tinta); bulat(c, x + k, y + 7, 11 + 26 * f, f > 0.55 ? '#f0213f' : '#c9742a'); lonjong(c, x + k - 9 * f - 3, y - 7 * f, 4 + 7 * f, 3 + 4 * f, '#fff3d3', -0.5); }
    }
    c.restore();
    garis(c, KIRI - 74, ATAS - 12, KIRI + LEBAR + 74, ATAS - 12, 36, tinta); garis(c, KIRI - 74, ATAS - 12, KIRI + LEBAR + 74, ATAS - 12, 24, '#dda04c'); garis(c, KIRI - 70, ATAS - 18, KIRI + LEBAR + 70, ATAS - 18, 5, '#ffdc92');
    for (const x of [200, 410, 620, 830]) garis(c, x, ATAS - 22, x, ATAS - 2, 6, '#9a5d2a');
    hewan(c, 'kucing', 196, 1150, 1.25, { t, aksi: 'tidur' });
    this.kompor(c, g, t);
    this.pegang(c, g, dt);
  }
  /** Canting mengikuti jari, tetikus, atau pilihan papan tombol. Kalau dilepas, ia menunggu di samping wajan. */
  pegang(c, g, dt) {
    const istirahat = { x: WAJAN.x - 210, y: WAJAN.y + 62 }, tujuan = this.celup || g.state !== 'play' ? istirahat : g.ujung ? g.layar(g.ujung) : g.keyboard ? (g.cursor < 0 ? { x: WAJAN.x, y: WAJAN.y - 8 } : g.layar(g.tempat(g.cursor))) : g.jari || g.layang || istirahat;
    this.pena ||= { ...tujuan }; const f = this.calm || g.aktif !== null ? 1 : 1 - Math.exp(-dt * 22);
    this.pena.x += (tujuan.x - this.pena.x) * f; this.pena.y += (tujuan.y - this.pena.y) * f;
    const celup = clamp(1 - (this.t - (this.celupan ?? -9)) / 0.25, 0, 1);
    canting(c, this.pena.x, this.pena.y + 16 * Math.sin(celup * Math.PI), g.isi, 0.82, g.aktif !== null ? clamp(g.laju / 9000, 0, 0.09) : 0);
  }
};
})(globalThis);
