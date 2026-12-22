// «Programet» (mokapi 5, K4 + K5): «Të gatshme» (12 shabllonet, fleta me nivelin dhe minutat)
// dhe «Të mitë» (programet e AB-së: radha, sasia, pushimi pas secilit; edhe nga PC-ja me sinkronizim).
import { useMemo, useState } from 'react';
import { ActionSheetIOS, Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Figura from './Figura';
import ListaEProgramit from './ListaEProgramit';
import { Butoni, Celesi, Cipi, Flete, Ii, Numri, Rreshti, Segmenti } from './pjeset';
import { zgjidhFazenEKufirit, emriIKufirit } from './Sot';
import { N, s, u, koha } from './tema';
import { TE_GATSHMET, etiketat, hyrjaEShabllonit, minutatEShabllonit } from '../../perbashket/teGatshmet.js';
import { NIVELET } from '../../perbashket/modelet.js';
import { fareERe } from '../../perbashket/rastesia.js';
import { arsyejaEPengeses } from '../../perbashket/gjeneratori.js';
import { programIRi, rreshtIRi, KUFIJTE } from '../../perbashket/programetEMia.js';
import { sekondatEPergatitjes } from '../../perbashket/pergatitja.js';
import { IDX, ndertoProgramin, kohet, pastro, pershtate, siProgram, emratEMuskujve, pershkrimiIPunes } from '../../perbashket/pamja.js';

const FORMATET_PER_TE_MITE = new Set(['rrathe', 'seri']);

// ── Të gatshme ────────────────────────────────────────────────────────────
function FletaEShabllonit({ sh, mbyll, zgjedhjet, ndryshoZgjedhjet, seancat, progresioni, kujto, ruajKujtesen, fillo, info, ruajTeTeMite }) {
  const [fara, setFara] = useState(fareERe);
  const [mesazhi, setMesazhi] = useState('');
  const zgj = (sh && kujto?.sipas?.[sh.id]) || {};
  const niveli = sh ? (zgj.niveli ?? sh.niveli ?? zgjedhjet.niveli) : 3;
  const minutet = sh ? minutatEShabllonit(sh) : [10];
  const minutat = sh ? (zgj.minutat ?? sh.minutat[2]) : 10;
  const vendos = (ndr) => ruajKujtesen({ id: sh.id, sipas: { ...(kujto?.sipas || {}), [sh.id]: { niveli, minutat, ...ndr } } });

  const program = useMemo(() => {
    if (!sh) return null;
    try {
      const p = ndertoProgramin(hyrjaEShabllonit(sh, {
        niveli, minutat, pallat: zgjedhjet.pallat, pajisja: zgjedhjet.pajisja, shpatulla: zgjedhjet.shpatulla,
        ngrohjaShtrirja: true, historia: seancat.slice(0, 12).map((x) => ({ kur: x.kur, ushtrimet: x.ushtrimet })),
        zhvendosjet: progresioni.zhvendosjet, perseritjet: progresioni.perseritjet, sot: Date.now(), fara,
      }));
      return { ...p, gatshem: { id: sh.id, emri: sh.emri } };
    } catch (e) {
      return { gabim: e.message };
    }
  }, [sh, niveli, minutat, zgjedhjet.pallat, zgjedhjet.pajisja, zgjedhjet.shpatulla, seancat, progresioni, fara]);

  const iMinutave = Math.max(0, minutet.indexOf(minutat));
  const kercime = niveli >= 3 && sh && !sh.paKercime && !zgjedhjet.pallat;
  return (
    <Flete hapur={!!sh} mbyll={() => { setMesazhi(''); mbyll(); }} titulli={sh ? `${sh.ikona}  ${sh.emri}` : ''} lart={60}>
      {sh && program && (
        <>
          <Text style={[s.mu, { fontSize: 13.5 }]}>{sh.shenim || sh.pershkrimi}</Text>
          <Text style={s.h3}>Vështirësia · {NIVELET[niveli].emri}</Text>
          <Segmenti zgjedhjet={[1, 2, 3, 4, 5].map((n) => [n, String(n)])} vlera={niveli} ndrysho={(n) => vendos({ niveli: n })} />
          <Text style={[s.mu, { marginTop: 5 }]}>{sh.ritmi ? `${sh.ritmi.pune} s / ${sh.ritmi.pushim} s · ` : ''}{kercime ? 'kërcime të lejuara' : 'pa kërcime'}</Text>
          <Text style={s.h3}>Minutat</Text>
          <Numri madh vlera={iMinutave} kufijte={[0, minutet.length - 1]} ndrysho={(i) => vendos({ minutat: minutet[i] })} shfaq={(i) => `${minutet[i]} min`} />
          <Text style={[s.mu, { marginTop: 4 }]}>nga {minutet[0]} deri {minutet.at(-1)} min</Text>
          <View style={{ height: 8 }} />
          <Rreshti etiketa="Pallat (pa kërcime)">
            <Celesi on={!!(sh.paKercime || zgjedhjet.pallat)} etiketa="Pallat"
              ndrysho={() => { if (!sh.paKercime) ndryshoZgjedhjet({ ...zgjedhjet, pallat: !zgjedhjet.pallat }); }} />
          </Rreshti>
          <Rreshti etiketa="Shpatulla e djathtë" onPress={() => zgjidhFazenEKufirit(zgjedhjet.shpatulla, (v) => ndryshoZgjedhjet({ ...zgjedhjet, shpatulla: v }))}>
            <Text style={s.mu}>{emriIKufirit(zgjedhjet.shpatulla)} ›</Text>
          </Rreshti>
          <Text style={s.mu}>Pallat dhe kufiri i shpatullës vlejnë edhe te «Sot».</Text>
          {program.gabim ? <Text style={s.hint}>{program.gabim}</Text> : (
            <>
              <View style={{ flexDirection: 'row', marginTop: 14 }}>
                <Text style={[s.h3, { flex: 1, marginTop: 0 }]}>Sot del kështu</Text>
                <Text style={[s.tx, { fontWeight: '700' }]}>{koha(program.gjithsej)}</Text>
              </View>
              <Text style={s.mu}>{pershkrimiIPunes(program)}</Text>
              <ListaEProgramit program={program} info={info} />
            </>
          )}
          {mesazhi ? <Text style={s.okej}>{mesazhi}</Text> : null}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
            <Butoni pr style={{ flex: 1 }} disabled={!!program.gabim} teksti="▶ Fillo" onPress={() => { mbyll(); fillo(program); }} />
            <Butoni teksti="🎲" onPress={() => { setFara(fareERe()); setMesazhi(''); }} />
            <Butoni teksti="☆" disabled={!!program.gabim || !FORMATET_PER_TE_MITE.has(program.formati)} onPress={() => setMesazhi(ruajTeTeMite(program, sh.emri))} />
          </View>
          {!FORMATET_PER_TE_MITE.has(program.formati) && <Text style={[s.mu, { marginTop: 6 }]}>☆ ruan vetëm rrathët dhe seritë te «Të mitë».</Text>}
        </>
      )}
    </Flete>
  );
}

function TeGatshmet(props) {
  const [hapur, setHapur] = useState(null);
  return (
    <>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {TE_GATSHMET.map((sh) => (
          <Pressable key={sh.id} onPress={() => { setHapur(sh); props.ruajKujtesen({ ...(props.kujto || {}), id: sh.id }); }} accessibilityRole="button"
            style={({ pressed }) => [{ width: '48.5%', backgroundColor: N.p2, borderWidth: 1, borderColor: props.kujto?.id === sh.id ? 'rgba(255,122,80,0.5)' : N.line, borderRadius: 12, padding: 10, opacity: pressed ? 0.8 : 1 }]}>
            <Text style={{ fontSize: 18 }}>{sh.ikona}</Text>
            <Text style={[s.tx, { fontWeight: '700', marginTop: 2 }]}>{sh.emri}</Text>
            <Text style={[s.mu, { fontSize: 11.5 }]}>{etiketat(sh).join(' · ')}</Text>
          </Pressable>
        ))}
      </View>
      <FletaEShabllonit {...props} sh={hapur} mbyll={() => setHapur(null)} />
    </>
  );
}

// ── Të mitë ───────────────────────────────────────────────────────────────
const FILTRAT = [['', 'Të gjitha'], ['kembet', 'Këmbët'], ['krahet', 'Krahët'], ['gjoksi-shpina', 'Gjoksi/shpina'], ['barku', 'Barku'], ['kardio', 'Kardio'], ['levizshmeri', 'Lëvizshmëri']];
const paTheksa = (t) => t.toLowerCase().replaceAll('ë', 'e').replaceAll('ç', 'c');
let numeruesi = 0;
export const idERe = () => `p${Date.now().toString(36)}${(numeruesi++).toString(36)}`;

function ShtoUshtrime({ shto, info, opsionet, kthehu }) {
  const [kerko, setKerko] = useState('');
  const [filtri, setFiltri] = useState('');
  const [shtuar, setShtuar] = useState(0);
  const lista = useMemo(() => {
    const q = paTheksa(kerko.trim());
    return [...IDX.values()]
      .filter((x) => x.lloji === 'pune' || x.lloji === 'shtrirje' || x.lloji === 'rehab')
      .filter((x) => !filtri || x.per.includes(filtri) || (filtri === 'levizshmeri' && x.lloji === 'shtrirje'))
      .filter((x) => !q || paTheksa(`${x.emri} ${x.muskujt.join(' ')} ${x.pajisja.join(' ')}`).includes(q))
      .sort((a, b) => a.shkalla - b.shkalla || a.emri.localeCompare(b.emri));
  }, [kerko, filtri]);
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Butoni vogel teksti="‹ Programi" onPress={kthehu} />
        <Text style={[s.mu, { flex: 1, textAlign: 'right' }]}>{shtuar ? `U shtuan ${shtuar}` : ''}</Text>
      </View>
      <TextInput value={kerko} onChangeText={setKerko} placeholder="Kërko… (p.sh. «bark», «karrige»)" placeholderTextColor={N.mu2} clearButtonMode="while-editing"
        style={{ marginTop: 10, backgroundColor: N.p2, borderColor: N.line, borderWidth: 1, borderRadius: 10, padding: 10, color: N.tx, fontSize: 15 }} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 8 }} contentContainerStyle={{ gap: 6 }}>
        {FILTRAT.map(([f, t]) => <Cipi key={f} teksti={t} on={filtri === f} onPress={() => setFiltri(f)} />)}
      </ScrollView>
      {lista.map((x) => {
        const pengesa = arsyejaEPengeses(x, opsionet);
        return (
          <View key={x.id} style={[s.rresht, pengesa && { opacity: 0.5 }]}>
            <View style={{ backgroundColor: '#12161c', borderRadius: 6 }}><Figura ushtrimi={x} madhesia={34} statike={0.9} /></View>
            <View style={{ flex: 1 }}>
              <Text style={s.tx}>{x.emri}</Text>
              <Text style={s.mu} numberOfLines={1}>{pengesa ? `s'del te gjeneratori: ${pengesa}` : `shkalla ${x.shkalla} · ${emratEMuskujve(x.muskujt)}`}</Text>
            </View>
            <Ii onPress={() => info(x.id)} />
            <Pressable onPress={() => { shto(x); setShtuar((n) => n + 1); }} hitSlop={8} style={[s.ii, { borderColor: N.ac }]} accessibilityLabel={`Shto ${x.emri}`}>
              <Text style={{ color: N.ac, fontWeight: '700' }}>+</Text>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

function Redaktori({ fillestar, mbyll, ruajProgramin, fshiProgramin, eRuajtur, zgjedhjet, info, fillo }) {
  const [draft, setDraft] = useState(fillestar);
  const [ndryshuar, setNdryshuar] = useState(!eRuajtur);
  const [shto, setShto] = useState(false);
  const ndrysho = (f) => { setDraft((d) => f(d)); setNdryshuar(true); };
  const rreshti = (i, ndr) => ndrysho((d) => ({ ...d, ushtrimet: d.ushtrimet.map((r, k) => (k === i ? { ...r, ...ndr } : r)) }));
  const leviz = (i, d) => ndrysho((p) => { const a = [...p.ushtrimet]; const j = i + d; if (j < 0 || j >= a.length) return p; [a[i], a[j]] = [a[j], a[i]]; return { ...p, ushtrimet: a }; });
  const opsionet = { pallat: zgjedhjet.pallat, pajisja: zgjedhjet.pajisja, shpatulla: zgjedhjet.shpatulla ? { faza: zgjedhjet.shpatulla } : null };
  const opsionetPlota = { fokusi: 'mix', niveli: 3, minutat: 30, perjashtuar: [], vetemMeVideo: null, ...opsionet };
  const k = kohet(draft);
  const pengesat = [...new Set(draft.ushtrimet.filter((r) => u(r.ushtrimi) && arsyejaEPengeses(u(r.ushtrimi), opsionetPlota)).map((r) => u(r.ushtrimi).emri))];

  const ruaj = () => { const p = { ...pastro(draft), id: draft.id }; ruajProgramin(p); setDraft(p); setNdryshuar(false); };
  const mbylle = () => {
    if (!ndryshuar) { mbyll(); return; }
    Alert.alert('Ndryshimet s\'janë ruajtur', '', [
      { text: 'Anulo', style: 'cancel' },
      { text: 'Hidhi', style: 'destructive', onPress: mbyll },
      { text: 'Ruaji', onPress: () => { ruaj(); mbyll(); } },
    ]);
  };
  const pershtateTe = () => {
    const M = [10, 15, 20, 25, 30, 40, 45, 60];
    ActionSheetIOS.showActionSheetWithOptions(
      { title: 'Përshtate te…', message: 'Ndryshon sasitë dhe rrathët; radhën dhe pushimet e tua s\'i prek.', options: [...M.map((m) => `${m} min`), 'Anulo'], cancelButtonIndex: M.length },
      (i) => { if (i < M.length) ndrysho((d) => pershtate(d, M[i])); },
    );
  };

  return (
    <Flete hapur mbyll={mbylle} titulli={shto ? 'Shto ushtrime' : draft.emri || 'Programi im'} lart={50}>
      {shto ? (
        <ShtoUshtrime info={info} opsionet={opsionetPlota} kthehu={() => setShto(false)}
          shto={(x) => ndrysho((d) => ({ ...d, ushtrimet: [...d.ushtrimet, rreshtIRi(x, d.ushtrimet.at(-1)?.pushim ?? 30)] }))} />
      ) : (
        <>
          <TextInput value={draft.emri} maxLength={60} onChangeText={(t) => ndrysho((d) => ({ ...d, emri: t }))} accessibilityLabel="Emri i programit"
            style={{ backgroundColor: N.p2, borderColor: N.line, borderWidth: 1, borderRadius: 10, padding: 10, color: N.tx, fontSize: 17, fontWeight: '600' }} />
          <Text style={[s.mu, { marginTop: 6 }]}>Gjithsej ≈ <Text style={{ color: N.tx, fontWeight: '700' }}>{koha(k.gjithsej)}</Text> · {draft.ushtrimet.length} ushtrime</Text>
          <Rreshti etiketa="Rrathë"><Numri vlera={draft.rrathe} kufijte={KUFIJTE.rrathe} ndrysho={(v) => ndrysho((d) => ({ ...d, rrathe: v }))} /></Rreshti>
          <Rreshti etiketa="Pushim mes rrathëve"><Numri vlera={draft.pushimRrethi} hapi={15} prapa=" s" kufijte={KUFIJTE.pushim} ndrysho={(v) => ndrysho((d) => ({ ...d, pushimRrethi: v }))} /></Rreshti>
          <Rreshti etiketa="Pushim njësoj pas çdo ushtrimi">
            <Celesi on={draft.pushimNjesoj !== null} etiketa="Pushim njësoj" ndrysho={() => ndrysho((d) => ({ ...d, pushimNjesoj: d.pushimNjesoj === null ? 30 : null }))} />
          </Rreshti>
          {draft.pushimNjesoj !== null && <Rreshti etiketa="   sa"><Numri vlera={draft.pushimNjesoj} hapi={5} prapa=" s" kufijte={KUFIJTE.pushim} ndrysho={(v) => ndrysho((d) => ({ ...d, pushimNjesoj: v }))} /></Rreshti>}
          <Rreshti etiketa="«Përgatitu» kur s'ka pushim">
            <Celesi on={sekondatEPergatitjes(draft) > 0} etiketa="Përgatitu" ndrysho={() => ndrysho((d) => ({ ...d, pergatitu: sekondatEPergatitjes(d) > 0 ? 0 : 5 }))} />
          </Rreshti>
          {sekondatEPergatitjes(draft) > 0 && <Rreshti etiketa="   sa"><Numri vlera={sekondatEPergatitjes(draft)} hapi={5} prapa=" s" kufijte={[5, KUFIJTE.pergatitu[1]]} ndrysho={(v) => ndrysho((d) => ({ ...d, pergatitu: v }))} /></Rreshti>}
          <Rreshti etiketa="Ngrohja"><Celesi on={draft.ngrohja} etiketa="Ngrohja" ndrysho={() => ndrysho((d) => ({ ...d, ngrohja: !d.ngrohja }))} /></Rreshti>
          <Rreshti etiketa="Shtrirja"><Celesi on={draft.shtrirja} etiketa="Shtrirja" ndrysho={() => ndrysho((d) => ({ ...d, shtrirja: !d.shtrirja }))} /></Rreshti>
          {pengesat.length > 0 && <Text style={s.hint}>{pengesat.join(', ')}: s'përputhen me «Sot» (Pallat, shpatulla ose pajisja). Programi yt i mban, por kujdes.</Text>}

          <Text style={s.h3}>Ushtrimet · me radhë</Text>
          {draft.ushtrimet.length === 0 && <Text style={s.mu}>Ende asnjë. Shtyp «+ Shto ushtrime».</Text>}
          {draft.ushtrimet.map((r, i) => {
            const x = u(r.ushtrimi);
            if (!x) return null;
            const fundi = i === draft.ushtrimet.length - 1;
            return (
              <View key={`${r.ushtrimi}-${i}`} style={{ backgroundColor: N.p2, borderRadius: 10, padding: 8, marginBottom: 6 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ gap: 2 }}>
                    <Pressable onPress={() => leviz(i, -1)} disabled={i === 0} hitSlop={4} accessibilityLabel="Lart"><Text style={{ color: i === 0 ? N.line : N.mu, fontSize: 14 }}>▲</Text></Pressable>
                    <Pressable onPress={() => leviz(i, 1)} disabled={fundi} hitSlop={4} accessibilityLabel="Poshtë"><Text style={{ color: fundi ? N.line : N.mu, fontSize: 14 }}>▼</Text></Pressable>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.tx}>{x.emri}</Text>
                    <Text style={s.mu} numberOfLines={1}>{emratEMuskujve(x.muskujt)}{x.njeanshem ? ' · për çdo anë' : ''}</Text>
                  </View>
                  <Ii onPress={() => info(x.id)} />
                  <Pressable onPress={() => ndrysho((d) => ({ ...d, ushtrimet: d.ushtrimet.filter((_, k2) => k2 !== i) }))} hitSlop={8} style={s.ii} accessibilityLabel={`Hiq ${x.emri}`}>
                    <Text style={{ color: N.mu }}>✕</Text>
                  </Pressable>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
                  {r.perseritje !== undefined
                    ? <Numri vlera={r.perseritje} kufijte={KUFIJTE.perseritje} prapa=" përs." ndrysho={(v) => rreshti(i, { perseritje: v })} />
                    : <Numri vlera={r.sek} hapi={5} kufijte={KUFIJTE.sek} prapa=" s" ndrysho={(v) => rreshti(i, { sek: v })} />}
                  {fundi
                    ? <Text style={s.mu}>{draft.rrathe > 1 ? `pastaj ${draft.pushimRrethi} s` : 'fundi'}</Text>
                    : draft.pushimNjesoj !== null
                      ? <Text style={s.mu}>pushim {draft.pushimNjesoj} s</Text>
                      : <Numri vlera={r.pushim} hapi={5} prapa=" s" kufijte={KUFIJTE.pushim} ndrysho={(v) => rreshti(i, { pushim: v })} />}
                </View>
              </View>
            );
          })}
          <Butoni style={{ marginTop: 4 }} teksti="+ Shto ushtrime" onPress={() => setShto(true)} />
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
            <Butoni pr style={{ flex: 1 }} disabled={!draft.ushtrimet.length} teksti="▶ Fillo" onPress={() => { const p = pastro(draft); if (ndryshuar) ruaj(); mbyll(); fillo(siProgram(p, opsionet)); }} />
            <Butoni disabled={!draft.ushtrimet.length} teksti="⏱ Përshtate" onPress={pershtateTe} />
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            {eRuajtur && <Butoni teksti="Fshije" onPress={() => Alert.alert(`Ta fshij «${draft.emri}»?`, 'S\'kthehet më.', [{ text: 'Jo', style: 'cancel' }, { text: 'Fshije', style: 'destructive', onPress: () => { fshiProgramin(draft.id); mbyll(); } }])} />}
            <Butoni style={{ flex: 1 }} disabled={!ndryshuar} teksti={ndryshuar ? 'Ruaje' : '✓ U ruajt'} onPress={ruaj} />
          </View>
          <Text style={[s.mu, { marginTop: 8 }]}>Koha e përsëritjeve llogaritet nga tempoja e ushtrimit (p.sh. squat 3 s → 15 përs. ≈ 45 s).</Text>
        </>
      )}
    </Flete>
  );
}

function TeMite({ programetEMia, ruajProgramin, fshiProgramin, zgjedhjet, info, fillo }) {
  const [hapur, setHapur] = useState(null); // { p, eRuajtur }
  return (
    <>
      <Butoni teksti="+ Program i ri" onPress={() => setHapur({ p: { ...programIRi(`Programi im ${programetEMia.length + 1}`), id: idERe() }, eRuajtur: false })} />
      {programetEMia.length === 0 && <Text style={[s.mu, { marginTop: 12 }]}>Ende asnjë. Krijo një, ose shtyp ☆ te «Sot» dhe te «Të gatshme». Programet e PC-së vijnë me sinkronizim.</Text>}
      {programetEMia.map((p) => (
        <Pressable key={p.id} onPress={() => setHapur({ p, eRuajtur: true })} style={[s.rresht, { padding: 12, marginTop: 6 }]} accessibilityRole="button">
          <View style={{ flex: 1 }}>
            <Text style={[s.tx, { fontWeight: '600' }]}>{p.emri}</Text>
            <Text style={s.mu}>{p.rrathe} rrathë · {p.ushtrimet.length} ushtrime</Text>
          </View>
          <Text style={[s.tx, { fontVariant: ['tabular-nums'] }]}>{koha(kohet(p).gjithsej)}</Text>
          <Text style={{ color: N.mu }}>›</Text>
        </Pressable>
      ))}
      {hapur && <Redaktori key={hapur.p.id} fillestar={hapur.p} eRuajtur={hapur.eRuajtur} mbyll={() => setHapur(null)}
        ruajProgramin={ruajProgramin} fshiProgramin={fshiProgramin} zgjedhjet={zgjedhjet} info={info} fillo={fillo} />}
    </>
  );
}

export default function Programet(props) {
  const ins = useSafeAreaInsets();
  const [pamja, setPamja] = useState('gatshme');
  return (
    <ScrollView style={s.ekrani} contentContainerStyle={{ padding: 18, paddingTop: ins.top + 8, paddingBottom: 30 }}>
      <Text style={s.titulli}>Programet</Text>
      <Segmenti zgjedhjet={[['gatshme', 'Të gatshme'], ['mite', `Të mitë${props.programetEMia.length ? ` (${props.programetEMia.length})` : ''}`]]} vlera={pamja} ndrysho={setPamja} />
      <View style={{ height: 12 }} />
      {pamja === 'gatshme' ? <TeGatshmet {...props} /> : <TeMite {...props} />}
    </ScrollView>
  );
}
