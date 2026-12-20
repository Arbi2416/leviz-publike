// KRIPTOGRAFIA — SHA-256, HMAC-SHA256, AES-256-GCM, në JS të pastër.
//
// Për «Bollëkun e vogël» (iPhone-i, 4 dhjetor 2026): çdo kërkesë mes telefonit
// dhe kompjuterit KODOHET dhe NËNSHKRUHET (rregullat te `sinkronizimi.js`). I
// njëjti skedar xhiron te kompjuteri (Node) dhe te telefoni (Hermes), ndaj s'merr
// `node:crypto`: telefoni s'e ka, dhe domain-i s'varet nga askush. `expo-crypto`
// s'u kontrollua dot për AES-GCM (s'ishte në asnjë `node_modules` të kësaj
// makine; kontrolli do kërkonte shkarkim) — dhe kjo rrugë s'ka nevojë për të.
//
// Provat (tests/kriptografia.test.mjs) e krahasojnë çdo funksion me `node:crypto`
// mbi qindra hyrje të rastit, dhe me vektorët zyrtarë (FIPS 180-4, RFC 4231,
// NIST SP 800-38D). Rastësia NUK prodhohet këtu: vjen nga `crypto.getRandomValues`
// i platformës — ku mungon, funksioni hedh gabim në vend që të hamendësojë.

// ── bajtet ────────────────────────────────────────────────────────────────

/** Teksti → bajte UTF-8. */
export function utf8(teksti) {
  const s = String(teksti ?? '');
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(s);
  const u = unescape(encodeURIComponent(s));
  return Uint8Array.from(u, (c) => c.charCodeAt(0));
}

/** Bajte UTF-8 → tekst. Hedh gabim kur bajtet s'janë UTF-8 të vlefshëm. */
export function ngaUtf8(bajte) {
  if (typeof TextDecoder !== 'undefined') return new TextDecoder('utf-8', { fatal: true }).decode(bajte);
  let s = '';
  for (let i = 0; i < bajte.length; i += 1) s += '%' + bajte[i].toString(16).padStart(2, '0');
  return decodeURIComponent(s);
}

export const neHex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
export function ngaHex(h) {
  const t = String(h || '');
  if (t.length % 2 || /[^0-9a-f]/i.test(t)) return null;
  const b = new Uint8Array(t.length / 2);
  for (let i = 0; i < b.length; i += 1) b[i] = parseInt(t.slice(i * 2, i * 2 + 2), 16);
  return b;
}

const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
/** base64url pa «=». */
export function neBase64Url(b) {
  let s = '';
  for (let i = 0; i < b.length; i += 3) {
    const n = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0);
    const sa = Math.min(3, b.length - i) + 1;
    for (let j = 0; j < sa; j += 1) s += ABC[(n >>> (18 - 6 * j)) & 63];
  }
  return s;
}
/** E kundërta; null për çdo gjë që s'është base64url i vlefshëm. */
export function ngaBase64Url(s) {
  const t = String(s ?? '');
  if (!/^[A-Za-z0-9_-]*$/.test(t) || t.length % 4 === 1) return null;
  const dalja = new Uint8Array(Math.floor((t.length * 3) / 4));
  let k = 0;
  for (let i = 0; i < t.length; i += 4) {
    const c = t.slice(i, i + 4);
    let n = 0;
    for (let j = 0; j < 4; j += 1) n = (n << 6) | (j < c.length ? ABC.indexOf(c[j]) : 0);
    dalja[k++] = (n >>> 16) & 255;
    if (c.length > 2) dalja[k++] = (n >>> 8) & 255;
    if (c.length > 3) dalja[k++] = n & 255;
  }
  return dalja.subarray(0, k);
}

export function bashkoBajtet(...copat) {
  const n = copat.reduce((s, c) => s + c.length, 0);
  const b = new Uint8Array(n);
  let i = 0;
  for (const c of copat) { b.set(c, i); i += c.length; }
  return b;
}

