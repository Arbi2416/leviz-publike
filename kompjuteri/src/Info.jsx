// Fleta «i»: forma e saktë e ushtrimit (mokapi 2, F).
import { useEffect } from 'react';
import Figura from './Figura.jsx';
import { u, emratEMuskujve } from './teksti.js';
import { PAJISJA } from '../../perbashket/modelet.js';

// «Rrotulloje… (2 s)» → teksti + etiketa e sekondave.
const SEK = /\s*\((\d+(?:[–-]\d+)?\s*s)\)\.?\s*$/;
function Hapi({ t }) {
  const m = t.match(SEK);
  if (!m) return <li>{t}</li>;
  return <li>{t.slice(0, m.index)} <span className="sek">{m[1]}</span></li>;
}
// «Gabimi → ndreqja» në dy kolona; gabimet e vjetra pa «→» dalin si më parë.
function Gabimi({ t }) {
  const [g, n] = t.split(' → ');
  if (!n) return <li className="vetem"><span className="g">{t}</span></li>;
  return <li><span className="g">{g}</span><span className="s">→</span><span className="n">{n}</span></li>;
}

export default function Info({ id, mbyll }) {
  useEffect(() => {
    const t = (e) => { if (e.key === 'Escape') { e.stopPropagation(); mbyll(); } };
    window.addEventListener('keydown', t, true);
    return () => window.removeEventListener('keydown', t, true);
  }, [mbyll]);
  const x = u(id);
  if (!x) return null;
  const i = x.info || {};
  return (
    <>
      <div className="fleta-sfond" onClick={mbyll} />
      <aside className="fleta" role="dialog" aria-label={`Forma: ${x.emri}`}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 19, fontWeight: 700 }}>{x.emri}</div>
            <div style={{ fontSize: 12, color: 'var(--mu)' }}>
              {emratEMuskujve(x.muskujt, 4)}{x.lloji === 'pune' || x.lloji === 'rehab' ? ` · shkalla ${x.shkalla}` : ''}
            </div>
          </div>
          <button className="ic" onClick={mbyll} title="Mbyll (Esc)">✕</button>
        </div>
        <div style={{ display: 'grid', placeItems: 'center', background: '#12161c', borderRadius: 10, margin: '14px 0 4px' }}>
          <Figura lloji={x.figura} style={{ width: 220, height: 220 }} />
        </div>
        <div className="chips" style={{ gap: 6, marginTop: 8 }}>
          {x.pajisja.map((p) => <span key={p} className="chip statike">{PAJISJA[p] || p}</span>)}
          {x.njeanshem && <span className="chip statike">çdo anë</span>}
          {x.kercim && <span className="chip statike">kërcim</span>}
          {x.matja === 'perseritje' && <span className="chip statike">≈ {x.tempo} s për përsëritje</span>}
        </div>
        {i.pse && <div className="pse"><b>Pse e bën: </b>{i.pse}</div>}
        {i.llastiku && (<><h4>Llastiku</h4><div className="llast">{i.llastiku}</div></>)}
        {i.pozicioni?.length > 0 && (<><h4>Pozicioni</h4><ol>{i.pozicioni.map((t) => <li key={t}>{t}</li>)}</ol></>)}
        {i.levizja?.length > 0 && (<><h4>Lëvizja</h4><ol>{i.levizja.map((t) => <Hapi key={t} t={t} />)}</ol></>)}
        {(i.frymemarrja || i.ndjen) && (
          <div className="dy">
            {i.frymemarrja && <div><h4>Frymëmarrja</h4>{i.frymemarrja}</div>}
            {i.ndjen && <div><h4>Ku ta ndjesh</h4>{i.ndjen}</div>}
          </div>
        )}
        {i.gabimet?.length > 0 && (<><h4>{i.gabimet.some((t) => t.includes(' → ')) ? 'Gabimet → si ndreqen' : 'Gabimet e zakonshme'}</h4><ul className="gab2">{i.gabimet.map((t) => <Gabimi key={t} t={t} />)}</ul></>)}
        {i.kontrolli && (<><h4>A po e bëj mirë?</h4><div className="okej">{i.kontrolli}</div></>)}
        {(i.meLehte || i.meVeshtire) && (
          <><h4>Po të duket…</h4>
            <div className="lv">
              {i.meLehte && <div><b>shumë e rëndë</b>{i.meLehte}</div>}
              {i.meVeshtire && <div><b>shumë e lehtë</b>{i.meVeshtire}</div>}
            </div></>
        )}
        {i.shpatulla && <div className="shp"><b>Shpatulla e djathtë: </b>{i.shpatulla}</div>}
      </aside>
    </>
  );
}
