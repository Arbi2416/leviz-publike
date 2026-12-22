// Gjeneratori: ndërton programin NË ÇAST nga fokusi, vështirësia dhe minutat (ANALIZA.md §2).
// JS i pastër: pa Node, pa React. E njëjta farë → i njëjti program.
import { shtoPergatitjet, PERGATITJA_SEK } from './pergatitja.js';
import { MODELET, NIVELET, NIVELI_I_KERCIMEVE, PAJISJA_E_AB } from './modelet.js';
import { meFare, fareERe } from './rastesia.js';
import { BIBLIOTEKA, indeksi } from './biblioteka/index.js';

/** Shabllonet e lëvizjeve: çdo vend pranon disa modele, me radhë përparësie. */
export const SHABLLONET = {
  'kembet':        [['squat'], ['lunge'], ['gluteus'], ['izometrike-kembe', 'pulpat'], ['kercim-kembe', 'anash'], ['anash', 'pulpat']],
  'krahet':        [['shtytje-h'], ['terheqje'], ['triceps'], ['shtytje-v', 'shpatulla-anash'], ['biceps'], ['shpatulla-anash', 'terheqje']],
  'gjoksi-shpina': [['shtytje-h'], ['terheqje'], ['shtytje-h'], ['terheqje'], ['shpina-poshte'], ['kunder-shtrirjes']],
  'barku':         [['kunder-shtrirjes'], ['perkulje'], ['rrotullim'], ['anash-trung'], ['kembet-bark'], ['dinamik-bark']],
  'kardio':        [['kardio'], ['kercim-kembe', 'kardio'], ['dinamik-bark'], ['kardio'], ['kardio'], ['kercim-kembe', 'kardio']],
  // Mix: poshtë → sipër → trung → kardio, me radhë (si rrethi 7-minutësh).
  'mix':           [['squat', 'lunge'], ['shtytje-h'], ['kunder-shtrirjes', 'anash-trung'], ['kardio', 'kercim-kembe'],
                    ['gluteus'], ['terheqje'], ['perkulje', 'rrotullim', 'kembet-bark'], ['lunge', 'anash']],
  // Funksional (stil CrossFit — emri i markës s'përdoret): lëvizje të përbëra + kardio, në AMRAP / EMOM / për kohë.
  'funksional':    [['squat', 'kercim-kembe'], ['shtytje-h'], ['kardio'], ['terheqje'], ['gluteus', 'lunge'],
                    ['dinamik-bark', 'kunder-shtrirjes'], ['shtytje-v', 'kercim-kembe']],
};

/** Fokuset ku radha e shabllonit mbahet (alternimi është qëllimi). Të tjerat renditen. */
const RADHA_E_SHABLLONIT = new Set(['mix', 'kardio', 'barku', 'funksional']);

const PARESIA = {
  'squat': 0, 'lunge': 0, 'shtytje-h': 0, 'shtytje-v': 0, 'terheqje': 0,
  'gluteus': 1, 'anash': 1, 'triceps': 1, 'biceps': 1, 'shpatulla-anash': 1,
  'kercim-kembe': 1.5, 'kardio': 1.5, 'dinamik-bark': 1.5,
  'pulpat': 2, 'izometrike-kembe': 2, 'shpina-poshte': 2,
  'kunder-shtrirjes': 2.5, 'perkulje': 2.5, 'rrotullim': 2.5, 'anash-trung': 2.5, 'kembet-bark': 2.5,
};

export const FORMATET = ['auto', 'rrathe', 'seri', 'tabata', 'emom', 'amrap', 'perkohe'];
const FORMATET_FUNKSIONALE = ['amrap', 'emom', 'perkohe'];

const PUSHIMI_PARA_FINALES = 15;
const FINALJA_MAX = 60;

// ───────────────────────── ndihmës ─────────────────────────
const kufizo = (x, a, b) => Math.max(a, Math.min(b, x));
const poshte5 = (x) => Math.floor(x / 5) * 5;
const lart5 = (x) => Math.ceil(x / 5) * 5;

/** Ndarja e minutave: ngrohja / puna / shtrirja, në sekonda (ANALIZA.md §2). */
export function ndaMinutat(minutat, meNgrohjeShtrirje = true) {
  const T = minutat * 60;
  if (!meNgrohjeShtrirje) return { ngrohja: 0, puna: T, shtrirja: 0 };
  if (T < 600) return { ngrohja: 60, puna: T - 120, shtrirja: 60 };
  const ngrohja = kufizo(Math.floor((0.12 * T) / 30) * 30, 120, 480);
  const shtrirja = kufizo(Math.floor((0.10 * T) / 30) * 30, 90, 360);
  return { ngrohja, puna: T - ngrohja - shtrirja, shtrirja };
}

