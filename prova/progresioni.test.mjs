import test from 'node:test';
import assert from 'node:assert/strict';
import { perditeso } from '../perbashket/progresioni.js';
import { ndertoProgramin } from '../perbashket/gjeneratori.js';
import { BIBLIOTEKA } from '../perbashket/biblioteka/index.js';

const bosh = { zhvendosjet: {}, perseritjet: {} };

test('«Shumë e lehtë»: +2 përsëritje; herën e dytë → shkalla +1 dhe përsëritjet në 0', () => {
  let g = perditeso(bosh, { ushtrimet: ['squat'], ndjesia: 'lehte' }).gjendja;
  assert.equal(g.perseritjet.squat, 2);
  assert.equal(g.zhvendosjet.squat ?? 0, 0);
  g = perditeso(g, { ushtrimet: ['squat'], ndjesia: 'lehte' }).gjendja;
  assert.equal(g.perseritjet.squat, 0);
  assert.equal(g.zhvendosjet.squat, 1);
});

test('ulja: një ✗ e ul shkallën MENJËHERË (ankesa kryesore për aplikacionet e tjera)', () => {
  const r = perditeso(bosh, { ushtrimet: ['squat', 'lunge-mbrapa'], ndjesia: 'mire', shenimet: { 'lunge-mbrapa': 'veshtire' } });
  assert.equal(r.gjendja.zhvendosjet.lunge, -1);
  assert.equal(r.gjendja.zhvendosjet.squat ?? 0, 0);
  assert.ok(r.ndryshimet.some((n) => n.ushtrimi === 'lunge-mbrapa' && n.lloji === 'shkalla' && n.vlera === -1));
});

test('«Shumë e vështirë» pa shënime: −2 përsëritje për të gjitha', () => {
  const g = perditeso(bosh, { ushtrimet: ['squat', 'ura'], ndjesia: 'veshtire' }).gjendja;
  assert.equal(g.perseritjet.squat, -2);
  assert.equal(g.perseritjet.ura, -2);
});

test('«Siç duhej»: vetëm ✓ ngrihen +1; të pashënuarit s\'lëvizin', () => {
  const g = perditeso(bosh, { ushtrimet: ['squat', 'ura'], ndjesia: 'mire', shenimet: { squat: 'ok' } }).gjendja;
  assert.equal(g.perseritjet.squat, 1);
  assert.equal(g.perseritjet.ura, undefined);
});

test('një familje lëviz vetëm një herë për seancë; kufijtë ±3', () => {
  const r = perditeso(bosh, { ushtrimet: ['squat', 'squat-tempo'], ndjesia: 'mire', shenimet: { squat: 'veshtire', 'squat-tempo': 'veshtire' } });
  assert.equal(r.gjendja.zhvendosjet.squat, -1);
  let g = bosh;
  for (let i = 0; i < 6; i++) g = perditeso(g, { ushtrimet: ['squat'], ndjesia: 'mire', shenimet: { squat: 'veshtire' } }).gjendja;
  assert.equal(g.zhvendosjet.squat, -3);
});

test('ushtrimet e ngrohjes/shtrirjes dhe id-të e panjohura s\'preken; ndjesia e panjohur refuzohet', () => {
  const g = perditeso(bosh, { ushtrimet: ['ng-marshim', 'sh-femija', 'nuk-ekziston'], ndjesia: 'lehte' }).gjendja;
  assert.deepEqual(g, bosh);
  assert.throws(() => perditeso(bosh, { ushtrimet: [], ndjesia: 'ok' }));
});

test('nga «si ishte?» te programi tjetër: shkalla më e ulët zgjidhet', () => {
  const p = ndertoProgramin({ fokusi: 'kembet', niveli: 3, minutat: 30, formati: 'rrathe', fara: 11 });
  const shenimet = Object.fromEntries(p.ushtrimet.map((id) => [id, 'veshtire']));
  const { gjendja } = perditeso(bosh, { ushtrimet: p.ushtrimet, ndjesia: 'veshtire', shenimet });
  const q = ndertoProgramin({ fokusi: 'kembet', niveli: 3, minutat: 30, formati: 'rrathe', fara: 11, zhvendosjet: gjendja.zhvendosjet });
  const sh = (prog) => prog.ushtrimet.reduce((a, id) => a + BIBLIOTEKA.find((u) => u.id === id).shkalla, 0);
  assert.ok(sh(q) < sh(p), `${sh(q)} ≥ ${sh(p)}`);
});
