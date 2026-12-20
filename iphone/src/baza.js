// BAZA E iPHONE-IT: SQLite `leviz.db`, me të NJËJTAT tabela si PC-ja (cilesimet, seancat),
// që sinkronizimi (hapi 6d) t'i bashkojë pa përkthim. Seancat kanë edhe `uuid`: vetëm shtohen, s'fshihen.
import { openDatabaseSync, defaultDatabaseDirectory } from 'expo-sqlite';
import { CELESAT_E_SINKRONIZUAR, CELESI_I_KOHEVE } from '../../perbashket/bashkimi.js';

// Baza rri te Library/Application Support, JO te Documents: Documents është dosja «Lëviz» te Files
// (për videot, hapi 6c), dhe skedarët e bazës s'duhet të duken aty (si te Muzika).
export function dosjaEBazes(parazgjedhur = defaultDatabaseDirectory) {
  const m = /^(.*)\/Documents\/SQLite\/?$/.exec(String(parazgjedhur || ''));
  return m ? m[1] + '/Library/Application Support/Leviz' : undefined;
}

let db = null;
function baza() {
  if (db) return db;
  db = openDatabaseSync('leviz.db', undefined, dosjaEBazes());
  db.execSync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS cilesimet (celesi TEXT PRIMARY KEY, vlera TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS seancat (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uuid TEXT UNIQUE,
      kur INTEGER NOT NULL,
      mbaroi INTEGER,
      fokusi TEXT NOT NULL,
      niveli INTEGER,
      minutat INTEGER,
      formati TEXT,
      kohezgjatja INTEGER NOT NULL,
      ushtrimet TEXT NOT NULL,
      ndjesia TEXT,
      shenimet TEXT,
      shpatulla INTEGER NOT NULL DEFAULT 0,
      programi TEXT NOT NULL,
      te_dhenat TEXT,
      ndryshuar INTEGER
    );
    CREATE INDEX IF NOT EXISTS seancat_kur ON seancat(kur);
    CREATE TABLE IF NOT EXISTS sinkron (celesi TEXT PRIMARY KEY, vlera TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS videot (
      uuid TEXT PRIMARY KEY, emri TEXT NOT NULL, gjurma TEXT NOT NULL, skedari TEXT NOT NULL,
      madhesia INTEGER NOT NULL, kohezgjatja REAL NOT NULL DEFAULT 0, te_dhenat TEXT, shtuar INTEGER NOT NULL
    );
  `);
  return db;
}

// uuid v4 pa paketë (Hermes-i s'e ka gjithmonë crypto.randomUUID).
export function uuid() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  const h = '0123456789abcdef';
  let s = '';
  for (let i = 0; i < 36; i++) {
    if (i === 8 || i === 13 || i === 18 || i === 23) s += '-';
    else if (i === 14) s += '4';
    else if (i === 19) s += h[(Math.random() * 4) | 8];
    else s += h[(Math.random() * 16) | 0];
  }
  return s;
}

export function lexoCilesimet() {
  const o = {};
  for (const r of baza().getAllSync('SELECT celesi, vlera FROM cilesimet')) {
    try { o[r.celesi] = JSON.parse(r.vlera); } catch { /* vlerë e prishur: injorohet */ }
  }
  return o;
}

const SQL_CILESIMI = 'INSERT INTO cilesimet (celesi, vlera) VALUES (?, ?) ON CONFLICT(celesi) DO UPDATE SET vlera = excluded.vlera';
/** Ruan një cilësim. Ato që sinkronizohen mbajnë kohën e ndryshimit («i fundit fiton», bashkimi.js). */
export function ruajCilesimin(celesi, vlera, koha = Date.now()) {
  baza().runSync(SQL_CILESIMI, celesi, JSON.stringify(vlera));
  if (CELESAT_E_SINKRONIZUAR.includes(celesi)) {
    const r = baza().getFirstSync('SELECT vlera FROM cilesimet WHERE celesi = ?', CELESI_I_KOHEVE);
    baza().runSync(SQL_CILESIMI, CELESI_I_KOHEVE, JSON.stringify({ ...json(r?.vlera, {}), [celesi]: koha }));
  }
}

export const lexoSinkron = (k) => json(baza().getFirstSync('SELECT vlera FROM sinkron WHERE celesi = ?', k)?.vlera);
export function ruajSinkron(k, v) {
  if (v === null) baza().runSync('DELETE FROM sinkron WHERE celesi = ?', k);
  else baza().runSync('INSERT INTO sinkron (celesi, vlera) VALUES (?, ?) ON CONFLICT(celesi) DO UPDATE SET vlera = excluded.vlera', k, JSON.stringify(v));
}

const json = (t, d = null) => { if (!t) return d; try { return JSON.parse(t); } catch { return d; } };
function rreshtINeSeance(r) {
  return {
    id: r.id, uuid: r.uuid, kur: r.kur, mbaroi: r.mbaroi, fokusi: r.fokusi, niveli: r.niveli, minutat: r.minutat, formati: r.formati,
    kohezgjatja: r.kohezgjatja, ushtrimet: json(r.ushtrimet, []), ndjesia: r.ndjesia, shenimet: json(r.shenimet),
    shpatulla: !!r.shpatulla, teDhenat: json(r.te_dhenat), ndryshuar: r.ndryshuar ?? r.kur,
  };
}

/** Seancat e plota (edhe programi), për sinkronizimin. */
export const seancatEPlota = () => baza().getAllSync('SELECT * FROM seancat ORDER BY kur DESC').map((r) => ({ ...rreshtINeSeance(r), programi: json(r.programi, {}) }));

export function listaESeancave() {
  return baza().getAllSync('SELECT * FROM seancat ORDER BY kur DESC').map(rreshtINeSeance);
}

/** Seancë e re (pa uuid) ose që vjen nga kompjuteri (me uuid: zëvendëson të vjetrën po është më e re). */
export function ruajSeancen(s) {
  const r = baza().runSync(
    `INSERT INTO seancat (uuid, kur, mbaroi, fokusi, niveli, minutat, formati, kohezgjatja, ushtrimet, ndjesia, shenimet, shpatulla, programi, te_dhenat, ndryshuar)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(uuid) DO UPDATE SET ndryshuar = excluded.ndryshuar, mbaroi = excluded.mbaroi, kohezgjatja = excluded.kohezgjatja,
       ndjesia = excluded.ndjesia, shenimet = excluded.shenimet, te_dhenat = excluded.te_dhenat
     WHERE excluded.ndryshuar > COALESCE(seancat.ndryshuar, 0)`,
    s.uuid || uuid(), s.kur, s.mbaroi ?? null, s.fokusi, s.niveli ?? null, s.minutat ?? null, s.formati ?? null,
    Math.max(0, Math.round(s.kohezgjatja)), JSON.stringify(s.ushtrimet || []), s.ndjesia ?? null,
    s.shenimet ? JSON.stringify(s.shenimet) : null, s.shpatulla ? 1 : 0, JSON.stringify(s.programi || {}),
    s.teDhenat ? JSON.stringify(s.teDhenat) : null, s.ndryshuar ?? Date.now(),
  );
  return Number(r.lastInsertRowId);
}

/** «Si ishte mëngjesi pas?» i përket seancës SË MËPARSHME të shpatullës; pyetet para të resë. */
export function vendosMengjesin(id, mengjesi) {
  if (!['me-mire', 'njesoj', 'me-keq'].includes(mengjesi)) throw new Error('Përgjigje e pavlefshme');
  const r = baza().getFirstSync('SELECT te_dhenat FROM seancat WHERE id = ?', id);
  if (!r) return false;
  baza().runSync('UPDATE seancat SET te_dhenat = ?, ndryshuar = ? WHERE id = ?', JSON.stringify({ ...json(r.te_dhenat, {}), mengjesi }), Date.now(), id);
  return true;
}

// ── videot (hapi 6c): skedarët rrinë te Files › Lëviz › Videot; këtu vetëm lidhjet ──────────
const rreshtINeVideo = (r) => ({ uuid: r.uuid, emri: r.emri, gjurma: r.gjurma, skedari: r.skedari, madhesia: r.madhesia, kohezgjatja: r.kohezgjatja, teDhenat: json(r.te_dhenat), shtuar: r.shtuar });
export const listaEVideove = () => baza().getAllSync('SELECT * FROM videot ORDER BY shtuar DESC').map(rreshtINeVideo);
export const videoMeGjurme = (gjurma) => { const r = baza().getFirstSync('SELECT * FROM videot WHERE gjurma = ?', gjurma); return r ? rreshtINeVideo(r) : null; };
export function shtoVideon({ emri, gjurma, skedari, madhesia }) {
  const id = uuid();
  baza().runSync('INSERT INTO videot (uuid, emri, gjurma, skedari, madhesia, shtuar) VALUES (?, ?, ?, ?, ?, ?)', id, emri, gjurma, skedari, madhesia, Date.now());
  return id;
}
export const vendosSkedarin = (id, skedari) => baza().runSync('UPDATE videot SET skedari = ? WHERE uuid = ?', skedari, id);
export function ruajVideon(id, { emri, kohezgjatja, teDhenat }) {
  const r = baza().getFirstSync('SELECT * FROM videot WHERE uuid = ?', id);
  if (!r) return false;
  baza().runSync('UPDATE videot SET emri = ?, kohezgjatja = ?, te_dhenat = ? WHERE uuid = ?',
    typeof emri === 'string' && emri.trim() ? emri.trim().slice(0, 120) : r.emri,
    Number.isFinite(kohezgjatja) ? kohezgjatja : r.kohezgjatja, teDhenat ? JSON.stringify(teDhenat) : r.te_dhenat, id);
  return true;
}
/** «Hiqe nga lista»: skedari NUK fshihet kurrë. */
export const hiqVideon = (id) => baza().runSync('DELETE FROM videot WHERE uuid = ?', id);