/** Pse s'lejohet një ushtrim (null = lejohet). */
export function arsyejaEPengeses(u, o) {
  if (!u.pajisja.every((p) => o.pajisja.includes(p))) return 'pajisja';
  if (u.kercim && o.pallat) return 'pallat';
  if (u.kercim && o.niveli < NIVELI_I_KERCIMEVE && u.lloji === 'pune') return 'niveli';
  if (o.shpatulla && u.shpatulla && u.shpatulla > o.shpatulla.faza) return 'shpatulla';
  if (o.perjashtuar.includes(u.id)) return 'perjashtuar';
  if (o.vetemMeVideo && u.lloji === 'pune' && !o.vetemMeVideo.includes(u.id)) return 'video';
  return null;
}

function plotesoOpsionet(hyrja) {
  const o = {
    fokusi: 'mix', niveli: 3, minutat: 30, formati: 'auto',
    pajisja: PAJISJA_E_AB, pallat: false, shpatulla: null,
    ngrohjaShtrirja: true, perjashtuar: [], vetemMeVideo: null, ritmi: null,
    historia: [], zhvendosjet: {}, perseritjet: {}, sot: null, fara: undefined,
    ...hyrja,
  };
  if (!SHABLLONET[o.fokusi] && o.fokusi !== 'levizshmeri') throw new Error(`Fokus i panjohur: ${o.fokusi}`);
  if (!Number.isInteger(o.niveli) || !NIVELET[o.niveli]) throw new Error(`Niveli duhet 1–5: ${o.niveli}`);
  if (!Number.isInteger(o.minutat) || o.minutat < 5 || o.minutat > 60) throw new Error(`Minutat duhet 5–60: ${o.minutat}`);
  if (!FORMATET.includes(o.formati)) throw new Error(`Format i panjohur: ${o.formati}`);
  if (o.shpatulla && ![1, 2, 3, 4].includes(o.shpatulla.faza)) throw new Error('Faza e shpatullës duhet 1–4');
  if (o.fara === undefined || o.fara === null) o.fara = fareERe();
  o.fara = o.fara >>> 0;
  return o;
}

export function formatiAuto(fokusi, niveli, fara = 0) {
  if (fokusi === 'levizshmeri') return 'rrjedhe';
  if (fokusi === 'funksional') return FORMATET_FUNKSIONALE[(fara >>> 0) % 3];
  if (['kembet', 'krahet', 'gjoksi-shpina'].includes(fokusi)) return 'seri';
  if (fokusi === 'kardio' && niveli >= 5) return 'tabata';
  return 'rrathe';
}

/** Lodhja e muskujve (0–1) nga seancat e 72 orëve të fundit. */
export function lodhja(historia, sot, idx) {
  const l = {};
  if (!sot) return l;
  for (const s of historia) {
    const ore = (sot - s.kur) / 3600000;
    if (ore < 0 || ore >= 72) continue;
    const pesha = 1 - ore / 72;
    for (const id of s.ushtrimet || []) {
      const u = idx.get(id);
      if (!u) continue;
      for (const m of u.muskujt) l[m] = Math.min(1, (l[m] || 0) + 0.35 * pesha);
    }
  }
  return l;
}

function teFundit(historia, n = 2) {
  const s = [...historia].sort((a, b) => b.kur - a.kur).slice(0, n);
  return new Set(s.flatMap((x) => x.ushtrimet || []));
}

// ───────────────────────── zgjedhja ─────────────────────────
function dritarja(o, familja) {
  const [lo, hi] = NIVELET[o.niveli].shkallet;
  const z = o.zhvendosjet[familja] || 0;
  return [kufizo(lo + z, 1, 10), kufizo(hi + z, 1, 10)];
}

function piket(u, o, ctx, rng) {
  const [lo, hi] = dritarja(o, u.familja);
  const larg = u.shkalla < lo ? lo - u.shkalla : u.shkalla > hi ? u.shkalla - hi : 0;
  let p = -0.35 * larg + 0.25 * ((kufizo(u.shkalla, lo, hi) - lo) / Math.max(1, hi - lo)) + 0.6 * rng();
  if (ctx.teFundit.has(u.id)) p -= 0.45;
  const l = Math.max(0, ...u.muskujt.map((m) => ctx.lodhja[m] || 0));
  p -= 0.4 * l;
  return p;
}

function meIMiri(kandidatet, o, ctx, rng) {
  let mi = null, pm = -Infinity;
  for (const u of kandidatet) {
    const p = piket(u, o, ctx, rng);
    if (p > pm) { pm = p; mi = u; }
  }
  return mi;
}

