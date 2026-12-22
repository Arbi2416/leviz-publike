// Lëvizjet e figurës, ushtrim për ushtrim. TË NJËJTAT për PC-në (SVG) dhe iPhone-in (View).
//
// Figura është skelet me gjatësi të fiksuara (trupi 30, kofsha 19, kërciri 19, krahu 15, parakrahu 13,
// shputa 5, qafa 8). Çdo kuadër jep ijën `p`, drejtimin e trupit `t` (gradë: 0 = përpara/djathtas,
// 90 = poshtë, -90 = lart, 180 = mbrapa) dhe për çdo gjymtyrë ose pikën ku arrin (dora/shputa, IK me dy kocka)
// ose këndet e saj (FK). Mes kuadrove interpolohen KËTO vlera, jo pikat: gjymtyrët s'zgjaten e s'shkurtohen.
// Pamja anash: figura shikon djathtas; L = ana afër, R = ana larg. Pamja përpara (`para`): L djathtas në ekran.
// Vizatuar me kod, pa asnjë material të huaj.

const GJ = { trupi: 30, qafa: 8, kofsha: 19, kerciri: 19, krahu: 15, parakrahu: 13, shputa: 5 };
const G = 87.5; // nyja e kyçit/dorës mbi dysheme
const SH = 84; // trupi i shtrirë

const rad = (d) => (d * Math.PI) / 180;
const dir = (d) => [Math.cos(rad(d)), Math.sin(rad(d))];
const rot = ([x, y], d) => { const c = Math.cos(rad(d)), s = Math.sin(rad(d)); return [x * c - y * s, x * s + y * c]; };
const shto = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const gjat = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Dy kocka (a, b) nga rrënja te caku; g = +1/-1 zgjedh anën e nyjes së mesit (gjuri: -1 përpara, bërryli: +1 mbrapa). */
function ik(r, cak, a, b, g) {
  let d = gjat(r, cak);
  const v = d > 1e-6 ? [(cak[0] - r[0]) / d, (cak[1] - r[1]) / d] : [0, 1];
  d = Math.min(Math.max(d, Math.abs(a - b) + 0.01), a + b - 0.001);
  const A = Math.acos(Math.min(1, Math.max(-1, (a * a + d * d - b * b) / (2 * a * d))));
  const mes = shto(r, rot(v, (g * A * 180) / Math.PI), a);
  return [mes, shto(r, v, d)];
}
function fk(r, [k1, k2], a, b) { const mes = shto(r, dir(k1), a); return [mes, shto(mes, dir(k2), b)]; }

/** Nga kuadri (vlerat) te pikat e figurës. */
export function zgjidh(s) {
  const t = s.t ?? -90;
  let p = s.p;
  const n = s.n ?? shto(p, dir(t), GJ.trupi);
  if (s.n) { const d = gjat(s.p, s.n) || 1; p = shto(n, [(s.p[0] - n[0]) / d, (s.p[1] - n[1]) / d], GJ.trupi); }
  const tt = Math.atan2(n[1] - p[1], n[0] - p[0]) * 180 / Math.PI;
  const h = s.h ?? shto(n, dir(tt + (s.k ?? 0)), GJ.qafa);
  const v = [(n[0] - p[0]) / gjat(p, n), (n[1] - p[1]) / gjat(p, n)];
  const m = shto([(p[0] + n[0]) / 2, (p[1] + n[1]) / 2], [-v[1], v[0]], -(s.kurriz ?? 0));
  const kemba = (an) => (s['l' + an] ? fk(p, s['l' + an], GJ.kofsha, GJ.kerciri) : ik(p, s['f' + an], GJ.kofsha, GJ.kerciri, s['g' + an] ?? -1));
  const krahu = (an) => (s['a' + an] ? fk(n, s['a' + an], GJ.krahu, GJ.parakrahu) : ik(n, s['w' + an], GJ.krahu, GJ.parakrahu, s['b' + an] ?? 1));
  const [kL, fL] = kemba('L'), [kR, fR] = kemba('R'), [eL, wL] = krahu('L'), [eR, wR] = krahu('R');
  const maja = (k, f, an) => {
    if (s.pamje === 'para' || s.pamje === 'lart') return shto(f, [f[0] >= p[0] ? 1 : -1, 0], 3.5);
    const d = Math.atan2(f[1] - k[1], f[0] - k[0]) * 180 / Math.PI;
    return shto(f, dir(d - 90 + (s['m' + an] ?? 0)), GJ.shputa);
  };
  return { pamje: s.pamje || 'anash', h, n, m, p, kL, fL, tL: maja(kL, fL, 'L'), kR, fR, tR: maja(kR, fR, 'R'), eL, wL, eR, wR };
}

// ── Interpolimi i kuadrove ──────────────────────────────────────────────────────────────────────────
const KENDET = new Set(['t', 'k', 'lL', 'lR', 'aL', 'aR']);
const kendi = (a, b, u) => { let d = ((b - a + 540) % 360) - 180; return a + d * u; };
function perzie(A, B, u) {
  const o = {};
  const PAREZG = { kurriz: 0, k: 0, mL: 0, mR: 0 };
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const a = A[k] ?? B[k] ?? PAREZG[k], b = B[k] ?? (k in PAREZG ? PAREZG[k] : a);
    if (a === undefined) continue;
    if (A[k] === undefined && k in PAREZG) { o[k] = PAREZG[k] + (b - PAREZG[k]) * u; continue; }
    if (typeof a === 'number') o[k] = KENDET.has(k) ? kendi(a, b, u) : a + (b - a) * u;
    else if (Array.isArray(a) && typeof a[0] === 'number') o[k] = KENDET.has(k) ? a.map((x, i) => kendi(x, b[i], u)) : a.map((x, i) => x + (b[i] - x) * u);
    else if (k === 'din') o[k] = a.map((vija, i) => vija.map((pt, j) => (Array.isArray(pt) && Array.isArray(b[i]?.[j]) ? [pt[0] + (b[i][j][0] - pt[0]) * u, pt[1] + (b[i][j][1] - pt[1]) * u] : pt)));
    else o[k] = u < 0.5 ? a : b;
  }
  return o;
}
export const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

const kendiMes = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
/** Dy kuadro me të njëjtën formë: kur njëri jep pikën (IK) dhe tjetri këndet (FK), ose njëri `n` e tjetri `t`,
 *  të dy kthehen në kënde, që lëvizja të jetë rrotullim dhe jo kërcim. */
function njesoj(A, B) {
  const a = { ...A }, b = { ...B };
  const qa = zgjidh(A), qb = zgjidh(B);
  if (!(a.n && b.n)) {
    a.t = kendiMes(qa.p, qa.n); b.t = kendiMes(qb.p, qb.n);
    a.k = kendiMes(qa.n, qa.h) - a.t; b.k = kendiMes(qb.n, qb.h) - b.t;
    delete a.n; delete b.n;
  }
  for (const [cak, fk_, rr, mes, fund, g, def] of [['fL', 'lL', 'p', 'kL', 'fL', 'gL', -1], ['fR', 'lR', 'p', 'kR', 'fR', 'gR', -1], ['wL', 'aL', 'n', 'eL', 'wL', 'bL', 1], ['wR', 'aR', 'n', 'eR', 'wR', 'bR', 1]]) {
    if (a[cak] && b[cak] && !a[fk_] && !b[fk_] && (a[g] ?? def) === (b[g] ?? def)) continue;
    a[fk_] = [kendiMes(qa[rr], qa[mes]), kendiMes(qa[mes], qa[fund])];
    b[fk_] = [kendiMes(qb[rr], qb[mes]), kendiMes(qb[mes], qb[fund])];
    delete a[cak]; delete b[cak];
  }
  return [a, b];
}

