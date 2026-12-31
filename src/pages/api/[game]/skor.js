import { jawab, rute } from '../../../server/api.js';
import { firestore, kunciTiket } from '../../../server/firestore.js';
import { kirim } from '../../../server/papan.js';

export const prerender = false;
export const POST = rute('skor', async (game, request) => jawab(await kirim(firestore(), kunciTiket(), game, await request.json().catch(() => null), Date.now())));