function zgjidh(pishina, shabllon, K, o, ctx, rng) {
  const zgjedhur = [];
  const ids = new Set(), familjet = new Set();
  const shto = (u) => { zgjedhur.push(u); ids.add(u.id); familjet.add(u.familja); };
  // Kërcimet: jo më shumë se gjysma e ushtrimeve (ngarkesa te gjunjët dhe kyçet).
  const kaVendKercimi = (u) => !u.kercim || zgjedhur.filter((x) => x.kercim).length < Math.floor(K / 2);
  for (const vendi of shabllon) {
    if (zgjedhur.length >= K) break;
    const k = pishina.filter((u) => vendi.includes(u.modeli) && !ids.has(u.id) && !familjet.has(u.familja) && kaVendKercimi(u));
    if (k.length) shto(meIMiri(k, o, ctx, rng));
  }
  // Mbushja: çdo model i fokusit, familje e re → pastaj edhe familje e njëjtë.
  const teFokusit = (u) => shabllon.some((v) => v.includes(u.modeli));
  for (const lejoFamiljen of [false, true]) {
    while (zgjedhur.length < K) {
      const k = pishina.filter((u) => teFokusit(u) && !ids.has(u.id) && (lejoFamiljen || !familjet.has(u.familja)) && kaVendKercimi(u));
      if (!k.length) break;
      shto(meIMiri(k, o, ctx, rng));
    }
  }
  return zgjedhur;
}

function rendit(zgjedhur, fokusi) {
  let r = zgjedhur.map((u, i) => ({ u, i }));
  if (!RADHA_E_SHABLLONIT.has(fokusi)) {
    r.sort((a, b) => (PARESIA[a.u.modeli] ?? 2) - (PARESIA[b.u.modeli] ?? 2) || a.i - b.i);
  }
  // Kërcimet: kurrë të parat, kurrë dy rresht. Lakmitare: merr të parin sipas radhës që s'e shkel rregullin.
  const mbetur = r.map((x) => x.u);
  const dalja = [];
  while (mbetur.length) {
    const ndalohet = (u) => u.kercim && (dalja.length === 0 || dalja[dalja.length - 1].kercim);
    let i = mbetur.findIndex((u) => !ndalohet(u));
    if (i < 0) i = 0;
    dalja.push(mbetur.splice(i, 1)[0]);
  }
  return dalja;
}

// ───────────────────────── sasitë ─────────────────────────
/** Përsëritjet për seri (për çdo anë, kur ushtrimi është me një anë: 60% e numrit). */
export function perseritjetPer(u, niveli, perseritjet = {}) {
  const [a, b] = NIVELET[niveli].perseritje;
  const baza = Math.round(((a + b) / 2) * (u.njeanshem ? 0.6 : 1));
  return kufizo(baza + (perseritjet[u.id] || 0), 4, 30);
}

/** Koha e vlerësuar e një serie (sek). */
export function kohaESerise(u, niveli, perseritjet = {}) {
  if (u.matja === 'kohe') {
    const s = kufizo(NIVELET[niveli].mbajtje + 5 * (perseritjet[u.id] || 0), 10, 120);
    return u.njeanshem ? 2 * s + 5 : s;
  }
  const n = perseritjetPer(u, niveli, perseritjet);
  return lart5(u.njeanshem ? 2 * n * u.tempo + 5 : n * u.tempo);
}

const hapUshtrimi = (u, sek, pjesa, shtese = {}) => ({ lloji: 'ushtrim', pjesa, ushtrimi: u.id, sek, ...(u.njeanshem ? { njeanshem: true } : {}), ...shtese });
const hapPushimi = (sek, pjesa = 'puna', shtese = {}) => ({ lloji: 'pushim', pjesa, sek, ...shtese });

// ───────────────────────── formatet ─────────────────────────
function numriIUshtrimeve(P) {
  return P < 600 ? 4 : P <= 1500 ? 5 : 6;
}

function rrathet(ush, o, P) {
  // ritmi: shablloni i «Programeve të gatshme» (p.sh. 30/10) e mban fiks punën dhe pushimin.
  const nv = { ...NIVELET[o.niveli], ...(o.ritmi || {}) };
  const K = ush.length;
  const r = nv.pushim, rr = nv.pushimRrethi;
  let mi = null;
  for (const shto of o.ritmi?.pune ? [0] : [0, 5, 10]) {
    const w = nv.pune + shto;
    const rrethi = K * (w + r) - r + rr;
    const R = Math.max(0, Math.floor((P + rr) / rrethi));
    let perdorur = R > 0 ? R * rrethi - rr : 0;
    let m = 0;
    for (let k = R > 0 ? K - 1 : K; k >= (R > 0 ? 2 : 1); k--) {
      const kosto = (R > 0 ? rr : 0) + k * w + (k - 1) * r;
      if (perdorur + kosto <= P) { m = k; break; }
    }
    if (m) perdorur += (R > 0 ? rr : 0) + m * w + (m - 1) * r;
    const d = P - perdorur;
    const piket = d + (m && R > 0 ? 90 : 0); // një rreth i pjesshëm vlen më pak se pak sekonda më shumë punë
    if (!mi || piket < mi.piket) mi = { w, R, m, d, piket };
  }
  const hapat = [];
  const rrathe = mi.R + (mi.m ? 1 : 0);
  for (let i = 0; i < rrathe; i++) {
    const sa = i < mi.R ? K : mi.m;
    if (i > 0) hapat.push(hapPushimi(rr, 'puna', { mesRrathesh: true }));
    for (let j = 0; j < sa; j++) {
      if (j > 0) hapat.push(hapPushimi(r));
      hapat.push(hapUshtrimi(ush[j], mi.w, 'puna', { rrethi: i + 1 }));
    }
  }
  return { hapat, pershkrimi: { rrathe: mi.R, rrethiIPjesshem: mi.m, ushtrime: K, pune: mi.w, pushim: r, pushimRrethi: rr } };
}

