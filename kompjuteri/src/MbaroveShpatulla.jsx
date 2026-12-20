// Fundi i seancës së shpatullës: dhimbja pas, ushtrimi kryesor, mpirja.
import { useState } from 'react';
import { u, koha } from './teksti.js';
import { kohaAktive } from '../../perbashket/historia.js';
import { RrjetaEDhimbjes } from './Shpatulla.jsx';
import { kaUshtrimKryesor, teDhenatESeances } from '../../perbashket/seancaEDites.js';

export default function MbaroveShpatulla({ program, rezultati, ruaj, hidh }) {
  const meta = program.rehab;
  const [pas, setPas] = useState(null);
  const [celesi, setCelesi] = useState(null);
  const [mpirje, setMpirje] = useState((rezultati.mpirjeTe || []).length > 0);
  const sek = kohaAktive(rezultati.ngjarjet);
  const kaCeles = kaUshtrimKryesor(program);
  const o = meta.objektivi;

  const ruajTani = () => {
    ruaj({ sek, teDhenat: teDhenatESeances(program, rezultati, { pas, celesi, mpirje }) });
  };

  return (
    <div className="main" style={{ justifyContent: 'center' }}>
      <div className="card" style={{ width: 600, alignSelf: 'flex-start' }}>
        <div style={{ textAlign: 'center', fontSize: 26, fontWeight: 700 }}>{rezultati.plote ? 'Seanca e shpatullës mbaroi' : 'U ndal para fundit'}</div>
        <div style={{ textAlign: 'center', color: 'var(--mu)', marginBottom: 12 }}>
          Faza {meta.faza}{meta.faza >= 3 ? ` · dita ${meta.dita}` : ''} · {koha(sek)} aktive{meta.vetemELehte ? ' · vetëm lëvizje të lehta' : ''}
        </div>
        <div className="card" style={{ background: 'var(--p2)' }}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>Sa të dhemb tani, pas seancës?</div>
          <RrjetaEDhimbjes vlera={pas} ndrysho={setPas} />
          {Number.isInteger(rezultati.dhimbjaGjate) && <div style={{ fontSize: 12, color: 'var(--mu)', marginTop: 6 }}>Gjatë seancës shënove deri në <b style={{ color: 'var(--tx)' }}>{rezultati.dhimbjaGjate}</b>.</div>}
        </div>
        {kaCeles && (
          <div className="card" style={{ background: 'var(--p2)', marginTop: 10 }}>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>
              {u(meta.celesi).emri}: e bëre {o.sek ? `${o.seri} × ${o.sek} s` : `${o.seri} × ${o.perseritje}`} me dhimbje ≤ 2?
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className={`btn sm${celesi === true ? ' pr' : ''}`} style={{ flex: 1 }} onClick={() => setCelesi(true)}>Po</button>
              <button className={`btn sm${celesi === false ? ' pr' : ''}`} style={{ flex: 1 }} onClick={() => setCelesi(false)}>Jo / s'e arrita</button>
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--mu2)', marginTop: 6 }}>Është një nga kriteret për fazën tjetër.</div>
          </div>
        )}
        <div className="tg" style={{ marginTop: 10 }}>Pata mpirje gjatë seancës
          <button className={`sw${mpirje ? ' on' : ''}`} onClick={() => setMpirje((v) => !v)} aria-pressed={mpirje} aria-label="Mpirje" />
        </div>
        {(rezultati.mpirjeTe || []).length > 0 && <div style={{ fontSize: 12, color: 'var(--mu)' }}>Te: {rezultati.mpirjeTe.map((id) => u(id).emri).join(', ')}</div>}
        <div className="hint">Nesër në mëngjes Lëviz pyet si është shpatulla. Po është më keq, seanca e radhës lehtësohet vetë.</div>
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button className="btn pr" style={{ flex: 1 }} disabled={pas === null || (kaCeles && celesi === null)} onClick={ruajTani}>Ruaje</button>
          <button className="btn gh" onClick={() => { if (window.confirm('Ta hedh këtë seancë pa e ruajtur?')) hidh(); }}>Mos e ruaj</button>
        </div>
      </div>
    </div>
  );
}
