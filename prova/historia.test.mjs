import test from 'node:test';
import assert from 'node:assert/strict';
import { kohaAktive, ditetEMuajit, permbledhja, minutatPerJave, vleresoKcal } from '../perbashket/historia.js';
import { ditaShkurt, fillimiIJaves, celesiDites, kohaOre, dataEPlote } from '../perbashket/datat.js';
import { ndertoProgramin } from '../perbashket/gjeneratori.js';

const d = (dita, ora = 18) => new Date(2026, 11, dita, ora, 0).getTime();
const SOT = d(19, 21);

// Të dhënat e mokapit 2 (dhjetor 2026): [dita, minutat, shpatulla]
const MOKAPI = [[1, 30], [3, 15, 1], [5, 45], [7, 15, 1], [8, 30], [9, 15, 1], [10, 25], [12, 40], [14, 30], [16, 17, 1], [17, 25], [19, 18, 1]];
const seancat = MOKAPI.map(([dita, min, sh]) => ({ kur: d(dita), kohezgjatja: min * 60, shpatulla: !!sh }));

test('koha aktive: pauzat nuk numërohen', () => {
  const t = 1_000_000;
  assert.equal(kohaAktive([{ lloji: 'nis', kur: t }, { lloji: 'mbaro', kur: t + 600_000 }]), 600);
  assert.equal(kohaAktive([
    { lloji: 'nis', kur: t }, { lloji: 'pauze', kur: t + 300_000 }, { lloji: 'vazhdo', kur: t + 900_000 }, { lloji: 'mbaro', kur: t + 1_200_000 },
  ]), 600);
  // Renditja e ngjarjeve s'ka rëndësi; seanca e pambaruar numërohet deri «tani».
  assert.equal(kohaAktive([{ lloji: 'mbaro', kur: t + 60_000 }, { lloji: 'nis', kur: t }]), 60);
  assert.equal(kohaAktive([{ lloji: 'nis', kur: t }], t + 90_000), 90);
  assert.equal(kohaAktive([{ lloji: 'nis', kur: t }, { lloji: 'pauze', kur: t + 10_000 }], t + 500_000), 10);
  // «vazhdo» dy herë s'e dyfishon.
  assert.equal(kohaAktive([{ lloji: 'nis', kur: t }, { lloji: 'vazhdo', kur: t + 5_000 }, { lloji: 'mbaro', kur: t + 20_000 }]), 20);
});

test('kalendari i dhjetorit: si te mokapi 2', () => {
  const k = ditetEMuajit(seancat, 2026, 12);
  assert.equal(Object.keys(k).length, 12);
  assert.deepEqual(k[5], { minuta: 45, seanca: 1, shpatulla: false });
  assert.deepEqual(k[19], { minuta: 18, seanca: 1, shpatulla: true });
  assert.equal(k[2], undefined);
  // Dy seanca në një ditë mblidhen.
  const dy = ditetEMuajit([...seancat, { kur: d(5, 8), kohezgjatja: 600 }], 2026, 12);
  assert.deepEqual(dy[5], { minuta: 55, seanca: 2, shpatulla: false });
  assert.deepEqual(ditetEMuajit(seancat, 2026, 11), {});
});

test('përmbledhja: java 4 seanca · 90 min, dhjetori 12 · 305 min, 3 javë rresht', () => {
  const p = permbledhja(seancat, SOT);
  assert.deepEqual(p.java, { seanca: 4, minuta: 90 });
  assert.deepEqual(p.muaji, { seanca: 12, minuta: 305 });
  assert.equal(p.javetRresht, 3);
});

test('java aktuale me më pak se 3 seanca s\'e prish serinë; java e kaluar e dobët po', () => {
  const hene = d(21, 9); // e hëna pas
  const p = permbledhja(seancat, hene);
  assert.deepEqual(p.java, { seanca: 0, minuta: 0 });
  assert.equal(p.javetRresht, 3);
  const pa7 = seancat.filter((s) => ![7, 8, 9, 10, 12].includes(new Date(s.kur).getDate()));
  assert.equal(permbledhja(pa7, SOT).javetRresht, 1);
});

test('minutat për javë: tri javët e fundit 90 · 125 · 90', () => {
  const j = minutatPerJave(seancat, SOT, 12);
  assert.equal(j.length, 12);
  assert.deepEqual(j.slice(-3).map((x) => x.minuta), [90, 125, 90]);
  assert.deepEqual(j.slice(-3).map((x) => x.fillimi), ['2026-11-30', '2026-12-07', '2026-12-14']);
  assert.equal(j[0].fillimi, '2026-09-28');
});

test('datat shqip', () => {
  assert.equal(ditaShkurt(d(19)), 'Sht 19');
  assert.equal(ditaShkurt(d(14)), 'Hën 14');
  assert.equal(dataEPlote(d(1)), '1 dhjetor 2026');
  assert.equal(celesiDites(fillimiIJaves(d(19))), '2026-12-14');
  assert.equal(celesiDites(fillimiIJaves(d(14, 0))), '2026-12-14');
  assert.equal(kohaOre(95), '1:35');
  assert.equal(kohaOre(3725), '1:02:05');
});

test('kaloritë: pa peshë → null; me peshë → numër i arsyeshëm', () => {
  const p = ndertoProgramin({ fokusi: 'mix', niveli: 3, minutat: 30, fara: 1 });
  assert.equal(vleresoKcal(p.hapat, null), null);
  const k = vleresoKcal(p.hapat, 80);
  assert.ok(k > 120 && k < 450, String(k));
  const f = ndertoProgramin({ fokusi: 'funksional', niveli: 3, minutat: 20, formati: 'amrap', fara: 1 });
  assert.ok(vleresoKcal(f.hapat, 80) > 0);
});