/** Kuadri në kohën `sek` (sekonda), cikël i pafund. */
export function kuadriNe(lev, sek) {
  const K = lev.k, N = K.length;
  if (N === 1) return K[0];
  const kohet = lev.kohet || K.map(() => lev.r ?? 1.2);
  const cikli = kohet.reduce((a, b) => a + b, 0);
  let x = ((sek % cikli) + cikli) % cikli, i = 0;
  while (i < N - 1 && x > kohet[i]) { x -= kohet[i]; i++; }
  const [A, B] = njesoj(K[i], K[(i + 1) % N]);
  return perzie(A, B, ease(Math.min(1, x / kohet[i])));
}
/** Pika e ciklit 0–1 (për figurat e palëvizshme në lista). */
export function kuadriNePjese(lev, pjesa) {
  const kohet = lev.kohet || lev.k.map(() => lev.r ?? 1.2);
  return kuadriNe(lev, Math.min(0.999, Math.max(0, pjesa)) * kohet.reduce((a, b) => a + b, 0));
}
/** Pikat + vijat e gjalla (llastiku, litari) të një kuadri. */
export function vizatimi(kuadri) {
  const q = zgjidh(kuadri);
  const din = (kuadri.din || []).map((vija) => vija.map((pt) => (typeof pt === 'string' ? q[pt] : pt)));
  return { ...q, din, llojiDin: kuadri.llojiDin || 'llastik' };
}

// ── Ndihmës për kuadrot ─────────────────────────────────────────────────────────────────────────────
const kopjo = (o, ndr = {}) => baza(o, ndr);
const zhvendos = (o, dx, dy) => {
  const r = { ...o };
  for (const k of ['p', 'n', 'h', 'fL', 'fR', 'wL', 'wR']) if (r[k]) r[k] = [r[k][0] + dx, r[k][1] + dy];
  return r;
};
// Objektet (gri): muri, karrigia, dera.
const MUR = (x) => [[x, -6], [x, 89]];
const KARRIGE = (x1, x2, sipri = 66, shpinore = 'majtas') => {
  const xs = shpinore === 'majtas' ? x1 : x2;
  return [[[x1, sipri], [x2, sipri]], [[x1 + 2, sipri], [x1 + 2, 89]], [[x2 - 2, sipri], [x2 - 2, 89]], ...(shpinore ? [[[xs + (shpinore === 'majtas' ? 2 : -2), sipri], [xs, sipri - 26]]] : [])];
};
const DERA = (x) => [[[x, -6], [x, 89]], [[x - 4, -6], [x - 4, 89]]];

// ── Pozat bazë ──────────────────────────────────────────────────────────────────────────────────────
// Kur jepet dora (wL) a këmba me kënde (lL), vlera e parazgjedhur e kundërt hiqet.
function baza(def, o) {
  const r = { ...def, ...o };
  for (const an of ['L', 'R']) {
    if (o['w' + an] && !o['a' + an]) delete r['a' + an];
    if (o['a' + an] && !o['w' + an]) delete r['w' + an];
    if (o['l' + an] && !o['f' + an]) delete r['f' + an];
    if (o['f' + an] && !o['l' + an]) delete r['l' + an];
  }
  for (const k of Object.keys(r)) if (r[k] === undefined) delete r[k];
  return r;
}
const KEMBE = (o = {}) => baza({ p: [50, 49.5], t: -90, k: 0, fL: [52, G], fR: [48, G], aL: [95, 88], aR: [88, 92] }, o);
const PARA = (o = {}) => baza({ pamje: 'para', p: [50, 49.5], t: -90, k: 0, fL: [55, G], fR: [45, G], gL: -1, gR: 1, aL: [78, 86], aR: [102, 94] }, o);
const SHPINE = (o = {}) => baza({ p: [52, SH], t: 180, k: 0, fL: [74, G], fR: [72, G], aL: [6, 2], aR: [4, 0] }, o);
const LART = (o = {}) => baza({ pamje: 'lart', p: [37, 45], t: 0, k: 0, fL: [0, 49], fR: [0, 41], aL: [165, 170], aR: [-165, -170] }, o);
const BARKAS = (o = {}) => baza({ p: [46, SH], t: 0, k: 0, fL: [10, SH + 1], fR: [12, SH + 1], aL: [175, 178], aR: [176, 179] }, o);

// ── Lëvizjet sipas llojit ───────────────────────────────────────────────────────────────────────────
const SQUAT_POSHTE = (o = {}) => KEMBE({ p: [36, 66], t: -58, aL: [-4, -4], aR: [0, 0], ...o });
const squat = (o = {}) => ({ k: [KEMBE({ aL: [92, 88], aR: [88, 86] }), SQUAT_POSHTE(o)], r: 1.2 });

function lunge({ mbrapa = true, karrige = false } = {}) {
  const lart = KEMBE({ aL: [95, 90], aR: [85, 88] });
  const poshte = mbrapa
    ? KEMBE({ p: [44, 66], fL: [54, G], fR: [24, G - 1.5], mR: 55, aL: [100, 90], aR: [80, 85] })
    : KEMBE({ p: [56, 66], fL: [72, G], fR: [42, G - 1.5], mR: 55, aL: [100, 90], aR: [80, 85] });
  if (!karrige) return { k: [lart, poshte] };
  const dore = (o) => kopjo(o, { aL: undefined, wL: [80, 41], bL: 1 });
  return { k: [dore(lart), dore(poshte)], o: KARRIGE(76, 92, 66, 'majtas') };
}
const SPLIT = (y) => KEMBE({ p: [46, y], fL: [62, G], fR: [30, G - 1.5], mR: 55, aL: [96, 90], aR: [84, 88] });

const URA_POSHTE = (o = {}) => SHPINE({ n: [22, SH], ...o });
const URA_LART = (o = {}) => SHPINE({ n: [22, SH], p: [48, 67], ...o });

const SHTYTJE_LART = (o = {}) => ({ p: [42, 66], n: [72, 61], k: 8, fL: [6, G - 2], fR: [8, G - 2], mL: 60, mR: 60, wL: [74, G], wR: [72, G], bL: 1, bR: 1, ...o });
const SHTYTJE_POSHTE = (o = {}) => ({ p: [42, 76], n: [72, 78], k: 2, fL: [6, G - 2], fR: [8, G - 2], mL: 60, mR: 60, wL: [74, G], wR: [72, G], bL: 1, bR: 1, ...o });

const DARRASE = (o = {}) => ({ p: [40, 74], n: [70, 72], k: 6, fL: [3, G - 2], fR: [5, G - 2], mL: 60, mR: 60, wL: [84, G], wR: [82, G], bL: 1, bR: 1, ...o });
const DARRASE_LART = (o = {}) => ({ p: [42, 66], n: [72, 61], k: 8, fL: [6, G - 2], fR: [8, G - 2], mL: 60, mR: 60, wL: [74, G], wR: [72, G], bL: 1, bR: 1, ...o });
const KATER = (o = {}) => ({ p: [42, 68.5], n: [71, 59.5], k: 10, lL: [90, 180], lR: [92, 182], mL: 90, mR: 90, wL: [72, G], wR: [70, G], ...o });

const LLASTIK = 'llastik', LITAR = 'litar';
const llastik = (...vija) => ({ din: vija, llojiDin: LLASTIK });

// Kërcim: e gjithë figura lart.
const ajer = (o, dy = 9) => zhvendos(o, 0, -dy);

// ── Ushtrimet ───────────────────────────────────────────────────────────────────────────────────────
const L = {};

// Këmbët
L['ulje-ne-karrige'] = { k: [KEMBE({ p: [44, 49.5], fL: [54, G], fR: [50, G], aL: [92, 88], aR: [88, 86] }), KEMBE({ p: [33, 63], t: -60, fL: [54, G], fR: [50, G], aL: [-4, -4], aR: [0, 0] })], kohet: [3, 1.2], o: KARRIGE(14, 34, 66, 'majtas') };
L['squat'] = squat();
L['squat-tempo'] = { ...squat(), kohet: [4, 1.2] };
L['squat-pauze'] = { k: [KEMBE({ aL: [92, 88], aR: [88, 86] }), SQUAT_POSHTE(), SQUAT_POSHTE()], kohet: [2, 1.5, 1] };
L['squat-llastik'] = { k: [
  KEMBE({ aL: [120, -60], aR: [118, -58], ...llastik(['fL', 'wL'], ['fR', 'wR']) }),
  SQUAT_POSHTE({ aL: [150, -40], aR: [148, -38], ...llastik(['fL', 'wL'], ['fR', 'wR']) }),
] };
L['pistol-ne-karrige'] = { k: [
  KEMBE({ p: [46, 49.5], fL: [52, G], lR: [80, 88], aL: [0, 0], aR: [0, 0] }),
  KEMBE({ p: [33, 63], t: -55, fL: [52, G], lR: [10, 10], aL: [-2, -2], aR: [2, 2] }),
], kohet: [3, 1.5], o: KARRIGE(12, 32, 66, 'majtas') };
L['pistol'] = { k: [
  KEMBE({ p: [46, 49.5], fL: [52, G], lR: [80, 88], aL: [0, 0], aR: [0, 0] }),
  KEMBE({ p: [38, 74], t: -52, fL: [52, G], lR: [2, 2], aL: [0, 0], aR: [4, 4] }),
], kohet: [3, 1.5] };
L['hap-mbrapa-mbeshtetje'] = lunge({ karrige: true });
L['split-squat'] = { k: [SPLIT(51), SPLIT(67)] };
L['lunge-mbrapa'] = { k: [KEMBE({ aL: [95, 90], aR: [85, 88] }), lunge().k[1], KEMBE({ aL: [95, 90], aR: [85, 88] }),
  kopjo(lunge().k[1], { fL: [24, G - 1.5], fR: [54, G], mL: 55, mR: 0 })] };
