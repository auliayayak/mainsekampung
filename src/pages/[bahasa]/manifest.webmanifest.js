import { kode, lokal } from '../../bahasa.js';
import { GET as indonesia } from '../manifest.webmanifest.js';

export const getStaticPaths = () => kode.slice(1).map(bahasa => ({params: {bahasa}}));
export async function GET({params: {bahasa}}) {
    const isi = await indonesia().json(), {url, t} = lokal(bahasa);
    return new Response(JSON.stringify({...isi, lang: bahasa, description: t(isi.description), start_url: url('/')}),
        { headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' } });
}
