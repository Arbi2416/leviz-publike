// SERVERI I iPHONE-IT (mokapi 5, K6): protokolli i Bollëkut (perbashket/sinkronizimi.js),
// rregullat e bashkimit te perbashket/bashkimi.js. Pa Electron: provohet me `node` (prova/iphone.test.mjs).
//
// Serveri HTTP dëgjon te Wi-Fi-i i shtëpisë VETËM kur kodi QR është hapur ose kur një iPhone është i
// lidhur, dhe VETËM sa Lëviz është i hapur. Porta: e para e lirë te PORTAT (47881–47885).
// Kompjuteri s'i shkon kurrë telefonit: iPhone-i vjen kur AB-ja shtyp «Sinkronizo tani».
//
// Rrugët nën `/leviz/1`:
//   POST /lidhu       me çelësin e kodit QR, një herë → iPhone-i bëhet «i lidhur»
//   GET  /gjendja     a është ky kompjuteri (për kërkimin në rrjet kur IP-ja ndryshoi)
//   POST /uuidte      cilat seanca ka kompjuteri: [[uuid, ndryshuar]]
//   POST /sinkronizo  seancat që i mungojnë kompjuterit + cilësimet + programet → të bashkuarat
import http from 'node:http';
import os from 'node:os';
import * as S from '../perbashket/sinkronizimi.js';
import * as B from '../perbashket/bashkimi.js';
import { koduQR, shtegulSVG } from '../perbashket/qr.js';
import { bajteTeRastesishem, neBase64Url, ngaBase64Url } from '../perbashket/kriptografia.js';

const MAKS_TRUPI = 32 * 1024 * 1024;

/** Adresat IPv4 të rrjetit të shtëpisë (pa përshtatësit virtualë). */
export function adresatVendore() {
  const dalja = [];
  for (const [emri, lista] of Object.entries(os.networkInterfaces())) {
    if (/vethernet|virtualbox|vmware|hyper-v|wsl|loopback|bluetooth|docker|tailscale|zerotier/i.test(emri)) continue;
    for (const a of lista || []) {
      if ((a.family === 'IPv4' || a.family === 4) && !a.internal && S.eshteAdreseVendore(a.address)) dalja.push(a.address);
    }
  }
  const rendi = (a) => (a.startsWith('192.168.') ? 0 : a.startsWith('10.') ? 1 : 2);
  return [...new Set(dalja)].sort((a, b) => rendi(a) - rendi(b)).slice(0, 4);
}

/**
 * @param {object} p
 * @param {object} p.depo  { lexo(celesi), ruaj(celesi, vlera), seancat(), ruajSeancen(s), cilesimet(), ruajCilesimin(k, v, t) }
 * @param {Function} [p.njofto]  (lloji, te) → dritarja: 'gjendja' | 'erdhen'
 */
