// Historia: ditët e stërvitjes dhe minutat (VENDIMET.md: pauzat nuk numërohen).
import { celesiDites, fillimiIJaves } from './datat.js';
import { BIBLIOTEKA, indeksi } from './biblioteka/index.js';

/**
 * Sekondat aktive nga ngjarjet e lojtarit. Pauzat nuk numërohen.
 * @param {Array<{lloji:'nis'|'pauze'|'vazhdo'|'mbaro', kur:number}>} ngjarjet
 * @param {number} [tani] për një seancë që ende s'ka mbaruar
 */
export function kohaAktive(ngjarjet, tani) {
  let sek = 0, nga = null;
  for (const n of [...ngjarjet].sort((a, b) => a.kur - b.kur)) {
    if ((n.lloji === 'nis' || n.lloji === 'vazhdo') && nga === null) nga = n.kur;
    else if ((n.lloji === 'pauze' || n.lloji === 'mbaro') && nga !== null) { sek += n.kur - nga; nga = null; }
  }
  if (nga !== null && tani !== undefined && tani > nga) sek += tani - nga;
  return Math.round(sek / 1000);
}

const minuta = (sek) => Math.round(sek / 60);

/**
 * Kalendari i një muaji: { dita: { minuta, seanca, shpatulla } }.
 * @param {Array<{kur:number, kohezgjatja:number, shpatulla?:boolean}>} seancat  kohezgjatja në sekonda
 * @param {number} muaji 1–12
 */
export function ditetEMuajit(seancat, viti, muaji) {
  const sek = {}, r = {};
  for (const s of seancat) {
    const d = new Date(s.kur);
    if (d.getFullYear() !== viti || d.getMonth() + 1 !== muaji) continue;
    const k = d.getDate();
    r[k] ??= { minuta: 0, seanca: 0, shpatulla: false };
    sek[k] = (sek[k] || 0) + s.kohezgjatja;
    r[k].seanca++;
    if (s.shpatulla) r[k].shpatulla = true;
  }
  for (const k in r) r[k].minuta = minuta(sek[k]);
  return r;
}

/** Përmbledhja: java dhe muaji i `sot`, dhe sa javë rresht me ≥ 3 seanca. */
export function permbledhja(seancat, sot, pragu = 3) {
  const fj = fillimiIJaves(sot);
  const d = new Date(sot);
  const java = { seanca: 0, minuta: 0 }, muaji = { seanca: 0, minuta: 0 };
  let sj = 0, sm = 0;
  for (const s of seancat) {
    if (s.kur > sot) continue;
    if (s.kur >= fj) { java.seanca++; sj += s.kohezgjatja; }
    const ds = new Date(s.kur);
    if (ds.getFullYear() === d.getFullYear() && ds.getMonth() === d.getMonth()) { muaji.seanca++; sm += s.kohezgjatja; }
  }
  java.minuta = minuta(sj);
  muaji.minuta = minuta(sm);

  // Javët rresht: java aktuale numërohet po ka arritur pragun; po s'e ka arritur, s'e prish serinë.
  const sipasJaves = new Map();
  for (const s of seancat) {
    if (s.kur > sot) continue;
    const k = fillimiIJaves(s.kur);
    sipasJaves.set(k, (sipasJaves.get(k) || 0) + 1);
  }
  let javetRresht = 0;
  let k = fj;
  if ((sipasJaves.get(k) || 0) < pragu) k = fillimiIJaves(k - 86400000);
  while ((sipasJaves.get(k) || 0) >= pragu) { javetRresht++; k = fillimiIJaves(k - 86400000); }
  return { java, muaji, javetRresht };
}

/** Minutat për javë, n javët e fundit (më e vjetra e para). */
export function minutatPerJave(seancat, sot, n = 12) {
  const javet = [];
  let k = fillimiIJaves(sot);
  for (let i = 0; i < n; i++) { javet.unshift(k); k = fillimiIJaves(k - 86400000); }
  const sek = new Map(javet.map((j) => [j, 0]));
  for (const s of seancat) {
    if (s.kur > sot) continue;
    const j = fillimiIJaves(s.kur);
    if (sek.has(j)) sek.set(j, sek.get(j) + s.kohezgjatja);
  }
  return javet.map((j) => ({ fillimi: celesiDites(j), minuta: minuta(sek.get(j)) }));
}

const MET_PUSHIM = 1.3;

/** Vlerësim kalorish: MET × 3,5 × kg / 200 × minuta. Pa peshë → null (s'shfaqet). */
export function vleresoKcal(hapat, peshaKg, biblioteka = BIBLIOTEKA) {
  if (!peshaKg) return null;
  const idx = indeksi(biblioteka);
  let kcal = 0;
  for (const h of hapat) {
    let met = MET_PUSHIM;
    if (h.lloji === 'ushtrim') met = idx.get(h.ushtrimi)?.met ?? 3.5;
    else if (h.lloji === 'blloku') {
      const m = h.ushtrimet.map((r) => idx.get(r.ushtrimi)?.met ?? 3.5);
      met = m.reduce((a, b) => a + b, 0) / m.length;
    }
    kcal += (met * 3.5 * peshaKg / 200) * (h.sek / 60);
  }
  return Math.round(kcal);
}
