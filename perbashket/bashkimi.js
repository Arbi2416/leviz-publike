// BASHKIMI I TË DHËNAVE PC ↔ iPHONE (mokapi 5, K6). Rregullat, të njëjta në të dyja anët:
//   • Seancat: shtohen, s'fshihen kurrë. Çdo seancë ka `uuid`; po ndryshoi më vonë (p.sh. «si ishte
//     mëngjesi» që shënohet ditën tjetër), fiton ajo me `ndryshuar` më të ri.
//   • Cilësimet (zgjedhjet, progresioni, faza e shpatullës, pesha, shablloni i fundit): i fundit fiton,
//     sipas kohës kur u ndryshua në atë pajisje.
//   • Programet e mia: i ndryshuari i fundit fiton, program për program. Një program i fshirë lë një
//     shenjë (id, kur), që të mos kthehet nga pajisja tjetër, po vetëm po s'u ndryshua pas fshirjes.
//   • Videot s'kalojnë (vendimi 6): skedarët rrinë aty ku janë.

export const CELESAT_E_SINKRONIZUAR = ['zgjedhjet', 'progresioni', 'pesha', 'shpatulla', 'teGatshmet'];
/** Kohët e ndryshimeve të cilësimeve ruhen te cilësimet me këtë çelës: { celesi: ms }. */
export const CELESI_I_KOHEVE = '_kohet';
export const CELESI_I_TE_FSHIRAVE = 'programetEFshira';
const SHENJAT_MAKS = 500;

const eNumer = (x) => typeof x === 'number' && Number.isFinite(x);
const RE_UUID = /^[0-9a-f-]{8,40}$/i;

// ── cilësimet ─────────────────────────────────────────────────────────────
/** Nga cilësimet e një pajisjeje → { celesi: { v, t } } për ato që sinkronizohen. */
export function cilesimetPerTeDerguar(cilesimet = {}) {
  const kohet = cilesimet[CELESI_I_KOHEVE] || {};
  const out = {};
  for (const k of CELESAT_E_SINKRONIZUAR) {
    if (!(k in cilesimet)) continue;
    out[k] = { v: cilesimet[k], t: eNumer(kohet[k]) ? kohet[k] : 0 };
  }
  return out;
}

/**
 * Bashkon dy bashkësi { celesi: { v, t } }: fiton `t` më i madh; barazim → e para (kompjuteri).
 * Çelësat që s'sinkronizohen hidhen.
 */
export function bashkoCilesimet(a = {}, b = {}) {
  const out = {};
  for (const k of CELESAT_E_SINKRONIZUAR) {
    const x = a[k], y = b[k];
    const tx = eNumer(x?.t) ? x.t : -1, ty = eNumer(y?.t) ? y.t : -1;
    if (!x && !y) continue;
    out[k] = !y || (x && tx >= ty) ? { v: x.v, t: Math.max(0, tx) } : { v: y.v, t: Math.max(0, ty) };
  }
  return out;
}

// ── programet e mia ───────────────────────────────────────────────────────
const njesoj = (a, b) => JSON.stringify({ ...a, ndryshuar: 0 }) === JSON.stringify({ ...b, ndryshuar: 0 });

/**
 * Kur pajisja ruan listën e programeve: vë `ndryshuar` te ato që ndryshuan dhe shenjat e të fshirave.
 * → { programet, fshira }
 */
export function perditesoProgramet(teVjetrat = [], teRejat = [], fshira = [], tani = Date.now()) {
  const vjeter = new Map(teVjetrat.map((p) => [p.id, p]));
  const programet = teRejat.map((p) => {
    const v = vjeter.get(p.id);
    return v && njesoj(v, p) ? { ...p, ndryshuar: v.ndryshuar ?? p.ndryshuar ?? 0 } : { ...p, ndryshuar: tani };
  });
  const teRejatId = new Set(teRejat.map((p) => p.id));
  const shenjat = [...fshira.filter((f) => !teRejatId.has(f.id))];
  for (const p of teVjetrat) if (!teRejatId.has(p.id) && !shenjat.some((f) => f.id === p.id)) shenjat.push({ id: p.id, kur: tani });
  return { programet, fshira: shenjat.sort((a, b) => b.kur - a.kur).slice(0, SHENJAT_MAKS) };
}

