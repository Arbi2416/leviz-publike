// «Programet e mia» (mokapi 1, C): AB-ja zgjedh ushtrimet, radhën, sasinë dhe PUSHIMIN PAS SECILIT.
// Këtu: koha, kthimi në hapa për lojtarin, dhe «Përshtate te N min» (radha dhe pushimet nuk preken).
import { BIBLIOTEKA, indeksi } from './biblioteka/index.js';
import { ngrohjaDheShtrirja } from './gjeneratori.js';
import { shtoPergatitjet, sekondatEPergatitjes } from './pergatitja.js';

export const NGROHJA_SEK = 180;
export const SHTRIRJA_SEK = 180;
export const KUFIJTE = { rrathe: [1, 10], pushim: [0, 300], perseritje: [1, 100], sek: [5, 600], pergatitu: [0, 60] };

const kufizo = (x, [a, b]) => Math.max(a, Math.min(b, x));
const lart5 = (x) => Math.ceil(x / 5) * 5;

/**
 * Programi bosh.
 * Rreshti: { ushtrimi, perseritje } ose { ushtrimi, sek }, plus { pushim } = pushimi pas tij.
 * `sek` dhe `perseritje` janë për çdo anë te ushtrimet me një anë.
 */
export function programIRi(emri = 'Programi im') {
  return { versioni: 1, emri, rrathe: 3, pushimRrethi: 90, pushimNjesoj: null, pergatitu: 5, ngrohja: true, shtrirja: true, ushtrimet: [] };
}

/** Rreshti i ri për një ushtrim, me sasinë e zakonshme. */
export function rreshtIRi(u, pushim = 30) {
  return u.matja === 'perseritje' ? { ushtrimi: u.id, perseritje: u.njeanshem ? 8 : 12, pushim } : { ushtrimi: u.id, sek: 30, pushim };
}

/** Sekondat e një rreshti (të dyja anët, me 5 s për ndërrimin). */
export function sekEReshtit(r, u) {
  const anet = u.njeanshem ? 2 : 1;
  const ndryshimi = anet > 1 ? 5 : 0;
  if (r.perseritje !== undefined) return lart5(r.perseritje * (u.tempo || 3) * anet + ndryshimi);
  return r.sek * anet + ndryshimi;
}

const pushimiPas = (p, r) => (p.pushimNjesoj ?? r.pushim ?? 0);

/** Kohët e programit, në sekonda. */
export function kohet(p, biblioteka = BIBLIOTEKA) {
  const idx = indeksi(biblioteka);
  const sp = sekondatEPergatitjes(p);
  let pune = 0, pushime = 0;
  p.ushtrimet.forEach((r, i) => {
    const u = idx.get(r.ushtrimi);
    if (!u) return;
    pune += sekEReshtit(r, u);
    if (i < p.ushtrimet.length - 1) pushime += pushimiPas(p, r) || sp; // pa pushim: «Përgatitu»
  });
  const R = p.rrathe;
  const puna = p.ushtrimet.length ? R * (pune + pushime) + (R - 1) * (p.pushimRrethi || sp) : 0;
  const ngrohja = p.ngrohja && p.ushtrimet.length ? NGROHJA_SEK : 0;
  const shtrirja = p.shtrirja && p.ushtrimet.length ? SHTRIRJA_SEK : 0;
  return { ngrohja, puna, shtrirja, gjithsej: ngrohja + puna + shtrirja, puneNeRreth: pune, pushimeNeRreth: pushime };
}

/** Kontrollon dhe pastron programin (vlerat brenda kufijve, ushtrimet që ekzistojnë). */
export function pastro(p, biblioteka = BIBLIOTEKA) {
  const idx = indeksi(biblioteka);
  return {
    ...p,
    emri: String(p.emri || 'Programi im').slice(0, 60),
    rrathe: kufizo(Math.round(p.rrathe) || 1, KUFIJTE.rrathe),
    pushimRrethi: kufizo(Math.round(p.pushimRrethi) || 0, KUFIJTE.pushim),
    pushimNjesoj: p.pushimNjesoj === null || p.pushimNjesoj === undefined ? null : kufizo(Math.round(p.pushimNjesoj) || 0, KUFIJTE.pushim),
    pergatitu: kufizo(Math.round(sekondatEPergatitjes(p) / 5) * 5, KUFIJTE.pergatitu),
    ushtrimet: p.ushtrimet.filter((r) => idx.has(r.ushtrimi)).map((r) => {
      const n = { ushtrimi: r.ushtrimi, pushim: kufizo(Math.round(r.pushim) || 0, KUFIJTE.pushim) };
      if (r.perseritje !== undefined) n.perseritje = kufizo(Math.round(r.perseritje) || 1, KUFIJTE.perseritje);
      else n.sek = kufizo(Math.round(r.sek) || 5, KUFIJTE.sek);
      return n;
    }),
  };
}

/**
 * Programi i AB-së si program për lojtarin.
 * @param {object} p programi (i pastruar)
 * @param {{pallat?, pajisja?, shpatulla?, fara?}} opsionet për ngrohjen dhe shtrirjen
 */
