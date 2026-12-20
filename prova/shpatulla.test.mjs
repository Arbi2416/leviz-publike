import test from 'node:test';
import assert from 'node:assert/strict';
import { vendimiIDhimbjes, lehtesimi, seancaEShpatulles, kriteretPerFazen, paralajmerimIMpirjes, planiIDites, dozaPerJaven, FAZAT, JAVET_E_PLANIT } from '../perbashket/shpatulla.js';
import { indeksi } from '../perbashket/biblioteka/index.js';

const DITA = 86400000;
const SOT = new Date(2026, 11, 19, 18, 0).getTime();

test('rregulli i dhimbjes: 0–3 vazhdo · 4–5 ule · 6+ ndalo', () => {
  for (const d of [0, 1, 2, 3]) assert.equal(vendimiIDhimbjes(d), 'vazhdo', d);
  for (const d of [4, 5]) assert.equal(vendimiIDhimbjes(d), 'ule', d);
  for (const d of [6, 7, 10]) assert.equal(vendimiIDhimbjes(d), 'ndalo', d);
  for (const d of [-1, 11, 2.5, '3', null]) assert.throws(() => vendimiIDhimbjes(d), String(d));
});

test('lehtësimi: dhimbje 6+ → hap mbrapa; mëngjes më keq ose dhimbje 4–5 para → një seri më pak', () => {
  assert.equal(lehtesimi(null, null), 0);
  assert.equal(lehtesimi({ dhimbjaMax: 2 }, 'njesoj'), 0);
  assert.equal(lehtesimi({ dhimbjaMax: 5 }, 'njesoj'), 0);
  assert.equal(lehtesimi({ dhimbjaMax: 2 }, 'me-keq'), 1);
  assert.equal(lehtesimi({ dhimbjaMax: 6 }, 'me-mire'), 2);
  assert.equal(lehtesimi(null, null, 4), 1);
  assert.equal(lehtesimi(null, null, 5), 1);
  assert.equal(lehtesimi({ dhimbjaMax: 6 }, null, 4), 2);
  assert.equal(lehtesimi(null, null, 3), 0);
});

const idx = indeksi();
const çdoDitë = function* () {
  for (const f of FAZAT) for (const dita of Object.keys(f.ditet)) for (let java = 1; java <= f.javet[1] - f.javet[0] + 1; java++) yield { f, dita, java };
};

test('plani: 12 javë pa vrima, fazat me radhë', () => {
  assert.equal(JAVET_E_PLANIT, 12);
  let pritet = 1;
  for (const f of FAZAT) { assert.equal(f.javet[0], pritet, `Faza ${f.faza}`); pritet = f.javet[1] + 1; }
  assert.equal(pritet - 1, JAVET_E_PLANIT);
  for (const f of FAZAT.slice(0, 3)) assert.equal(f.ditetMin, (f.javet[1] - f.javet[0] + 1) * 7, `Faza ${f.faza}`);
});

test('çdo ditë e planit: 15–35 min, krahu i djathtë i pari, pushimet e duhura', () => {
  for (const { f, dita, java } of çdoDitë()) {
    const sc = seancaEShpatulles(f.faza, 0, { java, dita });
    const m = `Faza ${f.faza} ${dita} java ${java}`;
    assert.equal(sc.faza, f.faza, m);
    assert.equal(sc.dita, dita, m);
    assert.ok(sc.gjithsej >= 15 * 60 && sc.gjithsej <= 35 * 60, `${m}: ${(sc.gjithsej / 60).toFixed(1)} min`);
    const ushtrime = sc.hapat.filter((h) => h.lloji === 'ushtrim');
    assert.equal(ushtrime.length, f.ditet[dita].reduce((a, x) => a + dozaPerJaven(x, java).seri, 0), m);
    for (const h of ushtrime.filter((x) => x.njeanshem)) assert.equal(h.anaEPare, 'djathte', m);
    for (const h of sc.hapat.filter((x) => x.lloji === 'pushim')) assert.ok([10, 15, f.pushim].includes(h.sek), `${m}: pushim ${h.sek}`);
    assert.equal(sc.gjithsej, sc.hapat.reduce((a, h) => a + h.sek, 0), m);
  }
});

