// Pjesë të vogla të përbashkëta: butoni, rrjeta e dhimbjes 0–10, fleta nga poshtë, çelësi.
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { N, s } from './tema';

export function Butoni({ teksti, onPress, pr = false, disabled = false, style, vogel = false }) {
  return (
    <Pressable onPress={disabled ? undefined : onPress} accessibilityRole="button" accessibilityState={{ disabled }}
      style={({ pressed }) => [s.btn, pr && s.btnPr, vogel && { paddingVertical: 7, paddingHorizontal: 10, borderRadius: 9 }, { opacity: disabled ? 0.45 : pressed ? 0.75 : 1 }, style]}>
      <Text style={[pr ? s.btnPrTx : s.btnTx, vogel && { fontSize: 13 }]}>{teksti}</Text>
    </Pressable>
  );
}

export const ngjyraEDhimbjes = (n) => (n <= 3 ? '#7ee2b0' : n <= 5 ? N.verdhe : N.kuq);

export function RrjetaEDhimbjes({ vlera, ndrysho }) {
  return (
    <View style={{ flexDirection: 'row', gap: 3 }}>
      {Array.from({ length: 11 }, (_, n) => {
        const on = vlera === n;
        return (
          <Pressable key={n} onPress={() => ndrysho(n)} accessibilityRole="button" accessibilityLabel={`Dhimbja ${n}`} accessibilityState={{ selected: on }}
            style={{ flex: 1, paddingVertical: 9, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: on ? N.ac : N.line, backgroundColor: on ? N.ac : N.p2 }}>
            <Text style={{ fontSize: 13, fontWeight: on ? '700' : '500', color: on ? '#1a0d07' : ngjyraEDhimbjes(n) }}>{n}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Segmenti me 2–5 zgjedhje. */
export function Segmenti({ zgjedhjet, vlera, ndrysho }) {
  return (
    <View style={{ flexDirection: 'row', backgroundColor: N.p2, borderColor: N.line, borderWidth: 1, borderRadius: 11, padding: 3 }}>
      {zgjedhjet.map(([k, t]) => (
        <Pressable key={k} onPress={() => ndrysho(k)} style={{ flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center', backgroundColor: vlera === k ? N.ac : 'transparent' }}
          accessibilityRole="button" accessibilityState={{ selected: vlera === k }}>
          <Text style={{ color: vlera === k ? '#1a0d07' : N.mu, fontWeight: vlera === k ? '700' : '500', fontSize: 14 }}>{t}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Fletë nga poshtë (Modal). iPhone-i s'paraqet dot dy fleta njëherësh: hap vetëm një. */
export function Flete({ hapur, mbyll, titulli, children, lart = 90 }) {
  const ins = useSafeAreaInsets();
  return (
    <Modal visible={hapur} transparent animationType="slide" onRequestClose={mbyll}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' }}>
        <Pressable style={{ height: lart }} onPress={mbyll} accessibilityLabel="Mbyll" />
        <View style={{ flex: 1, backgroundColor: N.p1, borderTopLeftRadius: 22, borderTopRightRadius: 22, borderTopWidth: 1, borderColor: N.line }}>
          <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: '#3a414d', alignSelf: 'center', marginTop: 8 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingTop: 10 }}>
            <Text style={[s.h2, { flex: 1 }]}>{titulli}</Text>
            <Pressable onPress={mbyll} hitSlop={12} accessibilityRole="button" accessibilityLabel="Mbyll"><Text style={{ color: N.mu, fontSize: 20 }}>✕</Text></Pressable>
          </View>
          <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 24 + ins.bottom }}>{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export function Celesi({ on, ndrysho, etiketa }) {
  return (
    <Pressable onPress={() => ndrysho(!on)} accessibilityRole="switch" accessibilityState={{ checked: on }} accessibilityLabel={etiketa}
      style={{ width: 46, height: 28, borderRadius: 14, backgroundColor: on ? N.ac : N.line, padding: 3, alignItems: on ? 'flex-end' : 'flex-start' }}>
      <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: on ? '#fff' : '#aab' }} />
    </Pressable>
  );
}

const kufizo = (x, [a, b]) => Math.max(a, Math.min(b, x));
/** − vlera + (iPhone-i s'ka rrëshqitës në React Native pa paketë: hapat janë më të saktë me gisht). */
export function Numri({ vlera, ndrysho, hapi = 1, kufijte = [0, 999], prapa = '', madh = false, shfaq }) {
  const b = (t, d, et) => (
    <Pressable onPress={() => ndrysho(kufizo(vlera + d, kufijte))} hitSlop={6} accessibilityRole="button" accessibilityLabel={et}
      disabled={(d < 0 && vlera <= kufijte[0]) || (d > 0 && vlera >= kufijte[1])}
      style={({ pressed }) => ({ width: madh ? 44 : 30, height: madh ? 40 : 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: N.p2, borderWidth: 1, borderColor: N.line, opacity: pressed ? 0.6 : 1 })}>
      <Text style={{ color: N.tx, fontSize: madh ? 20 : 15 }}>{t}</Text>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: madh ? 12 : 6 }}>
      {b('−', -hapi, 'më pak')}
      <Text style={{ color: N.tx, fontWeight: '700', fontSize: madh ? 24 : 14, minWidth: madh ? 80 : 44, textAlign: 'center', fontVariant: ['tabular-nums'] }}>{shfaq ? shfaq(vlera) : `${vlera}${prapa}`}</Text>
      {b('+', hapi, 'më shumë')}
    </View>
  );
}

/** Rresht me etiketë majtas dhe kontroll djathtas (si `.tg` te PC-ja). */
export function Rreshti({ etiketa, children, onPress }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderColor: N.line, gap: 10 }}>
      <Text style={[s.tx, { flex: 1 }]}>{etiketa}</Text>
      {children}
    </Pressable>
  );
}

export function Cipi({ teksti, on, onPress }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }}
      style={{ paddingVertical: 7, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: on ? N.ac : N.line, backgroundColor: on ? N.acs : N.p2 }}>
      <Text style={{ color: on ? N.tx : N.mu, fontSize: 13 }}>{teksti}</Text>
    </Pressable>
  );
}

export function Ii({ onPress }) {
  return (
    <Pressable onPress={onPress} hitSlop={8} style={s.ii} accessibilityRole="button" accessibilityLabel="Forma e ushtrimit">
      <Text style={s.iiTx}>i</Text>
    </Pressable>
  );
}
