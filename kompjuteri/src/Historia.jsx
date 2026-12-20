// Historia (mokapi 2, H): ditët dhe minutat.
import { useState } from 'react';
import { koha, emriIFokusit, emriINivelit } from './teksti.js';
import { permbledhja, ditetEMuajit, minutatPerJave } from '../../perbashket/historia.js';
import { MUAJT, DITET_KALENDAR, ditaEJaves, ditaShkurt } from '../../perbashket/datat.js';

export default function Historia({ seancat }) {
  const sot = Date.now();
  const d = new Date(sot);
  const [muaji, setMuaji] = useState({ viti: d.getFullYear(), muaji: d.getMonth() + 1 });
  const p = permbledhja(seancat, sot);
  const ditet = ditetEMuajit(seancat, muaji.viti, muaji.muaji);
  const javet = minutatPerJave(seancat, sot, 12);
  const maks = Math.max(30, ...javet.map((j) => j.minuta));
  const iPari = new Date(muaji.viti, muaji.muaji - 1, 1);
  const neMuaj = new Date(muaji.viti, muaji.muaji, 0).getDate();
  const bosh = ditaEJaves(iPari);
  const levizMuajin = (n) => setMuaji((m) => { const x = new Date(m.viti, m.muaji - 1 + n, 1); return { viti: x.getFullYear(), muaji: x.getMonth() + 1 }; });
  const eshteSot = (dita) => muaji.viti === d.getFullYear() && muaji.muaji === d.getMonth() + 1 && dita === d.getDate();
  const minMuaji = Object.values(ditet).reduce((a, x) => a + x.minuta, 0);

  return (
    <div className="main" style={{ flexDirection: 'column', overflowY: 'auto' }}>
      <div className="kpi">
        <div className="card"><b>{p.java.seanca} <small style={{ fontSize: 14, color: 'var(--mu)' }}>seanca</small></b><span>këtë javë · {p.java.minuta} min</span></div>
        <div className="card"><b className="mono">{Math.floor(p.muaji.minuta / 60)}:{String(p.muaji.minuta % 60).padStart(2, '0')}</b><span>orë:min në {MUAJT[d.getMonth()]} · {p.muaji.seanca} seanca</span></div>
        <div className="card"><b>{p.javetRresht}</b><span>javë rresht me ≥ 3 seanca</span></div>
        <div className="card"><b>{seancat.length}</b><span>seanca gjithsej</span></div>
      </div>
      <div style={{ display: 'flex', gap: 20, minHeight: 0 }}>
        <div className="card" style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <button className="ic" onClick={() => levizMuajin(-1)}>‹</button>
            <div className="h2" style={{ margin: 0, minWidth: 150, textAlign: 'center' }}>{MUAJT[muaji.muaji - 1]} {muaji.viti}</div>
            <button className="ic" onClick={() => levizMuajin(1)}>›</button>
            <span style={{ flex: 1 }} /><span style={{ color: 'var(--mu)', fontSize: 12.5 }}>{Object.keys(ditet).length} ditë · {minMuaji} min · <i style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: 'var(--sh)' }} /> shpatulla</span>
          </div>
          <div className="kal">
            {DITET_KALENDAR.map((x) => <div key={x} className="em">{x}</div>)}
            {Array.from({ length: bosh }, (_, k) => <div key={`b${k}`} />)}
            {Array.from({ length: neMuaj }, (_, k) => {
              const dita = k + 1;
              const x = ditet[dita];
              return (
                <div key={dita} className={`dt${x ? ' po' : ''}${eshteSot(dita) ? ' sot' : ''}`} title={x ? `${x.seanca} seanca · ${x.minuta} min` : ''}>
                  {dita}{x && <b>{x.minuta}′</b>}{x?.shpatulla && <i />}
                </div>
              );
            })}
          </div>
        </div>
        <div className="card" style={{ width: 380, flex: 'none' }}>
          <div className="h2">Minutat për javë</div>
          <div className="shtyllat">
            {javet.map((j) => (
              <div key={j.fillimi} title={`${j.minuta} min`}>
                <span style={{ color: 'var(--mu)' }}>{j.minuta || ''}</span>
                <i style={{ height: `${(j.minuta / maks) * 80}%` }} />
                <span>{Number(j.fillimi.slice(8))}</span>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--mu2)', marginTop: 6 }}>12 javët e fundit · numri = dita e hënë e javës</div>
        </div>
      </div>
      <div className="card">
        <div className="h2">Seancat</div>
        {seancat.length === 0 && <div className="bosh">Ende asnjë seancë. E para ruhet këtu kur mbaron.</div>}
        {seancat.slice(0, 50).map((s) => (
          <div className="row" key={s.id}>
            <span style={{ width: 70, color: 'var(--mu)' }}>{ditaShkurt(s.kur)}</span>
            <div className="nm">{emriIFokusit(s.fokusi)}{s.niveli ? ` · ${emriINivelit(s.niveli)}` : ''}
              <small>{s.ushtrimet.length} ushtrime{s.ndjesia ? ` · ${{ lehte: 'shumë e lehtë', mire: 'siç duhej', veshtire: 'shumë e vështirë' }[s.ndjesia]}` : ''}{s.mbaroi ? '' : ' · e pambaruar'}</small>
            </div>
            <span className="q">{koha(s.kohezgjatja)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
