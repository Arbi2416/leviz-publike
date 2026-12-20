// ⚙ Cilësimet (mokapi 5, K6): pesha dhe «Kompjuteri» (lidhja me QR, «Sinkronizo tani», «Harroje»).
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Butoni, Celesi, Flete, Numri, Rreshti } from './pjeset';
import { N, s } from './tema';
import { kompjuteriILidhur, sinkronizimiIFundit, sinkronizoTani, harroje } from './sinkronizimiIIphoneit';
import { gabimiNeFjale } from '../../perbashket/klienti.js';
import { ditaShkurt, dataEPlote, kohaEDites } from '../../perbashket/datat.js';

const CFARE_KALON = [
  ['Seancat dhe historia', 'shtohen, s\'fshihen'],
  ['Shpatulla: faza', 'i fundit fiton'],
  ['Programet e mia', 'i ndryshuari i fundit'],
  ['Zgjedhjet, progresioni, pesha', 'i fundit fiton'],
  ['Videot', 'jo'],
];

export default function Cilesimet({ hapur, mbyll, pesha, vendosPeshen, pasSinkronizimit }) {
  const [, setTik] = useState(0);
  const [duke, setDuke] = useState(false);
  const [mesazhi, setMesazhi] = useState(null);
  const k = hapur ? kompjuteriILidhur() : null;
  const f = hapur ? sinkronizimiIFundit() : null;

  const sinkronizo = async () => {
    setDuke(true); setMesazhi(null);
    try {
      const r = await sinkronizoTani();
      if (r.ok) { setMesazhi({ ok: true, t: r.permbledhja }); pasSinkronizimit(); }
      else setMesazhi({ ok: false, t: gabimiNeFjale(r.gabim) });
    } catch (e) {
      setMesazhi({ ok: false, t: gabimiNeFjale(e?.message) });
    } finally { setDuke(false); }
  };

  return (
    <Flete hapur={hapur} mbyll={mbyll} titulli="Cilësimet" lart={70}>
      <Text style={[s.h3, { marginTop: 0 }]}>Pesha</Text>
      <Rreshti etiketa="Vlerëso kaloritë (duhet pesha)">
        <Celesi on={pesha != null} etiketa="Pesha" ndrysho={(on) => vendosPeshen(on ? 75 : null)} />
      </Rreshti>
      {pesha != null && <Rreshti etiketa="Pesha ime"><Numri vlera={pesha} kufijte={[30, 250]} prapa=" kg" ndrysho={vendosPeshen} /></Rreshti>}
      <Text style={s.mu}>Të dhënat rrinë vetëm te ky iPhone dhe te kompjuteri yt.</Text>

      <Text style={s.h3}>Kompjuteri</Text>
      {k ? (
        <View style={s.karta}>
          <Text style={s.tx}>I lidhur që nga {dataEPlote(k.lidhur || Date.now())}</Text>
          <Text style={s.mu}>Wi-Fi i shtëpisë · i fshehtëzuar (AES-256-GCM)</Text>
          <Butoni pr style={{ marginTop: 12 }} disabled={duke} teksti={duke ? 'Po sinkronizoj…' : '⇄ Sinkronizo tani'} onPress={sinkronizo} />
          {mesazhi && <Text style={mesazhi.ok ? s.okej : s.kuq}>{mesazhi.t}</Text>}
          {f && !mesazhi && <Text style={[s.mu, { marginTop: 8 }]}>E fundit: {ditaShkurt(f.kur)} {kohaEDites(f.kur)} · {f.permbledhja}</Text>}
          <Butoni style={{ marginTop: 10 }} teksti="Harroje kompjuterin"
            onPress={() => Alert.alert('Ta harroj kompjuterin?', 'Seancat mbeten. Për t\'u lidhur sërish duhet kodi QR.', [{ text: 'Jo', style: 'cancel' }, { text: 'Harroje', style: 'destructive', onPress: () => { harroje(); setTik((n) => n + 1); } }])} />
        </View>
      ) : (
        <View style={s.karta}>
          <Text style={[s.tx, { lineHeight: 21 }]}>Te PC-ja: <Text style={{ fontWeight: '700' }}>iPhone-i › Lidhu</Text>. Skano kodin me <Text style={{ fontWeight: '700' }}>Kamerën</Text> e iPhone-it dhe prek «Hap në Lëviz».</Text>
          <Text style={[s.mu, { marginTop: 6 }]}>Të dy në të njëjtin Wi-Fi. Kodi vlen 2 minuta. iPhone-i mund të pyesë për «rrjetin lokal»: lejoje.</Text>
        </View>
      )}
      <Text style={s.h3}>Çfarë kalon</Text>
      {CFARE_KALON.map(([a, b]) => <Rreshti key={a} etiketa={a}><Text style={s.mu}>{b}</Text></Rreshti>)}
      <Text style={[s.mu, { marginTop: 8 }]}>Sinkronizimi nis vetëm kur shtyp «Sinkronizo tani».</Text>
      <Text style={[s.mu, { marginTop: 16, color: N.mu2 }]}>Lëviz s'bën diagnozë. Për dhimbje që s'ikën, fol me mjekun ose fizioterapistin.</Text>
    </Flete>
  );
}
