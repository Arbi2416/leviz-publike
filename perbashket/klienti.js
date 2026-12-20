// KLIENTI — iPhone-i flet me Lëvizin e kompjuterit (protokolli: sinkronizimi.js; bashkimi: bashkimi.js).
// Pa React Native: `fetchi` jepet nga jashtë (te iPhone-i `fetch`-i i RN-së, te provat ai i Node-it),
// ndaj provohet me node kundër serverit të VËRTETË (prova/iphone.test.mjs). Si klienti i Bollëkut.
//
// Kompjuteri gjendet me adresën që u përgjigj herën e fundit, pastaj me ato të kodit QR; po s'u
// përgjigj asnjë (Wi-Fi-ja i dha IP tjetër), kërkohet te rrjeti /24 i tyre me GET /gjendja.

import * as S from './sinkronizimi.js';
import * as B from './bashkimi.js';
import { neBase64Url, ngaBase64Url } from './kriptografia.js';

const AFATI_MS = 6000;
const AFATI_SINKRONIZIMIT_MS = 60000;
const AFATI_I_KERKIMIT_MS = 900;
const NE_NJEHERE = 32;
const DESHTIMI_I_SHPEJTE_MS = 1500;

const celesiI = (k) => ngaBase64Url(k.celesi);

async function meAfat(fetchi, url, opsione, ms) {
  const nd = new AbortController();
  const ora = setTimeout(() => nd.abort(), ms);
  try { return await fetchi(url, { ...opsione, signal: nd.signal }); } finally { clearTimeout(ora); }
}

async function njeKerkese({ fetchi, adresa, porta, celesi, pajisja, metoda, rruga, te, afati }) {
  const shtegu = S.PREFIKSI + rruga;
  const v = S.vulosKerkesen({ celesi, pajisja, metoda, shtegu, te });
  let r;
  const nisi = Date.now();
  try {
    r = await meAfat(fetchi, `http://${adresa}:${porta}${shtegu}`, { method: metoda, headers: v.kokat, body: metoda === 'POST' ? v.trupi : undefined }, afati);
  } catch {
    return { gabim: 'paLidhje', iShpejte: Date.now() - nisi < DESHTIMI_I_SHPEJTE_MS };
  }
  const trupi = await r.text();
  if (!r.headers.get(S.KOKAT.nenshkrimi)) {
    let g = null;
    try { g = JSON.parse(trupi)?.gabim; } catch { /* */ }
    return { gabim: g || 'status' + r.status, status: r.status };
  }
  const p = S.hapPergjigjen({ merrKoken: (k) => r.headers.get(k), celesi, shtegu, nonceIKerkeses: v.kokat[S.KOKAT.nonce], trupi });
  if (!p.ok) return { gabim: 'pergjigjeEPrekur' };
  if (!p.te?.ok) return { gabim: p.te?.gabim || 'status' + r.status, status: r.status };
  return { ok: true, te: p.te };
}

/** Provon adresat me radhë (e fundit e mirë e para). */
async function kerko({ kompjuteri: k, fetchi, metoda, rruga, te, afati = AFATI_MS }) {
  const adresat = [...new Set([k.adresa, ...(k.adresat || [])].filter(Boolean))];
  let gabimi = { gabim: 'paLidhje' };
  for (const adresa of adresat) {
    const nje = () => njeKerkese({ fetchi, adresa, porta: k.porta, celesi: celesiI(k), pajisja: k.pajisja, metoda, rruga, te, afati });
    let r = await nje();
    if (r.iShpejte) r = await nje();
    if (r.ok) return { ...r, adresa };
    gabimi = { gabim: r.gabim, ...(r.status ? { status: r.status } : {}) };
    if (r.gabim !== 'paLidhje') break;   // kompjuteri u gjet dhe tha «jo»: s'provohet tjetër
  }
  return gabimi;
}

/** Adresat e rrjetit /24 të adresave të njohura, pa to vetë. */
export function adresatERrjetit(adresat) {
  const out = [];
  for (const a of [...new Set(adresat.filter(S.eshteAdreseVendore))]) {
    const p = a.split('.').slice(0, 3).join('.');
    for (let i = 1; i < 255; i++) { const x = `${p}.${i}`; if (!adresat.includes(x) && !out.includes(x)) out.push(x); }
  }
  return out;
}

/** Kërkon kompjuterin te rrjeti kur adresat e njohura s'përgjigjen. → adresa ose null. */
async function gjejNeRrjet(k, fetchi) {
  const lista = adresatERrjetit([k.adresa, ...(k.adresat || [])].filter(Boolean));
  for (let i = 0; i < lista.length; i += NE_NJEHERE) {
    const pjesa = lista.slice(i, i + NE_NJEHERE);
    const r = await Promise.all(pjesa.map((adresa) => njeKerkese({ fetchi, adresa, porta: k.porta, celesi: celesiI(k), pajisja: k.pajisja, metoda: 'GET', rruga: '/gjendja', afati: AFATI_I_KERKIMIT_MS })
      .then((x) => (x.ok && x.te.kompjuteri === k.kompjuteri ? adresa : null))));
    const e = r.find(Boolean);
    if (e) return e;
  }
  return null;
}