export function krijoServerinEIphoneit({ depo, njofto = () => {}, host = '0.0.0.0', portat = S.PORTAT, ora = () => Date.now(), adresat = host === '127.0.0.1' ? () => ['127.0.0.1'] : adresatVendore }) {
  let server = null;
  let porta = null;
  let gabimServeri = '';
  let kodi = null;          // { celesi, kompjuteri, skadon, qr, url }
  let neSinkronizim = false;
  const nonces = new Map();

  const kompjuteri = () => {
    let k = depo.lexo('kompjuteri');
    if (!k) { k = S.pajisjaERe(); depo.ruaj('kompjuteri', k); }
    return k;
  };
  const telefoni = () => depo.lexo('telefoni') || null;
  const kodiIGjalle = () => !!(kodi && kodi.skadon > ora());

  function gjendja() {
    const t = telefoni();
    return {
      lidhur: t ? { emri: t.emri, lidhur: t.lidhur, sinkronizuar: t.sinkronizuar || null, permbledhja: t.permbledhja || '' } : null,
      kodi: kodiIGjalle() ? { qr: kodi.qr, skadon: kodi.skadon } : null,
      porta, gabim: gabimServeri, degjon: !!server, adresat: adresat(),
    };
  }
  const ndryshoi = () => { try { njofto('gjendja', gjendja()); } catch { /* dritarja s'është */ } };

  const duhetServeri = () => kodiIGjalle() || !!telefoni();
  async function nisServerin() {
    if (server || !duhetServeri()) return;
    for (const p of portat) {
      const s = http.createServer((req, res) => { trajto(req, res).catch(() => pergjigju(res, 500, { ok: false, gabim: 'brendshem' })); });
      s.requestTimeout = 60000; s.headersTimeout = 15000; s.keepAliveTimeout = 5000; s.maxHeadersCount = 40;
      const ok = await new Promise((zgjidh) => { s.once('error', () => zgjidh(false)); s.listen(p, host, () => zgjidh(true)); });
      if (ok) { server = s; porta = p; gabimServeri = ''; return; }
      try { s.close(); } catch { /* */ }
    }
    gabimServeri = 'portat';
  }
  function ndalServerin() {
    if (!server) return;
    try { server.close(); server.closeAllConnections?.(); } catch { /* */ }
    server = null; porta = null;
  }
  async function rregullo() {
    if (duhetServeri()) await nisServerin(); else ndalServerin();
    ndryshoi();
  }

  function pergjigju(res, status, obj, vula = null) {
    if (res.headersSent) { try { res.end(); } catch { /* */ } return; }
    const koka = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
    let trupi;
    if (vula) {
      const v = S.vulosPergjigjen({ celesi: vula.celesi, shtegu: vula.shtegu, nonceIKerkeses: vula.nonce, te: obj, koha: ora() });
      Object.assign(koka, v.kokat, { 'content-type': 'text/plain; charset=utf-8' });
      trupi = v.trupi;
    } else trupi = JSON.stringify(obj);
    res.writeHead(status, koka);
    res.end(trupi);
  }
  async function lexoTrupin(req) {
    const copat = [];
    let sa = 0;
    for await (const c of req) {
      sa += c.length;
      if (sa > MAKS_TRUPI) throw new Error('madh');
      copat.push(c);
    }
    return Buffer.concat(copat).toString('utf8');
  }
  function paraPare(nonce) {
    const tani = ora();
    if (nonces.size > 5000) for (const [n, k] of nonces) if (tani - k > S.DRITARJA_E_KOHES * 2) nonces.delete(n);
    if (nonces.has(nonce)) return true;
    nonces.set(nonce, tani);
    return false;
  }

  /** Bashkimi i kompjuterit: shton/përditëson seancat, cilësimet dhe programet; kthen atë që i duhet iPhone-it. */
  function sinkronizo(te) {
    const erdhen = [];
    const teMiat = new Map(depo.seancat().map((x) => [x.uuid, x]));
    for (const s of Array.isArray(te?.seancat) ? te.seancat : []) {
      const p = B.pastroSeancen(s);
      if (!p) continue;
      const e = teMiat.get(p.uuid);
      if (e && (e.ndryshuar ?? 0) >= p.ndryshuar) continue;
      depo.ruajSeancen(p);
      erdhen.push(p.uuid);
    }
    const seancat = depo.seancat();
    const iDuhen = B.seancatQeIDuhen(B.listaEUuideve(seancat), te?.uuidte);
    for (const u of erdhen) iDuhen.delete(u);

    const cil = depo.cilesimet();
    const cilesimet = B.bashkoCilesimet(B.cilesimetPerTeDerguar(cil), te?.cilesimet || {});
    for (const [k, { v, t }] of Object.entries(cilesimet)) {
      const kohaIme = cil[B.CELESI_I_KOHEVE]?.[k] ?? -1;
      if (t > kohaIme || !(k in cil)) depo.ruajCilesimin(k, v, t);
    }
    const programet = B.bashkoProgramet(
      { programet: cil.programetEMia || [], fshira: cil[B.CELESI_I_TE_FSHIRAVE] || [] },
      { programet: te?.programet || [], fshira: te?.fshira || [] },
    );
    if (JSON.stringify(programet.programet) !== JSON.stringify(cil.programetEMia || [])) depo.ruajCilesimin('programetEMia', programet.programet);
    if (JSON.stringify(programet.fshira) !== JSON.stringify(cil[B.CELESI_I_TE_FSHIRAVE] || [])) depo.ruajCilesimin(B.CELESI_I_TE_FSHIRAVE, programet.fshira);

    return {
      erdhen: erdhen.length,
      pergjigja: {
        ok: true,
        seancat: seancat.filter((x) => iDuhen.has(x.uuid)),
        cilesimet, programet: programet.programet, fshira: programet.fshira,
      },
    };
  }

  async function trajto(req, res) {
    const u = new URL(req.url, 'http://leviz');
    if (!u.pathname.startsWith(S.PREFIKSI + '/')) return pergjigju(res, 404, { ok: false });
    const rruga = u.pathname.slice(S.PREFIKSI.length);
    const shtegu = u.pathname + u.search;
    const metoda = req.method;
    let trupi = '';
    if (metoda === 'POST') {
      try { trupi = await lexoTrupin(req); } catch { return pergjigju(res, 413, { ok: false, gabim: 'madh' }); }
    }
    const merrKoken = (k) => req.headers[k];
    const hap = (celesi) => S.hapKerkesen({ merrKoken, celesi, metoda, shtegu, trupi, tani: ora(), paraPare });

    if (rruga === '/lidhu' && metoda === 'POST') {
      if (!kodiIGjalle()) return pergjigju(res, 410, { ok: false, gabim: 'kodi' });
      const h = hap(kodi.celesi);
      if (!h.ok) return pergjigju(res, 401, { ok: false, gabim: h.gabim });
      const { celesi, kompjuteri: k } = kodi;
      depo.ruaj('telefoni', { pajisja: h.pajisja, emri: String(h.te?.emri || 'iPhone').slice(0, 60), celesi: neBase64Url(celesi), lidhur: ora() });
      kodi = null;
      ndryshoi();
      return pergjigju(res, 200, { ok: true, kompjuteri: k }, { celesi, shtegu, nonce: h.nonce });
    }

    const t = telefoni();
    if (!t || t.pajisja !== String(req.headers[S.KOKAT.pajisja] || '')) return pergjigju(res, 401, { ok: false, gabim: 'pa-lidhur' });
    const celesi = ngaBase64Url(t.celesi);
    const h = hap(celesi);
    if (!h.ok) return pergjigju(res, 401, { ok: false, gabim: h.gabim });
    const ok = (obj, status = 200) => pergjigju(res, status, obj, { celesi, shtegu, nonce: h.nonce });

    if (rruga === '/gjendja' && metoda === 'GET') return ok({ ok: true, kompjuteri: kompjuteri(), ora: ora() });
    if (rruga === '/uuidte' && metoda === 'POST') return ok({ ok: true, uuidte: B.listaEUuideve(depo.seancat()) });
    if (rruga === '/sinkronizo' && metoda === 'POST') {
      if (neSinkronizim) return ok({ ok: false, gabim: 'po-sinkronizohet' }, 409);
      neSinkronizim = true;
      try {
        const r = sinkronizo(h.te);
        const permbledhja = B.pershkrimiISinkronizimit({ erdhen: r.erdhen, shkuan: r.pergjigja.seancat.length });
        depo.ruaj('telefoni', { ...t, sinkronizuar: ora(), permbledhja });
        try { njofto('erdhen', { erdhen: r.erdhen }); } catch { /* */ }
        ndryshoi();
        return ok({ ...r.pergjigja, permbledhja });
      } finally { neSinkronizim = false; }
    }
    return ok({ ok: false }, 404);
  }

  return {
    gjendja,
    nis: rregullo,
    /** Kodi QR i ri (2 minuta, një herë). */
    async kodiIRi() {
      const celesi = bajteTeRastesishem(32);
      kodi = { celesi, kompjuteri: kompjuteri(), skadon: ora() + S.KOHA_E_KODIT };
      await nisServerin();
      if (!server) { kodi = null; ndryshoi(); return gjendja(); }
      const url = S.adresaELidhjes({ adresat: adresat(), porta, celesi, kompjuteri: kodi.kompjuteri });
      const q = koduQR(url);
      kodi.qr = { ...shtegulSVG(q, 4), url };
      ndryshoi();
      // unref: kodi i hapur s'e mban gjallë procesin (provat, mbyllja e Lëvizit).
      setTimeout(() => { if (kodi && kodi.skadon <= ora()) { kodi = null; rregullo(); } }, S.KOHA_E_KODIT + 500).unref?.();
      return gjendja();
    },
    mbyllKodin() { kodi = null; return rregullo().then(gjendja); },
    /** «Harroje iPhone-in»: çelësi fshihet; seancat që erdhën mbeten. */
    harroje() { depo.ruaj('telefoni', null); kodi = null; return rregullo().then(gjendja); },
    mbyll: ndalServerin,
  };
}
