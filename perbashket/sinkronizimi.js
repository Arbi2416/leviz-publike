// SINKRONIZIMI KOMPJUTER ↔ iPHONE — protokolli i Bollëkut (lekët/src/domain/sinkronizimi.js,
// 4 dhjetor 2026), me porta, shteg dhe etiketa të Lëvizit.
//
// Kompjuteri është zotëria; iPhone-i lidhet NJË herë me kodin QR (Kamera → `leviz://lidhu?…`,
// 2 minuta, një herë). Flasin me HTTP brenda Wi-Fi-t të shtëpisë VETËM pas «Sinkronizo tani».
// Çelësi (32 bajte) lind te kodi dhe NUK kalon kurrë nëpër rrjet: Kamera e lexon nga ekrani.
// ÇDO TRUP KODOHET (AES-256-GCM) dhe çdo kërkesë/përgjigje NËNSHKRUHET (HMAC-SHA256) mbi
// metodën, shtegun, kohën (±10 min), një nonce që s'pranohet dy herë, pajisjen dhe hash-in e
// trupit. Nga çelësi i përbashkët dalin DY çelësa: njëri kodon, tjetri nënshkruan.
// Rregullat e bashkimit të të dhënave janë te bashkimi.js.

import {
  utf8, ngaUtf8, neHex, neBase64Url, ngaBase64Url, bashkoBajtet, teNjejta,
  hmacSHA256, sha256Hex, koduGCM, hapGCM, bajteTeRastesishem,
} from './kriptografia.js';

// Jo portat e Muzikës (47821–47825) as të Bollëkut (47861–47865): të treja mund të jenë hapur njëkohësisht.
export const PORTAT = [47881, 47882, 47883, 47884, 47885];
export const KOHA_E_KODIT = 2 * 60 * 1000;
export const PREFIKSI = '/leviz/1';
export const DRITARJA_E_KOHES = 10 * 60 * 1000;
export const KOKAT = {
  pajisja: 'x-leviz-pajisja',
  koha: 'x-leviz-koha',
  nonce: 'x-leviz-nonce',
  nenshkrimi: 'x-leviz-nenshkrimi',
};
const RE_PAJISJA = /^[0-9a-f]{32}$/;
const RE_NONCE = /^[0-9a-f]{32}$/;

// ── adresa e lidhjes (kodi QR) ───────────────────────────────────────────
// Vetëm adresa të rrjetit të shtëpisë: telefoni s'i dërgon kurrë gjë internetit.
export function eshteAdreseVendore(a) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(String(a || ''));
  if (!m) return false;
  const n = m.slice(1).map(Number);
  if (n.some((x) => x > 255)) return false;
  return n[0] === 10 || (n[0] === 172 && n[1] >= 16 && n[1] <= 31) || (n[0] === 192 && n[1] === 168) || (n[0] === 169 && n[1] === 254) || n[0] === 127;
}

/** { adresat, porta, celesi (32 bajte), kompjuteri (32 hex) } → 'leviz://lidhu?…' */
export function adresaELidhjes({ adresat, porta, celesi, kompjuteri }) {
  return 'leviz://lidhu?a=' + adresat.filter(eshteAdreseVendore).slice(0, 4).join(',') + '&p=' + porta + '&c=' + neBase64Url(celesi) + '&k=' + kompjuteri;
}

/** E kundërta; null për çdo gjë që s'është adresë e vlefshme lidhjeje. */
export function lexoAdresenELidhjes(url) {
  const m = /^leviz:\/\/lidhu\/?\?(.*)$/.exec(String(url || '').trim());
  if (!m) return null;
  const p = {};
  for (const pjesa of m[1].split('&')) {
    const i = pjesa.indexOf('=');
    if (i > 0) p[pjesa.slice(0, i)] = pjesa.slice(i + 1);
  }
  const adresat = String(p.a || '').split(',').filter(eshteAdreseVendore).slice(0, 4);
  const porta = Number(p.p);
  const celesi = ngaBase64Url(p.c);
  const kompjuteri = String(p.k || '');
  if (!adresat.length || !PORTAT.includes(porta) || !celesi || celesi.length !== 32 || !RE_PAJISJA.test(kompjuteri)) return null;
  return { adresat, porta, celesi, kompjuteri };
}

// ── çelësat ──────────────────────────────────────────────────────────────
const kodimiI = (celesi) => hmacSHA256(celesi, 'leviz/kodimi/1');
const nenshkrimiI = (celesi) => hmacSHA256(celesi, 'leviz/nenshkrimi/1');

/** Një nonce: 16 bajte të rastit (s'ka nevojë të jetë i fshehtë, vetëm i ri). */
export const nonceIRi = () => neHex(bajteTeRastesishem(16));
/** Id e një pajisjeje (telefoni ose kompjuteri): 16 bajte të rastit, një herë. */
export const pajisjaERe = () => neHex(bajteTeRastesishem(16));

