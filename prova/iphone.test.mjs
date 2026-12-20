// Sinkronizimi i vërtetë: serveri i kompjuterit (kompjuteri/iphone.mjs) + klienti i iPhone-it
// (perbashket/klienti.js), me fetch-in e Node-it te 127.0.0.1. Depoja e kompjuterit është në kujtesë.
import test from 'node:test';
import assert from 'node:assert/strict';
import { krijoServerinEIphoneit } from '../kompjuteri/iphone.mjs';
import { lidhu, sinkronizo, adresatERrjetit } from '../perbashket/klienti.js';
import { CELESI_I_KOHEVE } from '../perbashket/bashkimi.js';

function depoNeKujtese() {
  const sinkron = new Map();
  const cil = new Map();
  const seancat = new Map();
  return {
    sinkron, cil, seancatMap: seancat,
    lexo: (k) => sinkron.get(k) ?? null,
    ruaj: (k, v) => sinkron.set(k, v),
    seancat: () => [...seancat.values()].sort((a, b) => b.kur - a.kur),
    ruajSeancen: (s) => seancat.set(s.uuid, { ...s }),
    cilesimet: () => Object.fromEntries(cil),
    ruajCilesimin: (k, v, t = Date.now()) => {
      cil.set(k, v);
      if (['zgjedhjet', 'progresioni', 'pesha', 'shpatulla', 'teGatshmet'].includes(k)) cil.set(CELESI_I_KOHEVE, { ...(cil.get(CELESI_I_KOHEVE) || {}), [k]: t });
    },
  };
}
const seance = (uuid, kur, ext = {}) => ({ uuid, kur, ndryshuar: kur, fokusi: 'mix', kohezgjatja: 600, ushtrimet: ['squat'], programi: { hapat: [] }, ...ext });
const fetchi = (...a) => fetch(...a);

