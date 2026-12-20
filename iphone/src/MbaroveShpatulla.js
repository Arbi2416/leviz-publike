// Fundi i seancës së shpatullës: dhimbja pas, ushtrimi kryesor, mpirja (si te PC-ja).
import { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Butoni, Celesi, RrjetaEDhimbjes, Segmenti } from './pjeset';
import { N, s, u, koha } from './tema';
import { kohaAktive } from '../../perbashket/historia.js';
import { kaUshtrimKryesor, teDhenatESeances } from '../../perbashket/seancaEDites.js';

export default function MbaroveShpatulla({ program, rezultati, ruaj, hidh }) {
  const ins = useSafeAreaInsets();
  const meta = program.rehab;
  const [pas, setPas] = useState(null);
  const [celesi, setCelesi] = useState(null);
  const [mpirje, setMpirje] = useState((rezultati.mpirjeTe || []).length > 0);
  const sek = kohaAktive(rezultati.ngjarjet);
  const kaCeles = kaUshtrimKryesor(program);
  const o = meta.objektivi;

  return (
    <ScrollView style={s.ekrani} contentContainerStyle={{ padding: 18, paddingTop: ins.top + 16, paddingBottom: ins.bottom + 24 }}>
      <Text style={[s.titulli, { fontSize: 26, textAlign: 'center' }]}>{rezultati.plote ? 'Seanca mbaroi' : 'U ndal para fundit'}</Text>
      <Text style={[s.mu, { textAlign: 'center', fontSize: 14 }]}>
        Faza {meta.faza}{meta.faza >= 3 ? ` · dita ${meta.dita}` : ''} · {koha(sek)} aktive{meta.vetemELehte ? ' · vetëm lëvizje të lehta' : ''}
      </Text>
      <Text style={s.h3}>Sa të dhemb tani, pas seancës?</Text>
      <RrjetaEDhimbjes vlera={pas} ndrysho={setPas} />
      {Number.isInteger(rezultati.dhimbjaGjate) && <Text style={[s.mu, { marginTop: 6 }]}>Gjatë seancës shënove deri në {rezultati.dhimbjaGjate}.</Text>}
      {kaCeles && (
        <>
          <Text style={s.h3}>{u(meta.celesi).emri}: e bëre {o.sek ? `${o.seri} × ${o.sek} s` : `${o.seri} × ${o.perseritje}`} me dhimbje ≤ 2?</Text>
          <Segmenti zgjedhjet={[[true, 'Po'], [false, 'Jo / s\'e arrita']]} vlera={celesi} ndrysho={setCelesi} />
          <Text style={[s.mu, { marginTop: 5 }]}>Është një nga kriteret për fazën tjetër.</Text>
        </>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, paddingVertical: 8, borderTopWidth: 1, borderColor: N.line }}>
        <Text style={s.tx}>Pata mpirje gjatë seancës</Text>
        <Celesi on={mpirje} ndrysho={setMpirje} etiketa="Mpirje" />
      </View>
      {(rezultati.mpirjeTe || []).length > 0 && <Text style={s.mu}>Te: {rezultati.mpirjeTe.map((id) => u(id).emri).join(', ')}</Text>}
      <Text style={s.hint}>Nesër Lëviz pyet si ishte mëngjesi. Po ishte më keq, seanca e radhës lehtësohet vetë.</Text>
      <Butoni pr style={{ marginTop: 16, paddingVertical: 15 }} disabled={pas === null || (kaCeles && celesi === null)} teksti="Ruaje"
        onPress={() => ruaj({ sek, teDhenat: teDhenatESeances(program, rezultati, { pas, celesi, mpirje }) })} />
      <Butoni style={{ marginTop: 8 }} teksti="Mos e ruaj"
        onPress={() => Alert.alert('Ta hedh këtë seancë pa e ruajtur?', '', [{ text: 'Jo', style: 'cancel' }, { text: 'Hidhe', style: 'destructive', onPress: hidh }])} />
    </ScrollView>
  );
}