/** Krahasim pa rrjedhje kohe (bajte ose tekst). */
export function teNjejta(a, b) {
  const x = typeof a === 'string' ? utf8(a) : (a || new Uint8Array(0));
  const y = typeof b === 'string' ? utf8(b) : (b || new Uint8Array(0));
  let d = x.length ^ y.length;
  const n = Math.max(x.length, y.length);
  for (let i = 0; i < n; i += 1) d |= (x[i] || 0) ^ (y[i] || 0);
  return d === 0;
}

/** Bajte të rastësishëm nga platforma (Node, Chromium, Hermes me `getRandomValues`). */
export function bajteTeRastesishem(n) {
  const b = new Uint8Array(n);
  if (!globalThis.crypto?.getRandomValues) throw new Error('s’ka burim të rastësisë');
  globalThis.crypto.getRandomValues(b);
  return b;
}

// ── SHA-256 (FIPS 180-4) ──────────────────────────────────────────────────

const K256 = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
const rotr = (x, n) => (x >>> n) | (x << (32 - n));

/** Një hash që merr copa njëra pas tjetrës: `perditeso(bajte)`, pastaj `fundi()` → 32 bajte. */
export function krijoSHA256() {
  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const w = new Uint32Array(64);
  const blloku = new Uint8Array(64);
  let mbushur = 0;
  let gjatesia = 0;

  function perpuno(b, a) {
    for (let i = 0; i < 16; i += 1) w[i] = (b[a + i * 4] << 24) | (b[a + i * 4 + 1] << 16) | (b[a + i * 4 + 2] << 8) | b[a + i * 4 + 3];
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let A = h[0]; let B = h[1]; let C = h[2]; let D = h[3]; let E = h[4]; let F = h[5]; let G = h[6]; let H = h[7];
    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(E, 6) ^ rotr(E, 11) ^ rotr(E, 25);
      const ch = (E & F) ^ (~E & G);
      const t1 = (H + S1 + ch + K256[i] + w[i]) | 0;
      const S0 = rotr(A, 2) ^ rotr(A, 13) ^ rotr(A, 22);
      const maj = (A & B) ^ (A & C) ^ (B & C);
      const t2 = (S0 + maj) | 0;
      H = G; G = F; F = E; E = (D + t1) | 0; D = C; C = B; B = A; A = (t1 + t2) | 0;
    }
    h[0] += A; h[1] += B; h[2] += C; h[3] += D; h[4] += E; h[5] += F; h[6] += G; h[7] += H;
  }

  const api = {
    perditeso(bajte) {
      const b = bajte instanceof Uint8Array ? bajte : new Uint8Array(bajte || 0);
      gjatesia += b.length;
      let i = 0;
      if (mbushur) {
        const sa = Math.min(64 - mbushur, b.length);
        blloku.set(b.subarray(0, sa), mbushur);
        mbushur += sa; i = sa;
        if (mbushur < 64) return api;
        perpuno(blloku, 0); mbushur = 0;
      }
      for (; i + 64 <= b.length; i += 64) perpuno(b, i);
      if (i < b.length) { blloku.set(b.subarray(i), 0); mbushur = b.length - i; }
      return api;
    },
    fundi() {
      const bitet = gjatesia * 8;
      const fundi = new Uint8Array(((mbushur + 9 + 63) >> 6) << 6);
      fundi.set(blloku.subarray(0, mbushur));
      fundi[mbushur] = 0x80;
      const n = fundi.length;
      const larte = Math.floor(bitet / 0x100000000);
      for (let i = 0; i < 4; i += 1) {
        fundi[n - 8 + i] = (larte >>> (24 - i * 8)) & 0xff;
        fundi[n - 4 + i] = (bitet >>> (24 - i * 8)) & 0xff;
      }
      for (let a = 0; a < n; a += 64) perpuno(fundi, a);
      const dalja = new Uint8Array(32);
      for (let i = 0; i < 8; i += 1) {
        dalja[i * 4] = h[i] >>> 24; dalja[i * 4 + 1] = (h[i] >>> 16) & 0xff;
        dalja[i * 4 + 2] = (h[i] >>> 8) & 0xff; dalja[i * 4 + 3] = h[i] & 0xff;
      }
      return dalja;
    },
  };
  return api;
}

