// Lëviz: gjendja e aplikacionit dhe ekranet.
import { useCallback, useEffect, useMemo, useState } from 'react';
import Sot from './Sot.jsx';
import Lojtari from './Lojtari.jsx';
import Mbarove from './Mbarove.jsx';
import Historia from './Historia.jsx';
import Info from './Info.jsx';
import Shpatulla from './Shpatulla.jsx';
import MbaroveShpatulla from './MbaroveShpatulla.jsx';
import ProgrametEMia from './ProgrametEMia.jsx';
import Videot from './Videot.jsx';
import ProgrametEGatshme from './ProgrametEGatshme.jsx';
import ikona from '../build/ikona.png';
import Iphone from './Iphone.jsx';
import { perditesoProgramet } from '../../perbashket/bashkimi.js';
import { ngaGjeneratori } from './gjen.js';
import { emriIFokusit, emriINivelit, vendosVideot, ndertoNga as ndertoMeFare, ZGJEDHJET_FILLESTARE, PROGRESIONI_FILLESTAR, titulliILojes } from './teksti.js';
import { ushtrimetNgaVideot, videoPerUshtrimet } from '../../perbashket/videot.js';
import { fareERe } from '../../perbashket/rastesia.js';

const api = window.leviz;


const NAV = [
  ['sot', '◉', 'Sot'], ['shpatulla', '✚', 'Shpatulla e djathtë'], ['gatshme', '▦', 'Programet e gatshme'], ['emia', '✎', 'Programet e mia'],
  ['videot', '▶', 'Videot e mia'], ['historia', '⌁', 'Historia'],
  ['iphone', '⇄', 'iPhone-i'], ['cilesimet', '⚙', 'Cilësimet'],
];
const GATI = new Set(['sot', 'shpatulla', 'gatshme', 'emia', 'videot', 'historia', 'iphone', 'cilesimet']);

const ndertoNga = (z, seancat, progresioni, fara = fareERe(), shtese = {}) => ndertoMeFare(z, seancat, progresioni, fara, shtese);

