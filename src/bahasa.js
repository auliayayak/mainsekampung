import katalog from './games.js';
import cerita from './cerita.js';
import artikel from './bahasa/cerita.js';
import site from './bahasa/site.js';
import main from './bahasa/main.js';
import home from './bahasa/home.js';
import game0 from './bahasa/ulur-tarik.js';
import game1 from './bahasa/bakso-malam.js';
import game2 from './bahasa/petak-umpet.js';
import game3 from './bahasa/kelereng.js';
import game4 from './bahasa/ronda-malam.js';
import game5 from './bahasa/panjat-pinang.js';
import game6 from './bahasa/congklak.js';
import game7 from './bahasa/kejar-setoran.js';
import game8 from './bahasa/kembalian.js';
import game9 from './bahasa/engklek.js';
import game11 from './bahasa/gobak-sodor.js';
import game10 from './bahasa/air-ngalir.js';

import game12 from './bahasa/panen-mangga.js';
import game13 from './bahasa/pancing-kali.js';
import game14 from './bahasa/balap-karung.js';
import game15 from './bahasa/kartu-jajan.js';
import game16 from './bahasa/usir-hama.js';
import game17 from './bahasa/racik-es.js';
import game18 from './bahasa/antar-surat.js';
import game19 from './bahasa/tendang-bola.js';
import game20 from './bahasa/nyala-lampu.js';
import game21 from './bahasa/sate-bakar.js';
import game22 from './bahasa/bola-bekel.js';
import game23 from './bahasa/adu-gasing.js';
import game24 from './bahasa/batik-tulis.js';
import game25 from './bahasa/perahu-kertas.js';
import game26 from './bahasa/ular-naga.js';
import game27 from './bahasa/makan-kerupuk.js';
import game28 from './bahasa/kunang-kunang.js';
import game29 from './bahasa/giring-bebek.js';
import game30 from './bahasa/angkat-jemuran.js';
import game31 from './bahasa/egrang.js';
import game32 from './bahasa/gebuk-bantal.js';
export const bahasa = { id: 'Bahasa Indonesia', en: 'English', ms: 'Bahasa Melayu', jv: 'Basa Jawa', su: 'Basa Sunda' };
export const kode = Object.keys(bahasa);
export const awalan = lang => lang === 'id' ? '' : '/' + lang;
export const alamat = (lang, path) => lang === 'id' ? path : awalan(lang) + path.replace(/^\/(?=#|$)/, '');
export const halaman = ['/', ...['main', 'cerita'].flatMap(folder => Object.keys(katalog).map(k => '/' + folder + '/' + k))];
export const kamusGame = {
  'ulur-tarik': game0,
  'bakso-malam': game1,
  'petak-umpet': game2,
  'kelereng': game3,
  'ronda-malam': game4,
  'panjat-pinang': game5,
  'congklak': game6,
  'kejar-setoran': game7,
  'kembalian': game8,
  'engklek': game9,
  'air-ngalir': game10,
  'gobak-sodor': game11,
  'panen-mangga': game12,
  'pancing-kali': game13,
  'balap-karung': game14,
  'kartu-jajan': game15,
  'usir-hama': game16,
  'racik-es': game17,
  'antar-surat': game18,
  'tendang-bola': game19,
  'nyala-lampu': game20,
  'sate-bakar': game21,
  'bola-bekel': game22,
  'adu-gasing': game23,
  'batik-tulis': game24,
  'perahu-kertas': game25,
  'ular-naga': game26,
  'makan-kerupuk': game27,
  'kunang-kunang': game28,
  'giring-bebek': game29,
  'angkat-jemuran': game30,
  'egrang': game31,
  'gebuk-bantal': game32,
};
export function lokal(lang = 'id', slug, layar = 'home') {
    const kolom = kode.indexOf(lang);
    if (kolom < 0) throw new Error('Bahasa tidak tersedia');
    const susun = rows => Object.fromEntries(rows.map(row => [row[0], row[kolom]]));
    const dinamis = layar === 'main' ? [...main, ...kamusGame[slug]] : layar === 'home' ? [...home, ...kamusGame['ulur-tarik']] : [];
    const kamus = kolom ? susun(dinamis) : {};
    const semua = susun([...site, ...home, ...main, ...Object.values(kamusGame).flat()]);
    const t = (s, ...nilai) => (semua[s] ?? s).replace(/\{(\d+)\}/g, (_, i) => nilai[i]);
    const url = path => alamat(lang, path);
    if (!kolom) return { t, url, games: katalog, isi: cerita[slug], kamus };
    const games = Object.fromEntries(Object.entries(katalog).map(([key, game]) => {
        const a = artikel[key], name = t(game.name), tagline = a.tagline[kolom-1], kind = a.jenis[kolom-1];
        return [key, { name, kind, tagline, description: [name + '. ', tagline, ' ', t(a.cara[1])].join('') }];
    }));
    const a = artikel[slug];
    const isi = a && { cara: a.cara.map(s => t(s)), tips: a.tips.map(row => row[kolom-1]), asli: [a.asli[kolom-1]], harian: t(a.harian) };
    return { t, url, games, isi, kamus };
}