L['lunge-perpara'] = { k: [KEMBE({ aL: [95, 90], aR: [85, 88] }), lunge({ mbrapa: false }).k[1]] };
L['bullgare'] = { k: [
  KEMBE({ p: [46, 52], fL: [62, G], fR: [22, 63], mR: 70, aL: [96, 90], aR: [84, 88] }),
  KEMBE({ p: [44, 67], fL: [62, G], fR: [22, 63], mR: 70, aL: [96, 90], aR: [84, 88] }),
], o: KARRIGE(12, 28, 66, null) };
L['lunge-kercim'] = { k: [
  SPLIT(66),
  ajer(KEMBE({ p: [46, 52], fL: [54, G - 6], fR: [38, G - 6], mL: 40, mR: 40, aL: [-30, -60], aR: [200, 140] }), 6),
  kopjo(SPLIT(66), { fL: [30, G - 1.5], fR: [62, G], mL: 55, mR: 0 }),
  ajer(KEMBE({ p: [46, 52], fL: [38, G - 6], fR: [54, G - 6], mL: 40, mR: 40, aL: [200, 140], aR: [-30, -60] }), 6),
], kohet: [0.5, 0.5, 0.5, 0.5] };
L['ura'] = { k: [URA_POSHTE(), URA_LART()] };
L['ura-llastik'] = { k: [URA_POSHTE({ ...llastik(['kL', 'kR']) }), URA_LART({ ...llastik(['kL', 'kR']) })] };
L['hip-thrust'] = { k: [
  SHPINE({ n: [27, 63], p: [40, 84], k: -30, fL: [70, G], fR: [68, G], aL: [-170, 10], aR: [-172, 8] }),
  SHPINE({ n: [27, 63], p: [55, 63], k: -10, fL: [70, G], fR: [68, G], aL: [-170, 10], aR: [-172, 8] }),
], o: KARRIGE(6, 28, 66, null) };
L['ura-njekembe'] = { k: [URA_POSHTE({ fR: undefined, lR: [-50, -50] }), URA_LART({ fR: undefined, lR: [-22, -22] })] };
L['hip-thrust-njekembe'] = { k: [
  SHPINE({ n: [27, 63], p: [40, 84], k: -30, fL: [70, G], lR: [-40, -40], aL: [-170, 10], aR: [-172, 8] }),
  SHPINE({ n: [27, 63], p: [55, 63], k: -10, fL: [70, G], lR: [0, 0], aL: [-170, 10], aR: [-172, 8] }),
], o: KARRIGE(6, 28, 66, null) };
L['good-morning-llastik'] = { k: [
  KEMBE({ aL: [140, -60], aR: [138, -62], ...llastik(['fL', 'wL']) }),
  KEMBE({ p: [42, 52], t: -8, k: 6, fL: [52, G], fR: [48, G], aL: [-150, 50], aR: [-152, 48], ...llastik(['fL', 'wL']) }),
] };
L['rdl-njekembe'] = { k: [
  KEMBE({ p: [50, 50], fL: [52, G], lR: [92, 92], aL: [92, 90], aR: [88, 88] }),
  KEMBE({ p: [48, 51], t: -6, k: 4, fL: [52, G], lR: [182, 182], aL: [88, 88], aR: [92, 92] }),
], kohet: [2, 1.2] };
L['ngritje-anash-shtrire'] = { k: [
  { pamje: 'para', p: [50, SH - 2], n: [20, SH - 2], k: -10, fL: [88, G - 2], fR: [88, G], aL: [-120, 60], aR: [-150, 30] },
  { pamje: 'para', p: [50, SH - 2], n: [20, SH - 2], k: -10, fL: [84, 62], fR: [88, G], aL: [-120, 60], aR: [-150, 30] },
] };
L['ecje-anash-llastik'] = { k: [
  PARA({ p: [50, 55], t: -82, fL: [57, G], fR: [43, G], aL: [60, 120], aR: [120, 60], ...llastik(['kL', 'kR']) }),
  PARA({ p: [44, 55], t: -82, fL: [57, G], fR: [30, G], aL: [60, 120], aR: [120, 60], ...llastik(['kL', 'kR']) }),
  PARA({ p: [38, 55], t: -82, fL: [44, G], fR: [30, G], aL: [60, 120], aR: [120, 60], ...llastik(['kL', 'kR']) }),
  PARA({ p: [44, 55], t: -82, fL: [57, G], fR: [30, G], aL: [60, 120], aR: [120, 60], ...llastik(['kL', 'kR']) }),
] };
L['lunge-anash'] = { k: [
  PARA({ p: [50, 53], fL: [74, G], fR: [26, G], aL: [80, 90], aR: [100, 90] }),
  PARA({ p: [38, 66], t: -76, fL: [74, G], fR: [26, G], gR: 1, aL: [60, 70], aR: [70, 60] }),
] };
L['squat-kozak'] = { k: [
  PARA({ p: [50, 53], fL: [76, G], fR: [24, G], aL: [80, 90], aR: [100, 90] }),
  PARA({ p: [34, 76], t: -80, fL: [78, G - 2], fR: [26, G], gR: 1, wL: [44, 52], wR: [42, 53] }),
] };
L['ngritje-pulpash'] = { k: [KEMBE({ p: [52, 49.5], fL: [54, G], fR: [52, G], wL: [86, 36], wR: [86, 38] }), KEMBE({ p: [53, 43], fL: [55.5, G - 6.5], fR: [53.5, G - 6.5], mL: 65, mR: 65, wL: [86, 30], wR: [86, 32] })], o: [MUR(88)] };
L['ngritje-pulpash-njekembe'] = { k: [
  KEMBE({ fL: [52, G], lR: [110, 160], wL: [86, 32], aL: undefined, aR: [85, 88] }),
  KEMBE({ p: [53, 43], fL: [55.5, G - 6.5], mL: 65, lR: [110, 160], wL: [86, 26], aL: undefined, aR: [85, 88] }),
], o: [MUR(88)] };
L['ulje-pas-murit'] = { k: [
  KEMBE({ p: [34, 68], t: -90, n: [33, 38], fL: [54, G], fR: [52, G], aL: [92, 60], aR: [90, 60] }),
  KEMBE({ p: [34, 68.5], t: -90, n: [33, 38.5], fL: [54, G], fR: [52, G], aL: [92, 60], aR: [90, 60] }),
], r: 2, o: [MUR(29)] };
L['ulje-pas-murit-njekembe'] = { k: [
  KEMBE({ p: [34, 68], n: [33, 38], fL: [54, G], lR: [0, 0], aL: [92, 60], aR: [90, 60] }),
  KEMBE({ p: [34, 68.5], n: [33, 38.5], fL: [54, G], lR: [0, 2], aL: [92, 60], aR: [90, 60] }),
], r: 2, o: [MUR(29)] };
L['skater'] = { k: [
  PARA({ p: [32, 58], t: -72, fL: [24, G], fR: [40, 80], gL: -1, aL: [150, 120], aR: [40, 60] }),
  ajer(PARA({ p: [50, 47], t: -90, fL: [54, G - 6], fR: [46, G - 6], aL: [100, 100], aR: [80, 80] }), 8),
  PARA({ p: [68, 58], t: -108, fL: [60, 80], fR: [76, G], gR: 1, aL: [140, 120], aR: [30, 60] }),
  ajer(PARA({ p: [50, 47], t: -90, fL: [54, G - 6], fR: [46, G - 6], aL: [100, 100], aR: [80, 80] }), 8),
], kohet: [0.45, 0.45, 0.45, 0.45] };
L['squat-kercim'] = { k: [
  KEMBE({ aL: [92, 88], aR: [88, 86] }),
  SQUAT_POSHTE({ p: [38, 62], aL: [150, 150], aR: [146, 146] }),
  ajer(KEMBE({ fL: [52, G], fR: [48, G], mL: 60, mR: 60, aL: [-80, -85], aR: [-84, -88] }), 12),
], kohet: [0.8, 0.45, 0.6] };

