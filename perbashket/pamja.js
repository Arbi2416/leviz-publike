// PAMJA E PËRBASHKËT: tekstet e ekraneve, biblioteka e plotë (biblioteka + ushtrimet nga videot e AB-së)
// dhe gjeneratori mbi të. PC-ja dhe iPhone-i importojnë prej këtu, që të thonë të njëjtën gjë.
import { indeksi, BIBLIOTEKA } from './biblioteka/index.js';
import { FOKUSET, NIVELET, PAJISJA_E_AB, NIVELI_I_KERCIMEVE } from './modelet.js';
import { kohaOre } from './datat.js';
import * as G from './gjeneratori.js';
import * as P from './programetEMia.js';

// ── biblioteka e plotë ────────────────────────────────────────────────────
// IDX ndryshon NË VEND kur ndryshojnë videot e AB-së, që çdo `u()` të shohë ushtrimet e reja.
export const IDX = indeksi();
let bibliotekaEPlote = BIBLIOTEKA;
let videoPer = new Map();
export const u = (id) => IDX.get(id);
export const biblioteka = () => bibliotekaEPlote;
/** Videoja që luhet në vend të figurës për këtë ushtrim (ose undefined). */
export const videoE = (id) => videoPer.get(id);
export function vendosVideot(ushtrimetEMia, harta) {
  bibliotekaEPlote = [...BIBLIOTEKA, ...ushtrimetEMia];
  IDX.clear();
  for (const x of bibliotekaEPlote) IDX.set(x.id, x);
  videoPer = harta;
}

// Gjeneratori dhe programet e AB-së me bibliotekën E PLOTË (askush s'e harron si argument).
export const ndertoProgramin = (hyrja) => G.ndertoProgramin(hyrja, biblioteka());
export const nderro = (program, id, opsionet = {}) => G.nderro(program, id, opsionet, biblioteka());
export const meLehte = (program, id, opsionet = {}) => G.meLehte(program, id, opsionet, biblioteka());
export const meVeshtire = (program, id, opsionet = {}) => G.meVeshtire(program, id, opsionet, biblioteka());
export const kohet = (p) => P.kohet(p, biblioteka());
export const pastro = (p) => P.pastro(p, biblioteka());
export const pershtate = (p, minutat) => P.pershtate(p, minutat, biblioteka());
export const siProgram = (p, opsionet = {}) => P.siProgram(p, opsionet, biblioteka());

// ── zgjedhjet e «Sot» ─────────────────────────────────────────────────────
export const ZGJEDHJET_FILLESTARE = {
  fokusi: 'mix', niveli: 3, minutat: 30, formati: 'auto', pallat: false,
  pajisja: PAJISJA_E_AB, ngrohjaShtrirja: true,
  shpatulla: 1, // AB, 19 dhjetor 2026: kufizimi i shpatullës nis nga Faza 1; ndryshohet te «Sot».
};
export const PROGRESIONI_FILLESTAR = { zhvendosjet: {}, perseritjet: {} };

/** Programi i «Sot» nga zgjedhjet, historia dhe progresioni. */
export function ndertoNga(z, seancat, progresioni, fara, shtese = {}) {
  return ndertoProgramin({
    ...shtese,
    fokusi: z.fokusi, niveli: z.niveli, minutat: z.minutat, formati: z.formati,
    pallat: z.pallat, pajisja: z.pajisja, ngrohjaShtrirja: z.ngrohjaShtrirja,
    shpatulla: z.shpatulla ? { faza: z.shpatulla } : null,
    historia: seancat.slice(0, 12).map((s) => ({ kur: s.kur, ushtrimet: s.ushtrimet })),
    zhvendosjet: progresioni.zhvendosjet, perseritjet: progresioni.perseritjet,
    sot: Date.now(), fara,
  });
}

export const FOKUSET_E_EKRANIT = [
  ['kembet', 'Këmbët', 'squat'], ['krahet', 'Krahët & shpatullat', 'pushup'], ['gjoksi-shpina', 'Gjoksi & shpina', 'row'],
  ['barku', 'Barku & trungu', 'plank'], ['mix', 'Mix', 'lunge'], ['kardio', 'Kardio', 'jack'],
  ['funksional', 'Funksional', 'squat'], ['levizshmeri', 'Lëvizshmëri', 'stretch'],
];
export const FORMATET_SIPAS_FOKUSIT = (f) => (f === 'levizshmeri' ? ['auto']
  : f === 'funksional' ? ['auto', 'amrap', 'emom', 'perkohe'] : ['auto', 'rrathe', 'seri', 'tabata', 'emom']);
