import test from 'node:test';
import assert from 'node:assert/strict';
import { ndertoProgramin, shuma } from '../perbashket/gjeneratori.js';
import { programIRi, siProgram, kohet } from '../perbashket/programetEMia.js';
import { shtoPergatitjet, zgjatHapin, PERGATITJA_SEK } from '../perbashket/pergatitja.js';
import { LEVIZJET, levizjaPer, kuadriNe, vizatimi } from '../perbashket/levizjet.js';
import { BIBLIOTEKA } from '../perbashket/biblioteka/index.js';

const pa = (h) => h.lloji !== 'pushim';

test('«Përgatitu»: asnjë ushtrim pa pushim përpara te ngrohja, shtrirja dhe kalimet; koha mbetet saktë', () => {
  for (const minutat of [10, 20, 30, 45]) for (const fara of [1, 2, 3]) {
    const p = ndertoProgramin({ fokusi: 'mix', niveli: 3, minutat, fara });
    assert.equal(p.gjithsej, minutat * 60);
    assert.equal(shuma(p.hapat), p.gjithsej);
    p.hapat.forEach((h, i) => {
      if (i === 0 || !pa(h) || !pa(p.hapat[i - 1])) return;
      assert.ok(h.pjesa === 'puna' && p.hapat[i - 1].pjesa === 'puna', `${minutat}/${fara}: hapi ${i} (${h.pjesa}) pa «Përgatitu»`);
    });
    const pg = p.hapat.filter((h) => h.pergatitu);
    assert.ok(pg.length >= 3, `${minutat}: vetëm ${pg.length}`);
    assert.ok(pg.every((h) => h.sek === PERGATITJA_SEK));
    assert.ok(p.hapat.every((h) => h.sek >= 5));
  }
});

test('«Përgatitu» te «Programet e mia»: edhe mes ushtrimeve me pushim 0; 0 = pa «Përgatitu»; koha përputhet', () => {
  const p = { ...programIRi('Prova'), rrathe: 2, pushimRrethi: 0, ushtrimet: [
    { ushtrimi: 'squat', perseritje: 10, pushim: 0 }, { ushtrimi: 'shtytje-mur', perseritje: 10, pushim: 20 }, { ushtrimi: 'ura', sek: 30, pushim: 0 }] };
  const pr = siProgram(p, { fara: 1 });
  assert.equal(pr.gjithsej, kohet(p).gjithsej);
  const puna = pr.hapat.filter((h) => h.pjesa === 'puna');
  // squat → [5] → shtytje → [20] → ura → [5 mes rrathëve] → squat → [5] → shtytje → [20] → ura
  assert.deepEqual(puna.filter((h) => !pa(h)).map((h) => h.sek), [5, 20, 5, 5, 20]);
  const pa0 = siProgram({ ...p, pergatitu: 0 }, { fara: 1 });
  assert.equal(pa0.hapat.filter((h) => h.pergatitu).length, 0);
  assert.equal(pa0.gjithsej, kohet({ ...p, pergatitu: 0 }).gjithsej);
  const p15 = siProgram({ ...p, pergatitu: 15 }, { fara: 1 });
  assert.ok(p15.hapat.filter((h) => h.pergatitu).every((h) => h.sek === 15));
  assert.equal(p15.gjithsej, kohet({ ...p, pergatitu: 15 }).gjithsej);
});

test('«+5 s» zgjat vetëm hapin e tanishëm; shtoPergatitjet s\'i prek hapat e dhënë', () => {
  const p = ndertoProgramin({ fokusi: 'mix', niveli: 2, minutat: 20, fara: 4 });
  const i = p.hapat.findIndex((h) => h.pergatitu);
  const q = zgjatHapin(zgjatHapin(p, i), i);
  assert.equal(q.hapat[i].sek, p.hapat[i].sek + 10);
  assert.equal(q.gjithsej, p.gjithsej + 10);
  assert.equal(shuma(q.hapat), q.gjithsej);
  const hapat = [{ lloji: 'ushtrim', pjesa: 'ngrohja', sek: 30 }, { lloji: 'ushtrim', pjesa: 'ngrohja', sek: 30 }];
  const kopja = JSON.stringify(hapat);
  shtoPergatitjet(hapat, 5);
  assert.equal(JSON.stringify(hapat), kopja);
});

test('figura: çdo ushtrim i bibliotekës ka lëvizjen e vet; gjymtyrët s\'ndryshojnë gjatësi', () => {
  const gj = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (const u of BIBLIOTEKA) {
    assert.ok(LEVIZJET[u.id], `${u.id} s'ka lëvizje`);
    const lev = levizjaPer(u);
    for (let t = 0; t < 6; t += 0.37) {
      const q = vizatimi(kuadriNe(lev, t));
      assert.ok(Math.abs(gj(q.p, q.n) - 30) < 0.01, `${u.id} trupi`);
      for (const [a, b, l] of [['p', 'kL', 19], ['kL', 'fL', 19], ['p', 'kR', 19], ['kR', 'fR', 19], ['n', 'eL', 15], ['eL', 'wL', 13], ['n', 'eR', 15], ['eR', 'wR', 13]]) {
        assert.ok(Math.abs(gj(q[a], q[b]) - l) < 0.05, `${u.id} ${a}-${b} ${gj(q[a], q[b]).toFixed(2)} ≠ ${l} (t=${t.toFixed(2)})`);
      }
    }
  }
});
