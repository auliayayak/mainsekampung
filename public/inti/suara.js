// Semua suara dibuat lewat kode dengan WebAudio: angin, gesekan, benang putus, dan musik petikan.
(function (root) {
'use strict';
const LEAD = [4, -1, 3, 2, -1, 1, 2, -1, 4, -1, 5, 4, -1, 2, -1, -1, 3, -1, 2, 1, -1, 0, 1, -1, 2, -1, 1, 0, -1, -1, -1, -1];
class Sound {
  constructor(store, song) { this.store = store; this.song = Object.assign({ tempo: 104, shift: 0, wave: 'triangle', swing: 0.12, lead: LEAD }, song); this.fxOn = store.get('suara', true); this.musicOn = store.get('musik', true); this.last = {}; }

  /** Dipanggil pada sentuhan pertama; browser melarang suara sebelum itu. */
  start() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume().catch(() => {}); return; }
    const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
    const ac = this.ac = new AC(), limit = ac.createDynamicsCompressor(); limit.threshold.value = -12; limit.ratio.value = 8; limit.connect(ac.destination);
    this.fx = ac.createGain(); this.music = ac.createGain(); this.fx.connect(limit); this.music.connect(limit);
    const n = ac.sampleRate * 2, buf = this.noise = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.wind = this.hiss('bandpass', 420, 0.7); this.saw = this.hiss('bandpass', 2600, 5);
    this.next = ac.currentTime + 0.15; this.beat = 0; this.apply();
    this.timer = setInterval(() => this.play(), 90);
  }
  hiss(type, freq, q) { const ac = this.ac, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = this.noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0; s.connect(f).connect(g).connect(this.fx); s.start(); return { f, g }; }
  apply() { if (!this.ac) return; const t = this.ac.currentTime; this.fx.gain.setTargetAtTime(this.fxOn && !this.quiet ? 0.8 : 0, t, 0.05); this.music.gain.setTargetAtTime(this.musicOn ? (this.quiet ? 0.09 : 0.24) : 0, t, 0.15); }
  toggle(what) { const k = what === 'musik' ? 'musicOn' : 'fxOn'; this[k] = !this[k]; this.store.set(what, this[k]); this.start(); this.apply(); return this[k]; }
  pause(on) { this.quiet = on; this.apply(); }
  hush(on) { if (this.ac) (on ? this.ac.suspend() : this.ac.resume()).catch(() => {}); }

  /** Tiap frame: angin mengikuti laju layangan, gesekan mengikuti benang yang bersilangan. */
  follow(speed, contact) {
    if (!this.ac) return; const t = this.ac.currentTime;
    this.wind.g.gain.setTargetAtTime(0.03 + speed * 0.16, t, 0.06); this.wind.f.frequency.setTargetAtTime(330 + speed * 900, t, 0.08);
    this.saw.g.gain.setTargetAtTime(contact ? Math.min(0.32, 0.1 + contact.force * 0.16) : 0, t, 0.02); if (contact) this.saw.f.frequency.setTargetAtTime(contact.win > 0 ? 3300 : 1500, t, 0.03);
  }
  tone(freq, at, len, vol, type = 'sine', to = freq, out = this.fx) { const ac = this.ac, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(freq, at); if (to !== freq) o.frequency.exponentialRampToValueAtTime(to, at + len); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, at + len); o.connect(g).connect(out); o.start(at); o.stop(at + len + 0.02); }
  click(at, len, vol, freq, out = this.fx) { const ac = this.ac, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = this.noise; f.type = 'highpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + len); s.connect(f).connect(g).connect(out); s.start(at, Math.random()); s.stop(at + len); }

  hit(name, n = 1) {
    if (!this.ac) return; const t = this.ac.currentTime; if (t - (this.last[name] || 0) < 0.05) return; this.last[name] = t;
    const run = (notes, gap, vol, type) => notes.forEach((f, i) => this.tone(f, t + i * gap, 0.24, vol, type));
    if (name === 'desis') { this.click(t, .22, .28, 4300); this.click(t + .08, .13, .14, 6100); }
    if (name === 'flip') this.tone(620, t, 0.07, 0.12, 'triangle', 880);
    if (name === 'cut') { const up = Math.pow(1.122, Math.min(5, n)); this.click(t, 0.09, 0.7, 1800); this.tone(1500 * up, t, 0.16, 0.3, 'triangle', 320); run([523 * up, 659 * up, 784 * up], 0.07, 0.2, 'triangle'); }
    if (name === 'snapped') { this.click(t, 0.12, 0.8, 1200); this.tone(700, t, 0.5, 0.32, 'sawtooth', 90); }
    if (name === 'stuck') { this.click(t, 0.2, 0.5, 500); this.tone(190, t, 0.35, 0.4, 'square', 70); }
    if (name === 'catch') run([784, 1046, 1318], 0.06, 0.2, 'sine');
    if (name === 'gift') run([659, 880, 1108, 1318], 0.05, 0.18, 'triangle');
    if (name === 'arrive') this.tone(392, t, 0.16, 0.12, 'triangle', 523);
    if (name === 'angry') this.tone(220, t, 0.4, 0.22, 'sawtooth', 330);
    if (name === 'win') run([523, 659, 784, 1046, 784, 1046, 1318], 0.11, 0.24, 'triangle');
    if (name === 'lose') run([523, 466, 392, 311], 0.2, 0.22, 'triangle');
    // Bunyi umum untuk game lain
    if (name === 'tuk') { this.tone(1250 + n * 260, t, 0.07, 0.16 + n * 0.12, 'sine', 900); this.click(t, 0.02, 0.18, 3000); }
    if (name === 'tetes') this.tone(480 + (n % 9) * 46, t, 0.08, 0.17, 'triangle', 400 + (n % 9) * 40);
    if (name === 'ambil') this.tone(430, t, 0.09, 0.16, 'triangle', 640);
    if (name === 'cemplung') { this.click(t, 0.18, 0.22, 900); this.tone(300, t, 0.2, 0.2, 'sine', 120); }
    if (name === 'ting') run([1318, 1760], 0.07, 0.2, 'sine');
    if (name === 'langkah') this.tone(330 * Math.pow(1.122, n % 8), t, 0.09, 0.2, 'triangle');
    if (name === 'salah') run([233, 185], 0.1, 0.22, 'square');
    if (name === 'untung') run([659, 784, 1046, 1318].map(f => f * Math.pow(1.06, Math.min(6, n))), 0.055, 0.2, 'triangle');
    if (name === 'tabrak') { this.click(t, 0.25, 0.7, 350); this.tone(150, t, 0.3, 0.45, 'square', 55); }
    if (name === 'belok') this.click(t, 0.09, 0.12, 1600);
    if (name === 'kriuk') for (let i = 0; i < 4 + Math.round(n * 5); i++) this.click(t + i * 0.034 + Math.random() * 0.014, 0.03, 0.22 + n * 0.24, 1500 + Math.random() * 2600);
    if (name === 'kwek') for (const i of [0, 1]) { this.tone(540 + n * 150, t + i * 0.13, 0.1, 0.13, 'sawtooth', 330 + n * 90); this.click(t + i * 0.13, 0.05, 0.1, 1900); }
    if (name === 'embek') for (let i = 0; i < 6; i++) this.tone(330 - i * 9, t + i * 0.055, 0.06, 0.12, 'sawtooth', 296 - i * 9);
    if (name === 'bambu') { this.tone(300 + Math.min(6, n) * 34, t, 0.1, 0.34, 'triangle', 210); this.tone(780 + Math.min(6, n) * 60, t, 0.045, 0.1, 'sine', 640); this.click(t, 0.02, 0.16, 2200); }
    if (name === 'bantal') { this.tone(150 + Math.min(8, n) * 13, t, 0.16, 0.5, 'sine', 62); this.click(t, 0.1, 0.34, 420); this.click(t + 0.03, 0.16, 0.1, 2600); }
    if (name === 'press') this.tone(520, t, 0.06, 0.1, 'triangle', 700);
  }

  /** Satu ketuk iringan Ronda Malam. n = seperdelapan birama ke-n dari empat birama; negatif = aba-aba. */
  iringan(n, ramai) {
    if (!this.ac) return; const t = this.ac.currentTime + 0.004, out = this.music; if (n < 0) { this.tone(n === -1 ? 1174 : 880, t, 0.09, 0.5, 'triangle', 700, out); return; }
    const scale = [220, 261.6, 293.7, 329.6, 392, 440, 523.3], lead = [0, -1, 2, 3, -1, 2, 0, -1, 3, -1, 4, 3, -1, 2, 3, -1, 5, -1, 4, 3, -1, 4, 2, -1, 3, 2, 0, -1, 2, -1, 0, -1][n], bass = [110, 87.3, 98, 82.4][n >> 3];
    if (n % 4 === 0) this.tone(150, t, 0.16, 0.9, 'sine', 48, out); this.click(t, n % 2 ? 0.05 : 0.025, n % 2 ? 0.16 : 0.08, 7000, out); if (n % 8 === 4) this.click(t, 0.12, 0.3, 1500, out); if (n % 4 === 0 || n % 8 === 3) this.tone(bass, t, 0.3, 0.55, 'triangle', bass, out); if (lead >= 0 && ramai > 0.3) { this.tone(scale[lead] * 2, t, 0.34, 0.28, 'triangle', scale[lead] * 2, out); if (ramai > 0.8) this.tone(scale[lead] * 4, t, 0.16, 0.08, 'sine', scale[lead] * 4, out); }
  }
  /** Kentongan bambu: kiri rendah, kanan tinggi. */
  kentongan(lane, r) { if (!this.ac) return; const t = this.ac.currentTime, f = lane ? 760 : 430; this.tone(f, t, 0.13, r ? 0.5 : 0.2, 'triangle', f * 0.86); this.tone(f * 2.4, t, 0.05, r ? 0.2 : 0.08, 'sine', f * 2); this.click(t, 0.018, r ? 0.35 : 0.15, 2200); if (r === 'pas') this.tone(f * 3, t, 0.12, 0.09, 'sine', f * 3); }

  play() { // musik: petikan pentatonik santai, dijadwalkan sedikit di depan
    if (this.song.diam) return; // game irama memutar iringannya sendiri lewat iringan()
    const ac = this.ac; if (ac.state !== 'running') { this.next = Math.max(this.next, ac.currentTime + 0.1); return; }
    const S = this.song, up = Math.pow(2, S.shift / 12), scale = [293.7, 329.6, 392, 440, 493.9, 587.3, 659.3, 784].map(f => f * up), len = 60 / S.tempo / 2;
    const BASS = [146.8, 146.8, 123.5, 110].map(f => f * up), turn = Math.floor(this.beat / 32) % 4;
    if (this.next < ac.currentTime) this.next = ac.currentTime + 0.05;
    while (this.next < ac.currentTime + 0.25) {
      const b = this.beat % 32, at = this.next + (b % 2 ? len * S.swing : 0), n = S.lead[(b + turn * 8) % 32];
      if (n >= 0) { const f = scale[(n + (turn === 2 ? 2 : 0)) % 8]; this.tone(f, at, 0.5, S.wave === 'square' ? 0.1 : 0.3, S.wave, f, this.music); this.tone(f * 3.01, at, 0.09, 0.07, 'sine', f * 3.01, this.music); }
      if (b % 8 === 0 || b % 8 === 5) this.tone(BASS[b >> 3], at, 0.42, 0.42, 'sine', BASS[b >> 3], this.music);
      if (b % 4 === 2) { this.tone(BASS[b >> 3] * 2, at, 0.18, 0.13, 'triangle', BASS[b >> 3] * 2, this.music); this.tone(BASS[b >> 3] * 3, at, 0.18, 0.1, 'triangle', BASS[b >> 3] * 3, this.music); }
      if (b % 2) this.click(at, 0.035, 0.09, 6500, this.music);
      this.next += len; this.beat++;
    }
  }
}
root.Sound = Sound;
})(globalThis);
