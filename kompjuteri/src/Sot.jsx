// «Sot» (mokapi 1, A): zgjedhjet majtas, programi i ndërtuar djathtas.
import { useState } from 'react';
import Figura from './Figura.jsx';
import {
  u, koha, emriIFokusit, emriINivelit, FORMATET_EMRAT, pershkrimiIPunes, sasia, sasiaNeBllok,
  rreshtatEPunes, shumaEPjeses, unike, emratEMuskujve, FOKUSET_E_EKRANIT, FORMATET_SIPAS_FOKUSIT, shenimiINivelit, tekstiIHequrave,
} from './teksti.js';
import { PAJISJA } from '../../perbashket/modelet.js';
import { nderro, meLehte, meVeshtire } from './gjen.js';

const STATIKE = { kembet: 1, krahet: 1, 'gjoksi-shpina': 0.9, barku: 1, mix: 1, kardio: 1, funksional: 0.5, levizshmeri: 1 };

export default function Sot({ zgjedhjet, ndryshoZgjedhjet, program, ndertoRi, vendosProgram, fillo, info, mesazhi, ruajTeTeMite }) {
  const [z, setZ] = useState(zgjedhjet);
  const [hapurPajisja, setHapurPajisja] = useState(false);
  const vendos = (k, v) => setZ((x) => {
    const r = { ...x, [k]: v };
    if (k === 'fokusi' && !FORMATET_SIPAS_FOKUSIT(v).includes(r.formati)) r.formati = 'auto';
    return r;
  });
  const ndryshuar = JSON.stringify(z) !== JSON.stringify(zgjedhjet);
  const ndertoMeZgjedhjet = () => { ndryshoZgjedhjet(z); ndertoRi(z); };

  const opsionet = { pajisja: zgjedhjet.pajisja };
  const zevendeso = (fn, id) => {
    const r = fn(program, id, opsionet);
    if (r) vendosProgram(r.program);
  };

  const ng = shumaEPjeses(program, 'ngrohja');
  const pu = shumaEPjeses(program, 'puna');
  const sh = shumaEPjeses(program, 'shtrirja');
  const hequr = tekstiIHequrave(program);

  const rreshtiIUshtrimit = (id, q, key, figuraStatike) => {
    const x = u(id);
    return (
      <div className="row" key={key}>
        <Figura lloji={x.figura} statike={figuraStatike} />
        <div className="nm">{x.emri}
          <small>{x.kercim ? 'kërcim · ' : ''}{x.njeanshem ? 'çdo anë · ' : ''}shkalla {x.shkalla} · {emratEMuskujve(x.muskujt)}</small>
        </div>
        <span className="q">{q}</span>
        <button className="ii" onClick={() => info(id)} title="Forma e saktë">i</button>
        <button className="ic" onClick={() => zevendeso(nderro, id)} title="Një ushtrim tjetër me të njëjtën lëvizje">⇄ Ndërro</button>
        <button className="ic" onClick={() => zevendeso(meLehte, id)} disabled={!meLehte(program, id, opsionet)} title="Më lehtë: një shkallë poshtë">−</button>
        <button className="ic" onClick={() => zevendeso(meVeshtire, id)} disabled={!meVeshtire(program, id, opsionet)} title="Më vështirë: një shkallë lart">+</button>
      </div>
    );
  };

  return (
    <div className="main">
      <div className="card majtas">
        <div className="h2">Çfarë do të punosh sot?</div>
        <div className="focus">
          {FOKUSET_E_EKRANIT.map(([k, emri, fig]) => (
            <button key={k} className={`fc${z.fokusi === k ? ' on' : ''}`} onClick={() => vendos('fokusi', k)}>
              <Figura lloji={fig} statike={STATIKE[k]} />{emri}
            </button>
          ))}
        </div>
        <div className="h3">Vështirësia</div>
        <div className="seg">
          {[1, 2, 3, 4, 5].map((n) => <button key={n} className={z.niveli === n ? 'on' : ''} onClick={() => vendos('niveli', n)}>{n}</button>)}
        </div>
        <div className="lvl-note"><b style={{ color: 'var(--tx)' }}>{emriINivelit(z.niveli)}</b> · {shenimiINivelit(z.niveli)}</div>
        <div className="h3">Minutat</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16 }}>
          <div className="big mono" style={{ minWidth: 92 }}>{z.minutat} <small>min</small></div>
          <div style={{ flex: 1 }}>
            <input type="range" min="5" max="60" step="5" value={z.minutat} onChange={(e) => vendos('minutat', Number(e.target.value))} aria-label="Minutat" />
            <div className="ticks"><span>5</span><span>15</span><span>30</span><span>45</span><span>60</span></div>
          </div>
        </div>
        <div className="h3">Formati</div>
        <div className="chips">
          {FORMATET_SIPAS_FOKUSIT(z.fokusi).map((f) => (
            <button key={f} className={`chip${z.formati === f ? ' on' : ''}`} onClick={() => vendos('formati', f)}>{FORMATET_EMRAT[f]}</button>
          ))}
        </div>
        <div className="h3">Kufijtë</div>
        <div className="tg">Pallat (pa kërcime, as litar)
          <button className={`sw${z.pallat ? ' on' : ''}`} onClick={() => vendos('pallat', !z.pallat)} aria-pressed={z.pallat} aria-label="Pallat" />
        </div>
        <div className="tg">Shpatulla e djathtë
          <select value={z.shpatulla} onChange={(e) => vendos('shpatulla', Number(e.target.value))}>
            <option value={1}>Faza 1 · Qetësim</option><option value={2}>Faza 2 · Forcim i lehtë</option>
            <option value={3}>Faza 3 · Forcim</option><option value={4}>Faza 4 · Kthim</option><option value={0}>Pa kufizim</option>
          </select>
        </div>
        <div className="tg" style={{ cursor: 'pointer' }} onClick={() => setHapurPajisja((v) => !v)}>Pajisja
          <span style={{ color: 'var(--mu)', fontSize: 12.5, textAlign: 'right' }}>
            {z.pajisja.length === 0 ? 'asgjë' : z.pajisja.length === Object.keys(PAJISJA).length ? 'të gjitha' : `${z.pajisja.length} nga ${Object.keys(PAJISJA).length}`} {hapurPajisja ? '▾' : '›'}
          </span>
        </div>
        {hapurPajisja && (
          <div className="pajisja-lista">
            {Object.entries(PAJISJA).map(([k, emri]) => (
              <label key={k}><input type="checkbox" checked={z.pajisja.includes(k)}
                onChange={(e) => vendos('pajisja', e.target.checked ? [...z.pajisja, k] : z.pajisja.filter((p) => p !== k))} />{emri}</label>
            ))}
          </div>
        )}
        <div className="tg">Ngrohja dhe shtrirja
          <button className={`sw${z.ngrohjaShtrirja ? ' on' : ''}`} onClick={() => vendos('ngrohjaShtrirja', !z.ngrohjaShtrirja)} aria-pressed={z.ngrohjaShtrirja} aria-label="Ngrohja dhe shtrirja" />
        </div>
        <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
          <button className="btn pr" style={{ flex: 1, opacity: ndryshuar ? 1 : 0.75 }} onClick={ndertoMeZgjedhjet}>Ndërto programin</button>
        </div>
      </div>

      <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="h2" style={{ margin: 0 }}>{emriIFokusit(program.fokusi)} · {emriINivelit(program.niveli)}</div>
          <span className="tag">{pershkrimiIPunes(program)}</span>
          <span style={{ flex: 1 }} />
          <span className="big mono" style={{ fontSize: 24 }}>{koha(program.gjithsej)}</span>
        </div>
        <div className="tl">
          {program.hapat.map((h, i) => (
            <div key={i} style={{ flex: h.sek, background: h.pjesa === 'ngrohja' ? 'var(--ng)' : h.pjesa === 'shtrirja' ? 'var(--sh)' : h.lloji === 'pushim' ? 'var(--ps)' : 'var(--pu)' }} />
          ))}
        </div>
        <div className="legend">
          {ng > 0 && <span><i style={{ background: 'var(--ng)' }} />Ngrohja {koha(ng)}</span>}
          <span><i style={{ background: 'var(--pu)' }} />Puna {koha(program.hapat.filter((h) => h.pjesa === 'puna' && h.lloji !== 'pushim').reduce((a, h) => a + h.sek, 0))}</span>
          <span><i style={{ background: 'var(--ps)' }} />Pushimet {koha(program.hapat.filter((h) => h.pjesa === 'puna' && h.lloji === 'pushim').reduce((a, h) => a + h.sek, 0))}</span>
          {sh > 0 && <span><i style={{ background: 'var(--sh)' }} />Shtrirja {koha(sh)}</span>}
        </div>

        <div className="lista">
          {ng > 0 && (
            <div className="grp">
              <div className="grp-h"><span className="dot" style={{ background: 'var(--ng)' }} />Ngrohja · {unike(program, 'ngrohja').length} lëvizje<span className="sp" /><span>{koha(ng)}</span></div>
              <div className="chips" style={{ gap: 6 }}>
                {unike(program, 'ngrohja').map((id) => <button key={id} className="chip" onClick={() => info(id)} title="Forma">{u(id).emri}</button>)}
              </div>
            </div>
          )}
          <div className="grp">
            <div className="grp-h"><span className="dot" style={{ background: 'var(--pu)' }} />{pershkrimiIPunes(program)}<span className="sp" /><span>{koha(pu)}</span></div>
            {rreshtatEPunes(program).map((r, i) => (r.blloku ? (
              <div key={`b${i}`} style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 12, color: 'var(--ac)', margin: '6px 0 4px' }}>
                  {r.blloku.menyra === 'amrap' ? `AMRAP ${r.blloku.sek / 60} min · sa më shumë raunde (rreth ${r.blloku.rratheVleresim})`
                    : `${r.blloku.rrathe} raunde për kohë · kufiri ${r.blloku.sek / 60} min`}
                </div>
                {r.blloku.ushtrimet.map((x, j) => rreshtiIUshtrimit(x.ushtrimi, sasiaNeBllok(x), `b${i}-${j}`))}
              </div>
            ) : rreshtiIUshtrimit(r.hapi.ushtrimi, r.hapi.emom || r.hapi.seri ? sasia(r.hapi) : (r.here > 1 ? `${r.hapi.sek} s × ${r.here}` : `${r.hapi.sek} s`), r.hapi.ushtrimi)))}
          </div>
          {sh > 0 && (
            <div className="grp">
              <div className="grp-h"><span className="dot" style={{ background: 'var(--sh)' }} />Shtrirja · muskujt që punuan<span className="sp" /><span>{koha(sh)}</span></div>
              <div className="chips" style={{ gap: 6 }}>
                {unike(program, 'shtrirja').map((id) => <button key={id} className="chip" onClick={() => info(id)} title="Forma">{u(id).emri}{u(id).njeanshem ? ' (çdo anë)' : ''}</button>)}
              </div>
            </div>
          )}
          {(hequr || mesazhi) && <div className="hint">{[mesazhi, hequr].filter(Boolean).join(' ')}</div>}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button className="btn pr" style={{ flex: 1, fontSize: 16 }} onClick={fillo}>▶ Fillo</button>
          <button className="btn" onClick={() => ndertoRi(zgjedhjet)} title="Të njëjtat zgjedhje, ushtrime të tjera">🎲 Një tjetër</button>
          {ruajTeTeMite && ['rrathe', 'seri'].includes(program.formati) && <button className="btn" onClick={ruajTeTeMite} title="Ruaje si program tëndin, për ta ndryshuar">☆ Ruaje te Të mitë</button>}
        </div>
      </div>
    </div>
  );
}
