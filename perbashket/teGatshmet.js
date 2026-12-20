// «Programet e gatshme» (mokapi 4): shabllone, jo lista fikse (ANALIZA.md §3).
// Çdo shabllon ka fokusin, formatin dhe ritmin e vet; vështirësinë dhe minutat i zgjedh AB-ja në çast.
// Ushtrimet ndërtohen sërish çdo herë nga gjeneratori, me kufijtë e «Sot» (Pallat, shpatulla, pajisja).

/**
 * minutat: [min, max, propozuar]. paKercime: «Pallat» i detyruar (s'fiket).
 * ritmi: punë/pushim fiks dhe numri i ushtrimeve (vetëm te formati «rrathe»).
 */
export const TE_GATSHMET = [
  { id: 'mengjesi', emri: 'Mëngjesi 10 min', ikona: '⏱', fokusi: 'mix', formati: 'rrathe', minutat: [5, 15, 10], niveli: 2, paKercime: true,
    pershkrimi: "Lëvizshmëri + pak forcë, për t'u zgjuar. Pa kërcime.", shenim: 'Mirë çdo mëngjes; s\'zëvendëson planin e shpatullës.' },
  { id: 'kembe', emri: 'Këmbë të forta', ikona: '🦵', fokusi: 'kembet', formati: 'seri', minutat: [20, 45, 30],
    pershkrimi: 'Squat, lunge, ura, pulpa. Seri me përsëritje.' },
  { id: 'krahe', emri: 'Krahë & shpatulla', ikona: '💪', fokusi: 'krahet', formati: 'rrathe', minutat: [15, 40, 25],
    pershkrimi: 'Shtytje, llastik, triceps, biceps.', shpatulla: true },
  { id: 'gjoks-shpine', emri: 'Gjoks & shpinë', ikona: '↔', fokusi: 'gjoksi-shpina', formati: 'rrathe', minutat: [15, 40, 25],
    pershkrimi: 'Shtytje dhe tërheqje me radhë, në ekuilibër.' },
  { id: 'bark', emri: 'Bark i fortë', ikona: '◎', fokusi: 'barku', formati: 'rrathe', minutat: [10, 25, 15],
    pershkrimi: 'Dërrasa, dead bug, rrotullime. Mesi i mbrojtur.' },
  { id: 'mix', emri: 'Mix i gjithë trupit', ikona: '✦', fokusi: 'mix', formati: 'rrathe', minutat: [20, 45, 30],
    pershkrimi: 'Këmbë, shtytje, tërheqje, bark në çdo rreth.' },
  { id: 'kardio-pa-kercime', emri: 'Kardio pa kërcime', ikona: '♥', fokusi: 'kardio', formati: 'rrathe', minutat: [15, 30, 20], paKercime: true,
    pershkrimi: 'Zemra lart pa goditje: mirë për pallat.' },
  { id: 'rrethi-shpejte', emri: 'Rrethi i shpejtë', ikona: '⚡', fokusi: 'mix', formati: 'rrathe', minutat: [10, 30, 15],
    ritmi: { pune: 30, pushim: 10, pushimRrethi: 60, ushtrime: 12 },
    pershkrimi: '12 ushtrime × 30 s punë / 10 s pushim.', kercimeNgaNiveli3: true },
  { id: 'tabata', emri: 'Tabata', ikona: '▥', fokusi: 'mix', formati: 'tabata', minutat: [10, 30, 20],
    pershkrimi: '20 s punë / 10 s pushim × 8, blloqe 4-minutëshe.' },
  { id: 'cdo-minute', emri: 'Çdo minutë', ikona: '⏲', fokusi: 'mix', formati: 'emom', minutat: [10, 30, 20],
    pershkrimi: 'Në krye të çdo minute një ushtrim; pjesa tjetër pushim.' },
  { id: 'funksional', emri: 'Funksional', ikona: '⚙', fokusi: 'funksional', formati: 'auto', minutat: [15, 40, 25],
    pershkrimi: 'AMRAP, për kohë ose çdo minutë, si te «Sot».' },
  { id: 'levizshmeri', emri: 'Lëvizshmëri & shtrirje', ikona: '〰', fokusi: 'levizshmeri', formati: 'auto', minutat: [10, 30, 15], paKercime: true,
    pershkrimi: 'Ijët, kurrizi, shpatullat. Ditë pushimi aktiv.' },
];

export const FORMATI_EMRI = { rrathe: 'rrathë', seri: 'seri', tabata: 'tabata', emom: 'çdo minutë', auto: 'AMRAP / për kohë' };

export const shablloniMeId = (id) => TE_GATSHMET.find((s) => s.id === id) || null;

const kufizo = (x, a, b) => Math.max(a, Math.min(b, x));

/** Etiketat e kartës: minutat, formati, kufijtë. */
export function etiketat(sh) {
  const e = [`${sh.minutat[0]}–${sh.minutat[1]} min`, sh.fokusi === 'levizshmeri' ? 'rrjedhë' : sh.ritmi ? `rrathë ${sh.ritmi.pune}/${sh.ritmi.pushim}` : FORMATI_EMRI[sh.formati]];
  if (sh.paKercime && sh.fokusi !== 'levizshmeri') e.push('pa kërcime');
  return e;
}

/**
 * Hyrja e gjeneratorit nga shablloni + zgjedhjet e çastit.
 * @param {object} sh  shablloni
 * @param {object} z   { niveli, minutat, pallat, pajisja, shpatulla (faza|0), ngrohjaShtrirja, historia, zhvendosjet, perseritjet, sot, fara }
 */
export function hyrjaEShabllonit(sh, z = {}) {
  const [min, max, prop] = sh.minutat;
  return {
    fokusi: sh.fokusi,
    formati: sh.formati,
    niveli: kufizo(Math.round(z.niveli ?? sh.niveli ?? 3), 1, 5),
    minutat: kufizo(Math.round(z.minutat ?? prop), min, max),
    pallat: !!(sh.paKercime || z.pallat),
    ...(z.pajisja ? { pajisja: z.pajisja } : {}),
    shpatulla: z.shpatulla ? { faza: z.shpatulla } : null,
    ngrohjaShtrirja: z.ngrohjaShtrirja !== false,
    ...(sh.ritmi ? { ritmi: sh.ritmi } : {}),
    historia: z.historia || [], zhvendosjet: z.zhvendosjet || {}, perseritjet: z.perseritjet || {},
    ...(z.sot != null ? { sot: z.sot } : {}), ...(z.fara != null ? { fara: z.fara } : {}),
  };
}

/** Minutat që ofron rrëshqitësi: nga min te max, me hap 5 (plus skajet). */
export function minutatEShabllonit(sh) {
  const [min, max] = sh.minutat;
  const l = [min];
  for (let m = Math.ceil((min + 1) / 5) * 5; m < max; m += 5) l.push(m);
  if (max !== min) l.push(max);
  return l;
}