function seri(kandidatet, o, P) {
  const nv = NIVELET[o.niveli];
  const rs = nv.pushimSerie;
  const t = kandidatet.map((u) => kohaESerise(u, o.niveli, o.perseritjet));
  const mesatarja = t.reduce((a, b) => a + b, 0) / Math.max(1, t.length);
  const gjithsejSeri = Math.floor((P + rs) / (mesatarja + rs));
  const K = kufizo(Math.round(gjithsejSeri / nv.seri), 2, kandidatet.length);
  const ush = kandidatet.slice(0, K);
  const tt = t.slice(0, K);
  const seritE = ush.map(() => 0);
  const MAX = nv.seri + 2;
  let perdorur = 0, N = 0, ndryshoi = true;
  while (ndryshoi) {
    ndryshoi = false;
    for (let i = 0; i < ush.length; i++) {
      if (seritE[i] >= MAX) continue;
      const kosto = tt[i] + (N > 0 ? rs : 0);
      if (perdorur + kosto <= P) { seritE[i]++; perdorur += kosto; N++; ndryshoi = true; }
    }
  }
  const hapat = [];
  ush.forEach((u, i) => {
    for (let s = 1; s <= seritE[i]; s++) {
      if (hapat.length) hapat.push(hapPushimi(rs));
      const shtese = { seria: s, seri: seritE[i] };
      if (u.matja === 'perseritje') shtese.perseritje = perseritjetPer(u, o.niveli, o.perseritjet);
      hapat.push(hapUshtrimi(u, tt[i], 'puna', shtese));
    }
  });
  const perdorura = ush.filter((_, i) => seritE[i] > 0);
  return { hapat, ushtrimet: perdorura, pershkrimi: { ushtrime: perdorura.length, seri: seritE.filter(Boolean), pushimSerie: rs } };
}

function tabata(kandidatet, o, P) {
  const blloku = (n) => n * 30 - 10; // n raunde 20/10, pa pushimin e fundit
  const B = Math.max(0, Math.floor((P + 60) / (blloku(8) + 60)));
  let perdorur = B > 0 ? B * (blloku(8) + 60) - 60 : 0;
  const plan = Array.from({ length: B }, () => 8);
  // Një bllok i shkurtër (2–7 raunde) me kohën që mbetet.
  const n = Math.min(7, Math.floor((P - perdorur - (B > 0 ? 60 : 0) + 10) / 30));
  if (n >= 2) { plan.push(n); perdorur += (B > 0 ? 60 : 0) + blloku(n); }
  const hapat = [];
  plan.forEach((n, b) => {
    if (b > 0) hapat.push(hapPushimi(60, 'puna', { mesRrathesh: true }));
    const A = kandidatet[(2 * b) % kandidatet.length];
    const Bu = kandidatet[(2 * b + 1) % kandidatet.length];
    for (let i = 0; i < n; i++) {
      if (i > 0) hapat.push(hapPushimi(10));
      hapat.push(hapUshtrimi(i % 2 === 0 ? A : Bu, 20, 'puna', { rrethi: b + 1 }));
    }
  });
  return { hapat, pershkrimi: { blloqe: plan } };
}

const EMOM_FAKTORI = { 1: 0.6, 2: 0.7, 3: 0.8, 4: 0.9, 5: 1 };
const EMOM_SEK = { 1: 20, 2: 25, 3: 30, 4: 35, 5: 40 };

function emom(kandidatet, o, P) {
  const M = Math.floor(P / 60);
  const ush = kandidatet.slice(0, M >= 6 ? 3 : 2);
  const hapat = [];
  for (let i = 0; i < M; i++) {
    const u = ush[i % ush.length];
    const shtese = { emom: true, minuta: i + 1 };
    if (u.matja === 'perseritje') {
      const n = Math.max(3, Math.round(((u.njeanshem ? 17 : 35) / u.tempo) * EMOM_FAKTORI[o.niveli]));
      shtese.perseritje = n;
    } else {
      shtese.puneSek = u.njeanshem ? 2 * Math.round(EMOM_SEK[o.niveli] / 2) : EMOM_SEK[o.niveli];
    }
    hapat.push(hapUshtrimi(u, 60, 'puna', shtese));
  }
  return { hapat, ushtrimet: ush, pershkrimi: { minuta: M, ushtrime: ush.length } };
}

