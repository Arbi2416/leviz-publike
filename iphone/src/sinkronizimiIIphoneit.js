// «Sinkronizo tani» dhe lidhja me QR, te iPhone-i. Rrjeti dhe kodimi janë te perbashket/klienti.js
// (provuar me node kundër serverit të vërtetë të PC-së); këtu vetëm leximi dhe shkrimi i bazës.
import { lidhu as lidhuMeKompjuterin, sinkronizo } from '../../perbashket/klienti.js';
import { CELESI_I_KOHEVE, CELESI_I_TE_FSHIRAVE } from '../../perbashket/bashkimi.js';
import { lexoCilesimet, ruajCilesimin, seancatEPlota, ruajSeancen, lexoSinkron, ruajSinkron } from './baza';

export const kompjuteriILidhur = () => lexoSinkron('kompjuteri');
export const sinkronizimiIFundit = () => lexoSinkron('fundit');

export async function lidhu(url) {
  const r = await lidhuMeKompjuterin({ url, emri: 'iPhone', fetchi: fetch });
  if (r.ok) { ruajSinkron('kompjuteri', { ...r.kompjuteri, lidhur: Date.now() }); ruajSinkron('fundit', null); }
  return r;
}

/** «Harroje kompjuterin»: çelësi fshihet; seancat mbeten. */
export function harroje() { ruajSinkron('kompjuteri', null); ruajSinkron('fundit', null); }

export async function sinkronizoTani() {
  const k = kompjuteriILidhur();
  if (!k) return { gabim: 'pa-lidhur' };
  const cil = lexoCilesimet();
  const r = await sinkronizo({
    kompjuteri: k, fetchi: fetch,
    ime: { seancat: seancatEPlota(), cilesimet: cil, programet: cil.programetEMia || [], fshira: cil[CELESI_I_TE_FSHIRAVE] || [] },
  });
  if (!r.ok) return r;
  for (const x of r.seancat) ruajSeancen(x);
  const kohet = cil[CELESI_I_KOHEVE] || {};
  for (const [celesi, { v, t }] of Object.entries(r.cilesimet)) {
    if (t > (kohet[celesi] ?? -1) || !(celesi in cil)) ruajCilesimin(celesi, v, t);
  }
  ruajCilesimin('programetEMia', r.programet);
  ruajCilesimin(CELESI_I_TE_FSHIRAVE, r.fshira);
  ruajSinkron('kompjuteri', { ...k, adresa: r.adresa });
  ruajSinkron('fundit', { kur: Date.now(), permbledhja: r.permbledhja });
  return r;
}
