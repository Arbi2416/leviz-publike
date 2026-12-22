import test from 'node:test';
import assert from 'node:assert/strict';
import { programIRi, rreshtIRi, kohet, siProgram, pershtate, pastro, ngaGjeneratori, sekEReshtit, NGROHJA_SEK, SHTRIRJA_SEK } from '../perbashket/programetEMia.js';
import { ndertoProgramin, meLehte } from '../perbashket/gjeneratori.js';
import { indeksi } from '../perbashket/biblioteka/index.js';

const idx = indeksi();
// Shembulli i mokapit C: «Mëngjesi im».
const mengjesi = () => ({
  ...programIRi('Mëngjesi im'), rrathe: 3, pushimRrethi: 90,
  ushtrimet: [
    { ushtrimi: 'squat', perseritje: 15, pushim: 30 },
    { ushtrimi: 'shtytje-gjunje', perseritje: 10, pushim: 45 },
    { ushtrimi: 'dips-karrige', perseritje: 12, pushim: 45 },
    { ushtrimi: 'darrasa', sek: 40, pushim: 20 },
    { ushtrimi: 'ura', perseritje: 15, pushim: 30 },
  ],
});

test('koha: pushimi pas ushtrimit të fundit të rrethit s\'numërohet; mes rrathëve po', () => {
  const p = mengjesi();
  const k = kohet(p);
  const pune = p.ushtrimet.reduce((a, r) => a + sekEReshtit(r, idx.get(r.ushtrimi)), 0);
  assert.equal(k.pushimeNeRreth, 30 + 45 + 45 + 20);
  assert.equal(k.puna, 3 * (pune + 140) + 2 * 90);
  assert.equal(k.gjithsej, k.puna + NGROHJA_SEK + SHTRIRJA_SEK);
  assert.equal(kohet({ ...p, ngrohja: false, shtrirja: false }).gjithsej, k.puna);
  assert.equal(kohet(programIRi()).gjithsej, 0);
});

test('«pushim njësoj» mbulon pushimet e veçanta', () => {
  const p = { ...mengjesi(), pushimNjesoj: 15 };
  assert.equal(kohet(p).pushimeNeRreth, 4 * 15);
});

test('ushtrimet me një anë: sasia për çdo anë, koha për të dyja + 5 s', () => {
  const u = idx.get('lunge-mbrapa');
  assert.ok(u.njeanshem);
  assert.equal(sekEReshtit({ ushtrimi: u.id, perseritje: 8 }, u), Math.ceil((8 * u.tempo * 2 + 5) / 5) * 5);
  assert.equal(sekEReshtit({ ushtrimi: 'darrasa-anash', sek: 30 }, idx.get('darrasa-anash')), 65);
});

test('si program: hapat dalin me radhën e AB-së, me pushimet e tij, dhe koha përputhet', () => {
  const p = mengjesi();
  const pr = siProgram(p, { fara: 1 });
  assert.equal(pr.gjithsej, kohet(p).gjithsej);
  const puna = pr.hapat.filter((h) => h.pjesa === 'puna');
  const ushtrime = puna.filter((h) => h.lloji === 'ushtrim').map((h) => h.ushtrimi);
  assert.deepEqual(ushtrime, [1, 2, 3].flatMap(() => p.ushtrimet.map((r) => r.ushtrimi)));
  const pushimet = puna.filter((h) => h.lloji === 'pushim').map((h) => h.sek);
  assert.deepEqual(pushimet.slice(0, 5), [30, 45, 45, 20, 90]);
  assert.equal(pr.hapat[0].pjesa, 'ngrohja');
  // «Më lehtë» te lojtari punon edhe për programet e AB-së.
  const lehte = meLehte(pr, 'shtytje-gjunje');
  assert.ok(lehte && lehte.ri !== 'shtytje-gjunje');
  assert.equal(pr.hapat[pr.hapat.length - 1].pjesa, 'shtrirja');
  // «Pallat»: as ngrohja s'ka kërcime.
  const pp = siProgram(p, { pallat: true, fara: 2 });
  for (const h of pp.hapat.filter((x) => x.pjesa === 'ngrohja' && x.lloji === 'ushtrim')) assert.equal(idx.get(h.ushtrimi).kercim, false);
});

test('«Përshtate te N min»: afër synimit, radha dhe pushimet të paprekura', () => {
  for (const min of [10, 15, 20, 25, 30, 45]) {
    const p = mengjesi();
    const q = pershtate(p, min);
    const t = kohet(q).gjithsej;
    assert.ok(Math.abs(t - min * 60) <= 90, `${min} min → ${t} s`);
    assert.deepEqual(q.ushtrimet.map((r) => r.ushtrimi), p.ushtrimet.map((r) => r.ushtrimi));
    assert.deepEqual(q.ushtrimet.map((r) => r.pushim), p.ushtrimet.map((r) => r.pushim));
    assert.equal(q.pushimRrethi, p.pushimRrethi);
  }
  // Pa ushtrime: s'ndryshon asgjë.
  assert.deepEqual(pershtate(programIRi(), 20), programIRi());
});

test('pastro: vlerat jashtë kufijve dhe ushtrimet që s\'ekzistojnë', () => {
  const p = pastro({ ...programIRi(''), rrathe: 99, pushimRrethi: -5, ushtrimet: [{ ushtrimi: 'squat', perseritje: 0, pushim: 9999 }, { ushtrimi: 'nuk-ekziston', sek: 30 }] });
  assert.equal(p.rrathe, 10);
  assert.equal(p.pushimRrethi, 0);
  assert.equal(p.ushtrimet.length, 1);
  assert.equal(p.ushtrimet[0].perseritje, 1);
  assert.equal(p.ushtrimet[0].pushim, 300);
  assert.equal(p.emri, 'Programi im');
});

test('rreshti i ri dhe «Ruaje te Të mitë» nga gjeneratori', () => {
  assert.deepEqual(rreshtIRi(idx.get('squat')), { ushtrimi: 'squat', perseritje: 12, pushim: 30 });
  assert.deepEqual(rreshtIRi(idx.get('darrasa'), 20), { ushtrimi: 'darrasa', sek: 30, pushim: 20 });
  const g = ndertoProgramin({ fokusi: 'kembet', niveli: 3, minutat: 30, formati: 'rrathe', fara: 1 });
  const p = ngaGjeneratori(g, 'Këmbët e mia');
  assert.equal(p.rrathe, g.pershkrimi.rrathe);
  assert.deepEqual(p.ushtrimet.map((r) => r.ushtrimi), g.ushtrimet);
  assert.ok(p.ushtrimet.every((r) => r.pushim === g.pershkrimi.pushim));
  assert.ok(Math.abs(kohet({ ...p, ngrohja: false, shtrirja: false }).puna - g.pjeset.puna) <= 120);
});