/** Një rresht brenda bllokut: sa përsëritje (ose sekonda) për raund. */
function rreshtIBllokut(u, o, faktori) {
  const r = { ushtrimi: u.id };
  if (u.njeanshem) r.njeanshem = true;
  if (u.matja === 'perseritje') r.perseritje = Math.max(3, Math.round(perseritjetPer(u, o.niveli, o.perseritjet) * faktori));
  else r.puneSek = EMOM_SEK[o.niveli];
  return r;
}

/** Koha e vlerësuar e një raundi të bllokut (sek), me 5 s kalim mes ushtrimeve. */
export function kohaERaundit(rreshtat, idx) {
  return rreshtat.reduce((a, r) => {
    const u = idx.get(r.ushtrimi);
    const t = r.perseritje !== undefined ? r.perseritje * u.tempo * (u.njeanshem ? 2 : 1) : r.puneSek;
    return a + t + 5;
  }, 0);
}

/** AMRAP: sa më shumë raunde brenda kohës. Mbi 20 min → dy blloqe me 2 min pushim. */
function amrap(ush, o, P) {
  const idx = indeksi(ush);
  const rreshtat = ush.map((u) => rreshtIBllokut(u, o, 0.6));
  const dy = P > 1200;
  const gjatesia = Math.floor((dy ? (P - 120) / 2 : P) / 60) * 60;
  const hapat = [];
  const tr = kohaERaundit(rreshtat, idx);
  for (let b = 0; b < (dy ? 2 : 1); b++) {
    if (b > 0) hapat.push(hapPushimi(120, 'puna', { mesRrathesh: true }));
    hapat.push({ lloji: 'blloku', pjesa: 'puna', menyra: 'amrap', sek: gjatesia, ushtrimet: rreshtat, rratheVleresim: Math.floor(gjatesia / tr) });
  }
  return { hapat, pershkrimi: { menyra: 'amrap', blloqe: dy ? 2 : 1, minuta: gjatesia / 60 } };
}

/** Për kohë: R raunde sa më shpejt; koha maksimale = P (rrumbullakuar në minutë). */
function perKohe(ush, o, P) {
  const idx = indeksi(ush);
  const rreshtat = ush.map((u) => rreshtIBllokut(u, o, 0.8));
  const kufiri = Math.floor(P / 60) * 60;
  const R = Math.max(1, Math.floor((0.85 * kufiri) / kohaERaundit(rreshtat, idx)));
  return {
    hapat: [{ lloji: 'blloku', pjesa: 'puna', menyra: 'perkohe', sek: kufiri, rrathe: R, ushtrimet: rreshtat }],
    pershkrimi: { menyra: 'perkohe', rrathe: R, kufiriMin: kufiri / 60 },
  };
}

function rrjedhe(o, P, idx, rng) {
  const levizje = [...idx.values()].filter((u) => u.modeli === 'levizshmeri' && !arsyejaEPengeses(u, o));
  const shtrirje = [...idx.values()].filter((u) => u.modeli === 'shtrirje' && !arsyejaEPengeses(u, o));
  const perzie = (a) => a.map((u) => ({ u, k: rng() })).sort((x, y) => x.k - y.k).map((x) => x.u);
  const radha = [...perzie(levizje), ...perzie(shtrirje)];
  const hapat = [];
  let perdorur = 0, i = 0;
  while (radha.length && perdorur < P) {
    const u = radha[i % radha.length];
    const sek = Math.min(u.njeanshem ? 60 : 45, P - perdorur);
    if (sek < 20) { hapat[hapat.length - 1].sek += sek; perdorur += sek; break; }
    hapat.push(hapUshtrimi(u, sek, 'puna'));
    perdorur += sek; i++;
  }
  return { hapat, ushtrimet: radha.slice(0, Math.min(i, radha.length)), pershkrimi: { levizje: hapat.length } };
}

// ───────────────────────── ngrohja dhe shtrirja ─────────────────────────
function ngrohja(N, o, idx, rng) {
  if (N <= 0) return [];
  const k = [...idx.values()].filter((u) => u.lloji === 'ngrohje' && !arsyejaEPengeses(u, o)
    && (u.per.includes('*') || u.per.includes(o.fokusi) || o.fokusi === 'levizshmeri'));
  const r = k.map((u) => ({ u, k: rng() }))
    .filter((x) => o.fokusi !== 'levizshmeri' || x.u.intensiteti <= 2)
    .sort((a, b) => a.u.intensiteti - b.u.intensiteti || a.k - b.k).map((x) => x.u);
  const m = Math.floor(N / 30);
  let zgjedhur;
  if (m >= r.length) zgjedhur = r;
  else zgjedhur = Array.from({ length: m }, (_, i) => r[m === 1 ? 0 : Math.round((i * (r.length - 1)) / (m - 1))]);
  const sek = poshte5(N / zgjedhur.length);
  const hapat = zgjedhur.map((u) => hapUshtrimi(u, sek, 'ngrohja'));
  hapat[hapat.length - 1].sek += N - sek * zgjedhur.length;
  return hapat;
}

