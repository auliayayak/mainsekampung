// Papan skor. Isi Firestore:
//   skor/<game>_<tanggal>/pemain/<pemain>   skor terbaik satu pemain di satu hari
//   papan/<game>                            sepuluh besar hari ini, pekan ini dan sepanjang masa, siap dibaca sekali ambil
//   terpakai/<tiket>                        tiket main yang skornya sudah dikirim
import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { crc32 } from 'node:zlib';
import { capaian } from '../capaian.js';
import games from '../games.js';
import { rapikan, salahNama } from './nama.js';

const UKURAN = 10, SEHARI = 864e5, MASA_TIKET = 2 * SEHARI;

/** Tanggal tantangan. Berganti tengah malam WIB. */
export const tanggal = waktu => new Date(waktu + 7 * 36e5).toISOString().slice(0, 10);
// Tanggal sudah mengikuti WIB. Awal pekan Senin, 5 Januari 1970 adalah Senin.
const pekan = hari => Math.floor((Date.parse(hari) / SEHARI - 4) / 7);
/** Bibit acak yang sama untuk semua pemain pada hari itu. */
export const bibit = (game, hari) => crc32(`${game}|${hari}`);

/* ---------- tiket main ---------- */
// Jam mulai dititipkan ke browser di dalam tiket bertanda tangan, jadi memulai permainan tidak memakai jatah Firestore.
const tanda = (isi, kunci) => createHmac('sha256', kunci).update(isi).digest('base64url');

export function mulai(kunci, game, waktu) {
    const hari = tanggal(waktu), isi = Buffer.from(JSON.stringify({ id: randomUUID(), game, hari, mulai: waktu })).toString('base64url');
    return { run: `${isi}.${tanda(isi, kunci)}`, period: hari, seed: bibit(game, hari) };
}

function bacaTiket(kunci, tiket, game, waktu) {
    const [isi, cap = ''] = String(tiket).split('.'), asli = Buffer.from(tanda(isi, kunci)), kiriman = Buffer.from(cap);
    if (asli.length !== kiriman.length || !timingSafeEqual(asli, kiriman)) return null;
    const data = JSON.parse(Buffer.from(isi, 'base64url').toString());
    return data.game === game && waktu - data.mulai <= MASA_TIKET ? data : null;
}

/* ---------- mengirim skor ---------- */
export class Tolak extends Error {
    constructor(status, pesan, kolom) { super(pesan); this.status = status; this.isi = kolom ? { message: pesan, errors: { [kolom]: [pesan] } } : { message: pesan }; }
}

function periksa(kiriman) {
    const k = kiriman && typeof kiriman === 'object' ? kiriman : {}, name = rapikan(k.name), salah = salahNama(name);
    if (salah) throw new Tolak(422, salah, 'name');
    const angka = [k.score, k.hits, k.bonus].every(n => Number.isSafeInteger(n) && n >= 0);
    if (!angka || k.score < 1 || typeof k.run !== 'string' || !/^[a-f0-9]{32}$/.test(k.player)) throw new Tolak(422, 'Skor ini tidak bisa dibaca. Main lagi untuk mengirim skor baru.');
    return { name, run: k.run, score: k.score, hits: k.hits, bonus: k.bonus, pemain: createHash('sha256').update(k.player).digest('hex') };
}

/** Menyaring skor asal-asalan. Ini bukan pengaman penuh: permainan tetap berjalan di browser pemain. */
function masukAkal(game, d, detik) {
    const b = games[game].limits;
    return d.hits <= Math.min(b.max_hits, detik / b.seconds_per_hit) && d.bonus <= Math.min(d.hits, b.max_bonus ?? d.hits) && d.score <= d.hits * b.hit + d.bonus * b.bonus;
}

/** Urutan di papan satu hari: skor tertinggi dulu; kalau sama, yang lebih dulu mencapainya. */
const urutan = (skor, hari, waktu) => skor + 0.999 * (1 - (waktu - Date.parse(`${hari}T00:00:00+07:00`)) / (4 * SEHARI));
const susun = baris => baris.sort((a, b) => b.score - a.score || a.waktu - b.waktu).slice(0, UKURAN);

