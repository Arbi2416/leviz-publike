// LËVIZ: procesi kryesor.
//
// Ndërtuar mbi atë që Muzika dhe Bollëku kanë provuar: SQLite me `node:sqlite`
// (vjen me Electron-in, pa paketë), ura me kanale të shkruara si vargje te
// preload-i, dhe rregullat te ../perbashket (ESM, të njëjtat për iPhone-in).
// Këtu ruhen VETËM të dhënat. Programi ndërtohet te faqja.
const { app, BrowserWindow, ipcMain, powerSaveBlocker, nativeTheme, dialog, protocol } = require('electron');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

// LEVIZ_DATA_DIR: provat dhe pamjet përdorin një dosje tjetër, që të dhënat e AB-së të mos preken.
if (process.env.LEVIZ_DATA_DIR) app.setPath('userData', path.resolve(process.env.LEVIZ_DATA_DIR));
// E njëjta dosje për të dhënat, edhe nga `npm run electron:dev` edhe nga programi i instaluar («Lëviz» me ë).
else app.setPath('userData', path.join(app.getPath('appData'), 'Leviz'));
if (process.platform === 'win32') app.setAppUserModelId('al.leviz.kompjuteri');
nativeTheme.themeSource = 'dark';

// Videot e AB-së lexohen në vend, pa u kopjuar (ANALIZA.md §5): leviz-video://v/<uuid>.
protocol.registerSchemesAsPrivileged([{ scheme: 'leviz-video', privileges: { standard: true, secure: true, stream: true, supportFetchAPI: true } }]);
const VIDEO_TIPET = { '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm' };

