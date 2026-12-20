import test from 'node:test';
import assert from 'node:assert/strict';
import { TE_GATSHMET, hyrjaEShabllonit, minutatEShabllonit, etiketat } from '../perbashket/teGatshmet.js';
import { ndertoProgramin } from '../perbashket/gjeneratori.js';
import { indeksi } from '../perbashket/biblioteka/index.js';
import { NIVELI_I_KERCIMEVE } from '../perbashket/modelet.js';

const IDX = indeksi();
const ushtrimetEHapave = (p) => p.hapat.flatMap((h) => (h.lloji === 'blloku' ? h.ushtrimet.map((r) => r.ushtrimi) : h.lloji === 'ushtrim' ? [h.ushtrimi] : []));

test('12 shabllone, të ndryshëm, me minuta brenda 5–60', () => {
  assert.equal(TE_GATSHMET.length, 12);
  assert.equal(new Set(TE_GATSHMET.map((s) => s.id)).size, 12);
  for (const s of TE_GATSHMET) {
    const [min, max, prop] = s.minutat;
    assert.ok(min >= 5 && max <= 60 && min <= prop && prop <= max, s.id);
    assert.ok(etiketat(s).length >= 2);
    assert.ok(!/crossfit/i.test(JSON.stringify(s)), 'emri i markës s\'përdoret');
  }
});

test('çdo shabllon × nivel × minutë: koha saktë, kufijtë respektohen', () => {
  for (const s of TE_GATSHMET) {
    for (let niveli = 1; niveli <= 5; niveli++) {
      for (const minutat of minutatEShabllonit(s)) {
        for (const [fara, shpatulla, pallat] of [[1, 0, false], [2, 1, false], [3, 2, true]]) {
          const p = ndertoProgramin(hyrjaEShabllonit(s, { niveli, minutat, fara, shpatulla, pallat }));
          const m = `${s.id} n${niveli} ${minutat}min f${fara}`;
          assert.equal(p.gjithsej, minutat * 60, `${m}: koha`);
          const ids = ushtrimetEHapave(p);
          assert.ok(ids.length > 0, m);
          for (const id of ids) {
            const u = IDX.get(id);
            if (s.paKercime || pallat) assert.ok(!u.kercim, `${m}: kërcim ${id}`);
            if (u.lloji === 'pune' && u.kercim) assert.ok(niveli >= NIVELI_I_KERCIMEVE, `${m}: kërcim nën nivelin 3`);
            if (shpatulla && u.shpatulla) assert.ok(u.shpatulla <= shpatulla, `${m}: shpatulla ${id}`);
          }
        }
      }
    }
  }
});

test('«Rrethi i shpejtë»: 12 ushtrime, 30 s punë / 10 s pushim', () => {
  const s = TE_GATSHMET.find((x) => x.id === 'rrethi-shpejte');
  for (const niveli of [1, 3, 5]) {
    const p = ndertoProgramin(hyrjaEShabllonit(s, { niveli, minutat: 20, fara: 7 }));
    assert.equal(p.formati, 'rrathe');
    assert.equal(p.pershkrimi.ushtrime, 12, `niveli ${niveli}`);
    assert.equal(p.pershkrimi.pune, 30);
    assert.equal(p.pershkrimi.pushim, 10);
    const pune = p.hapat.filter((h) => h.pjesa === 'puna' && h.lloji === 'ushtrim' && !h.finalja);
    assert.ok(pune.every((h) => h.sek === 30));
    assert.ok(p.hapat.filter((h) => h.pjesa === 'puna' && h.lloji === 'pushim' && !h.mesRrathesh && !h.paraFinales).every((h) => h.sek >= 10));
  }
});

test('formatet e shablloneve dalin si duhet; minutat jashtë kufijve kufizohen', () => {
  const f = (id) => ndertoProgramin(hyrjaEShabllonit(TE_GATSHMET.find((x) => x.id === id), { niveli: 3, fara: 4 }));
  assert.equal(f('tabata').formati, 'tabata');
  assert.equal(f('cdo-minute').formati, 'emom');
  assert.equal(f('kembe').formati, 'seri');
  assert.equal(f('levizshmeri').formati, 'rrjedhe');
  assert.ok(['amrap', 'emom', 'perkohe'].includes(f('funksional').formati));
  const mengjesi = TE_GATSHMET.find((x) => x.id === 'mengjesi');
  assert.equal(hyrjaEShabllonit(mengjesi, { minutat: 50 }).minutat, 15);
  assert.equal(hyrjaEShabllonit(mengjesi, {}).niveli, 2, 'niveli i propozuar i shabllonit');
  assert.equal(hyrjaEShabllonit(mengjesi, { pallat: false }).pallat, true, 'pa kërcime s\'fiket');
});
