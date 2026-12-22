// Prishjet me qëllim: kopjon projektin në një dosje të përkohshme, fut një gabim në kod
// dhe pret që provat (ose kontrata) ta kapin. Një prishje që kalon pa u kapur = provë e dobët.
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const rrenja = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** [emri, skedari, teksti që hiqet, teksti që vihet, cila provë duhet ta kapë] */
const PRISHJET = [
  ['Pallat lejon kërcimet', 'perbashket/gjeneratori.js', "if (u.kercim && o.pallat) return 'pallat';", '', 'prova'],
  ['litari pa shenjën «kërcim»', 'perbashket/biblioteka/kardio.js', "familja: 'litar', shkalla: 3, kercim: true,", "familja: 'litar', shkalla: 3,", 'prova'],
  ['kufiri i shpatullës injorohet', 'perbashket/gjeneratori.js', 'if (o.shpatulla && u.shpatulla && u.shpatulla > o.shpatulla.faza)', 'if (false)', 'prova'],
  ['pajisja injorohet', 'perbashket/gjeneratori.js', "if (!u.pajisja.every((p) => o.pajisja.includes(p))) return 'pajisja';", '', 'prova'],
  ['ngrohja 15% në vend të 12%', 'perbashket/gjeneratori.js', '(0.12 * T)', '(0.15 * T)', 'prova'],
  ['mbetja s\'shkon te shtrirja', 'perbashket/gjeneratori.js', 'if (S > 0) S += mbetja;', 'if (S > 0) S += 0;', 'prova'],
  ['rasti s\'ka farë', 'perbashket/gjeneratori.js', 'const rng = meFare(o.fara);', 'const rng = Math.random;', 'prova'],
  ['kërcime në nivelin 1', 'perbashket/gjeneratori.js', "if (u.kercim && o.niveli < NIVELI_I_KERCIMEVE && u.lloji === 'pune') return 'niveli';", '', 'prova'],
  ['dy kërcime rresht', 'perbashket/gjeneratori.js', 'const ndalohet = (u) => u.kercim && (dalja.length === 0 || dalja[dalja.length - 1].kercim);', 'const ndalohet = () => false;', 'prova'],
  ['«Më vështirë» kalon shpatullën', 'perbashket/gjeneratori.js', "(drejtimi < 0 ? x.shkalla < u.shkalla : x.shkalla > u.shkalla) && !arsyejaEPengeses(x, o));", "(drejtimi < 0 ? x.shkalla < u.shkalla : x.shkalla > u.shkalla));", 'prova'],
  ['dhimbja 4 «vazhdo»', 'perbashket/shpatulla.js', 'export const KUFIJTE_E_DHIMBJES = { vazhdo: 3, ule: 5 };', 'export const KUFIJTE_E_DHIMBJES = { vazhdo: 4, ule: 5 };', 'prova'],
  ['dhimbja 6 «ule»', 'perbashket/shpatulla.js', 'export const KUFIJTE_E_DHIMBJES = { vazhdo: 3, ule: 5 };', 'export const KUFIJTE_E_DHIMBJES = { vazhdo: 3, ule: 6 };', 'prova'],
  ['faza kalon pa 4 seanca', 'perbashket/shpatulla.js', 'katerTeFundit.length === 4 && ', '', 'prova'],
  ['ditët A/B s\'alternojnë', 'perbashket/shpatulla.js', "const dita = fz.ditet.B && eFundit?.dita === 'A' ? 'B' : 'A';", "const dita = 'A';", 'prova'],
  ['java e planit s\'rëndohet', 'perbashket/shpatulla.js', 'export const dozaPerJaven = (u, java) => u.doza[Math.min(Math.max(1, java), u.doza.length) - 1];', 'export const dozaPerJaven = (u) => u.doza[0];', 'prova'],
  ['dhimbja 4–5 para s\'lehtëson', 'perbashket/shpatulla.js', 'if (dhimbjaTani >= 4 && dhimbjaTani <= 5) l = Math.max(l, 1);', '', 'prova'],
  ['pushime të gjata mes krahëve', 'perbashket/shpatulla.js', "const mesSerive = u.lloji === 'shtrirje' ? 10 : u.njeanshem ? 15 : burimi.pushim;", 'const mesSerive = burimi.pushim * 2;', 'prova'],
  ['mpirja s\'paralajmëron', 'perbashket/shpatulla.js', 'if (meMpirje >= 2) {', 'if (meMpirje >= 3) {', 'prova'],
  ['ulja pret (s\'ul menjëherë)', 'perbashket/progresioni.js', "if (sh === 'veshtire') { ndryshoShkallen(u, -1); p[id] = 0; continue; }", "if (sh === 'veshtire') { ndryshoPerseritjet(u, -1); continue; }", 'prova'],
  ['pauzat numërohen', 'perbashket/historia.js', "else if ((n.lloji === 'pauze' || n.lloji === 'mbaro') && nga !== null)", "else if (n.lloji === 'mbaro' && nga !== null)", 'prova'],
  ['java nis të dielën', 'perbashket/datat.js', 'export const ditaEJaves = (d) => (d.getDay() + 6) % 7;', 'export const ditaEJaves = (d) => d.getDay();', 'prova'],
  ['ushtrim pa tekst «i»', 'perbashket/biblioteka/kembet.js', "ndjen: 'Kofshët para, të ndenjurat.',", "ndjen: '',", 'prova'],
  ['id e dyfishtë', 'perbashket/biblioteka/barku.js', "id: 'hollow',", "id: 'dead-bug',", 'prova'],
  ['Funksional pa minuta të plota', 'perbashket/gjeneratori.js', 'const gjatesia = Math.floor((dy ? (P - 120) / 2 : P) / 60) * 60;', 'const gjatesia = Math.floor((dy ? (P - 120) / 2 : P) / 60) * 60 + 25;', 'prova'],
  ['perbashket/ përdor process', 'perbashket/historia.js', 'const MET_PUSHIM = 1.3;', 'const MET_PUSHIM = process.env.MET ? 1 : 1.3;', 'kontrata'],
  ['«Përshtate» prek pushimet', 'perbashket/programetEMia.js', "if (r.perseritje !== undefined) return { ...r, perseritje: kufizo(Math.round(r.perseritje * f), [3, 100]) };", "if (r.perseritje !== undefined) return { ...r, pushim: Math.round(r.pushim * f), perseritje: kufizo(Math.round(r.perseritje * f), [3, 100]) };", 'prova'],
  ['programi im: pushimi pas të fundit numërohet', 'perbashket/programetEMia.js', "    if (i < p.ushtrimet.length - 1) pushime += pushimiPas(p, r) || sp; // pa pushim: «Përgatitu»", "    pushime += pushimiPas(p, r) || sp;", 'prova'],
  ['«Përgatitu» s\'merret nga ngrohja/shtrirja (koha del më e gjatë)', 'perbashket/pergatitja.js', "        if (!punePune) dhuruesi.sek -= sek;", "        if (false) dhuruesi.sek -= sek;", 'prova'],
  ['«Përgatitu» mungon te kalimet', 'perbashket/pergatitja.js', "      const shto = punePune ? brendaPunes : !!dhuruesi && dhuruesi.sek - sek >= MIN_PAS_HEQJES;", "      const shto = punePune ? brendaPunes : false;", 'prova'],
  ['figura: kofsha zgjatet', 'perbashket/levizjet.js', "const GJ = { trupi: 30, qafa: 8, kofsha: 19,", "const GJ = { trupi: 30, qafa: 8, kofsha: 21,", 'prova'],
  ['programi im: «pushim njësoj» injorohet', 'perbashket/programetEMia.js', "const pushimiPas = (p, r) => (p.pushimNjesoj ?? r.pushim ?? 0);", "const pushimiPas = (p, r) => (r.pushim ?? 0);", 'prova'],
  ['forma e detajuar s\'bashkohet', 'perbashket/biblioteka/index.js', "    .map((u) => (FORMA[u.id] ? { ...u, info: { ...u.info, ...FORMA[u.id] } } : u))", "    .map((u) => u)", 'prova'],
  ['«Ndërto mbi videot» merr edhe ushtrime pa video', 'perbashket/gjeneratori.js', "  if (o.vetemMeVideo && u.lloji === 'pune'", "  if (false && u.lloji === 'pune'", 'prova'],
  ['programi harron «vetëm me video» (Ndërro del jashtë)', 'perbashket/gjeneratori.js', "    vetemMeVideo: program.vetemMeVideo || null, ...opsionet,", "    ...opsionet,", 'prova'],
  ['copat shumë të shkurtra s\'hiqen', 'perbashket/videot.js', "  return copat.filter((c) => c.fundi - c.fillimi >= 1);", "  return copat;", 'prova'],
  ['kërcimi i ushtrimit nga videoja humbet (Pallat)', 'perbashket/videot.js', "njeanshem: x.njeanshem, kercim: x.kercim,", "njeanshem: x.njeanshem, kercim: false,", 'prova'],
  ['ritmi i shabllonit (30/10) injorohet', 'perbashket/gjeneratori.js', "  const nv = { ...NIVELET[o.niveli], ...(o.ritmi || {}) };", "  const nv = NIVELET[o.niveli];", 'prova'],
  ['«Rrethi i shpejtë» s\'merr 12 ushtrime', 'perbashket/gjeneratori.js', "(o.ritmi?.ushtrime || numriIUshtrimeve(P))", "numriIUshtrimeve(P)", 'prova'],
  ['shablloni «pa kërcime» lejon kërcime', 'perbashket/teGatshmet.js', "    pallat: !!(sh.paKercime || z.pallat),", "    pallat: !!z.pallat,", 'prova'],
  ['minutat e shabllonit s\'kufizohen', 'perbashket/teGatshmet.js', "    minutat: kufizo(Math.round(z.minutat ?? prop), min, max),", "    minutat: Math.round(z.minutat ?? prop),", 'prova'],
  ['lojtari s\'i kapërcen hapat e sfondit', 'perbashket/ecuria.js', "  while (j < hapat.length && k >= hapat[j].sek * 1000) {", "  if (j < hapat.length && k >= hapat[j].sek * 1000) {", 'prova'],
  ['dhimbja maksimale merr vetëm «pas»', 'perbashket/seancaEDites.js', "    dhimbjaMax: Math.max(m.dhimbjaPara ?? 0, dhimbjaGjate ?? 0, pas ?? 0),", "    dhimbjaMax: pas ?? 0,", 'prova'],
  ['dhimbja 6+ para seancës s\'e lehtëson', 'perbashket/seancaEDites.js', "  const vetemELehte = vendimiIDhimbjes(dhimbja) === 'ndalo';", "  const vetemELehte = false;", 'prova'],
  ['sinkronizimi: programi i fshirë ringjallet', 'perbashket/bashkimi.js', ".filter((p) => !(fshira.has(p.id) && fshira.get(p.id) >= (p.ndryshuar ?? 0)))", ".filter(() => true)", 'prova'],
  ['sinkronizimi: cilësimi më i vjetër fiton', 'perbashket/bashkimi.js', "out[k] = !y || (x && tx >= ty)", "out[k] = !y || (x && tx <= ty)", 'prova'],
  ['sinkronizimi: seanca e ndryshuar (mëngjesi) s\'shkon', 'perbashket/bashkimi.js', "if (!tjetri.has(u) || tjetri.get(u) < t) out.add(u);", "if (!tjetri.has(u)) out.add(u);", 'prova'],
  ['sinkronizimi: kërkesa e përsëritur pranohet', 'kompjuteri/iphone.mjs', "    if (nonces.has(nonce)) return true;", "    if (false) return true;", 'prova'],
  ['sinkronizimi: kodi QR s\'skadon', 'kompjuteri/iphone.mjs', "if (!kodiIGjalle()) return pergjigju(res, 410, { ok: false, gabim: 'kodi' });", "if (false) return pergjigju(res, 410, { ok: false, gabim: 'kodi' });", 'prova'],
  ['perbashket/ përdor node:fs', 'perbashket/datat.js', "export const DITET =", "import { readFileSync } from 'node:fs';\nexport const DITET =", 'kontrata'],
  ['perbashket/ përdor toLocaleDateString', 'perbashket/datat.js', 'return `${d.getDate()} ${MUAJT[d.getMonth()]} ${d.getFullYear()}`;', "return d.toLocaleDateString('sq');", 'kontrata'],
];