let db;
function hapBazen() {
  fs.mkdirSync(app.getPath('userData'), { recursive: true });
  db = new DatabaseSync(path.join(app.getPath('userData'), 'leviz.db'));
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS cilesimet (celesi TEXT PRIMARY KEY, vlera TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS seancat (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kur INTEGER NOT NULL,            -- fillimi, ms
      mbaroi INTEGER,                  -- null = e pambaruar
      fokusi TEXT NOT NULL,
      niveli INTEGER,
      minutat INTEGER,
      formati TEXT,
      kohezgjatja INTEGER NOT NULL,    -- sekonda aktive, pa pauzat
      ushtrimet TEXT NOT NULL,         -- JSON: id-të e ushtrimeve të punës
      ndjesia TEXT,                    -- lehte | mire | veshtire
      shenimet TEXT,                   -- JSON: { id: 'ok' | 'veshtire' }
      shpatulla INTEGER NOT NULL DEFAULT 0,
      programi TEXT NOT NULL           -- JSON i plotë, për ta përsëritur
    );
    CREATE INDEX IF NOT EXISTS seancat_kur ON seancat(kur);
  `);
  // Shtesa 19 dhjetor 2026: të dhënat e seancave të shpatullës (faza, dhimbja, mëngjesi, mpirja), si JSON.
  const kolonat = db.prepare('PRAGMA table_info(seancat)').all().map((k) => k.name);
  if (!kolonat.includes('te_dhenat')) db.exec('ALTER TABLE seancat ADD COLUMN te_dhenat TEXT');
  // Shtesa 20 dhjetor 2026 (sinkronizimi me iPhone-in): çdo seancë ka uuid dhe kohën e ndryshimit të fundit.
  if (!kolonat.includes('uuid')) db.exec('ALTER TABLE seancat ADD COLUMN uuid TEXT');
  if (!kolonat.includes('ndryshuar')) db.exec('ALTER TABLE seancat ADD COLUMN ndryshuar INTEGER');
  for (const r of db.prepare('SELECT id, kur FROM seancat WHERE uuid IS NULL').all()) {
    db.prepare('UPDATE seancat SET uuid = ?, ndryshuar = COALESCE(ndryshuar, ?) WHERE id = ?').run(crypto.randomUUID(), r.kur, r.id);
  }
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS seancat_uuid ON seancat(uuid)');
  // Lidhja me iPhone-in (çelësi i përbashkët, id e kompjuterit): JO te `cilesimet`, që faqja s'i lexon.
  db.exec('CREATE TABLE IF NOT EXISTS sinkron (celesi TEXT PRIMARY KEY, vlera TEXT NOT NULL)');
  // Shtesa 20 dhjetor 2026: «Videot e mia». Shtegu është i kësaj pajisjeje; gjurma i lidh me iPhone-in.
  db.exec(`CREATE TABLE IF NOT EXISTS videot (
    uuid TEXT PRIMARY KEY, emri TEXT NOT NULL, gjurma TEXT NOT NULL, shtegu TEXT NOT NULL,
    madhesia INTEGER NOT NULL, kohezgjatja REAL NOT NULL DEFAULT 0, te_dhenat TEXT, shtuar INTEGER NOT NULL
  )`);
}

/** Gjurma: sha256 e madhësisë + 1 MB-it të parë. E njëjtë në çdo pajisje, pa lexuar gjithë skedarin. */
function gjurmaE(shtegu, madhesia) {
  const fd = fs.openSync(shtegu, 'r');
  try {
    const b = Buffer.alloc(Math.min(madhesia, 1024 * 1024));
    fs.readSync(fd, b, 0, b.length, 0);
    return crypto.createHash('sha256').update(String(madhesia)).update(b).digest('hex').slice(0, 24);
  } finally { fs.closeSync(fd); }
}

function rreshtINeVideo(r) {
  return {
    uuid: r.uuid, emri: r.emri, gjurma: r.gjurma, madhesia: r.madhesia, kohezgjatja: r.kohezgjatja,
    teDhenat: r.te_dhenat ? JSON.parse(r.te_dhenat) : null, shtuar: r.shtuar, mungon: !fs.existsSync(r.shtegu),
  };
}

function shtoVideot(shtigjet) {
  const shtuar = [];
  for (const shtegu of shtigjet) {
    if (!VIDEO_TIPET[path.extname(shtegu).toLowerCase()]) continue;
    const st = fs.statSync(shtegu);
    const gjurma = gjurmaE(shtegu, st.size);
    const ekziston = db.prepare('SELECT uuid FROM videot WHERE gjurma = ?').get(gjurma);
    // E njëjta video e zhvendosur: vetëm shtegu ndryshon, lidhjet mbeten.
    if (ekziston) { db.prepare('UPDATE videot SET shtegu = ? WHERE uuid = ?').run(shtegu, ekziston.uuid); continue; }
    const uuid = crypto.randomUUID();
    db.prepare('INSERT INTO videot (uuid, emri, gjurma, shtegu, madhesia, shtuar) VALUES (?, ?, ?, ?, ?, ?)')
      .run(uuid, path.basename(shtegu), gjurma, shtegu, st.size, Date.now());
    shtuar.push(uuid);
  }
  return shtuar;
}

/** Përgjigje me «Range» që videoja të kërkojë kudo pa u lexuar e gjitha. */
function pergjigjjaEVideos(req) {
  const uuid = new URL(req.url).pathname.replace(/^\//, '');
  const r = db.prepare('SELECT shtegu FROM videot WHERE uuid = ?').get(uuid);
  if (!r || !fs.existsSync(r.shtegu)) return new Response('S\'gjendet', { status: 404 });
  const madhesia = fs.statSync(r.shtegu).size;
  const tipi = VIDEO_TIPET[path.extname(r.shtegu).toLowerCase()] || 'application/octet-stream';
  const range = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  let nga = 0, deri = madhesia - 1, status = 200;
  if (range) {
    status = 206;
    if (range[1] === '') { nga = Math.max(0, madhesia - Number(range[2])); } else { nga = Number(range[1]); if (range[2]) deri = Math.min(deri, Number(range[2])); }
  }
  if (nga > deri || nga >= madhesia) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${madhesia}` } });
  const rrjedha = fs.createReadStream(r.shtegu, { start: nga, end: deri });
  const body = new ReadableStream({
    start(c) {
      rrjedha.on('data', (d) => c.enqueue(new Uint8Array(d)));
      rrjedha.on('end', () => c.close());
      rrjedha.on('error', (e) => c.error(e));
    },
    cancel() { rrjedha.destroy(); },
  });
  const headers = { 'Content-Type': tipi, 'Accept-Ranges': 'bytes', 'Content-Length': String(deri - nga + 1) };
  if (status === 206) headers['Content-Range'] = `bytes ${nga}-${deri}/${madhesia}`;
  return new Response(body, { status, headers });
}

