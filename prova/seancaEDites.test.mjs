import test from 'node:test';
import assert from 'node:assert/strict';
import { dita, programiPerSot, teDhenatESeances, rreshtatESeances, kaUshtrimKryesor } from '../perbashket/seancaEDites.js';
import { ecen, mbetenGjithsej, etiketaEHapit, GATI_MS, kontrolliShkurt } from '../perbashket/ecuria.js';
import { seancaEShpatulles } from '../perbashket/shpatulla.js';

const DITA = 86400000;
const sot = new Date(2027, 0, 20, 9).getTime();
const gjendja = { faza: 2, fillimiIPlanit: sot - 16 * DITA };
const seance = (diteMePare, teDhenat) => ({ id: diteMePare, kur: sot - diteMePare * DITA, shpatulla: true, teDhenat: { faza: 2, dita: 'A', ...teDhenat } });

test('dita: java e planit, seanca e fundit, «u bë sot»', () => {
  const d = dita({ gjendja, seancat: [seance(1, { dhimbjaMax: 2 }), { id: 9, kur: sot, shpatulla: false }], sot });
  assert.equal(d.plani.javaEPlanit, 3);
  assert.equal(d.eFundit.id, 1);
  assert.equal(d.sotBere, false);
  assert.ok(d.parashikimi.hapat.length > 0);
  assert.equal(dita({ gjendja, seancat: [{ id: 2, kur: sot - 3600000, shpatulla: true, teDhenat: { faza: 2 } }], sot }).sotBere, true);
});

test('programiPerSot: dhimbja vendos sa e rëndë del seanca', () => {
  const seri = (p) => p.hapat.filter((h) => h.lloji === 'ushtrim').length;
  const normal = programiPerSot({ gjendja, seancat: [], sot, dhimbja: 1 });
  const ule = programiPerSot({ gjendja, seancat: [], sot, dhimbja: 5 });
  const ndalo = programiPerSot({ gjendja, seancat: [], sot, dhimbja: 7 });
  assert.equal(normal.rehab.lehtesim, 0);
  assert.equal(ule.rehab.lehtesim, 1);
  assert.ok(seri(ule) < seri(normal), '4–5 → një seri më pak');
  assert.equal(ndalo.rehab.vetemELehte, true);
  assert.equal(ndalo.rehab.faza, 1, '6+ → vetëm lëvizjet e Fazës 1');
  const pas6 = programiPerSot({ gjendja, seancat: [seance(1, { dhimbjaMax: 6 })], sot, dhimbja: 1 });
  assert.equal(pas6.rehab.faza, 1, '6+ herën e fundit → një fazë mbrapa');
  const mengjes = programiPerSot({ gjendja, seancat: [seance(1, { dhimbjaMax: 2 })], sot, dhimbja: 0, mengjesi: 'me-keq' });
  assert.equal(mengjes.rehab.lehtesim, 1);
  assert.deepEqual(mengjes.rehab.mengjesiPerSeancenEMeparshme, { id: 1, vlera: 'me-keq' });
});

test('teDhenatESeances: dhimbja maksimale dhe ushtrimi kryesor', () => {
  const p = programiPerSot({ gjendja, seancat: [], sot, dhimbja: 1 });
  assert.equal(kaUshtrimKryesor(p), true);
  const t = teDhenatESeances(p, { dhimbjaGjate: 4, mpirjeTe: ['x'] }, { pas: 2, celesi: true, mpirje: true });
  assert.equal(t.dhimbjaMax, 4);
  assert.equal(t.celesiIPlote, true);
  assert.equal(t.mpirje, true);
  const lehte = programiPerSot({ gjendja, seancat: [], sot, dhimbja: 8 });
  assert.equal(teDhenatESeances(lehte, {}, { pas: 3, celesi: true, mpirje: false }).celesiIPlote, false, 'vetëm lëvizje të lehta s\'numërohen');
});

test('rreshtatESeances: një herë secili ushtrim, me dozën', () => {
  const sc = seancaEShpatulles(2, 0, { java: 1 });
  const r = rreshtatESeances(sc);
  assert.equal(new Set(r.map((x) => x.id)).size, r.length);
  assert.ok(r.every((x) => /^\d+ × \d+( s)?( \/ krah)?$/.test(x.doza)), JSON.stringify(r));
});

test('ecen: koha nga ora, edhe pas sfondit', () => {
  const hapat = [{ sek: 30 }, { sek: 15 }, { sek: 30 }];
  assert.deepEqual(ecen(hapat, -1, 1000), { i: -1, kaluar: 1000, mbaroi: false, kapercyer: 0 });
  assert.deepEqual(ecen(hapat, -1, GATI_MS + 2000), { i: 0, kaluar: 2000, mbaroi: false, kapercyer: 0 });
  // 50 s në sfond nga fillimi i hapit 0: kapërcen 30 + 15, mbetet 5 s te i treti.
  assert.deepEqual(ecen(hapat, 0, 50000), { i: 2, kaluar: 5000, mbaroi: false, kapercyer: 2 });
  assert.equal(ecen(hapat, 1, 999999).mbaroi, true);
  assert.equal(mbetenGjithsej(hapat, 0, 10000), 65);
  assert.equal(mbetenGjithsej(hapat, -1, 0), 75);
});

test('etiketa dhe rreshti jeshil', () => {
  const sc = seancaEShpatulles(2, 0, { java: 1 });
  const i = sc.hapat.findIndex((h) => h.lloji === 'ushtrim' && h.seria === 2);
  assert.match(etiketaEHapit(sc.hapat, i), /^Punë · seria 2 \/ \d$/);
  assert.equal(etiketaEHapit(sc.hapat, -1), 'Bëhu gati');
  assert.equal(kontrolliShkurt({ kontrolli: 'Përsëritjet e fundit të vështira, dhimbja ≤ 3.', meVeshtire: 'Llastik më i fortë.' }),
    '2–3 të fundit të vështira, forma e pastër, dhimbja ≤ 3. Shumë e lehtë? Llastik më i fortë.');
  assert.equal(kontrolliShkurt({}), null);
});
