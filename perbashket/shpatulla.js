// Programi «Shpatulla e djathtë» (VENDIMET.md, 19 dhjetor 2026).
// Mjeku i AB-së ka gjetur tendinit; fizioterapisti i ka thënë të bëjë ushtrime forcimi.
// Plani: 12 javë, çdo ditë, nis butë dhe rëndohet çdo javë. Lëviz NUK bën diagnozë:
// ndjek dhimbjen dhe pyet AB-në para çdo kalimi faze.
import { BIBLIOTEKA, indeksi } from './biblioteka/index.js';

export const JAVET_E_PLANIT = 12;

// Doza për çdo javë të fazës, me radhë; kur faza zgjat më shumë, mbetet e fundit.
// `sek` = sa zgjat një seri (për çdo krah te ushtrimet me një anë); `perseritje` = për seri, për çdo krah.
const d = (seri, perseritje) => ({ seri, perseritje });
const s = (seri, sek) => ({ seri, sek });

/**
 * Fazat. Fazat 1–2: e njëjta seancë çdo ditë (ngarkesë e lehtë).
 * Fazat 3–4: dita A (ngarkesa) dhe dita B (kontroll + lëvizshmëri) me radhë, që tendini të pushojë
 * nga ngarkesa e rëndë pa humbur asnjë ditë.
 */
