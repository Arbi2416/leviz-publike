// Ecuria e lojtarit nga koha e kaluar: ku jemi, sa ka mbetur. Koha matet nga ORA, jo nga tik-at,
// që iPhone-i ta gjejë vendin e saktë edhe pasi del nga sfondi (ANALIZA.md §7).

export const GATI_MS = 5000;

/**
 * Nga hapi `i` (−1 = «bëhu gati») dhe ms e kaluara në të, ku duhet të jemi tani.
 * Hapat që kaluan ndërkohë kapërcehen, dhe teprica shkon te hapi i radhës.
 * @returns {{ i:number, kaluar:number, mbaroi:boolean, kapercyer:number }}
 */
export function ecen(hapat, i, kaluarMs) {
  let j = i, k = Math.max(0, kaluarMs), kapercyer = 0;
  if (j < 0) {
    if (k < GATI_MS) return { i: -1, kaluar: k, mbaroi: false, kapercyer: 0 };
    k -= GATI_MS; j = 0;
  }
  while (j < hapat.length && k >= hapat[j].sek * 1000) { k -= hapat[j].sek * 1000; j++; kapercyer++; }
  return { i: j, kaluar: j >= hapat.length ? 0 : k, mbaroi: j >= hapat.length, kapercyer };
}

/** Sekondat e mbetura gjithsej, nga hapi `i` me `kaluarMs` brenda tij. */
export function mbetenGjithsej(hapat, i, kaluarMs) {
  if (i < 0) return hapat.reduce((a, h) => a + h.sek, 0);
  const mbetur = Math.max(0, (hapat[i]?.sek ?? 0) * 1000 - kaluarMs) / 1000;
  return hapat.slice(i + 1).reduce((a, h) => a + h.sek, 0) + mbetur;
}

/** Etiketa e hapit: «Punë · seria 2 / 3», «Pushim», «Ngrohja»… */
export function etiketaEHapit(hapat, i) {
  if (i < 0) return 'Bëhu gati';
  const h = hapat[i];
  if (h.pergatitu) return 'Përgatitu';
  if (h.lloji === 'pushim') return h.mesRrathesh ? 'Pushim mes rrathëve' : 'Pushim';
  if (h.lloji === 'blloku') return h.menyra === 'amrap' ? 'AMRAP · sa më shumë raunde' : 'Për kohë';
  if (h.pjesa === 'ngrohja') return 'Ngrohja';
  if (h.pjesa === 'shtrirja') return 'Shtrirja';
  if (h.finalja) return 'Finalja';
  if (h.emom) return `Çdo minutë · minuta ${h.minuta}`;
  if (h.seria) return `Punë · seria ${h.seria} / ${h.seri}`;
  if (h.rrethi) {
    const teRrethit = hapat.filter((x) => x.lloji === 'ushtrim' && x.pjesa === 'puna' && x.rrethi === h.rrethi);
    const rrathet = Math.max(...hapat.filter((x) => x.rrethi).map((x) => x.rrethi));
    return `Punë · rrethi ${h.rrethi} / ${rrathet} · ushtrimi ${teRrethit.indexOf(h) + 1} / ${teRrethit.length}`;
  }
  return 'Punë';
}

/** Nëntitulli i një hapi ushtrimi. `x` = ushtrimi nga biblioteka. */
export function nentitulliIHapit(h, x) {
  if (h.emom) return h.perseritje ? `${h.perseritje} përsëritje në krye të minutës, pastaj pusho` : `${h.puneSek} s punë, pastaj pusho deri në minutën tjetër`;
  const pjeset = [];
  if (h.perseritje) pjeset.push(`${h.perseritje} përsëritje${h.njeanshem ? ' çdo anë' : ''}`);
  if (h.njeanshem && !h.perseritje) pjeset.push(`çdo ${h.anaEPare ? 'krah' : 'anë'} ${Math.floor((h.sek - (h.anaEPare ? 5 : 0)) / 2)} s · ndërro në bip`);
  else if (h.njeanshem) pjeset.push('ndërro në bip');
  if (h.anaEPare === 'djathte') pjeset.push('i djathti i pari');
  if (!pjeset.length) pjeset.push(x?.matja === 'kohe' ? `mbaje ${h.sek} s` : `${h.sek} s · përsëritje të rregullta, me formë të mirë`);
  return pjeset.join(' · ');
}

/** Rreshti jeshil «a po e bëj mirë?» (mokapi 3, B′). `i` = info e ushtrimit. */
export function kontrolliShkurt(i) {
  if (!i?.kontrolli) return null;
  if (i.kontrolli.startsWith('Përsëritjet e fundit')) {
    const dhimbja = i.kontrolli.includes('dhimbja ≤ 3') ? ', dhimbja ≤ 3' : '';
    return `2–3 të fundit të vështira, forma e pastër${dhimbja}.${i.meVeshtire ? ` Shumë e lehtë? ${i.meVeshtire}` : ''}`;
  }
  return i.kontrolli.split(/(?<=\.) /)[0];
}
