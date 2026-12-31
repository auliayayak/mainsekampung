// Aturan Ulur Tarik. Tidak ada gambar atau suara di sini, jadi bisa diuji di Node.
// Satuan dunia: tinggi langit 1000, lebar mengikuti layar. Sumbu y mengarah ke bawah.
(function (root) {
'use strict';

const H = 1000, TOP = 60, GROUND = 815, HAND = 893, TAP = 0.17, STEP = 1 / 60;

// Sifat tiap lawan. w: kecepatan putar, v: laju tarik, cut: ketajaman, aim: toleransi bidik (rad),
// rest: jeda antar tarikan (detik), aggr: peluang menyerang dibanding sekadar terbang.
const FOES = {
  ucil:   { name: 'Ucil',        hp: 42,  v: 300, w: 2.0, cut: 0.55, aim: 0.42, rest: [1.1, 2.2], aggr: 0.45, points: 100 },
  rini:   { name: 'Rini',        hp: 55,  v: 470, w: 3.6, cut: 0.70, aim: 0.24, rest: [0.6, 1.3], aggr: 0.65, points: 150, smart: true },
  togar:  { name: 'Togar',       hp: 125, v: 340, w: 1.9, cut: 1.25, aim: 0.26, rest: [1.0, 1.9], aggr: 0.75, points: 250 },
  kembar: { name: 'Dito dan Dita', hp: 60,  v: 400, w: 2.8, cut: 0.75, aim: 0.24, rest: [0.7, 1.4], aggr: 0.65, points: 175, smart: true },
  mbah:   { name: 'Mbah Benang', hp: 330, v: 430, w: 2.7, cut: 1.10, aim: 0.17, rest: [0.7, 1.4], aggr: 0.85, points: 1000, smart: true, boss: true },
};

const DAYS = [
  { day: 'Senin',  title: 'Ucil duluan',        foes: ['ucil', 'ucil', 'ucil', 'ucil'], together: 1, time: 90, wind: 10, gust: 0 },
  { day: 'Selasa', title: 'Rini ikut main',     foes: ['ucil', 'rini', 'ucil', 'rini', 'ucil', 'rini'], together: 2, time: 85, wind: -18, gust: 0 },
  { day: 'Rabu',   title: 'Angin kencang',      foes: ['rini', 'ucil', 'rini', 'ucil', 'rini', 'ucil', 'rini'], together: 2, time: 85, wind: 0, gust: 105 },
  { day: 'Kamis',  title: 'Benang Togar tebal', foes: ['ucil', 'togar', 'rini', 'ucil', 'togar', 'rini'], together: 2, time: 90, wind: 22, gust: 20 },
  { day: 'Jumat',  title: 'Si kembar',          foes: ['kembar', 'kembar', 'ucil', 'ucil', 'kembar', 'kembar'], together: 2, time: 85, wind: -14, gust: 30 },
  { day: 'Sabtu',  title: 'Semua turun',        foes: ['ucil', 'rini', 'togar', 'kembar', 'kembar', 'ucil', 'rini'], together: 3, time: 95, wind: 16, gust: 45 },
  { day: 'Minggu', title: 'Mbah Benang',        foes: ['mbah'], together: 3, time: 100, wind: 0, gust: 40 },
];

function random(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x9e3779b9) >>> 0;
    let z = s;
    z = Math.imul(z ^ (z >>> 16), 0x21f0aaad);
    z = Math.imul(z ^ (z >>> 15), 0x735a2d97);
    return ((z ^ (z >>> 15)) >>> 0) / 4294967296;
  };
}
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const turn = a => Math.atan2(Math.sin(a), Math.cos(a)); // sudut ke -PI..PI
const side = (l, x, y) => (l.x - l.hx) * (y - HAND) - (l.y - HAND) * (x - l.hx);

/** Titik potong dua benang (tangan ke layangan), atau null. */
function cross(a, b) {
  const rx = a.x - a.hx, ry = a.y - HAND, sx = b.x - b.hx, sy = b.y - HAND, d = rx * sy - ry * sx;
  if (Math.abs(d) < 1e-6) return null;
  const q = b.hx - a.hx, t = q * sy / d, u = q * ry / d;
  return t > 0.02 && t < 1 && u > 0.02 && u < 1 ? { x: a.hx + rx * t, y: HAND + ry * t } : null;
}

