(() => {
  'use strict';
  const { t } = Alat, q = s => document.querySelector(s);
  const dialog = q('#profil'), status = q('#status-akun'), buka = q('#buka-profil');
  const input = q('#panggilan'), form = q('#sunting'), cv = q('#potret canvas');
  let wajah = 0, versi = 0;
  function gambar(i) {
    wajah = (i + Kampung.WARGA.length) % Kampung.WARGA.length;
    const c = cv.getContext('2d');
    c.clearRect(0, 0, 256, 256);
    Kampung.orang(c, 128, 350, 1.64, wajah, { legs: false });
    cv.setAttribute('aria-label', (wajah + 1) + ' / ' + Kampung.WARGA.length);
  }
  function tampil(p, google) {
    q('#tamu').hidden = !!p; form.hidden = !p;
    q('#tamu a').hidden = !google; q('#tamu .kendala').hidden = !!google;
    buka.querySelector('span').textContent = t(p ? 'Profil' : 'Masuk');
    for (const b of dialog.querySelectorAll('[data-arah]')) b.hidden = !p;
    gambar(p?.wajah ?? 0); input.value = p?.nama || '';
    const daftar = dialog.querySelectorAll('#lencana li');
    q('#banyak').textContent = (p?.lencana.filter(Boolean).length || 0) + '/' + daftar.length;
    daftar.forEach((li, i) => {
      const dapat = !!p?.lencana[i];
      li.classList.toggle('dapat', dapat);
      li.querySelector('small').textContent = t(dapat ? 'Sudah diraih' : 'Belum diraih');
    });
    q('#rekor-akun').hidden = !p?.main;
    for (const li of dialog.querySelectorAll('[data-rekor]')) {
      const angka = p?.rekor[li.dataset.rekor];
      li.hidden = !angka;
      li.querySelector('strong').textContent = angka?.toLocaleString(Alat.locale) || '';
    }
  }
  async function muat(data, gagal = false) {
    const id = ++versi;
    status.removeAttribute('data-ok'); status.textContent = '…';
    for (const b of form.querySelectorAll('button')) b.disabled = true;
    try {
      const res = await fetch('/api/akun', data ? {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Kampung': 'profil' }, body: JSON.stringify(data),
      } : {});
      if (id !== versi) return;
      if (res.status === 401) return muat();
      if (!res.ok) throw Error();
      const akun = await res.json();
      if (id !== versi) return;
      tampil(akun.profil, akun.google ?? true);
      if (data && !data.keluar) status.setAttribute('data-ok', '');
      status.textContent = gagal ? t('Masuk gagal. Coba lagi.') : data && !data.keluar ? t('Profil tersimpan.') : '';
    } catch {
      if (id === versi) status.textContent = t(data ? 'Periksa nama atau coba lagi.' : 'Profil belum bisa dibuka. Coba lagi.');
    } finally {
      if (id === versi) for (const b of form.querySelectorAll('button')) b.disabled = false;
    }
  }
  for (const b of dialog.querySelectorAll('[data-arah]')) b.onclick = () => gambar(wajah + Number(b.dataset.arah));
  buka.onclick = () => { dialog.showModal(); muat(); };
  q('#tutup-profil').onclick = () => dialog.close();
  q('#keluar').onclick = () => muat({ keluar: true });
  form.onsubmit = e => { e.preventDefault(); muat({ nama: input.value.trim(), wajah }); };
  if (['#profil', '#gagal-masuk'].includes(location.hash)) {
    dialog.showModal(); muat(null, location.hash === '#gagal-masuk');
    history.replaceState(null, '', location.pathname + location.search);
  } else muat();
})();
