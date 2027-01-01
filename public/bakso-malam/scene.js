// Gambar Bakso Malam: jalan kampung malam hari, pembeli di seberang gerobak, dan meja racik.
(function (root) {
'use strict';
const { random, clamp } = root.Alat, { TAU, Panggung, bulat, lonjong, kotak, tulis, orang, house, palm, mix2, hewan } = root.Kampung, { BAHAN, SLOTS, READY, SOFT } = root.Sim;
const BOX = i => ({ x: 134 + (i % 4) * 244, y: 868 + Math.floor(i / 4) * 178 }), POT = [{ x: 178, y: 668 }, { x: 822, y: 668 }], BOWL = { x: 500, y: 690 };

/** Satu bahan, kira-kira selebar 60 x s. */
function bahan(c, id, x, y, s = 1, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
  if (id === 'mi' || id === 'bihun') { const a = id === 'mi' ? ['#d98a12', '#ffcb3d'] : ['#a9b6c9', '#ffffff']; for (const [k, w] of [[a[0], 9], [a[1], 5.5]]) { c.strokeStyle = k; c.lineWidth = w; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse((i - 1.5) * 8, (i % 2) * 6 - 3 + Math.sin(t + i) * 1.5, 21 - i, 13, i * 0.7, 0, TAU); c.stroke(); } } }
  if (id === 'halus') { bulat(c, 0, 0, 23, '#8e6a5c'); bulat(c, 1, -2, 21, '#c79f8c'); lonjong(c, 7, -10, 7, 4, '#f3dccd', 0.5); }
  if (id === 'urat') { bulat(c, 0, 0, 25, '#5a3329'); bulat(c, 1, -2, 23, '#8f5745'); c.fillStyle = '#6e3f31'; for (const [a, b] of [[-9, -8], [6, -13], [12, 3], [-3, 6], [-14, 5], [3, -2], [5, 13]]) { c.beginPath(); c.arc(a, b, 3.6, 0, TAU); c.fill(); } c.strokeStyle = '#d9a48c'; c.lineWidth = 3; c.beginPath(); c.arc(0, -2, 16, 4.4, 5.4); c.stroke(); }
  if (id === 'tahu') { c.rotate(-0.12); kotak(c, -25, -19, 50, 40, 9, '#b9701c'); kotak(c, -25, -21, 50, 33, 9, '#f0a63a'); kotak(c, -17, -15, 34, 20, 6, '#fff0c4'); bulat(c, -6, -7, 2.5, '#e0c27c'); bulat(c, 7, -3, 2.5, '#e0c27c'); }
  if (id === 'pangsit') { c.fillStyle = '#b9701c'; c.beginPath(); c.moveTo(-30, 14); c.quadraticCurveTo(-14, -30, 2, -26); c.quadraticCurveTo(20, -30, 30, 14); c.quadraticCurveTo(0, 28, -30, 14); c.fill(); c.fillStyle = '#ffc85e'; c.beginPath(); c.moveTo(-26, 10); c.quadraticCurveTo(-12, -24, 2, -21); c.quadraticCurveTo(17, -25, 26, 10); c.quadraticCurveTo(0, 21, -26, 10); c.fill(); c.strokeStyle = '#d98f2b'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(2, -19); c.lineTo(-6, 9); c.moveTo(3, -19); c.lineTo(12, 7); c.stroke(); }
  if (id === 'sawi') for (const [a, k] of [[-0.75, '#1f8a4c'], [0.75, '#1f8a4c'], [0, '#3dbb67']]) { c.save(); c.rotate(a); lonjong(c, 0, -14, 14, 19, k); c.strokeStyle = '#e6f7d0'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 20); c.lineTo(0, -16); c.stroke(); c.restore(); }
  if (id === 'sambal') { lonjong(c, 0, 5, 28, 17, '#fbfdf8'); lonjong(c, 0, 2, 22, 11, '#c4161c'); lonjong(c, -3, 0, 15, 6, '#ee3a2b'); for (const [a, b] of [[-9, 1], [2, 4], [8, -1]]) bulat(c, a, b, 2.2, '#ffd23f'); }
  c.restore();
}