class Game {
  /** opts: { width, seed, day: 0..6 } atau { width, seed, daily: true } */
  constructor(opts) {
    this.W = opts.width || 1400;
    this.rnd = random(opts.seed || 1);
    this.daily = !!opts.daily;
    this.level = this.daily ? { day: 'Hari ini', title: 'Tantangan harian', foes: [], together: 2, time: 120, wind: 12, gust: 50 } : DAYS[opts.day || 0];
    this.queue = this.level.foes.slice();
    this.time = this.level.time; this.t = 0; this.wind = this.level.wind;
    this.state = 'play'; this.why = ''; this.end = 0;
    this.lives = 3; this.lost = 0; this.score = 0; this.cuts = 0; this.caught = 0; this.combo = 0; this.comboT = 0;
    this.foes = []; this.loose = []; this.gifts = []; this.contacts = []; this.events = [];
    this.calm = false; // latihan: waktu berhenti dan lawan tidak menyerang
    this.spawnT = 0.4; this.giftT = 11; this.backT = 0; this.served = 0;
    this.me = this.kite({ hp: 100, v: 440, w: 2.75, cut: 1 }, this.W / 2, 'aku');
  }

  kite(spec, hx, type) {
    return { type, spec, hx, x: hx, y: 700, a: -Math.PI / 2, v: spec.v, vx: 0, vy: 0, hold: false, held: 0, spin: 1, hp: spec.hp, max: spec.hp,
      cut: spec.cut, safe: 2, sharp: 0, burst: 0.4, wait: 0.5, goal: null, touch: 0, angry: false, called: 0, alive: true };
  }

  emit(type, data) { this.events.push(Object.assign({ type }, data)); }

  /** Pemain menekan atau melepas. Ketukan singkat membalik arah putaran. */
  press(on) {
    const k = this.me;
    if (on === k.hold || !k.alive) return;
    k.hold = on;
    if (on) { k.held = 0; this.emit('pull'); }
    else if (k.held < TAP) { k.spin = -k.spin; this.emit('flip'); }
    else this.emit('slack');
  }

  fly(k, dt) {
    if (k.hold) { k.held += dt; k.v += (k.spec.v * (k.angry ? 1.15 : 1) - k.v) * Math.min(1, dt * 9); }
    else { k.v += (70 - k.v) * Math.min(1, dt * 5); k.a += k.spin * k.spec.w * dt; }
    // Benang kendur: angin mengangkat layangan, lebih kuat di dekat atap.
    const lift = k.hold ? 0 : 26 + 170 * clamp((k.y - 590) / 220, 0, 1);
    // Di tepi langit, angin balik mendorong ke tengah. Tanpa ini layangan di pojok tak bisa diseberangi.
    const edge = this.W * 0.16 + 40, back = clamp((edge - k.x) / edge, 0, 1) - clamp((k.x - this.W + edge) / edge, 0, 1);
    k.vx = Math.cos(k.a) * k.v + this.wind * (k.hold ? 0.4 : 1) + back * (k.hold ? 40 : 150);
    k.vy = Math.sin(k.a) * k.v - lift;
    k.x += k.vx * dt; k.y += k.vy * dt;
    if (k.x < 40 || k.x > this.W - 40) { k.x = clamp(k.x, 40, this.W - 40); if (Math.cos(k.a) * (k.x - this.W / 2) > 0) k.a = Math.PI - k.a; }
    if (k.y < TOP) { k.y = TOP; if (Math.sin(k.a) < 0) k.a = -k.a; }
    k.a = turn(k.a);
    k.safe = Math.max(0, k.safe - dt); k.sharp = Math.max(0, k.sharp - dt); k.touch += dt;
  }

  /** Pilot: dipakai semua lawan, dan juga pemain otomatis untuk pengujian. */
  think(k, target, dt, s) {
    k.wait -= dt; k.burst -= dt;
    if (k.hold) {
      const low = k.y > GROUND - 150 && Math.sin(k.a) > 0.05;
      if (k.burst <= 0 || low) { k.hold = false; k.goal = null; k.wait = low ? 0 : s.rest[0] + this.rnd() * (s.rest[1] - s.rest[0]); if (k.angry) k.wait *= 0.6; }
      return;
    }
    if (k.wait > 0) return;
    if (!k.goal) k.goal = target && !this.calm && this.rnd() < s.aggr ? 'attack' : { x: 80 + this.rnd() * (this.W - 160), y: 130 + this.rnd() * 420 };
    let gx = k.goal.x, gy = k.goal.y;
    if (k.goal === 'attack') {
      if (!target || !target.alive) { k.goal = null; return; }
      // Menyeberang ke sisi lain benang sasaran.
      const lx = target.x - target.hx, ly = target.y - HAND, n = Math.hypot(lx, ly) || 1, to = side(target, k.x, k.y) > 0 ? -1 : 1;
      gx = clamp(target.hx + lx * 0.72 - ly / n * 210 * to, 60, this.W - 60);
      gy = clamp(HAND + ly * 0.72 + lx / n * 210 * to, TOP + 40, GROUND - 170);
    }
    if (k.y > GROUND - 130) { gx = k.x; gy = k.y - 300; }
    const dx = gx - k.x, dy = gy - k.y, off = turn(Math.atan2(dy, dx) - k.a);
    if (Math.abs(off) < s.aim) { k.hold = true; k.held = 0; k.burst = clamp(Math.hypot(dx, dy) / k.spec.v, 0.28, 1.15); }
    else if (s.smart && off * k.spin < 0 && Math.abs(off) < 2.4) k.spin = -k.spin;
  }

