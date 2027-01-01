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
