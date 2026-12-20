// «Videot e mia» (ANALIZA.md §5, mokapi 1 D): video → ushtrim i ri, → ushtrim i bibliotekës, ose → copa.
// Videoja lexohet në vend (shtegu është i çdo pajisjeje veç); këtu janë vetëm të dhënat, të njëjta për PC dhe iPhone.
import { MODELET } from './modelet.js';
import { normalizo } from './biblioteka/index.js';

export const LIDHJET = ['ri', 'biblioteka', 'copa'];
/** Modelet që mund t'i japë AB-ja një ushtrimi të vet (ato që hyjnë te gjeneratori). */
export const MODELET_E_LEJUARA = Object.keys(MODELET).filter((m) => MODELET[m].fokuset.length && m !== 'shtrirje' && m !== 'levizshmeri');

const kufizo = (x, a, b) => Math.max(a, Math.min(b, x));
const numer = (x, d) => (Number.isFinite(Number(x)) ? Number(x) : d);

/** Të dhënat e reja të një videoje. */
export function teDhenatERe(kohezgjatja = 0) {
  return {
    fillimi: 0, fundi: kohezgjatja || 0, perserit: true, shpejtesia: 1, pasqyre: false, paZe: true,
    lidhja: null, // { lloji: 'ri', ushtrimi: {...} } | { lloji: 'biblioteka', id } | { lloji: 'copa', copat: [...] }
  };
}

/** Ushtrimi i ri nga një video, me vlerat e zakonshme. */
export function ushtrimIRi(emri = 'Ushtrimi im') {
  return { emri, modeli: 'squat', matja: 'perseritje', njeanshem: false, kercim: false, shkalla: 3, shpatulla: false };
}

/** Pastron të dhënat e një videoje (vlerat brenda kufijve, lidhja e vlefshme). */
export function pastroTeDhenat(d, kohezgjatja, idte = new Set()) {
  const K = kohezgjatja > 0 ? kohezgjatja : Infinity;
  const fillimi = kufizo(numer(d.fillimi, 0), 0, Number.isFinite(K) ? K : 1e9);
  let fundi = kufizo(numer(d.fundi, K), 0, Number.isFinite(K) ? K : 1e9);
  if (fundi <= fillimi) fundi = Number.isFinite(K) ? K : fillimi + 1;
  const out = {
    fillimi, fundi, perserit: d.perserit !== false, shpejtesia: kufizo(numer(d.shpejtesia, 1), 0.25, 2),
    pasqyre: !!d.pasqyre, paZe: d.paZe !== false, lidhja: null,
  };
  const l = d.lidhja;
  if (l?.lloji === 'ri') out.lidhja = { lloji: 'ri', ushtrimi: pastroUshtrimin(l.ushtrimi) };
  else if (l?.lloji === 'biblioteka' && (!idte.size || idte.has(l.id))) out.lidhja = { lloji: 'biblioteka', id: l.id };
  else if (l?.lloji === 'copa' && Array.isArray(l.copat)) {
    const copat = l.copat
      .map((c) => ({ ...pastroUshtrimin(c), fillimi: kufizo(numer(c.fillimi, 0), 0, 1e9), fundi: kufizo(numer(c.fundi, 0), 0, 1e9) }))
      .filter((c) => c.fundi - c.fillimi >= 1)
      .sort((a, b) => a.fillimi - b.fillimi);
    out.lidhja = { lloji: 'copa', copat };
  }
  return out;
}

function pastroUshtrimin(x = {}) {
  return {
    emri: String(x.emri || 'Ushtrimi im').slice(0, 60),
    modeli: MODELET_E_LEJUARA.includes(x.modeli) ? x.modeli : 'squat',
    matja: x.matja === 'kohe' ? 'kohe' : 'perseritje',
    njeanshem: !!x.njeanshem, kercim: !!x.kercim,
    shkalla: kufizo(Math.round(numer(x.shkalla, 3)), 1, 10),
    shpatulla: !!x.shpatulla,
  };
}

