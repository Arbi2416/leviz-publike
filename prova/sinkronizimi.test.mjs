// Lëviz (protokolli i Bollëkut): kodi QR (src/domain/qr.js) dhe protokolli i kërkesave
// (src/domain/sinkronizimi.js) — adresa e lidhjes, kodimi + nënshkrimi, koha,
// nonce-i, përgjigjet.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import * as Q from '../perbashket/qr.js';
import * as S from '../perbashket/sinkronizimi.js';
import { ngaBase64Url } from '../perbashket/kriptografia.js';

const fiksi = JSON.parse(fs.readFileSync(new URL('./fixtures/qr-toqr.json', import.meta.url), 'utf8'));

test('QR: modul për modul si toqr (ECC M, bajte), me të njëjtën maskë', () => {
  let mire = 0;
  for (const r of fiksi.rastet) {
    const q = Uint8Array.from(r.modulet, (c) => (c === '1' ? 1 : 0));
    const u = Q.koduQR(r.teksti, { maska: Q.maskaEMatrices(q, r.N) });
    if (u.N === r.N && u.modulet.every((x, i) => x === q[i])) mire += 1;
  }
  assert.equal(mire, fiksi.rastet.length, `${mire}/${fiksi.rastet.length}`);
  assert.ok(fiksi.rastet.length >= 40);
});

test('QR: adresa e lidhjes nxë, shtegu SVG, teksti i gjatë refuzohet', () => {
  const url = S.adresaELidhjes({ adresat: ['192.168.1.23', '10.0.0.5', '172.20.1.4', '192.168.56.1'], porta: S.PORTAT[0], celesi: crypto.randomBytes(32), kompjuteri: '0123456789abcdef0123456789abcdef' });
  const q = Q.koduQR(url);
  assert.ok(q.versioni <= Q.VERSIONI_MAKS && q.N === 17 + 4 * q.versioni, 'v' + q.versioni);
  const s = Q.shtegulSVG(q, 4);
  assert.equal(s.madhesia, q.N + 8);
  // Rreshti i parë i shenjës së gjetjes: 7 module të zeza nga (4, 4); gjithsej
  // gjerësitë = sa module të zeza ka matrica.
  assert.ok(s.d.startsWith('M4 4h7v1h-7z'), s.d.slice(0, 20));
  const gjeresite = [...s.d.matchAll(/M(\d+) (\d+)h(\d+)v1h-\3z/g)];
  assert.equal(gjeresite.reduce((a, m) => a + Number(m[3]), 0), q.modulet.reduce((a, x) => a + x, 0));
  assert.ok(gjeresite.every((m) => Number(m[1]) >= 4 && Number(m[2]) >= 4 && Number(m[1]) + Number(m[3]) <= q.N + 4 && Number(m[2]) < q.N + 4));
  assert.throws(() => Q.koduQR('x'.repeat(Q.kapaciteti(Q.VERSIONI_MAKS) + 1)));
});

const KOMPJUTERI = 'fedcba9876543210fedcba9876543210';
const PAJISJA = '0123456789abcdef0123456789abcdef';

test('adresa e lidhjes: vajtje-ardhje; çdo gjë jashtë rregullit → null', () => {
  const celesi = crypto.randomBytes(32);
  const url = S.adresaELidhjes({ adresat: ['192.168.1.23', '8.8.8.8', '10.0.0.5'], porta: 47881, celesi, kompjuteri: KOMPJUTERI });
  assert.ok(url.startsWith('leviz://lidhu?a=192.168.1.23,10.0.0.5&p=47881&c='), 'adresa publike hiqet');
  const l = S.lexoAdresenELidhjes(url);
  assert.deepEqual(l.adresat, ['192.168.1.23', '10.0.0.5']);
  assert.equal(l.porta, 47881);
  assert.deepEqual(Buffer.from(l.celesi), celesi);
  assert.equal(l.kompjuteri, KOMPJUTERI);
  assert.equal(S.lexoAdresenELidhjes(url.replace('leviz:', 'muzika:')), null, 'skema tjetër');
  assert.equal(S.lexoAdresenELidhjes(url.replace('p=47881', 'p=47861')), null, 'porta e Bollëkut');
  assert.equal(S.lexoAdresenELidhjes(url.replace(/a=[^&]*/, 'a=8.8.8.8')), null, 'vetëm adresë publike');
  assert.equal(S.lexoAdresenELidhjes(url.replace(/c=[^&]*/, 'c=' + Buffer.from(crypto.randomBytes(16)).toString('base64url'))), null, 'çelës 16 bajte');
  assert.equal(S.lexoAdresenELidhjes(url.replace(/k=.*/, 'k=xyz')), null);
  assert.equal(S.lexoAdresenELidhjes('https://192.168.1.23/lidhu'), null);
  assert.ok(!S.PORTAT.some((p) => p >= 47821 && p <= 47825), 'jo portat e Muzikës');
});

