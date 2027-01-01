// Ulur Tarik di atas kerangka bersama: teks, suara, dan latihannya.
(() => {
'use strict';
const { Game, DAYS, FOES } = Sim, { clamp } = Alat;
const ABOUT = { ucil: Alat.t("Pelan dan sering melamun."), rini: Alat.t("Gesit, tapi benangnya tipis."), togar: Alat.t("Benangnya tebal. Gesek berkali-kali."), kembar: Alat.t("Putuskan satu, yang lain mengamuk."), mbah: Alat.t("Tidak pernah putus. Sampai hari ini?") };
const PILOT = { aim: 0.24, rest: [0.3, 0.9], aggr: 0.75, smart: true }, KEYS = ['Space', 'ArrowUp', 'Enter'];

class Layangan extends Game {
  constructor(opts) { super(opts); this.met = new Set(); if (opts.demo) { this.daily = true; this.t = 25; } this.demo = opts.demo; }
  get hits() { return this.cuts; } get bonus() { return this.caught; }
  point(type) { if (type === 'down') this.press(true); else if (type === 'up' || type === 'cancel') this.press(false); }
  key(code, down, repeat) { if (!code) { this.press(false); return false; } if (!KEYS.includes(code)) return false; if (!repeat) this.press(down); return true; }
  step(dt) { if (this.demo) { this.time = 70; this.lives = 3; } super.step(dt); }
}

Main({
  name: Alat.t("Ulur Tarik"), tegak: false, barName: [Alat.t("Kekuatan benang"), Alat.t("Benang")], levels: DAYS, make: o => new Layangan(o),
  view: (cv, o) => { const s = new Scene(cv, o), draw = s.draw.bind(s); s.draw = (g, dt, demo) => draw(g, dt, demo ? 0.3 : 1 - g.time / g.level.time); return s; },
  resized(g, v, was) { if (v.W === was) return; const f = v.W / was; g.W = v.W; for (const k of [g.me, ...g.foes, ...g.loose, ...g.gifts]) { k.x *= f; if (k.hx != null) k.hx *= f; } v.trails.clear(); },
  pilot: (g, dt) => { if (g.me.alive) g.think(g.me, g.foes[0], dt, PILOT); },
  lifeName: Alat.t("layangan"), lifeIcon: '<path d="M12 1.500C10 6 7 8.500 1.500 9.800 4 15.500 8 19.500 12 22.500c4-3 8-7 10.500-12.700C17 8.500 14 6 12 1.500z" fill="#e6266e" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>',
  hud(g) { const hp = g.me.alive ? g.me.hp / g.me.max : 0; return { lives: g.lives, max: 3, goal: g.daily ? Alat.t("{0} putus", g.cuts) : Alat.t("Sisa {0} lawan", g.queue.length + g.foes.length), bar: { value: hp, cls: g.me.sharp > 0 ? 'tajam' : hp < 0.35 ? 'tipis' : '' }, sun: 1 - g.time / g.level.time, hurry: g.time < 15 && g.state === 'play' }; },
  facts: g => Alat.t("{0} benang putus", g.cuts), bintang: () => [Alat.t("paling banyak satu layangan hilang"), Alat.t("jangan kehilangan satu layangan pun")], dailyText: Alat.t("Dua menit. Putuskan benang lawan sebanyak mungkin."),
  words: (g, day) => g.state === 'win' ? [g.daily ? Alat.t("Sudah magrib!") : day === 6 ? Alat.t("Benang Mbah putus!") : Alat.t("Langit milikmu")] : g.why === 'magrib' ? [Alat.t("Sudah magrib, pulang!"), Alat.t("Masih ada {0} lawan. Jangan menunggu diserang: tahan untuk melesat menyeberangi benangnya.", g.queue.length + g.foes.length)] : [Alat.t("Layangan habis"), Alat.t("Tarik terus saat benang bersilangan. Benang yang diam yang putus.")],
  tujuanHarian: Alat.t("Gesek benang lawan sambil menarik supaya benangnya putus."),
  cara: [Alat.t("Putuskan benang semua lawan sebelum magrib."), Alat.t("Tahan untuk melesat, lepas untuk berputar, ketuk cepat untuk membalik arah."), Alat.t("Saat benang bersilangan, terus tarik. Benang yang diam yang putus.")],
  teach: [
    [Alat.t("Tahan layar. Layangan melesat ke arah titik putih.|Bisa juga klik atau tombol Spasi."), (g, e, m, dt) => { m.t = (m.t || 0) + (g.me.hold ? dt : 0); return m.t > 0.7; }],
    [Alat.t("Sekarang lepas. Layangan berputar di tempat."), (g, e, m, dt) => { m.t = g.me.hold ? 0 : (m.t || 0) + dt; return m.t > 1.2; }],
    [Alat.t("Ketuk cepat sekali untuk membalik arah putaran."), (g, e) => e.some(x => x.type === 'flip')],
    [Alat.t("Seberangi benang Ucil sambil menarik, sampai benangnya putus."), (g, e) => e.some(x => x.type === 'cut'), true],
  ],
  sfx(e, sound, g, { intro, buzz }) {
    if (e.type === 'cut') { sound.hit('cut', g.combo); buzz(30); return 0.3; }
    if (e.type === 'snapped' || e.type === 'stuck') { sound.hit(e.type); buzz([60, 40, 60]); return 0.35; }
    if (e.type === 'arrive' && !g.met.has(e.foe)) {
      g.met.add(e.foe);
      intro({ title: Alat.t(FOES[e.foe].name), text: ABOUT[e.foe], draw: c => Scene.portrait(c, e.foe), masihAda: () => g.foes.some(f => f.type === e.foe) });
    }
    sound.hit(e.type);
  },
  after(g, sound, on) { const me = g.me; sound.follow(!on || !me.alive ? 0 : clamp(me.v / 440, 0, 1), on ? g.contacts[0] : null); },
});
})();
