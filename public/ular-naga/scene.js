// Gambar Ular Naga: tanah lapang terang bulan, obor, gerbang tangan, dan naga dari kain jarik yang memanjang tiap ada teman ikut.
(function (root) {
'use strict';
const { random, clamp } = root.Alat, { TAU, WARGA, TINTA, Lapangan, bentuk, garis, kotak, bulat, lonjong, orang, kepala, hewan, tulis } = root.Kampung, { KIRI, KANAN, ATAS, BAWAH, SELA, GERBANG, JATUH, PINDAH, ANCANG } = root.Sim;
const jambu = '#ed3372', kunyit = '#ffc928', krem = '#fff4d0', CAKRA = 300, TENGAH = 40, TEBAL = 44;
// Yang ikut main: bocah dan remaja. Mbah dan orang tua menonton dari pinggir.
const ANAK = [1, 6, 12, 25, 11, 19, 40, 5, 23, 57, 13, 28, 3, 47, 34, 53, 43, 22, 58, 15, 46, 54, 50, 27, 38, 55, 36, 49];
// Tangan penjaga gerbang: yang dalam terangkat sampai bertemu di tengah, yang luar di pinggang.
for (const [nama, dalam] of [['gapuraKiri', 1], ['gapuraKanan', -1]]) root.Kampung.GAYA[nama] = (o, t) => o === dalam ? [70, -172, 114, -226 + Math.sin(t * 2.4) * 3] : [61, -87, 33, -65];
const siapa = id => ANAK[(id * 5) % ANAK.length];
/* ---------- kain ---------- */
// Tiap ruas kain jarik orang lain: [dasar, corak, jenis]. Coraknya garis putus-putus sepanjang badan, jadi ikut melengkung.
const KAIN = [[jambu, kunyit, 'sisik'], ['#1fb5b0', '#eafff2', 'lurik'], ['#ff8a1f', '#7b2336', 'kotak'], ['#8750cf', '#ffd76a', 'titik'], [kunyit, '#d8362f', 'lurik'], ['#f4f0e2', '#2f5fc4', 'kotak'], ['#5fb446', '#f8ffc9', 'sisik'], ['#e5443a', '#ffe9b0', 'titik']];
const CORAK = {
  sisik: [[[2, 13], 30, 1], [[2, 13], 12, 0]],
  lurik: [[[], 26, 1], [[], 15, 0], [[], 5, 1]],
  kotak: [[[7, 14], 36, 1], [[], 9, 1]],
  titik: [[[0.1, 15], 11, 1]],
};
/** Sepotong badan naga menyusuri titik-titik p. */
function ruas(c, p, [dasar, corak, jenis], tebal = TEBAL) {
  const jalan = () => { c.beginPath(); c.moveTo(p[0].x, p[0].y); c.quadraticCurveTo(p[1].x, p[1].y, p[2].x, p[2].y); };
  c.lineCap = 'butt'; jalan(); c.strokeStyle = TINTA; c.lineWidth = tebal + 11; c.stroke(); c.strokeStyle = dasar; c.lineWidth = tebal; c.stroke();
  for (const [putus, lebar, w] of CORAK[jenis]) { c.lineCap = jenis === 'titik' ? 'round' : 'butt'; c.setLineDash(putus); c.lineDashOffset = -6; c.strokeStyle = w ? corak : dasar; c.lineWidth = lebar * tebal / TEBAL; c.stroke(); }
  c.setLineDash([]); c.lineCap = 'round';
}
/** Kaki yang berlari di bawah kain. langkah -1 sampai 1. */
function kakiLari(c, d, langkah, s = 1) {
  for (const o of [-1, 1]) {
    const naik = Math.max(0, o * langkah) * 11 * s, x = o * 9 * s;
    garis(c, x, -24 * s, x, -5 * s - naik, 12 * s, TINTA); garis(c, x, -24 * s, x, -5 * s - naik, 7 * s, d.skin);
    lonjong(c, x + o * 2 * s, -3 * s - naik, 10 * s, 6.5 * s, TINTA); lonjong(c, x + o * 2 * s, -4 * s - naik, 7 * s, 4 * s, d.pants || '#ef3f6b');
  }
}
/* ---------- kepala naga kardus ---------- */
// Titik nol = tengah wajah pemain, yang mengintip dari mulut naga.
function belakangNaga(c, t) {
  for (let i = 0; i < 9; i++) { c.save(); c.rotate(-2.15 + i * 0.5375 + (t ? Math.sin(t * 5 + i) * 0.05 : 0)); bentuk(c, 'M-17 -44 Q-25 -76 4 -102 Q3 -82 19 -46Z', i % 2 ? '#ff8a1f' : kunyit, TINTA, 7); c.restore(); }
  for (const o of [-1, 1]) { c.save(); c.scale(o, 1); bentuk(c, 'M26 -62 Q34 -96 66 -104 Q60 -92 66 -84 Q52 -82 46 -56Z', krem, TINTA, 7); c.restore(); }
  bentuk(c, 'M-62 8 Q-70 -74 0 -80 Q70 -74 62 8 Q52 62 0 64 Q-52 62 -62 8Z', jambu, TINTA, 9); bentuk(c, 'M-45 10 Q-45 48 0 50 Q45 48 45 10Z', '#6d1238');
}
function depanNaga(c, arah, t) {
  c.save(); c.translate(arah.x * 6, arah.y * 4);
  // Rahang atas menaungi dahi; giginya berderet di tepinya.
  for (let i = -2; i <= 2; i++) { c.save(); c.translate(i * 17, -23 - Math.abs(i) * 1.5); bentuk(c, 'M-8 0 H8 L0 15Z', '#fffdf3', TINTA, 5); c.restore(); }
  bentuk(c, 'M-60 -14 Q-66 -52 -40 -66 Q0 -86 40 -66 Q66 -52 60 -14 Q46 -28 0 -28 Q-46 -28 -60 -14Z', '#f2437f', TINTA, 8);
  bentuk(c, 'M-48 -36 Q-46 -60 -18 -66', null, 'rgba(255,235,215,.6)', 6);
  for (const o of [-1, 1]) { lonjong(c, o * 10, -37, 4.5, 3.4, '#7b1238', o * 0.4); bulat(c, o * 27, -60, 19, TINTA); bulat(c, o * 27, -60, 14, '#fff'); bulat(c, o * 27 + arah.x * 5, -60 + arah.y * 5, 7.5, TINTA); bulat(c, o * 27 + arah.x * 5 - 2.5, -62.5 + arah.y * 5, 2.6, '#fff'); }
  bentuk(c, 'M-10 -74 L0 -92 L10 -74Z', kunyit, TINTA, 6); c.restore();
  // Rahang bawah dan janggut kertas.
  c.save(); c.translate(arah.x * 4, 2 + arah.y * 3); bentuk(c, 'M-46 24 Q-40 40 0 41 Q40 40 46 24 Q50 60 0 64 Q-50 60 -46 24Z', '#f2437f', TINTA, 7);
  for (const i of [-1, 0, 1]) { c.save(); c.translate(i * 15, 62); c.rotate(-i * 0.35 + (t ? Math.sin(t * 7 + i) * 0.12 : 0)); bentuk(c, 'M-8 -2 H8 L0 22Z', i ? '#ff8a1f' : kunyit, TINTA, 5); c.restore(); } c.restore();
}
/* ---------- isi lapangan ---------- */
function gentong(c) { lonjong(c, 0, 2, 44, 13, 'rgba(8,28,52,.4)'); bentuk(c, 'M-27 -66 Q-50 -36 -26 2 Q0 9 26 2 Q50 -36 27 -66Z', '#c8593a', TINTA, 8); bentuk(c, 'M-29 -48 Q-36 -28 -24 -8', null, '#f0935f', 7); bentuk(c, 'M-34 -32 Q0 -20 34 -32', null, '#8c3528', 5); lonjong(c, 0, -67, 32, 11, TINTA); lonjong(c, 0, -67, 26, 7, '#39b7cf'); lonjong(c, -8, -69, 10, 2.5, '#d5f8ff'); }
function ban(c) { lonjong(c, 0, 4, 56, 16, 'rgba(8,28,52,.4)'); for (const [i, w] of ['#4a4f7d', jambu, '#4a4f7d'].entries()) { const y = -6 - i * 22; lonjong(c, 0, y, 52, 20, TINTA); kotak(c, -52, y - 12, 104, 12, 4, TINTA); lonjong(c, 0, y - 2, 46, 15, w); lonjong(c, 0, y - 12, 52, 20, TINTA); lonjong(c, 0, y - 13, 46, 15, w); } lonjong(c, 0, -63, 46, 15, '#6a70a6'); lonjong(c, 0, -62, 25, 8, TINTA); }
function sumur(c) {
  lonjong(c, 0, 8, 78, 24, 'rgba(8,28,52,.4)'); kotak(c, -66, -44, 132, 48, 12, TINTA); lonjong(c, 0, 4, 66, 20, TINTA); kotak(c, -60, -42, 120, 44, 8, '#b9a7cf'); lonjong(c, 0, 2, 60, 15, '#b9a7cf');
  for (const [x, y] of [[-40, -26], [-4, -20], [34, -27], [-22, -5], [18, -3], [50, -8]]) kotak(c, x - 14, y - 6, 27, 12, 5, '#9584b3'); lonjong(c, 0, -44, 66, 20, TINTA); lonjong(c, 0, -45, 60, 16, '#dccfe8'); lonjong(c, 0, -44, 46, 11, '#123a5c'); lonjong(c, 10, -42, 15, 3.5, '#ffeaa6');
  for (const o of [-1, 1]) { garis(c, o * 57, -44, o * 57, -138, 17, TINTA); garis(c, o * 57, -44, o * 57, -138, 9, '#b8743c'); } garis(c, 0, -130, 0, -82, 4, krem); bentuk(c, 'M-15 -84 H15 L11 -60 H-11Z', '#3f8fcf', TINTA, 6); bentuk(c, 'M-84 -132 L0 -182 L84 -132Z', '#d8532f', TINTA, 9); bentuk(c, 'M-56 -142 L0 -174 L56 -142', null, '#ff9a5a', 6);
}
const BENDA = { gentong, ban, sumur };
function obor(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s); lonjong(c, 0, 0, 20, 6, 'rgba(8,28,52,.4)'); garis(c, 0, 0, 0, -118, 17, TINTA); garis(c, 0, 0, 0, -118, 9, '#d7a452'); for (const u of [-32, -66, -98]) garis(c, -5, u, 5, u, 4, '#8f5a22');
  const k = t ? Math.sin(t * 9 + x) * 0.06 : 0; c.translate(0, -116); c.scale(1 + k, 1 - k * 1.6); bentuk(c, 'M-17 2 Q-25 -24 -4 -38 Q-4 -50 5 -62 Q9 -40 19 -26 Q25 -8 16 2Z', '#ff7a1f', TINTA, 6); bentuk(c, 'M-9 0 Q-13 -16 1 -32 Q13 -14 9 0Z', '#ffe476'); c.restore();
}

root.Scene = class extends Lapangan {
  mulaiGame() { super.mulaiGame(); this.tamu = []; this.sentuh = this.angka = null; this.jumlah = 0; this.masuk = -9; }
  latar(c) {
    this.kampung(c, CAKRA, '#22306f', '#1d6a74', true, [['gunung', 240, 0.62], ['joglo', 690, 0.5]]); this.rombongan = ['pikul', 'becak', 'ronda']; this.lintasan = { s: 0.42, awal: 0.3 };
    const { L, R, B } = this, r = random(51), g = c.createLinearGradient(0, CAKRA, 0, B); g.addColorStop(0, '#1f6f76'); g.addColorStop(1, '#154e68'); c.fillStyle = g; c.fillRect(L, CAKRA, R - L, B - CAKRA);
    for (let i = 0; i < 150; i++) { const x = L + r() * (R - L), y = CAKRA + 18 + r() * (B - CAKRA); c.strokeStyle = i % 3 ? '#2b8a86' : '#123f58'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 9, y - 10); c.lineTo(x - 3, y); c.lineTo(x, y - 15); c.lineTo(x + 4, y); c.lineTo(x + 11, y - 9); c.stroke(); }
    // Tanah yang sudah licin diinjak tiap malam. Tepinya tidak rata.
    const tepi = lebih => {
      const w = KANAN - KIRI + 84 + lebih * 2, h = BAWAH - ATAS + 64 + lebih * 2, x0 = 500 - w / 2, y0 = (ATAS + BAWAH) / 2 + 8 - h / 2, j = 120, p = [];
      for (const [cx, cy, a] of [[x0 + w - j, y0 + j, -1], [x0 + w - j, y0 + h - j, 0], [x0 + j, y0 + h - j, 1], [x0 + j, y0 + j, 2]]) for (let i = 0; i <= 8; i++) { const q = (a + i / 8) * Math.PI / 2, n = j + Math.sin(i * 1.9 + a * 2) * 5; p.push([cx + Math.cos(q) * n, cy + Math.sin(q) * n]); if (i === 8) { const [u, v] = [[0, 1], [-1, 0], [0, -1], [1, 0]][a + 1], l = (u ? w : h) - j * 2; for (let k = 1; k < 7; k++) p.push([cx + Math.cos(q) * j + u * l * k / 7 + Math.abs(v) * Math.sin(k * 2.3 + a) * 6, cy + Math.sin(q) * j + v * l * k / 7 + Math.abs(u) * Math.sin(k * 2.1 + a) * 6]); } }
      c.beginPath(); p.forEach(([x, y], i) => { const [u, v] = p[(i + 1) % p.length]; if (!i) c.moveTo((p.at(-1)[0] + x) / 2, (p.at(-1)[1] + y) / 2); c.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); }); c.closePath();
    };
    tepi(15); c.fillStyle = '#123f58'; c.fill(); tepi(0); const tanah = c.createLinearGradient(0, ATAS, 0, BAWAH); tanah.addColorStop(0, '#4fa79b'); tanah.addColorStop(1, '#36838c'); c.fillStyle = tanah; c.fill(); c.save(); c.clip();
    const bulan = c.createRadialGradient(560, 640, 30, 560, 700, 560); bulan.addColorStop(0, 'rgba(232,255,214,.42)'); bulan.addColorStop(1, 'rgba(232,255,214,0)'); c.fillStyle = bulan; c.fillRect(L, ATAS - 60, R - L, B);
    for (let i = 0; i < 120; i++) lonjong(c, 60 + r() * 880, ATAS + r() * (BAWAH - ATAS), 8 + r() * 26, 3 + r() * 5, i % 2 ? 'rgba(18,70,92,.13)' : 'rgba(238,255,224,.13)');
    // Coretan kapur sisa permainan sore tadi.
    c.globalAlpha = 0.3; c.lineCap = c.lineJoin = 'round'; bentuk(c, 'M168 1010 h66 v66 h-66z M234 1010 h66 v66 h-66z M300 1010 h66 v66 h-66z M234 944 h66 v66 h-66z', null, krem, 5); c.beginPath(); c.arc(770, 560, 62, 0.3, 5.7); c.strokeStyle = krem; c.lineWidth = 5; c.stroke(); c.globalAlpha = 1; c.restore();
    for (const [x, y] of this.obor()) { const n = c.createRadialGradient(x, y, 8, x, y, 210); n.addColorStop(0, 'rgba(255,196,84,.62)'); n.addColorStop(1, 'rgba(255,150,60,0)'); c.save(); c.translate(0, y * 0.45); c.scale(1, 0.55); c.fillStyle = n; c.fillRect(x - 220, y - 220, 440, 440); c.restore(); }
    // Tikar untuk anak yang sudah lewat gerbang.
    kotak(c, 190, 340, 620, 40, 8, '#123f58'); kotak(c, 194, 336, 612, 38, 6, '#c9564a'); for (let i = 0; i < 17; i++) kotak(c, 200 + i * 36, 336, 16, 38, 0, i % 2 ? '#f0b54e' : '#8c3350'); kotak(c, 194, 351, 612, 7, 0, 'rgba(255,244,208,.5)');
  }
  obor() { return [[56, 396], [944, 396], [12, 800], [988, 800], [56, 1172], [944, 1172]]; }
  handle(e, g) {
    if (e.type === 'arah') { if (e.x !== undefined) this.sentuh = { x: e.x, y: e.y, t: this.t }; return; }
    if (e.type === 'ikut') { this.pas = { ...e, at: this.t }; this.percik(e.x, e.y - 50, 10, [kunyit, '#fff', '#8ff0e0'], 260); if (e.n >= 5 && e.n % 5 === 0) this.kata(e.x, e.y - 150, Alat.t("{0} anak!", e.n), '#fff', 50); return; }
    if (e.type === 'masuk') { this.masuk = this.t; return; }
    if (e.type === 'lulus') { this.pas = { ...e, at: this.t }; this.masuk = this.t; this.tamu.push({ id: e.id, x: e.x, y: e.y, t: 0 }); if (this.tamu.length > 10) this.tamu.shift(); this.percik(e.x, e.y - 150, 7, [kunyit, jambu, '#35c4c9', '#fff'], 300, 'kertas');
      // Poin satu rombongan dijumlah dalam satu angka yang terus membesar.
      this.jumlah = (e.n > 1 ? this.jumlah : 0) + e.poin; this.words = this.words.filter(w => w !== this.angka); this.kata(e.x, e.y - 236, '+' + this.jumlah.toLocaleString(Alat.locale), '#ffe337', 50 + Math.min(26, e.n * 2.4)); this.angka = this.words.at(-1); return;
    }
    if (e.type === 'rombongan') { if (e.n >= 5) { this.percik(e.x, e.y - 170, 34, [kunyit, jambu, '#35c4c9', '#fff'], 620, 'kertas'); this.kata(e.x, e.y - 320, Alat.t("{0} sekaligus!", e.n), '#fff', 60); } return; }
    if (e.type === 'tabrak') { this.luput = { ...e, at: this.t }; this.getar(15); this.percik(e.x, e.y - 40, 18, ['#eafff2', '#b9e6d4', kunyit], 380, 'asap', 120); this.kata(e.x, e.y - 160, e.why === 'buntut' ? Alat.t("Kusut!") : Alat.t("Aduh!"), '#ffb0c4', 66); return; }
    if (e.type === 'putus') { this.luput = { ...e, at: this.t }; this.getar(7); this.percik(e.x, e.y - 40, 14, ['#eafff2', kunyit], 320); this.kata(e.x, e.y - 130, Alat.t("Putus!"), '#ffb0c4', 58); return; }
    if (e.type === 'win') this.percik(500, 640, 70, [kunyit, jambu, '#35c4c9', '#fff'], 760, 'kertas');
  }
  tunjuk(g, i) { const p = i ? { x: g.gerbang.x, y: g.gerbang.y - 196 } : g.terdekat; return i ? [p.x, p.y] : [p.x, p.y - 122]; }

  /* ---------- naga ---------- */
  /** Mendaftarkan kepala, badan, dan ekor ke `urut` supaya tertumpuk menurut jaraknya. */
  susun(c, g, t, urut) {
    const { me } = g, jatuh = g.fase === 'jatuh', rasa = this.raut(g), angkat = p => ({ x: p.x, y: p.y - TENGAH }), n = g.naga.length, diam = jatuh || g.state !== 'play';
    const titik = [{ x: me.x, y: me.y }, ...g.naga.map(f => g.letak(f))], tengah = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }), langkah = s => diam ? 0 : t ? Math.sin(s / 15) : 0.7;
    if (n) { // ekor: kain menyempit dengan jumbai di ujungnya
      const a = titik[n], b = g.titik(g.s - g.naga[n - 1].s - 34), u = g.titik(g.s - g.naga[n - 1].s - 62); urut.push([Math.min(a.y, u.y) - 1, () => {
        const k = KAIN[g.naga[n - 1].id % KAIN.length], q = angkat(u), m = angkat(b); ruas(c, [angkat(a), m, q], k, 24); const arah = Math.atan2(q.y - m.y, q.x - m.x) + (t ? Math.sin(t * 9) * 0.25 : 0);
        c.save(); c.translate(q.x, q.y); c.rotate(arah); bentuk(c, 'M-6 -13 Q16 -34 50 -26 Q34 -12 54 0 Q34 12 50 26 Q16 34 -6 13Z', kunyit, TINTA, 7); bentuk(c, 'M4 0 H34', null, '#ff8a1f', 7); c.restore();
      }]);
    }
    for (let i = n; i >= 1; i--) {
      const f = g.naga[i - 1], p = titik[i], d = WARGA[siapa(f.id)], kain = KAIN[f.id % KAIN.length], baru = f.gabung < 1, dari = tengah(titik[i - 1], p), ke = i < n ? tengah(p, titik[i + 1]) : g.titik(g.s - f.s - 26);
      if (baru) { urut.push([p.y, () => orang(c, p.x, p.y, 0.54, siapa(f.id), { t, pose: 'lari', langkah: t ? Math.sin(t * 20) : 0.8, rasa: 'tawa', rata: true })]); continue; }
      // Jarak yang melebar saat barisan merapat tetap tersambung kain, tapi tidak lebih dari dua langkah.
      const putus = Math.hypot(titik[i - 1].x - p.x, titik[i - 1].y - p.y) > SELA * 2.2, a = putus ? g.titik(g.s - f.s + 30) : dari;
      urut.push([p.y, () => {
        lonjong(c, p.x, p.y + 2, 30, 9, 'rgba(8,28,52,.36)'); const l = langkah(g.s - f.s + i * 9); c.save(); c.translate(p.x, p.y); kakiLari(c, d, l); c.restore();
        ruas(c, [angkat(a), angkat(p), angkat(ke)], kain); const m = angkat(a); sirip(c, m.x, m.y - TEBAL / 2 - 1, i);
        c.save(); c.translate(p.x, p.y - 82 - Math.abs(l) * 4); c.scale(0.58, 0.58); c.lineCap = c.lineJoin = 'round'; kepala(c, d, 0.9 + (i % 3) * 0.05, clamp(Math.cos(me.a), -1, 1), t > 0 && Math.sin(t * 1.6 + i) > 0.99, rasa === 'kaget' || rasa === 'sedih' ? rasa : this.t - this.masuk < 0.6 ? 'tawa' : ''); c.restore();
      }]);
    }
    urut.push([me.y + 0.5, () => {
      const arah = { x: Math.cos(me.a), y: Math.sin(me.a) }, f = jatuh ? clamp(1 - g.pulih / JATUH, 0, 1) : 0, l = langkah(g.s), pemain = this.pemain(0), d = typeof pemain === 'number' ? WARGA[pemain] : pemain;
      lonjong(c, me.x, me.y + 2, 42, 12, 'rgba(8,28,52,.4)'); c.save(); if (me.kebal > 0 && t && Math.sin(g.t * 26) > 0.2 && g.state === 'play') c.globalAlpha = 0.5;
      c.save(); c.translate(me.x, me.y); kakiLari(c, d, l, 1.15); c.restore(); const buntut = n && !(g.naga[0].gabung < 1) ? tengah(me, titik[1]) : { x: me.x - arah.x * 30, y: me.y - arah.y * 30 }; ruas(c, [angkat(buntut), angkat(me), { x: me.x + arah.x * 12, y: me.y - TENGAH + arah.y * 10 }], KAIN[0], TEBAL + 6);
      c.translate(me.x + arah.x * 12, me.y - 96 - Math.abs(l) * 5 + arah.y * 6 + Math.sin(f * Math.PI) * 26); c.rotate(arah.x * 0.1 + (jatuh ? Math.sin(f * Math.PI) * 0.5 : 0) + l * 0.03); c.scale(0.78, 0.78); c.lineCap = c.lineJoin = 'round';
      belakangNaga(c, t); c.save(); c.translate(arah.x * 3, 6); c.scale(0.94, 0.94); kepala(c, d, 0.95, arah.x, false, jatuh ? 'kaget' : rasa); c.restore(); depanNaga(c, arah, t); c.restore();
      if (jatuh && t) for (let i = 0; i < 3; i++) { const a = t * 5 + i * TAU / 3; c.save(); c.translate(me.x + Math.cos(a) * 56, me.y - 186 + Math.sin(a) * 16); bentuk(c, 'M0 -12 L3.500 -4 L12 -3 L5.500 3 L7.500 11 L0 6.500 L-7.500 11 L-5.500 3 L-12 -3 L-3.500 -4Z', kunyit, TINTA, 4); c.restore(); }
    }]);
    // Panjang barisan, supaya pemain bisa menimbang kapan ke gerbang.
    if (n >= 2 && !jatuh && !this.menu && !this.bare && g.state === 'play') urut.push([9999, () => tulis(c, String(n), me.x, me.y - 212, 46, '#fff', TINTA)]);
  }

  /* ---------- gerbang ---------- */
  gerbang(c, g, t, urut) {
    const q = g.gerbang, k = q.pindah / PINDAH, f = 1 - k * k * (3 - 2 * k), x = q.pindah ? q.dari.x + (q.x - q.dari.x) * f : q.x, y = q.pindah ? q.dari.y + (q.y - q.dari.y) * f : q.y, rasa = this.raut(g), pas = this.t - this.masuk < 0.5, goyang = t ? Math.sin(t * 2.4) * 3 : 0;
    urut.push([y, () => {
      for (const [o, who] of [[-1, 9], [1, 24]]) {
        const u = x + o * GERBANG; orang(c, u, y, 0.8, who, { t, rata: true, look: clamp((g.me.x - u) / 260, -1, 1), rasa: rasa === 'kaget' ? 'kaget' : pas ? 'tawa' : '', pose: q.pindah ? 'lari' : o < 0 ? 'gapuraKiri' : 'gapuraKanan', langkah: q.pindah && t ? Math.sin(t * 18) : 0 });
      }
      if (q.pindah) return; const a = y - 184 + goyang; for (const o of [-1, 1]) { bulat(c, x + o * 11, a, 16, TINTA); bulat(c, x + o * 11, a, 11, WARGA[o < 0 ? 9 : 24].skin); }
      // Selendang dan lampion di tangan: penanda gerbang yang terlihat dari jauh.
      for (const o of [-1, 1]) { c.save(); c.translate(x + o * 50, a + 54); c.rotate(t ? Math.sin(t * 2.6 + o) * 0.12 : 0); garis(c, 0, -18, 0, 2, 5, TINTA); lonjong(c, 0, 18, 18, 20, TINTA); lonjong(c, 0, 18, 13, 15, pas ? '#fff3a8' : o < 0 ? jambu : kunyit); garis(c, 0, 6, 0, 30, 3, 'rgba(90,20,40,.45)'); garis(c, 0, 38, 0, 50, 5, kunyit); c.restore(); }
    }]);
  }
  /** Cahaya di tanah di antara kedua orang: lewat sini. */
  ambang(c, g, t) {
    const q = g.gerbang; if (q.pindah) return; const siap = g.naga.length > 0, k = t && siap ? 0.5 + 0.5 * Math.sin(t * 4) : 0.6; c.save(); c.translate(q.x, q.y); lonjong(c, 0, 0, GERBANG - 20, 34, siap ? `rgba(255,214,70,${0.42 + k * 0.3})` : 'rgba(255,244,200,.2)');
    if (siap) { const o = g.me.y > q.y ? -1 : 1; for (const i of [0, 1, 2]) { c.save(); c.translate(0, -o * (70 - i * 30) + (t ? ((t * 46) % 30) * o : 0)); c.globalAlpha = 0.35 + i * 0.25; c.scale(1, o); bentuk(c, 'M-24 -9 L0 9 L24 -9', null, TINTA, 17); bentuk(c, 'M-24 -9 L0 9 L24 -9', null, '#ffe476', 9); c.restore(); } } c.restore();
  }
  main(c, g, t) {
    const dt = clamp(this.t - (this.tadi ?? this.t), 0, 0.05), rasa = this.raut(g), { me } = g, urut = []; this.tadi = this.t;
    // Anak yang sudah lewat berlari ke tikar, lalu menonton.
    const muat = this.tamu.length; this.tamu.forEach((b, i) => { b.t += this.calm ? 1 : dt; const f = clamp(b.t / 0.9, 0, 1), k = f * f * (3 - 2 * f), x = 500 + (i - (muat - 1) / 2) * 62; b.tx = b.tx === undefined ? x : b.tx + (x - b.tx) * Math.min(1, dt * 6); const u = b.x + (b.tx - b.x) * k, v = b.y + (372 - b.y) * k; urut.push([f < 1 ? v : 372, () => orang(c, u, v, 0.5, siapa(b.id), { t: t && t + i, rasa: 'tawa', pose: f < 1 ? 'lari' : i % 3 ? 'tepuk' : 'dada', langkah: f < 1 && t ? Math.sin(t * 20) : 0 })]); });
    for (const [x, who] of [[128, 29], [872, 8]]) urut.push([372, () => orang(c, x, 372, 0.6, who, { t, pose: 'jongkok', rasa: rasa === 'kaget' ? 'kaget' : '', look: clamp((me.x - x) / 300, -1, 1) })]);
    if (this.L < -200) for (const [x, y, who] of [[-110, 640, 20], [-190, 960, 41]]) urut.push([y, () => orang(c, x, y, 0.92, who, { t: t && t + y, pose: 'bawa', look: 0.8 })]);
    if (this.R > 1200) { urut.push([660, () => orang(c, 1110, 660, 0.92, 17, { t, pose: 'bawa', look: -0.8 })]); urut.push([980, () => hewan(c, 'kucing', 1150, 980, 1.1, { t, arah: -1, aksi: 'tidur' })]); }
    for (const [x, y] of this.obor()) urut.push([y, () => obor(c, x, y, 0.94, t)]);
    this.ambang(c, g, t);
    for (const b of g.kambing) if (b.fase === 'ancang') { const k = clamp(b.t / ANCANG, 0, 1); c.save(); c.globalAlpha = 0.75; c.setLineDash([30, 26]); c.lineDashOffset = t ? -b.arah * t * 130 : 0; garis(c, KIRI - 20, b.y, KANAN + 20, b.y, 15, '#ff5470'); c.restore(); urut.push([9998, () => { c.save(); c.translate(b.arah > 0 ? KIRI + 10 : KANAN - 10, b.y - 138); c.scale(1 + 0.16 * Math.sin(k * 18), 1 + 0.16 * Math.sin(k * 18)); bulat(c, 0, 0, 37, TINTA); bulat(c, 0, 0, 30, '#ff4f68'); kotak(c, -5, -19, 10, 24, 5, '#fff'); bulat(c, 0, 14, 6, '#fff'); c.restore(); }]); }
    for (const b of g.benda) urut.push([b.y + 8, () => { c.save(); c.translate(b.x, b.y + 8); BENDA[b.jenis](c); c.restore(); }]);
    for (const b of g.kambing) { const x = b.fase === 'ancang' ? b.x + b.arah * 40 * clamp(b.t / ANCANG, 0, 1) : b.x; urut.push([b.y, () => hewan(c, 'kambing', x, b.y + (b.fase === 'jalan' && t ? -Math.abs(Math.sin(t * 13)) * 13 : 0), 0.92, { t, arah: b.arah })]); }
    for (const b of g.anak) {
      const f = b.dari ? clamp(b.t / 0.6, 0, 1) : 1, k = f * (2 - f), x = b.dari ? b.dari.x + (b.x - b.dari.x) * k : b.x, y = b.dari ? b.dari.y + (b.y - b.dari.y) * k : b.y, muncul = b.dari || this.calm ? 1 : 1 - (1 - clamp(b.t / 0.3, 0, 1)) ** 3, lompat = b.dari ? Math.sin(f * Math.PI) * 46 : 0, lari = b.lari || f < 1;
      const lingkar = 0.5 + (t ? 0.5 * Math.sin(t * 4 + b.id) : 0); lonjong(c, x, y, 46 * muncul, 20 * muncul, `rgba(255,244,190,${0.24 + lingkar * 0.16})`);
      urut.push([y, () => { lonjong(c, x, y + 2, 25, 8, 'rgba(8,28,52,.36)'); orang(c, x, y - lompat, 0.56 * muncul, siapa(b.id), { t: t && t + b.id, shadow: false, pose: lari ? 'lari' : 'dada', langkah: lari && t ? Math.sin(t * 19) : 0, rasa: f < 1 ? 'kaget' : b.iseng && b.tenaga > 0 ? 'iseng' : b.iseng ? 'kantuk' : '', mood: 0.95, look: clamp((me.x - x) / 260, -1, 1) }); }]);
    }
    // Jejak tujuan jari: lingkaran yang mengecil di tempat yang disentuh.
    if (this.sentuh && g.tuju && g.state === 'play') { const f = clamp((this.t - this.sentuh.t) / 0.35, 0, 1), r = 40 - 16 * f; c.save(); c.translate(g.tuju.x, g.tuju.y); c.scale(1, 0.55); for (const [w, h] of [[TINTA, 15], ['#fff', 7]]) { c.strokeStyle = w; c.lineWidth = h; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } c.restore(); }
    this.susun(c, g, t, urut); this.gerbang(c, g, t, urut); urut.sort((a, b) => a[0] - b[0]); for (const [, f] of urut) f();
  }
};
/** Sirip punggung di sambungan kain. */
function sirip(c, x, y, i) { c.save(); c.translate(x, y); bentuk(c, 'M-13 5 Q-5 -4 0 -21 Q5 -4 13 5Z', i % 2 ? kunyit : '#ff8a1f', TINTA, 6); c.restore(); }
Object.assign(root.Scene, { KAIN, siapa });
})(globalThis);
