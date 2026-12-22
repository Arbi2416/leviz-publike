// Lojtari (mokapi 5, K3). Koha matet nga ORA (Date.now), jo nga tik-at: kur iPhone-i kthehet
// nga sfondi, `ecen` gjen hapin e saktë (perbashket/ecuria.js). Ekrani rri ndezur gjatë stërvitjes.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, AppState, Pressable, ScrollView, Text, View } from 'react-native';
import { useKeepAwake } from 'expo-keep-awake';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Figura from './Figura';
import VideoLoop from './Video';
import { Butoni, RrjetaEDhimbjes } from './pjeset';
import { TEKSTI_I_VENDIMIT } from './Shpatulla';
import { zeri } from './zeri';
import { N, s, u, koha } from './tema';
import { ecen, mbetenGjithsej, etiketaEHapit, nentitulliIHapit, kontrolliShkurt, GATI_MS } from '../../perbashket/ecuria.js';
import { vendimiIDhimbjes } from '../../perbashket/shpatulla.js';
import { zgjatHapin, PERGATITJA_SHTESE } from '../../perbashket/pergatitja.js';
import { videoE, sasiaNeBllok, nderro, meLehte, meVeshtire, titulliILojes } from '../../perbashket/pamja.js';

const NGJYRA = { ngrohja: N.ng, puna: N.ac, shtrirja: N.sh };

function ButoniRrethor({ teksti, onPress, kryesor = false, etiketa }) {
  const d = kryesor ? 76 : 56;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={etiketa}
      style={({ pressed }) => ({ width: d, height: d, borderRadius: d / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: kryesor ? N.ac : N.p2, borderWidth: 1, borderColor: kryesor ? N.ac : N.line, opacity: pressed ? 0.75 : 1 })}>
      <Text style={{ fontSize: kryesor ? 26 : 19, color: kryesor ? '#1a0d07' : N.tx }}>{teksti}</Text>
    </Pressable>
  );
}

