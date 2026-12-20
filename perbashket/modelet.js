// Fjalori i përbashkët: modelet e lëvizjes, fokuset, pajisja, nivelet.
// JS i pastër (pa Node, pa React): shkon njëlloj te PC-ja dhe te iPhone-i.

/** Modeli i lëvizjes → emri dhe fokuset ku hyn. */
export const MODELET = {
  'squat':            { emri: 'Squat',                 fokuset: ['kembet', 'mix', 'funksional'] },
  'lunge':            { emri: 'Një këmbë / lunge',     fokuset: ['kembet', 'mix', 'funksional'] },
  'gluteus':          { emri: 'Gluteusi / hinge',      fokuset: ['kembet', 'mix', 'funksional'] },
  'anash':            { emri: 'Anash / aduktorët',     fokuset: ['kembet', 'mix'] },
  'pulpat':           { emri: 'Pulpat',                fokuset: ['kembet'] },
  'izometrike-kembe': { emri: 'Këmbët izometrike',     fokuset: ['kembet', 'mix'] },
  'kercim-kembe':     { emri: 'Kërcim (fuqi)',         fokuset: ['kembet', 'kardio', 'mix', 'funksional'] },
  'shtytje-h':        { emri: 'Shtytje horizontale',   fokuset: ['krahet', 'gjoksi-shpina', 'mix', 'funksional'] },
  'shtytje-v':        { emri: 'Shtytje mbi kokë',      fokuset: ['krahet', 'mix', 'funksional'] },
  'triceps':          { emri: 'Tricepsi',              fokuset: ['krahet'] },
  'biceps':           { emri: 'Bicepsi',               fokuset: ['krahet'] },
  'shpatulla-anash':  { emri: 'Deltoidi',              fokuset: ['krahet'] },
  'terheqje':         { emri: 'Tërheqje / shpina',     fokuset: ['krahet', 'gjoksi-shpina', 'mix', 'funksional'] },
  'shpina-poshte':    { emri: 'Shpina e poshtme',      fokuset: ['gjoksi-shpina', 'barku'] },
  'kunder-shtrirjes': { emri: 'Trungu: dërrasa',       fokuset: ['barku', 'gjoksi-shpina', 'mix', 'funksional'] },
  'perkulje':         { emri: 'Barku: përkulje',       fokuset: ['barku', 'mix'] },
  'rrotullim':        { emri: 'Barku: rrotullim',      fokuset: ['barku', 'mix'] },
  'anash-trung':      { emri: 'Trungu anash',          fokuset: ['barku', 'mix'] },
  'kembet-bark':      { emri: 'Barku i poshtëm',       fokuset: ['barku', 'mix'] },
  'dinamik-bark':     { emri: 'Trungu dinamik',        fokuset: ['barku', 'kardio', 'mix', 'funksional'] },
  'kardio':           { emri: 'Kardio',                fokuset: ['kardio', 'mix', 'funksional'] },
  // Jo për gjeneratorin e zakonshëm:
  'ngrohje':          { emri: 'Ngrohje',               fokuset: [] },
  'shtrirje':         { emri: 'Shtrirje',              fokuset: ['levizshmeri'] },
  'levizshmeri':      { emri: 'Lëvizshmëri',           fokuset: ['levizshmeri'] },
  'rehab':            { emri: 'Shpatulla (rehab)',     fokuset: [] },
};

export const FOKUSET = {
  'kembet':        'Këmbët',
  'krahet':        'Krahët & shpatullat',
  'gjoksi-shpina': 'Gjoksi & shpina',
  'barku':         'Barku & trungu',
  'mix':           'Mix',
  'kardio':        'Kardio',
  'funksional':    'Funksional (AMRAP, EMOM, për kohë)',
  'levizshmeri':   'Lëvizshmëri',
};

export const PAJISJA = {
  'llastik-lehte': 'Llastiku i lehtë (mjekësor)',
  'llastik-rende': 'Llastiku i rëndë (~26 kg)',
  'litar':         'Litari',
  'karrige':       'Karrige',
  'mur':           'Mur',
  'dere':          'Derë (për llastikun)',
};

/** Pajisja e AB-së (VENDIMET.md, 19 dhjetor 2026). */
export const PAJISJA_E_AB = Object.keys(PAJISJA);

export const LLOJET = ['pune', 'ngrohje', 'shtrirje', 'rehab'];
export const MATJET = ['perseritje', 'kohe'];

/** Tabela e vështirësisë (ANALIZA.md §2). */
export const NIVELET = {
  1: { emri: 'Fillestar',         pune: 20, pushim: 40, pushimRrethi: 90, shkallet: [1, 3],  perseritje: [6, 8],   seri: 2, pushimSerie: 90, mbajtje: 20 },
  2: { emri: 'E lehtë',           pune: 30, pushim: 30, pushimRrethi: 75, shkallet: [2, 4],  perseritje: [8, 10],  seri: 2, pushimSerie: 75, mbajtje: 25 },
  3: { emri: 'Mesatare',          pune: 40, pushim: 20, pushimRrethi: 60, shkallet: [4, 6],  perseritje: [10, 12], seri: 3, pushimSerie: 60, mbajtje: 30 },
  4: { emri: 'E vështirë',        pune: 45, pushim: 15, pushimRrethi: 45, shkallet: [5, 8],  perseritje: [12, 15], seri: 3, pushimSerie: 60, mbajtje: 40 },
  5: { emri: 'Shumë e vështirë',  pune: 50, pushim: 10, pushimRrethi: 30, shkallet: [7, 10], perseritje: [15, 20], seri: 4, pushimSerie: 45, mbajtje: 45 },
};

/** Kërcimet lejohen vetëm nga ky nivel e lart (dhe kurrë me «Pallat»). */
export const NIVELI_I_KERCIMEVE = 3;
