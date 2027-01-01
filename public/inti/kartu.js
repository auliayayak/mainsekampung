// Kartu skor untuk dibagikan: gambar 1080 x 1350 yang disusun di browser pemain, jadi tidak ada gambar yang dikirim ke server.
(function (root) {
'use strict';
const { random } = root.Alat, { tulis, kotak, orang } = root.Kampung, W = 1080, H = 1350, SENI = 600, JALAN = 1206, TEPI = 64;
const MALAM = '#1d2359', KUNYIT = '#ffd23f', KABUT = '#dfe2ff';
const BINTANG = new Path2D('M12 1.8l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.6 5.7 21.2l1.5-7.1L1.8 9.2 9 8.4z');
const muat = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

/** Teks satu baris yang mengecil sampai muat. Mengembalikan lebarnya. */
function baris(c, teks, x, y, besar, lebar, { warna = '#fff', huruf = '800 {}px Gabarito, sans-serif', tepi = 0 } = {}) {
  const pas = n => { c.font = huruf.replace('{}', n); return c.measureText(teks).width; }; let n = besar; while (n > 20 && pas(n) > lebar) n -= 2;
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; if (tepi) { c.strokeStyle = MALAM; c.lineWidth = n * tepi; c.strokeText(teks, x, y); } c.fillStyle = warna; c.fillText(teks, x, y); return pas(n);
}

/** data: { nama game, label, skor, fakta, peringkat, bintang (0-3 atau null), pemain, seni, ikon, alamat } */
async function buat(d) {
  const [seni, ikon] = await Promise.all([muat(d.seni), muat(d.ikon), document.fonts.load('40px Chango'), document.fonts.load('800 40px Gabarito')]);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d', { alpha: false });
  c.fillStyle = MALAM; c.fillRect(0, 0, W, H);
  if (seni) { const k = Math.max(W / seni.width, SENI / seni.height), w = seni.width * k, h = seni.height * k; c.drawImage(seni, (W - w) / 2, (SENI - h) / 2, w, h); c.fillStyle = MALAM; c.fillRect(0, SENI, W, H); }

  baris(c, d.nama, TEPI, SENI + 34, 118, W - TEPI * 2, { huruf: '{}px Chango, sans-serif', tepi: 0.2 });
  baris(c, d.pemain ? `${d.pemain}, ${d.label}` : d.label[0].toUpperCase() + d.label.slice(1), TEPI, SENI + 104, 42, W - TEPI * 2, { warna: KABUT, huruf: '700 {}px Gabarito, sans-serif' });
  const lebar = baris(c, d.skor, TEPI, SENI + 304, 216, 730, { warna: KUNYIT, huruf: '900 {}px Gabarito, sans-serif' });
  baris(c, Alat.t("poin"), TEPI + lebar + 22, SENI + 304, 62, 200);
  let y = SENI + 392; if (d.peringkat) { baris(c, d.peringkat, TEPI, y, 54, 620, { warna: KUNYIT }); y += 62; }
  baris(c, d.fakta[0].toUpperCase() + d.fakta.slice(1), TEPI, y, 42, 600, { huruf: '700 {}px Gabarito, sans-serif' });
  if (d.bintang != null) for (let i = 0; i < 3; i++) { c.save(); c.translate(TEPI + i * 92, y + 26); c.scale(3.4, 3.4); c.lineWidth = 1.4; c.lineJoin = 'round'; if (i < d.bintang) { c.fillStyle = KUNYIT; c.fill(BINTANG); } else { c.strokeStyle = '#8a92e0'; c.stroke(BINTANG); } c.restore(); }

  // Warga menonton dari pinggir jalan; yang datang tetap sama untuk game yang sama.
  const acak = random([...d.nama].reduce((n, h) => n * 31 + h.charCodeAt(0) | 0, 7)), awal = Math.floor(acak() * root.Kampung.WARGA.length);
  c.fillStyle = '#e3e9e0'; c.fillRect(0, JALAN, W, H - JALAN); c.fillStyle = '#c3cdc4'; c.fillRect(0, JALAN, W, 12);
  for (const [i, x, s] of [[0, 752, 1.12], [1, 874, 1.3], [2, 996, 1.08]]) orang(c, x, JALAN + 16, s, i === 1 && root.Simpan?.pemain ? root.Simpan.pemain : awal + i * 3, { mood: 0.95, t: i * 1.7 + 0.4, arms: i === 1 ? 1 : 0, pose: ['tepuk', '', 'dada'][i], rasa: i === 1 ? 'tawa' : '' });
  if (ikon) c.drawImage(ikon, TEPI, JALAN + 34, 84, 84);
  baris(c, 'Main Sekampung', TEPI + 106, JALAN + 74, 42, 500, { warna: MALAM, huruf: '{}px Chango, sans-serif' });
  baris(c, d.alamat, TEPI + 106, JALAN + 114, 32, 700, { warna: MALAM, huruf: '700 {}px Gabarito, sans-serif' });
  return cv;
}
root.Kartu = { buat };
})(globalThis);