export const FAZAT = [
  { faza: 1, emri: 'Fillimi i butë', javet: [1, 2], ditetMin: 14, pushim: 30, celesi: 'rh-izo-jashte', objektivi: { seri: 5, sek: 40 },
    ditet: { A: [
      { id: 'rh-lavjerresi', doza: [s(1, 45)] },
      { id: 'rh-mjekra-brenda', doza: [d(1, 10)] },
      { id: 'lv-kraharori-karrige', doza: [s(1, 45)] },
      { id: 'rh-mbledhje-tehesh', doza: [d(2, 10)] },
      { id: 'rh-izo-jashte', doza: [s(4, 30), s(5, 40)] },
      { id: 'rh-izo-brenda', doza: [s(3, 30)] },
      { id: 'rh-izo-anash', doza: [s(2, 30), s(3, 30)] },
      { id: 'lv-rreshqitje-mur', doza: [d(2, 8)] },
      { id: 'sh-gjoksi-dere', doza: [s(2, 30)] },
    ] } },
  { faza: 2, emri: 'Forcim i lehtë', javet: [3, 5], ditetMin: 21, pushim: 30, celesi: 'rh-jashte-llastik', objektivi: { seri: 3, perseritje: 12 },
    ditet: { A: [
      { id: 'rh-mjekra-brenda', doza: [d(1, 10)] },
      { id: 'lv-kraharori-karrige', doza: [s(1, 45)] },
      { id: 'rh-jashte-llastik', doza: [d(2, 10), d(2, 12), d(3, 12)] },
      { id: 'rh-brenda-llastik', doza: [d(2, 10), d(2, 12)] },
      { id: 'terheqje-llastik', doza: [d(2, 12), d(3, 12), d(3, 15)] },
      { id: 'rh-shtytje-plus-mur', doza: [d(2, 10), d(3, 10), d(3, 12)] },
      { id: 'hapje-llastiku', doza: [d(2, 12), d(2, 15), d(3, 15)] },
      { id: 'rh-y-shtrire', doza: [d(2, 8), d(2, 10), d(2, 12)] },
      { id: 'sh-gjoksi-dere', doza: [s(2, 30)] },
    ] } },
  { faza: 3, emri: 'Forcim', javet: [6, 9], ditetMin: 28, pushim: 40, celesi: 'rh-jashte-90', objektivi: { seri: 3, perseritje: 12 },
    ditet: {
      A: [
        { id: 'rh-mjekra-brenda', doza: [d(1, 10)] },
        { id: 'lv-liber-hapur', doza: [s(1, 45)] },
        { id: 'rh-jashte-90', doza: [d(2, 10), d(3, 10), d(3, 12)] },
        { id: 'face-pull', doza: [d(3, 10), d(3, 12), d(3, 12), d(3, 15)] },
        { id: 'terheqje-llastik-njedore', doza: [d(2, 10), d(3, 10), d(3, 10), d(3, 12)] },
        { id: 'rh-scaption', doza: [d(2, 10), d(2, 12), d(3, 12)] },
        { id: 'rh-shtytje-plus-karrige', doza: [d(2, 10), d(3, 10), d(3, 12)] },
        { id: 'sh-gjoksi-dere', doza: [s(2, 30)] },
      ],
      B: [
        { id: 'rh-lavjerresi', doza: [s(1, 45)] },
        { id: 'lv-kraharori-karrige', doza: [s(1, 45)] },
        { id: 'rh-jashte-anash-shtrire', doza: [d(2, 12), d(2, 15)] },
        { id: 'rh-t-shtrire', doza: [d(2, 10), d(2, 12)] },
        { id: 'rh-w-llastik', doza: [d(2, 12), d(2, 15)] },
        { id: 'rh-rreshqitje-mur-llastik', doza: [d(2, 8), d(2, 10)] },
        { id: 'sh-shpatulla-perpara', doza: [s(2, 30)] },
        { id: 'sh-gjoksi-dere', doza: [s(2, 30)] },
      ],
    } },
  { faza: 4, emri: 'Kthim', javet: [10, 12], ditetMin: 0, pushim: 45, celesi: null, objektivi: null,
    ditet: {
      A: [
        { id: 'lv-liber-hapur', doza: [s(1, 45)] },
        { id: 'rh-jashte-ekscentrik', doza: [d(2, 8), d(3, 8), d(3, 10)] },
        { id: 'shtyrje-mbi-koke-llastik', doza: [d(3, 8), d(3, 10), d(3, 12)] },
        { id: 'shtytje-gjunje', doza: [d(3, 8), d(3, 10), d(3, 12)] },
        { id: 'terheqje-llastik-pauze', doza: [d(3, 10), d(3, 12)] },
        { id: 'rh-darrase-plus', doza: [d(2, 8), d(3, 8), d(3, 10)] },
        { id: 'sh-gjoksi-dere', doza: [s(2, 30)] },
      ],
      B: [
        { id: 'rh-lavjerresi', doza: [s(1, 45)] },
        { id: 'face-pull', doza: [d(3, 12), d(3, 15)] },
        { id: 'rh-w-llastik', doza: [d(2, 15)] },
        { id: 'rh-rreshqitje-mur-llastik', doza: [d(2, 10), d(3, 10)] },
        { id: 'rh-t-shtrire', doza: [d(2, 12)] },
        { id: 'triceps-llastik', doza: [d(2, 12)] },
        { id: 'sh-shpatulla-perpara', doza: [s(2, 30)] },
        { id: 'sh-tricepsi', doza: [s(2, 30)] },
        { id: 'sh-gjoksi-dere', doza: [s(2, 30)] },
      ],
    } },
];

export const KUFIJTE_E_DHIMBJES = { vazhdo: 3, ule: 5 }; // 0–3 vazhdo · 4–5 ule · 6+ ndalo

/** Vendimi gjatë ushtrimit, nga dhimbja 0–10. */
export function vendimiIDhimbjes(dhimbja) {
  if (!Number.isInteger(dhimbja) || dhimbja < 0 || dhimbja > 10) throw new Error(`Dhimbja duhet 0–10: ${dhimbja}`);
  if (dhimbja <= KUFIJTE_E_DHIMBJES.vazhdo) return 'vazhdo';
  if (dhimbja <= KUFIJTE_E_DHIMBJES.ule) return 'ule';
  return 'ndalo';
}

/**
 * Sa duhet lehtësuar seanca e sotme (0 = normal, 1 = një seri më pak, 2 = seanca e fazës së mëparshme).
 * @param {object|null} eFundit  seanca e fundit { dhimbjaMax }
 * @param {string|null} mengjesi «si ishte mëngjesi pas saj»: 'me-mire' | 'njesoj' | 'me-keq'
 * @param {number} [dhimbjaTani]  dhimbja para seancës; 4–5 → të paktën një seri më pak
 */