// Krahët: shtytje
L['shtytje-mur'] = { k: [
  KEMBE({ p: [52, 51], t: -76, fL: [42, G], fR: [41, G], wL: [86, 24], wR: [86, 26] }),
  KEMBE({ p: [55, 52], t: -64, fL: [42, G], fR: [41, G], mL: 25, mR: 25, wL: [86, 24], wR: [86, 26] }),
], kohet: [2, 1.2], o: [MUR(88)] };
L['ng-shtytje-mur'] = { k: [L['shtytje-mur'].k[0], KEMBE({ p: [54, 51.5], t: -70, fL: [42, G], fR: [41, G], mL: 12, mR: 12, wL: [86, 24], wR: [86, 26] })], kohet: [1.2, 1.2], o: [MUR(88)] };
L['rh-shtytje-plus-mur'] = { k: [
  L['shtytje-mur'].k[0],
  KEMBE({ p: [53, 51], t: -74, fL: [42, G], fR: [41, G], wL: [86, 24], wR: [86, 26] }),
], o: [MUR(88)] };
const PJERRET = (o) => ({ p: [51.2, 59.1], t: -48.4, k: 8, fL: [26, G], fR: [28, G], mL: 60, mR: 60, wL: [76, 64], wR: [74, 64], ...o });
const PJERRET_POSHTE = PJERRET({ p: [55.9, 64.1], t: -38, k: 0 });
L['shtytje-karrige'] = { k: [PJERRET(), PJERRET_POSHTE], kohet: [2, 1.2], o: KARRIGE(68, 90, 66, 'djathtas') };
L['shtytje-ngushte-karrige'] = L['shtytje-karrige'];
L['rh-shtytje-plus-karrige'] = { k: [PJERRET(), PJERRET({ p: [52.2, 59.9], t: -46.5 })], o: KARRIGE(68, 90, 66, 'djathtas') };
const GJUNJE = (o) => ({ p: [46.5, 76.9], t: -33.9, k: 8, lL: [146.1, 190], lR: [147, 192], wL: [74, G], wR: [72, G], ...o });
L['shtytje-gjunje'] = { k: [GJUNJE(), GJUNJE({ p: [49.1, 82.6], t: -15, k: 2, lL: [165, 190], lR: [166, 192] })], kohet: [2, 1.2] };
L['shtytje'] = { k: [SHTYTJE_LART(), SHTYTJE_POSHTE()], kohet: [2, 1.2] };
L['shtytje-tempo'] = { k: [SHTYTJE_LART(), SHTYTJE_POSHTE()], kohet: [3, 1.2] };
L['shtytje-diamant'] = { k: [SHTYTJE_LART({ wL: [72, G], wR: [70, G] }), SHTYTJE_POSHTE({ wL: [72, G], wR: [70, G] })], kohet: [2, 1.2] };
L['shtytje-archer'] = { k: [SHTYTJE_LART({ wR: [86, G] }), SHTYTJE_POSHTE({ n: [70, 77], wR: [92, G], bR: -1 })], kohet: [2, 1.2] };
L['shtytje-kembet-lart'] = { k: [
  { p: [40.95, 61.1], t: -2.9, k: 8, fL: [3, 63], fR: [5, 63], mL: 70, mR: 70, wL: [74, G], wR: [72, G] },
  { p: [40.2, 70.6], t: 11.5, k: 0, fL: [3, 63], fR: [5, 63], mL: 70, mR: 70, wL: [74, G], wR: [72, G] },
], kohet: [2, 1.2], o: KARRIGE(-3, 13, 66, null) };
L['pike'] = { k: [
  { p: [40, 52], n: [62, 72], k: 5, fL: [28, G], fR: [30, G], mL: 30, mR: 30, wL: [84, G], wR: [82, G] },
  { p: [42, 54], n: [66, 79], k: 10, fL: [28, G], fR: [30, G], mL: 30, mR: 30, wL: [84, G], wR: [82, G] },
], kohet: [2, 1.2] };
L['pike-kembet-lart'] = { k: [
  { p: [44, 38], t: 62, k: 5, fL: [16, 63], fR: [18, 63], mL: 70, mR: 70, wL: [70, G], wR: [68, G] },
  { p: [46, 48], t: 80, k: 10, fL: [16, 63], fR: [18, 63], mL: 70, mR: 70, wL: [70, G], wR: [68, G] },
], kohet: [2, 1.2], o: KARRIGE(4, 24, 66, null) };
L['dips-karrige'] = { k: [
  { p: [40, 68], t: -88, k: 0, fL: [74, G], fR: [72, G], wL: [32, 64], wR: [30, 64], bL: -1, bR: -1 },
  { p: [40, 80], t: -84, k: 0, fL: [74, G], fR: [72, G], wL: [32, 64], wR: [30, 64], bL: -1, bR: -1 },
], kohet: [2, 1.2], o: KARRIGE(14, 34, 66, 'majtas') };
L['burpee-pa-kercim'] = { k: [
  KEMBE({ aL: [92, 88], aR: [88, 86] }),
  KEMBE({ p: [38, 76], t: -30, k: 30, fL: [44, G], fR: [42, G], mL: 30, mR: 30, wL: [66, G], wR: [64, G] }),
  kopjo(SHTYTJE_LART(), { fL: [8, G - 2], fR: [12, G - 2] }),
  KEMBE({ p: [38, 76], t: -30, k: 30, fL: [44, G], fR: [42, G], mL: 30, mR: 30, wL: [66, G], wR: [64, G] }),
], kohet: [0.9, 0.9, 0.9, 0.9] };
L['burpee'] = { k: [
  KEMBE({ wL: [58, 66], wR: [56, 66], aL: undefined, aR: undefined }),
  KEMBE({ p: [38, 76], t: -30, k: 30, fL: [44, G], fR: [42, G], mL: 30, mR: 30, wL: [66, G], wR: [64, G] }),
  kopjo(SHTYTJE_LART(), { fL: [8, G - 2], fR: [12, G - 2] }),
  KEMBE({ p: [38, 76], t: -30, k: 30, fL: [44, G], fR: [42, G], mL: 30, mR: 30, wL: [66, G], wR: [64, G] }),
  ajer(KEMBE({ fL: [52, G], fR: [48, G], mL: 60, mR: 60, wL: [56, -10], wR: [54, -10], aL: undefined, aR: undefined }), 10),
], kohet: [0.6, 0.6, 0.6, 0.6, 0.6] };

