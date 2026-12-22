// «Programet e mia» (mokapi 1, C): ti zgjedh ushtrimet, radhën, sasinë dhe pushimin pas secilit.
import { useMemo, useRef, useState } from 'react';
import Figura from './Figura.jsx';
import { IDX, u, koha, emratEMuskujve } from './teksti.js';
import { programIRi, rreshtIRi, kohet, pastro, pershtate, siProgram, KUFIJTE, arsyejaEPengeses } from './gjen.js';
import { sekondatEPergatitjes } from '../../perbashket/pergatitja.js';

const FILTRAT = [
  ['', 'Të gjitha'], ['kembet', 'Këmbët'], ['krahet', 'Krahët'], ['gjoksi-shpina', 'Gjoksi/shpina'],
  ['barku', 'Barku'], ['kardio', 'Kardio'], ['levizshmeri', 'Lëvizshmëri'],
];
const paTheksa = (t) => t.toLowerCase().replaceAll('ë', 'e').replaceAll('ç', 'c');
const kufizo = (x, [a, b]) => Math.max(a, Math.min(b, x));
let numeruesi = 0;
const idERe = () => `p${Date.now().toString(36)}${(numeruesi++).toString(36)}`;

function Numri({ vlera, ndrysho, hapi = 1, kufijte, prapa = '' }) {
  return (
    <span className="numri">
      <button onClick={() => ndrysho(kufizo(vlera - hapi, kufijte))} aria-label="më pak">−</button>
      <b>{vlera}{prapa}</b>
      <button onClick={() => ndrysho(kufizo(vlera + hapi, kufijte))} aria-label="më shumë">+</button>
    </span>
  );
}