/** SHA-256 e një ose disa copave bajtesh (ose teksti, si UTF-8). */
export function sha256(...copat) {
  const h = krijoSHA256();
  for (const c of copat) h.perditeso(typeof c === 'string' ? utf8(c) : c);
  return h.fundi();
}
export const sha256Hex = (...copat) => neHex(sha256(...copat));

/** HMAC-SHA256 (RFC 2104): çelësi dhe mesazhi bajte (ose tekst) → 32 bajte. */
export function hmacSHA256(celesi, mesazhi) {
  const c = typeof celesi === 'string' ? utf8(celesi) : celesi;
  const m = typeof mesazhi === 'string' ? utf8(mesazhi) : mesazhi;
  const k = c.length > 64 ? sha256(c) : c;
  const kk = new Uint8Array(64);
  kk.set(k);
  const ipad = kk.map((x) => x ^ 0x36);
  const opad = kk.map((x) => x ^ 0x5c);
  return sha256(opad, sha256(ipad, m));
}

// ── AES-256 (FIPS 197): vetëm drejtimi i kodimit — GCM s'ka nevojë për tjetrin ──

const SBOX = new Uint8Array(256);
{
  // Kutia S nga inversi në GF(2^8) + transformimi afin, pa tabelë të shkruar me dorë.
  const rotl8 = (x, s) => ((x << s) | (x >>> (8 - s))) & 0xff;
  let p = 1; let q = 1;
  do {
    p = p ^ ((p << 1) & 0xff) ^ (p & 0x80 ? 0x1b : 0);
    q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 0xff;
    if (q & 0x80) q ^= 0x09;
    SBOX[p] = (q ^ rotl8(q, 1) ^ rotl8(q, 2) ^ rotl8(q, 3) ^ rotl8(q, 4) ^ 0x63) & 0xff;
  } while (p !== 1);
  SBOX[0] = 0x63;
}
const T0 = new Uint32Array(256); const T1 = new Uint32Array(256); const T2 = new Uint32Array(256); const T3 = new Uint32Array(256);
for (let i = 0; i < 256; i += 1) {
  const s = SBOX[i];
  const s2 = ((s << 1) ^ (s & 0x80 ? 0x1b : 0)) & 0xff;
  const s3 = s2 ^ s;
  const t = ((s2 << 24) | (s << 16) | (s << 8) | s3) >>> 0;
  T0[i] = t; T1[i] = rotr(t, 8) >>> 0; T2[i] = rotr(t, 16) >>> 0; T3[i] = rotr(t, 24) >>> 0;
}
const RCON = [0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40];
const nenFjala = (x) => ((SBOX[x >>> 24] << 24) | (SBOX[(x >>> 16) & 0xff] << 16) | (SBOX[(x >>> 8) & 0xff] << 8) | SBOX[x & 0xff]) >>> 0;

/** Çelësi 32 bajte → 60 fjalët e raundeve. */
function zgjeroCelesin(celesi) {
  if (!(celesi instanceof Uint8Array) || celesi.length !== 32) throw new Error('çelësi AES-256 duhet 32 bajte');
  const w = new Uint32Array(60);
  for (let i = 0; i < 8; i += 1) w[i] = ((celesi[i * 4] << 24) | (celesi[i * 4 + 1] << 16) | (celesi[i * 4 + 2] << 8) | celesi[i * 4 + 3]) >>> 0;
  for (let i = 8; i < 60; i += 1) {
    let t = w[i - 1];
    if (i % 8 === 0) t = (nenFjala(((t << 8) | (t >>> 24)) >>> 0) ^ (RCON[i / 8 - 1] << 24)) >>> 0;
    else if (i % 8 === 4) t = nenFjala(t);
    w[i] = (w[i - 8] ^ t) >>> 0;
  }
  return w;
}