// Krahët: llastiku
const DERA_X = 96;
L['shtyrje-gjoksi-llastik'] = { k: [
  KEMBE({ wL: [62, 30], wR: [60, 31], ...llastik(['wL', [4, 30]]) }),
  KEMBE({ wL: [78, 28], wR: [76, 29], ...llastik(['wL', [4, 30]]) }),
], o: DERA(6) };
L['triceps-llastik'] = { k: [
  KEMBE({ t: -86, wL: [62, 30], wR: [60, 31], bL: -1, bR: -1, ...llastik(['wL', [DERA_X - 2, -4]]) }),
  KEMBE({ t: -86, wL: [58, 56], wR: [56, 57], bL: 1, bR: 1, ...llastik(['wL', [DERA_X - 2, -4]]) }),
], o: DERA(DERA_X) };
const KURL = (lart) => KEMBE({ aL: lart ? [88, -40] : [88, 86], aR: lart ? [86, -42] : [86, 84], ...llastik(['fL', 'wL']) });
L['kurl-llastik'] = { k: [KURL(false), KURL(true)] };
L['kurl-llastik-rende'] = L['kurl-llastik'];
L['ngritje-anash-llastik'] = { k: [
  PARA({ aL: [80, 86], aR: [100, 94], ...llastik(['fL', 'wL'], ['fR', 'wR']) }),
  PARA({ aL: [-2, -4], aR: [182, 184], ...llastik(['fL', 'wL'], ['fR', 'wR']) }),
] };
L['hapje-llastiku'] = { k: [
  PARA({ aL: [86, 88], aR: [94, 92], ...llastik(['wL', 'wR']) }),
  PARA({ aL: [44, 42], aR: [136, 138], ...llastik(['wL', 'wR']) }),
] };
L['ng-hapje-llastiku'] = L['hapje-llastiku'];
L['hapje-llastiku-perpara'] = { k: [
  PARA({ aL: [70, 120], aR: [110, 60], ...llastik(['wL', 'wR']) }),
  PARA({ aL: [0, 0], aR: [180, 180], ...llastik(['wL', 'wR']) }),
] };
L['ng-hapje-gjoksi'] = { k: [PARA({ aL: [70, 120], aR: [110, 60] }), PARA({ aL: [0, 0], aR: [180, 180] })] };
const ROW = (mbrapa) => KEMBE({ t: -88, wL: mbrapa ? [50, 44] : [74, 40], wR: mbrapa ? [48, 45] : [72, 41], ...llastik(['wL', [DERA_X - 2, 40]]) });
L['terheqje-llastik'] = { k: [ROW(false), ROW(true)] };
L['terheqje-llastik-pauze'] = { k: [ROW(false), ROW(true), ROW(true)], kohet: [1.2, 3, 1.2] };
L['terheqje-llastik-njedore'] = { k: [kopjo(ROW(false), { wR: undefined, aR: [88, 90] }), kopjo(ROW(true), { wR: undefined, aR: [88, 90] })] };
for (const id of ['terheqje-llastik', 'terheqje-llastik-pauze', 'terheqje-llastik-njedore']) L[id].o = DERA(DERA_X);
L['face-pull'] = { k: [
  KEMBE({ t: -88, wL: [76, 14], wR: [74, 15], ...llastik(['wL', [DERA_X - 2, 12]]) }),
  KEMBE({ t: -88, wL: [56, 10], wR: [54, 11], bL: 1, bR: 1, ...llastik(['wL', [DERA_X - 2, 12]]) }),
], o: DERA(DERA_X) };
L['shtyrje-mbi-koke-llastik'] = { k: [
  PARA({ aL: [10, -80], aR: [170, -100], ...llastik(['fL', 'wL'], ['fR', 'wR']) }),
  PARA({ aL: [-80, -84], aR: [-100, -96], ...llastik(['fL', 'wL'], ['fR', 'wR']) }),
] };
L['pallof'] = { k: [
  KEMBE({ fL: [56, G], fR: [44, G], wL: [60, 32], wR: [58, 33], ...llastik(['wL', [10, 32]]) }),
  KEMBE({ fL: [56, G], fR: [44, G], wL: [78, 30], wR: [76, 31], ...llastik(['wL', [10, 32]]) }),
], o: DERA(12) };

// Barku dhe trungu
L['darrasa'] = { k: [DARRASE(), DARRASE({ p: [40, 74.6] })], r: 2 };
L['darrasa-gjunje'] = { k: [
  { p: [47.9, 81.1], t: -19.65, k: 6, lL: [160.35, 185], lR: [161, 187], wL: [89, 86.5], wR: [87, 86.5] },
  { p: [47.9, 81.7], t: -19.65, k: 6, lL: [160.35, 185], lR: [161, 187], wL: [89, 86.5], wR: [87, 86.5] },
], r: 2 };
L['darrasa-prekje'] = { k: [DARRASE_LART(), DARRASE_LART({ wR: [70, 60] }), DARRASE_LART(), DARRASE_LART({ wL: [72, 60] })], r: 0.9 };
L['rh-darrase-plus'] = { k: [DARRASE(), DARRASE({ n: [70, 69], p: [40, 73] })], r: 1.2 };
L['qen-zog'] = { k: [KATER(), KATER({ lR: [180, 180], mR: 0, wL: undefined, aL: [-8, -8] }), KATER(), KATER({ lL: [180, 180], mL: 0, wR: undefined, aR: [-8, -8] })], kohet: [2, 1.2, 2, 1.2] };
L['superman'] = { k: [
  BARKAS({ aL: [-2, -2], aR: [0, 0] }),
  BARKAS({ n: [75, SH - 6], k: -12, fL: [10, SH - 7], fR: [12, SH - 6], aL: [-10, -12], aR: [-8, -10] }),
], kohet: [1.2, 1.2] };
L['superman-ytw'] = { k: [LART({ aL: [40, 40], aR: [-40, -40] }), LART({ aL: [90, 90], aR: [-90, -90] }), LART({ aL: [140, 60], aR: [-140, -60] })], r: 1.5 };
L['rh-y-shtrire'] = { k: [BARKAS({ aL: [-4, -4], aR: [-2, -2] }), BARKAS({ aL: [-10, -10], aR: [-8, -8] })], r: 1.5 };
L['rh-t-shtrire'] = { k: [LART({ aL: [90, 90], aR: [-90, -90] })] };
L['dead-bug'] = { k: [
  SHPINE({ fL: undefined, fR: undefined, lL: [-90, 0], lR: [-92, 2], aL: [-90, -90], aR: [-88, -88] }),
  SHPINE({ fL: undefined, fR: undefined, lL: [-4, -2], lR: [-92, 2], aL: [-90, -90], aR: [178, 178] }),
  SHPINE({ fL: undefined, fR: undefined, lL: [-90, 0], lR: [-92, 2], aL: [-90, -90], aR: [-88, -88] }),
  SHPINE({ fL: undefined, fR: undefined, lL: [-90, 0], lR: [-6, -2], aL: [178, 178], aR: [-88, -88] }),
], kohet: [2, 1.2, 2, 1.2] };
L['hollow'] = { k: [
  SHPINE({ n: [24, SH - 6], k: -10, kurriz: -2, fL: undefined, fR: undefined, lL: [-10, -10], lR: [-11, -11], aL: [190, 190], aR: [191, 191] }),
  SHPINE({ n: [24, SH - 6.5], k: -10, kurriz: -2, fL: undefined, fR: undefined, lL: [-11, -11], lR: [-12, -12], aL: [191, 191], aR: [192, 192] }),
], r: 2 };
L['crunch'] = { k: [
  SHPINE({ n: [22, SH], aL: [-60, -150], aR: [-62, -152] }),
  SHPINE({ n: [27, 70], k: -10, kurriz: -3, aL: [-80, -170], aR: [-82, -172] }),
] };
L['crunch-kembet-lart'] = { k: [
  SHPINE({ n: [22, SH], fL: undefined, fR: undefined, lL: [-90, 0], lR: [-92, 2], aL: [-60, -150], aR: [-62, -152] }),
  SHPINE({ n: [27, 70], k: -10, kurriz: -3, fL: undefined, fR: undefined, lL: [-90, 0], lR: [-92, 2], aL: [-80, -170], aR: [-82, -172] }),
] };
L['v-up'] = { k: [
  SHPINE({ p: [50, SH], fL: undefined, fR: undefined, lL: [0, 0], lR: [1, 1], aL: [180, 180], aR: [181, 181] }),
  SHPINE({ p: [50, SH], t: -130, fL: undefined, fR: undefined, lL: [-50, -50], lR: [-51, -51], aL: [-45, -45], aR: [-46, -46] }),
], kohet: [1, 1.2] };
L['bicikleta'] = { k: [
  SHPINE({ n: [26, 74], k: -10, kurriz: -2, fL: undefined, fR: undefined, lL: [-60, 30], lR: [-10, -10], aL: [-30, -150], aR: [-50, -160] }),
  SHPINE({ n: [26, 74], k: -10, kurriz: -2, fL: undefined, fR: undefined, lL: [-10, -10], lR: [-60, 30], aL: [-50, -160], aR: [-30, -150] }),
], r: 0.8 };
L['rrotullim-rus'] = { k: [
  PARA({ p: [50, 82], t: -80, fL: [64, G], fR: [36, G], gL: -1, gR: 1, wL: [36, 70], wR: [38, 72] }),
  PARA({ p: [50, 82], t: -100, fL: [64, G], fR: [36, G], gL: -1, gR: 1, wL: [62, 72], wR: [64, 70] }),
], r: 1 };
L['darrasa-anash-gjunje'] = { k: [
  { pamje: 'para', p: [54, 76], n: [26, 70], k: -6, fL: [62, G], fR: [64, G], gL: 1, gR: 1, wL: [30, G], aR: [70, 90] },
  { pamje: 'para', p: [54, 75], n: [26, 70], k: -6, fL: [62, G], fR: [64, G], gL: 1, gR: 1, wL: [30, G], aR: [70, 90] },
], r: 2 };
L['darrasa-anash'] = { k: [
  { pamje: 'para', p: [52, 75], n: [24, 70], k: -6, fL: [88, G], fR: [88, G - 2], wL: [30, G], aR: [70, 90] },
  { pamje: 'para', p: [52, 74.5], n: [24, 70], k: -6, fL: [88, G], fR: [88, G - 2], wL: [30, G], aR: [70, 90] },
], r: 2 };
L['darrasa-anash-ngritje'] = { k: [L['darrasa-anash'].k[0], { ...L['darrasa-anash'].k[0], p: [53, 84], n: [24, 72] }] };
L['gjunjet-ne-gjoks'] = { k: [
  SHPINE({ n: [22, SH], fL: undefined, fR: undefined, lL: [-90, 0], lR: [-92, 2], aL: [6, 2], aR: [4, 0] }),
  SHPINE({ n: [22, SH], p: [52, 80], fL: undefined, fR: undefined, lL: [-130, -30], lR: [-132, -28], aL: [6, 2], aR: [4, 0] }),
] };
L['ngritje-kembesh'] = { k: [
  SHPINE({ fL: undefined, fR: undefined, lL: [-2, -2], lR: [-3, -3] }),
  SHPINE({ fL: undefined, fR: undefined, lL: [-88, -88], lR: [-89, -89] }),
], kohet: [1.2, 2] };
L['gershere'] = { k: [
  SHPINE({ fL: undefined, fR: undefined, lL: [-22, -22], lR: [-6, -6], aL: [8, 8], aR: [8, 8] }),
  SHPINE({ fL: undefined, fR: undefined, lL: [-6, -6], lR: [-22, -22], aL: [8, 8], aR: [8, 8] }),
], r: 0.45 };
L['alpinisti-ngadale'] = { k: [
  DARRASE_LART(), DARRASE_LART({ fL: [46, 74], mL: 30 }), DARRASE_LART(), DARRASE_LART({ fR: [46, 74], mR: 30 }),
], r: 1 };
L['alpinisti'] = { k: [DARRASE_LART({ fL: [46, 74], mL: 30, fR: [8, G - 2] }), DARRASE_LART({ fR: [46, 74], mR: 30, fL: [8, G - 2] })], r: 0.3 };