export const FAZAT_E_KUFIRIT = [[1, 'Faza 1 · Qetësim'], [2, 'Faza 2 · Forcim i lehtë'], [3, 'Faza 3 · Forcim'], [4, 'Faza 4 · Kthim'], [0, 'Pa kufizim']];

export function shenimiINivelit(n) {
  const v = NIVELET[n];
  return `${v.pune} s punë / ${v.pushim} s pushim · ushtrime të shkallës ${v.shkallet[0]}–${v.shkallet[1]} · ${n >= NIVELI_I_KERCIMEVE ? 'kërcime të lejuara' : 'pa kërcime'}`;
}

/** Çfarë hoqën kufijtë nga programi, në fjalë. */
export function tekstiIHequrave(program) {
  const h = [];
  if (program.hequr?.pallat) h.push(`«Pallat» hoqi ${program.hequr.pallat} ushtrime me kërcim`);
  if (program.hequr?.shpatulla) h.push(`«Shpatulla» (Faza ${program.shpatulla}) hoqi ${program.hequr.shpatulla}`);
  if (program.hequr?.pajisja) h.push(`pajisja hoqi ${program.hequr.pajisja}`);
  return h.length ? `${h.join(' · ')}.` : '';
}

// ── emrat ─────────────────────────────────────────────────────────────────
export const koha = kohaOre;
export const EMRAT_E_FOKUSEVE = {
  kembet: 'Këmbët', krahet: 'Krahët & shpatullat', 'gjoksi-shpina': 'Gjoksi & shpina', barku: 'Barku & trungu',
  mix: 'Mix', kardio: 'Kardio', funksional: 'Funksional', levizshmeri: 'Lëvizshmëri', shpatulla: 'Shpatulla e djathtë',
};
export const emriIFokusit = (f) => EMRAT_E_FOKUSEVE[f] || FOKUSET[f] || f;
export const emriINivelit = (n) => NIVELET[n]?.emri || '';

export const FORMATET_EMRAT = {
  auto: 'Auto', rrathe: 'Rrathë me kohë', seri: 'Seri × përsëritje', tabata: 'Tabata', emom: 'Çdo minutë',
  amrap: 'AMRAP', perkohe: 'Për kohë', rrjedhe: 'Rrjedhë',
};

export const MUSKUJT = {
  'pas-kofshes': 'pas kofshës', 'shpina-poshte': 'shpina e poshtme', 'gluteusi-anash': 'gluteusi anash', aduktoret: 'aduktorët',
  'shpatullat-perpara': 'shpatullat përpara', 'gjoksi-siper': 'gjoksi i sipërm', 'shpina-siper': 'shpina e sipërme',
  'shpatullat-mbrapa': 'shpatullat mbrapa', manshetat: 'manshetat rrotulluese', 'trapezi-poshte': 'trapezi i poshtëm',
  'barku-anash': 'barku anash', 'fleksoret-e-ijes': 'fleksorët e ijës', ijet: 'ijët', 'gjoksi-poshte-klavikules': 'nën klavikulë',
  'kycet-e-kembeve': 'kyçet e këmbëve', fleksoret: 'fleksorët',
};
export const emratEMuskujve = (lista, n = 2) => lista.slice(0, n).map((m) => MUSKUJT[m] || m.replaceAll('-', ' ')).join(', ');

/** Titulli i vogël i grupit të punës, sipas formatit. */
export function pershkrimiIPunes(p) {
  const d = p.pershkrimi || {};
  switch (p.formati) {
    case 'rrathe': return `${d.rrathe} rrathë × ${d.ushtrime} ushtrime${d.rrethiIPjesshem ? ` + ${d.rrethiIPjesshem} në fund` : ''} · ${d.pune} s / ${d.pushim} s`;
    case 'seri': return `${d.ushtrime} ushtrime · seri × përsëritje · ${d.pushimSerie} s pushim`;
    case 'tabata': return `${d.blloqe.length} blloqe tabata · 20 s punë / 10 s pushim`;
    case 'emom': return `Çdo minutë · ${d.minuta} minuta · ${d.ushtrime} ushtrime me radhë`;
    case 'rrjedhe': return `${d.levizje} lëvizje pa ndalesë`;
    case 'amrap': return `AMRAP · ${d.blloqe === 2 ? `2 blloqe × ${d.minuta} min` : `${d.minuta} min`}`;
    case 'perkohe': return `Për kohë · ${d.rrathe} raunde · kufiri ${d.kufiriMin} min`;
    default: return '';
  }
}

