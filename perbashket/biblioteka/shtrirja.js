// Shtrirjet statike (në fund) dhe lëvizshmëria. Mbajtje e butë, pa dhimbje, pa lëkundje.
const shtrirje = (o) => ({ lloji: 'shtrirje', modeli: 'shtrirje', matja: 'kohe', met: 2.3, shkalla: 1, pajisja: [], figura: 'stretch', ...o });
const levizshmeri = (o) => ({ lloji: 'shtrirje', modeli: 'levizshmeri', matja: 'kohe', met: 2.5, shkalla: 2, pajisja: [], figura: 'stretch', ...o });

const KUJDES = 'Mbaje aty ku ndjen tërheqje të butë, jo dhimbje. Pa lëkundje.';

export default [
  shtrirje({ id: 'sh-kuadricepsi', emri: 'Kuadricepsi në këmbë', muskujt: ['kuadricepsi', 'fleksoret-e-ijes'], njeanshem: true,
    info: { pozicioni: ['Një dorë në mur.'], levizja: ['Kap kyçin e këmbës pas teje dhe afro thembrën te të ndenjurat; gjunjët bashkë, legeni pak përpara.'], ndjen: 'Para kofshës.', gabimet: ['Harkon mesin.'], kujdes: KUJDES } }),
  shtrirje({ id: 'sh-pas-kofshes', emri: 'Pas kofshës, ulur', muskujt: ['pas-kofshes', 'shpina-poshte'],
    info: { pozicioni: ['Ulur, këmbët drejt përpara.'], levizja: ['Përkulu përpara nga ijët me shpinë të gjatë, duart drejt këmbëve.'], ndjen: 'Pas kofshëve.', gabimet: ['Rrumbullakos shpinën për të arritur më larg.'], kujdes: KUJDES } }),
  shtrirje({ id: 'sh-gluteusi-4', emri: 'Gluteusi «4», shtrirë', muskujt: ['gluteusi', 'gluteusi-anash'], njeanshem: true, figura: 'bridge',
    info: { pozicioni: ['Shtrirë në shpinë, gjunjët të përkulur.'], levizja: ['Vëre kyçin e djathtë mbi gjurin e majtë («4»), pastaj tërhiq kofshën e majtë drejt gjoksit.'], ndjen: 'Te të ndenjurat e djathta.', gabimet: ['Ngre kokën.'], kujdes: KUJDES } }),
  shtrirje({ id: 'sh-pulpat', emri: 'Pulpat në mur', muskujt: ['pulpat'], njeanshem: true, figura: 'lunge',
    info: { pozicioni: ['Duart në mur, një këmbë mbrapa e drejtë, thembra në dysheme.'], levizja: ['Afroje legenin drejt murit derisa ndjen pulpën e pasme.'], ndjen: 'Pulpa.', gabimet: ['Thembra ngrihet.'], kujdes: KUJDES } }),
  shtrirje({ id: 'sh-fleksoret', emri: 'Para ijës, në gju', muskujt: ['fleksoret-e-ijes', 'kuadricepsi'], njeanshem: true, figura: 'lunge',
    info: { pozicioni: ['Një gju në dysheme (mbi peshqir), këmba tjetër përpara.'], levizja: ['Shtrëngo të ndenjurat dhe shtyje legenin pak përpara.'], ndjen: 'Para ijës së këmbës në gju.', gabimet: ['Harkon mesin.'], kujdes: KUJDES } }),
  shtrirje({ id: 'sh-aduktoret', emri: 'Flutura (brenda kofshës)', muskujt: ['aduktoret'],
    info: { pozicioni: ['Ulur, shputat bashkë, gjunjët anash.'], levizja: ['Mbaj këmbët me duar dhe ule butë gjunjët me bërryla.'], ndjen: 'Brenda kofshëve.', gabimet: ['Shtyp gjunjët me forcë.'], kujdes: KUJDES } }),
  shtrirje({ id: 'sh-femija', emri: 'Fëmija', muskujt: ['shpina', 'shpina-poshte', 'gluteusi'], figura: 'plank',
    info: { pozicioni: ['Në gjunjë, ulu mbi thembrat.'], levizja: ['Ule trupin përpara, balli në dysheme, krahët anash trupit.'], ndjen: 'Shpina.', gabimet: [], kujdes: KUJDES, shpatulla: 'Krahët pranë trupit, jo përpara mbi kokë.' } }),
  shtrirje({ id: 'sh-kobra', emri: 'Kobra e butë', muskujt: ['barku', 'fleksoret-e-ijes'], shpatulla: 2, figura: 'plank',
    info: { pozicioni: ['Barkas, duart nën shpatulla.'], levizja: ['Ngrije gjoksin butë duke shtyrë me duar, legeni në dysheme.'], ndjen: 'Barku hapet.', gabimet: ['Ngre shpatullat te veshët.'], kujdes: KUJDES } }),
  shtrirje({ id: 'sh-gjoksi-dere', emri: 'Gjoksi te dera, krahu poshtë 90°', muskujt: ['gjoksi', 'gjoksi-poshte-klavikules', 'shpatullat-perpara'], njeanshem: true, figura: 'row',
    info: { pozicioni: ['Parakrahu te korniza e derës, bërryli POSHTË lartësisë së shpatullës (rreth 60–80°).'], levizja: ['Bëj gjysmë hapi përpara derisa ndjen tërheqje të butë përpara gjoksit, nën klavikulë.', 'Shpatulla rri poshtë dhe mbrapa.'], ndjen: 'Gjoksi, nën klavikulë.', gabimet: ['Bërryli mbi shpatull.', 'Shtyhesh përpara me gjithë peshën.'], kujdes: KUJDES, shpatulla: 'Shumë butë: 3 × 30 s. Po ndjen mpirje në dorë, ule bërrylin ose ndalo.' } }),
  shtrirje({ id: 'sh-tricepsi', emri: 'Tricepsi mbi kokë', muskujt: ['tricepsi'], njeanshem: true, shpatulla: 4,
    info: { pozicioni: ['Krahu lart, bërryli i përkulur, dora pas kokës.'], levizja: ['Me dorën tjetër shtyje butë bërrylin pas kokës.'], ndjen: 'Pas krahut.', gabimet: ['Harkon mesin.'], kujdes: KUJDES } }),
  shtrirje({ id: 'sh-shpatulla-perpara', emri: 'Shpatulla, krahu para gjoksit', muskujt: ['shpatullat-mbrapa'], njeanshem: true, shpatulla: 3, figura: 'row',
    info: { pozicioni: ['Krahu i drejtë përpara gjoksit.'], levizja: ['Me dorën tjetër afroje krahun te gjoksi, poshtë mjekrës.'], ndjen: 'Pas shpatullës.', gabimet: ['Ngre shpatullën.'], kujdes: KUJDES } }),
  shtrirje({ id: 'sh-qafa', emri: 'Qafa anash', muskujt: ['qafa', 'trapezi'], njeanshem: true,
    info: { pozicioni: ['Ulur ose në këmbë, shpatullat poshtë.'], levizja: ['Anoje veshin drejt shpatullës pa e ngritur atë.'], ndjen: 'Anash qafës.', gabimet: ['Tërheq kokën me dorë.'], kujdes: KUJDES } }),
  shtrirje({ id: 'sh-rrotullim-shtrire', emri: 'Rrotullim i shpinës, shtrirë', muskujt: ['shpina-poshte', 'barku-anash', 'gluteusi'], njeanshem: true, figura: 'bridge',
    info: { pozicioni: ['Shtrirë në shpinë, gjunjët të përkulur.'], levizja: ['Lëshoji gjunjët bashkë në njërën anë; shpatullat në dysheme.'], ndjen: 'Mesi dhe anash.', gabimet: ['Ngre shpatullën e kundërt.'], kujdes: KUJDES } }),
  shtrirje({ id: 'sh-parakrahu', emri: 'Parakrahu dhe kyçi', muskujt: ['parakrahu'], njeanshem: true,
    info: { pozicioni: ['Krahu përpara, pëllëmba lart.'], levizja: ['Me dorën tjetër tërhiq gishtat butë poshtë.'], ndjen: 'Brenda parakrahut.', gabimet: [], kujdes: KUJDES } }),

  // ── lëvizshmëri ──
  levizshmeri({ id: 'lv-kraharori-karrige', emri: 'Hapje e kurrizit të sipërm mbi karrige', muskujt: ['shpina-siper'],
    info: { pozicioni: ['Ulur në karrige me shpinore të ulët; duart të kryqëzuara në gjoks (ose duart pas qafës vetëm po s\'dhemb shpatulla).'], levizja: ['Anoje kurrizin e sipërm mbrapa mbi shpinoren (2 s), kthehu (2 s). Mesi nuk harkohet.'], ndjen: 'Kurrizi i sipërm hapet.', gabimet: ['Harkon mesin në vend të kurrizit të sipërm.'] } }),
  levizshmeri({ id: 'lv-liber-hapur', emri: 'Libri i hapur', muskujt: ['shpina-siper', 'gjoksi'], njeanshem: true, figura: 'bridge',
    info: { pozicioni: ['Shtrirë anash, gjunjët 90°, krahët të drejtë përpara njëri mbi tjetrin.'], levizja: ['Hape krahun e sipërm në hark mbrapa duke e ndjekur me sy (3 s), ktheje (2 s). Gjunjët rrinë bashkë.'], ndjen: 'Kraharori rrotullohet, gjoksi hapet.', gabimet: ['Gjunjët ndahen.'], shpatulla: 'Krahu i djathtë hapet vetëm deri ku s\'ndjen shtrëngim përpara.' } }),
  levizshmeri({ id: 'lv-rreshqitje-mur', emri: 'Rrëshqitje në mur', muskujt: ['shpina-siper', 'serratus', 'shpatullat'], figura: 'stretch',
    info: { pozicioni: ['Përballë murit, parakrahët në mur, bërrylat poshtë.'], levizja: ['Rrëshqiti parakrahët lart në mur duke shtyrë murin lehtë (3 s), ktheji (2 s).'], ndjen: 'Poshtë sqetullës (serratus) dhe mes teheve.', gabimet: ['Ngre shpatullat te veshët.'], shpatulla: 'Ngjitu vetëm deri ku s\'dhemb; kufiri rritet vetë me javët.' } }),
  levizshmeri({ id: 'lv-90-90', emri: 'Ijët 90–90', muskujt: ['ijet', 'gluteusi'],
    info: { pozicioni: ['Ulur, këmba përpara dhe ajo anash të dyja të përkulura 90°.'], levizja: ['Rrotullo gjunjët në anën tjetër pa duar (ose me duar pas), ngadalë.'], ndjen: 'Ijët rrotullohen.', gabimet: ['Shpina rrumbullakoset.'] } }),
  levizshmeri({ id: 'lv-squat-thelle', emri: 'Mbajtje në squat të thellë', muskujt: ['ijet', 'kycet-e-kembeve'], figura: 'squat',
    info: { pozicioni: ['Këmbët pak më gjerë se ijët.'], levizja: ['Zbrit në squat-in më të thellë që të lejon trupi; bërrylat shtyjnë gjunjët jashtë; lëkundu lehtë.'], ndjen: 'Ijët dhe kyçet e këmbëve.', gabimet: ['Thembrat ngrihen: vendos një libër nën to.'] } }),
  levizshmeri({ id: 'lv-hapje-e-madhe', emri: 'Hapja e madhe (lunge + rrotullim)', muskujt: ['fleksoret-e-ijes', 'pas-kofshes', 'shpina-siper'], njeanshem: true, shpatulla: 3, figura: 'lunge',
    info: { pozicioni: ['Lunge e gjatë, duart në dysheme brenda këmbës përpara.'], levizja: ['Uli bërrylin drejt kyçit të këmbës, pastaj hape krahun lart duke rrotulluar trupin; ktheje; drejto këmbën përpara.'], ndjen: 'Ijët, pas kofshës, kraharori.', gabimet: ['Gjuri i pasmë bie.'] } }),
  levizshmeri({ id: 'lv-kycet', emri: 'Kyçi i këmbës drejt murit', muskujt: ['kycet-e-kembeve', 'pulpat'], njeanshem: true, figura: 'lunge',
    info: { pozicioni: ['Një këmbë përpara, gishtat rreth 10 cm nga muri.'], levizja: ['Çoje gjurin drejt murit pa ngritur thembrën, ktheje.'], ndjen: 'Pulpa dhe kyçi.', gabimet: ['Thembra ngrihet.'] } }),
  levizshmeri({ id: 'lv-mace-lope', emri: 'Mace–lopë e ngadaltë', muskujt: ['shpina'], figura: 'plank',
    info: { pozicioni: ['Në duar e gjunjë.'], levizja: ['5 s rrumbullakim, 5 s harkim, me frymë.'], ndjen: 'E gjithë shpina.', gabimet: [] } }),
];
