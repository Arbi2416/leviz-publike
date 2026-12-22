import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ndertoProgramin, ndaMinutat, nderro, meLehte, meVeshtire, idteEHapave, SHABLLONET, FORMATET, shuma,
} from '../perbashket/gjeneratori.js';
import { BIBLIOTEKA, indeksi, normalizo } from '../perbashket/biblioteka/index.js';

const idx = indeksi();
const FOKUSET = [...Object.keys(SHABLLONET), 'levizshmeri'];
const MINUTAT = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60];
const FARAT = [1, 2, 3];

/** Të gjitha ushtrimet e programit, edhe brenda blloqeve dhe te ngrohja/shtrirja. */
const teGjitha = (p) => idteEHapave(p.hapat).map((id) => idx.get(id));
const punaRradha = (p) => p.hapat.filter((h) => h.pjesa === 'puna' && h.lloji === 'ushtrim').map((h) => idx.get(h.ushtrimi));

function* rrjeta(shtese = {}) {
  for (const fokusi of FOKUSET) {
    const formatet = fokusi === 'levizshmeri' ? ['auto'] : FORMATET;
    for (const formati of formatet) for (let niveli = 1; niveli <= 5; niveli++) for (const minutat of MINUTAT) for (const fara of FARAT) {
      yield { fokusi, formati, niveli, minutat, fara, ...shtese };
    }
  }
}

test('ndarja e minutave: shembulli i analizës (30 min → 3:30 / 23:30 / 3:00)', () => {
  assert.deepEqual(ndaMinutat(30), { ngrohja: 210, puna: 1410, shtrirja: 180 });
  assert.deepEqual(ndaMinutat(5), { ngrohja: 60, puna: 180, shtrirja: 60 });
  assert.deepEqual(ndaMinutat(60), { ngrohja: 420, puna: 2820, shtrirja: 360 });
  assert.deepEqual(ndaMinutat(10), { ngrohja: 120, puna: 390, shtrirja: 90 });
  assert.deepEqual(ndaMinutat(20, false), { ngrohja: 0, puna: 1200, shtrirja: 0 });
});

test('shembulli i analizës: Këmbët · 3 · 30 min · rrathë = 4 × 5 · 45/20 → 30:00', () => {
  const p = ndertoProgramin({ fokusi: 'kembet', niveli: 3, minutat: 30, formati: 'rrathe', fara: 1 });
  assert.equal(p.pershkrimi.rrathe, 4);
  assert.equal(p.pershkrimi.ushtrime, 5);
  assert.equal(p.pershkrimi.pune, 45);
  assert.equal(p.pershkrimi.pushim, 20);
  assert.deepEqual(p.pjeset, { ngrohja: 210, puna: 1400, shtrirja: 190 });
  assert.equal(p.gjithsej, 1800);
});

test('koha: çdo fokus × format × nivel × minutë × farë del SAKTË sa minutat', () => {
  let n = 0;
  for (const h of rrjeta()) {
    const p = ndertoProgramin(h);
    const m = JSON.stringify(h);
    assert.equal(p.gjithsej, h.minutat * 60, m);
    assert.equal(shuma(p.hapat), p.gjithsej, m);
    assert.equal(p.pjeset.ngrohja + p.pjeset.puna + p.pjeset.shtrirja, p.gjithsej, m);
    for (const x of p.hapat) {
      assert.ok(Number.isInteger(x.sek) && x.sek > 0, `${m} hap ${JSON.stringify(x)}`);
      if (x.lloji === 'ushtrim') assert.ok(x.sek >= 10, `${m} hap shumë i shkurtër ${JSON.stringify(x)}`);
    }
    assert.ok(p.ushtrimet.length >= 1, m);
    // Koha e mbetur s'e fryn shtrirjen: shumë-shumë një finale / një seri më shumë.
    assert.ok(p.pjeset.shtrirja <= ndaMinutat(h.minutat).shtrirja + 150, `${m} shtrirja ${p.pjeset.shtrirja}`);
    n++;
  }
  assert.ok(n > 5000, `vetëm ${n} programe`);
});

