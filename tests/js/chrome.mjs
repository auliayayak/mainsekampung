// Pembungkus kecil untuk Chrome tanpa layar lewat DevTools Protocol. Tidak butuh paket npm (Node 22+).
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const PATHS = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'];
export const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function open(url, { width = 1280, height = 800, mobile = false, dpr = 1, reduced = false, simpan = false } = {}) {
  const bin = PATHS.find(p => p && existsSync(p)); if (!bin) throw new Error('Chrome tidak ditemukan. Isi variabel CHROME.');
  const dir = mkdtempSync(join(tmpdir(), 'mainsekampung-'));
  const proc = spawn(bin, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--force_low_power_gpu', '--mute-audio', `--window-size=${width},${height}`, 'about:blank'], { stdio: 'ignore' });
  const file = join(dir, 'DevToolsActivePort'); for (let i = 0; i < 100 && !(existsSync(file) && readFileSync(file, 'utf8').includes('\n')); i++) await sleep(100);
  const port = readFileSync(file, 'utf8').split('\n')[0], page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
  let id = 0; const wait = new Map(), errors = [];
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const [ok, no] = wait.get(d.id); wait.delete(d.id); d.error ? no(new Error(d.error.message)) : ok(d.result); } else if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); else if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push(d.params.entry.text + ' ' + (d.params.entry.url || '')); };
  const send = (method, params = {}) => new Promise((ok, no) => { wait.set(++id, [ok, no]); ws.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile }); if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  if (reduced) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  // Tanpa `simpan`, service worker dimatikan supaya puluhan Chrome uji tidak ikut mengunduh semua game.
  if (!simpan) await send('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(Navigator.prototype,'serviceWorker',{get:()=>undefined})` });
  const run = async code => { const r = await send('Runtime.evaluate', { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await send('Page.navigate', { url }); for (let i = 0; i < 80; i++) { await sleep(100); if (await run('return document.readyState==="complete"&&location.href!=="about:blank"').catch(() => false)) break; }
  return { send, run, errors, sleep,
    shot: async (full = false, clip) => { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: full, ...(clip ? { clip } : {}) }); return Buffer.from(r.data, 'base64'); },
    close: async () => { const gone = proc.exitCode !== null ? Promise.resolve() : new Promise(r => proc.once('exit', r)); send('Browser.close').catch(() => {}); await Promise.race([gone, sleep(3000).then(() => proc.kill())]); ws.close(); for (let i = 0; i < 10; i++) { try { rmSync(dir, { recursive: true, force: true }); break; } catch { await sleep(200); } } } };
}
