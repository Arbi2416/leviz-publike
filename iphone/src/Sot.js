// «Sot» (mokapi 1 E / 2 J): programi i ditës lart, zgjedhjet në një fletë («Ndrysho»), Fillo poshtë.
// Rregullat janë te perbashket/pamja.js: të njëjtat si te PC-ja.
import { useState } from 'react';
import { ActionSheetIOS, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Figura from './Figura';
import ListaEProgramit, { ShiritiIKohes } from './ListaEProgramit';
import { Butoni, Celesi, Cipi, Flete, Numri, Rreshti, Segmenti } from './pjeset';
import { N, s, koha } from './tema';
import {
  FOKUSET_E_EKRANIT, FORMATET_SIPAS_FOKUSIT, FORMATET_EMRAT, FAZAT_E_KUFIRIT, shenimiINivelit, tekstiIHequrave,
  emriIFokusit, emriINivelit, pershkrimiIPunes,
} from '../../perbashket/pamja.js';
import { PAJISJA } from '../../perbashket/modelet.js';

const STATIKE = { kembet: 1, krahet: 1, 'gjoksi-shpina': 0.9, barku: 1, mix: 1, kardio: 1, funksional: 0.5, levizshmeri: 1 };

export function zgjidhFazenEKufirit(vlera, ndrysho) {
  ActionSheetIOS.showActionSheetWithOptions(
    { title: 'Kufiri i shpatullës së djathtë', options: [...FAZAT_E_KUFIRIT.map(([k, t]) => `${k === vlera ? '✓ ' : ''}${t}`), 'Anulo'], cancelButtonIndex: FAZAT_E_KUFIRIT.length },
    (i) => { if (i < FAZAT_E_KUFIRIT.length) ndrysho(FAZAT_E_KUFIRIT[i][0]); },
  );
}
export const emriIKufirit = (v) => (FAZAT_E_KUFIRIT.find(([k]) => k === v) || FAZAT_E_KUFIRIT[4])[1];

function Zgjedhjet({ hapur, mbyll, zgjedhjet, nderto }) {
  const [z, setZ] = useState(zgjedhjet);
  const [pajisjaHapur, setPajisjaHapur] = useState(false);
  const vendos = (k, v) => setZ((x) => {
    const r = { ...x, [k]: v };
    if (k === 'fokusi' && !FORMATET_SIPAS_FOKUSIT(v).includes(r.formati)) r.formati = 'auto';
    return r;
  });
  const P = Object.keys(PAJISJA);
  return (
    <Flete hapur={hapur} mbyll={mbyll} titulli="Çfarë do të punosh sot?" lart={50}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {FOKUSET_E_EKRANIT.map(([k, emri, fig]) => {
          const on = z.fokusi === k;
          return (
            <Pressable key={k} onPress={() => vendos('fokusi', k)} accessibilityRole="button" accessibilityState={{ selected: on }}
              style={{ width: '23.5%', alignItems: 'center', paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: on ? N.ac : N.line, backgroundColor: on ? N.acs : N.p2 }}>
              <Figura lloji={fig} madhesia={38} statike={STATIKE[k]} />
              <Text style={{ fontSize: 11, color: on ? N.tx : N.mu, textAlign: 'center' }} numberOfLines={2}>{emri}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={s.h3}>Vështirësia</Text>
      <Segmenti zgjedhjet={[1, 2, 3, 4, 5].map((n) => [n, String(n)])} vlera={z.niveli} ndrysho={(n) => vendos('niveli', n)} />
      <Text style={[s.mu, { marginTop: 6 }]}><Text style={{ color: N.tx, fontWeight: '700' }}>{emriINivelit(z.niveli)}</Text> · {shenimiINivelit(z.niveli)}</Text>
      <Text style={s.h3}>Minutat</Text>
      <Numri madh vlera={z.minutat} hapi={5} kufijte={[5, 60]} prapa=" min" ndrysho={(v) => vendos('minutat', v)} />
      <Text style={s.h3}>Formati</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {FORMATET_SIPAS_FOKUSIT(z.fokusi).map((f) => <Cipi key={f} teksti={FORMATET_EMRAT[f]} on={z.formati === f} onPress={() => vendos('formati', f)} />)}
      </View>
      <Text style={s.h3}>Kufijtë</Text>
      <Rreshti etiketa="Pallat (pa kërcime, as litar)"><Celesi on={z.pallat} ndrysho={(v) => vendos('pallat', v)} etiketa="Pallat" /></Rreshti>
      <Rreshti etiketa="Shpatulla e djathtë" onPress={() => zgjidhFazenEKufirit(z.shpatulla, (v) => vendos('shpatulla', v))}>
        <Text style={s.mu}>{emriIKufirit(z.shpatulla)} ›</Text>
      </Rreshti>
      <Rreshti etiketa="Pajisja" onPress={() => setPajisjaHapur((v) => !v)}>
        <Text style={s.mu}>{z.pajisja.length === 0 ? 'asgjë' : z.pajisja.length === P.length ? 'të gjitha' : `${z.pajisja.length} nga ${P.length}`} {pajisjaHapur ? '▾' : '›'}</Text>
      </Rreshti>
      {pajisjaHapur && P.map((k) => (
        <Rreshti key={k} etiketa={`   ${PAJISJA[k]}`}>
          <Celesi on={z.pajisja.includes(k)} etiketa={PAJISJA[k]} ndrysho={(on) => vendos('pajisja', on ? [...z.pajisja, k] : z.pajisja.filter((p) => p !== k))} />
        </Rreshti>
      ))}
      <Rreshti etiketa="Ngrohja dhe shtrirja"><Celesi on={z.ngrohjaShtrirja} ndrysho={(v) => vendos('ngrohjaShtrirja', v)} etiketa="Ngrohja dhe shtrirja" /></Rreshti>
      <Butoni pr style={{ marginTop: 16, paddingVertical: 15 }} teksti="Ndërto programin" onPress={() => nderto(z)} />
    </Flete>
  );
}

export default function Sot({ zgjedhjet, ndryshoZgjedhjet, program, ndertoRi, vendosProgram, fillo, info, mesazhi, ruajTeTeMite, hapCilesimet }) {
  const ins = useSafeAreaInsets();
  const [hapur, setHapur] = useState(false);
  const [celesi, setCelesi] = useState(0); // fleta rihapet me zgjedhjet e ruajtura
  const hequr = tekstiIHequrave(program);
  const permbledhja = `${emriIFokusit(zgjedhjet.fokusi)} · ${zgjedhjet.minutat} min · ${FORMATET_EMRAT[zgjedhjet.formati]}${zgjedhjet.pallat ? ' · Pallat' : ''}${zgjedhjet.shpatulla ? ` · shpatulla F${zgjedhjet.shpatulla}` : ''}`;

  return (
    <View style={s.ekrani}>
      <ScrollView contentContainerStyle={{ padding: 18, paddingTop: ins.top + 8, paddingBottom: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={[s.titulli, { flex: 1 }]}>Sot</Text>
          <Pressable onPress={hapCilesimet} hitSlop={10} accessibilityLabel="Cilësimet"><Text style={{ color: N.mu, fontSize: 22 }}>⚙</Text></Pressable>
        </View>
        <Pressable onPress={() => { setCelesi((k) => k + 1); setHapur(true); }} style={[s.karta, { flexDirection: 'row', alignItems: 'center', gap: 10 }]} accessibilityRole="button">
          <View style={{ flex: 1 }}>
            <Text style={s.mu}>Zgjedhjet</Text>
            <Text style={[s.tx, { marginTop: 2 }]}>{permbledhja}</Text>
          </View>
          <Text style={{ color: N.ac, fontWeight: '600' }}>Ndrysho ›</Text>
        </Pressable>

        <View style={[s.karta, { marginTop: 10 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Text style={s.h2}>{emriIFokusit(program.fokusi)} · {emriINivelit(program.niveli)}</Text>
              <Text style={s.mu}>{pershkrimiIPunes(program)}</Text>
            </View>
            <Text style={{ color: N.tx, fontSize: 24, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{koha(program.gjithsej)}</Text>
          </View>
          <ShiritiIKohes program={program} />
          <ListaEProgramit program={program} info={info} vendosProgram={vendosProgram} opsionet={{ pajisja: zgjedhjet.pajisja }} />
          {(hequr || mesazhi) ? <Text style={s.hint}>{[mesazhi, hequr].filter(Boolean).join(' ')}</Text> : null}
        </View>
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 18, paddingVertical: 10, borderTopWidth: 1, borderColor: N.line, backgroundColor: N.app }}>
        <Butoni pr style={{ flex: 1 }} teksti="▶ Fillo" onPress={fillo} />
        <Butoni teksti="🎲" onPress={() => ndertoRi(zgjedhjet)} />
        {['rrathe', 'seri'].includes(program.formati) && <Butoni teksti="☆" onPress={ruajTeTeMite} />}
      </View>
      <Zgjedhjet key={celesi} hapur={hapur} mbyll={() => setHapur(false)} zgjedhjet={zgjedhjet}
        nderto={(z) => { setHapur(false); ndryshoZgjedhjet(z); ndertoRi(z); }} />
    </View>
  );
}