const zgjedhur = process.argv[2] ? PRISHJET.filter(([e]) => e.includes(process.argv[2])) : PRISHJET;
const tmp = mkdtempSync(join(tmpdir(), 'leviz-prishjet-'));
let kapur = 0;
const shpetuan = [], tekstiMungon = [];

try {
  for (const [emri, skedari, hiq, vendos, prova] of zgjedhur) {
    const d = join(tmp, String(kapur + shpetuan.length + tekstiMungon.length));
    cpSync(rrenja, d, { recursive: true, filter: (s) => !/node_modules|[\\/]\.git([\\/]|$)/.test(s) });
    const p = join(d, skedari);
    const s = readFileSync(p, 'utf8');
    const n = s.split(hiq).length - 1;
    if (n !== 1) { tekstiMungon.push(`${emri}: teksti u gjet ${n} herë te ${skedari}`); continue; }
    writeFileSync(p, s.replace(hiq, vendos));
    const args = prova === 'kontrata' ? ['tools/kontrata.mjs'] : ['--test', 'prova/'];
    const r = spawnSync(process.execPath, args, { cwd: d, encoding: 'utf8' });
    if (r.status !== 0) { kapur++; console.log(`  ✔ u kap: ${emri}`); }
    else { shpetuan.push(emri); console.log(`  ✖ SHPËTOI: ${emri}`); }
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

console.log(`\n${kapur}/${zgjedhur.length} prishje u kapën.`);
if (tekstiMungon.length) console.log('Prishje që s\'u aplikuan (kodi ka ndryshuar):\n  ' + tekstiMungon.join('\n  '));
if (shpetuan.length || tekstiMungon.length) process.exit(1);
