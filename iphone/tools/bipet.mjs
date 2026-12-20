// Shkruan bip-et e lojtarit si WAV (16-bit, mono, 44,1 kHz) te iphone/assets/: të njëjtat tone si te PC-ja
// (kompjuteri/src/zeri.js). Pa skedarë të huaj. Xhirohet: node iphone/tools/bipet.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const SR = 44100;
const dosja = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'bipet');
mkdirSync(dosja, { recursive: true });

// [frekuenca, kohëzgjatja s, vonesa s]: sinus me hyrje 10 ms dhe shuarje eksponenciale.
function wav(tonet, forca = 0.5) {
  const gjatesia = Math.max(...tonet.map(([, d, v]) => d + v)) + 0.03;
  const n = Math.ceil(gjatesia * SR);
  const m = new Float32Array(n);
  for (const [f, d, v = 0] of tonet) {
    const a = Math.floor(v * SR), b = Math.min(n, a + Math.floor(d * SR));
    for (let i = a; i < b; i++) {
      const t = (i - a) / SR;
      const zarfi = Math.min(1, t / 0.01) * Math.exp(-5 * (t / d));
      m[i] += Math.sin(2 * Math.PI * f * t) * zarfi * forca;
    }
  }
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, m[i])) * 32767), 44 + i * 2);
  return buf;
}

const BIPET = {
  numero: [[660, 0.12, 0]],
  fillo: [[880, 0.25, 0], [1320, 0.3, 0.12]],
  pushim: [[440, 0.35, 0]],
  ana: [[990, 0.1, 0], [990, 0.1, 0.16]],
  fund: [[660, 0.2, 0], [880, 0.2, 0.2], [1320, 0.45, 0.4]],
};
for (const [emri, tonet] of Object.entries(BIPET)) writeFileSync(join(dosja, `${emri}.wav`), wav(tonet));
console.log(`${Object.keys(BIPET).length} bip-e te ${dosja}`);
