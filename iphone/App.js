// Lëviz për iPhone (mokapi 5): Sot · Shpatulla · Programet · Videot · Historia, plus ⚙ për peshën dhe
// sinkronizimin me kompjuterin. Rregullat janë te perbashket/ (të njëjtat si te PC-ja); këtu vetëm
// gjendja dhe ekranet. Pa librari navigimi: skedat poshtë, lojtari dhe fundi zënë gjithë ekranin.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, AppState, Linking, Pressable, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Sot from './src/Sot';
import Shpatulla from './src/Shpatulla';
import Programet from './src/Programet';
import Videot from './src/Videot';
import Historia from './src/Historia';
import Lojtari from './src/Lojtari';
import Mbarove from './src/Mbarove';
import MbaroveShpatulla from './src/MbaroveShpatulla';
import Info from './src/Info';
import Cilesimet from './src/Cilesimet';
import { N } from './src/tema';
import { lexoCilesimet, ruajCilesimin, listaESeancave, ruajSeancen, vendosMengjesin } from './src/baza';
import { skanoVideot } from './src/videotEIphone';
import { lidhu } from './src/sinkronizimiIIphoneit';
import { gabimiNeFjale } from '../perbashket/klienti.js';
import { ZGJEDHJET_FILLESTARE, PROGRESIONI_FILLESTAR, ndertoNga, vendosVideot, emriIFokusit, emriINivelit } from '../perbashket/pamja.js';
import { ushtrimetNgaVideot, videoPerUshtrimet } from '../perbashket/videot.js';
import { ngaGjeneratori } from '../perbashket/programetEMia.js';
import { perditesoProgramet, CELESI_I_TE_FSHIRAVE } from '../perbashket/bashkimi.js';
import { fareERe } from '../perbashket/rastesia.js';

const SKEDAT = [['sot', '◉', 'Sot'], ['shpatulla', '✚', 'Shpatulla'], ['programet', '▦', 'Programet'], ['videot', '▶', 'Videot'], ['historia', '⌁', 'Historia']];

