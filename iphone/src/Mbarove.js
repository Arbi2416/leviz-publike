// «Mbarove!» (mokapi 1, E4): koha, «si ishte?», ✓/✗ për ushtrimet, çfarë ndryshon herën tjetër.
import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Figura from './Figura';
import { Butoni, Segmenti } from './pjeset';
import { N, s, u, koha } from './tema';
import { perditeso } from '../../perbashket/progresioni.js';
import { kohaAktive, vleresoKcal } from '../../perbashket/historia.js';
import { NDJESITE, tekstiINdryshimeve, biblioteka, titulliILojes } from '../../perbashket/pamja.js';

function Kutia({ v, t }) {
  return (
    <View style={[s.karta, { flex: 1, alignItems: 'center', padding: 10, backgroundColor: N.p2 }]}>
      <Text style={{ color: N.tx, fontSize: 22, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{v}</Text>
      <Text style={[s.mu, { fontSize: 11, textAlign: 'center' }]}>{t}</Text>
    </View>
  );
}

export default function Mbarove({ program, rezultati, progresioni, pesha, ruaj, hidh }) {
  const ins = useSafeAreaInsets();
  const [ndjesia, setNdjesia] = useState('mire');
  const [shenimet, setShenimet] = useState({});
  const sek = kohaAktive(rezultati.ngjarjet);
  const ushtrimet = program.ushtrimet.filter((id) => u(id)?.lloji === 'pune');
  const kcal = pesha ? vleresoKcal(program.hapat, pesha, biblioteka()) : null;
  const pas = useMemo(() => perditeso(progresioni, { ushtrimet, ndjesia, shenimet }, biblioteka()), [progresioni, ushtrimet.join(), ndjesia, shenimet]); // eslint-disable-line react-hooks/exhaustive-deps
  const ndrysho = (id, v) => setShenimet((x) => { const r = { ...x }; if (r[id] === v) delete r[id]; else r[id] = v; return r; });
  const amrap = Object.values(rezultati.raundet || {});

  return (
    <ScrollView style={s.ekrani} contentContainerStyle={{ padding: 18, paddingTop: ins.top + 16, paddingBottom: ins.bottom + 24 }}>
      <Text style={[s.titulli, { textAlign: 'center', marginBottom: 2 }]}>{rezultati.plote ? 'Mbarove!' : 'U ndal para fundit'}</Text>
      <Text style={[s.mu, { textAlign: 'center', fontSize: 14, marginBottom: 14 }]}>{titulliILojes(program)} · {rezultati.plote ? 'Bravo.' : 'ruhet si «e pambaruar»'}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Kutia v={koha(sek)} t="koha aktive (pa pauzat)" />
        <Kutia v={ushtrimet.length} t="ushtrime" />
        {kcal ? <Kutia v={`≈${kcal}`} t="kcal (vlerësim)" /> : null}
      </View>
      {amrap.length > 0 && <Text style={[s.mu, { textAlign: 'center', marginTop: 8 }]}>Raundet: <Text style={{ color: N.tx, fontWeight: '700' }}>{amrap.join(' + ')}</Text></Text>}
      <Text style={s.h3}>Si ishte?</Text>
      <Segmenti zgjedhjet={NDJESITE} vlera={ndjesia} ndrysho={setNdjesia} />
      {ushtrimet.length > 0 && <Text style={s.h3}>Ushtrimet (opsionale): ✓ shkoi mirë · ✗ shumë i vështirë</Text>}
      {ushtrimet.map((id) => (
        <View key={id} style={s.rresht}>
          <View style={{ backgroundColor: '#12161c', borderRadius: 6 }}><Figura lloji={u(id).figura} madhesia={34} statike={1} /></View>
          <Text style={[s.tx, { flex: 1 }]}>{u(id).emri}</Text>
          {[['ok', '✓', N.ps], ['veshtire', '✗', N.kuq]].map(([k, t, c]) => (
            <Pressable key={k} onPress={() => ndrysho(id, k)} hitSlop={6} accessibilityRole="button" accessibilityState={{ selected: shenimet[id] === k }}
              style={{ width: 36, height: 32, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderColor: shenimet[id] === k ? c : N.line }}>
              <Text style={{ color: shenimet[id] === k ? c : N.mu, fontSize: 16 }}>{t}</Text>
            </Pressable>
          ))}
        </View>
      ))}
      <Text style={s.hint}>{pas.ndryshimet.length ? `Herën tjetër: ${tekstiINdryshimeve(pas.ndryshimet)}.` : 'Herën tjetër: njësoj.'}</Text>
      <Butoni pr style={{ marginTop: 16, paddingVertical: 15 }} teksti="Ruaje" onPress={() => ruaj({ sek, ndjesia, shenimet, gjendja: pas.gjendja })} />
      <Butoni style={{ marginTop: 8 }} teksti="Mos e ruaj"
        onPress={() => Alert.alert('Ta hedh këtë seancë pa e ruajtur?', '', [{ text: 'Jo', style: 'cancel' }, { text: 'Hidhe', style: 'destructive', onPress: hidh }])} />
    </ScrollView>
  );
}