// Kardio
const ECJE = (gj, o = {}) => KEMBE({
  fL: gj === 'L' ? undefined : [51, G], fR: gj === 'R' ? undefined : [49, G],
  lL: gj === 'L' ? [o.lart ?? 30, 100] : undefined, lR: gj === 'R' ? [o.lart ?? 30, 100] : undefined,
  aL: gj === 'L' ? [110, 60] : [70, 20], aR: gj === 'R' ? [110, 60] : [70, 20],
});
L['marshim'] = { k: [ECJE('L', { lart: 45 }), ECJE('R', { lart: 45 })], r: 0.7 };
L['ng-marshim'] = L['marshim'];
L['gjunje-lart-ecje'] = { k: [ECJE('L', { lart: 0 }), ECJE('R', { lart: 0 })], r: 1 };
L['ng-gjunje-lart'] = L['gjunje-lart-ecje'];
const VRAP = (gj, lart = 40) => zhvendos(KEMBE({
  fL: gj === 'L' ? undefined : [51, G - 3], fR: gj === 'R' ? undefined : [49, G - 3], mL: 50, mR: 50,
  lL: gj === 'L' ? [lart, 105] : undefined, lR: gj === 'R' ? [lart, 105] : undefined,
  aL: gj === 'L' ? [130, 40] : [40, -60], aR: gj === 'R' ? [130, 40] : [40, -60],
}), 0, -2);
L['vrapim-ne-vend'] = { k: [VRAP('L'), VRAP('R')], r: 0.32 };
L['gjunje-lart-vrapim'] = { k: [VRAP('L', 0), VRAP('R', 0)], r: 0.34 };
const LITARI = (lart, dy = 0, o = {}) => zhvendos(KEMBE({
  fL: [52, G], fR: [48, G], mL: 45, mR: 45, aL: [100, 20], aR: [98, 18],
  din: [lart ? ['wL', [46, -8], [56, -8], 'wR'] : ['wL', [40, 94], [62, 94], 'wR']], llojiDin: LITAR, ...o,
}), 0, -dy);
L['litari-me-hapa'] = { k: [LITARI(true, 0, { din: [] }), LITARI(false, 2, { din: [], fL: [52, G - 3] })], r: 0.35 };
L['litar-baze'] = { k: [LITARI(true, 0), LITARI(false, 5)], r: 0.32 };
L['litar-vrapim'] = { k: [LITARI(true, 2, { fR: [46, 76] }), LITARI(false, 2, { fL: [54, 76] })], r: 0.32 };
L['litar-anash'] = { k: [
  { ...LITARI(true, 0), pamje: 'para', fL: [53, G], fR: [47, G], aL: [80, 60], aR: [100, 120] },
  zhvendos({ ...LITARI(false, 5), pamje: 'para', fL: [53, G], fR: [47, G], aL: [80, 60], aR: [100, 120] }, -8, 0),
  { ...LITARI(true, 0), pamje: 'para', fL: [53, G], fR: [47, G], aL: [80, 60], aR: [100, 120] },
  zhvendos({ ...LITARI(false, 5), pamje: 'para', fL: [53, G], fR: [47, G], aL: [80, 60], aR: [100, 120] }, 8, 0),
], r: 0.32 };
L['litar-dyfish'] = { k: [LITARI(true, 0), LITARI(false, 10), LITARI(true, 8), LITARI(false, 10)], r: 0.22 };
const JACK_HAPUR = PARA({ fL: [64, G], fR: [36, G], aL: [-60, -70], aR: [-120, -110] });
L['jumping-jack'] = { k: [PARA(), ajer(JACK_HAPUR, 4)], r: 0.45 };
L['hap-jack'] = { k: [PARA(), PARA({ fL: [66, G], aL: [-60, -70], aR: [-120, -110] }), PARA(), PARA({ fR: [34, G], aL: [-60, -70], aR: [-120, -110] })], r: 0.7 };
L['ng-hap-jack'] = L['hap-jack'];
L['hap-jack-poshte'] = { k: [PARA(), PARA({ fL: [66, G], aL: [40, 60], aR: [140, 120] }), PARA(), PARA({ fR: [34, G], aL: [40, 60], aR: [140, 120] })], r: 0.6 };
L['skater-pa-kercim'] = { k: [
  PARA({ p: [34, 58], t: -74, fL: [26, G], fR: [42, 82], gL: -1, aL: [150, 120], aR: [40, 60] }),
  PARA({ p: [50, 54], t: -90, fL: [58, G], fR: [42, G], aL: [100, 100], aR: [80, 80] }),
  PARA({ p: [66, 58], t: -106, fL: [58, 82], fR: [74, G], gR: 1, aL: [140, 120], aR: [30, 60] }),
  PARA({ p: [50, 54], t: -90, fL: [58, G], fR: [42, G], aL: [100, 100], aR: [80, 80] }),
], r: 0.6 };
const BOKS = (dora) => KEMBE({ p: [48, 52], fL: [58, G], fR: [36, G - 1], mR: 40, wL: dora === 'L' ? [86, 22] : [60, 18], wR: dora === 'R' ? [84, 23] : [58, 20] });
L['boks-ne-vend'] = { k: [BOKS('L'), BOKS(''), BOKS('R'), BOKS('')], r: 0.22 };
L['ng-kercime-lehta'] = { k: [PARA(), ajer(PARA({ mL: 50, mR: 50 }), 4)], r: 0.3 };

