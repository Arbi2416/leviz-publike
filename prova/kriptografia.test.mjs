// Kriptografia e Lëvizit (nga Bollëku) (perbashket/kriptografia.js): çdo funksion
// kundrejt `node:crypto` mbi hyrje të rastit, dhe kundrejt vektorëve zyrtarë.

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  sha256, sha256Hex, krijoSHA256, hmacSHA256, aes256Blloku, koduGCM, hapGCM,
  neBase64Url, ngaBase64Url, neHex, ngaHex, utf8, ngaUtf8, teNjejta, bajteTeRastesishem,
} from '../perbashket/kriptografia.js';

// Rastësi me farë: e njëjta provë çdo herë (një gabim që del, del sërish).
function rastesia(fara) {
  let s = fara >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const r = rastesia(20261204);
const bajte = (n) => Uint8Array.from({ length: n }, () => Math.floor(r() * 256));
const gjatesite = [0, 1, 15, 16, 17, 31, 32, 33, 55, 56, 63, 64, 65, 100, 127, 128, 129, 1000, 4096, 10007];

test('SHA-256: vektorët e FIPS 180-4 dhe 1 milion «a»', () => {
  assert.equal(sha256Hex(''), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  assert.equal(sha256Hex('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  assert.equal(sha256Hex('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq'), '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1');
  const h = krijoSHA256();
  const a = utf8('a'.repeat(1000));
  for (let i = 0; i < 1000; i += 1) h.perditeso(a);
  assert.equal(neHex(h.fundi()), 'cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0');
});

test('SHA-256 = node:crypto, edhe me copa të çfarëdoshme', () => {
  for (const n of gjatesite) {
    const b = bajte(n);
    assert.equal(sha256Hex(b), crypto.createHash('sha256').update(b).digest('hex'), 'gjatësia ' + n);
    const h = krijoSHA256();
    for (let i = 0; i < n;) { const sa = 1 + Math.floor(r() * 70); h.perditeso(b.subarray(i, i + sa)); i += sa; }
    assert.equal(neHex(h.fundi()), crypto.createHash('sha256').update(b).digest('hex'), 'me copa ' + n);
  }
});

test('HMAC-SHA256: RFC 4231 (rastet 1, 2, 6) dhe node:crypto', () => {
  assert.equal(neHex(hmacSHA256(new Uint8Array(20).fill(0x0b), 'Hi There')), 'b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7');
  assert.equal(neHex(hmacSHA256('Jefe', 'what do ya want for nothing?')), '5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843');
  assert.equal(neHex(hmacSHA256(new Uint8Array(131).fill(0xaa), 'Test Using Larger Than Block-Size Key - Hash Key First')), '60e431591ee0b67f0d8a26aacbf5b77f8e0bc6213728c5140546040f0ee37f54');
  for (const n of gjatesite) {
    const k = bajte(1 + (n % 150)); const m = bajte(n);
    assert.equal(neHex(hmacSHA256(k, m)), crypto.createHmac('sha256', k).update(m).digest('hex'), 'gjatësia ' + n);
  }
});

test('AES-256: vektori i FIPS 197 (C.3) dhe node:crypto (ECB, një bllok)', () => {
  const k = ngaHex('000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f');
  assert.equal(neHex(aes256Blloku(k, ngaHex('00112233445566778899aabbccddeeff'))), '8ea2b7ca516745bfeafc49904b496089');
  for (let i = 0; i < 200; i += 1) {
    const kk = bajte(32); const b = bajte(16);
    const c = crypto.createCipheriv('aes-256-ecb', kk, null); c.setAutoPadding(false);
    assert.equal(neHex(aes256Blloku(kk, b)), Buffer.concat([c.update(b), c.final()]).toString('hex'));
  }
});

test('AES-256-GCM: vektori 16 i McGrew & Viega (NIST) dhe node:crypto', () => {
  const k = ngaHex('feffe9928665731c6d6a8f9467308308feffe9928665731c6d6a8f9467308308');
  const iv = ngaHex('cafebabefacedbaddecaf888');
  const p = ngaHex('d9313225f88406e5a55909c5aff5269a86a7a9531534f7da2e4c303d8a318a721c3c0c95956809532fcf0e2449a6b525b16aedf5aa0de657ba637b39');
  const a = ngaHex('feedfacedeadbeeffeedfacedeadbeefabaddad2');
  const { teKoduara, etiketa } = koduGCM(k, iv, p, a);
  assert.equal(neHex(teKoduara), '522dc1f099567d07f47f37a32a84427d643a8cdcbfe5c0c97598a2bd2555d1aa8cb08e48590dbb3da7b08b1056828838c5f61e6393ba7a0abcc9f662');
  assert.equal(neHex(etiketa), '76fc6ece0f4e1768cddf8853bb2d551b');
  assert.deepEqual(hapGCM(k, iv, teKoduara, etiketa, a), p);
  for (const n of gjatesite) {
    const kk = bajte(32); const v = bajte(12); const t = bajte(n); const aad = bajte(n % 41);
    const c = crypto.createCipheriv('aes-256-gcm', kk, v); c.setAAD(aad);
    const pritet = Buffer.concat([c.update(t), c.final()]);
    const g = koduGCM(kk, v, t, aad);
    assert.equal(neHex(g.teKoduara), pritet.toString('hex'), 'gjatësia ' + n);
    assert.equal(neHex(g.etiketa), c.getAuthTag().toString('hex'), 'etiketa ' + n);
    assert.deepEqual(hapGCM(kk, v, g.teKoduara, g.etiketa, aad), t);
  }
});

test('AES-256-GCM: çdo bajt i prekur, çelës/IV/AAD tjetër → null', () => {
  const k = bajte(32); const iv = bajte(12); const t = utf8('{"shuma":1250,"pershkrimi":"Bukë"}'); const aad = utf8('K\nPOST\n/bolleku/1/sinkronizo');
  const { teKoduara, etiketa } = koduGCM(k, iv, t, aad);
  for (let i = 0; i < teKoduara.length; i += 1) { const x = teKoduara.slice(); x[i] ^= 1; assert.equal(hapGCM(k, iv, x, etiketa, aad), null, 'bajti ' + i); }
  for (let i = 0; i < 16; i += 1) { const x = etiketa.slice(); x[i] ^= 0x80; assert.equal(hapGCM(k, iv, teKoduara, x, aad), null, 'etiketa ' + i); }
  const k2 = k.slice(); k2[31] ^= 1;
  assert.equal(hapGCM(k2, iv, teKoduara, etiketa, aad), null);
  const iv2 = iv.slice(); iv2[0] ^= 1;
  assert.equal(hapGCM(k, iv2, teKoduara, etiketa, aad), null);
  assert.equal(hapGCM(k, iv, teKoduara, etiketa, utf8('K\nPOST\n/bolleku/1/lidhu')), null);
  assert.equal(hapGCM(k, iv, teKoduara, etiketa.subarray(0, 12), aad), null, 'etiketa e shkurtuar');
  assert.throws(() => koduGCM(k.subarray(0, 16), iv, t), /32 bajte/);
  assert.throws(() => koduGCM(k, bajte(16), t), /12 bajte/);
});

test('base64url, hex, UTF-8, krahasimi, rastësia', () => {
  for (const n of gjatesite) {
    const b = bajte(n);
    const s = neBase64Url(b);
    assert.equal(s, Buffer.from(b).toString('base64url'), 'base64url ' + n);
    assert.deepEqual(ngaBase64Url(s), b);
  }
  assert.equal(ngaBase64Url('ab+c'), null);
  assert.equal(ngaBase64Url('abcde'), null, 'gjatësi e pamundur');
  assert.equal(ngaHex('0g'), null);
  assert.equal(ngaUtf8(utf8('Bollëku ç € 🌾')), 'Bollëku ç € 🌾');
  assert.throws(() => ngaUtf8(new Uint8Array([0xff, 0xfe])));
  assert.equal(teNjejta('abc', 'abc'), true);
  assert.equal(teNjejta('abc', 'abd'), false);
  assert.equal(teNjejta('abc', 'abcd'), false);
  const a = bajteTeRastesishem(32); const b = bajteTeRastesishem(32);
  assert.equal(a.length, 32);
  assert.notDeepEqual(a, b);
});

test('GCM mbi 100 KB: sa kushton (Node)', () => {
  const k = bajte(32); const iv = bajte(12); const t = bajte(100 * 1024);
  const nis = performance.now();
  const g = koduGCM(k, iv, t);
  hapGCM(k, iv, g.teKoduara, g.etiketa);
  const ms = performance.now() - nis;
  console.log(`  GCM 100 KB kodim + hapje: ${ms.toFixed(0)} ms`);
  assert.ok(ms < 2000);
});