const lexoCilesimet = () => Object.fromEntries(db.prepare('SELECT celesi, vlera FROM cilesimet').all().map((r) => [r.celesi, JSON.parse(r.vlera)]));
const SQL_CILESIMI = 'INSERT INTO cilesimet (celesi, vlera) VALUES (?, ?) ON CONFLICT(celesi) DO UPDATE SET vlera = excluded.vlera';
// Cilësimet që sinkronizohen mbajnë kohën e ndryshimit (perbashket/bashkimi.js): «i fundit fiton».
const CELESAT_E_SINKRONIZUAR = new Set(['zgjedhjet', 'progresioni', 'pesha', 'shpatulla', 'teGatshmet']);
function ruajCilesimin(celesi, vlera, koha = Date.now()) {
  db.prepare(SQL_CILESIMI).run(celesi, JSON.stringify(vlera));
  if (CELESAT_E_SINKRONIZUAR.has(celesi)) {
    const r = db.prepare('SELECT vlera FROM cilesimet WHERE celesi = ?').get('_kohet');
    const kohet = r ? JSON.parse(r.vlera) : {};
    kohet[celesi] = koha;
    db.prepare(SQL_CILESIMI).run('_kohet', JSON.stringify(kohet));
  }
}
const lexoSinkron = (k) => { const r = db.prepare('SELECT vlera FROM sinkron WHERE celesi = ?').get(k); return r ? JSON.parse(r.vlera) : null; };
const ruajSinkron = (k, v) => db.prepare('INSERT INTO sinkron (celesi, vlera) VALUES (?, ?) ON CONFLICT(celesi) DO UPDATE SET vlera = excluded.vlera').run(k, JSON.stringify(v));

function rreshtINeSeance(r) {
  return {
    id: r.id, uuid: r.uuid, ndryshuar: r.ndryshuar, kur: r.kur, mbaroi: r.mbaroi, fokusi: r.fokusi, niveli: r.niveli, minutat: r.minutat, formati: r.formati,
    kohezgjatja: r.kohezgjatja, ushtrimet: JSON.parse(r.ushtrimet), ndjesia: r.ndjesia,
    shenimet: r.shenimet ? JSON.parse(r.shenimet) : null, shpatulla: !!r.shpatulla,
    teDhenat: r.te_dhenat ? JSON.parse(r.te_dhenat) : null,
  };
}

const SQL_SEANCA = `INSERT INTO seancat (uuid, ndryshuar, kur, mbaroi, fokusi, niveli, minutat, formati, kohezgjatja, ushtrimet, ndjesia, shenimet, shpatulla, programi, te_dhenat)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(uuid) DO UPDATE SET ndryshuar = excluded.ndryshuar, mbaroi = excluded.mbaroi, kohezgjatja = excluded.kohezgjatja,
    ndjesia = excluded.ndjesia, shenimet = excluded.shenimet, te_dhenat = excluded.te_dhenat`;