test('koha pa ngrohje/shtrirje: brenda 35 s, kurrë mbi', () => {
  for (const h of rrjeta({ ngrohjaShtrirja: false })) {
    if (h.fara !== 1) continue;
    const p = ndertoProgramin(h);
    const T = h.minutat * 60;
    assert.ok(p.gjithsej <= T && p.gjithsej >= T - 35, `${JSON.stringify(h)} → ${p.gjithsej}`);
  }
});

test('«Pallat»: asnjë kërcim, asnjë litar — as te ngrohja, as brenda blloqeve', () => {
  for (const h of rrjeta({ pallat: true })) {
    if (h.fara !== 1) continue;
    const p = ndertoProgramin(h);
    for (const u of teGjitha(p)) {
      assert.equal(u.kercim, false, `${JSON.stringify(h)}: ${u.id}`);
      assert.ok(!u.pajisja.includes('litar'), `${JSON.stringify(h)}: ${u.id}`);
    }
  }
});

test('pa «Pallat» dhe niveli ≥ 3, kardioja përdor edhe litarin', () => {
  let litar = 0;
  for (const fara of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const p = ndertoProgramin({ fokusi: 'kardio', niveli: 4, minutat: 30, fara });
    litar += teGjitha(p).filter((u) => u.pajisja.includes('litar')).length;
  }
  assert.ok(litar > 0);
});

test('niveli 1–2: asnjë kërcim te puna', () => {
  for (const h of rrjeta()) {
    if (h.niveli > 2 || h.fara !== 1) continue;
    const p = ndertoProgramin(h);
    for (const u of teGjitha(p)) if (u.lloji === 'pune') assert.equal(u.kercim, false, `${JSON.stringify(h)}: ${u.id}`);
  }
});

test('pajisja: pa asgjë → asnjë ushtrim që kërkon pajisje', () => {
  for (const h of rrjeta({ pajisja: [] })) {
    if (h.fara !== 2 || h.minutat % 15) continue;
    const p = ndertoProgramin(h);
    for (const u of teGjitha(p)) assert.equal(u.pajisja.length, 0, `${JSON.stringify(h)}: ${u.id}`);
  }
});

test('shpatulla: Faza f → asnjë ushtrim i lejuar vetëm nga një fazë më e lartë', () => {
  for (const faza of [1, 2, 3]) {
    for (const h of rrjeta({ shpatulla: { faza } })) {
      if (h.fara !== 3 || h.minutat % 15) continue;
      const p = ndertoProgramin(h);
      for (const u of teGjitha(p)) assert.ok(!u.shpatulla || u.shpatulla <= faza, `${JSON.stringify(h)}: ${u.id} (${u.shpatulla})`);
    }
  }
});

test('shpatulla: «hequr» numëron sa u hoqën; Faza 4 s\'heq asgjë', () => {
  const p = ndertoProgramin({ fokusi: 'krahet', niveli: 3, minutat: 30, shpatulla: { faza: 2 }, fara: 1 });
  const pritur = BIBLIOTEKA.filter((u) => u.lloji === 'pune' && SHABLLONET.krahet.some((v) => v.includes(u.modeli)) && u.shpatulla > 2).length;
  assert.equal(p.hequr.shpatulla, pritur);
  assert.ok(pritur >= 6);
  assert.equal(ndertoProgramin({ fokusi: 'krahet', niveli: 3, minutat: 30, shpatulla: { faza: 4 }, fara: 1 }).hequr.shpatulla, 0);
});

test('«Pallat» te Këmbët heq saktë 3 kërcimet', () => {
  const p = ndertoProgramin({ fokusi: 'kembet', niveli: 4, minutat: 30, pallat: true, fara: 1 });
  assert.equal(p.hequr.pallat, 3); // lunge-kercim, skater, squat-kercim
});

test('e njëjta farë → i njëjti program; farë tjetër → program tjetër', () => {
  const a = ndertoProgramin({ fokusi: 'mix', niveli: 3, minutat: 30, fara: 42 });
  const b = ndertoProgramin({ fokusi: 'mix', niveli: 3, minutat: 30, fara: 42 });
  assert.deepEqual(a, b);
  const te = new Set();
  for (let f = 0; f < 10; f++) te.add(ndertoProgramin({ fokusi: 'mix', niveli: 3, minutat: 30, fara: f }).ushtrimet.join(','));
  assert.ok(te.size >= 5, `vetëm ${te.size} programe të ndryshme nga 10 fara`);
});

