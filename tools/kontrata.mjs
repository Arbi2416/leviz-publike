// Kontrata e perbashket/: kodi duhet të punojë NJËSOJ në PC (Electron/Node) dhe në iPhone (Hermes/React Native).
// Prandaj: vetëm ESM, pa API të Node-it, pa React, pa importe jashtë dosjes, pa varësi.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const rrenja = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dosja = join(rrenja, process.argv[2] || 'perbashket');

const NDALUAR = [
  [/\brequire\s*\(/, 'require() — vetëm ESM'],
  [/\bmodule\.exports\b/, 'module.exports — vetëm ESM'],
  [/\bprocess\./, 'process — s\'ekziston në iPhone'],
  [/\bBuffer\b/, 'Buffer — s\'ekziston në iPhone'],
  [/\b__dirname\b|\b__filename\b/, '__dirname — s\'ekziston në iPhone'],
  [/from\s+['"]node:/, 'import node:* — s\'ekziston në iPhone'],
  [/from\s+['"](fs|path|os|crypto|url|child_process)['"]/, 'modul i Node-it'],
  [/from\s+['"]react/, 'React — perbashket/ s\'ka UI'],
  [/\bwindow\.|\bdocument\.|\blocalStorage\b/, 'API e shfletuesit'],
  [/toLocale(Date|Time)?String\s*\(/, 'toLocale…() — shqipja s\'del njësoj; përdor datat.js'],
  [/\bIntl\./, 'Intl — Hermes s\'e ka të plotë'],
  [/\bMath\.random\s*\(/, 'Math.random — përdor rastesia.js (farë)'],
];

function* skedaret(d) {
  for (const e of readdirSync(d)) {
    const p = join(d, e);
    if (statSync(p).isDirectory()) yield* skedaret(p);
    else yield p;
  }
}

const gabime = [];
let numri = 0;
for (const p of skedaret(dosja)) {
  const rel = relative(rrenja, p).replaceAll('\\', '/');
  if (!p.endsWith('.js')) { gabime.push(`${rel}: vetëm .js lejohen te perbashket/`); continue; }
  numri++;
  const rreshtat = readFileSync(p, 'utf8').split('\n');
  rreshtat.forEach((r, i) => {
    const kod = r.replace(/\/\/.*$/, '');
    for (const [re, pse] of NDALUAR) {
      // Burimi i farës (vetëm fareERe te rastesia.js) është i vetmi vend ku lejohet Math.random.
      if (pse.startsWith('Math.random') && rel.endsWith('perbashket/rastesia.js')) continue;
      if (re.test(kod)) gabime.push(`${rel}:${i + 1}: ${pse}`);
    }
    const m = kod.match(/from\s+['"]([^'"]+)['"]/);
    if (m) {
      if (!m[1].startsWith('.')) gabime.push(`${rel}:${i + 1}: import «${m[1]}» — pa varësi të jashtme`);
      else if (!m[1].endsWith('.js')) gabime.push(`${rel}:${i + 1}: import «${m[1]}» pa .js`);
      else if (relative(dosja, resolve(dirname(p), m[1])).startsWith('..')) gabime.push(`${rel}:${i + 1}: import jashtë perbashket/`);
    }
  });
}

if (gabime.length) {
  console.error(`Kontrata u shkel (${gabime.length}):\n  ` + gabime.join('\n  '));
  process.exit(1);
}
console.log(`Kontrata OK: ${numri} skedarë te ${relative(rrenja, dosja)}/ — pa Node, pa React, pa varësi, pa Math.random.`);