function ruajSeancen(s) {
  const r = db.prepare(SQL_SEANCA).run(
    s.uuid || crypto.randomUUID(), s.ndryshuar ?? Date.now(), s.kur, s.mbaroi ?? null, s.fokusi, s.niveli ?? null, s.minutat ?? null, s.formati ?? null,
    Math.max(0, Math.round(s.kohezgjatja)), JSON.stringify(s.ushtrimet || []), s.ndjesia ?? null,
    s.shenimet ? JSON.stringify(s.shenimet) : null, s.shpatulla ? 1 : 0, JSON.stringify(s.programi || {}),
    s.teDhenat ? JSON.stringify(s.teDhenat) : null);
  return Number(r.lastInsertRowid);
}
/** Seancat e plota (edhe programi), për sinkronizimin. */
const seancatEPlota = () => db.prepare('SELECT * FROM seancat ORDER BY kur DESC').all().map((r) => ({ ...rreshtINeSeance(r), programi: JSON.parse(r.programi || '{}') }));

let iphone = null; // serveri i iPhone-it (iphone.mjs), pasi hapet baza

function regjistroKanalet() {
  ipcMain.on('cilesimet:lexo', (e) => { e.returnValue = lexoCilesimet(); });
  ipcMain.handle('cilesimet:ruaj', (_e, celesi, vlera) => {
    if (typeof celesi !== 'string' || !celesi || celesi === '_kohet') throw new Error('Çelës i pavlefshëm');
    ruajCilesimin(celesi, vlera);
    return true;
  });

  ipcMain.handle('seancat:lista', () => db.prepare('SELECT * FROM seancat ORDER BY kur DESC').all().map(rreshtINeSeance));
  ipcMain.handle('seancat:ruaj', (_e, s) => ruajSeancen({ ...s, uuid: crypto.randomUUID(), ndryshuar: Date.now() }));
  // «Si ishte mëngjesi pas?» i përket seancës SË MËPARSHME të shpatullës; pyetet para të resë.
  ipcMain.handle('seancat:mengjesi', (_e, id, mengjesi) => {
    if (!['me-mire', 'njesoj', 'me-keq'].includes(mengjesi)) throw new Error('Përgjigje e pavlefshme');
    const r = db.prepare('SELECT te_dhenat FROM seancat WHERE id = ?').get(id);
    if (!r) return false;
    const d = { ...(r.te_dhenat ? JSON.parse(r.te_dhenat) : {}), mengjesi };
    db.prepare('UPDATE seancat SET te_dhenat = ?, ndryshuar = ? WHERE id = ?').run(JSON.stringify(d), Date.now(), id);
    return true;
  });

  // Videot e mia
  ipcMain.handle('videot:lista', () => db.prepare('SELECT * FROM videot ORDER BY shtuar DESC').all().map(rreshtINeVideo));
  ipcMain.handle('videot:shto', async (e, dosje) => {
    const w = BrowserWindow.fromWebContents(e.sender);
    const r = await dialog.showOpenDialog(w, dosje
      ? { title: 'Zgjidh një dosje me video', properties: ['openDirectory'] }
      : { title: 'Zgjidh video', properties: ['openFile', 'multiSelections'], filters: [{ name: 'Video', extensions: ['mp4', 'm4v', 'mov', 'webm'] }] });
    if (r.canceled) return [];
    const shtigjet = dosje
      ? fs.readdirSync(r.filePaths[0]).map((f) => path.join(r.filePaths[0], f)).filter((f) => fs.statSync(f).isFile())
      : r.filePaths;
    return shtoVideot(shtigjet);
  });
  ipcMain.handle('videot:ruaj', (_e, uuid, ndr) => {
    const r = db.prepare('SELECT * FROM videot WHERE uuid = ?').get(uuid);
    if (!r) return false;
    db.prepare('UPDATE videot SET emri = ?, kohezgjatja = ?, te_dhenat = ? WHERE uuid = ?').run(
      typeof ndr.emri === 'string' && ndr.emri.trim() ? ndr.emri.trim().slice(0, 120) : r.emri,
      Number.isFinite(ndr.kohezgjatja) ? ndr.kohezgjatja : r.kohezgjatja,
      ndr.teDhenat ? JSON.stringify(ndr.teDhenat) : r.te_dhenat, uuid);
    return true;
  });
  // Hiq nga lista: skedari NUK fshihet kurrë.
  ipcMain.handle('videot:hiq', (_e, uuid) => { db.prepare('DELETE FROM videot WHERE uuid = ?').run(uuid); return true; });

  // iPhone-i (mokapi 5, K6): kodi QR, gjendja, «Harroje».
  ipcMain.handle('iphone:gjendja', () => iphone?.gjendja() || null);
  ipcMain.handle('iphone:kodi', () => iphone?.kodiIRi() || null);
  ipcMain.handle('iphone:mbyllKodin', () => iphone?.mbyllKodin() || null);
  ipcMain.handle('iphone:harroje', () => iphone?.harroje() || null);

  // Ekrani rri ndezur vetëm gjatë stërvitjes.
  let bllokuesi = null;
  ipcMain.handle('ekrani:ndezur', (_e, po) => {
    if (po && bllokuesi === null) bllokuesi = powerSaveBlocker.start('prevent-display-sleep');
    if (!po && bllokuesi !== null) { powerSaveBlocker.stop(bllokuesi); bllokuesi = null; }
    return po;
  });
}