export default function ProgrametEMia({ programet, ruajProgramet, zgjedhjet, fillo, info }) {
  const [hapur, setHapur] = useState(() => programet[0]?.id ?? null);
  const [draft, setDraft] = useState(() => programet[0] || null);
  const [ndryshuar, setNdryshuar] = useState(false);
  const [kerko, setKerko] = useState('');
  const [filtri, setFiltri] = useState('');
  const [synimi, setSynimi] = useState(20);
  const terhequr = useRef(null);
  const [mbi, setMbi] = useState(null);

  const opsionet = { pallat: zgjedhjet.pallat, pajisja: zgjedhjet.pajisja, shpatulla: zgjedhjet.shpatulla ? { faza: zgjedhjet.shpatulla } : null };
  const opsionetPlota = { fokusi: 'mix', niveli: 3, minutat: 30, perjashtuar: [], vetemMeVideo: null, ...opsionet };

  const biblioteka = useMemo(() => {
    const q = paTheksa(kerko.trim());
    return [...IDX.values()]
      .filter((x) => x.lloji === 'pune' || x.lloji === 'shtrirje' || x.lloji === 'rehab')
      .filter((x) => !filtri || x.per.includes(filtri) || (filtri === 'levizshmeri' && x.lloji === 'shtrirje'))
      .filter((x) => !q || paTheksa(`${x.emri} ${x.muskujt.join(' ')} ${x.pajisja.join(' ')}`).includes(q))
      .sort((a, b) => a.shkalla - b.shkalla || a.emri.localeCompare(b.emri));
  }, [kerko, filtri]);

  const ndrysho = (f) => { setDraft((d) => f(d)); setNdryshuar(true); };
  const ndryshoRreshtin = (i, ndr) => ndrysho((d) => ({ ...d, ushtrimet: d.ushtrimet.map((r, k) => (k === i ? { ...r, ...ndr } : r)) }));
  const hiq = (i) => ndrysho((d) => ({ ...d, ushtrimet: d.ushtrimet.filter((_, k) => k !== i) }));
  const shto = (x) => {
    if (!draft) { const p = { ...programIRi(), id: idERe(), ushtrimet: [rreshtIRi(x)] }; setDraft(p); setHapur(p.id); setNdryshuar(true); return; }
    ndrysho((d) => ({ ...d, ushtrimet: [...d.ushtrimet, rreshtIRi(x, d.ushtrimet.at(-1)?.pushim ?? 30)] }));
  };
  const leviz = (nga, te) => {
    if (nga === te || nga === null) return;
    ndrysho((d) => { const a = [...d.ushtrimet]; const [r] = a.splice(nga, 1); a.splice(te > nga ? te - 1 : te, 0, r); return { ...d, ushtrimet: a }; });
  };

  const hap = (p) => {
    if (ndryshuar && !window.confirm('Ndryshimet e këtij programi s\'janë ruajtur. T\'i hedh?')) return;
    setHapur(p?.id ?? null); setDraft(p); setNdryshuar(false);
  };
  const iRi = () => hap({ ...programIRi(`Programi im ${programet.length + 1}`), id: idERe() });
  const ruaj = () => {
    const p = { ...pastro(draft), id: draft.id };
    const lista = programet.some((x) => x.id === p.id) ? programet.map((x) => (x.id === p.id ? p : x)) : [p, ...programet];
    ruajProgramet(lista); setDraft(p); setNdryshuar(false);
  };
  const fshi = () => {
    if (!window.confirm(`Ta fshij «${draft.emri}»? S'kthehet më.`)) return;
    const lista = programet.filter((x) => x.id !== draft.id);
    ruajProgramet(lista); setNdryshuar(false);
    setHapur(lista[0]?.id ?? null); setDraft(lista[0] || null);
  };

  const k = draft ? kohet(draft) : null;
  const pengesat = draft ? [...new Set(draft.ushtrimet.filter((r) => arsyejaEPengeses(u(r.ushtrimi), opsionetPlota)).map((r) => u(r.ushtrimi).emri))] : [];

  return (
    <div className="main" style={{ gap: 16 }}>
      <div className="card" style={{ width: 340, flex: 'none', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="h2" style={{ margin: 0, flex: 1 }}>Programet e mia</div>
          <button className="btn sm" onClick={iRi}>+ I ri</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, margin: '10px 0', maxHeight: 150, overflowY: 'auto' }}>
          {programet.length === 0 && <div style={{ color: 'var(--mu2)', fontSize: 12.5 }}>Ende asnjë. Shto ushtrime nga lista poshtë, ose «Ruaje te Të mitë» te «Sot».</div>}
          {programet.map((p) => (
            <button key={p.id} className={`chip${p.id === hapur ? ' on' : ''}`} style={{ justifyContent: 'space-between', display: 'flex', textAlign: 'left' }} onClick={() => hap(p)}>
              <span>{p.emri}</span><span style={{ color: 'var(--mu)' }}>{koha(kohet(p).gjithsej)}</span>
            </button>
          ))}
        </div>
        <div className="h3" style={{ fontWeight: 600, margin: '6px 0' }}>Shto ushtrime</div>
        <input className="kerko" placeholder="🔍 Kërko… (p.sh. «bark», «karrige»)" value={kerko} onChange={(e) => setKerko(e.target.value)} />
        <div className="chips" style={{ margin: '8px 0' }}>
          {FILTRAT.map(([f, t]) => <button key={f} className={`chip sm${filtri === f ? ' on' : ''}`} onClick={() => setFiltri(f)}>{t}</button>)}
        </div>
        <div className="lista" style={{ flex: 1 }}>
          {biblioteka.map((x) => {
            const pengesa = arsyejaEPengeses(x, opsionetPlota);
            return (
              <div className="row" key={x.id} style={pengesa ? { opacity: 0.45 } : undefined} title={pengesa ? `S'del te gjeneratori: ${pengesa}` : undefined}>
                <Figura ushtrimi={x} statike />
                <div className="nm">{x.emri}<small>shkalla {x.shkalla} · {emratEMuskujve(x.muskujt)}</small></div>
                <button className="ii" onClick={() => info(x.id)}>i</button>
                <button className="ii" onClick={() => shto(x)} aria-label={`Shto ${x.emri}`}>+</button>
              </div>
            );
          })}
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--mu2)', marginTop: 6 }}>Videot e tua do të dalin këtu kur të jetë gati «Videot e mia».</div>
      </div>

      {!draft ? (
        <div className="card" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--mu)' }}>
          Zgjidh një program, ose shtyp «+ I ri».
        </div>
      ) : (
        <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input className="emri-i-programit" value={draft.emri} maxLength={60} onChange={(e) => ndrysho((d) => ({ ...d, emri: e.target.value }))} aria-label="Emri i programit" />
            <span className="tag">i imi</span>
            <span style={{ flex: 1 }} />
            <span style={{ color: 'var(--mu)' }}>Gjithsej ≈ <b style={{ color: 'var(--tx)', fontSize: 18 }}>{koha(k.gjithsej)}</b></span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 20px', alignItems: 'center', margin: '12px 0', fontSize: 13 }}>
            <label>Rrathë <Numri vlera={draft.rrathe} kufijte={KUFIJTE.rrathe} ndrysho={(v) => ndrysho((d) => ({ ...d, rrathe: v }))} /></label>
            <label>Pushim mes rrathëve <Numri vlera={draft.pushimRrethi} hapi={15} prapa=" s" kufijte={KUFIJTE.pushim} ndrysho={(v) => ndrysho((d) => ({ ...d, pushimRrethi: v }))} /></label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button className={`sw${draft.pushimNjesoj !== null ? ' on' : ''}`} aria-pressed={draft.pushimNjesoj !== null}
                onClick={() => ndrysho((d) => ({ ...d, pushimNjesoj: d.pushimNjesoj === null ? 30 : null }))} aria-label="Pushim njësoj" />
              Pushim njësoj pas çdo ushtrimi
              {draft.pushimNjesoj !== null && <Numri vlera={draft.pushimNjesoj} hapi={5} prapa=" s" kufijte={KUFIJTE.pushim} ndrysho={(v) => ndrysho((d) => ({ ...d, pushimNjesoj: v }))} />}
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }} title="Para çdo ushtrimi që s'ka pushim përpara">
              <button className={`sw${sekondatEPergatitjes(draft) > 0 ? ' on' : ''}`} aria-pressed={sekondatEPergatitjes(draft) > 0}
                onClick={() => ndrysho((d) => ({ ...d, pergatitu: sekondatEPergatitjes(d) > 0 ? 0 : 5 }))} aria-label="Përgatitu" />
              «Përgatitu» kur s'ka pushim
              {sekondatEPergatitjes(draft) > 0 && <Numri vlera={sekondatEPergatitjes(draft)} hapi={5} prapa=" s" kufijte={[5, KUFIJTE.pergatitu[1]]} ndrysho={(v) => ndrysho((d) => ({ ...d, pergatitu: v }))} />}
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button className={`sw${draft.ngrohja ? ' on' : ''}`} aria-pressed={draft.ngrohja} onClick={() => ndrysho((d) => ({ ...d, ngrohja: !d.ngrohja }))} aria-label="Ngrohja" />Ngrohja
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button className={`sw${draft.shtrirja ? ' on' : ''}`} aria-pressed={draft.shtrirja} onClick={() => ndrysho((d) => ({ ...d, shtrirja: !d.shtrirja }))} aria-label="Shtrirja" />Shtrirja
            </label>
          </div>
          {pengesat.length > 0 && <div className="hint">{pengesat.join(', ')}: s'përputhen me cilësimet e «Sot» (Pallat, kufiri i shpatullës ose pajisja). Programi yt i mban, por kujdes.</div>}

          <div className="lista" style={{ flex: 1 }} onDragOver={(e) => e.preventDefault()}>
            {draft.ushtrimet.length === 0 && <div style={{ color: 'var(--mu2)', padding: 20, textAlign: 'center' }}>Shto ushtrime nga lista majtas me «+».</div>}
            {draft.ushtrimet.map((r, i) => {
              const x = u(r.ushtrimi);
              const fundi = i === draft.ushtrimet.length - 1;
              return (
                <div key={`${r.ushtrimi}-${i}`}
                  onDragOver={(e) => { e.preventDefault(); setMbi(i); }} onDrop={() => { leviz(terhequr.current, i); setMbi(null); }}>
                  <div className="row" style={mbi === i ? { boxShadow: 'inset 0 2px 0 var(--ac)' } : undefined}>
                    <span className="doreza" draggable onDragStart={() => { terhequr.current = i; }} onDragEnd={() => setMbi(null)} title="Tërhiqe për ta lëvizur">⠿</span>
                    <Figura ushtrimi={x} statike />
                    <div className="nm">{x.emri}<small>{emratEMuskujve(x.muskujt)}{x.njeanshem ? ' · sasia për çdo anë' : ''}</small></div>
                    {r.perseritje !== undefined
                      ? <Numri vlera={r.perseritje} kufijte={KUFIJTE.perseritje} prapa=" përs." ndrysho={(v) => ndryshoRreshtin(i, { perseritje: v })} />
                      : <Numri vlera={r.sek} hapi={5} kufijte={KUFIJTE.sek} prapa=" s" ndrysho={(v) => ndryshoRreshtin(i, { sek: v })} />}
                    <button className="ii" onClick={() => info(x.id)}>i</button>
                    <button className="ii" onClick={() => hiq(i)} aria-label={`Hiq ${x.emri}`}>✕</button>
                  </div>
                  <div className="pas">
                    {fundi
                      ? <>fundi i rrethit → pushimi {draft.rrathe > 1 ? `${draft.pushimRrethi} s` : 's\'ka (1 rreth)'}</>
                      : draft.pushimNjesoj !== null
                        ? <>pushimi pas {draft.pushimNjesoj} s</>
                        : <>pushimi pas <Numri vlera={r.pushim} hapi={5} prapa=" s" kufijte={KUFIJTE.pushim} ndrysho={(v) => ndryshoRreshtin(i, { pushim: v })} /></>}
                  </div>
                </div>
              );
            })}
            {draft.ushtrimet.length > 1 && <div style={{ height: 24 }} onDragOver={(e) => { e.preventDefault(); setMbi(draft.ushtrimet.length); }} onDrop={() => { leviz(terhequr.current, draft.ushtrimet.length); setMbi(null); }} />}
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'center' }}>
            <button className="btn pr" disabled={!draft.ushtrimet.length} onClick={() => fillo(siProgram(pastro(draft), opsionet))}>▶ Fillo</button>
            <button className="btn" style={{ whiteSpace: 'nowrap' }} disabled={!draft.ushtrimet.length} onClick={() => ndrysho((d) => pershtate(d, synimi))}>Përshtate te</button>
            <select className="kerko" style={{ width: 92 }} value={synimi} onChange={(e) => setSynimi(Number(e.target.value))} aria-label="Minutat">
              {[10, 15, 20, 25, 30, 40, 45, 60].map((m) => <option key={m} value={m}>{m} min</option>)}
            </select>
            <span style={{ flex: 1 }} />
            {programet.some((x) => x.id === draft.id) && <button className="btn gh" onClick={fshi}>Fshije</button>}
            <button className="btn" disabled={!ndryshuar} onClick={ruaj}>{ndryshuar ? 'Ruaje' : '✓ U ruajt'}</button>
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--mu2)', marginTop: 8 }}>
            Koha e përsëritjeve llogaritet nga tempoja e ushtrimit (p.sh. squat 3 s → 15 përs. ≈ 45 s). «Përshtate» ndryshon sasitë dhe rrathët; radhën dhe pushimet e tua nuk i prek.
          </div>
        </div>
      )}
    </div>
  );
}
