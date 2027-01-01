// node scripts/emulator.mjs <perintah...> : menjalankan perintah dengan Firestore tiruan di laptop, tanpa akun Firebase.
// Datanya hilang setelah perintah selesai. Butuh Java 21 atau lebih baru; Java bawaan Android Studio dipakai kalau ada.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { delimiter, join } from 'node:path';

const VERSI = 15; // firebase-tools 16 butuh Java 25
const jalankan = (perintah, env) => spawn(perintah, { stdio: 'inherit', shell: true, env }).on('exit', kode => process.exit(kode ?? 1));

if (process.env.PERINTAH_EMULATOR) {
    const { PERINTAH_EMULATOR, ...env } = process.env;
    jalankan(PERINTAH_EMULATOR, env);
} else {
    const auth = process.argv[2] === '--auth';
    const perintah = process.argv.slice(auth ? 3 : 2).map(a => (/[\s*&|]/.test(a) ? `"${a}"` : a)).join(' '), env = { ...process.env };
    if (!perintah) { console.error('Tulis perintahnya, misalnya: node scripts/emulator.mjs npx astro dev'); process.exit(1); }
    if (env.FIRESTORE_EMULATOR_HOST) jalankan(perintah, env); // emulatornya sudah jalan
    else {
        if (spawnSync('java', ['-version']).error) {
            const java = [env.JAVA_HOME, 'C:/Program Files/Android/Android Studio/jbr', '/Applications/Android Studio.app/Contents/jbr/Contents/Home', '/opt/android-studio/jbr'].find(d => d && existsSync(join(d, 'bin')));
            if (!java) { console.error('Java tidak ditemukan. Emulator Firestore butuh Java 21 atau lebih baru.'); process.exit(1); }
            const jalur = Object.keys(env).find(k => k.toLowerCase() === 'path') ?? 'PATH'; env.JAVA_HOME = java; env[jalur] = join(java, 'bin') + delimiter + env[jalur];
        }
        jalankan(`npx -y firebase-tools@${VERSI} emulators:exec --config scripts/emulator/firebase.json --only ${auth ? 'firestore,auth' : 'firestore'} --project demo-mainsekampung "node scripts/emulator.mjs"`, { ...env, PERINTAH_EMULATOR: perintah });
    }
}