/** Një bllok 16 bajte (si 4 fjalë) → 4 fjalë të koduara. */
function koduBllokun(rk, a0, a1, a2, a3, dalja) {
  let s0 = a0 ^ rk[0]; let s1 = a1 ^ rk[1]; let s2 = a2 ^ rk[2]; let s3 = a3 ^ rk[3];
  let k = 4;
  for (let r = 1; r < 14; r += 1) {
    const t0 = T0[s0 >>> 24] ^ T1[(s1 >>> 16) & 0xff] ^ T2[(s2 >>> 8) & 0xff] ^ T3[s3 & 0xff] ^ rk[k];
    const t1 = T0[s1 >>> 24] ^ T1[(s2 >>> 16) & 0xff] ^ T2[(s3 >>> 8) & 0xff] ^ T3[s0 & 0xff] ^ rk[k + 1];
    const t2 = T0[s2 >>> 24] ^ T1[(s3 >>> 16) & 0xff] ^ T2[(s0 >>> 8) & 0xff] ^ T3[s1 & 0xff] ^ rk[k + 2];
    const t3 = T0[s3 >>> 24] ^ T1[(s0 >>> 16) & 0xff] ^ T2[(s1 >>> 8) & 0xff] ^ T3[s2 & 0xff] ^ rk[k + 3];
    s0 = t0; s1 = t1; s2 = t2; s3 = t3; k += 4;
  }
  dalja[0] = ((SBOX[s0 >>> 24] << 24) | (SBOX[(s1 >>> 16) & 0xff] << 16) | (SBOX[(s2 >>> 8) & 0xff] << 8) | SBOX[s3 & 0xff]) ^ rk[k];
  dalja[1] = ((SBOX[s1 >>> 24] << 24) | (SBOX[(s2 >>> 16) & 0xff] << 16) | (SBOX[(s3 >>> 8) & 0xff] << 8) | SBOX[s0 & 0xff]) ^ rk[k + 1];
  dalja[2] = ((SBOX[s2 >>> 24] << 24) | (SBOX[(s3 >>> 16) & 0xff] << 16) | (SBOX[(s0 >>> 8) & 0xff] << 8) | SBOX[s1 & 0xff]) ^ rk[k + 2];
  dalja[3] = ((SBOX[s3 >>> 24] << 24) | (SBOX[(s0 >>> 16) & 0xff] << 16) | (SBOX[(s1 >>> 8) & 0xff] << 8) | SBOX[s2 & 0xff]) ^ rk[k + 3];
  return dalja;
}

const fjala = (b, i) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
function vendosFjalen(b, i, x) { b[i] = x >>> 24; b[i + 1] = (x >>> 16) & 0xff; b[i + 2] = (x >>> 8) & 0xff; b[i + 3] = x & 0xff; }

/** AES-256 mbi një bllok (për provat me vektorët e FIPS 197). */
export function aes256Blloku(celesi, blloku) {
  const rk = zgjeroCelesin(celesi);
  const o = koduBllokun(rk, fjala(blloku, 0), fjala(blloku, 4), fjala(blloku, 8), fjala(blloku, 12), new Uint32Array(4));
  const b = new Uint8Array(16);
  for (let i = 0; i < 4; i += 1) vendosFjalen(b, i * 4, o[i]);
  return b;
}

// ── GCM (NIST SP 800-38D), IV 12 bajte, etiketa 16 bajte ───────────────────

/** X·Y në GF(2^128) me renditjen e biteve të GCM-së; të dyja si 4 fjalë. */
function shumezoGF(x, h, z) {
  let z0 = 0; let z1 = 0; let z2 = 0; let z3 = 0;
  let v0 = h[0]; let v1 = h[1]; let v2 = h[2]; let v3 = h[3];
  for (let i = 0; i < 128; i += 1) {
    if ((x[i >>> 5] >>> (31 - (i & 31))) & 1) { z0 ^= v0; z1 ^= v1; z2 ^= v2; z3 ^= v3; }
    const lsb = v3 & 1;
    v3 = (v3 >>> 1) | (v2 << 31); v2 = (v2 >>> 1) | (v1 << 31); v1 = (v1 >>> 1) | (v0 << 31); v0 >>>= 1;
    if (lsb) v0 ^= 0xe1000000;
  }
  z[0] = z0 >>> 0; z[1] = z1 >>> 0; z[2] = z2 >>> 0; z[3] = z3 >>> 0;
}