function Skedat({ skeda, ndrysho }) {
  const ins = useSafeAreaInsets();
  return (
    <View style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: N.line, backgroundColor: 'rgba(16,19,24,0.97)', paddingTop: 8, paddingBottom: Math.max(ins.bottom, 8) }}>
      {SKEDAT.map(([k, ik, emri]) => (
        <Pressable key={k} onPress={() => ndrysho(k)} style={{ flex: 1, alignItems: 'center' }} accessibilityRole="tab" accessibilityState={{ selected: skeda === k }}>
          <Text style={{ fontSize: 20, color: skeda === k ? N.ac : N.mu }}>{ik}</Text>
          <Text style={{ fontSize: 10.5, color: skeda === k ? N.ac : N.mu, marginTop: 1 }}>{emri}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// ⚙ në cep, te skedat që s'e kanë vetë (te «Sot» është në kokë).
function ButoniICilesimeve({ onPress }) {
  const ins = useSafeAreaInsets();
  return (
    <Pressable onPress={onPress} hitSlop={12} accessibilityRole="button" accessibilityLabel="Cilësimet dhe kompjuteri"
      style={{ position: 'absolute', right: 18, top: ins.top + 12, width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: N.p2, borderWidth: 1, borderColor: N.line }}>
      <Text style={{ color: N.mu, fontSize: 17 }}>⚙</Text>
    </Pressable>
  );
}

const zgjedhjetNga = (c) => ({ ...ZGJEDHJET_FILLESTARE, ...(c.zgjedhjet || {}) });

function Aplikacioni() {
  const ruajtur = useMemo(() => lexoCilesimet(), []);
  const [skeda, setSkeda] = useState('shpatulla');
  const [zgjedhjet, setZgjedhjet] = useState(() => zgjedhjetNga(ruajtur));
  const [progresioni, setProgresioni] = useState(() => ruajtur.progresioni || PROGRESIONI_FILLESTAR);
  const [pesha, setPesha] = useState(() => ruajtur.pesha ?? null);
  const [shpatulla, setShpatulla] = useState(() => ruajtur.shpatulla || null); // { faza, fillimiIPlanit }
  const [programetEMia, setProgrametEMia] = useState(() => ruajtur.programetEMia || []);
  const [kujtesaEGatshme, setKujtesaEGatshme] = useState(() => ruajtur.teGatshmet || null);
  const [seancat, setSeancat] = useState(() => listaESeancave());
  const [program, setProgram] = useState(() => ndertoNga(zgjedhjetNga(ruajtur), seancat, ruajtur.progresioni || PROGRESIONI_FILLESTAR, fareERe()));
  const [mesazhi, setMesazhi] = useState('');
  const [loja, setLoja] = useState(null);        // { program } gjatë stërvitjes
  const [rezultati, setRezultati] = useState(null);
  const [info, setInfo] = useState(null);
  const [cilesimetHapur, setCilesimetHapur] = useState(false);
  const [videot, setVideot] = useState([]);
  const [dukeKerkuar, setDukeKerkuar] = useState(false);
  const lojaRef = useRef(null);
  lojaRef.current = loja;

  // ── videot (6c): ushtrimet e tyre hyjnë te biblioteka, dhe videoja luan në vend të figurës ──
  const rilexoVideot = useCallback(async () => {
    setDukeKerkuar(true);
    try {
      const { videot: l } = await skanoVideot();
      const teGjendura = l.filter((v) => !v.mungon);
      vendosVideot(ushtrimetNgaVideot(teGjendura), videoPerUshtrimet(teGjendura));
      setVideot(l);
    } catch {
      // Dosja s'u lexua (rrallë): lista mbetet si ishte.
    } finally { setDukeKerkuar(false); }
  }, []);
  useEffect(() => { rilexoVideot(); }, [rilexoVideot]);
  useEffect(() => {
    // Kthimi nga Files (video e re) → kërko sërish; jo gjatë stërvitjes.
    const sub = AppState.addEventListener('change', (g) => { if (g === 'active' && !lojaRef.current) rilexoVideot(); });
    return () => sub.remove();
  }, [rilexoVideot]);

  // ── lidhja me kompjuterin (6d): Kamera hap leviz://lidhu?… ──
  const trajtoAdresen = useCallback((url) => {
    if (!url || !url.startsWith('leviz://lidhu')) return;
    Alert.alert('Lidhu me kompjuterin?', 'Lëviz i iPhone-it dhe i PC-së do të sinkronizohen brenda Wi-Fi-t të shtëpisë, vetëm kur shtyp «Sinkronizo tani».', [
      { text: 'Jo', style: 'cancel' },
      {
        text: 'Lidhu',
        onPress: async () => {
          let r;
          try { r = await lidhu(url); } catch (e) { r = { gabim: e?.message }; }
          Alert.alert(r.ok ? 'U lidh' : 'S\'u lidh', r.ok ? 'Tani: ⚙ › «Sinkronizo tani».' : gabimiNeFjale(r.gabim));
          if (r.ok) setCilesimetHapur(true);
        },
      },
    ]);
  }, []);
  useEffect(() => {
    Linking.getInitialURL().then(trajtoAdresen).catch(() => {});
    const sub = Linking.addEventListener('url', ({ url }) => trajtoAdresen(url));
    return () => sub.remove();
  }, [trajtoAdresen]);

  // ── zgjedhjet, programet, cilësimet ──
  const ndryshoZgjedhjet = (z) => { setZgjedhjet(z); ruajCilesimin('zgjedhjet', z); };
  const ndertoRi = (z = zgjedhjet) => { setMesazhi(''); setProgram(ndertoNga(z, seancat, progresioni, fareERe())); };
  const vendosShpatullen = (g) => {
    setShpatulla(g);
    ruajCilesimin('shpatulla', g);
    // Faza është një: ndryshon edhe kufiri te «Sot» (po s'është «Pa kufizim»), si te PC-ja.
    if (zgjedhjet.shpatulla && g?.faza && g.faza !== zgjedhjet.shpatulla) {
      const z = { ...zgjedhjet, shpatulla: g.faza };
      ndryshoZgjedhjet(z);
      setProgram(ndertoNga(z, seancat, progresioni, fareERe()));
    }
  };
  // Çdo program mban kohën e ndryshimit; të fshirat lënë shenjë, që sinkronizimi të mos i ringjallë.
  const ruajProgramet = (l) => {
    const r = perditesoProgramet(programetEMia, l, lexoCilesimet()[CELESI_I_TE_FSHIRAVE] || []);
    setProgrametEMia(r.programet);
    ruajCilesimin('programetEMia', r.programet);
    ruajCilesimin(CELESI_I_TE_FSHIRAVE, r.fshira);
  };
  const ruajProgramin = (p) => ruajProgramet(programetEMia.some((x) => x.id === p.id) ? programetEMia.map((x) => (x.id === p.id ? p : x)) : [p, ...programetEMia]);
  const fshiProgramin = (id) => ruajProgramet(programetEMia.filter((x) => x.id !== id));
  const ruajTeTeMite = (prog = program, emriIShabllonit = null) => {
    const emri = `${emriIShabllonit || emriIFokusit(prog.fokusi)} · ${emriINivelit(prog.niveli)}`;
    ruajProgramin({ ...ngaGjeneratori(prog, emri), id: `p${Date.now().toString(36)}` });
    const m = `U ruajt te «Të mitë» si «${emri}».`;
    setMesazhi(m);
    return m;
  };
  const ruajKujtesen = (k) => { setKujtesaEGatshme(k); ruajCilesimin('teGatshmet', k); };
  const vendosPeshen = (v) => { setPesha(v); ruajCilesimin('pesha', v); };
  const ndertoMeVideot = () => {
    const vetem = [...videoPerUshtrimet(videot.filter((v) => !v.mungon)).keys()];
    setProgram(ndertoNga(zgjedhjet, seancat, progresioni, fareERe(), { vetemMeVideo: vetem }));
    setMesazhi('Programi u ndërtua me ushtrimet që kanë video. 🎲 e kthen te biblioteka e plotë.');
    setSkeda('sot');
  };
  // Pas «Sinkronizo tani»: gjithçka lexohet sërish nga baza.
  const pasSinkronizimit = () => {
    const c = lexoCilesimet();
    const z = zgjedhjetNga(c);
    const s = listaESeancave();
    const pr = c.progresioni || PROGRESIONI_FILLESTAR;
    setZgjedhjet(z); setProgresioni(pr); setPesha(c.pesha ?? null); setShpatulla(c.shpatulla || null);
    setProgrametEMia(c.programetEMia || []); setKujtesaEGatshme(c.teGatshmet || null); setSeancat(s);
    setProgram(ndertoNga(z, s, pr, fareERe()));
  };

  // ── loja ──
  const fillo = (p) => { setRezultati(null); setLoja({ program: p }); };
  const mbaroLojen = useCallback((r) => setRezultati(r), []);
  const hidh = () => { setLoja(null); setRezultati(null); };
  const ruajSeancenEShpatulles = ({ sek, teDhenat }) => {
    const p = loja.program;
    const m = p.rehab.mengjesiPerSeancenEMeparshme;
    if (m) vendosMengjesin(m.id, m.vlera);
    ruajSeancen({
      kur: rezultati.kur, mbaroi: rezultati.plote ? Date.now() : null, fokusi: 'shpatulla', niveli: null, minutat: p.minutat, formati: 'seri',
      kohezgjatja: sek, ushtrimet: p.ushtrimet, shpatulla: true, programi: p, teDhenat,
    });
    setSeancat(listaESeancave());
    hidh();
    setSkeda('shpatulla');
  };
  const ruajSeancenEZakonshme = ({ sek, ndjesia, shenimet, gjendja, teDhenat }) => {
    const p = loja.program;
    ruajSeancen({
      kur: rezultati.kur, mbaroi: rezultati.plote ? Date.now() : null, fokusi: p.fokusi, niveli: p.niveli, minutat: p.minutat, formati: p.formati,
      kohezgjatja: sek, ushtrimet: p.ushtrimet, ndjesia, shenimet, shpatulla: false, programi: p, teDhenat,
    });
    const s = listaESeancave();
    setSeancat(s);
    if (gjendja) { setProgresioni(gjendja); ruajCilesimin('progresioni', gjendja); }
    hidh();
    setProgram(ndertoNga(zgjedhjet, s, gjendja || progresioni, fareERe()));
    setMesazhi('Seanca u ruajt. Programi i ri merr parasysh çfarë bëre dhe si të doli.');
    setSkeda('sot');
  };

  let permbajtja;
  if (loja && rezultati && loja.program.rehab) {
    permbajtja = <MbaroveShpatulla program={loja.program} rezultati={rezultati} ruaj={ruajSeancenEShpatulles} hidh={hidh} />;
  } else if (loja && rezultati) {
    permbajtja = <Mbarove program={loja.program} rezultati={rezultati} progresioni={progresioni} pesha={pesha} ruaj={ruajSeancenEZakonshme} hidh={hidh} />;
  } else if (loja) {
    permbajtja = (
      <Lojtari program={loja.program} vendosProgram={(p) => setLoja({ program: p })} opsionet={{ pajisja: zgjedhjet.pajisja }}
        mbaro={mbaroLojen} info={setInfo} rehab={!!loja.program.rehab} />
    );
  } else {
    permbajtja = (
      <>
        <View style={{ flex: 1 }}>
          {skeda === 'sot' && (
            <Sot zgjedhjet={zgjedhjet} ndryshoZgjedhjet={ndryshoZgjedhjet} program={program} ndertoRi={ndertoRi} vendosProgram={setProgram}
              fillo={() => fillo(program)} info={setInfo} mesazhi={mesazhi} ruajTeTeMite={() => ruajTeTeMite()} hapCilesimet={() => setCilesimetHapur(true)} />
          )}
          {skeda === 'shpatulla' && <Shpatulla gjendja={shpatulla} vendosGjendjen={vendosShpatullen} seancat={seancat} info={setInfo} fillo={fillo} />}
          {skeda === 'programet' && (
            <Programet zgjedhjet={zgjedhjet} ndryshoZgjedhjet={ndryshoZgjedhjet} seancat={seancat} progresioni={progresioni}
              kujto={kujtesaEGatshme} ruajKujtesen={ruajKujtesen} fillo={fillo} info={setInfo} ruajTeTeMite={ruajTeTeMite}
              programetEMia={programetEMia} ruajProgramin={ruajProgramin} fshiProgramin={fshiProgramin} />
          )}
          {skeda === 'videot' && <Videot videot={videot} rilexo={rilexoVideot} ndertoMeVideot={ndertoMeVideot} duke={dukeKerkuar} />}
          {skeda === 'historia' && <Historia seancat={seancat} />}
          {skeda !== 'sot' && <ButoniICilesimeve onPress={() => setCilesimetHapur(true)} />}
        </View>
        <Skedat skeda={skeda} ndrysho={setSkeda} />
      </>
    );
  }
  return (
    <View style={{ flex: 1, backgroundColor: N.app }}>
      <StatusBar style="light" />
      {permbajtja}
      <Info id={info} mbyll={() => setInfo(null)} />
      <Cilesimet hapur={cilesimetHapur} mbyll={() => setCilesimetHapur(false)} pesha={pesha} vendosPeshen={vendosPeshen} pasSinkronizimit={pasSinkronizimit} />
    </View>
  );
}

export default function App() {
  return <SafeAreaProvider><Aplikacioni /></SafeAreaProvider>;
}
