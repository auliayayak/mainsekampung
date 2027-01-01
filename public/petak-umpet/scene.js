// Gambar Petak Umpet: halaman menjelang magrib, sorot mata yang jaga, dan benda untuk bersembunyi.
(function (root) {
'use strict';
const { random, clamp } = root.Alat, { TAU, Panggung, bulat, lonjong, kotak, tulis, orang, mix2 } = root.Kampung, { TIANG, LAPANG } = root.Sim;
const ME = { shirt: '#e6266e', skin: '#b9794a', hair: '#241a1c', style: 'cepak', pants: '#ffd23f' }, JAGA = [{ shirt: '#ff8a1f', skin: '#8f5a34', hair: '#1b1416', style: 'cepak', wide: 1.2, pants: '#1b1b2b' }, { shirt: '#ffd23f', skin: '#c08150', hair: '#241a1c', style: 'kuncir', pants: '#0c6b55' }], BAY = 'rgba(28,18,74,.34)';

/** Benda sembunyi; (x, y) tengahnya. Digambar sedikit dari depan. */
function benda(c, o, lit) {
  const { x, y, kind, s } = o; c.save(); c.translate(x, y); lonjong(c, 26, 34, 84, 34, BAY);
  if (kind === 'semak') { for (const [a, b, r, k] of [[-40, 6, 34, '#1d6f63'], [40, 8, 34, '#1d6f63'], [0, 14, 42, '#1d6f63'], [-24, -18, 36, '#2a9478'], [26, -16, 37, '#2a9478'], [0, -38, 32, '#3fb58a'], [-36, -8, 24, '#3fb58a'], [18, -30, 22, '#62cf9b']]) bulat(c, a, b, r, k); for (let i = 0; i < 7; i++) bulat(c, Math.cos(i * 2.1 + s * 6) * 44, -10 + Math.sin(i * 2.1 + s * 6) * 34, 6, s > 0.5 ? '#ff9ec4' : '#ffe45c'); }
  if (kind === 'drum') { kotak(c, -48, -58, 96, 104, 16, '#c25a08'); kotak(c, -48, -58, 60, 104, 16, '#ff8a1f'); c.fillStyle = '#c25a08'; for (const q of [-26, 4]) c.fillRect(-48, q, 96, 7); lonjong(c, 0, -58, 48, 20, '#ffb066'); lonjong(c, 0, -57, 38, 14, '#6a3208'); }
  if (kind === 'gerobak') { for (const q of [-46, 46]) { bulat(c, q, 38, 22, '#1b1b2b'); bulat(c, q, 38, 9, '#d9c7a8'); } kotak(c, -66, -22, 132, 58, 10, '#8a4a2a'); kotak(c, -66, -22, 132, 24, 10, '#b9693c'); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fbfdf8' : '#12a59b'; c.beginPath(); c.moveTo(-72 + i * 24, -74); c.lineTo(-48 + i * 24, -74); c.lineTo(-48 + i * 24, -44); c.quadraticCurveTo(-60 + i * 24, -30, -72 + i * 24, -44); c.fill(); } c.fillStyle = '#5a2f1c'; c.fillRect(-62, -46, 7, 26); c.fillRect(55, -46, 7, 26); }
  if (kind === 'tikar') { c.strokeStyle = '#5a3a2a'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-68, 44); c.lineTo(-68, -66); c.moveTo(68, 44); c.lineTo(68, -66); c.moveTo(-72, -58); c.lineTo(72, -58); c.stroke(); kotak(c, -58, -60, 116, 98, 5, '#a3124a'); kotak(c, -50, -60, 100, 90, 3, '#ffb52e'); c.fillStyle = '#e6266e'; for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) if ((i + k) % 2) c.fillRect(-50 + i * 25, -60 + k * 22.5, 25, 22.5); }
  if (kind === 'guci') { c.fillStyle = '#7c2f22'; c.beginPath(); c.moveTo(-30, -62); c.bezierCurveTo(-78, -30, -62, 46, -26, 48); c.lineTo(26, 48); c.bezierCurveTo(62, 46, 78, -30, 30, -62); c.fill(); c.fillStyle = '#c2532f'; c.beginPath(); c.moveTo(-28, -60); c.bezierCurveTo(-72, -28, -56, 42, -24, 46); c.lineTo(4, 46); c.bezierCurveTo(30, 40, 40, -28, 12, -60); c.fill(); lonjong(c, 0, -62, 34, 12, '#e27a3c'); lonjong(c, 0, -61, 25, 8, '#3a1a20'); c.strokeStyle = '#ffd23f'; c.lineWidth = 5; c.beginPath(); c.moveTo(-56, -8); for (let i = 0; i < 8; i++) c.lineTo(-48 + i * 14, i % 2 ? -8 : 4); c.stroke(); }
  c.restore();
}

class Magrib extends Panggung {
  mulaiGame() { this.mark = 0; }
  // Gradasinya tetap, yang bergerak hanya batas pandangan. Simpan dua warna untuk jarak saat ini.
  cahaya(jarak, waspada) {
    if (this.jarakCahaya !== jarak) { this.jarakCahaya = jarak; this.lampu = {}; }
    const warna = waspada ? 'merah' : 'kuning';
    if (this.lampu[warna]) return this.lampu[warna];
    const gambar = document.createElement('canvas');
    gambar.width = gambar.height = 256;
    const c = gambar.getContext('2d', { willReadFrequently: true });
    const f = c.createRadialGradient(128, 128, 20 * 128 / jarak, 128, 128, 128);
    f.addColorStop(0, waspada ? 'rgba(255,96,84,.78)' : 'rgba(255,228,120,.72)');
    f.addColorStop(1, waspada ? 'rgba(255,96,84,.24)' : 'rgba(255,228,120,.2)');
    c.fillStyle = f; c.fillRect(0, 0, 256, 256);
    this.lampu[warna] = gambar;
    return gambar;
  }
  latar(c) {
    const { L, T, R, B } = this, w = R - L, h = B - T, r = random(21), g = c.createLinearGradient(L, T, R, B); g.addColorStop(0, '#8f6fc4'); g.addColorStop(0.5, '#6f62b3'); g.addColorStop(1, '#4f5299'); c.fillStyle = g; c.fillRect(L, T, w, h);
    for (let i = 0; i < w * h / 26000; i++) lonjong(c, L + r() * w, T + r() * h, 60 + r() * 120, 24 + r() * 36, r() < 0.5 ? 'rgba(255,170,150,.12)' : 'rgba(29,24,90,.13)', r() * 3); c.lineCap = 'round'; for (let i = 0; i < w * h / 7000; i++) { const x = L + r() * w, y = T + r() * h; c.strokeStyle = r() < 0.5 ? '#4a8fa0' : '#5aa79e'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5, y - 15); c.moveTo(x, y); c.lineTo(x - 7, y - 11); c.stroke(); }
    // jalan setapak dari tegel, melingkari tiang
    c.strokeStyle = '#a893d8'; c.lineWidth = 34; c.setLineDash([44, 16]); c.beginPath(); c.ellipse(TIANG.x, TIANG.y, 175, 150, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    // pagar bambu di batas halaman
    const x0 = LAPANG.l - 44, x1 = LAPANG.r + 44, y0 = LAPANG.t - 44, y1 = LAPANG.b + 34; for (let x = x0; x <= x1; x += 33) { for (const y of [y0, y1]) { kotak(c, x + 6, y - 6, 20, 50, 8, BAY); kotak(c, x, y - 34, 21, 74, 9, '#c98a2c'); kotak(c, x, y - 34, 11, 74, 6, '#f0b94a'); } } for (const y of [y0, y1]) { c.fillStyle = '#8f5a18'; c.fillRect(x0, y - 14, x1 - x0 + 21, 7); c.fillRect(x0, y + 18, x1 - x0 + 21, 7); } for (const x of [x0, x1 + 10]) { kotak(c, x + 10, y0, 15, y1 - y0, 7, BAY); kotak(c, x, y0, 14, y1 - y0, 7, '#f0b94a'); }
    // di luar pagar hanya semak redup, supaya tidak disangka tempat sembunyi
    c.globalAlpha = 0.45; for (const side of [-1, 1]) for (let k = 0; k < 4; k++) for (let y = T + 60; y < B + 80; y += 270) { const x = side < 0 ? x0 - 130 - k * 260 : x1 + 140 + k * 260, q = r(), dx = (r() - 0.5) * 120, dy = (r() - 0.5) * 150, s = r(); if (x > L - 90 && x < R + 90 && q > 0.35) benda(c, { x: x + dx, y: y + dy, kind: 'semak', s }); } c.globalAlpha = 1;
  }
  handle(e, g) {
    if (e.type === 'benteng') { this.kata(TIANG.x, TIANG.y - 190, Alat.t("Hong!"), '#ffd23f', 92); this.kata(TIANG.x, TIANG.y - 100, '+' + e.n, '#fff', 54); this.percik(TIANG.x, TIANG.y - 60, 26, ['#ffd23f', '#e6266e', '#fff'], 420, 'kertas'); this.getar(8); }
    if (e.type === 'ketahuan') { this.kata(e.x, e.y - 130, Alat.t("Ketahuan!"), '#ffb3aa', 70); this.percik(e.x, e.y - 40, 16, ['#ff6b5e', '#fff'], 340); this.getar(18); } if (e.type === 'langkah') this.percik(g.me.x, g.me.y + 4, 2, ['#c9b8ec'], 70, 'asap', 0); if (e.type === 'sembunyi') this.percik(g.me.x, g.me.y - 30, 10, ['#62cf9b', '#ffe45c'], 240); if (e.type === 'win') this.percik(TIANG.x, TIANG.y - 80, 70, ['#e6266e', '#ffd23f', '#12a59b', '#fff'], 720, 'kertas');
  }
  sorot(c, g, s) { // sorot mata, terpotong di belakang benda
    const L = g.level, N = 26, pts = []; for (let i = 0; i <= N; i++) { const a = s.a - L.half + i / N * L.half * 2, dx = Math.cos(a), dy = Math.sin(a); let far = L.range; for (const o of g.covers) { const t = (o.x - s.x) * dx + (o.y - s.y) * dy; if (t < 0 || t > far + o.r) continue; const off = Math.abs((o.x - s.x) * dy - (o.y - s.y) * dx), r = o.r * 0.62; if (off < r) far = Math.min(far, Math.max(20, t - Math.sqrt(r * r - off * off))); } pts.push([s.x + dx * far, s.y + dy * far]); }
    const hot = g.meter > 0.02 && g.spotter === s, r = L.range;
    c.beginPath(); c.moveTo(s.x, s.y); for (const p of pts) c.lineTo(p[0], p[1]); c.closePath();
    c.save(); c.clip(); c.drawImage(this.cahaya(r, hot), s.x - r, s.y - r, 2 * r, 2 * r); c.restore();
    c.strokeStyle = hot ? '#ff8a7c' : 'rgba(255,240,170,.85)'; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke();
  }
  draw(g, dt) {
    const c = this.mulai(dt), t = this.t, goal = g.target, me = g.me, hid = g.hidden, buka = g.counting <= 0; if (g.level.night) { c.fillStyle = 'rgba(14,14,62,.5)'; c.fillRect(this.L, this.T, this.R - this.L, this.B - this.T); }
    bulat(c, TIANG.x, TIANG.y, TIANG.r + 12, 'rgba(255,255,255,.14)'); c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.arc(TIANG.x, TIANG.y, TIANG.r + 6, 0, TAU); c.stroke(); const pul = this.calm ? 0.5 : 0.5 + 0.5 * Math.sin(t * 5), wait = g.phase === 'lari' && !buka;
    if (!wait) { c.strokeStyle = '#ffe45c'; c.lineWidth = 9; c.beginPath(); c.arc(goal.x, goal.y, (goal.r || 58) + 22 + pul * 12, 0, TAU); c.stroke(); bulat(c, goal.x, goal.y, (goal.r || 58) + 18, 'rgba(255,228,92,.25)'); }
    if (buka) for (const s of g.seekers) this.sorot(c, g, s); if (g.dest) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 5; c.beginPath(); c.arc(g.dest.x, g.dest.y, 13 + pul * 5, 0, TAU); c.stroke(); }
    const list = [...g.covers.map(o => ({ y: o.y + 46, f: () => benda(c, o) })), { y: TIANG.y + 6, f: () => this.tiang(c, t) }, ...g.seekers.map((s, i) => ({ y: s.y + 30, f: () => { const flip = Math.cos(s.a); orang(c, s.x, s.y + 30, 0.68, JAGA[i % 2], { mood: g.state === 'lose' ? 1 : g.spotter === s && g.meter > 0.02 ? 0.05 : 0.5, t, look: clamp(flip * 1.6, -1.6, 1.6), arms: g.state === 'lose' ? 1 : 0 }); if (!buka) { c.strokeStyle = JAGA[i % 2].skin; c.lineWidth = 15; c.lineCap = 'round'; for (const o of [-1, 1]) { c.beginPath(); c.moveTo(s.x + o * 24, s.y - 46); c.lineTo(s.x + o * 9, s.y - 76); c.stroke(); } } } })), { y: hid ? hid.y + 20 : me.y + 30, f: () => { const bob = me.moving ? Math.abs(Math.sin(t * 15)) * 9 : 0; c.save(); c.translate(hid ? hid.x + 34 : me.x, (hid ? hid.y + 4 : me.y + 30) - bob); if (me.moving) c.rotate(Math.sin(t * 15) * 0.06); orang(c, 0, 0, 0.64, ME, { mood: g.meter > 0.02 ? 0.2 : 0.95, t, look: clamp(Math.cos(me.dir), -1, 1), arms: g.state === 'win' ? 1 : 0, legs: !hid }); c.restore(); } }]; list.sort((a, b) => a.y - b.y).forEach(o => o.f());
    if (!buka && !this.menu) for (const s of g.seekers.slice(0, 1)) tulis(c, String(Math.ceil(g.counting)), TIANG.x, TIANG.y - 210, 96, '#fff'); if (g.meter > 0.02) { c.lineCap = 'round'; c.strokeStyle = '#2a1a52'; c.lineWidth = 20; c.beginPath(); c.arc(me.x, me.y - 140, 27, 0, TAU); c.stroke(); c.strokeStyle = '#ff6b5e'; c.lineWidth = 11; c.beginPath(); c.arc(me.x, me.y - 140, 27, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(g.meter, 0, 1)); c.stroke(); tulis(c, '!', me.x, me.y - 138, 38, '#fff'); }
    if (!wait && g.state === 'play') { const y = goal.y - 128 - pul * 16; c.fillStyle = '#ffe45c'; c.strokeStyle = '#2a1a52'; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath(); c.moveTo(goal.x, y + 30); c.lineTo(goal.x - 27, y - 6); c.lineTo(goal.x + 27, y - 6); c.closePath(); c.stroke(); c.fill(); } this.selesai(dt);
  }
  tiang(c, t) { const x = TIANG.x, y = TIANG.y; lonjong(c, x + 40, y + 12, 58, 14, BAY); kotak(c, x - 11, y - 190, 22, 200, 9, '#8f5a18'); kotak(c, x - 11, y - 190, 12, 200, 6, '#f0b94a'); for (const q of [-140, -80, -20]) { c.fillStyle = '#8f5a18'; c.fillRect(x - 12, y + q, 24, 6); } const w = Math.sin(t * 3) * 7; c.fillStyle = '#e6266e'; c.beginPath(); c.moveTo(x + 10, y - 186); c.quadraticCurveTo(x + 44, y - 200 + w, x + 82, y - 172 + w); c.quadraticCurveTo(x + 44, y - 158 + w, x + 10, y - 138); c.fill(); }
}
root.Scene = Magrib;
})(globalThis);