export function lehtesimi(eFundit, mengjesi, dhimbjaTani = 0) {
  let l = 0;
  if (eFundit && eFundit.dhimbjaMax >= 6) l = 2;
  else if (mengjesi === 'me-keq') l = 1;
  if (dhimbjaTani >= 4 && dhimbjaTani <= 5) l = Math.max(l, 1);
  return l;
}

const DITA = 86400000;

/**
 * Ku është AB-ja në plan sot: java e planit (1–12, më shumë = mirëmbajtje), java brenda fazës,
 * dhe dita A/B. Dita B vjen pas një dite A të së njëjtës fazë; një ditë e humbur s'e prish radhën.
 * @param {{fillimiIPlanit:number, faza:number, seancat:Array<{kur,faza,dita}>, sot:number}} o
 */
export function planiIDites({ fillimiIPlanit, faza, seancat = [], sot }) {
  const fz = FAZAT.find((f) => f.faza === faza);
  if (!fz) throw new Error(`Faza duhet 1–4: ${faza}`);
  const teFazes = seancat.filter((x) => x.faza === faza).sort((a, b) => a.kur - b.kur);
  const fillimiIFazes = teFazes.length ? teFazes[0].kur : sot;
  const javaEPlanit = Math.floor((sot - (fillimiIPlanit ?? sot)) / (7 * DITA)) + 1;
  const javaNeFaze = Math.floor((sot - fillimiIFazes) / (7 * DITA)) + 1;
  const eFundit = teFazes[teFazes.length - 1];
  const dita = fz.ditet.B && eFundit?.dita === 'A' ? 'B' : 'A';
  return { faza, javaEPlanit, javaNeFaze, dita, kaDiteB: !!fz.ditet.B, mbaroiPlani: javaEPlanit > JAVET_E_PLANIT };
}

/** Doza e një ushtrimi për javën `java` të fazës (1, 2, …). */
export const dozaPerJaven = (u, java) => u.doza[Math.min(Math.max(1, java), u.doza.length) - 1];

/**
 * Ndërton hapat e seancës së shpatullës. Të dy krahët, i djathti i pari: ndërsa punon njëri,
 * tjetri pushon — prandaj pushimi mes serive është i shkurtër.
 * @param {number} faza
 * @param {number} [lehtesim] 0 | 1 (një seri më pak) | 2 (dita A e javës së fundit të fazës së mëparshme)
 * @param {{java?:number, dita?:'A'|'B'}} [kur]
 */
export function seancaEShpatulles(faza, lehtesim = 0, kur = {}, biblioteka = BIBLIOTEKA) {
  const idx = indeksi(biblioteka);
  const fz = FAZAT.find((f) => f.faza === faza);
  if (!fz) throw new Error(`Faza duhet 1–4: ${faza}`);
  let burimi = fz, java = kur.java ?? 1, dita = kur.dita === 'B' && fz.ditet.B ? 'B' : 'A';
  if (lehtesim >= 2 && faza > 1) {
    burimi = FAZAT[faza - 2];
    java = burimi.javet[1] - burimi.javet[0] + 1;
    dita = 'A';
  }
  const hapat = [];
  for (const x of burimi.ditet[dita]) {
    const u = idx.get(x.id);
    if (!u) throw new Error(`Mungon ushtrimi ${x.id}`);
    const doza = dozaPerJaven(x, java);
    const seri = Math.max(1, doza.seri - (lehtesim === 1 && doza.seri > 1 ? 1 : 0));
    const anet = u.njeanshem ? 2 : 1;
    const njeSeri = doza.sek !== undefined ? doza.sek * anet + (anet > 1 ? 5 : 0)
      : Math.ceil(((doza.perseritje * u.tempo * anet) + (anet > 1 ? 5 : 0)) / 5) * 5;
    // Pushimi: mes ushtrimeve sipas fazës; mes serive të një ushtrimi me një krah vetëm 15 s
    // (njëri krah pushon ndërsa punon tjetri); mes serive të shtrirjes 10 s.
    const mesSerive = u.lloji === 'shtrirje' ? 10 : u.njeanshem ? 15 : burimi.pushim;
    const mesUshtrimeve = u.lloji === 'shtrirje' ? Math.min(15, burimi.pushim) : burimi.pushim;
    for (let k = 1; k <= seri; k++) {
      if (hapat.length) hapat.push({ lloji: 'pushim', pjesa: 'puna', sek: k === 1 ? mesUshtrimeve : mesSerive });
      const h = { lloji: 'ushtrim', pjesa: 'puna', ushtrimi: u.id, sek: njeSeri, seria: k, seri };
      if (doza.perseritje !== undefined) h.perseritje = doza.perseritje;
      if (u.njeanshem) { h.njeanshem = true; h.anaEPare = 'djathte'; }
      hapat.push(h);
    }
  }
  return { faza: burimi.faza, java, dita, lehtesim, hapat, gjithsej: hapat.reduce((a, h) => a + h.sek, 0) };
}