/** Një «kompjuter» i vogël mbi funksionet e domain-it, për provat. */
function kontrollo({ kokat, trupi }, { celesi, metoda = 'POST', shtegu = '/leviz/1/sinkronizo', tani = Date.now(), pare = new Set() } = {}) {
  return S.hapKerkesen({
    merrKoken: (k) => kokat[k], celesi, metoda, shtegu, trupi, tani,
    paraPare: (n) => { if (pare.has(n)) return true; pare.add(n); return false; },
  });
}

test('kërkesa: kodohet, nënshkruhet, hapet vetëm me çelësin e saj', () => {
  const celesi = crypto.randomBytes(32);
  const te = { shtesat: [{ uuid: 'a'.repeat(32), shuma: 1250, pershkrimi: 'Bukë e furrës' }] };
  const k = S.vulosKerkesen({ celesi, pajisja: PAJISJA, metoda: 'POST', shtegu: '/leviz/1/sinkronizo', te });
  assert.ok(!k.trupi.includes('Bukë') && !Buffer.from(ngaBase64Url(k.trupi)).toString('latin1').includes('1250'), 'trupi s’lexohet');
  const h = kontrollo(k, { celesi });
  assert.equal(h.ok, true);
  assert.deepEqual(h.te, te);
  assert.equal(h.pajisja, PAJISJA);
  assert.equal(kontrollo(k, { celesi: crypto.randomBytes(32) }).gabim, 'nenshkrimi', 'çelës tjetër');
  // GET pa trup
  const g = S.vulosKerkesen({ celesi, pajisja: PAJISJA, metoda: 'get', shtegu: '/leviz/1/gjendja' });
  assert.equal(g.trupi, '');
  const hg = kontrollo(g, { celesi, metoda: 'GET', shtegu: '/leviz/1/gjendja' });
  assert.equal(hg.ok, true);
  assert.equal(hg.te, undefined);
});

test('kërkesa: koha ±10 min, nonce një herë, çdo pjesë e prekur → refuzim', () => {
  const celesi = crypto.randomBytes(32);
  const tani = Date.now();
  const vulos = (o = {}) => S.vulosKerkesen({ celesi, pajisja: PAJISJA, metoda: 'POST', shtegu: '/leviz/1/sinkronizo', te: { x: 1 }, koha: tani, ...o });
  assert.equal(kontrollo(vulos({ koha: tani - 9 * 60000 }), { celesi, tani }).ok, true, '9 min më parë');
  assert.equal(kontrollo(vulos({ koha: tani - 11 * 60000 }), { celesi, tani }).gabim, 'koha', '11 min më parë');
  assert.equal(kontrollo(vulos({ koha: tani + 11 * 60000 }), { celesi, tani }).gabim, 'koha', '11 min përpara');
  // E njëjta kërkesë dy herë: e dyta refuzohet.
  const pare = new Set();
  const k = vulos();
  assert.equal(kontrollo(k, { celesi, tani, pare }).ok, true);
  assert.equal(kontrollo(k, { celesi, tani, pare }).gabim, 'perseritje');
  // Nonce-i i një kërkese pa nënshkrim të saktë S'shënohet.
  const pare2 = new Set();
  const e = vulos();
  assert.equal(kontrollo(e, { celesi: crypto.randomBytes(32), tani, pare: pare2 }).gabim, 'nenshkrimi');
  assert.equal(pare2.size, 0);
  // Çdo pjesë e prekur.
  const ndrysho = (fn) => { const x = vulos(); const kk = { ...x.kokat }; let t = x.trupi; [t] = [fn(kk, t) ?? t]; return { kokat: kk, trupi: t }; };
  assert.equal(kontrollo(ndrysho((kk) => { kk[S.KOKAT.pajisja] = 'f'.repeat(32); }), { celesi, tani }).gabim, 'nenshkrimi', 'pajisja');
  assert.equal(kontrollo(ndrysho((kk) => { kk[S.KOKAT.koha] = String(tani + 1); }), { celesi, tani }).gabim, 'nenshkrimi', 'koha');
  assert.equal(kontrollo(ndrysho((kk) => { kk[S.KOKAT.nonce] = 'e'.repeat(32); }), { celesi, tani }).gabim, 'nenshkrimi', 'nonce');
  assert.equal(kontrollo(ndrysho((_kk, t) => t.slice(0, -2) + (t.endsWith('AA') ? 'BA' : 'AA')), { celesi, tani }).gabim, 'nenshkrimi', 'trupi');
  assert.equal(kontrollo(vulos(), { celesi, tani, shtegu: '/leviz/1/lidhu' }).gabim, 'nenshkrimi', 'shtegu');
  assert.equal(kontrollo(vulos(), { celesi, tani, metoda: 'PUT' }).gabim, 'nenshkrimi', 'metoda');
  assert.equal(kontrollo(ndrysho((kk) => { kk[S.KOKAT.pajisja] = 'xyz'; }), { celesi, tani }).gabim, 'pajisja');
  assert.equal(kontrollo(ndrysho((kk) => { kk[S.KOKAT.nonce] = '12'; }), { celesi, tani }).gabim, 'nonce');
});

