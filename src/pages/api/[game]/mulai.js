import { jawab, rute } from '../../../server/api.js';
import { kunciTiket } from '../../../server/firestore.js';
import { mulai } from '../../../server/papan.js';

export const prerender = false;
export const POST = rute('mulai', game => jawab(mulai(kunciTiket(), game, Date.now()), 201));
