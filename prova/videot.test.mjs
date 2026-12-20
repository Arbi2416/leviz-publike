import test from 'node:test';
import assert from 'node:assert/strict';
import { teDhenatERe, ushtrimIRi, pastroTeDhenat, ushtrimetNgaVideot, videoPerUshtrimet, copatNgaKufijte, pershkrimiILidhjes, MODELET_E_LEJUARA } from '../perbashket/videot.js';
import { BIBLIOTEKA } from '../perbashket/biblioteka/index.js';
import { ndertoProgramin, nderro } from '../perbashket/gjeneratori.js';

const v = (uuid, lidhja, extra = {}) => ({ uuid, emri: `${uuid}.mp4`, teDhenat: { ...teDhenatERe(60), ...extra, lidhja } });

test('pastro: kufijtë e kohës, shpejtësia, lidhja e panjohur', () => {
  const d = pastroTeDhenat({ fillimi: -5, fundi: 999, shpejtesia: 9, lidhja: { lloji: 'xyz' } }, 48);
  assert.equal(d.fillimi, 0);
  assert.equal(d.fundi, 48);
  assert.equal(d.shpejtesia, 2);
  assert.equal(d.lidhja, null);
  assert.equal(pastroTeDhenat({ fillimi: 30, fundi: 10 }, 48).fundi, 48, 'fundi para fillimit → deri në fund');
  const ri = pastroTeDhenat({ lidhja: { lloji: 'ri', ushtrimi: { emri: '', modeli: 'nuk-ka', shkalla: 99 } } }, 48).lidhja.ushtrimi;
  assert.equal(ri.emri, 'Ushtrimi im');
  assert.equal(ri.modeli, 'squat');
  assert.equal(ri.shkalla, 10);
  const ids = new Set(BIBLIOTEKA.map((u) => u.id));
  assert.equal(pastroTeDhenat({ lidhja: { lloji: 'biblioteka', id: 'nuk-ekziston' } }, 48, ids).lidhja, null);
  assert.deepEqual(pastroTeDhenat({ lidhja: { lloji: 'biblioteka', id: 'squat' } }, 48, ids).lidhja, { lloji: 'biblioteka', id: 'squat' });
});

test('copat nga kufijtë: renditen, të shkurtrat hiqen, emrat e vjetër mbahen', () => {
  const c = copatNgaKufijte([30, 10, 10.02, 59.5], 60, [{ emri: 'Squat-i im' }]);
  assert.deepEqual(c.map((x) => [x.fillimi, x.fundi]), [[0, 10], [10, 30], [30, 59.5]]);
  assert.equal(c[0].emri, 'Squat-i im');
  assert.equal(c[1].emri, 'Copa 2');
});

test('ushtrimet nga videot hyjnë te gjeneratori dhe «Ndërro» i njeh', () => {
  const videot = [
    v('a', { lloji: 'ri', ushtrimi: { ...ushtrimIRi('Squat-i im'), modeli: 'squat' } }, { fillimi: 4, fundi: 37 }),
    v('b', { lloji: 'copa', copat: copatNgaKufijte([20, 40], 60).map((c, k) => ({ ...c, modeli: ['shtytje-h', 'kunder-shtrirjes', 'lunge'][k] })) }),
    v('c', { lloji: 'biblioteka', id: 'ura' }),
    v('d', null),
  ];
  const mia = ushtrimetNgaVideot(videot);
  assert.deepEqual(mia.map((u) => u.id), ['v-a', 'v-b-1', 'v-b-2', 'v-b-3']);
  assert.ok(mia.every((u) => u.burimi === 'imi' && u.lloji === 'pune'));
  assert.deepEqual(mia[0].video, { uuid: 'a', fillimi: 4, fundi: 37, perserit: true, shpejtesia: 1, pasqyre: false, paZe: true });

  const harta = videoPerUshtrimet(videot);
  assert.equal(harta.get('ura').uuid, 'c');
  assert.equal(harta.get('v-b-2').fillimi, 20);
  assert.equal(harta.size, 5);

  // «Ndërto mbi videot e mia»: vetëm ushtrimet me video, koha e saktë.
  const bib = [...BIBLIOTEKA, ...mia];
  const vetem = [...harta.keys()];
  const p = ndertoProgramin({ fokusi: 'mix', niveli: 3, minutat: 20, formati: 'rrathe', vetemMeVideo: vetem, fara: 3 }, bib);
  assert.equal(p.gjithsej, 20 * 60);
  const pune = new Set(p.hapat.filter((h) => h.pjesa === 'puna' && h.lloji === 'ushtrim').map((h) => h.ushtrimi));
  assert.ok(pune.size > 0);
  for (const id of pune) assert.ok(vetem.includes(id), `${id} s'ka video`);
  assert.deepEqual(p.vetemMeVideo, vetem, 'programi e mban kufirin, që «Ndërro» ta respektojë');
  const n = nderro(p, [...pune][0], {}, bib);
  assert.ok(!n || vetem.includes(n.ri));
});

test('kërcimi i deklaruar respekton «Pallat»; modelet e lejuara janë të gjeneratorit', () => {
  const mia = ushtrimetNgaVideot([v('k', { lloji: 'ri', ushtrimi: { ...ushtrimIRi('Kërcimi im'), modeli: 'kercim-kembe', kercim: true } })]);
  const p = ndertoProgramin({ fokusi: 'kembet', niveli: 4, minutat: 30, pallat: true, fara: 1 }, [...BIBLIOTEKA, ...mia]);
  assert.ok(!p.hapat.some((h) => h.ushtrimi === 'v-k'));
  assert.ok(!MODELET_E_LEJUARA.includes('rehab') && !MODELET_E_LEJUARA.includes('ngrohje'));
});

test('përshkrimi i lidhjes', () => {
  assert.equal(pershkrimiILidhjes(teDhenatERe()), 'E palidhur');
  assert.equal(pershkrimiILidhjes({ lidhja: { lloji: 'biblioteka', id: 'squat' } }, () => 'Squat'), '→ Squat (biblioteka)');
  assert.equal(pershkrimiILidhjes({ lidhja: { lloji: 'copa', copat: [{}, {}] } }), '2 copa → 2 ushtrime');
});