test('lidhja me QR, sinkronizimi në të dyja drejtimet, i fundit fiton, «Harroje»', async () => {
  const depo = depoNeKujtese();
  const ngjarjet = [];
  const srv = krijoServerinEIphoneit({ depo, host: '127.0.0.1', adresat: () => ['127.0.0.1'], njofto: (l) => ngjarjet.push(l) });
  try {
    await srv.nis();
    assert.equal(srv.gjendja().degjon, false, 'pa kod dhe pa iPhone, serveri s\'dëgjon');
    const g = await srv.kodiIRi();
    assert.ok(g.degjon && g.kodi.qr.url.startsWith('leviz://lidhu?a=127.0.0.1&p='));

    const l = await lidhu({ url: g.kodi.qr.url, emri: 'iPhone i AB-së', fetchi });
    assert.ok(l.ok, JSON.stringify(l));
    assert.equal(srv.gjendja().lidhur.emri, 'iPhone i AB-së');
    assert.equal(srv.gjendja().kodi, null, 'kodi përdoret një herë');
    const perseri = await lidhu({ url: g.kodi.qr.url, emri: 'tjetër', fetchi });
    assert.equal(perseri.gabim, 'kodi');

    // Kompjuteri: seanca A, faza 2 e shpatullës (e vjetër), programi P.
    depo.ruajSeancen(seance('aaaaaaaa-0001', 1000));
    depo.ruajCilesimin('shpatulla', { faza: 2, fillimiIPlanit: 1 }, 100);
    depo.ruajCilesimin('pesha', 80, 900);
    depo.ruajCilesimin('programetEMia', [{ id: 'p1', emri: 'P-pc', ushtrimet: [], ndryshuar: 50 }]);
    // iPhone-i: seanca B, faza 3 (më e re), pesha më e vjetër, programi p1 i ndryshuar më vonë.
    const ime = {
      seancat: [seance('bbbbbbbb-0002', 2000, { shpatulla: true, teDhenat: { faza: 3 } })],
      cilesimet: { shpatulla: { faza: 3, fillimiIPlanit: 1 }, pesha: 75, [CELESI_I_KOHEVE]: { shpatulla: 500, pesha: 10 } },
      programet: [{ id: 'p1', emri: 'P-ip', ushtrimet: [], ndryshuar: 60 }], fshira: [],
    };
    const r = await sinkronizo({ kompjuteri: l.kompjuteri, ime, fetchi });
    assert.ok(r.ok, JSON.stringify(r));
    assert.deepEqual(r.seancat.map((x) => x.uuid), ['aaaaaaaa-0001'], 'iPhone-i merr atë që s\'e kishte');
    assert.ok(depo.seancatMap.has('bbbbbbbb-0002'), 'kompjuteri merr atë që s\'e kishte');
    assert.equal(depo.seancatMap.get('bbbbbbbb-0002').shpatulla, true);
    assert.deepEqual(r.cilesimet.shpatulla.v.faza, 3);
    assert.equal(depo.cil.get('shpatulla').faza, 3, 'faza më e re fiton edhe te kompjuteri');
    assert.equal(r.cilesimet.pesha.v, 80, 'pesha më e re e kompjuterit fiton');
    assert.equal(depo.cil.get('programetEMia')[0].emri, 'P-ip');
    assert.equal(r.permbledhja, '1 seancë erdhi · 1 seancë shkoi');
    assert.equal(srv.gjendja().lidhur.permbledhja, '1 seancë erdhi · 1 seancë shkoi', 'edhe kompjuteri e tregon nga ana e vet');
    assert.ok(ngjarjet.includes('erdhen'));

    // Sërish: asgjë s'lëviz.
    const ime2 = { ...ime, seancat: [...ime.seancat, ...r.seancat] };
    const r2 = await sinkronizo({ kompjuteri: l.kompjuteri, ime: ime2, fetchi });
    assert.equal(r2.seancat.length, 0);
    assert.equal(r2.shkuan, 0);
    assert.equal(depo.seancatMap.size, 2);

    // «Mëngjesi» i shënuar te iPhone-i më vonë: seanca A ndryshon → shkon te kompjuteri.
    ime2.seancat = ime2.seancat.map((x) => (x.uuid === 'aaaaaaaa-0001' ? { ...x, ndryshuar: 5000, teDhenat: { mengjesi: 'me-mire' } } : x));
    const r3 = await sinkronizo({ kompjuteri: l.kompjuteri, ime: ime2, fetchi });
    assert.equal(r3.shkuan, 1);
    assert.equal(depo.seancatMap.get('aaaaaaaa-0001').teDhenat.mengjesi, 'me-mire');

    // E njëjta kërkesë e regjistruar dhe e dërguar sërish (përsëritje) refuzohet.
    let eFundit = null;
    const regjistro = (url, init) => { eFundit = [url, init]; return fetch(url, init); };
    assert.ok((await sinkronizo({ kompjuteri: l.kompjuteri, ime: ime2, fetchi: regjistro })).ok);
    const perseritur = await fetch(...eFundit);
    assert.equal(perseritur.status, 401, 'kërkesa e përsëritur s\'pranohet');
    assert.equal((await perseritur.json()).gabim, 'perseritje');

    // Një çelës tjetër s'hyn; pas «Harroje» edhe çelësi i vërtetë refuzohet.
    const vjedhur = { ...l.kompjuteri, celesi: Buffer.alloc(32, 7).toString('base64url') };
    assert.equal((await sinkronizo({ kompjuteri: vjedhur, ime: ime2, fetchi })).gabim, 'nenshkrimi');
    await srv.harroje();
    assert.equal(srv.gjendja().degjon, false);
    assert.equal((await sinkronizo({ kompjuteri: { ...l.kompjuteri, adresat: [], adresa: '127.0.0.1' }, ime: ime2, fetchi: async () => { throw new Error('jo'); } })).gabim, 'paLidhje');
  } finally {
    srv.mbyll();
  }
});

test('adresat e rrjetit: /24 i adresave të njohura, pa to vetë dhe pa adresa publike', () => {
  const l = adresatERrjetit(['192.168.1.20', '8.8.8.8']);
  assert.equal(l.length, 253);
  assert.ok(!l.includes('192.168.1.20') && l.includes('192.168.1.1') && l.includes('192.168.1.254'));
});