function shtrirja(S, o, idx, rng, muskujtEPunuar) {
  if (S <= 0) return [];
  const k = [...idx.values()].filter((u) => u.lloji === 'shtrirje' && u.modeli === 'shtrirje' && !arsyejaEPengeses(u, o));
  const r = k.map((u) => ({ u, p: u.muskujt.filter((m) => muskujtEPunuar.has(m)).length + 0.5 * rng() }))
    .sort((a, b) => b.p - a.p).map((x) => x.u);
  const hapat = [];
  let perdorur = 0;
  for (const u of r) {
    const sek = u.njeanshem ? 60 : 30;
    if (perdorur + sek <= S) { hapat.push(hapUshtrimi(u, sek, 'shtrirja')); perdorur += sek; }
    if (perdorur === S) break;
  }
  if (!hapat.length) { hapat.push(hapUshtrimi(r.find((u) => !u.njeanshem) || r[0], S, 'shtrirja')); perdorur = S; }
  hapat[hapat.length - 1].sek += S - perdorur;
  return hapat;
}

/**
 * Ngrohja dhe shtrirja për programet e AB-së («Programet e mia»): të njëjtat rregulla si te gjeneratori.
 * @param {{ngrohjaSek:number, shtrirjaSek:number, muskujt:string[], pallat?, pajisja?, shpatulla?, fara?}} hyrja
 */
export function ngrohjaDheShtrirja({ ngrohjaSek = 0, shtrirjaSek = 0, muskujt = [], ...hyrja }, biblioteka = BIBLIOTEKA) {
  const o = plotesoOpsionet({ fokusi: 'mix', minutat: 30, ...hyrja });
  const idx = indeksi(biblioteka);
  const rastesia = meFare(o.fara);
  return { ngrohja: ngrohja(ngrohjaSek, o, idx, rastesia), shtrirja: shtrirja(shtrirjaSek, o, idx, rastesia, new Set(muskujt)) };
}

// ───────────────────────── programi ─────────────────────────
/**
 * Ndërton një program.
 * @param {object} hyrja  { fokusi, niveli, minutat, formati, pajisja, pallat, shpatulla:{faza}|null,
 *                          ngrohjaShtrirja, perjashtuar, vetemMeVideo, historia:[{kur, ushtrimet}],
 *                          zhvendosjet:{familja:±n}, perseritjet:{id:±n}, sot (ms), fara }
 * @param {Array} biblioteka  BIBLIOTEKA + ushtrimet e AB-së (të normalizuara)
 */