export default function Lojtari({ program, vendosProgram, opsionet = {}, mbaro, info, rehab = false }) {
  useKeepAwake();
  const ins = useSafeAreaInsets();
  const hapat = program.hapat;
  const [i, setI] = useState(-1);
  const [luan, setLuan] = useState(true);
  const [tani, setTani] = useState(Date.now);
  const baza = useRef(0);              // ms e kaluara në hapin aktual para pauzës së fundit
  const nisur = useRef(Date.now());    // kur nisi (ose vazhdoi) hapi aktual
  const ngjarjet = useRef([]);
  const fillimi = useRef(Date.now());
  const njoftuar = useRef(new Set());
  const mbaruar = useRef(false);
  const [dhimbja, setDhimbja] = useState(null);
  const [mesazhi, setMesazhi] = useState(null);
  const dhimbjaMax = useRef(null);
  const mpirjeTe = useRef([]);
  const [raundet, setRaundet] = useState({});
  const raundetRef = useRef({});
  raundetRef.current = raundet;

  useEffect(() => { zeri.pergatit(); }, []);
  useEffect(() => { const t = setInterval(() => setTani(Date.now()), 200); return () => clearInterval(t); }, []);
  useEffect(() => { const sub = AppState.addEventListener('change', (g) => { if (g === 'active') setTani(Date.now()); }); return () => sub.remove(); }, []);

  const kaluar = baza.current + (luan ? tani - nisur.current : 0);

  const perfundo = useCallback((plote) => {
    if (mbaruar.current) return;
    mbaruar.current = true;
    ngjarjet.current.push({ lloji: 'mbaro', kur: Date.now() });
    if (plote) zeri.fund();
    mbaro({ kur: fillimi.current, ngjarjet: ngjarjet.current, plote, raundet: raundetRef.current, dhimbjaGjate: dhimbjaMax.current, mpirjeTe: [...new Set(mpirjeTe.current)] });
  }, [mbaro]);

  const vendosHapin = useCallback((j, mbetjaMs = 0) => {
    if (j >= hapat.length) { perfundo(true); return; }
    if (i < 0 && !ngjarjet.current.length) { fillimi.current = Date.now(); ngjarjet.current.push({ lloji: 'nis', kur: Date.now() }); }
    setI(j);
    baza.current = mbetjaMs;
    nisur.current = Date.now();
    njoftuar.current = new Set();
    setMesazhi(null);
    if (hapat[j].lloji === 'pushim') zeri.pushim(); else zeri.fillo();
  }, [hapat, i, perfundo]);

  // Çdo tik: ku duhet të jemi sipas orës (edhe pas sfondit), bip-et 3-2-1 dhe ndërrimi i anës.
  useEffect(() => {
    if (!luan || mbaruar.current) return;
    const r = ecen(hapat, i, kaluar);
    if (r.mbaroi) {
      if (!ngjarjet.current.length) ngjarjet.current.push({ lloji: 'nis', kur: fillimi.current });
      perfundo(true); return;
    }
    if (r.i !== i) {
      if (luan) { vendosHapin(r.i, r.kaluar); }
      return;
    }
    if (i < 0) return;
    const kohezgjatja = hapat[i].sek * 1000;
    const sek = Math.ceil((kohezgjatja - kaluar) / 1000);
    if ((kohezgjatja >= 8000 || hapat[i].pergatitu) && sek <= 3 && sek >= 1 && !njoftuar.current.has(sek)) { njoftuar.current.add(sek); zeri.numero(); }
    const h = hapat[i];
    if (h.njeanshem && h.lloji === 'ushtrim' && !h.perseritje && kaluar >= kohezgjatja / 2 && !njoftuar.current.has('ana')) { njoftuar.current.add('ana'); zeri.ana(); }
  }, [tani]); // eslint-disable-line react-hooks/exhaustive-deps

  const ndrysho = () => {
    if (luan) {
      baza.current += Date.now() - nisur.current;
      setLuan(false);
      if (i >= 0) ngjarjet.current.push({ lloji: 'pauze', kur: Date.now() });
    } else {
      nisur.current = Date.now();
      setLuan(true);
      if (i >= 0) ngjarjet.current.push({ lloji: 'vazhdo', kur: Date.now() });
    }
  };
  const pauzo = () => { if (luan) ndrysho(); };
  const kalo = () => {
    if (!luan) { nisur.current = Date.now(); setLuan(true); if (i >= 0) ngjarjet.current.push({ lloji: 'vazhdo', kur: Date.now() }); }
    vendosHapin(Math.max(0, i + 1));
  };
  const mbrapa = () => {
    if (i < 0) return;
    if (kaluar > 3000 || i === 0) { baza.current = 0; nisur.current = Date.now(); njoftuar.current = new Set(); setTani(Date.now()); }
    else vendosHapin(i - 1);
  };
  const kaloUshtrimin = () => {
    const id = hapat[Math.max(0, i)]?.ushtrimi;
    const j = hapat.findIndex((h, k) => k > i && h.lloji === 'ushtrim' && h.ushtrimi !== id);
    if (!luan) { nisur.current = Date.now(); setLuan(true); ngjarjet.current.push({ lloji: 'vazhdo', kur: Date.now() }); }
    if (j < 0) perfundo(true); else vendosHapin(j);
  };
  const tjetri = hapat.slice(Math.max(0, i) + (i < 0 ? 0 : 1)).find((h) => h.lloji !== 'pushim');
  const shenoDhimbjen = (n) => {
    setDhimbja(n);
    dhimbjaMax.current = Math.max(dhimbjaMax.current ?? 0, n);
    const v = vendimiIDhimbjes(n);
    setMesazhi(v === 'vazhdo' ? null : { lloji: v, teksti: TEKSTI_I_VENDIMIT[v] });
    if (v === 'ndalo') pauzo();
  };
  const shenoMpirjen = () => {
    const id = hapat[Math.max(0, i)]?.ushtrimi || tjetri?.ushtrimi;
    if (id) mpirjeTe.current.push(id);
    pauzo();
    setMesazhi({ lloji: 'mpirje', teksti: 'U shënua. Ndalo këtë ushtrim. Po ikën shpejt, vazhdo me tjetrin; po s\'ikën, ose vjen me dobësi në dorë, mbylle seancën.' });
  };
  const ndalo = () => Alert.alert('Ta mbyll seancën këtu?', 'Koha e bërë ruhet si «e pambaruar».', [
    { text: 'Jo', style: 'cancel' }, { text: 'Mbylle', style: 'destructive', onPress: () => perfundo(false) },
  ]);

  const hapi = i >= 0 ? hapat[i] : null;
  const kohezgjatja = i < 0 ? GATI_MS : hapi.sek * 1000;
  const mbetur = Math.max(0, kohezgjatja - kaluar);
  const pushim = hapi?.lloji === 'pushim';
  const iDukshmi = pushim || i < 0 ? tjetri : hapi;
  const idEDukshme = iDukshmi?.lloji === 'blloku' ? iDukshmi.ushtrimet[0].ushtrimi : iDukshmi?.ushtrimi;
  const x = idEDukshme ? u(idEDukshme) : null;
  const pergatitu = !!hapi?.pergatitu;
  const ngjyra = i < 0 ? N.mu : pergatitu ? N.ng : pushim ? N.ps : NGJYRA[hapi.pjesa] || N.ac;
  const kontrolli = hapi?.lloji === 'ushtrim' && !pushim ? kontrolliShkurt(u(hapi.ushtrimi)?.info) : null;
  const blloku = hapi?.lloji === 'blloku' ? hapi : null;
  const perKohe = blloku?.menyra === 'perkohe';
  const video = idEDukshme ? videoE(idEDukshme) : null;
  const mundTeNdrysho = !rehab && vendosProgram && hapi?.lloji === 'ushtrim' && hapi.pjesa === 'puna';
  const zevendeso = (fn) => { const r = fn(program, hapi.ushtrimi, opsionet); if (r) vendosProgram(r.program); };
  const perqindja = useMemo(() => {
    const gjithsej = hapat.reduce((a, h) => a + h.sek, 0) || 1;
    return Math.min(1, Math.max(0, 1 - mbetenGjithsej(hapat, i, kaluar) / gjithsej));
  }, [hapat, i, kaluar]);

  return (
    <View style={[s.ekrani, { paddingTop: ins.top + 6, paddingBottom: ins.bottom + 8 }]}>
      <View style={{ height: 5, backgroundColor: N.line, borderRadius: 3, marginHorizontal: 18 }}>
        <View style={{ width: `${perqindja * 100}%`, height: 5, borderRadius: 3, backgroundColor: ngjyra }} />
      </View>
      <Text style={[s.mu, { textAlign: 'center', marginTop: 6 }]} numberOfLines={1}>{titulliILojes(program)}</Text>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 8, paddingBottom: 10 }}>
        <View style={{ height: 230, borderRadius: 16, backgroundColor: N.p1, alignItems: 'center', justifyContent: 'center' }}>
          {video
            ? <VideoLoop key={idEDukshme} v={video} luan={luan && !pushim && i >= 0} style={{ width: '100%', height: '100%', borderRadius: 16 }} />
            : x && <Figura ushtrimi={x} madhesia={220} ndalur={!luan} shpejtesia={pushim || i < 0 ? 0.45 : 1} />}
          {(pushim || i < 0) && tjetri && <Text style={{ position: 'absolute', top: 10, left: 14, color: N.ps, fontSize: 12, fontWeight: '700', letterSpacing: 1 }}>PASTAJ</Text>}
        </View>
        <Text style={{ color: ngjyra, fontSize: 12, fontWeight: '700', letterSpacing: 1, marginTop: 12, textTransform: 'uppercase' }}>{etiketaEHapit(hapat, i)}</Text>
        {blloku ? (
          <>
            <Text style={{ color: N.tx, fontSize: 25, fontWeight: '700', marginTop: 2 }}>{blloku.menyra === 'amrap' ? `${blloku.sek / 60} minuta` : `${blloku.rrathe} raunde`}</Text>
            <Text style={[s.mu, { fontSize: 14 }]}>{blloku.menyra === 'amrap' ? 'Bëji me radhë, pa ndalesë. Numëro raundet.' : `Sa më shpejt, me formë të mirë. Kufiri ${blloku.sek / 60} min.`}</Text>
            {blloku.ushtrimet.map((r2) => (
              <View key={r2.ushtrimi} style={[s.rresht, { marginTop: 4 }]}>
                <Text style={{ color: N.ac, fontWeight: '700', minWidth: 36 }}>{sasiaNeBllok(r2)}</Text>
                <Text style={[s.tx, { flex: 1 }]}>{u(r2.ushtrimi).emri}{r2.njeanshem ? ' (çdo anë)' : ''}</Text>
                <Pressable onPress={() => info(r2.ushtrimi)} hitSlop={8} style={s.ii}><Text style={s.iiTx}>i</Text></Pressable>
              </View>
            ))}
          </>
        ) : (
          <>
            <Text style={{ color: N.tx, fontSize: 25, fontWeight: '700', marginTop: 2 }} numberOfLines={2}>
              {pushim || i < 0 ? (tjetri?.lloji === 'blloku' ? (tjetri.menyra === 'amrap' ? 'AMRAP' : 'Për kohë') : (x?.emri || 'Merr frymë')) : u(hapi.ushtrimi)?.emri}
            </Text>
            <Text style={[s.mu, { fontSize: 14 }]}>
              {pushim || i < 0 ? (tjetri?.lloji === 'ushtrim' ? `Tjetri: ${nentitulliIHapit(tjetri, u(tjetri.ushtrimi))}` : 'Merr frymë') : nentitulliIHapit(hapi, u(hapi.ushtrimi))}
            </Text>
          </>
        )}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 10 }}>
          <View>
            <Text style={{ color: N.tx, fontSize: 56, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{koha(Math.ceil((perKohe ? Math.min(kaluar, kohezgjatja) : mbetur) / 1000))}</Text>
            <Text style={s.mu}>{perKohe ? `kufiri ${koha(blloku.sek)}` : `nga ${koha(kohezgjatja / 1000)}`}{!luan ? ' · pauzë' : ''}</Text>
          </View>
          {blloku && (
            <View style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              <Text style={s.mu}>Raunde</Text>
              <Text style={{ color: N.tx, fontSize: 34, fontWeight: '700' }}>{raundet[i] || 0}</Text>
              <Butoni vogel teksti="+1 raund" onPress={() => setRaundet((r2) => ({ ...r2, [i]: (r2[i] || 0) + 1 }))} />
              {perKohe && <Butoni vogel pr teksti="✓ Mbarova" onPress={kalo} />}
            </View>
          )}
          {kontrolli && <Text style={[s.okej, { flex: 1, marginTop: 0 }]}>✓ {kontrolli}</Text>}
          {pergatitu && vendosProgram && (
            <Butoni style={{ marginLeft: 'auto', paddingHorizontal: 22 }} teksti={`+${PERGATITJA_SHTESE} s`} onPress={() => vendosProgram(zgjatHapin(program, i))} />
          )}
        </View>

        {rehab && (
          <>
            <Text style={s.h3}>Dhimbja tani</Text>
            <RrjetaEDhimbjes vlera={dhimbja} ndrysho={shenoDhimbjen} />
            {mesazhi && (
              <View style={mesazhi.lloji === 'ule' ? s.hint : s.kuq}>
                <Text style={{ color: mesazhi.lloji === 'ule' ? '#ffc9b5' : '#ffc4c4', fontSize: 13 }}>{mesazhi.teksti}</Text>
                {(mesazhi.lloji === 'ndalo' || mesazhi.lloji === 'mpirje') && <Butoni vogel style={{ marginTop: 8, alignSelf: 'flex-start' }} teksti="Kalo te ushtrimi tjetër" onPress={kaloUshtrimin} />}
              </View>
            )}
          </>
        )}

        {mundTeNdrysho && (
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 14 }}>
            <Butoni vogel style={{ flex: 1 }} teksti="↓ Më lehtë" disabled={!meLehte(program, hapi.ushtrimi, opsionet)} onPress={() => zevendeso(meLehte)} />
            <Butoni vogel style={{ flex: 1 }} teksti="⇄ Ndërro" onPress={() => zevendeso(nderro)} />
            <Butoni vogel style={{ flex: 1 }} teksti="↑ Më vështirë" disabled={!meVeshtire(program, hapi.ushtrimi, opsionet)} onPress={() => zevendeso(meVeshtire)} />
          </View>
        )}
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 18, marginTop: 16 }}>
          <ButoniRrethor teksti="⏮" onPress={mbrapa} etiketa="Mbrapa" />
          <ButoniRrethor teksti={luan ? '❚❚' : '▶'} kryesor onPress={ndrysho} etiketa={luan ? 'Pauzë' : 'Vazhdo'} />
          <ButoniRrethor teksti="⏭" onPress={kalo} etiketa="Kalo" />
        </View>
        <Text style={[s.mu, { textAlign: 'center', marginTop: 8 }]}>Mbeten {koha(Math.ceil(mbetenGjithsej(hapat, i, kaluar)))}</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginTop: 14 }}>
          <Butoni vogel teksti="ⓘ Forma" disabled={!idEDukshme} onPress={() => info(idEDukshme)} />
          {rehab && <Butoni vogel teksti="Mpirje" onPress={shenoMpirjen} />}
          <Butoni vogel teksti="✕ Mbaro" onPress={ndalo} />
        </View>
      </ScrollView>
    </View>
  );
}