test('kërkesa: trupi i një kërkese tjetër (i nënshkruar) s’hapet në vend të tjetrës', () => {
  // Edhe kur dikush do e nënshkruante saktë (ka çelësin e nënshkrimit, jo të kodimit),
  // AAD-ja e GCM-së e lidh trupin me kërkesën e vet.
  const celesi = crypto.randomBytes(32);
  const a = S.vulosKerkesen({ celesi, pajisja: PAJISJA, metoda: 'POST', shtegu: '/leviz/1/sinkronizo', te: { a: 1 } });
  const b = S.vulosKerkesen({ celesi, pajisja: PAJISJA, metoda: 'POST', shtegu: '/leviz/1/sinkronizo', te: { b: 2 } });
  // Kokat e b-së, trupi i a-së: nënshkrimi s'përputhet.
  assert.equal(kontrollo({ kokat: b.kokat, trupi: a.trupi }, { celesi }).gabim, 'nenshkrimi');
});

test('përgjigja: e lidhur me nonce-in e kërkesës, kodohet, s’zëvendësohet', () => {
  const celesi = crypto.randomBytes(32);
  const nonce = S.nonceIRi();
  const te = { ok: true, permbledhja: { neDispozicion: { gjithsej: 87250 } } };
  const p = S.vulosPergjigjen({ celesi, shtegu: '/leviz/1/sinkronizo', nonceIKerkeses: nonce, te });
  assert.ok(!p.trupi.includes('87250'));
  const hap = (x, o = {}) => S.hapPergjigjen({ merrKoken: (k) => x.kokat[k], celesi, shtegu: '/leviz/1/sinkronizo', nonceIKerkeses: nonce, trupi: x.trupi, ...o });
  assert.deepEqual(hap(p).te, te);
  assert.equal(hap(p, { nonceIKerkeses: S.nonceIRi() }).gabim, 'nenshkrimi', 'përgjigje e një kërkese tjetër');
  assert.equal(hap(p, { celesi: crypto.randomBytes(32) }).gabim, 'nenshkrimi');
  assert.equal(hap(p, { shtegu: '/leviz/1/gjendja' }).gabim, 'nenshkrimi');
  assert.equal(hap({ kokat: {}, trupi: p.trupi }).gabim, 'pa-nenshkrim');
  assert.equal(hap(p, { tani: Date.now() + 11 * 60000 }).gabim, 'koha');
});

test('protokolli, i rillogaritur me node:crypto: dy çelësa të nxjerrë, AAD, nënshkrimi', () => {
  // Specifikimi i shkruar me dorë, pa funksionet e domain-it: po ndryshoi diçka te
  // protokolli, telefoni i lidhur dhe kompjuteri s'flasin më — kjo provë e thotë.
  const celesi = crypto.randomBytes(32);
  const iv = crypto.randomBytes(12);
  const koha = 1764806400000; const nonce = 'ab'.repeat(16);
  const te = { shtesat: [{ shuma: 300 }] };
  const k = S.vulosKerkesen({ celesi, pajisja: PAJISJA, metoda: 'post', shtegu: '/leviz/1/sinkronizo', te, koha, nonce, iv });
  const hmac = (c, m) => crypto.createHmac('sha256', c).update(m).digest();
  const kK = hmac(celesi, 'leviz/kodimi/1');
  const kN = hmac(celesi, 'leviz/nenshkrimi/1');
  assert.notDeepEqual(kK, kN);
  const aad = ['K', 'POST', '/leviz/1/sinkronizo', koha, nonce, PAJISJA].join('\n');
  const c = crypto.createCipheriv('aes-256-gcm', kK, iv); c.setAAD(Buffer.from(aad));
  const pritet = Buffer.concat([iv, c.update(JSON.stringify(te), 'utf8'), c.final(), c.getAuthTag()]).toString('base64url');
  assert.equal(k.trupi, pritet);
  const sha = crypto.createHash('sha256').update(pritet).digest('hex');
  assert.equal(k.kokat[S.KOKAT.nenshkrimi], hmac(kN, aad + '\n' + sha).toString('hex'));
  // Metoda pranohet me çfarëdo shkronjash, nga të dyja anët.
  assert.equal(kontrollo(S.vulosKerkesen({ celesi, pajisja: PAJISJA, metoda: 'get', shtegu: '/leviz/1/gjendja' }), { celesi, metoda: 'get', shtegu: '/leviz/1/gjendja' }).ok, true);
});

test('nonce dhe pajisja: 32 hex, të ndryshëm', () => {
  const a = S.nonceIRi(); const b = S.nonceIRi();
  assert.match(a, /^[0-9a-f]{32}$/);
  assert.notEqual(a, b);
  assert.match(S.pajisjaERe(), /^[0-9a-f]{32}$/);
});
