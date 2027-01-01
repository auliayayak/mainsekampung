const batas = require('./limits.cjs'), n = k => Array.from({ length: k }, (_, i) => i);
for (const slug of ['ulur-tarik', 'bakso-malam', 'engklek', 'kejar-setoran', 'congklak', 'petak-umpet', 'ronda-malam', 'kembalian', 'air-ngalir', 'panjat-pinang', 'gobak-sodor']) batas(slug, n(20));