export default function App() {
  const ruajtur = useMemo(() => api.cilesimet.lexo(), []);
  const [zgjedhjet, setZgjedhjet] = useState(() => ({ ...ZGJEDHJET_FILLESTARE, ...(ruajtur.zgjedhjet || {}) }));
  const [progresioni, setProgresioni] = useState(() => ruajtur.progresioni || PROGRESIONI_FILLESTAR);
  const [pesha, setPesha] = useState(() => ruajtur.pesha || null);
  const [shpatulla, setShpatulla] = useState(() => ruajtur.shpatulla || null); // { faza, fillimiIPlanit }
  const [programetEMia, setProgrametEMia] = useState(() => ruajtur.programetEMia || []);
  // Çdo program mban kohën e ndryshimit dhe të fshirat lënë shenjë: sinkronizimi me iPhone-in (bashkimi.js).
  const ruajProgramet = (l) => {
    const r = perditesoProgramet(programetEMia, l, api.cilesimet.lexo().programetEFshira || []);
    setProgrametEMia(r.programet);
    api.cilesimet.ruaj('programetEMia', r.programet);
    api.cilesimet.ruaj('programetEFshira', r.fshira);
  };
  // Nga «Sot» (programi i ditës) ose nga «Programet e gatshme» (programi + emri i shabllonit).
  const ruajTeTeMite = (prog = program, emriIShabllonit = null) => {
    const emri = `${emriIShabllonit || emriIFokusit(prog.fokusi)} · ${emriINivelit(prog.niveli)}`;
    const p = { ...ngaGjeneratori(prog, emri), id: `p${Date.now().toString(36)}` };
    ruajProgramet([p, ...programetEMia]);
    const m = `U ruajt te «Programet e mia» si «${emri}».`;
    setMesazhi(m);
    return m;
  };
  const [kujtesaEGatshme, setKujtesaEGatshme] = useState(() => ruajtur.teGatshmet || null);
  const ruajKujtesenEGatshme = (k) => { setKujtesaEGatshme(k); api.cilesimet.ruaj('teGatshmet', k); };
  const [seancat, setSeancat] = useState([]);
  const [program, setProgram] = useState(() => ndertoNga({ ...ZGJEDHJET_FILLESTARE, ...(ruajtur.zgjedhjet || {}) }, [], ruajtur.progresioni || PROGRESIONI_FILLESTAR));
  const [ekrani, setEkrani] = useState('sot');
  const [loja, setLoja] = useState(null); // { program } gjatë stërvitjes
  const [rezultati, setRezultati] = useState(null);
  const [info, setInfo] = useState(null);
  const [mesazhi, setMesazhi] = useState('');

  // Videot e AB-së: ushtrimet e tyre hyjnë te biblioteka e gjeneratorit, dhe videoja luan në vend të figurës.
  const [videot, setVideot] = useState([]);
  const rilexoVideot = useCallback(async () => {
    const l = await api.videot.lista();
    const teGjendura = l.filter((v) => !v.mungon);
    vendosVideot(ushtrimetNgaVideot(teGjendura), videoPerUshtrimet(teGjendura));
    setVideot(l);
    return l;
  }, []);
  useEffect(() => { rilexoVideot(); }, [rilexoVideot]);
  const ndertoMeVideot = () => {
    const vetem = [...videoPerUshtrimet(videot.filter((v) => !v.mungon)).keys()];
    setMesazhi('Programi u ndërtua vetëm me ushtrimet që kanë video. «Ndërto» e kthen te biblioteka e plotë.');
    setProgram(ndertoNga(zgjedhjet, seancat, progresioni, fareERe(), { vetemMeVideo: vetem }));
    setEkrani('sot');
  };

  const rilexoSeancat = useCallback(async () => { const s = await api.seancat.lista(); setSeancat(s); return s; }, []);
  // Pas «Sinkronizo tani» te iPhone-i: të dhënat lexohen sërish (lojtari, po luan, s'preket).
  const rifresko = useCallback(async () => {
    const c = api.cilesimet.lexo();
    setZgjedhjet({ ...ZGJEDHJET_FILLESTARE, ...(c.zgjedhjet || {}) });
    setProgresioni(c.progresioni || PROGRESIONI_FILLESTAR);
    setPesha(c.pesha ?? null);
    setShpatulla(c.shpatulla || null);
    setProgrametEMia(c.programetEMia || []);
    setKujtesaEGatshme(c.teGatshmet || null);
    await rilexoSeancat();
  }, [rilexoSeancat]);
  useEffect(() => api.iphone.ndegjo((lloji) => { if (lloji === 'erdhen') rifresko(); }), [rifresko]);
  useEffect(() => {
    // Programi i parë ndërtohet sërish me historinë, që larmia dhe lodhja të llogariten.
    rilexoSeancat().then((s) => { if (s.length) setProgram(ndertoNga(zgjedhjet, s, progresioni)); });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const ndryshoZgjedhjet = (z) => { setZgjedhjet(z); api.cilesimet.ruaj('zgjedhjet', z); };
  const ndertoRi = (z) => { setMesazhi(''); setProgram(ndertoNga(z, seancat, progresioni)); };
  // Faza e shpatullës është një: kur ndryshon te plani, ndryshon edhe kufizimi te «Sot» (po s'është «Pa kufizim»).
  const vendosShpatullen = (g) => {
    setShpatulla(g);
    api.cilesimet.ruaj('shpatulla', g);
    if (zgjedhjet.shpatulla && g.faza !== zgjedhjet.shpatulla) {
      const z = { ...zgjedhjet, shpatulla: g.faza };
      ndryshoZgjedhjet(z);
      setProgram(ndertoNga(z, seancat, progresioni));
    }
  };

  const fillo = () => {
    setLoja({ program });
    setRezultati(null);
    api.ekrani.ndezur(true);
  };
  const mbaroLojen = useCallback((r) => {
    api.ekrani.ndezur(false);
    setRezultati(r);
  }, []);

  const ruajSeancenEShpatulles = async ({ sek, teDhenat }) => {
    const p = loja.program;
    const m = p.rehab.mengjesiPerSeancenEMeparshme;
    if (m) await api.seancat.mengjesi(m.id, m.vlera);
    await api.seancat.ruaj({
      kur: rezultati.kur, mbaroi: rezultati.plote ? Date.now() : null, fokusi: 'shpatulla', niveli: null, minutat: p.minutat, formati: 'seri',
      kohezgjatja: sek, ushtrimet: p.ushtrimet, ndjesia: null, shenimet: null, shpatulla: true, programi: p, teDhenat,
    });
    await rilexoSeancat();
    setLoja(null); setRezultati(null);
    setEkrani('shpatulla');
  };

  const ruajSeancen = async ({ sek, ndjesia, shenimet, gjendja }) => {
    const p = loja.program;
    await api.seancat.ruaj({
      kur: rezultati.kur, mbaroi: rezultati.plote ? Date.now() : null,
      fokusi: p.fokusi, niveli: p.niveli, minutat: p.minutat, formati: p.formati,
      kohezgjatja: sek, ushtrimet: p.ushtrimet, ndjesia, shenimet, shpatulla: false, programi: p,
    });
    setProgresioni(gjendja);
    await api.cilesimet.ruaj('progresioni', gjendja);
    const s = await rilexoSeancat();
    setLoja(null); setRezultati(null);
    setProgram(ndertoNga(zgjedhjet, s, gjendja));
    setMesazhi('Seanca u ruajt. Programi i ri merr parasysh çfarë bëre dhe si të doli.');
    setEkrani('sot');
  };
  const hidhSeancen = () => { setLoja(null); setRezultati(null); };

  const titulli = loja ? `Lëviz — ${titulliILojes(loja.program)}` : 'Lëviz';

  let permbajtja;
  if (loja && rezultati && loja.program.rehab) {
    permbajtja = <MbaroveShpatulla program={loja.program} rezultati={rezultati} ruaj={ruajSeancenEShpatulles} hidh={hidhSeancen} />;
  } else if (loja && rezultati) {
    permbajtja = <Mbarove program={loja.program} rezultati={rezultati} progresioni={progresioni} pesha={pesha} ruaj={ruajSeancen} hidh={hidhSeancen} />;
  } else if (loja) {
    permbajtja = (
      <Lojtari program={loja.program} vendosProgram={(p) => setLoja({ program: p })} opsionet={{ pajisja: zgjedhjet.pajisja }}
        mbaro={mbaroLojen} info={setInfo} infoHapur={!!info} rehab={!!loja.program.rehab} />
    );
  } else {
    let faqja;
    if (ekrani === 'sot') {
      faqja = <Sot zgjedhjet={zgjedhjet} ndryshoZgjedhjet={ndryshoZgjedhjet} program={program} ndertoRi={ndertoRi}
        vendosProgram={setProgram} fillo={fillo} info={setInfo} mesazhi={mesazhi} ruajTeTeMite={() => ruajTeTeMite()} />;
    } else if (ekrani === 'shpatulla') {
      faqja = <Shpatulla gjendja={shpatulla} vendosGjendjen={vendosShpatullen} seancat={seancat} info={setInfo}
        fillo={(p) => { setLoja({ program: p }); setRezultati(null); api.ekrani.ndezur(true); }} />;
    } else if (ekrani === 'emia') {
      faqja = <ProgrametEMia programet={programetEMia} ruajProgramet={ruajProgramet} zgjedhjet={zgjedhjet} info={setInfo}
        fillo={(p) => { setLoja({ program: p }); setRezultati(null); api.ekrani.ndezur(true); }} />;
    } else if (ekrani === 'gatshme') {
      faqja = <ProgrametEGatshme zgjedhjet={zgjedhjet} ndryshoZgjedhjet={ndryshoZgjedhjet} seancat={seancat} progresioni={progresioni}
        info={setInfo} ruajTeTeMite={ruajTeTeMite} kujto={kujtesaEGatshme} ruajKujtesen={ruajKujtesenEGatshme}
        fillo={(p) => { setLoja({ program: p }); setRezultati(null); api.ekrani.ndezur(true); }} />;
    } else if (ekrani === 'videot') {
      faqja = <Videot videot={videot} rilexo={rilexoVideot} ndertoMeVideot={ndertoMeVideot} />;
    } else if (ekrani === 'iphone') {
      faqja = <Iphone />;
    } else if (ekrani === 'historia') {
      faqja = <Historia seancat={seancat} />;
    } else if (ekrani === 'cilesimet') {
      faqja = (
        <div className="main"><div className="card" style={{ width: 480, alignSelf: 'flex-start' }}>
          <div className="h2">Cilësimet</div>
          <div className="tg">Pesha (kg), vetëm për vlerësimin e kalorive
            <input type="number" min="30" max="250" value={pesha ?? ''} placeholder="—" style={{ width: 80 }} className="mono"
              onChange={(e) => { const v = e.target.value ? Number(e.target.value) : null; setPesha(v); api.cilesimet.ruaj('pesha', v); }} />
          </div>
          <div style={{ color: 'var(--mu)', fontSize: 12.5, marginTop: 8 }}>Pa peshë, kaloritë s'shfaqen. Të dhënat rrinë vetëm në këtë kompjuter.</div>
        </div></div>
      );
    } else {
      faqja = (
        <div className="main" style={{ alignItems: 'center', justifyContent: 'center' }}>
          <div className="card" style={{ width: 440, textAlign: 'center' }}>
            <div className="h2">{NAV.find((n) => n[0] === ekrani)[2]}</div>
            <div style={{ color: 'var(--mu)' }}>Vjen në hapin tjetër. Rregullat janë gati te <b>perbashket/</b>; mbetet ekrani.</div>
          </div>
        </div>
      );
    }
    permbajtja = (
      <div className="trupi">
        <nav className="side">
          <div className="logo"><img src={ikona} alt="" />Lëviz</div>
          <div className="nav">
            {NAV.map(([k, ik, emri]) => (
              <button key={k} className={ekrani === k ? 'on' : ''} onClick={() => setEkrani(k)}>
                <span>{ik}</span>{emri}{!GATI.has(k) && <em title="Vjen në hapin tjetër" />}
              </button>
            ))}
          </div>
        </nav>
        {faqja}
      </div>
    );
  }

  return (
    <div className="app">
      <div className="tb">{titulli}</div>
      {loja && !rezultati ? <div className="trupi">{permbajtja}</div> : permbajtja}
      {info && <Info id={info} mbyll={() => setInfo(null)} />}
    </div>
  );
}
