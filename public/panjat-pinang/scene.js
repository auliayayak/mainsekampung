// Gambar Panjat Pinang: lapangan tujuh belasan, batang pinang berlumur oli, warga bersusun, dan hadiah di puncak.
(function (root) {
'use strict';
const { random, clamp } = root.Alat, { TAU, Panggung, bulat, lonjong, kotak, tulis, orang, town, cloud, along, mix2, WARGA } = root.Kampung, { POLE, TINGGI, JATUH, TIAP } = root.Sim, DASAR = 1060, S = 0.72, GANTUNG = 330;
const HADIAH = ['ember', 'kaus', 'panci', 'bola'];

function hadiah(c, kind, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = '#fbfdf8'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -46); c.lineTo(0, -18); c.stroke(); c.lineJoin = 'round'; c.lineCap = 'round';
  if (kind === 'ember') { c.strokeStyle = '#1d2359'; c.lineWidth = 5; c.beginPath(); c.arc(0, -4, 25, Math.PI, TAU); c.stroke(); c.fillStyle = '#1f7ae0'; c.beginPath(); c.moveTo(-29, -4); c.lineTo(29, -4); c.lineTo(21, 40); c.lineTo(-21, 40); c.fill(); c.fillStyle = '#6fb4ff'; c.fillRect(-29, -8, 58, 10); }
  if (kind === 'kaus') { c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-14, -20); c.lineTo(-40, -6); c.lineTo(-31, 14); c.lineTo(-21, 9); c.lineTo(-21, 42); c.lineTo(21, 42); c.lineTo(21, 9); c.lineTo(31, 14); c.lineTo(40, -6); c.lineTo(14, -20); c.quadraticCurveTo(0, -7, -14, -20); c.fill(); tulis(c, '17', 0, 20, 26, '#e2322f', null); }
  if (kind === 'panci') { kotak(c, -31, -6, 62, 42, 9, '#8b96ad'); kotak(c, -31, -6, 40, 42, 9, '#d5dce8'); kotak(c, -36, -13, 72, 11, 5, '#6d7891'); bulat(c, 0, -18, 7, '#e2322f'); }
  if (kind === 'bola') { bulat(c, 0, 12, 29, '#fbfdf8'); c.fillStyle = '#1d2359'; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; bulat(c, Math.cos(a) * 23, 12 + Math.sin(a) * 23, 7, '#1d2359'); } bulat(c, 0, 12, 9, '#1d2359'); }
  if (kind === 'sepeda') { c.strokeStyle = '#1b1b2b'; c.lineWidth = 7; for (const q of [-34, 34]) { c.beginPath(); c.arc(q, 28, 23, 0, TAU); c.stroke(); } c.strokeStyle = '#e6266e'; c.lineWidth = 8; c.beginPath(); c.moveTo(-34, 28); c.lineTo(-12, -4); c.lineTo(20, -4); c.lineTo(2, 28); c.lineTo(-34, 28); c.moveTo(-12, -4); c.lineTo(2, 28); c.moveTo(34, 28); c.lineTo(18, -18); c.stroke(); kotak(c, -25, -14, 26, 9, 4, '#1b1b2b'); c.strokeStyle = '#1b1b2b'; c.lineWidth = 7; c.beginPath(); c.moveTo(18, -18); c.lineTo(32, -23); c.stroke(); } c.restore();
}