test('gradualisht: brenda fazës, çdo javë ngarkesa s\'bie kurrë dhe në fund është më e madhe', () => {
  const vellimi = (f, dita, java) => f.ditet[dita].reduce((a, x) => {
    const dz = dozaPerJaven(x, java);
    return a + dz.seri * (dz.perseritje ?? dz.sek / 3);
  }, 0);
  for (const f of FAZAT) {
    const n = f.javet[1] - f.javet[0] + 1;
    for (const dita of Object.keys(f.ditet)) {
      for (const x of f.ditet[dita]) {
        for (let j = 2; j <= n; j++) {
          const a = dozaPerJaven(x, j - 1), b = dozaPerJaven(x, j);
          assert.ok(b.seri >= a.seri && (b.perseritje ?? b.sek) >= (a.perseritje ?? a.sek) || b.seri > a.seri, `Faza ${f.faza} ${dita} ${x.id} java ${j}`);
        }
      }
      assert.ok(vellimi(f, dita, n) > vellimi(f, dita, 1), `Faza ${f.faza} ${dita}: s'rritet`);
    }
  }
});

test('më të rënda nga faza në fazë: shkalla mesatare e ushtrimeve të forcimit rritet', () => {
  const shkalla = (f) => {
    const l = Object.values(f.ditet).flat().map((x) => idx.get(x.id)).filter((u) => u.lloji !== 'shtrirje');
    return l.reduce((a, u) => a + u.shkalla, 0) / l.length;
  };
  for (let i = 1; i < FAZAT.length; i++) assert.ok(shkalla(FAZAT[i]) > shkalla(FAZAT[i - 1]), `Faza ${i + 1}`);
});

test('plani i ditës: java, dita A/B me radhë, dita e humbur s\'e prish radhën', () => {
  const nisja = SOT - 40 * DITA;
  assert.deepEqual(
    (({ javaEPlanit, javaNeFaze, dita }) => ({ javaEPlanit, javaNeFaze, dita }))(planiIDites({ fillimiIPlanit: SOT, faza: 1, seancat: [], sot: SOT })),
    { javaEPlanit: 1, javaNeFaze: 1, dita: 'A' });
  const p = planiIDites({ fillimiIPlanit: nisja, faza: 3, seancat: [{ kur: SOT - 10 * DITA, faza: 3, dita: 'A' }, { kur: SOT - 3 * DITA, faza: 3, dita: 'A' }], sot: SOT });
  assert.equal(p.javaEPlanit, 6);
  assert.equal(p.javaNeFaze, 2);
  assert.equal(p.dita, 'B');
  assert.equal(planiIDites({ fillimiIPlanit: nisja, faza: 3, seancat: [{ kur: SOT - DITA, faza: 3, dita: 'B' }], sot: SOT }).dita, 'A');
  // Fazat 1–2 s'kanë ditë B.
  assert.equal(planiIDites({ fillimiIPlanit: nisja, faza: 2, seancat: [{ kur: SOT - DITA, faza: 2, dita: 'A' }], sot: SOT }).dita, 'A');
  assert.equal(planiIDites({ fillimiIPlanit: SOT - 84 * DITA, faza: 4, seancat: [], sot: SOT }).mbaroiPlani, true);
  assert.throws(() => planiIDites({ faza: 5, sot: SOT }));
});

test('lehtësimi 1 heq një seri (kurrë nën 1); lehtësimi 2 kthen ditën A të fazës së mëparshme', () => {
  const n = seancaEShpatulles(2, 0, { java: 3 }), l = seancaEShpatulles(2, 1, { java: 3 }), m = seancaEShpatulles(3, 2, { java: 2, dita: 'B' });
  const seri = (sc, id) => sc.hapat.filter((h) => h.ushtrimi === id).length;
  assert.equal(seri(l, 'rh-jashte-llastik'), seri(n, 'rh-jashte-llastik') - 1);
  assert.equal(seri(l, 'rh-mjekra-brenda'), 1);
  assert.equal(m.faza, 2);
  assert.equal(m.dita, 'A');
  assert.equal(m.java, 3);
  assert.equal(seancaEShpatulles(1, 2).faza, 1);
  assert.throws(() => seancaEShpatulles(5));
});

const seanca = (ditePara, o = {}) => ({ kur: SOT - ditePara * DITA, faza: 2, dhimbjaMax: 1, mengjesi: 'njesoj', celesiIPlote: true, ...o });