test('rrathët: e njëjta familje s\'përsëritet kur ka zgjedhje', () => {
  for (const fokusi of Object.keys(SHABLLONET)) {
    for (let fara = 1; fara <= 5; fara++) {
      const p = ndertoProgramin({ fokusi, niveli: 3, minutat: 30, formati: 'rrathe', fara });
      const fam = p.ushtrimet.map((id) => idx.get(id).familja);
      assert.equal(new Set(fam).size, fam.length, `${fokusi}/${fara}: ${fam}`);
    }
  }
});

test('rrathët: kërcimet kurrë të parat dhe kurrë dy rresht', () => {
  for (const fokusi of ['kardio', 'kembet', 'mix', 'funksional']) {
    for (let fara = 1; fara <= 15; fara++) {
      const p = ndertoProgramin({ fokusi, niveli: 5, minutat: 30, formati: 'rrathe', fara });
      const r = punaRradha(p).filter((_, i, a) => i < p.pershkrimi.ushtrime);
      if (r.some((u) => !u.kercim)) assert.equal(r[0].kercim, false, `${fokusi}/${fara}: ${r.map((u) => u.id)}`);
      assert.ok(r.filter((u) => u.kercim).length <= Math.floor(r.length / 2), `${fokusi}/${fara}: shumë kërcime ${r.map((u) => u.id)}`);
      for (let i = 1; i < r.length; i++) assert.ok(!(r[i].kercim && r[i - 1].kercim), `${fokusi}/${fara}: ${r.map((u) => u.id)}`);
    }
  }
});

test('Mix: alternon poshtë → sipër → trung → kardio', () => {
  const p = ndertoProgramin({ fokusi: 'mix', niveli: 3, minutat: 30, formati: 'rrathe', fara: 9 });
  const m = p.ushtrimet.slice(0, 4).map((id) => idx.get(id).modeli);
  assert.ok(['squat', 'lunge'].includes(m[0]), m);
  assert.equal(m[1], 'shtytje-h');
  assert.ok(['kunder-shtrirjes', 'anash-trung'].includes(m[2]), m);
  assert.ok(['kardio', 'kercim-kembe'].includes(m[3]), m);
});

test('larmia: ushtrimet e 2 seancave të fundit dalin më rrallë', () => {
  let pa = 0, me = 0;
  for (let fara = 0; fara < 60; fara++) {
    const baza = ndertoProgramin({ fokusi: 'kembet', niveli: 3, minutat: 30, formati: 'rrathe', fara: 1000 + fara });
    const historia = [{ kur: 1, ushtrimet: baza.ushtrimet }, { kur: 2, ushtrimet: [] }];
    const a = ndertoProgramin({ fokusi: 'kembet', niveli: 3, minutat: 30, formati: 'rrathe', fara });
    const b = ndertoProgramin({ fokusi: 'kembet', niveli: 3, minutat: 30, formati: 'rrathe', fara, historia });
    pa += a.ushtrimet.filter((id) => baza.ushtrimet.includes(id)).length;
    me += b.ushtrimet.filter((id) => baza.ushtrimet.includes(id)).length;
  }
  assert.ok(me < pa * 0.7, `me histori ${me}, pa ${pa}`);
});

test('zhvendosja e familjes e ngre shkallën e zgjedhur', () => {
  let pa = 0, me = 0;
  for (let fara = 0; fara < 40; fara++) {
    const squat = (p) => p.ushtrimet.map((id) => idx.get(id)).find((u) => u.familja === 'squat');
    const a = squat(ndertoProgramin({ fokusi: 'kembet', niveli: 2, minutat: 30, formati: 'rrathe', fara }));
    const b = squat(ndertoProgramin({ fokusi: 'kembet', niveli: 2, minutat: 30, formati: 'rrathe', fara, zhvendosjet: { squat: 3 } }));
    pa += a ? a.shkalla : 0;
    me += b ? b.shkalla : 0;
  }
  assert.ok(me > pa + 40, `me ${me}, pa ${pa}`);
});

