import test from 'node:test';
import assert from 'node:assert/strict';
import { BIBLIOTEKA, indeksi } from '../perbashket/biblioteka/index.js';
import { MODELET, PAJISJA, MATJET, LLOJET, PAJISJA_E_AB } from '../perbashket/modelet.js';
import { SHABLLONET, arsyejaEPengeses } from '../perbashket/gjeneratori.js';
import { FAZAT } from '../perbashket/shpatulla.js';

const FIGURAT = new Set(['squat', 'lunge', 'pushup', 'plank', 'bridge', 'jack', 'stretch', 'erband', 'row']);

test('id-të janë unike dhe ASCII', () => {
  const ids = BIBLIOTEKA.map((u) => u.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, id);
});

test('çdo ushtrim ka fushat e vlefshme', () => {
  for (const u of BIBLIOTEKA) {
    const m = `«${u.id}»`;
    assert.ok(LLOJET.includes(u.lloji), m);
    assert.ok(MODELET[u.modeli], `${m} modeli ${u.modeli}`);
    assert.ok(MATJET.includes(u.matja), `${m} matja`);
    assert.ok(Number.isInteger(u.shkalla) && u.shkalla >= 1 && u.shkalla <= 10, `${m} shkalla`);
    assert.ok([0, 2, 3, 4].includes(u.shpatulla), `${m} shpatulla ${u.shpatulla}`);
    assert.ok(u.met > 0, `${m} met`);
    assert.ok(typeof u.emri === 'string' && u.emri.length > 2, `${m} emri`);
    assert.ok(Array.isArray(u.muskujt) && u.muskujt.length > 0, `${m} muskujt`);
    for (const p of u.pajisja) assert.ok(PAJISJA[p], `${m} pajisja ${p}`);
    if (u.matja === 'perseritje') assert.ok(u.tempo > 0, `${m} tempo`);
    assert.ok(FIGURAT.has(u.figura), `${m} figura ${u.figura}`);
    if (u.lloji === 'ngrohje') {
      assert.ok([1, 2, 3].includes(u.intensiteti), `${m} intensiteti`);
      assert.ok(Array.isArray(u.per) && u.per.length, `${m} per`);
    }
  }
});

test('butoni «i»: çdo ushtrim ka tekstin e formës', () => {
  for (const u of BIBLIOTEKA) {
    const m = `«${u.id}»`;
    const i = u.info;
    assert.ok(i, `${m} pa info`);
    assert.ok(i.pozicioni?.length >= 1 && i.pozicioni.every((t) => t.length > 5), `${m} pozicioni`);
    assert.ok(i.levizja?.length >= 1 && i.levizja.every((t) => t.length > 5), `${m} lëvizja`);
    assert.ok(typeof i.ndjen === 'string' && i.ndjen.length > 3, `${m} ndjen`);
    if (u.lloji === 'pune' || u.lloji === 'rehab') {
      assert.ok(typeof i.frymemarrja === 'string' && i.frymemarrja.length > 3, `${m} frymëmarrja`);
      assert.ok(i.gabimet?.length >= 1, `${m} gabimet`);
    }
    for (const t of [...i.pozicioni, ...i.levizja, i.ndjen, i.frymemarrja ?? '', ...(i.gabimet ?? []), i.shpatulla ?? '']) {
      assert.doesNotMatch(t, /undefined|TODO|  /, `${m}: «${t}»`);
    }
  }
});

test('AB: çdo ushtrim me litar është kërcim (s\'del me «Pallat»)', () => {
  const litar = BIBLIOTEKA.filter((u) => u.pajisja.includes('litar'));
  assert.ok(litar.length >= 3);
  for (const u of litar) assert.equal(u.kercim, true, u.id);
});

test('ushtrimet e rehabit dhe të shpatullës kanë shënim për shpatullën', () => {
  for (const u of BIBLIOTEKA.filter((x) => x.lloji === 'rehab')) assert.ok(u.info.shpatulla, u.id);
});

test('madhësia: të paktën 120 ushtrime gjithsej', () => {
  assert.ok(BIBLIOTEKA.length >= 120, `vetëm ${BIBLIOTEKA.length}`);
});