// Ngrohja
L['ng-rrathe-te-vegjel'] = { k: [
  PARA({ aL: [0, 0], aR: [180, 180] }), PARA({ aL: [-6, -6], aR: [186, 186] }),
  PARA({ aL: [0, -4], aR: [180, 184] }), PARA({ aL: [6, 6], aR: [174, 174] }),
], r: 0.3 };
L['ng-rrathe-te-medhenj'] = { k: [
  KEMBE({ aL: [90, 90], aR: [92, 92] }), KEMBE({ aL: [0, 0], aR: [2, 2] }), KEMBE({ aL: [-90, -90], aR: [-88, -88] }), KEMBE({ aL: [180, 180], aR: [182, 182] }),
], r: 0.7 };
L['ng-rrotullim-trupi'] = { k: [
  PARA({ aL: [150, 180], aR: [170, 200] }), PARA({ aL: [-20, 0], aR: [10, 30] }),
], r: 0.9 };
L['ng-rrathe-ijesh'] = { k: [
  PARA({ p: [46, 49.5], t: -84, wL: [58, 48], wR: [42, 48] }), PARA({ p: [50, 50.5], t: -90, wL: [58, 48], wR: [42, 48] }),
  PARA({ p: [54, 49.5], t: -96, wL: [58, 48], wR: [42, 48] }), PARA({ p: [50, 48.5], t: -90, wL: [58, 48], wR: [42, 48] }),
], r: 0.6 };
L['ng-lekundje-perpara'] = { k: [
  KEMBE({ fL: [52, G], fR: undefined, lR: [30, 40], wL: undefined, aL: [100, 90], wR: [26, 34], aR: undefined }),
  KEMBE({ fL: [52, G], fR: undefined, lR: [130, 120], wL: undefined, aL: [100, 90], wR: [26, 34], aR: undefined }),
], r: 0.8, o: [MUR(24)] };
L['ng-lekundje-anash'] = { k: [
  PARA({ fR: undefined, lR: [60, 60], aL: [-10, -10], aR: [190, 190] }),
  PARA({ fR: undefined, lR: [120, 120], aL: [-10, -10], aR: [190, 190] }),
], r: 0.8 };
L['ng-squat-ngadale'] = { ...squat(), kohet: [2, 2] };
L['ng-lunge-rrotullim'] = { k: [
  KEMBE({ aL: [95, 90], aR: [85, 88] }),
  KEMBE({ p: [56, 66], fL: [72, G], fR: [42, G - 1.5], mR: 55, aL: [0, 0], aR: [2, 2] }),
  KEMBE({ p: [56, 66], fL: [72, G], fR: [42, G - 1.5], mR: 55, aL: [10, 10], aR: [170, 170] }),
], kohet: [1.2, 1, 1.2] };
L['ng-mace-lope'] = { k: [KATER({ kurriz: -7, k: 40 }), KATER({ kurriz: 6, k: -25 })], r: 2 };
L['lv-mace-lope'] = { k: [KATER({ kurriz: -7, k: 40 }), KATER({ kurriz: 6, k: -25 })], r: 5 };

// Shtrirjet
L['sh-kuadricepsi'] = { k: [
  KEMBE({ fL: [52, G], fR: [36, 52], gR: -1, wR: [36, 52], aR: undefined, wL: [80, 30], aL: undefined }),
  KEMBE({ fL: [52, G], fR: [35, 51], gR: -1, wR: [35, 51], aR: undefined, wL: [80, 30], aL: undefined }),
], r: 2, o: [MUR(82)] };
L['sh-pas-kofshes'] = { k: [
  { p: [30, SH], t: -80, k: 0, lL: [2, 2], lR: [1, 1], aL: [60, 30], aR: [58, 28] },
  { p: [30, SH], t: -28, k: 20, kurriz: -2, lL: [2, 2], lR: [1, 1], aL: [10, 10], aR: [12, 12] },
], kohet: [2.5, 2.5] };
L['sh-gluteusi-4'] = { k: [
  SHPINE({ fL: [74, G], fR: undefined, lR: [-60, 10], aL: [-40, -10], aR: [-36, -6] }),
  SHPINE({ fL: [72, G], fR: undefined, lR: [-64, 8], aL: [-44, -12], aR: [-40, -8] }),
], r: 2 };
L['sh-pulpat'] = { k: [
  KEMBE({ p: [50, 51], t: -72, fL: [62, G], fR: [26, G], wL: [86, 30], wR: [86, 32] }),
  KEMBE({ p: [54, 52], t: -66, fL: [62, G], fR: [26, G], wL: [86, 30], wR: [86, 32] }),
], r: 2, o: [MUR(88)] };
L['sh-fleksoret'] = { k: [
  { p: [46, 70], t: -90, k: 0, fL: [66, G], lR: [112.9, 180], mR: 90, aL: [80, 70], aR: [100, 70] },
  { p: [48, 71], t: -92, k: 0, fL: [66, G], lR: [119.7, 180], mR: 90, aL: [80, 70], aR: [100, 70] },
], r: 2 };
L['sh-aduktoret'] = { k: [
  PARA({ p: [50, 80], t: -90, fL: [53, G], fR: [47, G], gL: -1, gR: 1, wL: [53, 86], wR: [47, 86] }),
  PARA({ p: [50, 80], t: -90, fL: [53, G], fR: [47, G], gL: -1, gR: 1, wL: [53, 86], wR: [47, 86], k: 0 }),
], r: 2 };
L['sh-femija'] = { k: [
  { p: [33, 73], t: 13.5, k: 20, kurriz: -3, lL: [43, 180], lR: [44, 181], mL: 90, mR: 90, wL: [90, G], wR: [88, G] },
  { p: [33, 72.4], t: 13.5, k: 20, kurriz: -4, lL: [43, 180], lR: [44, 181], mL: 90, mR: 90, wL: [90, G], wR: [88, G] },
], r: 2.5 };
L['sh-kobra'] = { k: [
  BARKAS({ wL: [68, G], wR: [66, G], aL: undefined, aR: undefined }),
  BARKAS({ n: [72, 64], k: -10, kurriz: 3, wL: [68, G], wR: [66, G], aL: undefined, aR: undefined }),
], kohet: [2, 2] };
L['sh-gjoksi-dere'] = { k: [
  KEMBE({ p: [50, 50], aL: [180, -90], aR: [88, 90] }),
  KEMBE({ p: [54, 50], t: -84, fL: [60, G], fR: [44, G], aL: [180, -90], aR: [88, 90] }),
], r: 2.5, o: [[[34, -6], [34, 89]]] };
L['sh-tricepsi'] = { k: [
  PARA({ aL: [-100, 120], aR: [-40, -140] }),
  PARA({ aL: [-104, 118], aR: [-44, -142] }),
], r: 2.5 };
L['sh-shpatulla-perpara'] = { k: [
  PARA({ aL: [175, 180], aR: [60, 160] }),
  PARA({ aL: [178, 182], aR: [62, 162] }),
], r: 2.5 };
L['sh-qafa'] = { k: [PARA({ k: -20 }), PARA({ k: -24 })], r: 2.5 };
L['sh-rrotullim-shtrire'] = { k: [
  SHPINE({ lL: [-45, 45], lR: [-46, 44], aL: [180, 180], aR: [181, 181] }),
  SHPINE({ lL: [-14, 12], lR: [-16, 10], aL: [180, 180], aR: [181, 181] }),
], kohet: [3, 3] };
L['sh-parakrahu'] = { k: [
  KEMBE({ aL: [0, 0], wR: [80, 26], aR: undefined }),
  KEMBE({ aL: [0, 2], wR: [80, 28], aR: undefined }),
], r: 2.5 };
L['lv-kraharori-karrige'] = { k: [
  { p: [44, 64], t: -90, k: 0, fL: [68, G], fR: [66, G], aL: [-60, 160], aR: [-62, 158] },
  { p: [44, 64], t: -110, k: -20, kurriz: 3, fL: [68, G], fR: [66, G], aL: [-80, 150], aR: [-82, 148] },
], kohet: [2, 2], o: KARRIGE(30, 52, 66, 'majtas') };
L['lv-liber-hapur'] = { k: [
  { pamje: 'para', p: [48, SH - 1], n: [20, SH - 2], k: 0, fL: [66, G], fR: [64, G], aL: [80, 90], aR: [70, 90] },
  { pamje: 'para', p: [48, SH - 1], n: [20, SH - 2], k: -30, fL: [66, G], fR: [64, G], aL: [-90, -90], aR: [70, 90] },
  { pamje: 'para', p: [48, SH - 1], n: [20, SH - 2], k: -60, fL: [66, G], fR: [64, G], aL: [-140, -150], aR: [70, 90] },
], kohet: [3, 2, 3] };
L['lv-rreshqitje-mur'] = { k: [
  KEMBE({ p: [66, 49.5], t: -88, fL: [68, G], fR: [66, G], wL: [82, 15], wR: [82, 16], bL: 1, bR: 1 }),
  KEMBE({ p: [66, 49.5], t: -88, fL: [68, G], fR: [66, G], wL: [82, -2], wR: [82, -1], bL: 1, bR: 1 }),
], kohet: [3, 2], o: [MUR(84)] };
L['rh-rreshqitje-mur-llastik'] = { ...L['lv-rreshqitje-mur'], k: L['lv-rreshqitje-mur'].k.map((x) => ({ ...x, ...llastik(['wL', 'wR']) })) };
L['lv-90-90'] = { k: [
  PARA({ p: [50, 82], t: -86, fL: [72, G], fR: [36, 80], gL: -1, gR: -1, aL: [60, 80], aR: [120, 100] }),
  PARA({ p: [50, 82], t: -94, fL: [64, 80], fR: [28, G], gL: 1, gR: 1, aL: [60, 80], aR: [120, 100] }),
], kohet: [2.5, 2.5] };
L['lv-squat-thelle'] = { k: [
  KEMBE({ p: [42, 76], t: -72, fL: [52, G], fR: [50, G], wL: [60, 50], wR: [58, 51] }),
  KEMBE({ p: [42, 76.6], t: -72, fL: [52, G], fR: [50, G], wL: [60, 50], wR: [58, 51] }),
], r: 2 };
L['lv-hapje-e-madhe'] = { k: [
  KEMBE({ p: [50, 68], t: -40, fL: [72, G], fR: [24, G - 1.5], mR: 55, wL: [66, G], wR: [64, G] }),
  KEMBE({ p: [50, 70], t: -20, k: 10, fL: [72, G], fR: [24, G - 1.5], mR: 55, wL: [66, G], wR: [70, 84] }),
  KEMBE({ p: [50, 68], t: -40, fL: [72, G], fR: [24, G - 1.5], mR: 55, wL: [66, G], wR: [72, 8] }),
], kohet: [2, 2, 2] };
L['lv-kycet'] = { k: [
  KEMBE({ p: [56, 50], fL: [70, G], fR: [40, G], wL: [84, 30], wR: [84, 32] }),
  KEMBE({ p: [60, 52], fL: [70, G], fR: [40, G], wL: [84, 30], wR: [84, 32] }),
], r: 1.5, o: [MUR(86)] };