export function ndertoProgramin(hyrja = {}, biblioteka = BIBLIOTEKA) {
  const o = plotesoOpsionet(hyrja);
  const idx = indeksi(biblioteka);
  const rng = meFare(o.fara);
  const formati = o.formati === 'auto' ? formatiAuto(o.fokusi, o.niveli, o.fara) : (o.fokusi === 'levizshmeri' ? 'rrjedhe' : o.formati);
  const ndarja = ndaMinutat(o.minutat, o.ngrohjaShtrirja);
  const ctx = { teFundit: teFundit(o.historia), lodhja: lodhja(o.historia, o.sot, idx) };

  // Pishina dhe çfarë u hoq (vetëm ushtrimet e fokusit).
  const shabllon = SHABLLONET[o.fokusi] || [];
  const teFokusit = (u) => u.lloji === 'pune' && shabllon.some((v) => v.includes(u.modeli));
  const hequr = { pallat: 0, shpatulla: 0, pajisja: 0 };
  const pishina = [];
  for (const u of idx.values()) {
    if (u.lloji !== 'pune') continue;
    const a = arsyejaEPengeses(u, o);
    if (!a) pishina.push(u);
    else if (teFokusit(u) && a in hequr) hequr[a]++;
  }

  const hapatNgrohje = ngrohja(ndarja.ngrohja, o, idx, rng);

  let puna, ushtrimet;
  const P = ndarja.puna;
  if (formati === 'rrjedhe') {
    puna = rrjedhe(o, P, idx, rng);
    ushtrimet = puna.ushtrimet;
  } else {
    const K = formati === 'tabata' ? 8 : formati === 'emom' ? 3 : formati === 'seri' ? 8
      : (formati === 'amrap' || formati === 'perkohe') ? (P < 900 ? 3 : 4) : (o.ritmi?.ushtrime || numriIUshtrimeve(P));
    const zgjedhur = rendit(zgjidh(pishina, shabllon, K, o, ctx, rng), o.fokusi);
    if (!zgjedhur.length) throw new Error('Asnjë ushtrim i lejuar për këto zgjedhje (pajisja/kufizimet).');
    if (formati === 'rrathe') { puna = rrathet(zgjedhur, o, P); ushtrimet = zgjedhur; }
    else if (formati === 'seri') { puna = seri(zgjedhur, o, P); ushtrimet = puna.ushtrimet; }
    else if (formati === 'tabata') { puna = tabata(zgjedhur, o, P); ushtrimet = zgjedhur; }
    else if (formati === 'amrap') { puna = amrap(zgjedhur, o, P); ushtrimet = zgjedhur; }
    else if (formati === 'perkohe') { puna = perKohe(zgjedhur, o, P); ushtrimet = zgjedhur; }
    else { puna = emom(zgjedhur, o, P); ushtrimet = puna.ushtrimet; }
  }

  // Mbetja: finalja (60 s maksimum) ose te shtrirja.
  let hapatPune = puna.hapat;
  let mbetja = P - shuma(hapatPune);
  if (mbetja > 30 && formati !== 'rrjedhe') {
    // Finalja: një mbajtje nga fokusi; po s'ka, një dërrasë; po s'ka, çdo mbajtje e lejuar.
    const mbajtje = pishina.filter((u) => u.matja === 'kohe' && !u.kercim && !u.njeanshem);
    const afer = (a, b) => Math.abs(a.shkalla - NIVELET[o.niveli].shkallet[0]) - Math.abs(b.shkalla - NIVELET[o.niveli].shkallet[0]);
    const finalja = [mbajtje.filter(teFokusit), mbajtje.filter((u) => u.modeli === 'kunder-shtrirjes'), mbajtje]
      .map((l) => [...l].sort(afer)[0]).find(Boolean);
    const kufiri = ndarja.shtrirja > 0 ? FINALJA_MAX : 2 * FINALJA_MAX; // pa shtrirje s'ka ku tjetër të shkojë koha
    const sek = Math.min(kufiri, poshte5(mbetja - (hapatPune.length ? PUSHIMI_PARA_FINALES : 0)));
    if (finalja && sek >= 20) {
      if (hapatPune.length) hapatPune.push(hapPushimi(PUSHIMI_PARA_FINALES));
      hapatPune.push(hapUshtrimi(finalja, sek, 'puna', { finalja: true }));
      mbetja = P - shuma(hapatPune);
    }
  }

  const muskujt = new Set(ushtrimet.flatMap((u) => u.muskujt));
  let S = ndarja.shtrirja;
  if (S > 0) S += mbetja;
  else if (mbetja > 0) hapatPune = shperndajTePushimet(hapatPune, mbetja);
  const hapatShtrirje = shtrirja(S, o, idx, rng, muskujt);

  const hapat = shtoPergatitjet([...hapatNgrohje, ...hapatPune, ...hapatShtrirje], PERGATITJA_SEK);
  const sipasPjeses = (pj) => shuma(hapat.filter((h) => h.pjesa === pj));
  const paralajmerimet = [];
  const lodhur = [...muskujt].filter((m) => (ctx.lodhja[m] || 0) >= 0.5);
  if (lodhur.length) paralajmerimet.push({ lloji: 'lodhja', muskujt: lodhur });

  return {
    versioni: 1,
    fokusi: o.fokusi, niveli: o.niveli, minutat: o.minutat, formati, fara: o.fara,
    pallat: !!o.pallat, shpatulla: o.shpatulla ? o.shpatulla.faza : 0,
    ...(o.vetemMeVideo ? { vetemMeVideo: o.vetemMeVideo } : {}),
    ...(o.ritmi ? { ritmi: o.ritmi } : {}),
    hapat,
    pjeset: { ngrohja: sipasPjeses('ngrohja'), puna: sipasPjeses('puna'), shtrirja: sipasPjeses('shtrirja') },
    gjithsej: shuma(hapat),
    ushtrimet: idteEHapave(hapatPune),
    pershkrimi: puna.pershkrimi,
    hequr, paralajmerimet,
  };
}

/** Pa shtrirje: mbetja shtohet te pushimet e punës, 5 s në herë, deri në +50% secili. */
function shperndajTePushimet(hapat, mbetja) {
  const h = hapat.map((x) => ({ ...x }));
  const pushimet = h.filter((x) => x.lloji === 'pushim');
  const kufiri = new Map(pushimet.map((x) => [x, Math.floor(x.sek * 1.5)]));
  let mbetur = mbetja, ndryshoi = true;
  while (mbetur >= 5 && ndryshoi) {
    ndryshoi = false;
    for (const p of pushimet) {
      if (mbetur < 5) break;
      if (p.sek + 5 <= kufiri.get(p)) { p.sek += 5; mbetur -= 5; ndryshoi = true; }
    }
  }
  return h;
}