function ghash(h, aad, ct) {
  const y = new Uint32Array(4);
  const tmp = new Uint32Array(4);
  const blloku = new Uint8Array(16);
  const thith = (b) => {
    for (let i = 0; i < b.length; i += 16) {
      blloku.fill(0);
      blloku.set(b.subarray(i, Math.min(i + 16, b.length)));
      for (let j = 0; j < 4; j += 1) y[j] ^= fjala(blloku, j * 4);
      shumezoGF(y, h, tmp); y.set(tmp);
    }
  };
  thith(aad); thith(ct);
  const gjatesite = new Uint8Array(16);
  const bitetA = aad.length * 8; const bitetC = ct.length * 8;
  vendosFjalen(gjatesite, 0, Math.floor(bitetA / 0x100000000)); vendosFjalen(gjatesite, 4, bitetA >>> 0);
  vendosFjalen(gjatesite, 8, Math.floor(bitetC / 0x100000000)); vendosFjalen(gjatesite, 12, bitetC >>> 0);
  thith(gjatesite);
  return y;
}

function ctr(rk, j0, hyrja) {
  const dalja = new Uint8Array(hyrja.length);
  const o = new Uint32Array(4);
  let numri = j0[3];
  for (let i = 0; i < hyrja.length; i += 16) {
    numri = (numri + 1) >>> 0;
    koduBllokun(rk, j0[0], j0[1], j0[2], numri, o);
    const n = Math.min(16, hyrja.length - i);
    for (let j = 0; j < n; j += 1) dalja[i + j] = hyrja[i + j] ^ ((o[j >>> 2] >>> (24 - 8 * (j & 3))) & 0xff);
  }
  return dalja;
}

function pergatitGCM(celesi, iv) {
  if (!(iv instanceof Uint8Array) || iv.length !== 12) throw new Error('IV i GCM-së duhet 12 bajte');
  const rk = zgjeroCelesin(celesi);
  const h = koduBllokun(rk, 0, 0, 0, 0, new Uint32Array(4));
  const j0 = new Uint32Array([fjala(iv, 0), fjala(iv, 4), fjala(iv, 8), 1]);
  return { rk, h, j0 };
}

function etiketa(rk, h, j0, aad, ct) {
  const s = ghash(h, aad, ct);
  const e = koduBllokun(rk, j0[0], j0[1], j0[2], j0[3], new Uint32Array(4));
  const t = new Uint8Array(16);
  for (let i = 0; i < 4; i += 1) vendosFjalen(t, i * 4, (s[i] ^ e[i]) >>> 0);
  return t;
}

/** AES-256-GCM: → { teKoduara, etiketa (16 bajte) }. `aad` = të dhëna të vërtetuara, jo të koduara. */
export function koduGCM(celesi, iv, teDhenat, aad = new Uint8Array(0)) {
  const { rk, h, j0 } = pergatitGCM(celesi, iv);
  const teKoduara = ctr(rk, j0, teDhenat);
  return { teKoduara, etiketa: etiketa(rk, h, j0, aad, teKoduara) };
}

/** E kundërta; null kur etiketa s'përputhet (çelës tjetër, bajte të prekura, AAD tjetër). */
export function hapGCM(celesi, iv, teKoduara, etiketaE, aad = new Uint8Array(0)) {
  const { rk, h, j0 } = pergatitGCM(celesi, iv);
  if (!(etiketaE instanceof Uint8Array) || etiketaE.length !== 16) return null;
  if (!teNjejta(etiketa(rk, h, j0, aad, teKoduara), etiketaE)) return null;
  return ctr(rk, j0, teKoduara);
}
