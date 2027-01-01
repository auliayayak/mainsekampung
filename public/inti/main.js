// Kerangka semua game: menu, tujuh hari, tantangan harian, latihan, jeda, papan skor, dan berbagi skor.
// Tiap game memberi aturan (sim), gambar (view), dan teksnya lewat Main({...}). Contoh paling ringkas: kelereng/game.js.
(function (root) {
'use strict';
const { STEP, clamp } = root.Alat, $ = s => document.querySelector(s), ribu = n => Math.round(n).toLocaleString(Alat.locale);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, jari = matchMedia('(pointer: coarse)').matches;
const rebah = matchMedia('(orientation: landscape) and (max-height: 520px) and (min-width: 500px) and (pointer: coarse)');
const GEMBOK = '<svg viewBox="0 0 24 24" class="gembok" aria-hidden="true"><path d="M7.500 10V7.500a4.500 4.500 0 0 1 9 0V10" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="4.500" y="10" width="15" height="11" rx="3"/></svg>';
const box = prefix => ({
  get(k, d) { try { return JSON.parse(localStorage.getItem(Simpan.kunci(prefix + k))) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(Simpan.kunci(prefix + k), JSON.stringify(v)); } catch {} },
});
const STAR = '<path d="M12 1.800l3 6.600 7.200.800-5.400 4.900 1.500 7.100L12 17.600 5.700 21.200l1.500-7.100L1.800 9.200 9 8.400z"/>';
const stars = n => [1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? 'ya' : ''}" aria-hidden="true">${STAR}</svg>`).join('');
const HEART = '<path d="M12 20.500C5 15.500 2.500 12 2.500 8.300 2.500 5.500 4.600 3.500 7.200 3.500c2 0 3.700 1.100 4.800 3 1.100-1.900 2.800-3 4.800-3 2.600 0 4.700 2 4.700 4.800 0 3.700-2.500 7.200-9.500 12.200z" fill="#e6266e" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>';

function Main(spec) {
  if (spec.satuan) {
    const { t } = Alat;
    Object.assign(spec, {
      make: o => new Sim.Game(o), view: (cv, o) => new Scene(cv, o), pilot: Sim.pilot,
      hud: g => ({
        lives: g.santai ? null : g.lives, max: 3, sun: 1 - g.time / g.level.time, hurry: g.time < 10,
        goal: t(spec.satuan, g.daily ? g.hits : g.hits + '/' + g.level.target),
      }),
      facts: g => t(spec.satuan, g.hits),

      words: g => g.state === 'win' ? [t("Selesai!")] : [t(g.why === 'magrib' ? "Waktunya habis!" : "Hati habis!"), spec.teach.at(-1)[0]],
      sfx(e, s, g, { buzz }) {
        if (e.type === 'pas') {
          const bunyi = { 'panen-mangga': 'ambil', 'pancing-kali': 'cemplung', 'balap-karung': 'langkah',
            'kartu-jajan': 'ting', 'usir-hama': 'tuk', 'racik-es': 'tetes', 'antar-surat': 'arrive',
            'tendang-bola': 'untung', 'nyala-lampu': 'ting', 'sate-bakar': 'ambil' };
          s.hit(bunyi[el.dataset.slug] || 'tetes', 1 + g.hits % 5);
        }
        else if (e.type === 'luput') { s.hit('tabrak'); buzz(40); }
        else if (e.type === 'jalan') s.hit('langkah', 1);
        else if (e.type === 'balik') s.hit(el.dataset.slug === 'sate-bakar' ? 'desis' : 'flip');
        else if (e.type === 'tendang') s.hit('tuk');
        else if (e.type === 'isi') s.hit('tetes', g.lapis);
        else if (e.type === 'tarik') s.hit('cemplung');
        else if (e.type !== 'win' && e.type !== 'lose') s.hit('press');
      },
    });
  }
  const el = $('#game'), API = el.dataset.api, cv = $('#langit'), DAYS = spec.levels.map(d => ({ ...d, title: spec.satuan ? Alat.t(spec.satuan, d.target) : Alat.t(d.title), hint: Alat.t(d.hint || "") })), NAMES = root.Alat.HARI.map(s => Alat.t(s));
  const store = box(el.dataset.slug + ':'), who = box('mainsekampung:'), sound = new root.Sound(store, spec.song), view = spec.view(cv, { calm });
  // Sesi ini tetap bisa lanjut ke tantangan meski penyimpanan browser ditolak.
  let latihanSementara = false, ajakan = false;
  const perluLatihan = () => !latihanSementara && !store.get('latihan', false);
  function lulusLatihan() { store.set('latihan', true); latihanSementara = !store.get('latihan', false); }
  let sim, mode = 'menu', day = 0, paused = false, last = 0, lag = 0, slow = 0, step = -1, memo = {}, introT = 0, run = null, ended = false, persiapan = null, shown = {};
  let gagal = '', lalu = null, hitung = 0, miring = false, izin = false, kartu = null, sore = 0; // gagal: sebab skor tidak bisa masuk papan; lalu: yang dijalankan setelah latihan; hitung: aba-aba 3-2-1; izin: pemain memilih tetap mendatar
  const LAIN = JSON.parse(el.dataset.lain || '[]'), jalur = root.Alat.jalurHarian(location.search), dariPapan = !!jalur, hari = i => Alat.t("Hari {0}, {1}", i + 1, NAMES[i]);
  if (dariPapan) $('.asal').search = jalur;
  const LAWAN = root.Alat.penantang(location.search), siapa = LAWAN?.nama || Alat.t("Temanmu"), panjang = hari => new Date(hari + 'T00:00:00+07:00').toLocaleDateString(Alat.locale, { day: 'numeric', month: 'long', timeZone: 'Asia/Jakarta' }); // LAWAN: penantang dari tautan, atau null
  let terlewati = false; const usang = () => LAWAN.hari !== root.Alat.tanggal(); // usang: tautannya dari hari lain, jadi arenanya berbeda
  const live = () => mode === 'play' && !paused && !ended && !miring && sim.state === 'play';
  const akses = spec.akses?.(cv, view, live, () => sound.start());
  const show = (id, on) => { $(id).hidden = !on; if (id === '#panel' || id === '#berbagi') latar(); };
  function latar() { const on = miring || !$('#panel').hidden || !$('#berbagi').hidden; if (akses) akses.el.inert = on; for (const id of ['#langit', '#hud', '#ajar', '#kenalan', '#menu']) $(id).inert = on; $('#alat').inert = $('#panel').inert = $('#berbagi').inert = miring; } // tombol suara tetap bisa dipakai saat jeda
  const make = opts => { const s = spec.make(Object.assign({ width: view.W }, opts)); view.clear(); view.mulaiGame?.(s); return s; };

  /* ---------- layar ---------- */
  function size() { bangun(); const r = el.getBoundingClientRect(); if (r.width) { const w = view.W; view.resize(r.width, r.height); if (sim) spec.resized?.(sim, view, w); } putar(); }
  function hud() {
    const h = spec.hud(sim), set = (k, v, f) => { if (shown[k] !== v) { shown[k] = v; f(v); } };
    set('lives', h.lives + '/' + h.max, () => { show('#nyawa', h.lives != null); if (h.lives == null) return; $('#nyawa').setAttribute('aria-label', Alat.t("Sisa {0} {1}", h.lives, spec.lifeName || Alat.t("nyawa"))); $('#nyawa').innerHTML = Array.from({ length: h.max }, (_, i) => `<svg viewBox="0 0 24 24" class="${i < h.lives ? '' : 'habis'}" aria-hidden="true">${spec.lifeIcon || HEART}</svg>`).join(''); });
    set('bar', h.bar ? h.bar.value.toFixed(2) + h.bar.cls : '', v => {
      show('#tegang', !!v);
      if (v) {
        const nilai = clamp(h.bar.value, 0, 1);
        $('#hp').style.transform = `scaleX(${nilai})`; $('.batang').className = 'batang ' + h.bar.cls;
        $('#tegang').setAttribute('aria-valuenow', Math.round(nilai * 100));
      }
    });
    set('goal', h.goal || '', v => { show('#target', !!v); $('#target').textContent = v; });
    set('sun', h.sun == null ? '' : h.sun.toFixed(3) + (h.hurry ? '!' : ''), v => { show('.hari', !!v); if (v) { $('#matahari').style.left = clamp(h.sun, 0, 1) * 100 + '%'; $('.hari').classList.toggle('sempit', !!h.hurry); } });
    if (h.sun != null) set('waktu', Math.round(clamp(h.sun, 0, 1) * 100), n => $('.hari').setAttribute('aria-valuenow', n));
    set('score', h.score ?? ribu(sim.score), v => { $('#poin').value = v; });
  }
  /** Skor tantangan hari ini yang sudah dikirim ke papan dari browser ini, atau null. */
  const terkirim = () => { const p = store.get('papan', null); return p?.hari === root.Alat.tanggal() ? p : null; };
  const bukaan = () => Alat.progres(store.get('bintang', {}), store.get('lewati', []));
  let sesi;
  function menu() {
    batalkanPersiapan();
    if (akses) akses.el.hidden = true;
    sesi = { menang: [0, 0], seri: 0 };
    mode = 'menu'; paused = false; hitung = 0; lalu = null; view.menu = true; view.bawah = 0; size(); for (const id of ['#panel', '#berbagi', '#hud', '#jeda', '#ajar', '#kenalan', '#hitung']) show(id, false); show('#menu', true); show('#tanya', true);
    const ajak = ajakan && !['sudah', Alat.tanggal()].includes(who.get('github', ''));
    show('#dukung', ajak);
    if (ajak) who.set('github', Alat.tanggal());
    ajakan = false;
    const { won, next } = bukaan();
    const pilihHari = buka => {
      $('#mode-hari').setAttribute('aria-expanded', buka);
      show('#pilih', buka); show('#syarat', buka && next < 6);
    };
    const ringkas = dariPapan || next === 0;
    show('#mode-hari', ringkas); show('#mulai', !dariPapan); show('#menu h2', !ringkas);
    if (!dariPapan) $('#mode-hari').textContent = $('#menu h2').textContent;
    pilihHari(!ringkas);
    if (spec.duo) { show('#berdua', !dariPapan); $('#berdua').onclick = berdua; }
    $('#mode-hari').onclick = () => pilihHari($('#pilih').hidden);
    $('#syarat').textContent = Alat.t("Menang hari {0} untuk membuka hari {1}.", next + 1, next + 2);
    $('#mulai strong').textContent = Alat.t("Mulai hari {0}", next + 1); const papanku = terkirim(); $('#harian small').textContent = papanku ? Alat.t("Skormu di papan: {0}", ribu(papanku.skor)) : Alat.t("Kirim skor setelah main"); $('#mulai').onclick = () => begin(next);
    if (LAWAN) tantang();
    else if (dariPapan) {
      $('#menu .ket').textContent = spec.dailyText;
      $('#harian strong').textContent = Alat.t("Mulai tantangan");
      if (perluLatihan()) $('#harian small').textContent = Alat.t("Latihan dulu, lalu main");
    }
    $('#pilih').replaceChildren(...NAMES.map((name, i) => {
      const li = document.createElement('li'), b = document.createElement('button'), n = won[i] || 0; b.type = 'button'; b.disabled = i > next;
      b.innerHTML = `<small>${Alat.t("Hari {0}", i + 1)}</small>${name}<span class="b">${i > next ? GEMBOK : stars(n)}</span>`; b.setAttribute('aria-label', i <= next ? Alat.t("{0}, {1}, {2} dari 3 bintang", hari(i), DAYS[i].title, n) : Alat.t("{0}, terkunci", hari(i))); b.onclick = () => begin(i); li.append(b); return li;
    }));
    sim = make({ day: 2, seed: Math.floor(Math.random() * 1e9), demo: true }); sound.pause(false);
    if (calm) { for (let i = 0; i < 240; i++) { spec.pilot(sim, STEP); sim.step(STEP); } sim.events.length = 0; } // gerak dikurangi: adegan menu berupa gambar diam
  }

  /** Menu untuk yang datang dari tautan teman: penantangnya menggantikan kalimat pembuka. */
  function tantang() {
    show('#menu .ket', false); show('#tantang', true); $('#harian strong').textContent = Alat.t("Terima tantangan"); $('#tantang strong').textContent = siapa; $('#tantang span').textContent = Alat.t(" menantangmu: {0} poin{1}. Bisa lebih?", ribu(LAWAN.skor), usang() ? Alat.t(" pada {0}", panjang(LAWAN.hari)) : '');
    const c = $('#tantang canvas').getContext('2d'); c.setTransform(1.5, 0, 0, 1.5, 0, 0); c.clearRect(0, 0, 96, 96); root.Kampung.orang(c, 48, 176, 0.82, root.Kampung.wajah(siapa), { mood: 0.95, t: 0.4, rata: true });
  }
  /** Sekali tiap permainan, tepat saat skor penantang terlewati. */
  function salip() { if (!LAWAN || !run || terlewati || !sim.daily || sim.state !== 'play' || sim.score <= LAWAN.skor) return; terlewati = true; intro({ title: Alat.t("{0} terlewati!", siapa), text: Alat.t("Teruskan, perlebar jaraknya."), lama: 2.4 }); }

  /* ---------- mulai dan selesai ---------- */
  function start(opts) {
    const daftar = who.get('riwayat', []);
    who.set('riwayat', [el.dataset.slug, ...(Array.isArray(daftar) ? daftar : []).filter(s => s !== el.dataset.slug)].slice(0, 6));
    batalkanPersiapan();
    perkenalan = null;
    show('#lokal', !!opts.daily && !run);
    $('#target').setAttribute('aria-live', opts.duo ? 'polite' : 'off');
    sound.start(); sound.hit('press'); view.menu = false; view.bawah = 0; size(); sim = make(opts); pemain(); mode = 'play'; paused = ended = false; lag = slow = introT = hitung = 0; step = -1; shown = {}; finger = null;
    for (const id of ['#menu', '#panel', '#kenalan', '#ajar', '#tanya', '#hitung']) show(id, false); show('#hud', true); show('#jeda', true); sound.pause(false); document.activeElement?.blur(); hud(); putar(); akses?.mulai(sim);
  }
  /** Menambah hitungan main game ini di server. Hanya nama gamenya yang dikirim. */
  const catat = () => { fetch(API + '/main', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}', keepalive: true }).catch(() => {}); };
  const kenal = () => { catat(); intro({ title: Alat.t("Hari {0}: {1}", day + 1, DAYS[day].title), text: DAYS[day].hint || '' }); };
  function berdua() {
    run = lalu = null;
    // Hanya pertandingan yang selesai yang mengganti pembuka. Mengulang dari jeda tidak dihitung.
    const selesai = sesi.menang[0] + sesi.menang[1] + sesi.seri;
    start({ duo: true, first: selesai % 2, day: 0, seed: Math.floor(Math.random() * 1e9) });
    intro({ title: Alat.t("Main berdua"), text: spec.duo.intro });
  }
  const ingat = i => who.set('lanjut', { slug: el.dataset.slug, day: i });
  function begin(i, { latih = false, setelah = null } = {}) {
    if (!latih && !setelah) ingat(i);
    day = i; run = null; lalu = setelah; start({ day: i, seed: Math.floor(Math.random() * 1e9) });
    if (latih || lalu || (i === 0 && perluLatihan())) { step = 0; memo = {}; sim.calm = true; teach(); } else kenal();
  }
  function batalkanPersiapan() {
    if (!persiapan) return;
    persiapan.abort(); persiapan = null; $('#persiapan').close();
  }
  function batal() {
    batalkanPersiapan();
    if (mode === 'play') tutup();
  }
  $('#batal').onclick = batal;
  $('#persiapan').oncancel = e => { e.preventDefault(); batal(); };
  async function daily() {
    if (persiapan) return;
    if (perluLatihan()) return begin(0, { setelah: daily });
    const permintaan = new AbortController();
    persiapan = permintaan; lalu = null; sound.start();
    if (mode === 'play') { letGo(); paused = ended = true; hitung = 0; sound.pause(true); }
    $('#menunggu').textContent = Alat.t("Menyiapkan tantangan…");
    $('#kendala').textContent = '';
    for (const id of ['#kendala', '#coba-lagi', '#tanpa-papan']) show(id, false);
    $('#persiapan').showModal();
    let tiket;
    try {
      tiket = await call('/mulai', {}, permintaan);
      if (!tiket?.run || !Number.isFinite(tiket.seed)) throw new Error();
    } catch (e) {
      if (persiapan !== permintaan) return;
      gagal = e.status === 429 ? Alat.t("terlalu banyak yang mulai dari jaringan ini. Coba lagi semenit lagi") : e.status ? Alat.t("server sedang bermasalah") : Alat.t("server tidak tersambung");
      $('#menunggu').textContent = Alat.t("Papan skor belum siap");
      $('#kendala').textContent = Alat.t("Tantangan belum dimulai karena {0}. Waktumu masih utuh.", gagal);
      for (const id of ['#kendala', '#coba-lagi', '#tanpa-papan']) show(id, true);
      $('#coba-lagi').focus();
      return;
    }
    // Respons lama, termasuk yang telanjur selesai ketika dibatalkan, tidak boleh mengganti permainan baru.
    if (persiapan !== permintaan) return;
    mulaiHarian(tiket);
  }
  $('#coba-lagi').onclick = () => { batalkanPersiapan(); daily(); };
  $('#tanpa-papan').onclick = () => mulaiHarian(null);
  function mulaiHarian(tiket) {
    persiapan = null; $('#persiapan').close();
    run = tiket; const d = new Date();
    start({ daily: true, seed: run ? run.seed : d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate() });
    terlewati = false;
    if (run) catat();
    intro(run
      ? { title: LAWAN ? Alat.t("Kejar {0} poin", ribu(LAWAN.skor)) : Alat.t("Tantangan harian"), text: spec.dailyText }
      : { title: Alat.t("Main tanpa papan skor"), text: Alat.t("Skor ini tidak bisa masuk papan karena {0}.", gagal), lama: 6 });
  }
  async function call(path, body, stop = new AbortController()) {
    const t = setTimeout(() => stop.abort(), 7000);
    try {
      const r = await fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body), signal: stop.signal }), data = await r.json().catch(() => ({}));
      if (!r.ok) throw Object.assign(new Error(r.status === 429 ? Alat.t("Terlalu sering mencoba. Tunggu satu menit, lalu kirim lagi.") : data.errors ? Object.values(data.errors)[0][0] : data.message || Alat.t("Server sedang bermasalah. Coba lagi sebentar lagi.")), { status: r.status });
      return data;
    } catch (e) { if (e.status) throw e; throw new Error(Alat.t("Tidak tersambung ke server. Periksa internet, lalu coba lagi.")); } finally { clearTimeout(t); }
  }

  /* latihan: daftar [teks, selesai(sim, peristiwa, memo, dt), lepas?]. `lepas` menyalakan waktu dan lawan.
     Teks setelah tanda | hanya untuk papan tombol. Langkah tanpa `selesai` menunggu pemain menekan tombolnya. */
  function teach() { const s = spec.teach[step]; show('#ajar', !!s); if (s) { const [a, b] = (spec.petunjuk?.(jari, step) || s[0]).split('|'), l = $('#lewati'); $('#ajar span').textContent = b && !jari ? `${a} ${b}` : a; l.textContent = s[1] ? Alat.t("Lewati latihan") : lalu ? Alat.t("Mulai tantangan") : Alat.t("Mulai"); l.classList.toggle('siap', !s[1]); if (s[2]) sim.calm = false; if (!s[1]) l.focus({ preventScroll: true }); } ruang(); }
  function ruang() { const b = step >= 0 ? $('#ajar').offsetHeight + 24 : 0; if (b !== (view.bawah || 0)) { view.bawah = b; size(); } } // arena menyusut supaya tidak tertutup kotak latihan
  function learn(events) { if (spec.teach[step][1]?.(sim, events, memo, STEP)) { step++; memo = {}; if (step >= spec.teach.length) endTeach(); else teach(); } }
  function endTeach(ditekan) { step = -1; sim.calm = false; lulusLatihan(); show('#ajar', false); document.activeElement?.blur(); ruang(); if (!lalu) kenal(); else if (ditekan) lalu(); else siap(); }
  function siap() { const act = lalu; lalu = null; ended = paused = true; for (const id of ['#jeda', '#ajar', '#kenalan']) show(id, false); panel(Alat.t("Latihan selesai"), `${LAWAN ? Alat.t("Sekarang kejar {0} poin dari {1}.", ribu(LAWAN.skor), LAWAN.nama || Alat.t("temanmu")) : Alat.t("Sekarang tantangan harian.")} ${spec.dailyText}`, { go: Alat.t("Mulai tantangan"), act }); }
  // Perkenalkan lawan setelah petunjuk awal terbaca, selama lawannya masih bermain.
  let perkenalan = null;
  function intro(pesan) {
    if (step >= 0) return;
    if (pesan.masihAda && introT > 0) { perkenalan = pesan; return; }
    const { title, text, draw, lama = 3.2 } = pesan;
    const k = $('#kenalan'), c = k.querySelector('canvas');
    k.querySelector('strong').textContent = title; k.querySelector('span').textContent = text;
    c.hidden = !draw; if (draw) draw(c);
    k.style.top = $('#hud').getBoundingClientRect().bottom - el.getBoundingClientRect().top + 16 + 'px';
    k.hidden = true; void k.offsetWidth; k.hidden = false; introT = lama;
  }

  function panel(title, text, { n = null, go, act, share = false, form = false, aturan = false, kedua = null, lain = false, masuk = '', tutup = Alat.t("Menu"), duel = false, dukung = false, rekap = false }) {
    show('#panel', true); $('#judul').textContent = title; $('#kata').textContent = text; show('#kata', !!text); $('#kembali').textContent = tutup;
    if (spec.duo) show('#rekap', rekap);
    show('#sore', sore > 1); if (sore > 1) { $('#sore span').innerHTML = root.Alat.matahari(sore); $('#sore strong').textContent = Alat.t("{0} sore berturut-turut", sore); } sore = 0;
    show('#duel', duel); if (duel) isiDuel();
    if (dukung) ajakan = true;
    $('#panel').classList.toggle('menang-solo', n !== null);
    show('#simpan-solo', n !== null);
    show('#masuk', !!masuk); $('#masuk p').textContent = masuk;
    show('#aturan', aturan);
    if (aturan) {
      const harian = mode === 'play' ? sim.daily : dariPapan;
      const petunjuk = mode === 'play' && sim.duo && spec.duo.cara ? spec.duo.cara : harian ? [spec.tujuanHarian || spec.cara[0], ...spec.cara.slice(1)] : spec.cara;
      const panduan = spec.bantuan ? spec.bantuan(jari, petunjuk) : petunjuk;
      $('#aturan').replaceChildren(...panduan.map(t => Object.assign(document.createElement('li'), { textContent: t })));
    }
    show('#kedua', !!kedua); if (kedua) { $('#kedua').textContent = kedua.text; $('#kedua').onclick = kedua.act; }
    const saran = lain && gameLain();
    show('#lain', !!saran);
    if (saran) {
      $('#lain span').textContent = saran.label;
      Object.assign($('#lain a'), { textContent: saran.nama, href: saran.url });
    }
    show('#bintang', n !== null); if (n !== null) { $('#bintang').innerHTML = stars(n); $('#bintang').setAttribute('aria-label', Alat.t("{0} dari 3 bintang", n)); }
    $('#lanjut').textContent = go; $('#lanjut').onclick = act; $('#lanjut').className = form ? 'tombol kapur' : 'tombol'; // selama skor belum dikirim, tombol Kirim yang paling menonjol
    show('#bagikan', !!share); $('#bagikan').textContent = share === true ? Alat.t("Bagikan") : share || ''; kartu = null; if (share) siapkanKartu(); show('#kirim', form); show('#hasil', false); show('#hadiah-akun', false); $('#salah').textContent = ''; $('#nama').removeAttribute('aria-invalid'); $('#nama').value = who.get('nama', '');
    if (form) {
      const input = $('#nama'), awal = input.value;
      fetch('/api/akun').then(r => r.ok && r.json()).then(data => {
        if (data?.profil && input.value === awal && document.activeElement !== input) input.value = data.profil.nama;
      }).catch(() => {}); // Papan tetap bisa memakai nama tamu saat profil tidak tersedia.
    }
    $('#panel').scrollTop = 0; $('#judul').focus({ preventScroll: true });
  }
  const barisPapan = o => {
    const li = document.createElement('li');
    li.append(...[['b', o.rank], ['span', o.name], ['strong', ribu(o.score)]].map(([t, v]) => Object.assign(document.createElement(t), { textContent: v })));
    if (o.me) li.className = 'aku';
    if (Kampung.WARGA[o.wajah]) {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 96;
      cv.setAttribute('aria-hidden', 'true');
      Kampung.orang(cv.getContext('2d'), 48, 134, .61, Kampung.busana(o.wajah, o.kostum), { legs: false, rata: true });
      li.querySelector('span').prepend(cv);
    }
    return li;
  };
  /** Skor pemain berhadapan dengan skor penantang. */
  function isiDuel() {
    const beda = sim.score - LAWAN.skor, nama = LAWAN.nama || Alat.t("temanmu"), aku = { rank: beda >= 0 ? 1 : 2, name: Alat.t("Kamu"), score: sim.score, me: true }, dia = { rank: beda > 0 ? 2 : 1, name: siapa + (usang() ? `, ${panjang(LAWAN.hari)}` : ''), score: LAWAN.skor };
    $('#duel p').textContent = beda > 0 ? Alat.t("Kamu mengalahkan {0}, lebih {1} poin!", nama, ribu(beda)) : beda ? Alat.t("Kurang {0} poin dari {1}.", ribu(-beda), nama) : Alat.t("Sama persis dengan {0}. Satu poin lagi!", nama);
    show('#duel ol', true); $('#duel ol').replaceChildren(...(beda >= 0 ? [aku, dia] : [dia, aku]).map(barisPapan));
  }
  function gameLain() {
    if (sim.duo) {
      const g = LAIN.find(g => g.duo);
      return g && { label: '', nama: Alat.t("Main {0} berdua", g.name), url: g.url + '?berdua' };
    }
    // Dahulukan game hari ini selama belum dimainkan.
    const hariIni = root.Alat.gameHariIni([el.dataset.slug, ...LAIN.map(g => g.slug)]);
    const pusat = LAIN.find(g => g.slug === hariIni && box(g.slug + ':').get('terakhir', '') !== root.Alat.tanggal());
    if (pusat) return { label: Alat.t("Game hari ini"), nama: pusat.name, url: pusat.url + '?harian' };
    const g = LAIN.find(g => !box(g.slug + ':').get('bintang', null)) || LAIN[0];
    return g && { label: Alat.t("Coba juga"), nama: g.name, url: g.url };
  }
  function finish() {
    if (sim.duo) {
      ended = true;
      for (const id of ['#jeda', '#ajar', '#kenalan']) show(id, false);
      const [a, b] = spec.duo.skor(sim);
      const menang = a === b ? null : a > b ? 0 : 1;
      if (menang === null) sesi.seri++;
      else sesi.menang[menang]++;
      $('#rekap-p1').textContent = sesi.menang[0];
      $('#rekap-p2').textContent = sesi.menang[1];
      $('#rekap-seri').textContent = sesi.seri;
      const judul = menang === null ? Alat.t("Seri!") : Alat.t("Pemain {0} menang!", menang + 1);
      return panel(judul, spec.duo.rincian(a, b), { go: Alat.t("Main lagi"), act: berdua, lain: true, rekap: true });
    }
    if ((step >= 0 && sim.state === 'win') || lalu) lulusLatihan();
    if (lalu) { step = -1; return siap(); }
    const dulu = who.get('beruntun', null), kini = root.Alat.beruntun(dulu); if (kini !== dulu) { who.set('beruntun', kini); sore = kini.jumlah; } // hanya permainan pertama hari itu
    ended = true; for (const id of ['#jeda', '#ajar', '#kenalan']) show(id, false); const facts = Alat.t("{0} poin, {1}.", ribu(sim.score), spec.facts(sim)), words = spec.words(sim, day), rekor = lama => !lama ? '' : sim.score > lama ? Alat.t(" Rekor barumu.") : Alat.t(" Rekormu {0}.", ribu(lama));
    if (sim.daily) {
      const menang = !!(LAWAN && run && sim.score > LAWAN.skor); store.set('terakhir', root.Alat.tanggal()); const best = store.get('harian', 0); if (sim.score > best) store.set('harian', sim.score);
      return panel(words[0], facts + rekor(best) + (sim.state === 'lose' && words[1] ? ' ' + words[1] : '') + (!run ? Alat.t(" Skor ini tidak bisa masuk papan: {0}.", gagal) : sim.score > 0 ? '' : Alat.t(" Kumpulkan poin dulu supaya bisa masuk papan skor.")), { go: Alat.t("Main lagi"), act: daily, share: sim.score > 0 && (!run || menang ? menang ? Alat.t("Tantang balik") : true : Alat.t("Tantang teman")), form: !!run && sim.score > 0, lain: true, duel: !!(LAWAN && run), dukung: menang });
    }
    if (sim.state === 'win') {
      const n = sim.stars(), won = { ...bukaan().won }; won[day] = Math.max(won[day], n); store.set('bintang', won); Simpan.catat(el.dataset.slug, won); store.set('kalah', { ...store.get('kalah', {}), [day]: 0 }); const lastDay = day === 6;
      ingat(bukaan().next);
      const semua = store.get('rekor', {}), best = semua[day] || 0; if (sim.score > best) store.set('rekor', { ...semua, [day]: sim.score });
      return panel(words[0], facts + rekor(best) + (n < 3 ? Alat.t(" Bintang {0}: {1}.", n === 1 ? Alat.t("kedua") : Alat.t("ketiga"), spec.bintang(sim)[n - 1]) : ''), { n, go: lastDay ? Alat.t("Tantangan harian") : Alat.t("Lanjut ke hari {0}", day + 2), act: () => lastDay ? daily() : begin(day + 1), share: true, lain: true, masuk: lastDay || terkirim() ? '' : Alat.t("Poin ini untuk bintang. Namamu masuk papan skor lewat tantangan harian."), dukung: n === 3 || lastDay });
    }
    const kalah = store.get('kalah', {}), d = day; kalah[d] = (kalah[d] || 0) + 1; store.set('kalah', kalah);
    const lewat = kalah[d] >= 3 && d < 6 && bukaan().next === d ? { text: Alat.t("Lewati ke hari {0}", d + 2), act: () => { store.set('lewati', [...store.get('lewati', []), d]); Simpan.catat(el.dataset.slug, bukaan().won); begin(d + 1); } } : null; // tiga kali kalah: jangan sampai mentok
    panel(words[0], words[1], { go: Alat.t("Ulangi hari {0}", d + 1), act: () => begin(d), kedua: lewat, lain: !lewat });
  }
  function pause(on) {
    if (mode !== 'play' || ended || miring) return;
    if (on) {
      if (sim.state !== 'play' || (paused && !hitung)) return; paused = true; hitung = introT = 0; perkenalan = null; show('#hitung', false); show('#kenalan', false); letGo(); sound.pause(true); const latih = step >= 0, setelah = lalu;
      const ulang = sim.duo ? { text: Alat.t("Main lagi"), act: berdua } : sim.daily ? null : { text: latih ? Alat.t("Ulangi latihan") : Alat.t("Ulangi hari {0}", day + 1), act: () => begin(day, { latih, setelah }) }; // tantangan harian tidak: tiap mulai dicatat server
      const info = run ? Alat.t("Tantangan harian.") : Alat.t("Tanpa papan skor. Skor ini tidak bisa dikirim.");
      panel(Alat.t("Jeda"), sim.duo ? spec.duo.intro : sim.daily ? `${info} ${spec.dailyText}` : `${hari(day)}: ${DAYS[day].title}.`, { go: Alat.t("Lanjut main"), act: () => pause(false), aturan: true, kedua: ulang });
    } else if (paused && !hitung) { show('#panel', false); document.activeElement?.blur(); aba(); }
  }
  function aba() { bangun(); if (spec.santai) return jalan(); paused = true; hitung = 1.8; } // 3-2-1 sebelum permainan bergerak lagi
  function jalan() { bangun(); hitung = 0; paused = false; lag = 0; show('#hitung', false); sound.pause(false); akses?.fokus(); }
  /** Game berbentuk tegak terlalu kecil di HP yang mendatar. Pemain tetap boleh memilih mendatar. */
  function putar() {
    const on = mode === 'play' && !ended && spec.tegak !== false && !izin && rebah.matches; if (on === miring) return; miring = on; show('#putar', on); latar();
    if (on) { letGo(); hitung = 0; show('#hitung', false); sound.pause(true); $('#putar h2').focus({ preventScroll: true }); } else if (mode === 'play' && !ended && $('#panel').hidden) aba();
  }

  /* ---------- papan skor dan berbagi ---------- */
  function code() { let c = who.get('kode', ''); if (!/^[a-f0-9]{32}$/.test(c)) { c = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); who.set('kode', c); } return c; }
  $('#kirim').addEventListener('submit', async e => {
    e.preventDefault(); const b = $('#kirim button'), input = $('#nama'), name = input.value.trim(); if (b.disabled) return; b.disabled = true; b.textContent = Alat.t("Mengirim…"); $('#salah').textContent = ''; input.removeAttribute('aria-invalid');
    const sesi = sim, tiket = run;
    try {
      const r = await call('/skor', { run: tiket.run, player: code(), name, score: sesi.score, hits: sesi.hits, bonus: sesi.bonus });
      who.set('nama', name); const lama = store.get('papan', null), samaHari = lama?.hari === tiket.period;
      store.set('papan', { hari: tiket.period, nama: name, skor: r.best, dulu: samaHari ? lama.skor : 0, terbaik: Math.max(lama?.terbaik || 0, r.best) });
      if (sim !== sesi || persiapan) return;
      $('#lanjut').classList.remove('kapur'); show('#kirim', false); show('#duel ol', false); show('#hasil', true);
      if (r.hadiah) {
        const { xp, level, naik, lencana } = r.hadiah;
        const hadiah = $('#hadiah-akun'), umum = JSON.parse(el.dataset.medali);
        const nama = lencana.map(i => umum[i] ?? spec.name);
        hadiah.textContent = ['+' + xp + ' XP', naik && Alat.t('Level {0}', level),
          nama.length && Alat.t('{0} lencana baru', nama.length), ...nama].filter(Boolean).join(' · ');
        hadiah.hash = nama.length ? 'lencana-' + lencana.join('-') : 'profil';
        show('#hadiah-akun', true);
      }
      $('#peringkat').textContent = Alat.t("Peringkat {0} dari {1} hari ini", r.rank, r.total) + (r.best > sim.score ? Alat.t(", dengan skor terbaikmu {0}", ribu(r.best)) : '') + (r.total === 1 ? Alat.t(". Tantang temanmu supaya ada lawannya.") : ''); siapkanKartu({ pemain: name, peringkat: r.best > sim.score ? '' : Alat.t("Peringkat {0} dari {1} hari ini", r.rank, r.total) });
      $('#hasil .papan').replaceChildren(...r.board.map(barisPapan));
      if (!$('#panel').hidden) $('#peringkat').focus();
    } catch (err) {
      if (sim !== sesi || persiapan) return;
      $('#salah').textContent = Alat.t(err.message); if (err.status === 422) input.setAttribute('aria-invalid', 'true'); input.focus();
    } finally { b.disabled = false; b.textContent = Alat.t("Kirim"); }
  });
  /* Kartu disiapkan begitu panel hasil muncul, karena menu berbagi di HP hanya mau terbuka tepat setelah tombol ditekan. */
  // Tautannya membawa skor ini, supaya teman langsung tahu yang harus dikejar. Tanpa tiket server arenanya bisa berbeda, jadi skornya tidak ikut.
  const pesan = pemain => { const label = sim.daily ? Alat.t("tantangan harian {0}", tanggalPanjang()) : Alat.t("hari {0}", day + 1); return Alat.t("{0}: aku dapat {1} poin di {2}, {3}. Bisa lebih? {4}{5}", spec.name, ribu(sim.score), label, spec.facts(sim), new URL(el.dataset.url, location), !sim.daily ? '' : run ? root.Alat.tautan({ nama: pemain, skor: sim.score, hari: run.period }) : '?harian'); };
  const tanggalPanjang = () => new Date().toLocaleDateString(Alat.locale, { day: 'numeric', month: 'long', timeZone: 'Asia/Jakarta' });
  async function siapkanKartu({ pemain = '', peringkat = '' } = {}) {
    const ini = kartu = { teks: pesan(pemain), berkas: null, siap: null };
    ini.siap = root.Kartu.buat({ nama: spec.name, label: sim.daily ? Alat.t("tantangan harian {0}", tanggalPanjang()) : Alat.t("hari {0}, {1}", day + 1, NAMES[day]), skor: ribu(sim.score), fakta: spec.facts(sim), peringkat, pemain, bintang: sim.daily ? null : sim.stars(), seni: el.dataset.seni, ikon: '/img/ikon.svg', alamat: location.host })
      .then(cv => new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error('kosong')), 'image/jpeg', 0.92))).then(b => { ini.berkas = new File([b], `main-sekampung-${el.dataset.slug}.jpg`, { type: 'image/jpeg' }); return true; }, () => false);
  }
  function tutupKartu() { show('#berbagi', false); show('#panel', true); $('#bagikan').focus({ preventScroll: true }); }
  async function lihatKartu() {
    const ini = kartu, ada = await ini.siap; if (ini !== kartu) return; show('#panel', false); show('#berbagi', true); show('#kartu', ada); show('#simpan', ada); $('#salin').textContent = Alat.t("Salin teks");
    if (ada) { URL.revokeObjectURL($('#kartu').src); const alamat = URL.createObjectURL(ini.berkas); $('#kartu').src = alamat; $('#kartu').alt = ini.teks; Object.assign($('#simpan'), { href: alamat, download: ini.berkas.name }); }
    $('#berbagi').scrollTop = 0; $('#berbagi h2').focus({ preventScroll: true });
  }
  $('#bagikan').addEventListener('click', async () => {
    if (!kartu) return; const isi = kartu.berkas && { files: [kartu.berkas], text: kartu.teks };
    if (isi && jari && navigator.canShare?.(isi)) try { return await navigator.share(isi); } catch (e) { if (e.name === 'AbortError') return; }
    lihatKartu();
  });
  $('#salin').addEventListener('click', async () => { const b = $('#salin'); try { await navigator.clipboard.writeText(kartu.teks); b.textContent = Alat.t("Teks tersalin"); } catch { b.textContent = Alat.t("Gagal menyalin"); } setTimeout(() => { b.textContent = Alat.t("Salin teks"); }, 2200); });
  $('#tutup-kartu').onclick = tutupKartu; $('#dukung a').addEventListener('click', () => who.set('github', 'sudah'));

  /* ---------- masukan ---------- */
  // sim.point(jenis, titik) menerima 'down', 'move', 'up', dan 'cancel' (batal). sim.key(kode, ditekan) menerima papan tombol dan mengembalikan true kalau dipakai.
  let finger = null; const at = e => view.toWorld(e.clientX, e.clientY);
  function letGo() { if (finger !== null) { finger = null; sim.point('cancel'); } sim.key?.('', false); }
  // spec.multi: jari kedua ikut dihitung walau jari pertama belum diangkat, untuk game yang dimainkan dua jempol.
  cv.addEventListener('pointerdown', e => { if (e.button || (finger !== null && !spec.multi)) return; e.preventDefault(); sound.start(); if (!live()) return; if (finger !== null) { sim.point('down', at(e), view); return; } finger = e.pointerId; try { cv.setPointerCapture(finger); } catch {} sim.point('down', at(e), view); });
  cv.addEventListener('pointermove', e => { if (live() && (finger === e.pointerId || (finger === null && e.pointerType === 'mouse'))) sim.point(finger === null ? 'hover' : 'move', at(e), view); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(t, e => { if (e.pointerId !== finger) return; finger = null; if (mode === 'play') sim.point(t === 'pointerup' ? 'up' : 'cancel', at(e), view); });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => {
    if (persiapan) {
      if (e.code === 'Escape') { e.preventDefault(); batal(); }
      return;
    }
    if (e.target.closest?.('input') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (live() && (akses?.el.contains(e.target) || !e.target.closest?.('button,a') || (e.target.id === 'lewati' && !['Space', 'Enter'].includes(e.code))) && sim.key?.(e.code, true, e.repeat)) { e.preventDefault(); sound.start(); akses?.fokus(); return; }
    if (e.repeat) return; if (e.code === 'Escape' && !$('#berbagi').hidden) tutupKartu(); else if (e.code === 'Escape' && mode === 'menu' && !$('#panel').hidden) tutup(); else if (e.code === 'Escape' || e.code === 'KeyP') pause(!paused || hitung > 0); else if (e.code === 'KeyM') $('#musik').click(); else if (e.code === 'KeyN') $('#suara').click();
  });
  addEventListener('keyup', e => { if (mode === 'play' && !e.target.closest?.('input')) sim.key?.(e.code, false); });
  addEventListener('blur', () => pause(true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); sound.hush(document.hidden); });
  $('#jeda').onclick = () => pause(true); $('#harian').onclick = $('#masuk button').onclick = daily; $('#lewati').onclick = () => endTeach(true); $('#mendatar').onclick = () => { izin = true; putar(); };
  $('#tanya').onclick = () => panel(Alat.t("Cara main"), dariPapan ? spec.dailyText : '', { aturan: true, go: Alat.t("Coba latihan"), act: () => begin(0, { latih: true, setelah: dariPapan ? daily : null }), tutup: Alat.t("Tutup") });
  function tutup() { if (mode === 'menu') { show('#panel', false); $('#tanya').focus(); } else { menu(); $('#menu .utama').focus({ preventScroll: true }); } }
  $('#kembali').onclick = tutup;
  for (const id of ['musik', 'suara']) { const b = $('#' + id); b.setAttribute('aria-pressed', id === 'musik' ? sound.musicOn : sound.fxOn); b.onclick = () => { b.setAttribute('aria-pressed', sound.toggle(id)); b.blur(); }; }

  /* ---------- putaran utama ---------- */
  const buzz = p => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(p); };
  function tick() {
    if (mode === 'menu') { spec.pilot(sim, STEP); if (sim.end > 1.5) sim = make({ day: 2, seed: Math.floor(Math.random() * 1e9), demo: true }); } else if (root.__pilot && sim.state === 'play') root.__pilot(sim, STEP);
    sim.step(STEP); const events = sim.events.splice(0); if (mode === 'play' && step >= 0) learn(events);
    for (const e of events) { view.handle(e, sim); if (mode !== 'play') continue; if (e.type === 'win' || e.type === 'lose') { sound.hit(e.type); continue; } const r = spec.sfx(e, sound, sim, { intro, buzz }); if (r && !calm) slow = r; }
  }
  /* Layar yang tidak bergerak (jeda, panel hasil, menu dengan gerak dikurangi) digambar sebentar lalu tidur, supaya baterai awet.
     Tiap seperempat detik diperiksa lagi; bangun() dipanggil kalau harus bergerak saat itu juga. */
  let diam = 0, tidur = 0, lambat = 0; const statis = () => mode === 'menu' ? calm : miring || (paused && hitung <= 0) || (ended && sim.end > 3);
  function bangun() { diam = 0; if (tidur) { clearTimeout(tidur); tidur = 0; requestAnimationFrame(frame); } }
  /** HP yang tidak kuat menggambar 40 kali sedetik mendapat kanvas yang sedikit lebih kasar. Cukup sekali, dan bertahan sampai halaman ditutup. */
  function ringankan(jarak) { if (view.hemat || jarak > 250 || !live()) return; lambat = Math.max(0, lambat + (jarak > 25 ? 1 : -1)); if (lambat >= 90) { view.hemat = 0.75; size(); } }
  function frame(now) {
    if (statis() && ++diam > 3) { tidur = setTimeout(() => { tidur = 0; requestAnimationFrame(frame); }, 250); return; }
    requestAnimationFrame(frame); const jarak = now - last; if (jarak < 9.5) return; // layar 120 Hz ke atas: separuhnya sudah mulus
    let dt = Math.min(0.05, jarak / 1000 || 0); last = now; if (document.hidden) return; if (!statis()) diam = 0; ringankan(jarak);
    if (hitung > 0 && !miring) { const n = Math.ceil(hitung / 0.6); if ($('#hitung').textContent !== String(n) || $('#hitung').hidden) { $('#hitung').textContent = n; show('#hitung', true); } if ((hitung -= dt) <= 0) jalan(); }
    if (!paused && !miring && !(calm && mode === 'menu')) { if (slow > 0) { slow -= dt; dt *= 0.35; } lag += dt; while (lag >= STEP) { lag -= STEP; tick(); } } else dt = 0;
    view.draw(sim, dt, mode === 'menu'); spec.after?.(sim, sound, mode === 'play' && !paused && !miring);
    if (mode === 'play') {
      hud(); salip(); akses?.majukan();
      if (introT > 0 && (introT -= dt) <= 0) {
        show('#kenalan', false);
        if (live() && perkenalan?.masihAda()) intro(perkenalan);
        perkenalan = null;
      }
      if (!ended && sim.state !== 'play' && sim.end > (spec.wait || 1.1)) finish();
    }
  }
  if (spec.barName) { $('#tegang').setAttribute('aria-label', spec.barName[0]); $('#tegang span').textContent = spec.barName[1]; }
  document.fonts.addEventListener('loadingdone', size); cv.addEventListener('contextrestored', () => { view.ukuran = ''; size(); }); document.addEventListener('visibilitychange', bangun);
  function pemain() {
    const cv = $('#wajah-pemain'), i = Simpan.wajah;
    cv.hidden = !Kampung.WARGA[i] || !!sim?.duo;
    if (cv.hidden) return;
    const c = cv.getContext('2d');
    c.clearRect(0, 0, 104, 104);
    Kampung.orang(c, 52, 142, .65, Simpan.pemain, { legs: false, rata: true });
  }
  addEventListener('progres-akun', () => { pemain(); if (mode === 'menu' && !persiapan) menu(); });
  if (Simpan.wajah != null) fetch('/api/akun').then(r => r.ok ? r.json() : null)
    .then(data => { if (data && 'profil' in data) Simpan.terima(data.profil); }).catch(() => {});
  addEventListener('online', () => { if (mode === 'menu' && !persiapan) menu(); });
  new ResizeObserver(size).observe(el); rebah.addEventListener('change', putar); size(); menu();
  // Saran beranda membawa nomor hari. Periksa lagi di perangkat yang membuka tautan.
  const solo = /^\?solo=([1-7])$/.exec(location.search);
  if (spec.duo && location.search === '?berdua') {
    history.replaceState(history.state, '', location.pathname);
    berdua();
  } else if (!dariPapan && !LAWAN && (solo || location.search === '?lanjut')) {
    const data = who.get('lanjut', null);
    const i = solo ? Number(solo[1]) - 1 : data?.slug === el.dataset.slug ? data.day : null;
    history.replaceState(history.state, '', location.pathname);
    if (Number.isInteger(i) && i >= 0 && i <= bukaan().next) begin(i);
  }
  document.fonts.load('40px Chango').finally(() => requestAnimationFrame(frame));
  root.__game = { get g() { return sim; }, begin, daily, menu, view, spec };
}
root.Main = Main;
})(globalThis);