export function siProgram(p, opsionet = {}, biblioteka = BIBLIOTEKA) {
  const idx = indeksi(biblioteka);
  const k = kohet(p, biblioteka);
  const hapat = [];
  const muskujt = [...new Set(p.ushtrimet.flatMap((r) => idx.get(r.ushtrimi)?.muskujt || []))];
  const ns = ngrohjaDheShtrirja({ ngrohjaSek: k.ngrohja, shtrirjaSek: k.shtrirja, muskujt, ...opsionet }, biblioteka);
  hapat.push(...ns.ngrohja);
  for (let rr = 1; rr <= p.rrathe; rr++) {
    p.ushtrimet.forEach((r, i) => {
      const u = idx.get(r.ushtrimi);
      const h = { lloji: 'ushtrim', pjesa: 'puna', ushtrimi: u.id, sek: sekEReshtit(r, u), rrethi: rr };
      if (r.perseritje !== undefined) h.perseritje = r.perseritje;
      if (u.njeanshem) h.njeanshem = true;
      hapat.push(h);
      const pu = pushimiPas(p, r);
      if (i < p.ushtrimet.length - 1 && pu > 0) hapat.push({ lloji: 'pushim', pjesa: 'puna', sek: pu });
    });
    if (rr < p.rrathe && p.pushimRrethi > 0) hapat.push({ lloji: 'pushim', pjesa: 'puna', sek: p.pushimRrethi, mesRrathesh: true });
  }
  hapat.push(...ns.shtrirja);
  const hapatMe = shtoPergatitjet(hapat, sekondatEPergatitjes(p), { brendaPunes: true });
  return {
    // fokusi «mix» dhe niveli 3 vetëm që «Ndërro», «Më lehtë» dhe «Më vështirë» të punojnë te lojtari; iMi e dallon.
    versioni: 1, fokusi: 'mix', iMi: true, emri: p.emri, niveli: 3, minutat: kufizo(Math.round(k.gjithsej / 60), [5, 60]), formati: 'rrathe', pallat: !!opsionet.pallat,
    shpatulla: opsionet.shpatulla?.faza || 0, fara: opsionet.fara ?? 0, hapat: hapatMe, gjithsej: hapatMe.reduce((a, h) => a + h.sek, 0),
    pjeset: { ngrohja: k.ngrohja, puna: k.puna, shtrirja: k.shtrirja },
    ushtrimet: [...new Set(p.ushtrimet.map((r) => r.ushtrimi))],
    pershkrimi: { rrathe: p.rrathe, ushtrime: p.ushtrimet.length, iMi: true },
    hequr: { pallat: 0, shpatulla: 0, pajisja: 0 }, paralajmerimet: [],
  };
}

/**
 * «Përshtate te N min»: ndryshon rrathët dhe sasitë (përsëritjet, sekondat), por JO radhën dhe pushimet.
 * Zgjedh numrin e rrathëve që e lë sasinë sa më afër asaj që ke vënë ti.
 */
export function pershtate(p, minutat, biblioteka = BIBLIOTEKA) {
  if (!p.ushtrimet.length) return p;
  const idx = indeksi(biblioteka);
  const k0 = kohet({ ...p, rrathe: 1 }, biblioteka);
  const synimi = minutat * 60 - k0.ngrohja - k0.shtrirja;
  let mi = null;
  for (let R = KUFIJTE.rrathe[0]; R <= KUFIJTE.rrathe[1]; R++) {
    const pushimet = R * k0.pushimeNeRreth + (R - 1) * (p.pushimRrethi || sekondatEPergatitjes(p));
    const f = (synimi - pushimet) / (R * k0.puneNeRreth);
    if (f <= 0) continue;
    const larg = Math.abs(Math.log(f));
    if (!mi || larg < mi.larg) mi = { R, f, larg };
  }
  if (!mi) return { ...p, rrathe: 1 };
  const f = Math.max(0.4, Math.min(2.5, mi.f));
  const ushtrimet = p.ushtrimet.map((r) => {
    const u = idx.get(r.ushtrimi);
    if (r.perseritje !== undefined) return { ...r, perseritje: kufizo(Math.round(r.perseritje * f), [3, 100]) };
    return { ...r, sek: kufizo(Math.round((r.sek * f) / 5) * 5, [10, 600]), ...(u ? {} : {}) };
  });
  return { ...p, rrathe: mi.R, ushtrimet };
}

/** Një program i gjeneratorit (rrathë) si program i AB-së, për «Ruaje te Të mitë». */
export function ngaGjeneratori(program, emri) {
  const pare = new Map();
  for (const h of program.hapat) {
    if (h.pjesa !== 'puna' || h.lloji !== 'ushtrim' || pare.has(h.ushtrimi)) continue;
    const r = { ushtrimi: h.ushtrimi, pushim: program.pershkrimi?.pushim ?? 30 };
    if (h.perseritje !== undefined && !h.emom) r.perseritje = h.perseritje;
    else r.sek = h.njeanshem ? Math.max(10, Math.floor((h.sek - 5) / 2 / 5) * 5) : h.sek;
    pare.set(h.ushtrimi, r);
  }
  return {
    ...programIRi(emri),
    rrathe: Math.max(1, Math.min(10, program.pershkrimi?.rrathe || program.pershkrimi?.seri?.[0] || 3)),
    pushimRrethi: program.pershkrimi?.pushimRrethi ?? 60,
    ushtrimet: [...pare.values()],
  };
}