test('çdo vend i çdo shablloni ka të paktën një ushtrim me pajisjen e AB-së', () => {
  const o = { pajisja: PAJISJA_E_AB, pallat: false, niveli: 5, shpatulla: null, perjashtuar: [], vetemMeVideo: null };
  for (const [f, sh] of Object.entries(SHABLLONET)) {
    for (const vendi of sh) {
      for (const m of vendi) assert.ok(MODELET[m], `${f}: model i panjohur ${m}`);
      const k = BIBLIOTEKA.filter((u) => u.lloji === 'pune' && vendi.includes(u.modeli) && !arsyejaEPengeses(u, o));
      assert.ok(k.length >= 1, `${f}: vendi ${vendi} bosh`);
    }
  }
});

test('çdo familje ka një shkallë që del e lejuar në Fazën 2 të shpatullës, ose s\'është e krahëve', () => {
  // Kufizimi s'duhet të zbrazë krejt «Krahët»: me Fazën 2 mbeten të paktën 4 ushtrime krahësh.
  const o = { pajisja: PAJISJA_E_AB, pallat: true, niveli: 3, shpatulla: { faza: 2 }, perjashtuar: [], vetemMeVideo: null };
  const k = BIBLIOTEKA.filter((u) => u.lloji === 'pune' && SHABLLONET.krahet.some((v) => v.includes(u.modeli)) && !arsyejaEPengeses(u, o));
  assert.ok(k.length >= 4, k.map((u) => u.id).join(','));
});

test('fazat e shpatullës përdorin vetëm ushtrime që ekzistojnë dhe pajisjen e AB-së', () => {
  const idx = indeksi();
  for (const f of FAZAT) {
    const teGjitha = Object.values(f.ditet).flat();
    for (const d of teGjitha) {
      const u = idx.get(d.id);
      assert.ok(u, `Faza ${f.faza}: mungon ${d.id}`);
      for (const p of u.pajisja) assert.ok(PAJISJA_E_AB.includes(p), `${d.id}: ${p}`);
      assert.ok(!u.kercim, d.id);
      // Faza s'përdor ushtrime që vetë kufizimi i ndalon për atë fazë.
      assert.ok(!u.shpatulla || u.shpatulla <= f.faza, `Faza ${f.faza} përdor ${d.id} (lejohet nga Faza ${u.shpatulla})`);
      assert.ok(d.doza.length >= 1 && d.doza.every((z) => z.seri >= 1 && ((z.sek ?? 0) > 0 || (z.perseritje ?? 0) > 0)), d.id);
      // Me llastik ose me peshën e trupit: asnjë pajisje që AB-ja s'e ka.
      assert.ok(u.pajisja.every((p) => ['llastik-lehte', 'llastik-rende', 'dere', 'mur', 'karrige'].includes(p)), `${d.id}: ${u.pajisja}`);
    }
    if (f.celesi) assert.ok(f.ditet.A.some((d) => d.id === f.celesi), `Faza ${f.faza}: çelësi s'është te dita A`);
  }
});

test('forma e detajuar: çdo ushtrim ka pozicion, lëvizje, gabime me ndreqje, kontroll dhe më lehtë/më vështirë', async () => {
  const { FORMA } = await import('../perbashket/biblioteka/index.js');
  const ids = new Set(BIBLIOTEKA.map((u) => u.id));
  for (const id of Object.keys(FORMA)) assert.ok(ids.has(id), `forma: ${id} s'është te biblioteka`);
  for (const u of BIBLIOTEKA) {
    const i = u.info;
    const pune = u.lloji === 'pune' || u.lloji === 'rehab';
    const min = pune ? 3 : 2;
    assert.ok(FORMA[u.id], `${u.id}: pa formë të detajuar`);
    assert.ok(i.pozicioni?.length >= min, `${u.id}: pozicioni < ${min}`);
    assert.ok(i.levizja?.length >= min, `${u.id}: lëvizja < ${min}`);
    assert.ok(i.gabimet?.length >= min, `${u.id}: gabimet < ${min}`);
    for (const g of i.gabimet) assert.ok(g.includes(' → '), `${u.id}: gabim pa ndreqje: «${g}»`);
    for (const f of ['pse', 'frymemarrja', 'ndjen', 'kontrolli', 'meLehte', 'meVeshtire']) assert.ok(i[f], `${u.id}: mungon ${f}`);
    if (u.pajisja.some((p) => p.startsWith('llastik'))) assert.ok(i.llastiku, `${u.id}: mungon si përdoret llastiku`);
    if (u.kercim) assert.match(i.kontrolli, /[Uu]lja/, `${u.id}: kërcim pa udhëzim për uljen`);
  }
});