/** Memasukkan satu pemain ke daftar sepuluh besar. Skor pemain hanya bisa naik, jadi daftar ini selalu lengkap. */
function masukkan(baris, baru) {
    const lama = baris.find(b => b.pemain === baru.pemain), lain = baris.filter(b => b !== lama);
    return susun([...lain, lama && lama.score >= baru.score ? { ...lama, name: baru.name, ...potret(baru) } : baru]);
}

const potret = b => Number.isInteger(b.wajah) ? { wajah: b.wajah, kostum: b.kostum ?? 0 } : {};
const tampil = (baris, pemain) => baris.map((b, i) => ({ rank: i + 1, name: b.name, score: b.score, ...potret(b), ...(pemain ? { me: b.pemain === pemain } : {}) }));
const barisHari = async kumpulan => (await kumpulan.orderBy('urut', 'desc').limit(UKURAN).get()).docs.map(d => ({ pemain: d.id, name: d.get('name'), score: d.get('score'), waktu: d.get('waktu'), ...potret(d.data()) }));

export async function kirim(db, kunci, game, kiriman, waktu, akun = null) {
    const d = periksa(kiriman), tiket = bacaTiket(kunci, d.run, game, waktu);
    if (!tiket) throw new Tolak(409, 'Skor ini sudah dikirim atau sudah terlalu lama. Main lagi untuk mengirim skor baru.');
    if (!masukAkal(game, d, (waktu - tiket.mulai) / 1000)) throw new Tolak(422, 'Skor ini tidak cocok dengan lama permainannya.');

    if (akun) d.pemain = akun.id;
    const kumpulan = db.collection(`skor/${game}_${tiket.hari}/pemain`), refSkor = kumpulan.doc(d.pemain), refPapan = db.doc(`papan/${game}`), refTiket = db.doc(`terpakai/${tiket.id}`);
    const { mine, hari, hadiah } = await db.runTransaction(async tx => {
        // Hanya satu permintaan yang bisa memakai tiket ini, walau tombol ditekan dua kali.
        const [terpakai, skorLama, papanLama] = await tx.getAll(refTiket, refSkor, refPapan);
        if (terpakai.exists) throw new Tolak(409, 'Skor ini sudah dikirim.');
        let hadiah, avatar = {};
        if (akun) {
            const warga = (await tx.get(akun)).data();
            const rekor = { ...warga.rekor, [game]: Math.max(warga.rekor[game] ?? 0, d.score) };
            const angka = { main: warga.main + 1, rekor };
            const lama = capaian(warga), baru = capaian(angka);
            hadiah = { xp: baru.xp - lama.xp, level: baru.level, naik: baru.level > lama.level,
                lencana: baru.lencana.flatMap((ya, i) => ya && !lama.lencana[i] ? [i] : []) };
            avatar = potret(warga);
            if (hadiah.lencana.length) {
                angka.diraih = { ...warga.diraih };
                for (const i of hadiah.lencana) angka.diraih[i < 8 ? i : game] = tiket.hari;
            }
            tx.update(akun, angka);
        }
        const lama = skorLama.data(), papan = papanLama.data() ?? { period: '', hari: [], semua: [] };
        const mine = lama && lama.score >= d.score ? { ...lama, name: d.name } : { name: d.name, score: d.score, hits: d.hits, bonus: d.bonus, waktu, urut: urutan(d.score, tiket.hari, waktu) };
        Object.assign(mine, avatar);
        const baris = { ...avatar, pemain: d.pemain, name: mine.name, score: mine.score, waktu: mine.waktu };

        // Permainan yang dimulai sebelum tengah malam masuk ke hari itu, dan tidak menimpa papan hari baru.
        let hari = null;
        if (tiket.hari >= papan.period) hari = masukkan(tiket.hari === papan.period ? papan.hari : [], baris);
        const pekanBaru = pekan(tiket.hari), pekanLama = pekan(papan.period);
        const mingguan = pekanBaru < pekanLama ? papan.mingguan ?? [] :
            masukkan(pekanBaru === pekanLama ? papan.mingguan ?? papan.hari : [], baris);
        tx.set(refTiket, { sampai: tiket.mulai + MASA_TIKET });
        tx.set(refSkor, mine);
        tx.set(refPapan, { period: hari ? tiket.hari : papan.period, hari: hari ?? papan.hari, mingguan, semua: masukkan(papan.semua, baris) });
        return { mine, hari, hadiah };
    });

    simpanan = null;
    const [diAtas, total, papanHari] = await Promise.all([kumpulan.where('urut', '>', mine.urut).count().get(), kumpulan.count().get(), hari ?? barisHari(kumpulan), bersihkan(db, waktu)]);
    return { ...(hadiah ? { hadiah } : {}), rank: diAtas.data().count + 1, total: total.data().count, best: mine.score, board: tampil(papanHari, d.pemain) };
}

