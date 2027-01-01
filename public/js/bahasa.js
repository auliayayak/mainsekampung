// Satu pemilih bahasa di beranda, menu game, dan cerita.
(() => {
  'use strict';
  const buka = document.getElementById('bahasa');
  const panel = document.getElementById('pilih-bahasa');
  const pilihan = [...panel.querySelectorAll('[data-path]')];
  const aktif = panel.querySelector('[aria-current]');
  aktif.autofocus = true;
  buka.onclick = () => panel.showModal();
  panel.querySelector('.tutup-bahasa').onclick = () => panel.close();
  panel.addEventListener('click', e => {
    if (e.target !== panel) return;
    const { left, right, top, bottom } = panel.getBoundingClientRect();
    if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) panel.close();
  });
  panel.addEventListener('keydown', e => {
    e.stopPropagation(); // Pintasan suara dan jeda game tidak berlaku selama memilih bahasa.
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const i = pilihan.indexOf(e.target), n = pilihan.length;
    const tujuan = { ArrowDown: (i + 1) % n, ArrowUp: i <= 0 ? n - 1 : i - 1, Home: 0, End: n - 1 }[e.key];
    if (tujuan == null) return;
    e.preventDefault();
    pilihan[tujuan].focus();
  });
  for (const opt of pilihan) opt.onclick = () => {
    try { localStorage.setItem('mainsekampung:bahasa', opt.lang); } catch {}
    panel.close();
    if (opt !== aktif) location.assign(opt.dataset.path + location.search + location.hash);
  };
})();