/** Id-të e ushtrimeve te hapat (edhe brenda blloqeve AMRAP / për kohë), pa përsëritje. */
export function idteEHapave(hapat) {
  const s = new Set();
  for (const h of hapat) {
    if (h.lloji === 'ushtrim') s.add(h.ushtrimi);
    else if (h.lloji === 'blloku') for (const x of h.ushtrimet) s.add(x.ushtrimi);
  }
  return [...s];
}

export function shuma(hapat) {
  return hapat.reduce((a, h) => a + h.sek, 0);
}

// ───────────────────────── ndërrimet gjatë seancës ─────────────────────────
function zevendeso(program, vjeter, ri, biblioteka) {
  const idx = indeksi(biblioteka);
  const u = idx.get(ri);
  const hapat = program.hapat.map((h) => {
    if (h.lloji === 'blloku') {
      return { ...h, ushtrimet: h.ushtrimet.map((r) => {
        if (r.ushtrimi !== vjeter) return r;
        const n = { ushtrimi: ri };
        if (u.njeanshem) n.njeanshem = true;
        if (u.matja === 'perseritje') n.perseritje = r.perseritje ?? perseritjetPer(u, program.niveli);
        else n.puneSek = r.puneSek ?? EMOM_SEK[program.niveli];
        return n;
      }) };
    }
    if (h.ushtrimi !== vjeter) return h;
    const n = { ...h, ushtrimi: ri };
    delete n.njeanshem;
    if (u.njeanshem) n.njeanshem = true;
    if (h.pjesa === 'puna' && h.perseritje !== undefined && !h.emom) {
      if (u.matja === 'perseritje') n.sek = lart5(u.njeanshem ? 2 * h.perseritje * u.tempo + 5 : h.perseritje * u.tempo);
      else { delete n.perseritje; }
    }
    return n;
  });
  return { ...program, hapat, gjithsej: shuma(hapat), ushtrimet: program.ushtrimet.map((x) => (x === vjeter ? ri : x)) };
}

function opsionetEProgramit(program, opsionet) {
  return plotesoOpsionet({
    fokusi: program.fokusi === 'levizshmeri' ? 'mix' : program.fokusi, niveli: program.niveli, minutat: program.minutat,
    pallat: program.pallat, shpatulla: program.shpatulla ? { faza: program.shpatulla } : null, fara: program.fara,
    vetemMeVideo: program.vetemMeVideo || null, ...opsionet,
  });
}

/** «Ndërro»: një ushtrim tjetër me të njëjtin model lëvizjeje dhe shkallë të ngjashme. */
export function nderro(program, id, opsionet = {}, biblioteka = BIBLIOTEKA) {
  const o = opsionetEProgramit(program, opsionet);
  const idx = indeksi(biblioteka);
  const u = idx.get(id);
  if (!u) return null;
  const rng = meFare((o.fara ^ 0x5bd1e995 ^ (opsionet.provimi || 0)) >>> 0);
  const k = [...idx.values()].filter((x) => x.lloji === u.lloji && x.modeli === u.modeli && x.id !== id
    && !program.ushtrimet.includes(x.id) && Math.abs(x.shkalla - u.shkalla) <= 2 && !arsyejaEPengeses(x, o));
  if (!k.length) return null;
  const ri = k.map((x) => ({ x, p: -Math.abs(x.shkalla - u.shkalla) * 0.3 + rng() })).sort((a, b) => b.p - a.p)[0].x;
  return { program: zevendeso(program, id, ri.id, biblioteka), ri: ri.id };
}

function shkallaFqinje(program, id, drejtimi, opsionet, biblioteka) {
  const o = opsionetEProgramit(program, opsionet);
  const idx = indeksi(biblioteka);
  const u = idx.get(id);
  if (!u) return null;
  const k = [...idx.values()].filter((x) => x.familja === u.familja && x.id !== id && x.lloji === u.lloji
    && (drejtimi < 0 ? x.shkalla < u.shkalla : x.shkalla > u.shkalla) && !arsyejaEPengeses(x, o));
  if (!k.length) return null;
  k.sort((a, b) => drejtimi < 0 ? b.shkalla - a.shkalla : a.shkalla - b.shkalla);
  return { program: zevendeso(program, id, k[0].id, biblioteka), ri: k[0].id };
}

export const meLehte = (program, id, opsionet = {}, biblioteka = BIBLIOTEKA) => shkallaFqinje(program, id, -1, opsionet, biblioteka);
export const meVeshtire = (program, id, opsionet = {}, biblioteka = BIBLIOTEKA) => shkallaFqinje(program, id, +1, opsionet, biblioteka);