/** Tiket lama dibuang sedikit demi sedikit, karena penghapusan otomatis Firestore tidak tersedia di paket gratis. */
async function bersihkan(db, waktu) {
    const lama = await db.collection('terpakai').where('sampai', '<', waktu).limit(5).get();
    await Promise.all(lama.docs.map(t => t.ref.delete()));
}

/* ---------- melihat papan ---------- */
/** Semua papan sekaligus: satu dokumen tiap game. */
export async function semuaPapan(db, waktu) {
    const hariIni = tanggal(waktu), kunci = Object.keys(games), isi = await db.getAll(...kunci.map(k => db.doc(`papan/${k}`)));
    return Object.fromEntries(kunci.map((k, i) => { const p = isi[i].data(); return [k, { hari: tampil(p?.period === hariIni ? p.hari : []), mingguan: tampil(pekan(p?.period) === pekan(hariIni) ? p.mingguan ?? p.hari : []), semua: tampil(p?.semua ?? []) }]; }));
}

const SIMPAN = 3e4; let simpanan = null;
/** Seperti semuaPapan, tapi satu mesin server hanya membaca Firestore sekali tiap 30 detik, berapa pun yang meminta. */
export function bacaPapan(db, waktu) {
    if (simpanan && waktu - simpanan.waktu < SIMPAN && tanggal(waktu) === tanggal(simpanan.waktu)) return simpanan.isi;
    const baru = { waktu, isi: semuaPapan(db, waktu) }; simpanan = baru;
    baru.isi.catch(() => { if (simpanan === baru) simpanan = null; });
    return baru.isi;
}

/** Menghapus semua skor dengan nama tertentu, lalu menyusun ulang papan game yang terkena. */
export async function hapusNama(db, nama) {
    let jumlah = 0; const hari = await db.collection('skor').listDocuments();
    for (const game of Object.keys(games)) {
        const milik = hari.filter(h => h.id.startsWith(`${game}_`)); let kena = 0;
        for (const h of milik) { const ada = await h.collection('pemain').where('name', '==', nama).get(); await Promise.all(ada.docs.map(d => d.ref.delete())); kena += ada.size; }
        if (!kena) continue; jumlah += kena;
        const papan = db.doc(`papan/${game}`), period = (await papan.get()).get('period') ?? ''; let hariIni = [], mingguan = [], semua = [];
        for (const h of milik) {
            const baris = await barisHari(h.collection('pemain')), tanggalSkor = h.id.slice(game.length + 1);
            if (tanggalSkor === period) hariIni = baris;
            for (const b of baris) {
                if (pekan(tanggalSkor) === pekan(period)) mingguan = masukkan(mingguan, b);
                semua = masukkan(semua, b);
            }
        }
        await papan.set({ period, hari: hariIni, mingguan, semua });
        simpanan = null;
    }
    return jumlah;
}