test('përsëritjet personale hyjnë te seritë', () => {
  const a = ndertoProgramin({ fokusi: 'kembet', niveli: 3, minutat: 30, fara: 5 });
  const id = a.hapat.find((h) => h.perseritje !== undefined && h.pjesa === 'puna').ushtrimi;
  const b = ndertoProgramin({ fokusi: 'kembet', niveli: 3, minutat: 30, fara: 5, perseritjet: { [id]: 2 } });
  const pa = a.hapat.find((h) => h.ushtrimi === id && h.perseritje !== undefined).perseritje;
  const me = b.hapat.find((h) => h.ushtrimi === id && h.perseritje !== undefined).perseritje;
  assert.equal(me, pa + 2);
});

test('përjashtimet dhe «vetëm videot e mia» respektohen', () => {
  const p = ndertoProgramin({ fokusi: 'kembet', niveli: 3, minutat: 20, perjashtuar: ['squat', 'squat-tempo', 'squat-pauze'], fara: 1 });
  for (const id of ['squat', 'squat-tempo', 'squat-pauze']) assert.ok(!p.ushtrimet.includes(id));
  const video = ['squat', 'lunge-mbrapa', 'ura', 'ulje-pas-murit'];
  const v = ndertoProgramin({ fokusi: 'kembet', niveli: 3, minutat: 20, vetemMeVideo: video, fara: 1 });
  for (const id of v.ushtrimet) assert.ok(video.includes(id), id);
});

test('ushtrimet e AB-së (burimi «imi») hyjnë te gjeneratori', () => {
  const imi = normalizo({ id: 'imi-dips-video', emri: 'Dips (videoja ime)', burimi: 'imi', modeli: 'triceps', familja: 'imi-dips', shkalla: 4,
    muskujt: ['tricepsi'], pajisja: ['karrige'], matja: 'perseritje', tempo: 3, met: 4, figura: 'pushup',
    info: { pozicioni: ['Nga videoja ime.'], levizja: ['Si në video.'], ndjen: 'Tricepsi.', frymemarrja: 'E lirë.', gabimet: ['—'] } });
  const p = ndertoProgramin({ fokusi: 'krahet', niveli: 3, minutat: 20, vetemMeVideo: ['imi-dips-video', 'shtytje', 'terheqje-llastik'], fara: 1 }, [...BIBLIOTEKA, imi]);
  assert.ok(p.ushtrimet.includes('imi-dips-video'));
});

test('ngrohja ngjitet nga e qeta te e gjalla; shtrirja synon muskujt e punuar', () => {
  for (let fara = 1; fara <= 10; fara++) {
    const p = ndertoProgramin({ fokusi: 'kembet', niveli: 3, minutat: 40, fara });
    const ng = p.hapat.filter((h) => h.pjesa === 'ngrohja' && h.lloji === 'ushtrim').map((h) => idx.get(h.ushtrimi).intensiteti);
    for (let i = 1; i < ng.length; i++) assert.ok(ng[i] >= ng[i - 1], ng);
    const muskujt = new Set(p.ushtrimet.flatMap((id) => idx.get(id).muskujt));
    const sh = p.hapat.filter((h) => h.pjesa === 'shtrirja' && h.lloji === 'ushtrim').map((h) => idx.get(h.ushtrimi));
    assert.ok(sh[0].muskujt.some((m) => muskujt.has(m)), sh[0].id);
  }
});

