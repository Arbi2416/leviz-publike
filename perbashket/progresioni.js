// Progresioni pas seancës (ANALIZA.md §2): ngrihet NJË gjë në herë — fillimisht përsëritjet,
// pastaj shkalla e familjes. Ulja është po aq e lehtë sa ngritja.
import { BIBLIOTEKA, indeksi } from './biblioteka/index.js';

export const KUFIRI_I_SHKALLES = 3;      // zhvendosja e familjes: −3…+3
export const KUFIRI_I_PERSERITJEVE = 6;  // delta e përsëritjeve: −6…+6
const PRAGU = 4;                          // kur delta arrin ±4 → shkalla ndryshon dhe delta kthehet 0

const kufizo = (x, a, b) => Math.max(a, Math.min(b, x));

/**
 * @param {{zhvendosjet:object, perseritjet:object}} gjendja
 * @param {{ushtrimet:string[], ndjesia:'lehte'|'mire'|'veshtire', shenimet?:object}} seanca
 *        shenimet: { id: 'ok' | 'veshtire' } (opsionale)
 * @returns {{gjendja, ndryshimet:Array}}
 */
export function perditeso(gjendja, seanca, biblioteka = BIBLIOTEKA) {
  if (!['lehte', 'mire', 'veshtire'].includes(seanca.ndjesia)) throw new Error(`Ndjesi e panjohur: ${seanca.ndjesia}`);
  const idx = indeksi(biblioteka);
  const z = { ...(gjendja.zhvendosjet || {}) };
  const p = { ...(gjendja.perseritjet || {}) };
  const shenimet = seanca.shenimet || {};
  const kaShenime = Object.keys(shenimet).length > 0;
  const ndryshimet = [];
  const familjetEPrekura = new Set();

  const ndryshoShkallen = (u, d) => {
    if (familjetEPrekura.has(u.familja)) return;
    const para = z[u.familja] || 0;
    const pas = kufizo(para + d, -KUFIRI_I_SHKALLES, KUFIRI_I_SHKALLES);
    if (pas !== para) { z[u.familja] = pas; ndryshimet.push({ ushtrimi: u.id, lloji: 'shkalla', vlera: d }); }
    familjetEPrekura.add(u.familja);
  };
  const ndryshoPerseritjet = (u, d) => {
    let v = kufizo((p[u.id] || 0) + d, -KUFIRI_I_PERSERITJEVE, KUFIRI_I_PERSERITJEVE);
    if (v >= PRAGU) { ndryshoShkallen(u, +1); v = 0; }
    else if (v <= -PRAGU) { ndryshoShkallen(u, -1); v = 0; }
    p[u.id] = v;
    ndryshimet.push({ ushtrimi: u.id, lloji: 'perseritje', vlera: d });
  };

  for (const id of new Set(seanca.ushtrimet)) {
    const u = idx.get(id);
    if (!u || u.lloji !== 'pune') continue;
    const sh = shenimet[id];
    if (sh === 'veshtire') { ndryshoShkallen(u, -1); p[id] = 0; continue; } // ulja: menjëherë
    if (seanca.ndjesia === 'veshtire') { if (!kaShenime) ndryshoPerseritjet(u, -2); continue; }
    if (seanca.ndjesia === 'lehte') { ndryshoPerseritjet(u, +2); continue; }
    if (sh === 'ok') ndryshoPerseritjet(u, +1);
  }
  return { gjendja: { zhvendosjet: z, perseritjet: p }, ndryshimet };
}