test('kriteret për Fazën 3: të katra duhen (3 javë në Fazën 2); kalimi s\'bëhet kurrë vetë', () => {
  const mire = [seanca(23), seanca(10), seanca(6), seanca(4), seanca(2)];
  assert.equal(kriteretPerFazen(2, mire, SOT).gati, true);

  const pakDite = [seanca(19), seanca(10), seanca(6), seanca(4), seanca(2)];
  assert.equal(kriteretPerFazen(2, pakDite, SOT).gati, false, '<21 ditë');

  const dhimbje = [seanca(23), seanca(10), seanca(6, { dhimbjaMax: 3 }), seanca(4), seanca(2)];
  assert.equal(kriteretPerFazen(2, dhimbje, SOT).gati, false, 'dhimbje 3');

  const kater = [seanca(23), seanca(10), seanca(2)];
  assert.equal(kriteretPerFazen(2, kater, SOT).gati, false, 'vetëm 3 seanca');

  const celesi = [seanca(23), seanca(10), seanca(6), seanca(4), seanca(2, { celesiIPlote: false })];
  assert.equal(kriteretPerFazen(2, celesi, SOT).gati, false, 'ushtrimi kryesor');

  const mengjes = [seanca(23), seanca(10), seanca(6, { mengjesi: 'me-keq' }), seanca(4), seanca(2)];
  assert.equal(kriteretPerFazen(2, mengjes, SOT).gati, false, 'mëngjes më keq');

  const r = kriteretPerFazen(2, mire, SOT);
  assert.equal(r.kriteret.length, 4);
  assert.equal(kriteretPerFazen(4, mire, SOT).gati, false);
  // Seancat e fazave të tjera s'numërohen.
  assert.equal(kriteretPerFazen(2, mire.map((s) => ({ ...s, faza: 1 })), SOT).gati, false);
});

test('mpirja: e vetmuar → asgjë; 2 nga 3 → kujto fizioterapistin; me dhimbje 6+ → ndalo forcimin', () => {
  assert.equal(paralajmerimIMpirjes([seanca(1, { mpirje: true }), seanca(3), seanca(5)]), null);
  assert.equal(paralajmerimIMpirjes([seanca(1, { mpirje: true }), seanca(3, { mpirje: true }), seanca(5)]).lloji, 'mpirje-perseritet');
  assert.equal(paralajmerimIMpirjes([seanca(1, { mpirje: true, dhimbjaMax: 6 })]).lloji, 'mpirje-dhimbje');
  // Vetëm 3 të fundit numërohen.
  assert.equal(paralajmerimIMpirjes([seanca(1), seanca(2), seanca(3), seanca(9, { mpirje: true }), seanca(10, { mpirje: true })]), null);
});

test('forma: çdo ushtrim i planit të shpatullës ka shpjegim të detajuar', async () => {
  const { default: FORMA } = await import('../perbashket/biblioteka/forma.js');
  const idx = indeksi();
  for (const id of Object.keys(FORMA)) assert.ok(idx.has(id), `forma.js: ${id} s'është te biblioteka`);
  const ids = [...new Set(FAZAT.flatMap((f) => Object.values(f.ditet).flat().map((x) => x.id)))];
  for (const id of ids) {
    const u = idx.get(id);
    const i = u.info;
    assert.ok(FORMA[id], `${id}: mungon te forma.js`);
    assert.ok(i.pozicioni.length >= 3, `${id}: pozicioni < 3 hapa`);
    assert.ok(i.levizja.length >= 3, `${id}: lëvizja < 3 hapa`);
    assert.ok(i.gabimet.length >= 3, `${id}: gabimet < 3`);
    for (const g of i.gabimet) assert.ok(g.includes('→'), `${id}: gabimi pa ndreqje: «${g}»`);
    for (const f of ['pse', 'frymemarrja', 'ndjen', 'kontrolli', 'meLehte', 'meVeshtire']) assert.ok(i[f], `${id}: mungon ${f}`);
    if (u.pajisja.some((p) => p.startsWith('llastik'))) assert.ok(i.llastiku, `${id}: mungon llastiku`);
    if (u.lloji === 'rehab') assert.ok(i.shpatulla, `${id}: humbi teksti i shpatullës`);
  }
});
