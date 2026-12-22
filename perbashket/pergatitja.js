// «Përgatitu» (mokapi 11, 20 dhjetor 2026): disa sekonda para çdo ushtrimi që s'ka pushim përpara,
// që të shohësh ushtrimin e radhës dhe të zësh vend. Lojtari ka «+5 s» për të shtuar sa të duash.
//
// Te gjeneratori: vetëm te ngrohja, te shtrirjet dhe te kalimet ngrohje → punë → shtrirje.
// Sekondat merren nga ngrohja/shtrirja (hapi para ose pas), që programi të mbetet SAKTË sa minutat.
// Te «Programet e mia» (`brendaPunes`): edhe mes ushtrimeve të punës kur pushimi është 0; ato shtojnë kohë.

export const PERGATITJA_SEK = 5;
export const PERGATITJA_SHTESE = 5;
const MIN_PAS_HEQJES = 15;

/** Sekondat «Përgatitu» të një programi të AB-së (pa vlerë = 5; 0 = pa «Përgatitu»). */
export const sekondatEPergatitjes = (p) => (p?.pergatitu === undefined || p?.pergatitu === null ? PERGATITJA_SEK : p.pergatitu);

/**
 * Shton hapat `{ lloji: 'pushim', pergatitu: true }`. Hapat e dhënë nuk preken (kthehen kopje).
 * @param {Array} hapat
 * @param {number} sek
 * @param {{ brendaPunes?: boolean }} o
 */
export function shtoPergatitjet(hapat, sek = PERGATITJA_SEK, { brendaPunes = false } = {}) {
  if (!(sek > 0)) return hapat;
  const dalja = [];
  hapat.forEach((x0, j) => {
    const x = { ...x0 };
    const para = dalja[dalja.length - 1];
    if (j > 0 && para && x.lloji !== 'pushim' && para.lloji !== 'pushim') {
      const punePune = x.pjesa === 'puna' && para.pjesa === 'puna';
      const dhuruesi = para.lloji === 'ushtrim' && para.pjesa === 'ngrohja' ? para
        : x.lloji === 'ushtrim' && x.pjesa === 'shtrirja' ? x : null;
      const shto = punePune ? brendaPunes : !!dhuruesi && dhuruesi.sek - sek >= MIN_PAS_HEQJES;
      if (shto) {
        if (!punePune) dhuruesi.sek -= sek;
        // Pjesa e dhuruesit: koha e ngrohjes/shtrirjes mbetet e njëjtë.
        dalja.push({ lloji: 'pushim', pjesa: punePune ? 'puna' : dhuruesi.pjesa, sek, pergatitu: true });
      }
    }
    dalja.push(x);
  });
  return dalja;
}

/** «+5 s» te lojtari: hapi `i` zgjatet. Kthen programin e ri. */
export function zgjatHapin(program, i, sek = PERGATITJA_SHTESE) {
  const hapat = program.hapat.map((h, k) => (k === i ? { ...h, sek: h.sek + sek } : h));
  return { ...program, hapat, gjithsej: (program.gjithsej || 0) + sek };
}
