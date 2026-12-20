// Programi i ndërtuar si listë (si djathtas te «Sot» i PC-së): shiriti i kohës, ngrohja, puna, shtrirja.
// Te çdo ushtrim pune: «i» dhe «⋯» (Ndërro / Më lehtë / Më vështirë, si fletë veprimesh e iOS-it).
import { ActionSheetIOS, Pressable, Text, View } from 'react-native';
import Figura from './Figura';
import { Ii } from './pjeset';
import { N, s, u, koha } from './tema';
import {
  pershkrimiIPunes, rreshtatEPunes, shumaEPjeses, unike, emratEMuskujve, sasiaERreshtit, sasiaNeBllok, tekstiIBllokut,
  nderro, meLehte, meVeshtire,
} from '../../perbashket/pamja.js';

const NGJ = { ngrohja: N.ng, shtrirja: N.sh };

export function ShiritiIKohes({ program }) {
  const ng = shumaEPjeses(program, 'ngrohja');
  const sh = shumaEPjeses(program, 'shtrirja');
  const pune = program.hapat.filter((h) => h.pjesa === 'puna' && h.lloji !== 'pushim').reduce((a, h) => a + h.sek, 0);
  const pushime = program.hapat.filter((h) => h.pjesa === 'puna' && h.lloji === 'pushim').reduce((a, h) => a + h.sek, 0);
  const pjeset = [[ng, N.ng, 'Ngrohja'], [pune, N.ac, 'Puna'], [pushime, N.ps, 'Pushimet'], [sh, N.sh, 'Shtrirja']].filter(([v]) => v > 0);
  return (
    <View>
      <View style={{ flexDirection: 'row', height: 9, borderRadius: 5, overflow: 'hidden', gap: 2, marginTop: 8 }}>
        {pjeset.map(([v, c, t]) => <View key={t} style={{ flex: v, backgroundColor: c }} />)}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 5 }}>
        {pjeset.map(([v, c, t]) => <Text key={t} style={{ color: N.mu, fontSize: 11.5 }}><Text style={{ color: c }}>■</Text> {t} {koha(v)}</Text>)}
      </View>
    </View>
  );
}

function Cipat({ ids, info, njeanshem = false }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {ids.map((id) => (
        <Pressable key={id} onPress={() => info(id)} style={{ paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999, borderWidth: 1, borderColor: N.line, backgroundColor: N.p2 }}>
          <Text style={{ color: N.tx, fontSize: 12.5 }}>{u(id).emri}{njeanshem && u(id).njeanshem ? ' (çdo anë)' : ''}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function Koka({ ngjyra, teksti, kohe }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, marginBottom: 6 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: ngjyra }} />
      <Text style={[s.mu, { flex: 1 }]}>{teksti}</Text>
      <Text style={s.mu}>{koha(kohe)}</Text>
    </View>
  );
}

/** @param {{program, info, vendosProgram?, opsionet?}} props  pa `vendosProgram`, s'ka «⋯». */
export default function ListaEProgramit({ program, info, vendosProgram, opsionet = {} }) {
  const ng = shumaEPjeses(program, 'ngrohja');
  const pu = shumaEPjeses(program, 'puna');
  const sh = shumaEPjeses(program, 'shtrirja');

  const veprimet = (id) => {
    const l = meLehte(program, id, opsionet);
    const v = meVeshtire(program, id, opsionet);
    const zgjedhjet = [['⇄ Ndërro', () => nderro(program, id, opsionet)], ...(l ? [['↓ Më lehtë', () => l]] : []), ...(v ? [['↑ Më vështirë', () => v]] : []), ['ⓘ Forma', null]];
    ActionSheetIOS.showActionSheetWithOptions(
      { title: u(id).emri, options: [...zgjedhjet.map(([t]) => t), 'Anulo'], cancelButtonIndex: zgjedhjet.length },
      (k) => {
        if (k >= zgjedhjet.length) return;
        const [, fn] = zgjedhjet[k];
        if (!fn) { info(id); return; }
        const r = fn();
        if (r) vendosProgram(r.program);
      },
    );
  };

  const rreshti = (id, q, key) => {
    const x = u(id);
    return (
      <View key={key} style={s.rresht}>
        <View style={{ backgroundColor: '#12161c', borderRadius: 6 }}><Figura lloji={x.figura} madhesia={36} statike={0.9} /></View>
        <View style={{ flex: 1 }}>
          <Text style={s.tx} numberOfLines={2}>{x.emri}</Text>
          <Text style={s.mu} numberOfLines={1}>{x.kercim ? 'kërcim · ' : ''}{x.njeanshem ? 'çdo anë · ' : ''}shkalla {x.shkalla} · {emratEMuskujve(x.muskujt)}</Text>
        </View>
        <Text style={[s.tx, { fontVariant: ['tabular-nums'] }]}>{q}</Text>
        <Ii onPress={() => info(id)} />
        {vendosProgram && (
          <Pressable onPress={() => veprimet(id)} hitSlop={8} style={s.ii} accessibilityRole="button" accessibilityLabel={`Ndërro ${x.emri}`}>
            <Text style={{ color: N.mu, fontWeight: '700' }}>⋯</Text>
          </Pressable>
        )}
      </View>
    );
  };

  return (
    <View>
      {ng > 0 && (<><Koka ngjyra={NGJ.ngrohja} teksti={`Ngrohja · ${unike(program, 'ngrohja').length} lëvizje`} kohe={ng} /><Cipat ids={unike(program, 'ngrohja')} info={info} /></>)}
      <Koka ngjyra={N.ac} teksti={pershkrimiIPunes(program) || 'Puna'} kohe={pu} />
      {rreshtatEPunes(program).map((r, i) => (r.blloku ? (
        <View key={`b${i}`} style={{ marginBottom: 6 }}>
          <Text style={{ color: N.ac, fontSize: 12, marginVertical: 4 }}>{tekstiIBllokut(r.blloku)}</Text>
          {r.blloku.ushtrimet.map((x, j) => rreshti(x.ushtrimi, sasiaNeBllok(x), `b${i}-${j}`))}
        </View>
      ) : rreshti(r.hapi.ushtrimi, sasiaERreshtit(r), r.hapi.ushtrimi)))}
      {sh > 0 && (<><Koka ngjyra={NGJ.shtrirja} teksti="Shtrirja · muskujt që punuan" kohe={sh} /><Cipat ids={unike(program, 'shtrirja')} info={info} njeanshem /></>)}
    </View>
  );
}
