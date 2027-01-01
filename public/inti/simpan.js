// Ruang tamu tetap utuh. Perangkat hanya mengunggah bintang ke akun pemiliknya.
(() => {
  'use strict';
  const sesi = 'mainsekampung:ruang';
  function baca(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
  function simpan(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
  let aktif = baca(sesi), mengirim = false;
  const ruang = () => aktif?.ruang;
  const kunci = k => ruang() && /:(bintang|lewati|lanjut|papan|nama|kalah|terakhir|terbaik|rekor|beruntun|favorit|riwayat)$/.test(k) ? ruang() + ':' + k : k;
  const gabung = (a, b) => Alat.progres(a).won.map((n, i) => Math.max(n, b?.[i] || 0));
  const info = document.querySelector('.sinkron');
  function status(nama) {
    if (!info) return;
    info.hidden = !nama;
    info.querySelector('span').textContent = info.dataset[nama] || '';
    info.querySelector('button').hidden = nama !== 'gagal';
  }
  function menunggu() {
    return ruang() && Object.keys(baca(ruang() + ':antrean') || {}).length > 0;
  }
  function tunggu() { status(navigator.onLine ? 'gagal' : 'tunggu'); }
  if (info) info.querySelector('button').onclick = kirim;
  if (menunggu()) tunggu();
  const kabar = () => dispatchEvent(new Event('progres-akun'));
  function terima(p, progresSaja = false) {
    const lama = ruang(), sebelumnya = aktif?.wajah, kostum = aktif?.kostum;
    if (!progresSaja) {
      aktif = p ? { ruang: p.ruang, wajah: p.wajah, kostum: p.kostum ?? 0 } : null;
      simpan(sesi, aktif);
    }
    let berubah = lama !== ruang() || sebelumnya !== aktif?.wajah || kostum !== aktif?.kostum;
    for (const [slug, nilai] of Object.entries(p?.bintang || {})) {
      const k = kunci(slug + ':bintang'), awal = baca(k);
      const hasil = gabung(awal, nilai);
      const lewat = kunci(slug + ':lewati'), data = baca(lewat);
      const lamaLewat = Array.isArray(data) ? data : [];
      const buka = p.terbuka?.[slug] || 0;
      const lewati = hasil.flatMap((n, i) => !n && (i < buka || lamaLewat.includes(i)) ? [i] : []);
      if (lewati.join() !== lamaLewat.join()) { simpan(lewat, lewati); berubah = true; }
      if (hasil.some((n, i) => n !== awal?.[i])) { simpan(k, hasil); berubah = true; }
    }
    if (berubah) kabar();
    if (!aktif) status('');
    else if (menunggu()) kirim();
    else if (!mengirim) status('siap');
  }
  function catat(slug, won) {
    if (!ruang()) return;
    const k = ruang() + ':antrean';
    const { next } = Alat.progres(won, baca(kunci(slug + ':lewati')));
    const antrean = baca(k) || {}, lama = antrean[slug];
    antrean[slug] = { won: gabung(won, lama?.won), next: Math.max(next, lama?.next || 0) };
    if (!simpan(k, antrean)) return status('penuh');
    kirim();
  }
  async function kirim() {
    if (!ruang() || mengirim) return;
    const id = ruang(), k = id + ':antrean', antrean = baca(k);
    if (!antrean || !Object.keys(antrean).length) return;
    const bintang = {}, terbuka = {};
    for (const [slug, status] of Object.entries(antrean)) {
      bintang[slug] = status.won;
      terbuka[slug] = status.next;
    }
    let lagi = false;
    if (!navigator.onLine) return tunggu();
    mengirim = true;
    status('kirim');
    try {
      const res = await fetch('/api/akun', {
        method: 'POST', keepalive: true,
        headers: { 'Content-Type': 'application/json', 'X-Kampung': 'profil' },
        body: JSON.stringify({ aksi: 'sinkron', ruang: id, bintang, terbuka }),
      });
      if (!res.ok || ruang() !== id) return;
      const { profil } = await res.json();
      if (ruang() !== id || profil?.ruang !== id) return;
      const sisa = baca(k) || {};
      for (const [slug, nilai] of Object.entries(sisa)) {
        if (nilai.next <= profil.terbuka?.[slug] &&
            nilai.won.every((n, i) => n <= (profil.bintang[slug]?.[i] ?? 0))) delete sisa[slug];
      }
      simpan(k, sisa);
      terima(profil, true);
      lagi = Object.keys(sisa).some(slug => JSON.stringify(sisa[slug]) !== JSON.stringify(antrean[slug]));
    } catch { /* Kirim lagi setelah tersambung. */ }
    finally {
      mengirim = false;
      if (lagi || ruang() !== id) kirim();
      else if (menunggu()) tunggu();
      else status('siap');
    }
  }
  addEventListener('online', kirim);
  addEventListener('offline', () => { if (menunggu()) tunggu(); });
  addEventListener('storage', e => {
    if (!e.key || e.key === sesi) { aktif = baca(sesi); kabar(); status(''); if (menunggu()) tunggu(); }
    else if (e.key === ruang() + ':antrean') menunggu() ? tunggu() : status('siap');
  });
  window.Simpan = { kunci, terima, catat, get wajah() { return aktif?.wajah; }, get kostum() { return aktif?.kostum; },
    get pemain() { return aktif ? Kampung.busana(aktif.wajah, aktif.kostum) : null; } };
})();