/** Ushtrimi i bibliotekës nga një ushtrim i AB-së (burimi 'imi'). */
function siUshtrim(id, x, video) {
  return normalizo({
    id, emri: x.emri, burimi: 'imi', lloji: 'pune', modeli: x.modeli, familja: id, shkalla: x.shkalla, matja: x.matja,
    njeanshem: x.njeanshem, kercim: x.kercim, shpatulla: x.shpatulla ? 3 : 0, per: MODELET[x.modeli].fokuset,
    muskujt: [], pajisja: [], tempo: x.matja === 'perseritje' ? 3 : 0, met: x.kercim ? 8 : 5, figura: null, video,
    info: { ndjen: 'Ushtrimi yt, nga videoja jote.' },
  });
}

/**
 * Ushtrimet e AB-së nga videot («ushtrim i ri» dhe «copa»).
 * @param {Array<{uuid, emri, teDhenat}>} videot
 */
export function ushtrimetNgaVideot(videot) {
  const out = [];
  for (const v of videot) {
    const d = v.teDhenat || {};
    const luajtja = { perserit: d.perserit !== false, shpejtesia: d.shpejtesia || 1, pasqyre: !!d.pasqyre, paZe: d.paZe !== false };
    if (d.lidhja?.lloji === 'ri') {
      out.push(siUshtrim(`v-${v.uuid}`, d.lidhja.ushtrimi, { uuid: v.uuid, fillimi: d.fillimi, fundi: d.fundi, ...luajtja }));
    } else if (d.lidhja?.lloji === 'copa') {
      d.lidhja.copat.forEach((c, k) => out.push(siUshtrim(`v-${v.uuid}-${k + 1}`, c, { uuid: v.uuid, fillimi: c.fillimi, fundi: c.fundi, ...luajtja })));
    }
  }
  return out;
}

/** id e ushtrimit → videoja që luhet në vend të figurës (për bibliotekën dhe për ushtrimet e AB-së). */
export function videoPerUshtrimet(videot) {
  const m = new Map();
  for (const v of videot) {
    const d = v.teDhenat || {};
    if (d.lidhja?.lloji === 'biblioteka') {
      m.set(d.lidhja.id, { uuid: v.uuid, fillimi: d.fillimi, fundi: d.fundi, perserit: d.perserit !== false, shpejtesia: d.shpejtesia || 1, pasqyre: !!d.pasqyre, paZe: d.paZe !== false });
    }
  }
  for (const u of ushtrimetNgaVideot(videot)) m.set(u.id, u.video);
  return m;
}

/** «Prije në copa»: kufijtë e shënuar (sekonda) → copat, me emrat dhe matjet e mëparshme kur ka. */
export function copatNgaKufijte(kufijte, kohezgjatja, teVjetrat = []) {
  const pikat = [...new Set([0, ...kufijte.filter((t) => t > 0 && t < kohezgjatja).map((t) => Math.round(t * 10) / 10), kohezgjatja])].sort((a, b) => a - b);
  const copat = [];
  for (let k = 0; k < pikat.length - 1; k++) {
    const v = teVjetrat[k] || ushtrimIRi(`Copa ${k + 1}`);
    copat.push({ ...pastroUshtrimin(v), fillimi: pikat[k], fundi: pikat[k + 1] });
  }
  return copat.filter((c) => c.fundi - c.fillimi >= 1);
}

/** Emri i lidhjes, për listën e videove. */
export function pershkrimiILidhjes(d, emriIUshtrimit = (id) => id) {
  const l = d?.lidhja;
  if (!l) return 'E palidhur';
  if (l.lloji === 'ri') return `Ushtrim i ri · ${l.ushtrimi.matja === 'kohe' ? 'kohë' : 'përsëritje'}`;
  if (l.lloji === 'biblioteka') return `→ ${emriIUshtrimit(l.id)} (biblioteka)`;
  return `${l.copat.length} copa → ${l.copat.length} ushtrime`;
}
