// «Shpatulla» (mokapi 5, K1 + K2): plani 12-javor, seanca e ditës, grafiku i dhimbjes, kriteret,
// dhe pyetja para seancës. Rregullat janë te perbashket/ (të njëjtat si te PC-ja).
import { useMemo, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Figura from './Figura';
import { Butoni, Flete, Ii, RrjetaEDhimbjes, Segmenti } from './pjeset';
import { N, s, u, koha } from './tema';
import { FAZAT, JAVET_E_PLANIT, kriteretPerFazen, paralajmerimIMpirjes } from '../../perbashket/shpatulla.js';
import { dita as ditaEPlanit, programiPerSot, rreshtatESeances } from '../../perbashket/seancaEDites.js';
import { dataEPlote, ditaShkurt } from '../../perbashket/datat.js';

const DITA = 86400000;
const PERSHKRIMI_I_FAZES = {
  1: 'izometrikë, lëvizshmëri, pa dhimbje',
  2: 'llastiku i lehtë, rrotullimet, tërheqja',
  3: 'krahu në 90°, llastiku i rëndë · A/B',
  4: 'mbi kokë, shtytje, kthim i ngadaltë · A/B',
};
const SHENJAT_E_MJEKUT = 'Ndalo dhe shko te mjeku po ke: mpirje të re që s\'ikën, ose që vjen me dobësi a të ftohtë në dorë; dobësi të papritur të krahut; dhimbje që të zgjon natën; ënjtje, skuqje ose ethe; dhimbje pas një rrëzimi.';
export const TEKSTI_I_VENDIMIT = {
  vazhdo: 'Në rregull. Vazhdo.',
  ule: 'Ule: llastik më i lehtë, më pak lëvizje, ose më ngadalë.',
  ndalo: 'Ndalo këtë ushtrim. Seanca tjetër shkon një hap mbrapa.',
};

/** Grafiku i dhimbjes (28 ditë) me View: pika dhe vija. */
function Grafiku({ seancat, sot }) {
  const [gjeresia, setGjeresia] = useState(300);
  const H = 110;
  const nga = sot - 28 * DITA;
  const pikat = seancat.filter((x) => x.kur >= nga && Number.isInteger(x.dhimbjaMax)).sort((a, b) => a.kur - b.kur);
  const x = (kur) => 6 + ((kur - nga) / (28 * DITA)) * (gjeresia - 12);
  const y = (n) => H - 8 - n * ((H - 16) / 10);
  return (
    <View onLayout={(e) => setGjeresia(e.nativeEvent.layout.width)}>
      <View style={{ height: H }}>
        <View style={{ position: 'absolute', left: 0, right: 0, top: y(10), height: y(5.5) - y(10), backgroundColor: 'rgba(255,107,107,0.06)' }} />
        <View style={{ position: 'absolute', left: 0, right: 0, top: y(5.5), height: y(3.5) - y(5.5), backgroundColor: 'rgba(255,209,102,0.06)' }} />
        <View style={{ position: 'absolute', left: 0, right: 0, top: y(3), height: 1, backgroundColor: N.ps, opacity: 0.5 }} />
        <Text style={{ position: 'absolute', right: 2, top: y(3) - 15, color: N.ps, fontSize: 9 }}>kufiri 3</Text>
        {pikat.slice(1).map((p, k) => {
          const a = pikat[k];
          const x1 = x(a.kur), y1 = y(a.dhimbjaMax), x2 = x(p.kur), y2 = y(p.dhimbjaMax);
          const l = Math.hypot(x2 - x1, y2 - y1);
          return <View key={`v${p.kur}`} style={{ position: 'absolute', left: (x1 + x2) / 2 - l / 2, top: (y1 + y2) / 2 - 1, width: l, height: 2, backgroundColor: N.ac, transform: [{ rotate: `${Math.atan2(y2 - y1, x2 - x1)}rad` }] }} />;
        })}
        {pikat.map((p) => (
          <View key={p.kur} style={{ position: 'absolute', left: x(p.kur) - 3.5, top: y(p.dhimbjaMax) - 3.5, width: 7, height: 7, borderRadius: 4, backgroundColor: p.mpirje ? N.ng : N.ac }} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: N.mu2, fontSize: 10 }}>{ditaShkurt(nga)}</Text>
        <Text style={{ color: N.mu2, fontSize: 10 }}>● më e larta gjatë seancës  <Text style={{ color: N.ng }}>●</Text> mpirje</Text>
        <Text style={{ color: N.mu2, fontSize: 10 }}>sot</Text>
      </View>
      {pikat.length === 0 && <Text style={[s.mu, { marginTop: 6 }]}>Grafiku mbushet pas seancës së parë.</Text>}
    </View>
  );
}

function ParaSeances({ hapur, mbyll, d, nis }) {
  const [dhimbja, setDhimbja] = useState(null);
  const [mengjesi, setMengjesi] = useState(null);
  const pyetMengjesin = d?.eFundit && !d.eFundit.mengjesi;
  return (
    <Flete hapur={hapur} mbyll={mbyll} titulli="Para se të nisësh" lart={110}>
      <Text style={[s.h3, { marginTop: 0 }]}>Sa të dhemb shpatulla tani? (0–10)</Text>
      <RrjetaEDhimbjes vlera={dhimbja} ndrysho={setDhimbja} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
        <Text style={s.mu}>aspak</Text><Text style={s.mu}>më e keqja</Text>
      </View>
      {pyetMengjesin && (
        <>
          <Text style={s.h3}>Mëngjesi pas seancës së fundit ({ditaShkurt(d.eFundit.kur)})</Text>
          <Segmenti zgjedhjet={[['me-mire', 'Më mirë'], ['njesoj', 'Njësoj'], ['me-keq', 'Më keq']]} vlera={mengjesi} ndrysho={setMengjesi} />
        </>
      )}
      {dhimbja !== null && dhimbja <= 3 && <Text style={s.okej}>0–3: vazhdo si është planifikuar.</Text>}
      {dhimbja !== null && dhimbja >= 4 && (
        <Text style={dhimbja >= 6 ? s.kuq : s.hint}>{dhimbja >= 6
          ? 'Dhimbja 6+: sot pa forcim. Vetëm lëvizjet më të lehta (lavjerrësi, izometrikët e butë). Po vazhdon kështu disa ditë, fol me fizioterapistin.'
          : 'Dhimbja 4–5: sot një seri më pak te çdo ushtrim.'}</Text>
      )}
      <Text style={s.kuq}>{SHENJAT_E_MJEKUT}</Text>
      <Butoni pr style={{ marginTop: 16, paddingVertical: 15 }} disabled={dhimbja === null}
        teksti={dhimbja >= 6 ? '▶ Vetëm lëvizjet e lehta' : '▶ Fillo'}
        onPress={() => { nis(dhimbja, mengjesi); setDhimbja(null); setMengjesi(null); }} />
    </Flete>
  );
}

export default function Shpatulla({ gjendja, vendosGjendjen, seancat, fillo, info }) {
  const ins = useSafeAreaInsets();
  const sot = Date.now();
  const [para, setPara] = useState(false);
  const d = useMemo(() => (gjendja?.fillimiIPlanit ? ditaEPlanit({ gjendja, seancat, sot }) : null), [gjendja, seancat]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!d) {
    return (
      <ScrollView style={s.ekrani} contentContainerStyle={{ padding: 18, paddingTop: ins.top + 8 }}>
        <Text style={s.titulli}>Shpatulla</Text>
        <View style={s.karta}>
          <Text style={s.h2}>Plani 3-mujor</Text>
          <Text style={[s.tx, { color: N.mu, lineHeight: 21, marginTop: 6 }]}>
            12 javë, <Text style={{ color: N.tx, fontWeight: '700' }}>çdo ditë</Text> rreth 25–30 min, me llastikët dhe me peshën e trupit.
            Nis butë dhe rëndohet çdo javë. Nga java 6, ditët ndërrohen: A me ngarkesë, B e lehtë.
          </Text>
          {FAZAT.map((f) => (
            <View key={f.faza} style={[s.rresht, { marginTop: 6 }]}>
              <Text style={{ color: N.ac, fontWeight: '700', width: 22 }}>{f.faza}</Text>
              <View style={{ flex: 1 }}><Text style={s.tx}>{f.emri} · javët {f.javet[0]}–{f.javet[1]}</Text><Text style={s.mu}>{PERSHKRIMI_I_FAZES[f.faza]}</Text></View>
            </View>
          ))}
          <Text style={s.hint}>Lëviz ndjek dhimbjen dhe pyet para çdo kalimi faze; s'kalon kurrë vetë. Nuk zëvendëson mjekun dhe fizioterapistin: tregoju planin.</Text>
          <Text style={s.kuq}>{SHENJAT_E_MJEKUT}</Text>
          <Butoni pr style={{ marginTop: 14 }} teksti="Nis planin sot"
            onPress={() => { const x = new Date(); x.setHours(0, 0, 0, 0); vendosGjendjen({ faza: 1, fillimiIPlanit: x.getTime() }); }} />
        </View>
      </ScrollView>
    );
  }

  const { shp, faza, plani, sotBere, parashikimi, fz } = d;
  const rreshtat = rreshtatESeances(parashikimi);
  const kriteret = kriteretPerFazen(faza, shp, sot);
  const mpirja = paralajmerimIMpirjes(shp);
  const java = Math.min(plani.javaEPlanit, JAVET_E_PLANIT);

  const kaloFazen = (n) => {
    Alert.alert(n > faza ? `Kalon në Fazën ${n}?` : `Kthehesh në Fazën ${n}?`,
      n > faza ? `${FAZAT[n - 1].emri}: ushtrimet bëhen më të rënda. Po ke dyshime, pyet fizioterapistin.` : FAZAT[n - 1].emri,
      [{ text: 'Jo', style: 'cancel' }, { text: 'Po', onPress: () => vendosGjendjen({ ...gjendja, faza: n }) }]);
  };
  const zgjidhFazen = () => {
    Alert.alert('Ndrysho fazën', 'Zgjidh fazën. Do të pyes sërish para se ta ndryshoj.', [
      ...FAZAT.filter((f) => f.faza !== faza).map((f) => ({ text: `Faza ${f.faza} · ${f.emri}`, onPress: () => kaloFazen(f.faza) })),
      { text: 'Anulo', style: 'cancel' },
    ]);
  };

  return (
    <View style={s.ekrani}>
      <ScrollView contentContainerStyle={{ padding: 18, paddingTop: ins.top + 8, paddingBottom: 30 }}>
        <Text style={s.titulli}>Shpatulla</Text>
        <View style={s.karta}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={[s.tx, { fontWeight: '700', fontSize: 15 }]}>Java {java} nga {JAVET_E_PLANIT}</Text>
            <Text onPress={zgjidhFazen} style={{ fontSize: 12, color: N.ac, borderWidth: 1, borderColor: 'rgba(255,122,80,0.5)', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 }}>Faza {faza} · {fz.emri} ›</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 3, marginVertical: 8 }}>
            {Array.from({ length: JAVET_E_PLANIT }, (_, k) => (
              <View key={k} style={{ flex: 1, height: 8, borderRadius: 3, backgroundColor: k + 1 < plani.javaEPlanit ? N.ac : N.line, overflow: 'hidden' }}>
                {k + 1 === plani.javaEPlanit && <View style={{ width: '50%', height: '100%', backgroundColor: N.ac }} />}
              </View>
            ))}
          </View>
          <Text style={s.mu}>
            {plani.kaDiteB ? (plani.dita === 'A' ? 'Dita A · ngarkesa' : 'Dita B · e lehtë') : 'E njëjta çdo ditë'} · ≈ {Math.round(parashikimi.gjithsej / 60)} min · nisur {dataEPlote(gjendja.fillimiIPlanit)}
            {plani.mbaroiPlani ? ' · plani mbaroi: vazhdo me Fazën 4 si mirëmbajtje' : ''}
          </Text>
        </View>
        {sotBere && <Text style={s.okej}>✓ Seanca e sotme u bë. Nesër vjen {plani.kaDiteB ? `dita ${plani.dita}` : 'e radhës'}.</Text>}
        {parashikimi.lehtesim > 0 && <Text style={s.hint}>Sot më e lehtë: {parashikimi.lehtesim === 2 ? 'seanca e fundit pati dhimbje 6+, prandaj një hap mbrapa.' : 'mëngjesi pas seancës së fundit ishte më keq, prandaj një seri më pak.'}</Text>}

        <Text style={s.h3}>Seanca e sotme · {rreshtat.length} ushtrime · {koha(parashikimi.gjithsej)}</Text>
        {rreshtat.map((r) => {
          const x = u(r.id);
          return (
            <View key={r.id} style={s.rresht}>
              <View style={{ backgroundColor: '#12161c', borderRadius: 6 }}><Figura lloji={x.figura} madhesia={38} statike={0.5} /></View>
              <View style={{ flex: 1 }}>
                <Text style={s.tx}>{x.emri}</Text>
                <Text style={s.mu}>{r.doza}{r.id === fz.celesi ? ' · ushtrimi kryesor' : ''}</Text>
              </View>
              <Ii onPress={() => info(r.id)} />
            </View>
          );
        })}
        <Text style={[s.mu, { marginTop: 2 }]}>Të dy krahët, i djathti i pari.</Text>

        <Butoni pr style={{ marginTop: 14, paddingVertical: 15 }} teksti={`▶ ${sotBere ? 'Bëje sërish' : 'Nis seancën e sotme'}`} onPress={() => setPara(true)} />

        <Text style={s.h3}>Dhimbja · 4 javët e fundit</Text>
        <View style={s.karta}><Grafiku seancat={shp} sot={sot} /></View>
        {mpirja && <Text style={s.kuq}>{mpirja.teksti}</Text>}

        <Text style={s.h3}>Rregulli i dhimbjes</Text>
        <View style={s.karta}>
          {[['0–3', '#7ee2b0', TEKSTI_I_VENDIMIT.vazhdo], ['4–5', N.verdhe, TEKSTI_I_VENDIMIT.ule], ['6+', N.kuq, TEKSTI_I_VENDIMIT.ndalo]].map(([k, c, t]) => (
            <View key={k} style={{ flexDirection: 'row', gap: 10, marginBottom: 7 }}>
              <Text style={{ color: c, fontWeight: '700', width: 34 }}>{k}</Text><Text style={[s.tx, { flex: 1 }]}>{t}</Text>
            </View>
          ))}
          <Text style={s.mu}>Mëngjesin pas: po s'është kthyer si më parë, seanca e radhës lehtësohet vetë.</Text>
        </View>

        {faza < 4 && (
          <>
            <Text style={s.h3}>Për Fazën {faza + 1} duhen</Text>
            <View style={s.karta}>
              {kriteret.kriteret.map((k) => <Text key={k.teksti} style={[s.tx, { color: k.ok ? N.ps : N.mu, marginBottom: 5 }]}>{k.ok ? '✓' : '○'} {k.teksti}</Text>)}
              <Text style={[s.mu, { marginTop: 4 }]}>Kur plotësohen, Lëviz pyet. Kalimi s'bëhet kurrë vetë. Po s'plotësohen në kohë, faza zgjatet: s'ka gjë.</Text>
              {kriteret.gati && <Butoni pr style={{ marginTop: 10 }} teksti={`Gati. Kalo në Fazën ${faza + 1}?`} onPress={() => kaloFazen(faza + 1)} />}
            </View>
          </>
        )}
      </ScrollView>
      <ParaSeances hapur={para} mbyll={() => setPara(false)} d={d}
        nis={(dhimbja, mengjesi) => { setPara(false); fillo(programiPerSot({ gjendja, seancat, sot: Date.now(), dhimbja, mengjesi })); }} />
    </View>
  );
}
