// Bashkimi PC ↔ iPhone (perbashket/bashkimi.js): seancat s'humbin, i fundit fiton, të fshirat s'kthehen.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cilesimetPerTeDerguar, bashkoCilesimet, perditesoProgramet, bashkoProgramet, listaEUuideve, seancatQeIDuhen,
  pastroSeancen, CELESI_I_KOHEVE,
} from '../perbashket/bashkimi.js';

test('cilësimet: fiton më i riu, barazimi mban kompjuterin, çelësat e tjerë s\'kalojnë', () => {
  const pc = cilesimetPerTeDerguar({ zgjedhjet: { niveli: 2 }, pesha: 80, sekret: 1, [CELESI_I_KOHEVE]: { zgjedhjet: 100, pesha: 50 } });
  const ip = cilesimetPerTeDerguar({ zgjedhjet: { niveli: 4 }, pesha: 82, shpatulla: { faza: 2 }, [CELESI_I_KOHEVE]: { zgjedhjet: 200, pesha: 50, shpatulla: 10 } });
  assert.equal(pc.sekret, undefined);
  const b = bashkoCilesimet(pc, ip);
  assert.deepEqual(b.zgjedhjet, { v: { niveli: 4 }, t: 200 });
  assert.deepEqual(b.pesha, { v: 80, t: 50 }, 'barazim → kompjuteri');
  assert.deepEqual(b.shpatulla, { v: { faza: 2 }, t: 10 });
  assert.deepEqual(bashkoCilesimet(ip, pc).zgjedhjet, b.zgjedhjet, 'radha s\'ndryshon fituesin kur kohët ndryshojnë');
});

test('programet: ndryshimi vë kohën, fshirja lë shenjë; shenja s\'mund ta mundë një ndryshim më të ri', () => {
  const a = { id: 'a', emri: 'A', ushtrimet: [], ndryshuar: 10 };
  const b = { id: 'b', emri: 'B', ushtrimet: [], ndryshuar: 10 };
  const r = perditesoProgramet([a, b], [{ ...a, emri: 'A2' }], [], 500);
  assert.equal(r.programet[0].ndryshuar, 500);
  assert.deepEqual(r.fshira, [{ id: 'b', kur: 500 }]);
  const pa = perditesoProgramet([a], [{ ...a }], [], 900);
  assert.equal(pa.programet[0].ndryshuar, 10, 'i pandryshuar → koha e vjetër');

  // iPhone-i ndryshoi «b» PAS fshirjes te PC-ja → «b» mbetet; «a» i fshirë te iPhone-i pas ndryshimit të PC-së → ikën.
  const pc = { programet: [{ ...a, emri: 'A-pc', ndryshuar: 300 }], fshira: [{ id: 'b', kur: 400 }] };
  const ip = { programet: [{ ...b, emri: 'B-ip', ndryshuar: 450 }], fshira: [{ id: 'a', kur: 350 }] };
  const m = bashkoProgramet(pc, ip);
  assert.deepEqual(m.programet.map((p) => p.emri), ['B-ip']);
  assert.deepEqual(m.fshira, [{ id: 'a', kur: 350 }]);
  assert.deepEqual(bashkoProgramet(ip, pc), m, 'i njëjti rezultat nga të dyja anët');
});

test('programet: më i riu fiton për të njëjtin id; të pavlefshmit hidhen', () => {
  const m = bashkoProgramet(
    { programet: [{ id: 'x', emri: 'vjeter', ushtrimet: [], ndryshuar: 1 }, { id: 9 }, null], fshira: [{ id: 'z' }] },
    { programet: [{ id: 'x', emri: 'ri', ushtrimet: [], ndryshuar: 2 }] },
  );
  assert.deepEqual(m.programet.map((p) => p.emri), ['ri']);
  assert.deepEqual(m.fshira, []);
});

test('seancat: dërgohen ato që mungojnë ose që janë më të reja; asgjë s\'fshihet', () => {
  const pc = [{ uuid: 'aaaaaaaa-1', kur: 1, ndryshuar: 1 }, { uuid: 'bbbbbbbb-2', kur: 2, ndryshuar: 5 }];
  const ip = [{ uuid: 'bbbbbbbb-2', kur: 2, ndryshuar: 9 }, { uuid: 'cccccccc-3', kur: 3 }];
  assert.deepEqual([...seancatQeIDuhen(listaEUuideve(pc), listaEUuideve(ip))], ['aaaaaaaa-1']);
  assert.deepEqual([...seancatQeIDuhen(listaEUuideve(ip), listaEUuideve(pc))].sort(), ['bbbbbbbb-2', 'cccccccc-3']);
  assert.deepEqual([...seancatQeIDuhen(listaEUuideve(pc), [['x', 'jo-numer'], 'keq'])].length, 2);
});

test('pastroSeancen: forma e gabuar → null; fushat e panjohura hidhen', () => {
  assert.equal(pastroSeancen({ uuid: 'x' }), null);
  assert.equal(pastroSeancen({ uuid: 'aaaaaaaa-1', kur: 'sot', kohezgjatja: 1, fokusi: 'mix', ushtrimet: [] }), null);
  const s = pastroSeancen({ uuid: 'aaaaaaaa-1', kur: 5, kohezgjatja: 61.6, fokusi: 'mix', ushtrimet: ['a', 3], keq: 1, shpatulla: 1 });
  assert.equal(s.kohezgjatja, 62);
  assert.deepEqual(s.ushtrimet, ['a']);
  assert.equal(s.keq, undefined);
  assert.equal(s.shpatulla, true);
  assert.equal(s.ndryshuar, 5);
});
