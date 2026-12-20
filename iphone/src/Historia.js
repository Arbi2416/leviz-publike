// «Historia» (mokapi 2, J): ditët e stërvitjes, minutat për javë dhe seancat.
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { N, s, koha } from './tema';
import { permbledhja, ditetEMuajit, minutatPerJave } from '../../perbashket/historia.js';
import { MUAJT, DITET_KALENDAR, ditaEJaves, ditaShkurt } from '../../perbashket/datat.js';
import { FOKUSET, NIVELET } from '../../perbashket/modelet.js';

const emriIFokusit = (f) => (f === 'shpatulla' ? 'Shpatulla e djathtë' : FOKUSET[f] || f);

export default function Historia({ seancat }) {
  const ins = useSafeAreaInsets();
  const sot = Date.now();
  const d = new Date(sot);
  const [muaji, setMuaji] = useState({ viti: d.getFullYear(), muaji: d.getMonth() + 1 });
  const p = permbledhja(seancat, sot);
  const ditet = ditetEMuajit(seancat, muaji.viti, muaji.muaji);
  const javet = minutatPerJave(seancat, sot, 12);
  const maks = Math.max(30, ...javet.map((j) => j.minuta));
  const bosh = ditaEJaves(new Date(muaji.viti, muaji.muaji - 1, 1));
  const neMuaj = new Date(muaji.viti, muaji.muaji, 0).getDate();
  const levizMuajin = (n) => setMuaji((m) => { const x = new Date(m.viti, m.muaji - 1 + n, 1); return { viti: x.getFullYear(), muaji: x.getMonth() + 1 }; });
  const eshteSot = (dita) => muaji.viti === d.getFullYear() && muaji.muaji === d.getMonth() + 1 && dita === d.getDate();
  const qelizat = [...Array.from({ length: bosh }, () => null), ...Array.from({ length: neMuaj }, (_, k) => k + 1)];

  return (
    <ScrollView style={s.ekrani} contentContainerStyle={{ padding: 18, paddingTop: ins.top + 8, paddingBottom: 30 }}>
      <Text style={s.titulli}>Historia</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[[`${p.java.seanca}`, `seanca këtë javë · ${p.java.minuta} min`], [`${Math.floor(p.muaji.minuta / 60)}:${String(p.muaji.minuta % 60).padStart(2, '0')}`, `orë:min në ${MUAJT[d.getMonth()]}`], [`${p.javetRresht}`, 'javë rresht me ≥ 3']].map(([v, t]) => (
          <View key={t} style={[s.karta, { flex: 1, padding: 10 }]}>
            <Text style={{ color: N.tx, fontSize: 22, fontWeight: '700' }}>{v}</Text>
            <Text style={[s.mu, { fontSize: 11.5 }]}>{t}</Text>
          </View>
        ))}
      </View>

      <View style={[s.karta, { marginTop: 12 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <Pressable onPress={() => levizMuajin(-1)} hitSlop={12} accessibilityLabel="Muaji i kaluar"><Text style={{ color: N.tx, fontSize: 22, paddingHorizontal: 8 }}>‹</Text></Pressable>
          <Text style={[s.h2, { flex: 1, textAlign: 'center', fontSize: 17 }]}>{MUAJT[muaji.muaji - 1]} {muaji.viti}</Text>
          <Pressable onPress={() => levizMuajin(1)} hitSlop={12} accessibilityLabel="Muaji tjetër"><Text style={{ color: N.tx, fontSize: 22, paddingHorizontal: 8 }}>›</Text></Pressable>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {DITET_KALENDAR.map((x) => <Text key={x} style={{ width: `${100 / 7}%`, textAlign: 'center', color: N.mu2, fontSize: 11, marginBottom: 4 }}>{x}</Text>)}
          {qelizat.map((dita, k) => {
            const x = dita ? ditet[dita] : null;
            return (
              <View key={k} style={{ width: `${100 / 7}%`, aspectRatio: 1, padding: 2 }}>
                {dita && (
                  <View style={{ flex: 1, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: x ? N.acs : 'transparent', borderWidth: eshteSot(dita) ? 1 : 0, borderColor: N.ac }}>
                    <Text style={{ color: x ? N.tx : N.mu, fontSize: 13 }}>{dita}</Text>
                    {x && <Text style={{ color: N.ac, fontSize: 9.5, fontWeight: '700' }}>{x.minuta}′</Text>}
                    {x?.shpatulla && <View style={{ position: 'absolute', top: 3, right: 4, width: 5, height: 5, borderRadius: 3, backgroundColor: N.sh }} />}
                  </View>
                )}
              </View>
            );
          })}
        </View>
        <Text style={[s.mu, { marginTop: 4, fontSize: 11.5 }]}><Text style={{ color: N.sh }}>●</Text> shpatulla</Text>
      </View>

      <Text style={s.h3}>Minutat për javë</Text>
      <View style={[s.karta, { flexDirection: 'row', alignItems: 'flex-end', height: 140, gap: 4 }]}>
        {javet.map((j) => (
          <View key={j.fillimi} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
            <Text style={{ color: N.mu, fontSize: 9 }}>{j.minuta || ''}</Text>
            <View style={{ width: '70%', height: `${(j.minuta / maks) * 70}%`, backgroundColor: N.ac, borderRadius: 3, minHeight: j.minuta ? 2 : 0 }} />
            <Text style={{ color: N.mu2, fontSize: 9, marginTop: 2 }}>{Number(j.fillimi.slice(8))}</Text>
          </View>
        ))}
      </View>

      <Text style={s.h3}>Seancat</Text>
      {seancat.length === 0 && <Text style={s.mu}>Ende asnjë seancë. E para ruhet këtu kur mbaron.</Text>}
      {seancat.slice(0, 60).map((x) => (
        <View key={x.id} style={s.rresht}>
          <Text style={[s.mu, { width: 62 }]}>{ditaShkurt(x.kur)}</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.tx}>{emriIFokusit(x.fokusi)}{x.niveli ? ` · ${NIVELET[x.niveli]?.emri || ''}` : ''}{x.shpatulla && x.teDhenat ? ` · Faza ${x.teDhenat.faza}` : ''}</Text>
            <Text style={s.mu}>{x.ushtrimet.length} ushtrime{x.shpatulla && Number.isInteger(x.teDhenat?.dhimbjaMax) ? ` · dhimbja deri ${x.teDhenat.dhimbjaMax}` : ''}{x.mbaroi ? '' : ' · e pambaruar'}</Text>
          </View>
          <Text style={[s.tx, { fontVariant: ['tabular-nums'] }]}>{koha(x.kohezgjatja)}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
