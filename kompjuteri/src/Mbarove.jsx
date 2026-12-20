// «Mbarove!» (mokapi 1, E4): koha, «si ishte?», ✓/✗ për ushtrimet, çfarë ndryshon herën tjetër.
import { useMemo, useState } from 'react';
import Figura from './Figura.jsx';
import { u, koha, NDJESITE, tekstiINdryshimeve } from './teksti.js';
import { perditeso } from '../../perbashket/progresioni.js';
import { kohaAktive, vleresoKcal } from '../../perbashket/historia.js';

export default function Mbarove({ program, rezultati, progresioni, pesha, ruaj, hidh }) {
  const [ndjesia, setNdjesia] = useState('mire');
  const [shenimet, setShenimet] = useState({});
  const sek = kohaAktive(rezultati.ngjarjet);
  const ushtrimet = program.ushtrimet.filter((id) => u(id)?.lloji === 'pune');
  const kcal = pesha ? vleresoKcal(program.hapat, pesha) : null;
  const pas = useMemo(() => perditeso(progresioni, { ushtrimet, ndjesia, shenimet }), [progresioni, ushtrimet.join(), ndjesia, shenimet]); // eslint-disable-line react-hooks/exhaustive-deps
  const ndrysho = (id, v) => setShenimet((s) => { const r = { ...s }; if (r[id] === v) delete r[id]; else r[id] = v; return r; });
  const amrap = Object.values(rezultati.raundet || {});

  return (
    <div className="main" style={{ justifyContent: 'center' }}>
      <div className="card" style={{ width: 620, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ textAlign: 'center', fontSize: 28, fontWeight: 700 }}>{rezultati.plote ? 'Mbarove!' : 'U ndal para fundit'}</div>
        <div style={{ textAlign: 'center', color: 'var(--mu)', marginBottom: 14 }}>{rezultati.plote ? 'Bravo.' : 'Ruhet si «e pambaruar», me kohën që bëre.'}</div>
        <div style={{ display: 'grid', gridTemplateColumns: kcal ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)', gap: 8, textAlign: 'center' }}>
          <div className="card" style={{ padding: 10, background: 'var(--p2)' }}><div className="big mono" style={{ fontSize: 24 }}>{koha(sek)}</div><div style={{ fontSize: 11, color: 'var(--mu)' }}>koha aktive (pa pauzat)</div></div>
          <div className="card" style={{ padding: 10, background: 'var(--p2)' }}><div className="big" style={{ fontSize: 24 }}>{ushtrimet.length}</div><div style={{ fontSize: 11, color: 'var(--mu)' }}>ushtrime</div></div>
          {kcal && <div className="card" style={{ padding: 10, background: 'var(--p2)' }}><div className="big" style={{ fontSize: 24 }}>≈{kcal}</div><div style={{ fontSize: 11, color: 'var(--mu)' }}>kcal (vlerësim)</div></div>}
        </div>
        {amrap.length > 0 && <div style={{ textAlign: 'center', color: 'var(--mu)', marginTop: 8 }}>Raundet: <b style={{ color: 'var(--tx)' }}>{amrap.join(' + ')}</b></div>}
        <div className="h3" style={{ marginTop: 18 }}>Si ishte?</div>
        <div style={{ display: 'flex', gap: 6 }}>
          {NDJESITE.map(([k, t]) => <button key={k} className={`btn${ndjesia === k ? ' pr' : ''}`} style={{ flex: 1, fontSize: 13 }} onClick={() => setNdjesia(k)}>{t}</button>)}
        </div>
        <div className="h3">Ushtrimet (opsionale): ✓ shkoi mirë · ✗ shumë i vështirë</div>
        <div className="lista" style={{ maxHeight: 260 }}>
          {ushtrimet.map((id) => (
            <div className="row" key={id}>
              <Figura lloji={u(id).figura} statike={1} />
              <div className="nm">{u(id).emri}</div>
              <button className="ic" style={{ color: shenimet[id] === 'ok' ? 'var(--ps)' : undefined, borderColor: shenimet[id] === 'ok' ? 'var(--ps)' : undefined }} onClick={() => ndrysho(id, 'ok')} aria-pressed={shenimet[id] === 'ok'}>✓</button>
              <button className="ic" style={{ color: shenimet[id] === 'veshtire' ? 'var(--ku2)' : undefined, borderColor: shenimet[id] === 'veshtire' ? 'var(--ku2)' : undefined }} onClick={() => ndrysho(id, 'veshtire')} aria-pressed={shenimet[id] === 'veshtire'}>✗</button>
            </div>
          ))}
        </div>
        <div className="hint">{pas.ndryshimet.length ? `Herën tjetër: ${tekstiINdryshimeve(pas.ndryshimet)}.` : 'Herën tjetër: njësoj.'}</div>
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button className="btn pr" style={{ flex: 1 }} onClick={() => ruaj({ sek, ndjesia, shenimet, gjendja: pas.gjendja })}>Ruaje</button>
          <button className="btn gh" onClick={() => { if (window.confirm('Ta hedh këtë seancë pa e ruajtur?')) hidh(); }}>Mos e ruaj</button>
        </div>
      </div>
    </div>
  );
}