test('Funksional: AMRAP me minuta të plota, për kohë me raunde, EMOM 60 s', () => {
  const a = ndertoProgramin({ fokusi: 'funksional', niveli: 3, minutat: 30, formati: 'amrap', fara: 1 });
  const bl = a.hapat.filter((h) => h.lloji === 'blloku');
  assert.equal(bl.length, 2); // 30 min → puna > 20 min → dy blloqe
  for (const b of bl) {
    assert.equal(b.menyra, 'amrap');
    assert.equal(b.sek % 60, 0);
    assert.ok(b.ushtrimet.length >= 3);
    assert.ok(b.rratheVleresim >= 1);
    for (const r of b.ushtrimet) assert.ok((r.perseritje ?? 0) >= 3 || (r.puneSek ?? 0) >= 20, JSON.stringify(r));
  }
  const k = ndertoProgramin({ fokusi: 'funksional', niveli: 3, minutat: 20, formati: 'perkohe', fara: 1 });
  const b = k.hapat.find((h) => h.lloji === 'blloku');
  assert.equal(b.menyra, 'perkohe');
  assert.ok(b.rrathe >= 1);
  const e = ndertoProgramin({ fokusi: 'funksional', niveli: 3, minutat: 20, formati: 'emom', fara: 1 });
  for (const h of e.hapat.filter((x) => x.emom)) assert.equal(h.sek, 60);
  // «Auto» zgjedh njërin nga tre formatet sipas farës.
  const te = new Set([0, 1, 2].map((f) => ndertoProgramin({ fokusi: 'funksional', niveli: 3, minutat: 20, fara: f }).formati));
  assert.deepEqual([...te].sort(), ['amrap', 'emom', 'perkohe']);
});

test('«Ndërro»: i njëjti model, i lejuar, jo një që është tashmë; koha s\'ndryshon te rrathët', () => {
  const p = ndertoProgramin({ fokusi: 'kembet', niveli: 3, minutat: 30, formati: 'rrathe', pallat: true, fara: 3 });
  for (const id of p.ushtrimet) {
    const r = nderro(p, id);
    if (!r) continue;
    const u = idx.get(id), ri = idx.get(r.ri);
    assert.equal(ri.modeli, u.modeli);
    assert.ok(!p.ushtrimet.includes(r.ri));
    assert.equal(ri.kercim, false, 'Pallat-i mbetet');
    assert.equal(r.program.gjithsej, p.gjithsej);
    assert.ok(!r.program.ushtrimet.includes(id));
  }
});

test('«Më lehtë / Më vështirë»: e njëjta familje, një shkallë poshtë/lart; fundi → null', () => {
  const p = ndertoProgramin({ fokusi: 'kembet', niveli: 3, minutat: 30, formati: 'rrathe', fara: 1, perjashtuar: [] });
  const squat = p.ushtrimet.find((id) => idx.get(id).familja === 'squat');
  const l = meLehte(p, squat), v = meVeshtire(p, squat);
  assert.ok(idx.get(l.ri).shkalla < idx.get(squat).shkalla);
  assert.ok(idx.get(v.ri).shkalla > idx.get(squat).shkalla);
  assert.equal(idx.get(l.ri).familja, 'squat');
  const poshte = { ...p, ushtrimet: ['ulje-ne-karrige'], hapat: [{ lloji: 'ushtrim', pjesa: 'puna', ushtrimi: 'ulje-ne-karrige', sek: 40 }] };
  assert.equal(meLehte(poshte, 'ulje-ne-karrige'), null);
  const lart = { ...p, ushtrimet: ['pistol'], hapat: [{ lloji: 'ushtrim', pjesa: 'puna', ushtrimi: 'pistol', sek: 40 }] };
  assert.equal(meVeshtire(lart, 'pistol'), null);
});

test('«Më vështirë» nuk kalon kufirin e shpatullës', () => {
  const p = ndertoProgramin({ fokusi: 'krahet', niveli: 2, minutat: 20, shpatulla: { faza: 2 }, fara: 1 });
  const prog = { ...p, ushtrimet: ['shtytje-karrige'], hapat: [{ lloji: 'ushtrim', pjesa: 'puna', ushtrimi: 'shtytje-karrige', sek: 40 }] };
  assert.equal(meVeshtire(prog, 'shtytje-karrige'), null); // shtytja në gjunjë lejohet vetëm nga Faza 3
});

test('hyrjet e gabuara refuzohen', () => {
  assert.throws(() => ndertoProgramin({ fokusi: 'kot' }));
  assert.throws(() => ndertoProgramin({ niveli: 6 }));
  assert.throws(() => ndertoProgramin({ niveli: 2.5 }));
  assert.throws(() => ndertoProgramin({ minutat: 4 }));
  assert.throws(() => ndertoProgramin({ minutat: 61 }));
  assert.throws(() => ndertoProgramin({ formati: 'crossfit' }));
  assert.throws(() => ndertoProgramin({ shpatulla: { faza: 5 } }));
});
