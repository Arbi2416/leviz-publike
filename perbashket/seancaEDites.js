// Seanca e përditshme e shpatullës, NJËSOJ te PC-ja dhe te iPhone-i: çfarë del sot, si niset
// pas pyetjes «para seancës», dhe çfarë ruhet në fund. Vetëm rregulla, pa pamje.
import { FAZAT, planiIDites, seancaEShpatulles, lehtesimi, vendimiIDhimbjes } from './shpatulla.js';
import { celesiDites } from './datat.js';

/** Seancat e shpatullës nga historia, të rrafshuara: { id, kur, faza, dhimbjaMax, mengjesi, … }. */
export function seancatEShpatulles(seancat) {
  return seancat.filter((s) => s.shpatulla && s.teDhenat).map((s) => ({ id: s.id, kur: s.kur, ...s.teDhenat }));
}

/** Pamja e ditës: plani, seanca e fundit, a u bë sot, dhe seanca e parashikuar (pa pyetjen «para»). */
export function dita({ gjendja, seancat, sot }) {
  const shp = seancatEShpatulles(seancat);
  const faza = gjendja.faza;
  const plani = planiIDites({ fillimiIPlanit: gjendja.fillimiIPlanit, faza, seancat: shp, sot });
  const eFundit = [...shp].sort((a, b) => b.kur - a.kur)[0] || null;
  const sotBere = !!eFundit && celesiDites(eFundit.kur) === celesiDites(sot);
  const parashikimi = seancaEShpatulles(faza, lehtesimi(eFundit, eFundit?.mengjesi ?? null), { java: plani.javaNeFaze, dita: plani.dita });
  return { shp, faza, plani, eFundit, sotBere, parashikimi, fz: FAZAT[faza - 1] };
}

/** Seanca si program për lojtarin, me të dhënat «rehab» që i duhen fundit. */
export function siProgram(sc, meta) {
  const ushtrimet = [...new Set(sc.hapat.filter((h) => h.lloji === 'ushtrim').map((h) => h.ushtrimi))];
  return {
    versioni: 1, fokusi: 'shpatulla', niveli: null, minutat: Math.round(sc.gjithsej / 60), formati: 'seri', pallat: false,
    shpatulla: sc.faza, hapat: sc.hapat, gjithsej: sc.gjithsej, ushtrimet, pershkrimi: {},
    rehab: { ...meta, faza: sc.faza, java: sc.java, dita: sc.dita, lehtesim: sc.lehtesim },
  };
}

/**
 * Programi pas pyetjes «para seancës». Dhimbja 6+ → vetëm lëvizjet më të lehta (Faza 1, një seri më pak);
 * 4–5 ose mëngjes më keq → një seri më pak; 6+ herën e fundit → një fazë mbrapa.
 * @param {{gjendja, seancat, sot, dhimbja:number, mengjesi:string|null}} o
 */
export function programiPerSot({ gjendja, seancat, sot, dhimbja, mengjesi = null }) {
  const d = dita({ gjendja, seancat, sot });
  const l = lehtesimi(d.eFundit, mengjesi ?? d.eFundit?.mengjesi ?? null, dhimbja);
  const vetemELehte = vendimiIDhimbjes(dhimbja) === 'ndalo';
  const sc = vetemELehte ? seancaEShpatulles(1, 1, { java: 1 }) : seancaEShpatulles(d.faza, l, { java: d.plani.javaNeFaze, dita: d.plani.dita });
  return siProgram(sc, {
    dhimbjaPara: dhimbja, javaEPlanit: d.plani.javaEPlanit, vetemELehte,
    mengjesiPerSeancenEMeparshme: mengjesi && d.eFundit ? { id: d.eFundit.id, vlera: mengjesi } : null,
    celesi: d.fz.celesi, objektivi: d.fz.objektivi,
  });
}

/** A pyetet ushtrimi kryesor në fund (kriteri i fazës)? */
export const kaUshtrimKryesor = (program) => !!(program.rehab.celesi && program.ushtrimet.includes(program.rehab.celesi) && !program.rehab.vetemELehte);

/**
 * Të dhënat që ruhen me seancën (kolona `te_dhenat`).
 * @param {object} program  me `rehab`
 * @param {{dhimbjaGjate?:number|null, mpirjeTe?:string[]}} rezultati  nga lojtari
 * @param {{pas:number, celesi:boolean|null, mpirje:boolean}} pergjigjet  nga fundi
 */
export function teDhenatESeances(program, rezultati, { pas, celesi, mpirje }) {
  const m = program.rehab;
  const dhimbjaGjate = Number.isInteger(rezultati.dhimbjaGjate) ? rezultati.dhimbjaGjate : null;
  return {
    faza: m.faza, java: m.java, dita: m.dita, lehtesim: m.lehtesim, javaEPlanit: m.javaEPlanit, vetemELehte: !!m.vetemELehte,
    dhimbjaPara: m.dhimbjaPara, dhimbjaGjate, dhimbjaPas: pas,
    dhimbjaMax: Math.max(m.dhimbjaPara ?? 0, dhimbjaGjate ?? 0, pas ?? 0),
    mpirje: !!mpirje, mpirjeTe: rezultati.mpirjeTe || [], celesiIPlote: kaUshtrimKryesor(program) ? celesi === true : false,
  };
}

/** Ushtrimet e seancës, një herë secili, me dozën si tekst («3 × 12 / krah», «5 × 40 s»). */
export function rreshtatESeances(sc) {
  const rreshtat = [];
  for (const h of sc.hapat) {
    if (h.lloji !== 'ushtrim' || rreshtat.some((x) => x.id === h.ushtrimi)) continue;
    const anet = h.njeanshem ? ' / krah' : '';
    const doza = h.perseritje ? `${h.seri} × ${h.perseritje}${anet}` : `${h.seri} × ${h.njeanshem ? Math.floor((h.sek - 5) / 2) : h.sek} s${anet}`;
    rreshtat.push({ id: h.ushtrimi, doza });
  }
  return rreshtat;
}