/**
 * Kriteret për fazën tjetër. Kalimi bëhet VETËM kur AB-ja thotë po — kjo vetëm raporton.
 * @param {number} faza  faza aktuale
 * @param {Array} seancat [{ kur, faza, dhimbjaMax, mengjesi, celesiIPlote }]
 */
export function kriteretPerFazen(faza, seancat, sot) {
  const fz = FAZAT.find((f) => f.faza === faza);
  if (!fz || faza === 4) return { gati: false, kriteret: [] };
  const teFazes = seancat.filter((s) => s.faza === faza).sort((a, b) => a.kur - b.kur);
  const fillimi = teFazes.length ? teFazes[0].kur : sot;
  const ditet = Math.floor((sot - fillimi) / DITA);
  const katerTeFundit = teFazes.slice(-4);
  const o = fz.objektivi;
  const kriteret = [
    { teksti: `Të paktën ${fz.ditetMin} ditë (${fz.ditetMin / 7} javë) në Fazën ${faza}`, ok: ditet >= fz.ditetMin },
    { teksti: '4 seanca rresht me dhimbje ≤ 2', ok: katerTeFundit.length === 4 && katerTeFundit.every((s) => s.dhimbjaMax <= 2) },
    { teksti: o.sek ? `${o.seri} × ${o.sek} s pa dhimbje te ushtrimi kryesor` : `${o.seri} × ${o.perseritje} pa dhimbje te ushtrimi kryesor`,
      ok: teFazes.length > 0 && teFazes[teFazes.length - 1].celesiIPlote === true },
    { teksti: 'Mëngjeset pas pa përkeqësim', ok: katerTeFundit.length > 0 && katerTeFundit.every((s) => s.mengjesi !== 'me-keq') },
  ];
  return { gati: kriteret.every((k) => k.ok), kriteret };
}

/**
 * Mpirja: AB-ja e ka ndonjëherë dhe fizioterapisti e di. Lëviz e shënon; kur përsëritet,
 * ose vjen bashkë me dhimbje të fortë, kujton fizioterapistin.
 */
export function paralajmerimIMpirjes(seancat) {
  const tri = [...seancat].sort((a, b) => b.kur - a.kur).slice(0, 3);
  const meMpirje = tri.filter((s) => s.mpirje).length;
  if (tri.some((s) => s.mpirje && s.dhimbjaMax >= 6)) {
    return { lloji: 'mpirje-dhimbje', teksti: 'Mpirje bashkë me dhimbje të fortë. Ndalo forcimin dhe fol me fizioterapistin para seancës tjetër.' };
  }
  if (meMpirje >= 2) {
    return { lloji: 'mpirje-perseritet', teksti: `Mpirja u shfaq në ${meMpirje} nga ${tri.length} seancat e fundit. Tregoja fizioterapistit — dhe cilat ushtrime e nxitën.` };
  }
  return null;
}