/** «Lidhu» pas kodit QR: `url` = leviz://lidhu?… (nga Kamera). → { ok, kompjuteri } | { gabim }. */
export async function lidhu({ url, emri, pajisja = S.pajisjaERe(), fetchi }) {
  const l = S.lexoAdresenELidhjes(url);
  if (!l) return { gabim: 'kodiIPavlefshem' };
  const k = { pajisja, celesi: neBase64Url(l.celesi), kompjuteri: l.kompjuteri, adresat: l.adresat, porta: l.porta };
  const r = await kerko({ kompjuteri: k, fetchi, metoda: 'POST', rruga: '/lidhu', te: { emri: String(emri || 'iPhone').slice(0, 60) } });
  if (!r.ok) return r;
  if (r.te.kompjuteri !== l.kompjuteri) return { gabim: 'kompjuterTjeter' };
  return { ok: true, kompjuteri: { ...k, adresa: r.adresa } };
}

/**
 * «Sinkronizo tani». `ime` = { seancat (të plota, me uuid), cilesimet (të gjitha, me _kohet), programet, fshira }.
 * → { ok, seancat (që erdhën), cilesimet {k:{v,t}}, programet, fshira, permbledhja, shkuan, adresa } | { gabim }.
 */
export async function sinkronizo({ kompjuteri, ime, fetchi }) {
  if (!kompjuteri?.celesi) return { gabim: 'pa-lidhur' };
  let k = kompjuteri;
  let r = await kerko({ kompjuteri: k, fetchi, metoda: 'POST', rruga: '/uuidte', te: {} });
  if (!r.ok && r.gabim === 'paLidhje') {
    const adresa = await gjejNeRrjet(k, fetchi);
    if (!adresa) return { gabim: 'paLidhje' };
    k = { ...k, adresa };
    r = await kerko({ kompjuteri: k, fetchi, metoda: 'POST', rruga: '/uuidte', te: {} });
  }
  if (!r.ok) return r;
  const teMiat = B.listaEUuideve(ime.seancat);
  const iDuhen = B.seancatQeIDuhen(teMiat, r.te.uuidte);
  const s = await kerko({
    kompjuteri: { ...k, adresa: r.adresa }, fetchi, metoda: 'POST', rruga: '/sinkronizo', afati: AFATI_SINKRONIZIMIT_MS,
    te: {
      seancat: ime.seancat.filter((x) => iDuhen.has(x.uuid)),
      uuidte: teMiat,
      cilesimet: B.cilesimetPerTeDerguar(ime.cilesimet),
      programet: ime.programet || [], fshira: ime.fshira || [],
    },
  });
  if (!s.ok) return s;
  return {
    ok: true, adresa: s.adresa, shkuan: iDuhen.size,
    seancat: (s.te.seancat || []).map(B.pastroSeancen).filter(Boolean),
    cilesimet: s.te.cilesimet || {}, programet: s.te.programet || [], fshira: s.te.fshira || [],
    permbledhja: B.pershkrimiISinkronizimit({ erdhen: (s.te.seancat || []).length, shkuan: iDuhen.size }),
  };
}

const GABIMET = {
  paLidhje: 'S\'u gjet kompjuteri. A janë të dy në të njëjtin Wi-Fi, dhe a është hapur Lëviz te PC-ja?',
  kodi: 'Kodi QR skadoi. Hap sërish «iPhone-i › Lidhu» te PC-ja dhe skanoje.',
  kodiIPavlefshem: 'Ky s\'është kod i Lëvizit.',
  'pa-lidhur': 'Kompjuteri e ka harruar këtë iPhone. Lidhu sërish me kodin QR.',
  nenshkrimi: 'Kompjuteri s\'e njohu këtë iPhone. Lidhu sërish me kodin QR.',
  koha: 'Ora e iPhone-it dhe e kompjuterit ndryshojnë më shumë se 10 minuta.',
  pergjigjeEPrekur: 'Përgjigjja e kompjuterit s\'u vërtetua. Provo sërish.',
  'po-sinkronizohet': 'Kompjuteri po sinkronizon tashmë. Provo pas pak.',
  kompjuterTjeter: 'Kodi i përket një kompjuteri tjetër.',
};
export const gabimiNeFjale = (g) => GABIMET[g] || `Sinkronizimi s'u krye (${String(g || 'gabim')}).`;