  spawn(type) {
    const s = FOES[type], lanes = [0.14, 0.86, 0.29, 0.71].map(f => f * this.W).filter(x => !this.foes.some(f => Math.abs(f.hx - x) < 30));
    if (!lanes.length) return;
    const k = this.kite(s, lanes[Math.floor(this.rnd() * Math.min(2, lanes.length))], type);
    if (this.daily) { const up = 1 + Math.min(0.7, this.t / 170); k.hp = k.max = s.hp * up; k.cut = s.cut * (0.85 + 0.15 * up); }
    k.safe = 1; k.spin = this.rnd() < 0.5 ? -1 : 1; k.twin = type === 'kembar' ? this.served % 2 : 0;
    this.served++; this.foes.push(k); this.emit('arrive', { name: s.name, boss: !!s.boss, foe: type, x: k.hx });
  }

  nextFoe() {
    if (!this.daily) return this.queue.shift();
    const pool = this.t < 20 ? ['ucil', 'ucil', 'rini'] : this.t < 55 ? ['ucil', 'rini', 'rini', 'togar'] : ['rini', 'togar', 'kembar', 'kembar', 'ucil'];
    return pool[Math.floor(this.rnd() * pool.length)];
  }

  remove(k, how) { // layangan lepas dan hanyut
    k.alive = false; k.hold = false;
    this.loose.push({ x: k.x, y: k.y, a: k.a, type: k.type, twin: k.twin, vx: k.vx * 0.3, vy: -40, t: 0, mine: k === this.me });
    this.emit(how, { x: k.x, y: k.y, hx: k.hx, foe: k.type, mine: k === this.me });
  }

  loseKite(how) {
    this.remove(this.me, how); this.lives--; this.lost++; this.combo = 0;
    if (this.lives > 0) this.backT = 1.2; else this.finish('lose', 'habis');
  }

  finish(state, why) { if (this.state !== 'play') return; this.state = state; this.why = why; this.emit(state, { why }); }

  stars() { return this.state !== 'win' || this.daily ? 0 : Math.max(1, 3 - this.lost); }

  step(dt = STEP) {
    this.t += dt;
    const g = this.level;
    this.wind = g.wind + g.gust * Math.sin(this.t * 0.55) * Math.sin(this.t * 0.23 + 1);
    this.drift(dt);
    if (this.state !== 'play') { // permainan selesai: semua tetap melayang di belakang layar hasil
      this.end += dt; this.contacts.length = 0;
      for (const f of this.foes) { this.think(f, null, dt, f.spec); this.fly(f, dt); f.y = Math.min(f.y, GROUND - 5); }
      if (this.me.alive) { this.me.hold = false; this.fly(this.me, dt); }
      return;
    }
    if (!this.calm) this.time -= dt;
    if (this.comboT > 0 && (this.comboT -= dt) <= 0) this.combo = 0;

    const me = this.me;
    if (me.alive) { this.fly(me, dt); if (me.y > GROUND) this.loseKite('stuck'); }
    else if (this.lives > 0 && (this.backT -= dt) <= 0) { this.me = this.kite(me.spec, this.W / 2, 'aku'); this.me.spin = me.spin; this.emit('again'); }

    this.spawnT -= dt;
    if ((this.daily || this.queue.length > 0) && this.foes.length < g.together && this.spawnT <= 0) {
      const type = this.nextFoe(); this.spawn(type);
      this.spawnT = type === 'kembar' && this.queue[0] === 'kembar' && this.foes.length === 1 ? 0.2 : 1.6;
    }
    for (const f of this.foes) {
      this.think(f, this.me.alive && this.me.safe <= 0 ? this.me : null, dt, f.spec);
      this.fly(f, dt);
      f.y = Math.min(f.y, GROUND - 5); // lawan tidak nyangkut sendiri: poin harus datang dari pemain
    }
    this.rub(dt);
    this.collect(dt);

    if (this.time <= 0) { this.time = 0; this.finish(this.daily ? 'win' : 'lose', 'magrib'); }
    else if (!this.daily && !this.queue.length && !this.foes.length && this.me.alive && !this.loose.some(l => !l.mine)) this.finish('win', 'bersih');
  }

