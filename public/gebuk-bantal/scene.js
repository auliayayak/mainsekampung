// Gambar Gebuk Bantal: bambu melintang di atas empang, dua orang mengangkang di atasnya, dan bantal kapuk yang isinya beterbangan.
(function (root) {
'use strict';
const { random, clamp } = root.Alat, K = root.Kampung, { TAU, TINTA, Lapangan, bentuk, garis, kotak, bulat, lonjong, orang, penonton, hewan, tulis } = K;
const { KELIT, KENA, JATUH, NAIK, MASUK, AYUN, SAMPAI, GEBUK, LAWAN_GERAK } = root.Sim;
// BAMBU: sisi atas bambu, tempat orang duduk. AIR: permukaan air tepat di bawah mereka. KITA, DIA: tempat duduk.
const jambu = '#ed3372', kunyit = '#ffc928', krem = '#fff4d0', bahaya = '#f0213f', CAKRA = 318, TEPI = 500, BAMBU = 770, AIR = 966, KITA = 315, DIA = 685;
const KAIN = new Set(['sarung', 'jarik', 'gamis', 'rokpanjang', 'rok']), PANJANG = new Set(['panjang', 'training']);
const halus = u => { const x = clamp(u, 0, 1); return x * x * (3 - 2 * x); }, keluar = u => 1 - (1 - clamp(u, 0, 1)) ** 3, antara = (a, b, u) => a + (b - a) * u;
// Kedua tangan memegang ujung bantal yang sama. Letaknya diisi sebelum orang digambar, dihitung dari pinggang.
let pegang = [46, -34]; K.DEPAN.add('bantal');
K.GAYA.bantal = o => { const x = pegang[0] * o, y = pegang[1] - 55; return [(25 + x) / 2 + (y < -150 ? 26 : 15), (-108 + y) / 2 + (y < -150 ? 0 : 13), x, y]; };

/* ---------- bantal ---------- */
const KAPUK = {
  aku: { kain: '#fff8ea', lurik: jambu, tepi: kunyit }, bocah: { kain: '#dff3ff', lurik: '#2f7fe0', tepi: '#ffffff' }, ibu: { kain: '#ffe0ea', lurik: '#a63a9a', tepi: '#ffd23f', bunga: true },
  bapak: { kain: '#f4ead2', lurik: '#3a4a86', tepi: '#c8452f', besar: 1.16 }, guling: { kain: '#e8f7d2', lurik: '#2f8f5a', tepi: '#ffc928', guling: true }, mbah: { kain: '#4a2b78', lurik: '#ffc928', tepi: '#ffc928' },
};
const BANTAL = 'M-9 2 Q-24 2 -40 -8 Q-50 -13 -46 -24 Q-36 -72 -47 -120 Q-51 -136 -37 -134 Q0 -126 37 -134 Q51 -136 47 -120 Q36 -72 46 -24 Q50 -13 40 -8 Q24 2 9 2Z';
const GULING = 'M-12 2 Q-31 -4 -31 -22 V-150 Q-31 -166 -14 -168 L-20 -184 Q0 -176 20 -184 L14 -168 Q31 -166 31 -150 V-22 Q31 -4 12 2Z';
const TOMBOL = 'M-136 -76 Q-156 -84 -151 -64 Q-140 0 -151 64 Q-156 84 -136 76 Q0 64 136 76 Q156 84 151 64 Q140 0 151 -64 Q156 -84 136 -76 Q0 -64 -136 -76Z';
// Jalur pemotong dibuat sekali. Membuatnya di tiap bingkai membebani HP.
const POTONG = Object.fromEntries([BANTAL, GULING, TOMBOL].map(p => [p, new Path2D(p)]));
/** Bantal tegak lurus dari titik pegangnya. k: pendek saat mengarah ke penonton. */
function bantal(c, jenis, sudut, k = 1, gepeng = 0) {
  const d = KAPUK[jenis], s = d.besar || 1, pola = d.guling ? GULING : BANTAL; c.save(); c.rotate(sudut); c.scale(s * (1 + gepeng * 0.2), s * k * (1 - gepeng * 0.26));
  bentuk(c, pola, d.kain, TINTA, 9); c.save(); c.clip(POTONG[pola]);
  if (d.guling) for (let y = -14; y > -170; y -= 25) { garis(c, -36, y, 36, y - 9, 8, d.lurik); garis(c, -36, y - 10, 36, y - 19, 2.5, d.tepi); }
  else for (let x = -36; x <= 36; x += 18) { garis(c, x, 6, x, -140, x % 36 ? 7 : 4, d.lurik); }
  if (d.bunga) for (const [x, y] of [[-20, -40], [19, -66], [-17, -98], [20, -116]]) { for (let i = 0; i < 5; i++) bulat(c, x + Math.cos(i * TAU / 5) * 8, y + Math.sin(i * TAU / 5) * 8, 6, '#fff'); bulat(c, x, y, 5, d.tepi); }
  bentuk(c, 'M26 4 Q36 -72 26 -190 H60 V4Z', 'rgba(41,28,54,.16)'); bentuk(c, 'M-33 -30 Q-27 -70 -33 -112', null, 'rgba(255,255,255,.6)', 7); c.restore();
  if (!d.guling) for (const o of [-1, 1]) { bulat(c, o * 42, -130, 8, TINTA); bulat(c, o * 42, -130, 4.5, d.tepi); }
  c.restore();
}

/* ---------- orang di atas bambu ---------- */
// Satu sikap: m = condong badan, x dan y = letak tangan dari pinggang, a = arah bantal (0 tegak, positif ke arah lawan), k = panjang bantal yang terlihat.
const S = (m, x, y, a, k = 1) => ({ m, x, y, a, k });
const SIKAP = {
  siap: S(0.03, 42, -20, 1.02), atas: S(-0.17, 6, -168, -0.7), datar: S(-0.24, -40, -46, -1.5, 0.72), kenaAtas: S(0.44, 84, -58, 1.95), kenaDatar: S(0.24, 86, -112, 1.4),
  terbuka: S(0.74, 66, -16, 2.5), kena: S(-0.5, 34, -20, 1.25), rebah: S(-0.74, 46, -14, 1.3), nunduk: S(1.02, 30, -14, 0.56), tangkis: S(-0.06, 52, -62, 0.02), kokang: S(-0.24, -12, -128, -0.95),
};
const campur = (a, b, u) => ({ m: antara(a.m, b.m, u), x: antara(a.x, b.x, u), y: antara(a.y, b.y, u), a: antara(a.a, b.a, u), k: antara(a.k, b.k, u) });
/** Ayunan mendatar lewat di depan badan: bantalnya memendek di tengah, lalu memanjang lagi di sisi lawan. */
function sapuan(u) { const b = campur(SIKAP.datar, SIKAP.kenaDatar, u); b.a = u < 0.5 ? -1.5 : 1.4; b.k = Math.max(0.42, Math.abs(Math.cos(u * Math.PI)) * antara(SIKAP.datar.k, 1, u)); return b; }

/** Satu kaki yang menjuntai. depan: sisi yang dekat dengan kita, jadi menutupi bambunya. */
function tungkai(c, d, depan, ayun) {
  const bawah = d.bawah || 'celana', kain = bawah === 'gamis' ? d.shirt : d.pants || '#253568', rok = KAIN.has(bawah), panjang = PANJANG.has(bawah);
  const [hx, hy, lx, ly, px, py] = depan ? [2, -12, 27, 33, 13 + ayun * 20, 92 - Math.abs(ayun) * 9] : [-4, -10, 5, 30, -13 - ayun * 20, 82 - Math.abs(ayun) * 9];
  const jalur = (w, h, sampai = 1) => { c.strokeStyle = h; c.lineWidth = w; c.beginPath(); c.moveTo(hx, hy); c.lineTo(lx, ly); if (sampai) c.lineTo(antara(lx, px, sampai), antara(ly, py, sampai)); c.stroke(); };
  jalur(25, TINTA); jalur(17, d.skin);
  c.save(); c.translate(px, py); c.rotate(-0.14 + ayun * 0.4); bentuk(c, 'M-10 -9 Q-13 9 2 10 H22 Q31 9 27 1 Q18 -5 9 -10Z', d.skin, TINTA, 5); for (const x of [14, 20]) garis(c, x, 4, x + 1, 8, 2.5, TINTA); c.restore();
  if (panjang) { jalur(33, TINTA, 0.66); jalur(25, kain, 0.64); } else { jalur(37, TINTA, 0); jalur(29, kain, 0); }
  if (rok && depan) { bentuk(c, 'M-36 -20 H32 Q48 0 45 41 Q20 56 -5 45 Q-36 34 -40 2Z', kain, TINTA, 6); bentuk(c, 'M-4 42 Q20 52 43 38 L44 27 Q20 41 -8 32Z', 'rgba(255,255,255,.34)'); garis(c, 2, -10, 16, 30, 4, 'rgba(41,28,54,.3)'); }
}
/** Ujung kepalan kedua tangan digambar terakhir, supaya bantalnya tampak digenggam. */
function genggam(c, d, q) { for (const [dx, dy] of [[-5, 4], [6, -5]]) { bulat(c, q.x + dx, q.y + dy, 13, TINTA); bulat(c, q.x + dx, q.y + dy, 9, d.skin); } }

root.Scene = class extends Lapangan {
  mulaiGame() { super.mulaiGame(); this.rig = {}; this.lendut = { y: 0, v: 0 }; this.riak = []; this.cebur = {}; this.tenggelam = null; this.tekan = {}; this.sentak = {}; this.tadi = this.t; }
  latar(c) {
    this.kampung(c, CAKRA, '#55b9ee', '#8fd062', false, [['gunung', 230, 0.6], ['joglo', 770, 0.52]]); const { L, R, B } = this, r = random(23); this.langit = CAKRA - 250;
    // Tepi jauh: rumput, lalu dinding tanah empang yang dililit kain merah putih.
    const rumput = c.createLinearGradient(0, CAKRA, 0, TEPI); rumput.addColorStop(0, '#b6e277'); rumput.addColorStop(1, '#6cba55'); c.fillStyle = rumput; c.fillRect(L - 20, CAKRA + 46, R - L + 40, TEPI - CAKRA - 46);
    for (let x = L - 30, i = 0; x < R + 60; x += 46, i++) { const q = 24 + r() * 14; bulat(c, x, CAKRA + 48, q, i % 2 ? '#3c9c5c' : '#2f8a58'); bulat(c, x - 8, CAKRA + 40, q * 0.5, '#6cc768'); }
    const air = c.createLinearGradient(0, TEPI, 0, Math.max(B, 1320)); for (const [u, h] of [[0, '#8fe6c8'], [0.18, '#45c6b2'], [0.5, '#16939a'], [1, '#0d5878']]) air.addColorStop(u, h); c.fillStyle = air; c.fillRect(L - 20, TEPI, R - L + 40, B - TEPI + 20);
    for (let x = L - 30; x < R + 60; x += 92) lonjong(c, x, TEPI + 50, 66, 14 + r() * 18, 'rgba(24,110,92,.26)');
    kotak(c, L - 20, TEPI - 8, R - L + 40, 42, 0, TINTA); kotak(c, L - 20, TEPI - 14, R - L + 40, 40, 0, '#a9653f'); kotak(c, L - 20, TEPI - 20, R - L + 40, 14, 0, '#6cba55');
    for (let x = Math.floor((L - 60) / 124) * 124; x < R + 60; x += 124) { for (const [w, h, y] of [[TINTA, 54, 0], ['#fff', 42, 0], ['#e5253c', 23, 0]]) { c.fillStyle = w; c.beginPath(); c.moveTo(x - (w === TINTA ? 5 : 0), TEPI - 14 - (w === TINTA ? 5 : 0)); c.lineTo(x + 124 + (w === TINTA ? 5 : 0), TEPI - 14 - (w === TINTA ? 5 : 0)); c.quadraticCurveTo(x + 62, TEPI - 14 + h * 1.5 + y, x - (w === TINTA ? 5 : 0), TEPI - 14 - (w === TINTA ? 5 : 0)); c.fill(); } bulat(c, x, TEPI - 14, 11, TINTA); bulat(c, x, TEPI - 14, 7, kunyit); }
    // Penyangga bambu bersilang, kiri dan kanan.
    for (const x of [72, 928]) { lonjong(c, x, AIR + 22, 92, 20, 'rgba(8,60,84,.34)'); for (const o of [1, -1]) { const a = [x - o * 62, AIR + 20], b = [x + o * 34, BAMBU - 78]; garis(c, ...a, ...b, 36, TINTA); garis(c, ...a, ...b, 24, '#d3a24c'); garis(c, a[0] - 5, a[1], b[0] - 5, b[1], 6, '#f3cf82'); for (const u of [0.3, 0.62]) { const px = antara(a[0], b[0], u), py = antara(a[1], b[1], u); garis(c, px - 11, py - 4 * o, px + 11, py + 4 * o, 6, '#8d6327'); } } c.strokeStyle = 'rgba(220,255,240,.7)'; c.lineWidth = 6; c.beginPath(); c.ellipse(x, AIR + 22, 84, 15, 0, 0.2, Math.PI - 0.2); c.stroke(); }
    // Teratai hanya di pinggir, supaya tempat jatuhnya tetap lega.
    for (const [x, y, s, f] of [[-60, 640, 0.9, 1], [-210, 760, 1.2, 0], [-380, 620, 0.8, 0], [-330, 930, 1.5, 1], [1080, 650, 0.9, 0], [1230, 770, 1.2, 1], [1400, 640, 0.85, 0], [1370, 950, 1.5, 0], [500, 566, 0.56, 1], [392, 590, 0.5, 0], [616, 596, 0.5, 0], [58, 604, 0.62, 0], [948, 612, 0.62, 1]]) this.teratai(c, x, y, s, f);
  }
  teratai(c, x, y, s, bunga) {
    c.save(); c.translate(x, y); c.scale(s, s); lonjong(c, 0, 10, 72, 27, 'rgba(8,60,84,.34)'); bentuk(c, 'M0 0 L62 -15 A68 27 0 1 0 66 9Z', '#3fa552', TINTA, 7); bentuk(c, 'M0 0 L-50 -9 M0 0 L-26 19 M0 0 L-18 -21 M0 0 L26 20', null, '#93d968', 4);
    if (bunga) { c.translate(-16, -10); for (const [q, h] of [[-1, '#f58ab2'], [1, '#f58ab2'], [-0.5, '#ffb3cf'], [0.5, '#ffb3cf'], [0, '#ffd9e6']]) { c.save(); c.rotate(q); bentuk(c, 'M0 4 Q-17 -22 0 -50 Q17 -22 0 4Z', h, TINTA, 5); c.restore(); } } c.restore();
  }

  /** Seruan pendek di atas bambu. Yang baru menggantikan yang lama. */
  seru(text, size, color = '#fff', x = 500, y = 440) { this.words = this.words.filter(w => !w.seru); const n = this.words.length; this.kata(x, y, text, color, size); if (this.words[n]) this.words[n].seru = true; }
  /** Kapuk yang keluar dari jahitan: melayang pelan. */
  kapuk(x, y, n) { this.percik(x, y, n, ['#fff', '#fffdf2', '#f1ead6'], 420, 'titik', 150); }
  handle(e, g) {
    if (e.type === 'elak' || e.type === 'pukul') { this.tekan[e.gaya] = this.t; return; }
    if (e.type === 'kelit') { this.seru(e.pas ? Alat.t("Nyaris!") : Alat.t("Luput!"), e.pas ? 70 : 54, e.pas ? '#ffe337' : '#fff'); return; }
    if (e.type === 'gebuk') {
      this.pas = { ...e, at: this.t }; this.sentak.dia = this.t; this.lendut.v += 210 * e.kuat; this.kapuk(DIA - 40, 590, Math.round(8 + 8 * e.kuat)); this.getar(4 + 4 * e.kuat);
      this.words = this.words.filter(w => w.text[0] !== '+'); this.kata(DIA + 190, 590, '+' + e.poin, '#ffe337', 50 + e.poin * 0.14); if (e.dahulu) this.seru(Alat.t("Kamu duluan!"), 62); return;
    }
    if (e.type === 'dihantam') { this.luput = { ...e, at: this.t }; this.sentak.aku = this.t; this.lendut.v += 320; this.kapuk(KITA + 30, 600, 16); this.getar(13); this.seru(e.sebab === 'pagi' ? Alat.t("Kepagian!") : e.sebab === 'rebah' ? Alat.t("Harusnya rebah!") : Alat.t("Harusnya nunduk!"), 58, '#ffd0de'); return; }
    if (e.type === 'tangkis') { this.sentak.aku = this.t; this.lendut.v += 90; this.kapuk(500, 610, 6); this.seru(Alat.t("Ditangkis!"), 56, '#ffd0de'); return; }
    if (e.type === 'jatuh') { this.seru(Alat.t("Waduh!"), 74, '#ffd0de'); return; }
    if (e.type === 'cebur') { this.seru(Alat.t("Nyemplung!"), 78, '#ffe337'); return; }
    if (e.type === 'win') this.percik(500, 420, this.R - this.L > 1400 ? 80 : 56, ['#e5253c', '#fff', kunyit, jambu], 800, 'kertas');
  }
  cipratan(x) { this.percik(x, AIR + 6, 42, ['#fff', '#d6fff4', '#8fe6d4'], 720, 'titik', 1100); this.getar(10); for (const i of [0, 1, 2]) this.riak.push({ x, t: -i * 0.16 }); this.lendut.v -= 160; }

  /* ---------- sikap tiap saat ---------- */
  sikapKita(g) {
    const L = g.lama, j = g.gaya; if (j === 'gebuk') { const a = 0.055; return L < a ? campur(SIKAP.siap, SIKAP.kokang, halus(L / a)) : L < SAMPAI ? campur(SIKAP.kokang, SIKAP.kenaAtas, (L - a) / (SAMPAI - a)) : campur(SIKAP.kenaAtas, SIKAP.siap, halus((L - SAMPAI - 0.06) / (GEBUK - SAMPAI - 0.06))); }
    if (j === 'rebah' || j === 'nunduk') { const akhir = halus((L - KELIT + 0.1) / 0.1); return campur(SIKAP.siap, SIKAP[j], keluar(L / 0.1) * (1 - akhir)); }
    if (j === 'kena') return campur(SIKAP.kena, SIKAP.siap, halus((L - 0.1) / (KENA - 0.1))); return SIKAP.siap;
  }
  sikapDia(g) {
    const f = g.lawan, L = f.lama, habis = f.jurus === 'atas' ? SIKAP.kenaAtas : SIKAP.kenaDatar;
    // Setelah permainan selesai lama geraknya terus bertambah, jadi semuanya dibatasi lalu kembali duduk.
    if (f.fase === 'ancang') { if (g.state !== 'play') return SIKAP.siap; const b = { ...SIKAP[f.jurus] }, u = clamp(L / f.batas, 0, 1); if (!this.calm) b.m -= 0.07 * u + Math.sin(this.t * 58) * 0.014 * u; return b; }
    if (f.fase === 'ayun') { if (L > AYUN) return campur(habis, SIKAP.siap, halus((L - AYUN) / 0.35)); const u = (L / AYUN) ** 1.5; return f.jurus === 'atas' ? campur(SIKAP.atas, habis, u) : sapuan(u); }
    if (f.fase === 'terbuka') { const b = campur(habis, SIKAP.terbuka, keluar(L / 0.2)), pulih = halus((L - f.batas + 0.16) / 0.16); if (!this.calm) b.m += Math.sin(L * 9) * 0.06; return campur(b, SIKAP.siap, pulih); }
    if (f.fase === 'kena') return campur(SIKAP.kena, SIKAP.siap, halus((L - 0.1) / (KENA - 0.1))); return SIKAP.siap;
  }
  /** Sikap dihaluskan, kecuali saat mengayun: di situ gambarnya harus tepat waktu. */
  rigging(sisi, tuju, dt, tepat) { const r = this.rig[sisi]; if (!r || tepat) return (this.rig[sisi] = { ...tuju }); return (this.rig[sisi] = campur(r, tuju, 1 - Math.exp(-dt * 20))); }

  /** Gerak jatuh, mengapung, dan memanjat lagi. Mengembalikan pergeseran dari tempat duduk, atau null kalau sedang duduk. */
  lintasan(f, sisi, g) {
    const jatuh = sisi === 'aku' ? g.gaya === 'jatuh' : f.fase === 'jatuh', L = sisi === 'aku' ? g.lama : f.lama, arah = -1;
    if (jatuh) {
      const u = L - 0.1, y = u > 0 ? 1500 * u * u : 0; if (L < 0.5) return { m: arah * (0.5 + 2.1 * keluar(L / 0.42)), x: -70 * keluar(L / 0.4), y, air: true };
      const muncul = keluar((L - 0.62) / 0.26); return { m: 0, x: -70, y: AIR - BAMBU + 330 - 190 * muncul + (this.calm ? 0 : Math.sin(this.t * 4) * 5), air: true, apung: true };
    }
    if (sisi === 'aku' && g.gaya === 'naik') { const u = L / NAIK; return { m: -0.1 * Math.sin(u * Math.PI), x: -70 * (1 - halus(u)), y: (AIR - BAMBU + 140) * (1 - keluar(u * 1.15)) - Math.sin(clamp(u, 0, 1) * Math.PI) * 50, air: true }; }
    if (sisi === 'dia' && f.fase === 'masuk') { const u = L / MASUK, naik = keluar(u / 0.5), geser = halus((u - 0.42) / 0.5); return { m: 0.05 * Math.sin(u * 20) * (geser > 0 && geser < 1 ? 1 : 0), x: -215 * (1 - geser), y: (AIR - BAMBU + 300) * (1 - naik) - Math.sin(naik * Math.PI) * 36 - Math.abs(Math.sin(geser * Math.PI * 3)) * 16, air: u < 0.5 }; }
    return null;
  }
  /** Satu orang. bagian: 'belakang' = kaki di balik bambu, 'utuh' = badan, bantal, dan kaki depan. Sisi lawan dicerminkan. */
  petarung(c, sisi, f, g, t, bagian) {
    const aku = sisi === 'aku', d = f.orang, s = f.s, q = this.rig[sisi], j = f.lintas, goyah = f.goyah, goyang = (t ? Math.sin(t * 6.2 + (aku ? 0 : 2)) : 0.4) * goyah * goyah * 0.17, m = j ? j.m : q.m + goyang, kaget = this.t - (this.sentak[sisi] ?? -9), tendang = clamp(0.5 - kaget, 0, 0.5) * Math.sin(kaget * 26) * 1.5 + (t ? Math.sin(t * 2.3 + (aku ? 0 : 1)) * 0.12 : 0);
    c.save(); c.translate(aku ? KITA : DIA, BAMBU - 4); c.scale(aku ? 1 : -1, 1);
    if (j?.air) { c.beginPath(); c.rect(-900, -1400, 1800, 1400 + AIR - BAMBU + 12); c.clip(); }
    c.translate(j?.x || 0, j ? j.y : this.lendut.y); c.lineCap = c.lineJoin = 'round';
    if (bagian === 'belakang') { if (!j) { c.scale(s, s); c.rotate(m * 0.16); tungkai(c, d, false, tendang); } c.restore(); return; }
    c.save(); c.rotate(m); if (j) { c.save(); c.scale(s, s); tungkai(c, d, false, tendang + 0.5); c.restore(); }
    pegang = [q.x / (d.wide || 1), q.y]; const pas = j?.apung ? 0 : clamp(1 - kaget / 0.16, 0, 1);
    c.scale(1 + pas * 0.05, 1 - pas * 0.06); orang(c, 0, 55 * s, s, d, { legs: false, rata: true, t: t && t * 0.8, pose: 'bantal', look: g.state === 'win' && aku ? 0 : 0.8, rasa: f.rasa });
    c.scale(s, s); c.save(); c.translate(q.x, q.y); bantal(c, f.bantal, q.a, q.k, f.gepeng); c.restore(); genggam(c, d, q);
    if (f.pusing) for (let i = 0; i < 3; i++) { const a = (t || 0.4) * 5 + i * TAU / 3; c.save(); c.translate(Math.cos(a) * 52, -158 + Math.sin(a) * 15); bentuk(c, 'M0 -19 L6 -6 L20 -5 L9 4 L13 18 L0 10 L-13 18 L-9 4 L-20 -5 L-6 -6Z', kunyit, TINTA, 4.5); c.restore(); }
    c.restore(); c.scale(s, s); c.rotate(m * (j ? 1 : 0.16)); tungkai(c, d, true, -tendang - (j ? 0.5 : 0)); c.restore();
  }

  /* ---------- benda ---------- */
  bambu(c, g, t) {
    const y = this.lendut.y, lurus = (w, h, dy) => { c.strokeStyle = h; c.lineWidth = w; c.beginPath(); c.moveTo(4, BAMBU + 20 + dy); c.quadraticCurveTo(500, BAMBU + 20 + dy + y * 1.9, 996, BAMBU + 20 + dy); c.stroke(); }, di = x => BAMBU + 20 + y * 1.9 * 2 * (x / 1000) * (1 - x / 1000);
    c.lineCap = 'round'; lurus(56, TINTA, 0); lurus(42, '#8fbf45', 0); lurus(13, '#c9ea86', -11); lurus(9, '#5f8a2e', 14); c.lineCap = 'butt';
    for (const x of [150, 402, 596, 850]) { const v = di(x); c.save(); c.translate(x, v); kotak(c, -9, -25, 18, 50, 8, '#567f2b'); kotak(c, -5, -23, 6, 44, 3, '#d9f2a0'); c.restore(); } c.lineCap = 'round';
    for (const x of [72, 928]) for (const o of [-14, 0, 14]) { garis(c, x + o - 5, BAMBU - 12, x + o + 5, BAMBU + 52, 13, TINTA); garis(c, x + o - 5, BAMBU - 10, x + o + 5, BAMBU + 50, 7, '#f0ddb0'); }
    if (g.level.licin > 1) for (const [x, n] of [[196, 0.2], [440, 0.7], [548, 0], [806, 0.45]]) { const v = di(x), u = t ? (t * 0.5 + n) % 1 : 0.35; garis(c, x - 32, v - 14, x + 32, v - 14, 9, 'rgba(255,255,255,.88)'); bulat(c, x + 48, v - 13, 5, 'rgba(255,255,255,.88)'); c.globalAlpha = 1 - u * u; c.save(); c.translate(x, v + 22 + u * 90); bentuk(c, 'M0 0 q12 20 0 27 q-12 -7 0 -27Z', '#e8b53a', TINTA, 5); c.restore(); c.globalAlpha = 1; }
  }
  /** Daerah merah: di sinilah bantal lawan akan lewat. Kolom berarti dari atas, pita berarti mendatar. Isinya di belakang orang supaya wajah tetap terlihat, garisnya di depan. */
  daerah(c, g, depan) {
    const f = g.lawan; if (f.fase !== 'ancang' || g.state !== 'play' || this.bare) return; const u = clamp(f.lama / f.batas, 0, 1), [x, y, w, h] = f.jurus === 'atas' ? [292, 398, 186, 352] : [196, 486, 336, 128];
    c.save(); c.globalAlpha = clamp(u * 5, 0, 1); c.beginPath(); c.roundRect(x, y, w, h, 34);
    if (!depan) { c.fillStyle = 'rgba(240,33,63,.3)'; c.fill(); }
    c.save(); c.clip(); c.fillStyle = depan ? 'rgba(240,33,63,.2)' : 'rgba(240,33,63,.62)'; if (f.jurus === 'atas') c.fillRect(x, y, w, h * u); else c.fillRect(x + w * (1 - u), y, w * u, h); c.restore(); if (!depan) { c.restore(); return; }
    c.lineWidth = 16; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#fff'; c.setLineDash([24, 17]); c.stroke(); c.setLineDash([]); c.restore();
  }
  /** Jejak ayunan: pita putih yang cepat hilang. */
  jejak(c, g) {
    const f = g.lawan, L = f.fase === 'ayun' ? f.lama / AYUN : f.fase === 'terbuka' ? 1 + f.lama / 0.16 : 9; if (L < 1.9 && L > 0.25) { c.save(); c.globalAlpha = 0.75 * clamp(1.9 - L, 0, 1); c.strokeStyle = '#fff'; c.lineWidth = 30; c.beginPath(); if (f.jurus === 'atas') c.arc(650, 690, 300, -1.75, antara(-1.75, -3.05, clamp(L, 0, 1)), true); else { c.moveTo(690, 612); c.quadraticCurveTo(500, 640, antara(690, 250, clamp(L, 0, 1)), 560); } c.stroke(); c.restore(); }
    if (g.gaya === 'gebuk' && g.lama > 0.06 && g.lama < 0.24) { c.save(); c.globalAlpha = 0.75 * clamp((0.24 - g.lama) / 0.1, 0, 1); c.strokeStyle = '#fff'; c.lineWidth = 26; c.beginPath(); c.arc(350, 690, 290, -1.7, antara(-1.7, -0.2, clamp((g.lama - 0.055) / 0.075, 0, 1))); c.stroke(); c.restore(); }
  }
  /** Kalau lawannya kembar dengan pemain, yang datang warga lain. Nama dan wajahnya harus ikut. */
  rupa(f) { return f.siapa !== this.siapa ? f.siapa : this.siapa === 20 ? 21 : 20; }
  /** Nama dan keseimbangan lawan, di kanan atas arena, tepat di bawah garis waktu. */
  papan(c, g) {
    const f = g.lawan; if (f.fase === 'masuk' && f.lama < 0.3) return; const sisa = f.fase === 'jatuh' ? 0 : 1 - f.goyah, w = 330, x = 640, [lebar, tinggi] = this.layar, sempit = lebar <= 720 && !(tinggi <= 520 && lebar >= 500), y = clamp(((sempit ? 204 : 74) - this.oy) / this.k + 66, 84, 320); this.batang = antara(this.batang ?? sisa, sisa, this.calm ? 1 : 0.2); if (f.fase === 'masuk') this.batang = 1;
    tulis(c, K.namaWarga[this.rupa(f)], x + w, y - 32, 40, '#fff', '#241442', 'right'); kotak(c, x - 7, y - 7, w + 14, 42, 21, TINTA); kotak(c, x, y, w, 28, 14, '#6b4a7e'); if (this.batang > 0.03) kotak(c, x + w * (1 - this.batang), y, w * this.batang, 28, 14, this.batang < 0.35 ? bahaya : kunyit); if (this.batang > 0.1) kotak(c, x + w * (1 - this.batang) + 12, y + 5, w * this.batang - 24, 6, 3, 'rgba(255,255,255,.65)');
  }
  get tinggiTombol() { return clamp(this.B - (this.bawah || 0) / this.k - 112, 1098, 1330); }
  /** Tiga bantal terapung. Layar di atasnya ikut terbagi tiga, jadi tidak harus tepat kena. */
  tombol(c, g, t) {
    const y = this.tinggiTombol, saran = g.tiba != null && (g.calm || (!g.daily && g.index === 0)) ? LAWAN_GERAK[g.lawan.jurus] : g.lawan.fase === 'terbuka' && g.gaya !== 'gebuk' ? 'gebuk' : '', bebas = g.gaya === 'siap' || (g.sisa < 0.18);
    for (const [i, nama, teks, warna, lurik, tinta] of [[0, 'rebah', Alat.t("Rebah"), '#3f8cf0', '#2f74d2', '#fff'], [1, 'nunduk', Alat.t("Nunduk"), '#ffc928', '#f2b010', '#fff'], [2, 'gebuk', Alat.t("Gebuk"), jambu, '#d01f5c', '#fff']]) {
      const x = 170 + i * 330, tekan = clamp(1 - (this.t - (this.tekan[nama] ?? -9)) / 0.2, 0, 1), nyala = saran === nama, apung = t ? Math.sin(t * 1.7 + i * 1.4) * 4 : 0;
      c.save(); c.translate(x, y + apung + tekan * 12); lonjong(c, 0, 82 - tekan * 10, 158, 26, 'rgba(6,46,72,.4)'); const k = 1 + (nyala && t ? Math.abs(Math.sin(t * 9)) * 0.05 : 0); c.scale(k * (1 + tekan * 0.03), k * (1 - tekan * 0.13));
      const P = TOMBOL; if (nyala) { bentuk(c, P, null, TINTA, 34); bentuk(c, P, null, '#fff', 22); } bentuk(c, P, warna, TINTA, 12);
      c.save(); c.clip(POTONG[P]); for (let u = -132; u <= 132; u += 44) garis(c, u, -90, u, 90, 9, lurik); bentuk(c, 'M-160 50 Q0 30 160 50 V90 H-160Z', 'rgba(41,28,54,.16)'); c.restore();
      c.save(); c.translate(0, -28); c.rotate([Math.PI, Math.PI / 2, 0][i]); bentuk(c, 'M-36 -11 H2 V-29 L38 0 L2 29 V11 H-36Z', tinta, TINTA, 9); c.restore();
      c.font = '800 50px Gabarito, sans-serif'; tulis(c, teks, 0, 36, clamp(46 * 250 / c.measureText(teks).width, 36, 43), tinta, TINTA); if (!bebas && !tekan && g.state === 'play') { c.globalAlpha = 0.26; bentuk(c, P, '#12405e'); } c.restore();
    }
  }
  airHidup(c, t, dt) {
    const { L, R, B } = this, lebar = R - L + 300; for (let i = 0; i < 30; i++) { const y = TEPI + 62 + (i * 0.618 % 1) * (B - TEPI - 80), x = L - 150 + (i * 397.3) % lebar + (t ? Math.sin(t * 0.9 + i) * 16 : 0), w = 22 + (i % 5) * 15; garis(c, x - w, y, x + w, y, 5, i % 3 ? 'rgba(214,255,240,.42)' : 'rgba(255,255,255,.62)'); }
    // Ikan mas berputar pelan di bawah permukaan.
    for (let i = 0; i < 3; i++) { const a = (t || 0) * (0.24 + i * 0.05) + i * 2.3, x = 500 + Math.cos(a) * (250 + i * 120), y = 1012 + Math.sin(a) * 34 + i * 8; c.save(); c.globalAlpha = 0.62; c.translate(x, y); c.scale(Math.sin(a) > 0 ? -1 : 1, 0.72); const k = t ? Math.sin(t * 7 + i) * 7 : 0; c.beginPath(); c.moveTo(34, 0); c.quadraticCurveTo(14, -20, -18, -5); c.lineTo(-46, -18 + k); c.lineTo(-38, k); c.lineTo(-46, 18 + k); c.lineTo(-18, 5); c.quadraticCurveTo(14, 20, 34, 0); c.closePath(); c.fillStyle = i % 2 ? '#ffd9a0' : '#ff8a3c'; c.fill(); c.restore(); }
    // Bayangan bambu dan orangnya di air.
    lonjong(c, 500, AIR + 26, 420, 12, 'rgba(8,60,84,.26)'); for (const x of [KITA, DIA]) lonjong(c, x, AIR + 26, 96, 19, 'rgba(8,60,84,.32)');
    for (const r of this.riak) { r.t += dt; if (r.t < 0) continue; const u = r.t / 1.15; c.globalAlpha = clamp(1 - u, 0, 1); c.strokeStyle = '#eafff6'; c.lineWidth = 11 * (1 - u) + 1; c.beginPath(); c.ellipse(r.x, AIR + 14, 46 + u * 210, 12 + u * 50, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; this.riak = this.riak.filter(r => r.t < 1.15);
  }
  ramai(c, g, t) {
    const raut = this.raut(g), lihat = x => clamp((500 - x) / 380, -0.9, 0.9), jarak = 138, rasa = raut === 'kaget' || raut === 'sedih' ? 'kaget' : raut === 'tawa' ? 'tawa' : '', pakai = [this.siapa, this.rupa(g.lawan)];
    for (let i = Math.floor((this.L - 60) / jarak); i <= Math.ceil((this.R + 60) / jarak); i++) { const x = i * jarak - 26; let who = ((i * 17 + 3) % 60 + 60) % 60; while (pakai.includes(who) || who === 26 || who === 51) who = (who + 5) % 60; penonton(c, x, 484 - (i % 2 ? 9 : 0), 0.74, who, { t: t && t + i * 0.7, look: lihat(x), rasa }); }
    // Umbul-umbul merah putih di atas penonton.
    for (let x = Math.floor((this.L - 40) / 560) * 560 + 220; x < this.R + 560; x += 560) { c.strokeStyle = TINTA; c.lineWidth = 6; c.beginPath(); c.moveTo(x, 246); c.quadraticCurveTo(x + 280, 340, x + 560, 246); c.stroke(); for (let k = 1; k < 10; k++) { const u = k / 10, px = x + 560 * u, py = 246 + 188 * u * (1 - u), q = t ? Math.sin(t * 3.2 + k) * 4 : 0; c.beginPath(); c.moveTo(px - 16, py); c.lineTo(px + 16, py); c.lineTo(px + q, py + 37); c.closePath(); c.fillStyle = k % 2 ? '#e5253c' : '#fff'; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 6; c.stroke(); } garis(c, x, 486, x, 232, 19, TINTA); garis(c, x, 486, x, 234, 10, '#e9bd61'); bulat(c, x, 230, 13, TINTA); bulat(c, x, 230, 8, kunyit); }
  }

  main(c, g, t) {
    const dt = clamp(this.t - (this.tadi ?? this.t), 0, 0.05), f = g.lawan, aku = this.pemain(46); this.tadi = this.t; this.siapa = typeof aku === 'number' ? aku : root.Simpan?.wajah;
    // Bambunya memegas setiap kali ada yang kena.
    const l = this.lendut; l.v += (-l.y * 260 - l.v * 7) * dt; l.y = this.calm ? 0 : clamp(l.y + l.v * dt, -16, 26);
    this.rigging('aku', this.sikapKita(g), dt, g.gaya === 'gebuk'); this.rigging('dia', this.sikapDia(g), dt, f.fase === 'ayun');
    for (const [kunci, jatuh, lama, x] of [['aku' + g.lost, g.gaya === 'jatuh', g.lama, KITA - 70], ['dia' + g.urut, f.fase === 'jatuh', f.lama, DIA + 70]]) if (jatuh && lama > 0.44 && !this.cebur[kunci]) { this.cebur[kunci] = true; this.cipratan(x); }
    const wajah = this.rupa(f), kena = this.t - (this.luput?.at ?? -9) < 0.8, raut = this.raut(g), dwi = { s: { bocah: 1.66, ibu: 1.78, bapak: 1.96, guling: 1.84, mbah: 1.78 }[f.jenis], orang: K.WARGA[wajah], goyah: f.goyah, bantal: f.jenis, lintas: this.lintasan(f, 'dia', g), pusing: f.fase === 'terbuka' && f.lama > 0.1, gepeng: f.fase === 'terbuka' ? clamp(0.3 - f.lama, 0, 0.3) * 2 : 0, rasa: g.state === 'lose' || kena ? 'tawa' : f.fase === 'terbuka' || f.fase === 'kena' || f.fase === 'jatuh' ? 'kaget' : f.fase === 'ancang' || f.fase === 'ayun' ? 'marah' : 'iseng' };
    const kita = { s: 1.8, orang: typeof aku === 'number' ? K.WARGA[aku] : aku, goyah: g.goyah, bantal: 'aku', lintas: this.lintasan(null, 'aku', g), pusing: false, gepeng: g.gaya === 'gebuk' && g.sudah ? clamp(0.1 - (g.lama - SAMPAI), 0, 0.1) * 7 : 0, rasa: g.state === 'win' ? 'tawa' : g.gaya === 'jatuh' || g.gaya === 'kena' ? 'kaget' : g.goyah > 0.68 ? 'kaget' : raut };
    this.ramai(c, g, t); this.airHidup(c, t, dt); this.petarung(c, 'aku', kita, g, t, 'belakang'); this.petarung(c, 'dia', dwi, g, t, 'belakang'); this.bambu(c, g, t); this.jejak(c, g);
    // Yang menyerang digambar paling depan, kecuali saat kita nunduk: wajahnya harus tetap terlihat.
    this.daerah(c, g, false); const dulu = (f.fase === 'ayun' || f.fase === 'ancang') && g.gaya !== 'nunduk'; this.petarung(c, dulu ? 'aku' : 'dia', dulu ? kita : dwi, g, t, 'utuh'); this.petarung(c, dulu ? 'dia' : 'aku', dulu ? dwi : kita, g, t, 'utuh'); this.daerah(c, g, true);
    if (this.R > 1180) hewan(c, 'kodok', 1232, 762, 1, { t, bayang: false }); if (this.L < -180 && !this.menu) hewan(c, 'bebek', -150, 900, 1.2, { t, aksi: 'renang' });
    if (!this.menu && !this.bare) { this.papan(c, g); this.tombol(c, g, t); }
  }
};
})(globalThis);
