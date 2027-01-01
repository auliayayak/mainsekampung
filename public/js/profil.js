(() => {
  'use strict';
  const { t } = Alat, q = s => document.querySelector(s);
  const dialog = q('#profil'), status = q('#status-akun'), buka = q('#buka-profil');
  const input = q('#panggilan'), form = q('#sunting'), galeri = q('#galeri'), pilih = q('#pilih-warga');
  const kostum = q('#kostum');
  const controls = dialog.querySelectorAll('#sunting button, #kostum, #panggilan, [data-arah]');
  const judul = ['Pemain baru', 'Bocah Gang', 'Jagoan RT', 'Jawara RW', 'Bintang Kampung', 'Legenda Kampung'];
  let wajah = 0, versi = 0, profil = null, diubah = false, sibuk = false, tersedia = false;

  const tab = [...dialog.querySelectorAll('[role="tab"]')];
  const isi = q('#profil .dalam');
  function pindah(aktif, fokus = false) {
    for (const tombol of tab) {
      const dipilih = tombol === aktif;
      tombol.setAttribute('aria-selected', String(dipilih));
      tombol.tabIndex = dipilih ? 0 : -1;
      document.getElementById(tombol.getAttribute('aria-controls')).hidden = !dipilih;
    }
    if (status.hasAttribute('data-ok')) status.textContent = '';
    isi.scrollTop = 0;
    if (fokus) aktif.focus({ preventScroll: true });
  }
  tab.forEach((tombol, i) => {
    tombol.onclick = () => pindah(tombol, true);
    tombol.onkeydown = e => {
      const n = tab.length;
      const j = { ArrowLeft: (i + n - 1) % n, ArrowRight: (i + 1) % n, Home: 0, End: n - 1 }[e.key];
      if (j === undefined) return;
      e.preventDefault();
      pindah(tab[j], true);
    };
  });
  q('#capaian-tamu button').onclick = () => {
    pindah(q('#tab-profil'), true);
    q('#tamu a').focus();
  };

  function potret(cv, i, gaya = 0) {
    const c = cv.getContext('2d'), s = cv.width / 256;
    c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, 256, 256);
    Kampung.orang(c, 128, 350, 1.6, Kampung.busana(i, gaya), { legs: false, rata: true });
    cv.setAttribute('aria-label', Kampung.namaWarga[i]);
  }
  function gambar(i) {
    wajah = (i + Kampung.WARGA.length) % Kampung.WARGA.length;
    potret(q('#potret canvas'), wajah, Number(kostum.value));
    q('#pilih-warga b').textContent = Kampung.namaWarga[wajah] + ' · ' + (wajah + 1) + '/' + Kampung.WARGA.length;
    for (const [j, b] of [...galeri.children].entries()) b.setAttribute('aria-pressed', String(j === wajah));
  }
  function perubahan() {
    diubah = !!profil && (wajah !== profil.wajah || input.value !== profil.nama || Number(kostum.value) !== (profil.kostum || 0));
    q('#draf').hidden = !diubah;
    q('#kartu-profil').textContent = t(diubah ? 'Simpan lalu unduh' : 'Unduh kartu profil');
    status.textContent = '';
  }
  function ganti(i) { if (!sibuk) { gambar(i); perubahan(); } }
  function sorot(i, fokus = false) {
    const b = galeri.children[i];
    if (!b) return;
    for (const item of galeri.children) item.tabIndex = item === b ? 0 : -1;
    galeri.scrollTop = b.offsetTop - (galeri.clientHeight - b.offsetHeight) / 2;
    if (fokus) b.focus({ preventScroll: true });
  }
  galeri.onkeydown = e => {
    const i = Array.from(galeri.children).indexOf(e.target);
    if (i < 0) return;
    const kolom = getComputedStyle(galeri).gridTemplateColumns.split(' ').length;
    const n = galeri.children.length;
    const j = { ArrowLeft: i - 1, ArrowRight: i + 1, ArrowUp: i - kolom, ArrowDown: i + kolom, Home: 0, End: n - 1 }[e.key];
    if (j === undefined) return;
    e.preventDefault();
    if (j >= 0 && j < n) sorot(j, true);
  };
  pilih.ontoggle = () => {
    if (!pilih.open) return;
    if (!galeri.children.length) Kampung.namaWarga.forEach((nama, i) => {
      const b = document.createElement('button'), cv = document.createElement('canvas');
      cv.width = cv.height = 144; potret(cv, i); cv.setAttribute('aria-hidden', 'true');
      b.type = 'button'; b.append(cv, nama); b.setAttribute('aria-pressed', String(i === wajah));
      b.onclick = () => { ganti(i); pilih.open = false; pilih.querySelector('summary').focus(); };
      galeri.append(b);
    });
    sorot(wajah);
  };
  const tujuan = /^#lencana-(\d+(?:-\d+)*)$/.exec(location.hash);
  let baru = tujuan ? tujuan[1].split('-').map(Number) : [];
  function tampil(p) {
    const draf = p && p.ruang === profil?.ruang && diubah;
    profil = p; Simpan.terima(p);
    q('#titre-profil').textContent = p?.nama || t('Profil tamu');
    q('#capaian-tamu').hidden = !!p;
    q('#capaian-tamu button').hidden = !tersedia;
    q('#tamu').hidden = !!p; form.hidden = pilih.hidden = !p;
    q('#tamu a').hidden = q('#tamu p').hidden = !tersedia; q('#tamu .kendala').hidden = tersedia;
    q('#progres-tamu').hidden = !tersedia || !!p;
    q('#syarat-lencana').hidden = !!p;
    q('#judul-lencana span').textContent = t(p ? 'Lencana' : 'Pratinjau lencana');
    q('#banyak').hidden = !p;
    const label = t(p ? 'Profil' : 'Masuk');
    buka.querySelector('span').textContent = label;
    buka.setAttribute('aria-label', label);
    for (const b of dialog.querySelectorAll('[data-arah]')) b.hidden = !p;
    for (const opsi of kostum.options) opsi.disabled = Number(opsi.dataset.level) > (p?.level || 1);
    if (!draf) {
      kostum.value = p?.kostum || 0;
      gambar(p?.wajah ?? 0); input.value = p?.nama || ''; diubah = false;
    }
    perubahan();
    if (!p) pilih.open = false;
    if (pilih.open) sorot(wajah);
    q('#pencapaian').hidden = !p;
    if (p) {
      const pangkat = judul[[5,10,20,30,40,50].findIndex(n => p.level <= n)];
      q('#pencapaian strong').textContent = t('Level {0}', p.level) + ' · ' + t(pangkat);
      q('#pencapaian progress').value = p.level === 50 ? 200 : p.xp % 200;
      q('#pencapaian small').textContent = [p.xp + ' XP', t('{0} kiriman', p.main),
        p.level < 50 && t('{0} XP lagi', 200 - p.xp % 200)].filter(Boolean).join(' · ');
    }
    const daftar = dialog.querySelectorAll('#lencana li');
    q('#banyak').textContent = (p?.lencana.filter(Boolean).length || 0) + '/' + daftar.length;
    daftar.forEach((li, i) => {
      const dapat = !!p?.lencana[i];
      const kapan = p?.diraih?.[li.dataset.id];
      li.classList.toggle('dapat', dapat);
      const label = li.querySelector('small');
      label.textContent = dapat ? t('Sudah diraih') : p ? p.nilai[i] + '/' + li.dataset.target : t('Belum diraih');
      if (dapat && kapan) {
        const tanggal = document.createElement('time');
        tanggal.dateTime = kapan;
        tanggal.textContent = new Date(kapan).toLocaleDateString(Alat.locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
        label.append(document.createElement('br'), tanggal);
      }
    });
    if (baru.length && p && dialog.open) {
      const diraih = baru.filter(i => p.lencana[i] && daftar[i]);
      if (diraih.length) pindah(q('#tab-lencana'));
      if (diraih.some(i => i >= 8) && lihat.getAttribute('aria-expanded') !== 'true') lihat.click();
      for (const i of diraih) daftar[i].classList.add('baru');
      const awal = daftar[diraih[0]];
      if (awal) {
        awal.focus({ preventScroll: true });
        awal.scrollIntoView({ block: 'center' });
      }
      baru = [];
    }
    q('#rekor-akun').hidden = !p;
    q('#tanpa-rekor').hidden = !!p?.main;
    for (const li of dialog.querySelectorAll('[data-rekor]')) {
      const angka = p?.rekor[li.dataset.rekor];
      li.hidden = !angka;
      li.querySelector('strong').textContent = angka?.toLocaleString(Alat.locale) || '';
    }
  }
  function kunci(on) {
    sibuk = on;
    for (const b of controls) b.disabled = on;
    galeri.inert = on;
    dialog.setAttribute('aria-busy', String(on));
  }
  async function muat(data, gagal = false) {
    const id = ++versi;
    kunci(true); status.removeAttribute('data-ok'); status.textContent = '…';
    q('#muat-ulang').hidden = true; input.removeAttribute('aria-invalid');
    try {
      const res = await fetch('/api/akun', data ? {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Kampung': 'profil' }, body: JSON.stringify(data),
      } : {});
      const akun = await res.json();
      if (id !== versi) return;
      if (res.status === 401) { pindah(q('#tab-profil'), true); tampil(null); status.textContent = t('Sesi berakhir. Masuk lagi untuk menyimpan.'); return; }
      if (res.status === 422 && akun.errors?.name) {
        pindah(q('#tab-profil'));
        status.textContent = t(akun.errors.name[0]); input.setAttribute('aria-invalid', 'true');
        kunci(false); input.focus(); return;
      }
      if (!res.ok) throw Error();
      tersedia = akun.google ?? tersedia;
      if (data) diubah = false;
      if (data?.keluar) pindah(q('#tab-profil'), true);
      tampil(akun.profil);
      if (data && !data.keluar) status.setAttribute('data-ok', '');
      if (data && !data.keluar && !q('#panel-profil').hidden) {
        kunci(false); input.focus({ preventScroll: true });
      }
      status.textContent = gagal ? t('Masuk gagal. Coba lagi.') : data && !data.keluar ? t('Profil tersimpan.') : '';
      return true;
    } catch {
      if (id !== versi) return;
      q('#muat-ulang').hidden = !!data;
      status.textContent = t(data?.keluar ? 'Gagal keluar. Periksa koneksi lalu coba lagi.' :
        data ? 'Belum tersimpan. Periksa koneksi lalu coba lagi.' : 'Profil belum bisa dibuka. Coba lagi.');
    } finally { if (id === versi) kunci(false); }
  }
  // Hanya data profil yang sudah disimpan. Gambar dibuat di perangkat pemain.
  const suntingan = () => ({ nama: input.value.trim(), wajah, kostum: Number(kostum.value) });
  q('#batal-edit').onclick = () => {
    kostum.value = profil.kostum || 0;
    input.value = profil.nama;
    input.removeAttribute('aria-invalid');
    pilih.open = false;
    ganti(profil.wajah);
    input.focus();
  };
  q('#kartu-profil').onclick = async () => {
    if (!profil || sibuk || !form.reportValidity()) return;
    perubahan();
    if (diubah && !await muat(suntingan())) return;
    const cv = document.createElement('canvas'), c = cv.getContext('2d');
    cv.width = 1080; cv.height = 1350;
    const malam = '#1d2359', kuning = '#ffd23f';
    c.fillStyle = malam; c.fillRect(0, 0, 1080, 1350);
    c.save(); c.translate(540, 502);
    for (let i = 0; i < 22; i++) {
      c.rotate(Math.PI / 11);
      c.fillStyle = i % 2 ? '#ffb530' : kuning;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-175, -1200); c.lineTo(175, -1200); c.fill();
    }
    c.restore();
    c.fillStyle = '#df2864'; c.beginPath(); c.arc(540, 502, 285, 0, 2 * Math.PI); c.fill();
    Kampung.orang(c, 540, 861, 3.15, Kampung.busana(profil.wajah, profil.kostum), { mood: 1, arms: 1, rata: true });
    c.fillStyle = malam; c.fillRect(0, 814, 1080, 536);
    Kampung.tulis(c, 'Main Sekampung', 540, 113, 67, '#fff', malam);
    const baris = (teks, y, ukuran, warna) => {
      c.font = '900 ' + ukuran + 'px Gabarito, sans-serif';
      c.fillStyle = warna; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(teks, 540, y, 960);
    };
    baris(profil.nama, 930, 120, '#fff');
    baris(q('#pencapaian strong').textContent, 1062, 66, kuning);
    baris(profil.xp + ' XP   ·   ' + t('Lencana') + ' ' + q('#banyak').textContent, 1210, 56, '#fff');
    const tautan = document.createElement('a');
    tautan.download = 'profil-main-sekampung.png';
    tautan.href = cv.toDataURL('image/png'); tautan.click();
  };
  const lihat = q('#lihat-medali');
  lihat.onclick = () => {
    const open = lihat.getAttribute('aria-expanded') !== 'true';
    lihat.setAttribute('aria-expanded', String(open));
    lihat.textContent = t(open ? 'Sembunyikan' : 'Lencana tiap game');
    for (const li of dialog.querySelectorAll('#lencana li:nth-child(n+9)')) li.hidden = !open;
    if (open) for (const tpl of dialog.querySelectorAll('#lencana template')) tpl.replaceWith(tpl.content);
    if (open) q('#lencana li:nth-child(9)').focus();
  };
  for (const b of dialog.querySelectorAll('[data-arah]')) b.onclick = () => ganti(wajah + Number(b.dataset.arah));
  buka.onclick = () => { pindah(q('#tab-profil')); dialog.showModal(); if (!sibuk) muat(); };
  q('#tutup-profil').onclick = () => dialog.close();
  q('#muat-ulang').onclick = () => muat();
  q('#keluar').onclick = () => muat({ keluar: true });
  kostum.onchange = () => ganti(wajah);
  input.oninput = () => { perubahan(); input.removeAttribute('aria-invalid'); };
  form.onsubmit = e => { e.preventDefault(); if (!sibuk) muat(suntingan()); };
  dialog.addEventListener('close', () => { for (const li of dialog.querySelectorAll('.baru')) li.classList.remove('baru'); });
  if (tujuan || ['#profil', '#gagal-masuk'].includes(location.hash)) {
    if (tujuan) pindah(q('#tab-lencana'));
    dialog.showModal(); muat(null, location.hash === '#gagal-masuk');
    history.replaceState(null, '', location.pathname + location.search);
  } else muat();
  addEventListener('pageshow', e => { if (e.persisted) muat(); });
})();