// Rehabilitimi i shpatullës (pamja përpara: krahu i djathtë i AB-së është majtas në ekran)
const BERRYL = (kendi, o = {}) => PARA({ aR: [92, kendi], ...o });
L['rh-izo-jashte'] = { k: [BERRYL(180, { p: [52, 49.5] }), BERRYL(181, { p: [52, 49.5] })], r: 0.6, o: [MUR(35.7)] };
L['rh-izo-brenda'] = { k: [BERRYL(10, { p: [52, 49.5] }), BERRYL(11, { p: [52, 49.5] })], r: 0.6, o: [MUR(67.3)] };
L['rh-izo-anash'] = { k: [PARA({ p: [46, 49.5], aR: [97, 90] }), PARA({ p: [46, 49.5], aR: [98, 90] })], r: 0.6, o: [MUR(41.2)] };
L['rh-jashte-llastik'] = { k: [BERRYL(20, llastik(['wR', [100, 38]])), BERRYL(175, llastik(['wR', [100, 38]]))], kohet: [2, 1.5], o: DERA(100) };
L['rh-jashte-ekscentrik'] = { k: [BERRYL(175, llastik(['wR', [100, 38]])), BERRYL(20, llastik(['wR', [100, 38]]))], kohet: [4, 2], o: DERA(100) };
L['rh-brenda-llastik'] = { k: [BERRYL(170, llastik(['wR', [2, 38]])), BERRYL(15, llastik(['wR', [2, 38]]))], kohet: [2, 1.5], o: DERA(4) };
L['rh-jashte-90'] = { k: [PARA({ aR: [180, 180] }), PARA({ aR: [180, -90] })], kohet: [2, 1.5] };
L['rh-scaption'] = { k: [
  PARA({ aL: [80, 84], aR: [100, 96], ...llastik(['fL', 'wL'], ['fR', 'wR']) }),
  PARA({ aL: [-20, -22], aR: [200, 202], ...llastik(['fL', 'wL'], ['fR', 'wR']) }),
], kohet: [2, 2] };
L['rh-mbledhje-tehesh'] = { k: [KEMBE({ aL: [92, 90], aR: [90, 88] }), KEMBE({ t: -92, k: -2, aL: [100, 92], aR: [98, 90] })], kohet: [1, 3] };
L['rh-mjekra-brenda'] = { k: [KEMBE({ h: [50, 11.5] }), KEMBE({ h: [46.5, 12] })], kohet: [1, 2] };
L['rh-w-llastik'] = { k: [
  PARA({ aL: [92, 140], aR: [88, 40], ...llastik(['wL', 'wR']) }),
  PARA({ aL: [88, 10], aR: [92, 170], ...llastik(['wL', 'wR']) }),
], kohet: [2, 1.5] };
L['rh-lavjerresi'] = { k: [
  { p: [44, 50], t: -20, k: 10, fL: [46, G], fR: [42, G], wL: [80, 52], aR: [80, 80] },
  { p: [44, 50], t: -20, k: 10, fL: [46, G], fR: [42, G], wL: [80, 52], aR: [100, 100] },
], r: 1.2, o: KARRIGE(76, 94, 52, null) };
L['rh-jashte-anash-shtrire'] = { k: [
  { pamje: 'para', p: [48, 76], n: [20, 74], k: 0, fL: [66, G], fR: [64, G], aL: [180, -70], aR: [4, 40] },
  { pamje: 'para', p: [48, 76], n: [20, 74], k: 0, fL: [66, G], fR: [64, G], aL: [180, -70], aR: [4, -70] },
], kohet: [2, 1.5] };

// ── Kur një ushtrim (p.sh. i AB-së) s'ka lëvizje të vetën: sipas figurës së vjetër ──────────────────
const SIPAS_FIGURES = {
  squat: 'squat', lunge: 'lunge-mbrapa', pushup: 'shtytje', plank: 'darrasa', bridge: 'ura',
  jack: 'jumping-jack', stretch: 'rh-mjekra-brenda', erband: 'rh-jashte-llastik', row: 'terheqje-llastik',
};

/** Lëvizja e një ushtrimi: { k: kuadrot, kohet|r, o: objektet }. */
export function levizjaPer(u) {
  const id = typeof u === 'string' ? u : u?.id;
  return L[id] || L[SIPAS_FIGURES[typeof u === 'string' ? u : u?.figura]] || L.squat;
}
export const LEVIZJET = L;

/**
 * Gjithçka që vizatohet, si vija të thjeshta (të njëjtat për SVG-në e PC-së dhe View-t e iPhone-it).
 * @returns {{ vijat: Array<{pika:number[][], trash:number, lloji:'dysheme'|'objekt'|'llastik'|'litar'|'trup'}>, koka:number[] }}
 */
export function vijatEFigures(lev, kuadri) {
  const q = vizatimi(kuadri);
  const vijat = [];
  if (q.pamje !== 'lart') vijat.push({ pika: [[-5, 90], [105, 90]], trash: 1.5, lloji: 'dysheme' });
  for (const o of lev.o || []) vijat.push({ pika: o, trash: 2, lloji: 'objekt' });
  for (const d of q.din) vijat.push({ pika: d, trash: q.llojiDin === 'litar' ? 1.4 : 2, lloji: q.llojiDin === 'litar' ? 'litar' : 'llastik' });
  vijat.push(
    { pika: [q.p, q.kR, q.fR, q.tR], trash: 5.5, lloji: 'trup' }, { pika: [q.n, q.eR, q.wR], trash: 4.6, lloji: 'trup' },
    { pika: [q.n, q.m, q.p], trash: 6, lloji: 'trup' },
    { pika: [q.p, q.kL, q.fL, q.tL], trash: 5.5, lloji: 'trup' }, { pika: [q.n, q.eL, q.wL], trash: 4.6, lloji: 'trup' },
  );
  return { vijat, koka: q.h };
}

/** Kohëzgjatja e një cikli (sekonda). */
export const cikli = (lev) => (lev.kohet || lev.k.map(() => lev.r ?? 1.2)).reduce((a, b) => a + b, 0);