/** Bashkon programet e dy pajisjeve. → { programet (më i riu i pari), fshira } */
export function bashkoProgramet(a = {}, b = {}) {
  const fshira = new Map();
  for (const f of [...(a.fshira || []), ...(b.fshira || [])]) {
    if (!f || typeof f.id !== 'string' || !eNumer(f.kur)) continue;
    if (!fshira.has(f.id) || fshira.get(f.id) < f.kur) fshira.set(f.id, f.kur);
  }
  const sipas = new Map();
  for (const p of [...(a.programet || []), ...(b.programet || [])]) {
    if (!p || typeof p.id !== 'string' || !Array.isArray(p.ushtrimet)) continue;
    const e = sipas.get(p.id);
    if (!e || (p.ndryshuar ?? 0) > (e.ndryshuar ?? 0)) sipas.set(p.id, p);
  }
  const programet = [...sipas.values()]
    .filter((p) => !(fshira.has(p.id) && fshira.get(p.id) >= (p.ndryshuar ?? 0)))
    .sort((x, y) => (y.ndryshuar ?? 0) - (x.ndryshuar ?? 0));
  const mbetur = new Set(programet.map((p) => p.id));
  return {
    programet,
    fshira: [...fshira].filter(([id]) => !mbetur.has(id)).map(([id, kur]) => ({ id, kur })).sort((x, y) => y.kur - x.kur).slice(0, SHENJAT_MAKS),
  };
}

// ── seancat ───────────────────────────────────────────────────────────────
/** Lista e shkurtër që i tregon pajisjes tjetër çfarë ka kjo: [[uuid, ndryshuar]]. */
export const listaEUuideve = (seancat) => seancat.filter((x) => x.uuid).map((x) => [x.uuid, x.ndryshuar ?? x.kur ?? 0]);

/** Cilat seanca të miat i duhen tjetrës: ato që s'i ka, ose që i kam më të reja. → Set(uuid) */
export function seancatQeIDuhen(teMiat, teTjerat) {
  const tjetri = new Map((teTjerat || []).filter((x) => Array.isArray(x) && typeof x[0] === 'string').map(([u, t]) => [u, eNumer(t) ? t : 0]));
  const out = new Set();
  for (const [u, t] of teMiat) if (!tjetri.has(u) || tjetri.get(u) < t) out.add(u);
  return out;
}

/** Kontrollon një seancë që vjen nga pajisja tjetër (forma, tipet). → seanca e pastër ose null. */
export function pastroSeancen(s) {
  if (!s || typeof s !== 'object' || !RE_UUID.test(String(s.uuid || ''))) return null;
  if (!eNumer(s.kur) || !eNumer(s.kohezgjatja) || typeof s.fokusi !== 'string' || !Array.isArray(s.ushtrimet)) return null;
  const nr = (x) => (eNumer(x) ? x : null);
  return {
    uuid: String(s.uuid), kur: s.kur, mbaroi: nr(s.mbaroi), fokusi: s.fokusi.slice(0, 40), niveli: nr(s.niveli), minutat: nr(s.minutat),
    formati: typeof s.formati === 'string' ? s.formati.slice(0, 20) : null, kohezgjatja: Math.max(0, Math.round(s.kohezgjatja)),
    ushtrimet: s.ushtrimet.filter((x) => typeof x === 'string').slice(0, 300), ndjesia: typeof s.ndjesia === 'string' ? s.ndjesia.slice(0, 20) : null,
    shenimet: s.shenimet && typeof s.shenimet === 'object' ? s.shenimet : null, shpatulla: !!s.shpatulla,
    programi: s.programi && typeof s.programi === 'object' ? s.programi : {}, teDhenat: s.teDhenat && typeof s.teDhenat === 'object' ? s.teDhenat : null,
    ndryshuar: eNumer(s.ndryshuar) ? s.ndryshuar : s.kur,
  };
}

/** Përmbledhja për «E fundit: sot 08:12 · 3 seanca u shtuan». */
export function pershkrimiISinkronizimit({ erdhen = 0, shkuan = 0 } = {}) {
  if (!erdhen && !shkuan) return 'Gjithçka ishte njësoj.';
  const p = [];
  if (erdhen) p.push(erdhen === 1 ? '1 seancë erdhi' : `${erdhen} seanca erdhën`);
  if (shkuan) p.push(shkuan === 1 ? '1 seancë shkoi' : `${shkuan} seanca shkuan`);
  return p.join(' · ');
}