  /** Gesekan: benang yang bergerak cepat menggerus benang yang diam. */
  rub(dt) {
    this.contacts.length = 0;
    const me = this.me;
    if (!me.alive) return;
    const speed = k => clamp((k.v - 80) / 340, 0, 1.15);
    for (const f of this.foes) {
      const p = cross(me, f);
      if (!p) continue;
      const mine = speed(me) * me.cut * (me.sharp > 0 ? 2 : 1), his = speed(f) * f.cut * (f.angry ? 1.2 : 1);
      if (f.safe <= 0) f.hp -= 62 * mine * dt;
      if (me.safe <= 0 && !this.calm) me.hp -= 62 * his * dt;
      if (mine + his > 0.05) { me.touch = 0; this.contacts.push({ x: p.x, y: p.y, win: mine - his, force: mine + his }); }
      if (f.spec.boss && f.hp > 0 && f.called < 2 && f.hp < f.max * (f.called ? 0.33 : 0.66)) { f.called++; this.queue.push(f.called === 1 ? 'ucil' : 'rini'); this.emit('call', { x: f.x, y: f.y }); }
    }
    for (const f of this.foes.filter(f => f.hp <= 0)) {
      this.foes.splice(this.foes.indexOf(f), 1);
      this.combo++; this.comboT = 9; this.cuts++;
      const got = f.spec.points * Math.min(5, this.combo); this.score += got;
      this.remove(f, 'cut'); this.emit('points', { x: f.x, y: f.y, n: got, combo: this.combo });
      this.spawnT = Math.max(this.spawnT, 0.9);
      if (f.type === 'kembar') for (const o of this.foes) if (o.type === 'kembar' && !o.angry) { o.angry = true; this.emit('angry', { x: o.x, y: o.y }); }
    }
    if (me.hp <= 0) this.loseKite('snapped');
    else if (me.touch > 2) me.hp = Math.min(me.max, me.hp + 5 * dt); // benang istirahat
  }

  drift(dt) {
    for (const l of this.loose) {
      l.t += dt; l.vx += ((this.wind * 1.4 + Math.sin(l.t * 2.1) * 70) - l.vx) * dt * 1.2; l.vy += (62 - l.vy) * dt * 0.9;
      l.x += l.vx * dt; l.y += l.vy * dt; l.a += Math.sin(l.t * 2.6) * 1.7 * dt;
      if (l.y > GROUND + 40 || l.x < -80 || l.x > this.W + 80) l.gone = true;
    }
    for (const b of this.gifts) { b.t += dt; b.y -= 48 * dt; b.x += (this.wind * 0.3 + Math.sin(b.t * 1.7) * 22) * dt; if (b.y < -60) b.gone = true; }
    this.sweep();
  }

  sweep() { this.loose = this.loose.filter(l => !l.gone); this.gifts = this.gifts.filter(b => !b.gone); }

  collect(dt) {
    const me = this.me;
    if (!this.calm && (this.giftT -= dt) <= 0) {
      this.giftT = 15 + this.rnd() * 6;
      const kind = this.rnd() < (me.hp < 50 ? 0.25 : 0.6) ? 'gelasan' : 'benang';
      this.gifts.push({ x: this.W * (0.2 + this.rnd() * 0.6), y: GROUND - 20, kind, t: 0 });
    }
    if (!me.alive) return;
    const near = (o, r) => Math.hypot(o.x - me.x, o.y - me.y) < r;
    for (const l of this.loose) if (!l.mine && l.t > 0.35 && near(l, 74)) {
      l.gone = true; this.caught++; this.score += 75; me.hp = Math.min(me.max, me.hp + 18); this.emit('catch', { x: l.x, y: l.y, n: 75 });
    }
    for (const b of this.gifts) if (near(b, 78)) {
      b.gone = true; if (b.kind === 'gelasan') me.sharp = 9; else me.hp = me.max;
      this.emit('gift', { x: b.x, y: b.y, kind: b.kind });
    }
    this.sweep();
  }
}

const api = { Game, DAYS, FOES, H, TOP, GROUND, HAND, STEP, random, cross, clamp, turn };
root.Sim = api;
if (typeof module !== 'undefined') module.exports = api;
})(globalThis);
