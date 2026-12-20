// «Shpatulla e djathtë» (mokapi 2, G + J2): plani 12-javor, i përditshëm, që ecën sipas dhimbjes.
import { useMemo, useState } from 'react';
import Figura from './Figura.jsx';
import { u, koha } from './teksti.js';
import {
  FAZAT, JAVET_E_PLANIT, kriteretPerFazen, paralajmerimIMpirjes,
} from '../../perbashket/shpatulla.js';
import { dataEPlote, ditaShkurt } from '../../perbashket/datat.js';
import { dita as ditaEPlanit, programiPerSot } from '../../perbashket/seancaEDites.js';

const DITA = 86400000;
const EMRAT_E_DITEVE = { A: 'Dita A · ngarkesa', B: 'Dita B · e lehtë (kontroll, lëvizshmëri)' };
const PERSHKRIMI_I_FAZES = {
  1: 'izometrikë, lëvizshmëri, pa dhimbje',
  2: 'llastiku i lehtë, rrotullimet, tërheqja',
  3: 'krahu në 90°, llastiku i rëndë · A/B',
  4: 'mbi kokë, shtytje, kthim i ngadaltë · A/B',
};
const SHENJAT_E_MJEKUT = 'Ndalo dhe shko te mjeku po ke: mpirje të re që s\'ikën, ose që vjen me dobësi a të ftohtë në dorë; dobësi të papritur të krahut; dhimbje që të zgjon natën; ënjtje, skuqje ose ethe; dhimbje pas një rrëzimi.';

const ngjyraEDhimbjes = (n) => (n <= 3 ? 'g' : n <= 5 ? 'y' : 'r');
export function RrjetaEDhimbjes({ vlera, ndrysho, e_vogel }) {
  return (
    <div className="pgrid" style={e_vogel ? { gap: 4 } : undefined}>
      {Array.from({ length: 11 }, (_, n) => (
        <button key={n} className={`pn ${ngjyraEDhimbjes(n)}${vlera === n ? ' on' : ''}`} onClick={() => ndrysho(n)} aria-pressed={vlera === n}
          style={e_vogel ? { minWidth: 26, height: 26 } : undefined}>{n}</button>
      ))}
    </div>
  );
}

export const TEKSTI_I_VENDIMIT = {
  vazhdo: 'Në rregull. Vazhdo.',
  ule: 'Ule: llastik më i lehtë, më pak lëvizje, ose më ngadalë.',
  ndalo: 'Ndalo këtë ushtrim. Seanca tjetër shkon një hap mbrapa.',
};

function Grafiku({ seancat, sot }) {
  const nga = sot - 28 * DITA;
  const pikat = seancat.filter((s) => s.kur >= nga).sort((a, b) => a.kur - b.kur);
  const x = (kur) => 10 + ((kur - nga) / (28 * DITA)) * 320;
  const y = (n) => 100 - n * 9;
  const vija = (fusha) => pikat.filter((s) => Number.isInteger(s[fusha])).map((s) => `${x(s.kur).toFixed(1)},${y(s[fusha])}`).join(' ');
  return (
    <>
      <svg viewBox="0 0 340 120" style={{ width: '100%', height: 120 }}>
        <rect x="0" y={y(10)} width="340" height={y(5.5) - y(10)} fill="rgba(255,107,107,.06)" />
        <rect x="0" y={y(5.5)} width="340" height={y(3.5) - y(5.5)} fill="rgba(255,209,102,.06)" />
        <line x1="0" y1={y(3)} x2="340" y2={y(3)} stroke="#3fcf8e" strokeDasharray="3 3" opacity=".5" />
        <text x="336" y={y(3) - 4} fill="#3fcf8e" fontSize="9" textAnchor="end">kufiri 3</text>
        <polyline fill="none" stroke="#8a93a2" strokeWidth="1.5" strokeDasharray="4 3" points={vija('dhimbjaPara')} />
        <polyline fill="none" stroke="#ff7a50" strokeWidth="2.5" points={vija('dhimbjaMax')} />
        {pikat.filter((s) => Number.isInteger(s.dhimbjaMax)).map((s) => <circle key={`m${s.kur}`} cx={x(s.kur)} cy={y(s.dhimbjaMax)} r="2.8" fill="#ff7a50" />)}
        {pikat.filter((s) => s.mpirje).map((s) => <circle key={s.kur} cx={x(s.kur)} cy={y(s.dhimbjaMax ?? 0)} r="4" fill="#5aa9ff" />)}
        <text x="10" y="116" fill="#626b7a" fontSize="10">{ditaShkurt(nga)}</text>
        <text x="330" y="116" fill="#626b7a" fontSize="10" textAnchor="end">sot</text>
      </svg>
      <div className="legend">
        <span><i style={{ background: '#ff7a50' }} />më e larta gjatë seancës</span>
        <span><i style={{ background: '#8a93a2' }} />para seancës</span>
        <span><i style={{ background: '#5aa9ff', borderRadius: '50%' }} />mpirje</span>
      </div>
      {pikat.length === 0 && <div style={{ color: 'var(--mu2)', fontSize: 12, marginTop: 6 }}>Grafiku mbushet pas seancës së parë.</div>}
    </>
  );
}