class Gerobak extends Panggung {
  latar(c) {
    const rnd = random(5), { L, T, R, B } = this, w = R - L, sky = c.createLinearGradient(0, T, 0, 520); sky.addColorStop(0, '#141842'); sky.addColorStop(0.6, '#3a2f7a'); sky.addColorStop(1, '#8a4a86'); c.fillStyle = sky; c.fillRect(L, T, w, B - T);
    for (let i = 0; i < 90; i++) bulat(c, L + rnd() * w, T + rnd() * (330 - T), 1 + rnd() * 2.4, `rgba(255,246,210,${0.35 + rnd() * 0.6})`); bulat(c, 800, 92, 88, 'rgba(255,240,190,.13)'); bulat(c, 800, 92, 50, '#fff0b8'); bulat(c, 780, 80, 44, 'rgba(255,255,255,.35)');
    root.Kampung.tempat(c, this.tempat = [['bianglala', 336, 1], ['masjid', 690, 1.05], ['bianglala', 1330, 1]], 400, { malam: true });
    for (let x = L - 60; x < R; x += 330) palm(c, x + rnd() * 120, 500, 220 + rnd() * 60, rnd, true); for (let x = L - 40; x < R + 40;) { const hw = 220 + rnd() * 120; house(c, x, hw, 306 + rnd() * 34, 560, rnd, true); x += hw + 14; }
    c.fillStyle = '#2b2758'; c.fillRect(L, 470, w, 90); c.fillStyle = 'rgba(255,212,92,.16)'; c.beginPath(); c.ellipse(500, 520, 620, 60, 0, 0, TAU); c.fill();
    // lampu bohlam di kabel
    c.strokeStyle = '#141842'; c.lineWidth = 5; c.beginPath(); for (let x = L - 100 - ((L - 100) % 400); x < R + 400; x += 400) { c.moveTo(x, 8); c.quadraticCurveTo(x + 200, 62, x + 400, 8); } c.stroke();
    for (let x = Math.floor(L / 100) * 100; x < R + 100; x += 100) { const u = (((x % 400) + 400) % 400) / 400, y = 8 + 4 * u * (1 - u) * 27 + 14; bulat(c, x, y, 34, 'rgba(255,212,92,.16)'); kotak(c, x - 6, y - 12, 12, 11, 3, '#141842'); bulat(c, x, y + 6, 12, '#ffe58a'); }
    // gerobak
    kotak(c, L - 40, 536, w + 80, B - 500, 0, '#7c2f22'); c.fillStyle = '#b8452b'; c.fillRect(L, 548, w, 212); c.fillStyle = '#e8632f'; c.fillRect(L, 536, w, 26); c.fillStyle = '#ffb52e'; c.fillRect(L, 536, w, 9);
    c.fillStyle = '#d9dfe6'; c.fillRect(L, 580, w, 180); c.fillStyle = '#f2f5f7'; c.fillRect(L, 580, w, 16); c.fillStyle = 'rgba(29,35,89,.07)'; for (let x = L; x < R; x += 160) { c.beginPath(); c.moveTo(x, 596); c.lineTo(x + 60, 596); c.lineTo(x + 10, 760); c.lineTo(x - 50, 760); c.fill(); }
    c.fillStyle = '#1f5fa8'; c.fillRect(L, 760, w, B - 760); c.fillStyle = '#2f7fd0'; c.fillRect(L, 760, w, 12);
    if (!this.menu && (R > 1080 || L < -80)) for (const x of [-250, -660, -1070, 1250, 1660, 2070]) { c.save(); c.translate(x, 960); tulis(c, 'BAKSO', 0, -40, 74, '#ffd23f', '#a3124a'); tulis(c, 'urat halus', 0, 34, 42, '#fff', '#a3124a'); c.restore(); }
    for (let i = 0; i < 8; i++) { const b = BOX(i); kotak(c, b.x - 114, b.y - 74, 228, 164, 26, '#143e74'); kotak(c, b.x - 114, b.y - 80, 228, 158, 26, '#e7edf3'); kotak(c, b.x - 102, b.y - 68, 204, 106, 18, '#b4c3d3'); kotak(c, b.x - 102, b.y - 60, 204, 98, 18, '#cfdae5'); }
  }
  mulaiGame() { this.press = {}; }
  pick(p) { for (let i = 0; i < 8; i++) { const b = BOX(i); if (Math.abs(p.x - b.x) < 120 && Math.abs(p.y - b.y) < 88) return { kind: 'bahan', id: BAHAN[i].id }; } for (const [i, q] of POT.entries()) if (Math.hypot(p.x - q.x, p.y - q.y) < 135) return { kind: 'panci', i }; if (Math.hypot(p.x - BOWL.x, p.y - BOWL.y) < 145) return { kind: 'mangkuk' }; if (p.y < 560) return { kind: 'pembeli', i: SLOTS.reduce((a, x, i) => Math.abs(x - p.x) < Math.abs(SLOTS[a] - p.x) ? i : a, 0) }; return null; }
  handle(e, g) {
    if (e.id && ['isi', 'rebus', 'penuh'].includes(e.type)) this.press[e.id] = e.type === 'penuh' ? -0.35 : 0.2; const s = e.slot != null ? SLOTS[e.slot] : 0;
    if (e.type === 'isi') this.percik(BOWL.x, BOWL.y - 20, 5, ['#ffe2a8', '#fff'], 150); if (e.type === 'rebus') this.percik(POT[e.pot].x, POT[e.pot].y - 20, 7, ['#bfe6f2', '#fff'], 170); if (e.type === 'angkat') this.percik(POT[e.pot].x, POT[e.pot].y - 30, 8, ['#ffcb3d', '#fff'], 190);
    if (e.type === 'mentah') this.kata(POT[e.pot].x, POT[e.pot].y - 110, Alat.t("Belum matang"), '#fff', 42); if (e.type === 'lembek') this.kata(POT[e.pot].x, POT[e.pot].y - 110, Alat.t("Lembek, dibuang"), '#ffb3aa', 42);
    if (e.type === 'saji') { this.kata(s, 330, '+' + e.n, '#ffd23f', 62); this.percik(s, 380, 18, ['#ffd23f', '#e6266e', '#fff'], 360, 'kertas'); } if (e.type === 'salah') { this.kata(s, 330, Alat.t("Bukan pesananku"), '#ffb3aa', 42); this.getar(5); } if (e.type === 'pergi') { this.kata(s, 330, Alat.t("Lama!"), '#ff8a7c', 56); this.getar(10); }
    if (e.type === 'win') for (const x of SLOTS) this.percik(x, 300, 26, ['#e6266e', '#ffd23f', '#12a59b', '#fff'], 600, 'kertas');
  }
  pesanan(c, k, x, t) {
    const list = Object.entries(k.order).flatMap(([id, n]) => Array(n).fill(id)), cols = Math.min(4, Math.max(3, Math.ceil(list.length / 2))), rows = Math.ceil(list.length / cols), w = 26 + cols * 60, h = 34 + rows * 60, y = 252 - h, f = clamp(k.left / k.max, 0, 1), j = k.shake > 0 && !this.calm ? Math.sin(k.shake * 60) * 7 : 0; c.save(); c.translate(x + j, 0);
    c.fillStyle = '#141842'; c.beginPath(); c.moveTo(-16, 246); c.lineTo(18, 246); c.lineTo(4, 280); c.fill(); kotak(c, -w / 2 - 5, y - 5, w + 10, h + 10, 27, '#141842'); kotak(c, -w / 2, y, w, h, 22, '#fbfdf8'); c.fillStyle = '#fbfdf8'; c.beginPath(); c.moveTo(-12, 249); c.lineTo(13, 249); c.lineTo(3, 270); c.fill();
    list.forEach((id, i) => { const r = Math.floor(i / cols), n = Math.min(cols, list.length - r * cols); bahan(c, id, ((i % cols) - (n - 1) / 2) * 60, y + 38 + r * 60, 0.92); }); kotak(c, -w / 2 + 14, 252 - 20, w - 28, 10, 5, '#d6ddd8'); kotak(c, -w / 2 + 14, 252 - 20, Math.max(10, (w - 28) * f), 10, 5, f > 0.5 ? '#2fa55a' : f > 0.25 ? '#ff9d1f' : '#e2322f'); c.restore();
  }
  panci(c, p, q, t) {
    const hot = !!p, { x, y } = q;
    lonjong(c, x, y + 62, 124, 30, 'rgba(29,35,89,.25)');
    for (const o of [-1, 1]) {
      kotak(c, x + o * 120 - 23, y - 18, 46, 23, 9, '#303652');
      kotak(c, x + o * 120 - 17, y - 14, 34, 6, 3, '#737c9b');
    }
    kotak(c, x - 108, y - 26, 216, 96, 34, '#475476');
    kotak(c, x - 105, y - 26, 197, 88, 28, '#8794ad');
    kotak(c, x - 77, y - 24, 25, 80, 10, '#acbbcf');
    kotak(c, x - 45, y - 24, 9, 80, 5, '#c4cfe0');
    for (const o of [-1, 1]) bulat(c, x + o * 89, y + 16, 5, '#dee6f3');
    lonjong(c, x, y - 26, 112, 47, '#d7e3eb');
    lonjong(c, x, y - 26, 104, 42, '#536283');
    lonjong(c, x, y - 24, 97, 37, '#8a5b34');
    lonjong(c, x, y - 21, 92, 32, '#c98c4c');
    for (let i = 0; i < 6; i++) { const a = i * 1.1 + t * (hot ? 2 : 0.5), r = 5 + 5 * ((t * (hot ? 1.7 : 0.6) + i * 0.37) % 1); c.strokeStyle = 'rgba(255,240,210,.65)'; c.lineWidth = 3; c.beginPath(); c.arc(q.x + Math.cos(a * 2.3) * 66, q.y - 21 + Math.sin(a * 1.7) * 18, r, 0, TAU); c.stroke(); }
    if (p) { const ok = p.t >= READY, bad = p.t > SOFT, f = ok ? clamp(1 - (p.t - READY) / (SOFT - READY), 0, 1) : p.t / READY; c.globalAlpha = bad ? 0.75 : 1; bahan(c, p.id, q.x, q.y - 32 + Math.sin(t * 7) * 3, bad ? 2.1 : 1.6, t * 3); c.globalAlpha = 1; c.lineCap = 'round'; c.strokeStyle = '#141842'; c.lineWidth = 20; c.beginPath(); c.arc(q.x, q.y - 28, 122, 0, TAU); c.stroke(); c.strokeStyle = bad ? '#e2322f' : ok ? '#43c96f' : '#ffd23f'; c.lineWidth = 11; c.beginPath(); c.arc(q.x, q.y - 28, 122, -Math.PI / 2, -Math.PI / 2 + TAU * (bad ? 1 : f)); c.stroke(); if (ok && !this.menu) tulis(c, bad ? Alat.t("Lembek") : Alat.t("Angkat!"), q.x, q.y + 38, 38, bad ? '#ffb3aa' : '#fff'); }
    for (let i = 0; i < 3; i++) { const u = (t * 0.35 + i / 3) % 1; c.globalAlpha = 0.2 * (1 - u); bulat(c, q.x + Math.sin(u * 5 + i * 2) * 26 + (i - 1) * 36, q.y - 60 - u * 120, 18 + u * 26, '#fff'); } c.globalAlpha = 1;
  }
  mangkuk(c, g, x, y) {
    lonjong(c, x, y + 66, 122, 24, 'rgba(29,35,89,.28)'); c.fillStyle = '#c9d6df'; c.beginPath(); c.moveTo(x - 132, y - 24); c.quadraticCurveTo(x - 110, y + 70, x - 44, y + 70); c.lineTo(x + 44, y + 70); c.quadraticCurveTo(x + 110, y + 70, x + 132, y - 24); c.fill(); c.fillStyle = '#fbfdf8'; c.beginPath(); c.moveTo(x - 132, y - 24); c.quadraticCurveTo(x - 110, y + 62, x - 50, y + 62); c.lineTo(x + 20, y + 62); c.quadraticCurveTo(x + 84, y + 62, x + 112, y - 24); c.fill();
    lonjong(c, x, y - 24, 132, 46, '#fbfdf8');
    lonjong(c, x, y - 24, 125, 40, '#318d86');
    lonjong(c, x, y - 24, 121, 37, '#fbfdf8');
    lonjong(c, x, y - 22, 116, 33, g.count ? '#a5632a' : '#becdda');
    lonjong(c, x, y - 19, 111, 30, g.count ? '#de9746' : '#e8eef0');
    if (g.count) {
      for (const [a, b, r] of [[-85,-12,7], [-60,-34,5], [8,-25,5], [44,-8,8], [90,-23,6]]) {
        lonjong(c, x + a, y + b, r, r * 0.55, '#ffc16b');
        lonjong(c, x + a - 1, y + b - 1, r * 0.65, r * 0.26, '#ffde8b');
      }
    }
    this.ayam(c, x, y + 40);
    const at = { mi: [-44, -26, 1.5], bihun: [38, -28, 1.5], sawi: [74, -36, 1.05], tahu: [-78, -30, 0.95], pangsit: [66, -8, 1], sambal: [-28, -6, 0.75] }; for (const id of ['mi', 'bihun', 'tahu', 'sawi', 'pangsit', 'sambal']) if (g.bowl[id]) bahan(c, id, x + at[id][0], y + at[id][1], at[id][2]); let n = 0; for (const id of ['halus', 'urat']) for (let i = 0; i < (g.bowl[id] || 0); i++, n++) bahan(c, id, x - 52 + n * 24 + (n % 2) * 6, y - 38 + (n % 2) * 24, 1.05);
  }
  ayam(c, x, y) {
    c.save(); c.translate(x, y);
    for (const o of [-1, 1]) {
      lonjong(c, o * 62, -2, 14, 5, '#278571', -o * 0.5);
      lonjong(c, o * 48, 3, 9, 4, '#67ab63', o * 0.45);
      bulat(c, o * 79, -12, 4, '#db413a');
    }
    for (const o of [-1, 1]) kotak(c, o * 6 - 1, 9, 3, 8, 1, '#683449');
    for (const a of [0.1, 0.55, 1]) lonjong(c, -20, -4, 14, 5, '#195653', a);
    lonjong(c, 0, 0, 19, 13, '#d63330');
    lonjong(c, -3, 0, 10, 6, '#ff7c30', 0.23);
    c.fillStyle = '#ee9929'; c.beginPath(); c.moveTo(19, -10); c.lineTo(31, -5); c.lineTo(18, -3); c.fill();
    bulat(c, 15, -7, 9, '#d63330');
    for (const a of [10, 16, 21]) bulat(c, a, -15, 3.5, '#d63330');
    bulat(c, 17, -9, 3, '#fff'); bulat(c, 18, -9, 1.7, '#1d2359');
    c.restore();
  }
  draw(g, dt) {
    const c = this.mulai(dt), t = this.calm ? 0 : this.t; root.Kampung.tempat(c, this.tempat, 400, { malam: true, t }); root.Kampung.lewat(c, ['ronda', 'becak', 'pikul'], this.L, this.R, 540, t, { s: 0.62, awal: 0.3, malam: true }); g.queue.forEach((k, i) => { if (!k) return; const come = Math.min(1, k.age / 0.35), go = k.gone ? Math.max(0, (k.gone - 0.25) / 0.45) : 0, x = SLOTS[i] + (1 - come) * (1 - come) * (i - 1 || 1) * 300 + go * go * (i - 1 || 1) * 420, f = k.left / k.max; orang(c, x, 636, 1.5, k.who, { mood: k.gone ? (k.happy ? 1 : 0) : clamp(f * 1.3, 0, 0.85), t, arms: k.gone && k.happy ? 1 : 0, legs: false, pose: k.gone ? '' : k.age < 1.3 ? 'dada' : f < 0.45 ? 'dagu' : '', rasa: k.shake > 0 ? 'kaget' : !k.gone && f < 0.22 ? 'marah' : '' }); });
    for (const [x, warna, f] of [[346, 'oren', 0], [660, 'hitam', 2.6]]) hewan(c, 'kucing', x, 632 - 26 * Math.max(0, Math.sin(t * 0.5 + f)) * (this.calm ? 0 : 1), 0.95, { t: t + f, warna, lirik: Math.sin(t + f), bayang: false }); // mengintip dari balik gerobak
    c.drawImage(this.back, 0, (this.oy + 536 * this.k) * this.s / this.k, this.back.width, this.back.height, this.L, 536, this.R - this.L, this.B - this.T); g.queue.forEach((k, i) => { if (k && !k.gone && k.age > 0.25) this.pesanan(c, k, SLOTS[i], t); });
    POT.forEach((q, i) => this.panci(c, g.pots[i], q, t)); this.mangkuk(c, g, BOWL.x, BOWL.y);
    BAHAN.forEach((b, i) => { const q = BOX(i), on = g.level.items.includes(b.id), p = this.press[b.id] || 0; this.press[b.id] = Math.abs(p) < dt ? 0 : p - Math.sign(p) * dt; const j = p < 0 ? Math.sin(p * 60) * 6 : 0, s = 1 - Math.max(0, p) * 0.6; c.globalAlpha = on ? 1 : 0.28; for (const [a, o, z] of [[-52, 2, 0.92], [50, 0, 0.92], [0, -8, 1.12]]) bahan(c, b.id, q.x + a + j, q.y - 14 + o, z * 1.15 * s); tulis(c, Alat.t(b.name), q.x, q.y + 57, 36, '#1d2359', null); c.globalAlpha = 1; });
    this.selesai(dt);
  }
}
Gerobak.bahan = bahan; root.Scene = Gerobak;
})(globalThis);
