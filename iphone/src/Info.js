// Fleta «i»: forma e saktë e ushtrimit (mokapi 3), si te PC-ja.
import { Text, View } from 'react-native';
import Figura from './Figura';
import { Flete } from './pjeset';
import { N, s, u } from './tema';
import { PAJISJA } from '../../perbashket/modelet.js';

const SEK = /\s*\((\d+(?:[–-]\d+)?\s*s)\)\.?\s*$/;
const H4 = ({ children }) => <Text style={[s.h3, { marginTop: 16 }]}>{children}</Text>;

function Hapi({ t, n }) {
  const m = t.match(SEK);
  return (
    <View style={{ flexDirection: 'row', gap: 8, marginBottom: 6 }}>
      <Text style={{ color: N.ac, fontWeight: '700', width: 18 }}>{n}.</Text>
      <Text style={[s.tx, { flex: 1, lineHeight: 20 }]}>
        {m ? t.slice(0, m.index) : t}
        {m && <Text style={{ color: N.ng, fontWeight: '700' }}>{`  ${m[1]}`}</Text>}
      </Text>
    </View>
  );
}

function Gabimi({ t }) {
  const [g, n] = t.split(' → ');
  return (
    <View style={{ backgroundColor: N.p2, borderRadius: 9, padding: 9, marginBottom: 6 }}>
      <Text style={{ color: N.kuq, fontSize: 13.5 }}>✕ {g}</Text>
      {n && <Text style={{ color: '#9be7c1', fontSize: 13.5, marginTop: 3 }}>→ {n}</Text>}
    </View>
  );
}

export default function Info({ id, mbyll }) {
  const x = id ? u(id) : null;
  const i = x?.info || {};
  return (
    <Flete hapur={!!x} mbyll={mbyll} titulli={x?.emri || ''} lart={60}>
      {x && (
        <>
          <View style={{ alignItems: 'center', backgroundColor: '#12161c', borderRadius: 12, paddingVertical: 10 }}>
            <Figura lloji={x.figura} madhesia={200} />
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
            {[...x.pajisja.map((p) => PAJISJA[p] || p), x.njeanshem && 'çdo anë', x.matja === 'perseritje' && `≈ ${x.tempo} s për përsëritje`].filter(Boolean).map((t) => (
              <Text key={t} style={{ fontSize: 12, color: N.mu, borderWidth: 1, borderColor: N.line, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 }}>{t}</Text>
            ))}
          </View>
          {i.pse && <Text style={[s.tx, { marginTop: 12, lineHeight: 20 }]}><Text style={{ fontWeight: '700' }}>Pse e bën: </Text>{i.pse}</Text>}
          {i.llastiku && (<><H4>Llastiku</H4><Text style={[s.tx, { color: N.verdhe, lineHeight: 20 }]}>{i.llastiku}</Text></>)}
          {i.pozicioni?.length > 0 && (<><H4>Pozicioni</H4>{i.pozicioni.map((t, k) => <Hapi key={t} t={t} n={k + 1} />)}</>)}
          {i.levizja?.length > 0 && (<><H4>Lëvizja</H4>{i.levizja.map((t, k) => <Hapi key={t} t={t} n={k + 1} />)}</>)}
          {i.frymemarrja && (<><H4>Frymëmarrja</H4><Text style={[s.tx, { lineHeight: 20 }]}>{i.frymemarrja}</Text></>)}
          {i.ndjen && (<><H4>Ku ta ndjesh</H4><Text style={[s.tx, { lineHeight: 20 }]}>{i.ndjen}</Text></>)}
          {i.gabimet?.length > 0 && (<><H4>Gabimet → si ndreqen</H4>{i.gabimet.map((t) => <Gabimi key={t} t={t} />)}</>)}
          {i.kontrolli && (<><H4>A po e bëj mirë?</H4><Text style={s.okej}>{i.kontrolli}</Text></>)}
          {i.meLehte && (<><H4>Po të duket shumë e rëndë</H4><Text style={[s.tx, { lineHeight: 20 }]}>{i.meLehte}</Text></>)}
          {i.meVeshtire && (<><H4>Po të duket shumë e lehtë</H4><Text style={[s.tx, { lineHeight: 20 }]}>{i.meVeshtire}</Text></>)}
          {i.shpatulla && <Text style={[s.tx, { marginTop: 14, color: N.sh, lineHeight: 20 }]}><Text style={{ fontWeight: '700' }}>Shpatulla e djathtë: </Text>{i.shpatulla}</Text>}
        </>
      )}
    </Flete>
  );
}