class Lapangan extends Panggung {
  mulaiGame() { this.cam = 0; }
  latar(c) { // kampung di kaki lapangan digambar sekali, lalu digeser mengikuti kamera
    const w = this.R - this.L, k = this.s, t = this.kota = document.createElement('canvas'); t.width = this.cv.width; t.height = Math.ceil(400 * k); const q = t.getContext('2d'); q.setTransform(k, 0, 0, k, 0, -660 * k); root.Kampung.tempat(q, [['gunung', w * 0.27, 0.76], ['gapura', w * 0.8, 0.86]], 944); town(q, w, 1100, false); c.fillStyle = '#4fb7e6'; c.fillRect(this.L, this.T, w, this.B - this.T);
  }
  kaki(i) { return DASAR - i * TINGGI + this.cam; }
  handle(e, g) {
    const y = this.kaki(g.n); if (e.type === 'naik') { this.kata(e.x + 150, y - 90, e.pas ? (e.combo > 1 ? Alat.t("Pas! x{0}", Math.min(3, e.combo)) : Alat.t("Pas!")) : '+' + e.n, e.pas ? '#ffd23f' : '#fff', e.pas ? 66 : 46); this.percik(e.x, y, e.pas ? 14 : 6, e.pas ? ['#ffd23f', '#fff', '#e2322f'] : ['#d9c7a8', '#fff'], e.pas ? 360 : 190); } if (e.type === 'hadiah') { this.kata(POLE - 170, y - 40, Alat.t("Hadiah +100"), '#fff', 54); this.percik(POLE + 60, y - 60, 20, ['#ffd23f', '#e6266e', '#12a59b', '#fff'], 460, 'kertas'); }
    if (e.type === 'luput') { this.kata(e.x, y - 110, Alat.t("Meleset!"), '#ffb3aa', 62); this.getar(12); } if (e.type === 'roboh') { this.kata(POLE, y - 160, Alat.t("Roboh!"), '#ffb3aa', 96); this.getar(26); this.percik(POLE, y - 60, 24, ['#6b4a33', '#8a5a3a', '#fff'], 460); } if (e.type === 'win') this.percik(POLE, y - 180, 90, ['#e2322f', '#ffd23f', '#12a59b', '#fff'], 820, 'kertas');
  }
  draw(g, dt) {
    const c = this.mulai(dt), t = this.t, { L, T, R, B } = this, want = Math.max(0, g.n * TINGGI - 340); this.cam += (want - this.cam) * (this.calm ? 1 : Math.min(1, dt * 4)); const cam = this.cam, up = clamp(cam / 1500, 0, 1), sky = c.createLinearGradient(0, T, 0, B); sky.addColorStop(0, along(['#2f9fe0', '#4a7fd6', '#5a5fb4'], up)); sky.addColorStop(1, along(['#d6f2f4', '#ffe3b0', '#ffab6a'], up)); c.fillStyle = sky; c.fillRect(L, T, R - L, B - T); bulat(c, 790, 250 + cam * 0.12, 74, '#fff3b0');
    for (let i = 0; i < 9; i++) { const y = 190 - i * 250 + cam * 0.45; if (y > T - 120 && y < B) cloud(c, L + ((i * 377 + t * 6) % (R - L + 400)) - 200, y, 0.9 + (i % 3) * 0.25, '#ffffff', '#cfe6f2'); }
    const ty = 660 + 40 + cam; if (ty < B) { c.drawImage(this.kota, 0, 0, this.kota.width, this.kota.height, L, ty, R - L, 400); c.fillStyle = '#c98a4c'; c.fillRect(L, DASAR - 46 + cam, R - L, Math.max(0, B - DASAR + 80)); c.fillStyle = '#b5743a'; for (let x = Math.floor(L / 130) * 130; x < R; x += 130) lonjong(c, x + 40, DASAR + 30 + (x * 0.37 % 60) + cam, 58, 11, '#b5743a'); lonjong(c, POLE, DASAR + 16 + cam, 330, 52, '#6b4a33'); lonjong(c, POLE - 20, DASAR + 10 + cam, 270, 34, '#86603f'); }
    this.umbul(c, g, t); const tall = g.daily ? 60 : g.level.goal + 1, py = this.kaki(tall) - 60; kotak(c, POLE - 17, Math.max(T - 20, py), 34, Math.min(B, DASAR + 14 + cam) - Math.max(T - 20, py), 8, '#5a3a20'); kotak(c, POLE - 17, Math.max(T - 20, py), 20, Math.min(B, DASAR + 14 + cam) - Math.max(T - 20, py), 8, '#a8743c'); c.fillStyle = 'rgba(255,240,190,.65)'; for (let i = 0; i < 40; i++) { const y = this.kaki(i * 1.3); if (y > T && y < B) kotak(c, POLE - 11, y, 6, 34, 3, 'rgba(255,240,190,.65)'); }
    for (let i = TIAP; i <= tall; i += TIAP) if (i > g.n) { const y = this.kaki(i) - 40; if (y > T - 80 && y < B) { c.strokeStyle = '#5a3a20'; c.lineWidth = 9; c.beginPath(); c.moveTo(POLE, y - 60); c.lineTo(POLE + 86, y - 60); c.stroke(); hadiah(c, HADIAH[(i / TIAP) % 4], POLE + 82, y - 8); } } if (!g.daily && py > T - 160) this.puncak(c, POLE, py, t, g.state === 'win');
    this.penonton(c, g, t); for (let i = g.stack.length - 1; i >= 0; i--) { const y = this.kaki(i); if (y > B + 160 || y < T - 60) continue; const s = g.stack[i], sq = s.t < 0.25 ? Math.sin(s.t / 0.25 * Math.PI) * 0.12 : 0, x = s.x + g.sway(i); c.save(); c.translate(x, y); c.scale(1 + sq, 1 - sq); orang(c, 0, 0, S, WARGA[s.who], { rata: true, shadow: i === 0, mood: g.state === 'win' ? 1 : 0.75, rasa: g.state !== 'win' && Math.abs(g.lean) > 0.62 ? 'kaget' : '', t: this.calm ? 0 : t + i, arms: i === g.n && (g.state === 'win' || s.t < 0.4) ? 1 : 0 }); c.restore(); }
    const base = this.kaki(g.n + 1); if (g.air) { const u = g.air.t / JATUH; c.save(); c.translate(g.air.x, base - GANTUNG * (1 - u * u)); orang(c, 0, 0, S, WARGA[g.air.who], { rata: true, mood: 0.9, t, arms: 1, shadow: false }); c.restore(); } this.tali(c, g, base, !g.air && g.state === 'play'); for (const f of g.fallers) { c.save(); c.translate(f.x, this.kaki(f.n) + f.y); c.rotate(f.t * (f.vx > 0 ? 5 : -5)); orang(c, 0, 60, S, WARGA[f.who], { rata: true, rasa: 'kaget', t, arms: 1, shadow: false }); c.restore(); } this.selesai(dt);
  }
  tali(c, g, base, hold) {
    const x = g.swingX, y = base - GANTUNG, a = Math.atan2(x - POLE, 760) * 0.7;
    const warga = WARGA[g.hang], lebar = 54 * S * (warga.wide || 1);
    c.save(); c.beginPath(); c.moveTo(POLE, y - 760);
    c.translate(x, y); c.rotate(-a);
    // Dua pegangan bercabang di atas kepala, ikut miring bersama warga.
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.lineTo(0, -218);
    for (const o of [-1, 1]) {
      c.moveTo(0, -218); c.lineTo(o * lebar, -164); c.lineTo(o * lebar, -116);
    }
    c.strokeStyle = '#5a3a20'; c.lineWidth = 9; c.stroke();
    c.strokeStyle = '#e8c98a'; c.lineWidth = 4; c.stroke();
    if (hold) orang(c, 0, 0, S, warga, { rata: true, mood: 0.8, t: this.calm ? 0 : this.t, arms: 1, shadow: false });
    c.restore();
    if (hold && Math.abs(x - g.topX) < 20) {
      c.strokeStyle = '#ffd23f'; c.lineWidth = 7; c.beginPath(); c.arc(g.topX, base + 4, 34, 0, TAU); c.stroke();
    }
  }
  puncak(c, x, y, t, won) { c.strokeStyle = '#5a3a20'; c.lineWidth = 17; c.beginPath(); c.ellipse(x, y - 6, 212, 32, 0, 0, TAU); c.stroke(); c.strokeStyle = '#ffb52e'; c.lineWidth = 9; c.stroke(); ['ember', 'kaus', 'sepeda', 'panci', 'bola'].forEach((k, i) => { const a = [-186, -112, 0, 112, 186][i]; if (!(won && k === 'sepeda')) hadiah(c, k, x + a, y + 70 + (i % 2) * 14 + Math.sin(t * 2 + i) * 4, k === 'sepeda' ? 1.25 : 1); }); kotak(c, x - 6, y - 176, 12, 176, 5, '#fbfdf8'); const w = Math.sin(t * 3) * 7; for (const [k, o] of [['#e2322f', 0], ['#ffffff', 33]]) { c.fillStyle = k; c.beginPath(); c.moveTo(x + 6, y - 172 + o); c.quadraticCurveTo(x + 48, y - 184 + o + w, x + 104, y - 172 + o + w); c.lineTo(x + 104, y - 139 + o + w); c.quadraticCurveTo(x + 48, y - 151 + o + w, x + 6, y - 139 + o); c.fill(); } }
  umbul(c, g, t) { // umbul-umbul condong ke arah angin
    const lean = g.wind * 1.5; for (const [x, k] of [[90, '#e6266e'], [910, '#ffd23f']]) { const y0 = DASAR + 6 + this.cam, y = this.cam > 0 ? Math.min(y0, 1290) : y0; kotak(c, x - 6, y - 640, 12, 640, 5, '#fbfdf8'); c.fillStyle = k; c.beginPath(); c.moveTo(x, y - 632); const d = lean + Math.sin(t * 3 + x) * 10; c.quadraticCurveTo(x + 62 + d, y - 560, x + 44 + d * 1.6, y - 420); c.quadraticCurveTo(x + 58 + d * 1.5, y - 340, x, y - 250); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(x, y - 600); c.quadraticCurveTo(x + 26 + d * 0.6, y - 520, x + 16 + d * 0.8, y - 420); c.quadraticCurveTo(x + 20 + d * 0.7, y - 350, x, y - 300); c.fill(); }
    if (Math.abs(g.wind) > 6) { const o = Math.sign(g.wind), y = this.kaki(g.n + 1) - 60; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1, x = POLE - o * 330 + o * u * 200, q = y + (i - 1) * 52, n = 40 + Math.abs(g.wind) * 1.4; c.globalAlpha = Math.sin(u * Math.PI); c.beginPath(); c.moveTo(x, q); c.lineTo(x + o * n, q); c.lineTo(x + o * (n - 15), q - 13); c.moveTo(x + o * n, q); c.lineTo(x + o * (n - 15), q + 13); c.stroke(); } c.globalAlpha = 1; }
  }
  penonton(c, g, t) { const y = DASAR + 96 + this.cam; if (y - 200 > this.B) return; for (const i of [0, 1]) root.Kampung.ondel(c, POLE + (i ? 1 : -1) * 300, y - 40, 0.86, i, this.calm ? 0.4 : t); for (let x = Math.floor(this.L / 118) * 118, i = Math.round(x / 118); x < this.R + 60; x += 118, i++) { if (Math.abs(x + 30 - POLE) < 210) continue; const k = ((i * 7) % WARGA.length + WARGA.length) % WARGA.length; root.Kampung.penonton(c, x + 30, y + (i & 1) * 34, 0.74, k, { giliran: i + 40, t: this.calm ? 0 : t + i, look: x < POLE ? 0.8 : -0.8, ...(g.state === 'win' ? { pose: 'joget', rasa: 'tawa' } : g.fallers.length ? { rasa: 'kaget' } : {}) }); } }
}
root.Scene = Lapangan;
})(globalThis);