function hapDritaren() {
  const w = new BrowserWindow({
    width: 1280, height: 800, minWidth: 1000, minHeight: 680,
    backgroundColor: '#101318', title: 'Lëviz', autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', process.platform === 'win32' ? 'ikona.ico' : 'ikona.png'),
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#101318', symbolColor: '#8a93a2', height: 34 },
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  w.loadFile(path.join(__dirname, 'dist', 'index.html'));

  // LEVIZ_PAMJA=skedar.png: hap, prit, bëj një pamje të faqes dhe mbyll (për kontrollin vizual).
  if (process.env.LEVIZ_PAMJA) {
    w.webContents.once('did-finish-load', async () => {
      if (process.env.LEVIZ_JS) await w.webContents.executeJavaScript(process.env.LEVIZ_JS).catch((e) => console.error('LEVIZ_JS:', e.message));
      setTimeout(async () => {
        const img = await w.webContents.capturePage();
        fs.writeFileSync(process.env.LEVIZ_PAMJA, img.toPNG());
        app.quit();
      }, Number(process.env.LEVIZ_PRIT || 1500));
    });
  }
  return w;
}

app.whenReady().then(async () => {
  hapBazen();
  regjistroKanalet();
  // Serveri i iPhone-it: ESM (importon perbashket/ drejtpërdrejt). Dëgjon vetëm me kod QR ose iPhone të lidhur.
  const { krijoServerinEIphoneit } = await import('./iphone.mjs');
  iphone = krijoServerinEIphoneit({
    host: process.env.LEVIZ_IPHONE_HOST || '0.0.0.0',
    depo: { lexo: lexoSinkron, ruaj: ruajSinkron, seancat: seancatEPlota, ruajSeancen, cilesimet: lexoCilesimet, ruajCilesimin },
    njofto: (lloji, te) => { for (const w of BrowserWindow.getAllWindows()) w.webContents.send('iphone:ngjarje', lloji, te); },
  });
  iphone.nis();
  // Vetëm për provat (dhe vetëm me LEVIZ_DATA_DIR): LEVIZ_IPHONE_KODI=<skedar> hap një kod QR dhe e shkruan lidhjen aty.
  if (process.env.LEVIZ_IPHONE_KODI && process.env.LEVIZ_DATA_DIR) {
    iphone.kodiIRi().then((g) => fs.writeFileSync(process.env.LEVIZ_IPHONE_KODI, g?.kodi?.qr?.url || ''));
  }
  protocol.handle('leviz-video', pergjigjjaEVideos);
  // Vetëm për provat: LEVIZ_SHTO_VIDEO=<shteg> e shton pa dialog.
  if (process.env.LEVIZ_SHTO_VIDEO) shtoVideot(process.env.LEVIZ_SHTO_VIDEO.split(path.delimiter));
  hapDritaren();
});
app.on('window-all-closed', () => { try { iphone?.mbyll(); db?.close(); } catch { /* */ } app.quit(); });
