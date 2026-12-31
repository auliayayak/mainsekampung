import { rute } from '../../../server/api.js';
import { firestore } from '../../../server/firestore.js';
import { catatMain } from '../../../server/hitung.js';

export const prerender = false;
// Hitungan yang gagal tidak boleh mengganggu permainan, jadi pemain tidak diberi tahu.
export const POST = rute('main', async game => { try { await catatMain(firestore(), game, Date.now()); } catch (e) { console.error(e); } return new Response(null, { status: 204 }); });