export default function Shpatulla({ gjendja, vendosGjendjen, seancat, fillo, info }) {
  const sot = Date.now();
  const [para, setPara] = useState(null); // { dhimbja, mengjesi } kur hapet pyetja para seancës
  const d = useMemo(() => (gjendja?.fillimiIPlanit ? ditaEPlanit({ gjendja, seancat, sot }) : null), [gjendja, seancat]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!gjendja?.fillimiIPlanit) {
    return (
      <div className="main" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div className="card" style={{ width: 620 }}>
          <div className="h2">Shpatulla e djathtë · plani 3-mujor</div>
          <div style={{ color: 'var(--mu)', lineHeight: 1.6 }}>
            12 javë, <b style={{ color: 'var(--tx)' }}>çdo ditë</b> rreth 25–30 min, me llastikët dhe me peshën e trupit.
            Nis butë (izometrikë dhe lëvizshmëri) dhe rëndohet çdo javë. Nga java 6, ditët ndërrohen:
            <b style={{ color: 'var(--tx)' }}> A</b> me ngarkesë, <b style={{ color: 'var(--tx)' }}>B</b> e lehtë, që tendini të pushojë pa humbur asnjë ditë.
          </div>
          <div style={{ display: 'flex', gap: 8, margin: '14px 0' }}>
            {FAZAT.map((f) => (
              <div key={f.faza} className="ph-step"><b>{f.faza} · {f.emri}</b><span>javët {f.javet[0]}–{f.javet[1]}<br />{PERSHKRIMI_I_FAZES[f.faza]}</span></div>
            ))}
          </div>
          <div className="ishp">Lëviz ndjek dhimbjen tënde dhe <b>pyet</b> para çdo kalimi faze; s'kalon kurrë vetë. Nuk zëvendëson mjekun dhe fizioterapistin: tregoju planin.</div>
          <div className="ishp kuq">{SHENJAT_E_MJEKUT}</div>
          <button className="btn pr" style={{ width: '100%', marginTop: 14 }}
            onClick={() => { const d = new Date(); d.setHours(0, 0, 0, 0); vendosGjendjen({ faza: 1, fillimiIPlanit: d.getTime() }); }}>
            Nis planin sot
          </button>
        </div>
      </div>
    );
  }

  const { shp, faza, plani, eFundit, sotBere, parashikimi } = d;
  const kriteret = kriteretPerFazen(faza, shp, sot);
  const mpirja = paralajmerimIMpirjes(shp);
  const fz = FAZAT[faza - 1];

  const rreshtat = [];
  for (const h of parashikimi.hapat) {
    if (h.lloji !== 'ushtrim') continue;
    const r = rreshtat.find((x) => x.id === h.ushtrimi);
    if (r) continue;
    rreshtat.push({ id: h.ushtrimi, seri: h.seri, perseritje: h.perseritje, sek: h.sek, njeanshem: h.njeanshem });
  }
  const doza = (r) => {
    const x = u(r.id);
    if (r.perseritje) return `${r.seri} × ${r.perseritje}${r.njeanshem ? ' / krah' : ''}`;
    const sek = r.njeanshem ? Math.floor((r.sek - 5) / 2) : r.sek;
    return `${r.seri} × ${sek} s${r.njeanshem ? ' / krah' : ''}${x.lloji === 'shtrirje' ? '' : ''}`;
  };

  const kaloFazen = (n) => {
    if (!window.confirm(n > faza
      ? `Kalon në Fazën ${n} · ${FAZAT[n - 1].emri}? Ushtrimet bëhen më të rënda. Po ke dyshime, pyet fizioterapistin.`
      : `Kthehesh në Fazën ${n} · ${FAZAT[n - 1].emri}?`)) return;
    vendosGjendjen({ ...gjendja, faza: n });
  };

  const nisSeancen = () => {
    fillo(programiPerSot({ gjendja, seancat, sot, dhimbja: para.dhimbja, mengjesi: para.mengjesi }));
    setPara(null);
  };

  return (
    <div className="main" style={{ flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', gap: 10 }}>
        {FAZAT.map((f) => {
          const gjendjaF = f.faza < faza ? 'done' : f.faza === faza ? 'on' : '';
          return (
            <div key={f.faza} className={`ph-step ${gjendjaF}`}>
              <b>{f.faza} · {f.emri}</b><span>{PERSHKRIMI_I_FAZES[f.faza]}<br />javët {f.javet[0]}–{f.javet[1]}</span>
              <i>{f.faza < faza ? '✓' : f.faza === faza ? `java ${plani.javaNeFaze} në fazë` : ''}</i>
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12.5, color: 'var(--mu)' }}>
        <span>Java <b style={{ color: 'var(--tx)' }}>{Math.min(plani.javaEPlanit, JAVET_E_PLANIT)}</b> nga {JAVET_E_PLANIT}{plani.mbaroiPlani ? ' · plani mbaroi, vazhdo me Fazën 4 si mirëmbajtje' : ''}</span>
        <div style={{ display: 'flex', gap: 3, flex: 1 }}>
          {Array.from({ length: JAVET_E_PLANIT }, (_, k) => {
            const fazaEJaves = FAZAT.find((f) => k + 1 >= f.javet[0] && k + 1 <= f.javet[1]).faza;
            return <div key={k} title={`Java ${k + 1} · Faza ${fazaEJaves}`} style={{ flex: 1, height: 6, borderRadius: 3, background: k + 1 < plani.javaEPlanit ? 'var(--ac)' : k + 1 === plani.javaEPlanit ? 'linear-gradient(90deg, var(--ac) 50%, var(--line) 0)' : 'var(--line)', opacity: fazaEJaves % 2 ? 1 : 0.8 }} />;
          })}
        </div>
        <span>nisur {dataEPlote(gjendja.fillimiIPlanit)}</span>
      </div>

      <div style={{ display: 'flex', gap: 16, flex: 1, minHeight: 0 }}>
        <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="h2" style={{ margin: 0 }}>Seanca e sotme · Faza {faza}</div>
            <span className="tag">{plani.kaDiteB ? EMRAT_E_DITEVE[plani.dita] : 'e njëjta çdo ditë'}</span>
            <span className="tag">≈ {Math.round(parashikimi.gjithsej / 60)} min</span>
            <span style={{ flex: 1 }} />
            <select value={faza} onChange={(e) => kaloFazen(Number(e.target.value))} title="Ndrysho fazën (me pyetje)">
              {FAZAT.map((f) => <option key={f.faza} value={f.faza}>Faza {f.faza}</option>)}
            </select>
          </div>
          {sotBere && <div className="hint" style={{ borderStyle: 'solid', color: '#c9f5df', borderColor: 'rgba(63,207,142,.5)', background: 'rgba(63,207,142,.08)' }}>✓ Seanca e sotme u bë. Nesër vjen {plani.kaDiteB ? `dita ${plani.dita}` : 'e radhës'}.</div>}
          {parashikimi.lehtesim > 0 && <div className="hint">Sot më e lehtë: {parashikimi.lehtesim === 2 ? 'seanca e fundit pati dhimbje 6+, prandaj një hap mbrapa.' : 'mëngjesi pas seancës së fundit ishte më keq, prandaj një seri më pak.'}</div>}
          <div className="grp-h" style={{ marginTop: 12 }}><span className="dot" style={{ background: 'var(--pu)' }} />
            {rreshtat.length} ushtrime · java {Math.min(plani.javaNeFaze, fz.javet[1] - fz.javet[0] + 1)} e fazës · të dy krahët, i djathti i pari<span className="sp" /><span>{koha(parashikimi.gjithsej)}</span></div>
          <div className="lista">
            {rreshtat.map((r) => {
              const x = u(r.id);
              return (
                <div className="row" key={r.id}>
                  <Figura lloji={x.figura} />
                  <div className="nm">{x.emri}<small>{x.pajisja.includes('llastik-rende') ? 'llastiku i rëndë · ' : x.pajisja.includes('llastik-lehte') ? 'llastiku i lehtë · ' : 'pesha e trupit · '}{x.info?.ndjen}</small></div>
                  <span className="q" style={{ minWidth: 90 }}>{doza(r)}</span>
                  <button className="ii" onClick={() => info(r.id)}>i</button>
                </div>
              );
            })}
          </div>
          <button className="btn pr" style={{ marginTop: 10 }} onClick={() => setPara({ dhimbja: null, mengjesi: null })}>
            ▶ {sotBere ? 'Bëje sërish' : 'Fillo'} · do të pyes për dhimbjen para dhe pas
          </button>
        </div>
        <div style={{ width: 380, display: 'flex', flexDirection: 'column', gap: 14, flex: 'none', overflowY: 'auto' }}>
          <div className="card">
            <div className="h2" style={{ fontSize: 15 }}>Dhimbja · 4 javët e fundit</div>
            <Grafiku seancat={shp} sot={sot} />
          </div>
          {mpirja && <div className="ishp kuq" style={{ marginTop: 0 }}>{mpirja.teksti}</div>}
          <div className="card">
            <div className="h2" style={{ fontSize: 15 }}>Rregulli i dhimbjes</div>
            <div className="rule"><span className="pn g on">0–3</span>{TEKSTI_I_VENDIMIT.vazhdo}</div>
            <div className="rule"><span className="pn y on">4–5</span>{TEKSTI_I_VENDIMIT.ule}</div>
            <div className="rule"><span className="pn r on">6+</span>{TEKSTI_I_VENDIMIT.ndalo}</div>
            <div className="rule" style={{ color: 'var(--mu)' }}>Mëngjesin pas: po s'është kthyer si më parë, seanca e radhës lehtësohet vetë.</div>
          </div>
          {faza < 4 && (
            <div className="card">
              <div className="h2" style={{ fontSize: 15 }}>Për Fazën {faza + 1} duhen</div>
              {kriteret.kriteret.map((k) => <div key={k.teksti} className={`crit${k.ok ? ' ok' : ''}`}>{k.ok ? '✓' : '○'} {k.teksti}</div>)}
              <div style={{ fontSize: 12, color: 'var(--mu)', marginTop: 8 }}>Kur plotësohen, Lëviz <b style={{ color: 'var(--tx)' }}>pyet</b>. Kalimi nuk bëhet kurrë vetë. Po s'plotësohen në kohë, faza zgjatet: s'ka gjë.</div>
              {kriteret.gati && <button className="btn pr" style={{ width: '100%', marginTop: 10 }} onClick={() => kaloFazen(faza + 1)}>Gati. Kalo në Fazën {faza + 1}?</button>}
            </div>
          )}
        </div>
      </div>

      {para && (
        <>
          <div className="fleta-sfond" onClick={() => setPara(null)} />
          <div className="fleta" style={{ width: 480 }} role="dialog" aria-label="Para se të nisësh">
            <div style={{ display: 'flex', alignItems: 'center' }}><div className="h2" style={{ margin: 0, flex: 1 }}>Para se të nisësh</div><button className="ic" onClick={() => setPara(null)}>✕</button></div>
            <div className="card" style={{ marginTop: 12, background: 'var(--p2)' }}>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>Sa të dhemb shpatulla tani?</div>
              <RrjetaEDhimbjes vlera={para.dhimbja} ndrysho={(n) => setPara((p) => ({ ...p, dhimbja: n }))} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--mu)', marginTop: 4 }}><span>aspak</span><span>më e keqja</span></div>
            </div>
            {eFundit && !eFundit.mengjesi && (
              <div className="card" style={{ marginTop: 10, background: 'var(--p2)' }}>
                <div style={{ fontWeight: 600, marginBottom: 8 }}>Si ishte mëngjesi pas seancës së fundit ({ditaShkurt(eFundit.kur)})?</div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[['me-mire', 'Më mirë'], ['njesoj', 'Njësoj'], ['me-keq', 'Më keq']].map(([k, t]) => (
                    <button key={k} className={`btn sm${para.mengjesi === k ? ' pr' : ''}`} style={{ flex: 1 }} onClick={() => setPara((p) => ({ ...p, mengjesi: k }))}>{t}</button>
                  ))}
                </div>
              </div>
            )}
            {para.dhimbja !== null && para.dhimbja >= 4 && (
              <div className="hint">{para.dhimbja >= 6
                ? 'Dhimbja 6+: sot pa forcim. Bëj vetëm lëvizjet më të lehta (lavjerrësi, izometrikët e butë). Po vazhdon kështu disa ditë, fol me fizioterapistin.'
                : 'Dhimbja 4–5: sot një seri më pak te çdo ushtrim.'}</div>
            )}
            <div className="card" style={{ marginTop: 10, fontSize: 13, color: 'var(--mu)', background: 'var(--p2)' }}>
              <div style={{ color: 'var(--tx)', fontWeight: 600, marginBottom: 4 }}>Sot: Faza {faza} · {plani.kaDiteB ? `dita ${plani.dita}` : `java ${plani.javaNeFaze}`} · ≈ {Math.round(parashikimi.gjithsej / 60)} min</div>
              {rreshtat.map((r) => u(r.id).emri).join(' · ')}
            </div>
            <div className="ishp kuq">{SHENJAT_E_MJEKUT}</div>
            <button className="btn pr" style={{ width: '100%', marginTop: 14, padding: 14 }} disabled={para.dhimbja === null} onClick={nisSeancen}>
              ▶ {para.dhimbja >= 6 ? 'Vetëm lëvizjet e lehta' : 'Fillo'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