/** Sasia e një hapi ushtrimi: «45 s», «3 × 12», «8 përs. / minutë». */
export function sasia(h) {
  if (h.emom) return h.perseritje ? `${h.perseritje} përs. / minutë` : `${h.puneSek} s / minutë`;
  if (h.seri && h.perseritje) return `${h.seri} × ${h.perseritje}`;
  if (h.seri) return `${h.seri} × ${h.sek} s`;
  return `${h.sek} s`;
}
export const sasiaNeBllok = (r) => (r.perseritje ? `${r.perseritje}` : `${r.puneSek} s`);
/** Sasia e një rreshti të listës (me «× N» kur ushtrimi përsëritet në rrathë). */
export const sasiaERreshtit = (r) => (r.hapi.emom || r.hapi.seri ? sasia(r.hapi) : (r.here > 1 ? `${r.hapi.sek} s × ${r.here}` : `${r.hapi.sek} s`));
export const tekstiIBllokut = (b) => (b.menyra === 'amrap'
  ? `AMRAP ${b.sek / 60} min · sa më shumë raunde (rreth ${b.rratheVleresim})`
  : `${b.rrathe} raunde për kohë · kufiri ${b.sek / 60} min`);

/** Ushtrimet e punës, një herë secili, me radhë, për listën e programit. */
export function rreshtatEPunes(p) {
  const pare = new Map();
  const rreshtat = [];
  for (const h of p.hapat) {
    if (h.pjesa !== 'puna') continue;
    if (h.lloji === 'blloku') { rreshtat.push({ blloku: h }); continue; }
    if (h.lloji !== 'ushtrim') continue;
    if (pare.has(h.ushtrimi)) { pare.get(h.ushtrimi).here++; continue; }
    const r = { hapi: h, here: 1 };
    pare.set(h.ushtrimi, r);
    rreshtat.push(r);
  }
  return rreshtat;
}

export function shumaEPjeses(p, pjesa) {
  return p.hapat.filter((h) => h.pjesa === pjesa).reduce((a, h) => a + h.sek, 0);
}
export const unike = (p, pjesa) => [...new Set(p.hapat.filter((h) => h.pjesa === pjesa && h.lloji === 'ushtrim').map((h) => h.ushtrimi))];

/** «Mbarove»: çfarë ndryshon herën tjetër, në fjalë. Shkalla mbizotëron mbi përsëritjet. */
export function tekstiINdryshimeve(ndryshimet) {
  const sipasUshtrimit = new Map();
  for (const n of ndryshimet) {
    const t = n.lloji === 'shkalla' ? (n.vlera > 0 ? 'një shkallë më lart' : 'një shkallë më poshtë') : `${n.vlera > 0 ? '+' : ''}${n.vlera} përsëritje`;
    if (!sipasUshtrimit.has(n.ushtrimi) || n.lloji === 'shkalla') sipasUshtrimit.set(n.ushtrimi, t);
  }
  return [...sipasUshtrimit].map(([id, t]) => `${u(id)?.emri || id}: ${t}`).join(' · ');
}
export const NDJESITE = [['lehte', 'Shumë e lehtë'], ['mire', 'Siç duhej'], ['veshtire', 'Shumë e vështirë']];

/** Titulli i seancës që po luhet (dritarja e PC-së, koka e lojtarit të iPhone-it). */
export function titulliILojes(p) {
  if (p.iMi) return p.emri;
  if (p.gatshem) return `${p.gatshem.emri} · ${emriINivelit(p.niveli)}`;
  if (p.rehab) return `Shpatulla e djathtë · Faza ${p.rehab.faza}${p.rehab.faza >= 3 ? ` · dita ${p.rehab.dita}` : ''}`;
  return `${emriIFokusit(p.fokusi)} · ${emriINivelit(p.niveli)}`;
}
