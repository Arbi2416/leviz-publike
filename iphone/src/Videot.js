// «Videot» te iPhone-i (mokapi 1 D / 5, hapi 6c): videot nga Files › Lëviz › Videot, lexuar në vend.
// Secila: → ushtrim i ri, → ushtrim i bibliotekës (videoja zë vendin e figurës), ose → copa.
// Rregullat janë te perbashket/videot.js, të njëjtat si te PC-ja.
import { useMemo, useRef, useState } from 'react';
import { ActionSheetIOS, Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import VideoLoop from './Video';
import { Butoni, Celesi, Cipi, Flete, Numri, Rreshti, Segmenti } from './pjeset';
import { N, s } from './tema';
import { ruajVideon, hiqVideon } from './baza';
import { BIBLIOTEKA } from '../../perbashket/biblioteka/index.js';
import { MODELET } from '../../perbashket/modelet.js';
import { teDhenatERe, ushtrimIRi, pastroTeDhenat, copatNgaKufijte, pershkrimiILidhjes, MODELET_E_LEJUARA } from '../../perbashket/videot.js';

const IDTE = new Set(BIBLIOTEKA.map((x) => x.id));
const EMRI = Object.fromEntries(BIBLIOTEKA.map((x) => [x.id, x.emri]));
const TE_BIBLIOTEKES = BIBLIOTEKA.filter((x) => x.lloji !== 'ngrohje').sort((a, b) => a.emri.localeCompare(b.emri));
const SHPEJTESITE = [0.5, 0.75, 1, 1.25, 1.5];
const madhesia = (b) => (b >= 1e9 ? `${(b / 1e9).toFixed(1).replace('.', ',')} GB` : b >= 1e6 ? `${Math.round(b / 1e6)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);
const sek = (t) => { const x = Math.max(0, Math.round(t)); return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`; };
const paTheksa = (t) => t.toLowerCase().replaceAll('ë', 'e').replaceAll('ç', 'c');
const fushe = { backgroundColor: N.p2, borderColor: N.line, borderWidth: 1, borderRadius: 10, padding: 10, color: N.tx, fontSize: 15 };

function UshtrimiIm({ x, ndrysho, kompakt = false }) {
  const zgjidhModelin = () => ActionSheetIOS.showActionSheetWithOptions(
    { title: 'Lloji i lëvizjes', message: 'Gjeneratori e vendos aty ku duhet.', options: [...MODELET_E_LEJUARA.map((m) => MODELET[m].emri), 'Anulo'], cancelButtonIndex: MODELET_E_LEJUARA.length },
    (i) => { if (i < MODELET_E_LEJUARA.length) ndrysho({ modeli: MODELET_E_LEJUARA[i] }); },
  );
  return (
    <View>
      <TextInput value={x.emri} maxLength={60} onChangeText={(t) => ndrysho({ emri: t })} style={fushe} accessibilityLabel="Emri i ushtrimit" />
      <Rreshti etiketa="Lloji i lëvizjes" onPress={zgjidhModelin}><Text style={s.mu}>{MODELET[x.modeli]?.emri} ›</Text></Rreshti>
      <Rreshti etiketa="Matja"><Segmenti zgjedhjet={[['perseritje', 'përsëritje'], ['kohe', 'kohë']]} vlera={x.matja} ndrysho={(m) => ndrysho({ matja: m })} /></Rreshti>
      {!kompakt && (
        <>
          <Rreshti etiketa="Shkalla (1–10)"><Numri vlera={x.shkalla} kufijte={[1, 10]} ndrysho={(v) => ndrysho({ shkalla: v })} /></Rreshti>
          <Rreshti etiketa="Me një anë (çdo anë veç)"><Celesi on={x.njeanshem} etiketa="Me një anë" ndrysho={(v) => ndrysho({ njeanshem: v })} /></Rreshti>
          <Rreshti etiketa="Ka kërcim (s'del te «Pallat»)"><Celesi on={x.kercim} etiketa="Kërcim" ndrysho={(v) => ndrysho({ kercim: v })} /></Rreshti>
          <Rreshti etiketa="E rëndon shpatullën (vetëm nga Faza 3)"><Celesi on={x.shpatulla} etiketa="Shpatulla" ndrysho={(v) => ndrysho({ shpatulla: v })} /></Rreshti>
        </>
      )}
    </View>
  );
}

function Redaktori({ v, mbyll, rilexo }) {
  const [d, setD] = useState(() => v.teDhenat || teDhenatERe(v.kohezgjatja));
  const [emri, setEmri] = useState(v.emri);
  const [kerko, setKerko] = useState('');
  const [prerjet, setPrerjet] = useState(() => (d.lidhja?.lloji === 'copa' ? d.lidhja.copat.slice(1).map((c) => c.fillimi) : []));
  const koha = useRef(0);
  const [kohezgjatja, setKohezgjatja] = useState(v.kohezgjatja || 0);
  const [, setTik] = useState(0);
  const ndrysho = (ndr) => setD((x) => ({ ...x, ...ndr }));
  const K = kohezgjatja || d.fundi || 0;

  const lidhja = d.lidhja?.lloji || 'asnje';
  const vendosLidhjen = (l) => {
    if (l === 'asnje') ndrysho({ lidhja: null });
    else if (l === 'ri') ndrysho({ lidhja: { lloji: 'ri', ushtrimi: d.lidhja?.ushtrimi || ushtrimIRi(emri.slice(0, 60)) } });
    else if (l === 'biblioteka') ndrysho({ lidhja: { lloji: 'biblioteka', id: d.lidhja?.id || null } });
    else ndrysho({ lidhja: { lloji: 'copa', copat: copatNgaKufijte(prerjet, K, d.lidhja?.copat || []) } });
  };
  const copat = lidhja === 'copa' ? copatNgaKufijte(prerjet, K, d.lidhja.copat) : [];
  const ndryshoCopen = (k, ndr) => ndrysho({ lidhja: { lloji: 'copa', copat: copat.map((c, j) => (j === k ? { ...c, ...ndr } : c)) } });
  const prit = () => { const t = Math.round(koha.current * 10) / 10; if (t > 0.5 && t < K - 0.5) { const p = [...new Set([...prerjet, t])].sort((a, b) => a - b); setPrerjet(p); ndrysho({ lidhja: { lloji: 'copa', copat: copatNgaKufijte(p, K, copat) } }); } };

  const zgjedhjetEBibliotekes = useMemo(() => {
    const q = paTheksa(kerko.trim());
    return q ? TE_BIBLIOTEKES.filter((x) => paTheksa(x.emri).includes(q)).slice(0, 30) : [];
  }, [kerko]);

  const ruaj = () => {
    const teDhenat = pastroTeDhenat(lidhja === 'copa' ? { ...d, lidhja: { lloji: 'copa', copat } } : d, K, IDTE);
    ruajVideon(v.uuid, { emri, kohezgjatja: K, teDhenat });
    rilexo();
    mbyll();
  };

  return (
    <Flete hapur mbyll={mbyll} titulli={emri || 'Videoja'} lart={40}>
      <View style={{ height: 230, borderRadius: 12, overflow: 'hidden', backgroundColor: '#0d1014' }}>
        <VideoLoop v={{ uuid: v.uuid, fillimi: 0, fundi: 0, shpejtesia: d.shpejtesia, pasqyre: d.pasqyre, paZe: d.paZe, perserit: true }} luan={false} kontrolle style={{ flex: 1 }}
          ngaKoha={(t, k) => { koha.current = t; if (k && Math.abs(k - kohezgjatja) > 0.2) setKohezgjatja(k); }} />
      </View>
      <TextInput value={emri} maxLength={120} onChangeText={setEmri} style={[fushe, { marginTop: 10 }]} accessibilityLabel="Emri i videos" />
      <Text style={s.h3}>Pjesa që luhet · {sek(d.fillimi)} – {sek(d.fundi || K)}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Butoni vogel style={{ flex: 1 }} teksti="⇤ Fillimi këtu" onPress={() => { ndrysho({ fillimi: Math.round(koha.current * 10) / 10 }); setTik((n) => n + 1); }} />
        <Butoni vogel style={{ flex: 1 }} teksti="Fundi këtu ⇥" onPress={() => { ndrysho({ fundi: Math.round(koha.current * 10) / 10 }); setTik((n) => n + 1); }} />
      </View>
      <Text style={[s.mu, { marginTop: 4 }]}>Ndale videon aty ku do (me shiritin e saj), pastaj shtyp butonin.</Text>
      <Text style={s.h3}>Shpejtësia</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {SHPEJTESITE.map((x) => <Cipi key={x} teksti={`${String(x).replace('.', ',')}×`} on={d.shpejtesia === x} onPress={() => ndrysho({ shpejtesia: x })} />)}
      </View>
      <Rreshti etiketa="Në pasqyrë"><Celesi on={d.pasqyre} etiketa="Pasqyrë" ndrysho={(x) => ndrysho({ pasqyre: x })} /></Rreshti>
      <Rreshti etiketa="Me zë"><Celesi on={d.paZe === false} etiketa="Zëri" ndrysho={(x) => ndrysho({ paZe: !x })} /></Rreshti>
      <Rreshti etiketa="Në përsëritje"><Celesi on={d.perserit !== false} etiketa="Përsëritje" ndrysho={(x) => ndrysho({ perserit: x })} /></Rreshti>

      <Text style={s.h3}>Çfarë është kjo video?</Text>
      <Segmenti zgjedhjet={[['asnje', 'Asgjë'], ['ri', 'Ushtrim i ri'], ['biblioteka', 'Biblioteka'], ['copa', 'Copa']]} vlera={lidhja} ndrysho={vendosLidhjen} />
      <View style={{ height: 8 }} />
      {lidhja === 'ri' && <UshtrimiIm x={d.lidhja.ushtrimi} ndrysho={(ndr) => ndrysho({ lidhja: { lloji: 'ri', ushtrimi: { ...d.lidhja.ushtrimi, ...ndr } } })} />}
      {lidhja === 'biblioteka' && (
        <>
          <Text style={s.mu}>{d.lidhja.id ? `→ ${EMRI[d.lidhja.id]}: videoja luan në vend të figurës.` : 'Zgjidh ushtrimin që tregon kjo video.'}</Text>
          <TextInput value={kerko} onChangeText={setKerko} placeholder="Kërko ushtrimin…" placeholderTextColor={N.mu2} style={[fushe, { marginTop: 8 }]} />
          {zgjedhjetEBibliotekes.map((x) => (
            <Pressable key={x.id} onPress={() => { ndrysho({ lidhja: { lloji: 'biblioteka', id: x.id } }); setKerko(''); }} style={s.rresht}>
              <Text style={[s.tx, { flex: 1 }]}>{x.emri}</Text>{d.lidhja.id === x.id && <Text style={{ color: N.ac }}>✓</Text>}
            </Pressable>
          ))}
        </>
      )}
      {lidhja === 'copa' && (
        <>
          <Butoni teksti="✂ Prije këtu" onPress={prit} />
          <Text style={[s.mu, { marginTop: 4 }]}>Ndale videon te kufiri mes dy ushtrimeve dhe shtyp «Prije këtu». Çdo copë bëhet ushtrim më vete.</Text>
          {copat.map((c, k) => (
            <View key={`${c.fillimi}`} style={{ backgroundColor: N.p2, borderRadius: 10, padding: 8, marginTop: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                <Text style={[s.mu, { flex: 1 }]}>Copa {k + 1} · {sek(c.fillimi)} – {sek(c.fundi)}</Text>
                {k > 0 && <Pressable onPress={() => { const p = prerjet.filter((t) => Math.abs(t - c.fillimi) > 0.05); setPrerjet(p); ndrysho({ lidhja: { lloji: 'copa', copat: copatNgaKufijte(p, K, copat) } }); }} hitSlop={8}><Text style={{ color: N.mu }}>bashkoje me të mëparshmen ✕</Text></Pressable>}
              </View>
              <UshtrimiIm kompakt x={c} ndrysho={(ndr) => ndryshoCopen(k, ndr)} />
            </View>
          ))}
        </>
      )}
      <Butoni pr style={{ marginTop: 16, paddingVertical: 15 }} teksti="Ruaje" onPress={ruaj} />
      <Butoni style={{ marginTop: 8 }} teksti="Hiqe nga lista"
        onPress={() => Alert.alert('Ta heq nga lista?', 'Skedari mbetet te Files. Lidhjet e tij harrohen.', [{ text: 'Jo', style: 'cancel' }, { text: 'Hiqe', style: 'destructive', onPress: () => { hiqVideon(v.uuid); rilexo(); mbyll(); } }])} />
    </Flete>
  );
}

export default function Videot({ videot, rilexo, ndertoMeVideot, duke }) {
  const ins = useSafeAreaInsets();
  const [hapur, setHapur] = useState(null);
  const teLidhura = videot.filter((v) => !v.mungon && v.teDhenat?.lidhja).length;
  return (
    <View style={s.ekrani}>
      <ScrollView contentContainerStyle={{ padding: 18, paddingTop: ins.top + 8, paddingBottom: 30 }}>
        <Text style={s.titulli}>Videot</Text>
        <View style={s.karta}>
          <Text style={[s.tx, { color: N.mu, lineHeight: 20 }]}>
            Vendosi videot te <Text style={{ color: N.tx, fontWeight: '600' }}>Files › Në iPhone › Lëviz › Videot</Text> (nga Fotot: Ndaj › Ruaje te Skedarët). Lexohen aty ku janë, s'kopjohen. Videot s'kalojnë me sinkronizimin.
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            <Butoni style={{ flex: 1 }} teksti={duke ? 'Po kërkoj…' : '↻ Kërko video të reja'} disabled={duke} onPress={rilexo} />
          </View>
        </View>
        {videot.length === 0 && <Text style={[s.mu, { marginTop: 12 }]}>Ende asnjë video te dosja.</Text>}
        {videot.map((v) => (
          <Pressable key={v.uuid} onPress={() => (v.mungon ? Alert.alert('Skedari mungon', `«${v.skedari}» s'është më te dosja Videot. Ktheje aty me të njëjtin emër, ose hiqe nga lista.`, [{ text: 'Mirë' }, { text: 'Hiqe nga lista', style: 'destructive', onPress: () => { hiqVideon(v.uuid); rilexo(); } }]) : setHapur(v))}
            style={[s.rresht, { padding: 12, marginTop: 6, opacity: v.mungon ? 0.5 : 1 }]} accessibilityRole="button">
            <Text style={{ fontSize: 20, color: N.ac }}>▶</Text>
            <View style={{ flex: 1 }}>
              <Text style={[s.tx, { fontWeight: '600' }]} numberOfLines={1}>{v.emri}</Text>
              <Text style={s.mu} numberOfLines={1}>{v.mungon ? 'mungon te dosja' : pershkrimiILidhjes(v.teDhenat, (id) => EMRI[id] || id)} · {madhesia(v.madhesia)}{v.kohezgjatja ? ` · ${sek(v.kohezgjatja)}` : ''}</Text>
            </View>
            <Text style={{ color: N.mu }}>›</Text>
          </Pressable>
        ))}
        {teLidhura > 0 && <Butoni pr style={{ marginTop: 14 }} teksti="Ndërto program mbi videot e mia" onPress={ndertoMeVideot} />}
      </ScrollView>
      {hapur && <Redaktori key={hapur.uuid} v={hapur} mbyll={() => setHapur(null)} rilexo={rilexo} />}
    </View>
  );
}