// ── trupi: JSON → AES-256-GCM → base64url(iv ‖ të koduarat ‖ etiketa) ─────
function kodoTrupin(celesi, te, aad, iv) {
  const { teKoduara, etiketa } = koduGCM(kodimiI(celesi), iv, utf8(JSON.stringify(te)), utf8(aad));
  return neBase64Url(bashkoBajtet(iv, teKoduara, etiketa));
}
function hapTrupin(celesi, trupi, aad) {
  const b = ngaBase64Url(trupi);
  if (!b || b.length < 28) return { gabim: 'kodimi' };
  const te = hapGCM(kodimiI(celesi), b.subarray(0, 12), b.subarray(12, b.length - 16), b.subarray(b.length - 16), utf8(aad));
  if (!te) return { gabim: 'kodimi' };
  try { return { te: JSON.parse(ngaUtf8(te)) }; } catch { return { gabim: 'kodimi' }; }
}

const vargu = (pjeset) => pjeset.map(String).join('\n');
const nenshkruaj = (celesi, pjeset) => neHex(hmacSHA256(nenshkrimiI(celesi), vargu(pjeset)));

// ── kërkesat (telefoni → kompjuteri) ─────────────────────────────────────

/**
 * Kokat dhe trupi i një kërkese. `te` = çfarëdo vlere JSON (undefined = pa trup).
 * → { kokat, trupi } ku trupi është '' ose vargu base64url i koduar.
 */
export function vulosKerkesen({ celesi, pajisja, metoda, shtegu, te, koha = Date.now(), nonce = nonceIRi(), iv = null }) {
  const M = String(metoda).toUpperCase();
  const aad = vargu(['K', M, shtegu, koha, nonce, pajisja]);
  const trupi = te === undefined ? '' : kodoTrupin(celesi, te, aad, iv || bajteTeRastesishem(12));
  return {
    kokat: {
      [KOKAT.pajisja]: pajisja,
      [KOKAT.koha]: String(koha),
      [KOKAT.nonce]: nonce,
      [KOKAT.nenshkrimi]: nenshkruaj(celesi, ['K', M, shtegu, koha, nonce, pajisja, sha256Hex(trupi)]),
    },
    trupi,
  };
}

/**
 * Kontrolli i një kërkese te kompjuteri. `merrKoken(emri)`; `paraPare(nonce)` =
 * true po u pa më parë (e shënon). Radha ka rëndësi: nonce-i shënohet VETËM pasi
 * nënshkrimi del i saktë — kush s'ka çelësin s'mbush dot kujtesën e nonce-ve.
 * → { gabim } ose { ok: true, te, nonce, pajisja }.
 */
export function hapKerkesen({ merrKoken, celesi, metoda, shtegu, trupi = '', tani = Date.now(), paraPare = () => false }) {
  const M = String(metoda).toUpperCase();
  const pajisja = String(merrKoken(KOKAT.pajisja) || '');
  const kohaV = String(merrKoken(KOKAT.koha) || '');
  const koha = Number(kohaV);
  const nonce = String(merrKoken(KOKAT.nonce) || '');
  const n = String(merrKoken(KOKAT.nenshkrimi) || '');
  if (!RE_PAJISJA.test(pajisja)) return { gabim: 'pajisja' };
  if (!/^\d{1,16}$/.test(kohaV) || Math.abs(tani - koha) > DRITARJA_E_KOHES) return { gabim: 'koha' };
  if (!RE_NONCE.test(nonce)) return { gabim: 'nonce' };
  const t = String(trupi ?? '');
  if (!teNjejta(n, nenshkruaj(celesi, ['K', M, shtegu, kohaV, nonce, pajisja, sha256Hex(t)]))) return { gabim: 'nenshkrimi' };
  if (paraPare(nonce)) return { gabim: 'perseritje' };
  if (!t) return { ok: true, te: undefined, nonce, pajisja };
  const h = hapTrupin(celesi, t, vargu(['K', M, shtegu, kohaV, nonce, pajisja]));
  return h.gabim ? h : { ok: true, te: h.te, nonce, pajisja };
}

// ── përgjigjet (kompjuteri → telefoni): me nonce-in e kërkesës ─────────────

export function vulosPergjigjen({ celesi, shtegu, nonceIKerkeses, te, koha = Date.now(), iv = null }) {
  const aad = vargu(['P', shtegu, koha, nonceIKerkeses]);
  const trupi = kodoTrupin(celesi, te, aad, iv || bajteTeRastesishem(12));
  return {
    kokat: {
      [KOKAT.koha]: String(koha),
      [KOKAT.nenshkrimi]: nenshkruaj(celesi, ['P', shtegu, koha, nonceIKerkeses, sha256Hex(trupi)]),
    },
    trupi,
  };
}

/** Te telefoni: → { gabim } ose { ok: true, te }. */
export function hapPergjigjen({ merrKoken, celesi, shtegu, nonceIKerkeses, trupi = '', tani = Date.now() }) {
  const kohaV = String(merrKoken(KOKAT.koha) || '');
  const n = String(merrKoken(KOKAT.nenshkrimi) || '');
  if (!kohaV || !n) return { gabim: 'pa-nenshkrim' };
  if (!/^\d{1,16}$/.test(kohaV) || Math.abs(tani - Number(kohaV)) > DRITARJA_E_KOHES) return { gabim: 'koha' };
  const t = String(trupi ?? '');
  if (!teNjejta(n, nenshkruaj(celesi, ['P', shtegu, kohaV, nonceIKerkeses, sha256Hex(t)]))) return { gabim: 'nenshkrimi' };
  const h = hapTrupin(celesi, t, vargu(['P', shtegu, kohaV, nonceIKerkeses]));
  return h.gabim ? h : { ok: true, te: h.te };
}
