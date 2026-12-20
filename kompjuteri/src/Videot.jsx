// «Videot e mia» (mokapi 1, D): video → ushtrim i ri, → ushtrim i bibliotekës, ose → e prerë në copa.
import { useMemo, useRef, useState } from 'react';
import VideoLoop, { urlEVideos } from './Video.jsx';
import { koha } from './teksti.js';
import { BIBLIOTEKA } from '../../perbashket/biblioteka/index.js';
import { MODELET } from '../../perbashket/modelet.js';
import { teDhenatERe, ushtrimIRi, pastroTeDhenat, copatNgaKufijte, pershkrimiILidhjes, MODELET_E_LEJUARA } from '../../perbashket/videot.js';

const IDTE = new Set(BIBLIOTEKA.map((x) => x.id));
const EMRI = Object.fromEntries(BIBLIOTEKA.map((x) => [x.id, x.emri]));
const ZGJEDHJET_E_BIBLIOTEKES = BIBLIOTEKA.filter((x) => x.lloji !== 'ngrohje').sort((a, b) => a.emri.localeCompare(b.emri));
const SHPEJTESITE = [0.5, 0.75, 1, 1.25, 1.5];
const madhesia = (b) => (b >= 1e9 ? `${(b / 1e9).toFixed(1).replace('.', ',')} GB` : b >= 1e6 ? `${Math.round(b / 1e6)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);
const sek = (t) => { const s = Math.max(0, Math.round(t)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

function UshtrimiIm({ x, ndrysho, kompakt }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
      <input className="kerko" style={{ width: kompakt ? 170 : 220 }} value={x.emri} maxLength={60} onChange={(e) => ndrysho({ emri: e.target.value })} aria-label="Emri i ushtrimit" />
      <select className="kerko" style={{ width: 170 }} value={x.modeli} onChange={(e) => ndrysho({ modeli: e.target.value })} aria-label="Lloji i lëvizjes" title="Lloji i lëvizjes: gjeneratori e vendos aty ku duhet">
        {MODELET_E_LEJUARA.map((m) => <option key={m} value={m}>{MODELET[m].emri}</option>)}
      </select>
      <select className="kerko" style={{ width: 120 }} value={x.matja} onChange={(e) => ndrysho({ matja: e.target.value })} aria-label="Matja">
        <option value="perseritje">përsëritje</option><option value="kohe">kohë</option>
      </select>
      {!kompakt && (
        <select className="kerko" style={{ width: 110 }} value={x.shkalla} onChange={(e) => ndrysho({ shkalla: Number(e.target.value) })} aria-label="Shkalla" title="Vështirësia 1–10, si te biblioteka">
          {Array.from({ length: 10 }, (_, k) => <option key={k} value={k + 1}>shkalla {k + 1}</option>)}
        </select>
      )}
      <button className={`chip sm${x.njeanshem ? ' on' : ''}`} onClick={() => ndrysho({ njeanshem: !x.njeanshem })}>çdo anë</button>
      <button className={`chip sm${x.kercim ? ' on' : ''}`} onClick={() => ndrysho({ kercim: !x.kercim })} title="Me kërcim: s'del te «Pallat»">kërcim</button>
      <button className={`chip sm${x.shpatulla ? ' on' : ''}`} onClick={() => ndrysho({ shpatulla: !x.shpatulla })} title="Rëndon shpatullën: del vetëm nga Faza 3">rëndon shpatullën</button>
    </div>
  );
}

export default function Videot({ videot, rilexo, ndertoMeVideot }) {
  const [zgjedhur, setZgjedhur] = useState(() => videot[0]?.uuid ?? null);
  const [tani, setTani] = useState(0);
  const [kerko, setKerko] = useState('');
  const lojtari = useRef(null);
  // Ndryshimet shfaqen menjëherë (që shkrimi të mos humbasë shkronja), pastaj ruhen te SQLite.
  const [lokale, setLokale] = useState({});
  const v = videot.find((x) => x.uuid === zgjedhur) || videot[0] || null;
  const K = v?.kohezgjatja || 0;
  const d = v ? pastroTeDhenat(lokale[v.uuid] || v.teDhenat || teDhenatERe(K), K, IDTE) : null;

  const ruaj = async (ndr) => {
    const teDhenat = pastroTeDhenat({ ...d, ...ndr }, K, IDTE);
    setLokale((l) => ({ ...l, [v.uuid]: teDhenat }));
    await window.leviz.videot.ruaj(v.uuid, { teDhenat });
    rilexo();
  };
  const shto = async (dosje) => {
    const reja = await window.leviz.videot.shto(dosje);
    const l = await rilexo();
    if (reja.length) setZgjedhur(reja[0]); else if (!zgjedhur && l[0]) setZgjedhur(l[0].uuid);
  };
  const hiq = async () => {
    if (!window.confirm(`Ta heq «${v.emri}» nga lista? Skedari në disk nuk fshihet.`)) return;
    await window.leviz.videot.hiq(v.uuid);
    const l = await rilexo();
    setZgjedhur(l[0]?.uuid ?? null);
  };
  const lidhu = (lloji) => {
    if (lloji === d.lidhja?.lloji) return;
    if (lloji === 'ri') ruaj({ lidhja: { lloji: 'ri', ushtrimi: ushtrimIRi(v.emri.replace(/\.[^.]+$/, '').slice(0, 60)) } });
    else if (lloji === 'biblioteka') ruaj({ lidhja: { lloji: 'biblioteka', id: 'squat' } });
    else ruaj({ lidhja: { lloji: 'copa', copat: copatNgaKufijte([], K) } });
  };
  const kerkoni = (t) => (t || '').toLowerCase().replaceAll('ë', 'e').replaceAll('ç', 'c');
  const opsionet = useMemo(() => ZGJEDHJET_E_BIBLIOTEKES.filter((x) => !kerko || kerkoni(x.emri).includes(kerkoni(kerko))), [kerko]);

  const kufijte = d?.lidhja?.lloji === 'copa' ? d.lidhja.copat.slice(1).map((c) => c.fillimi) : [];
  const priteKetu = () => ruaj({ lidhja: { lloji: 'copa', copat: copatNgaKufijte([...kufijte, tani], K, d.lidhja.copat) } });
  const hiqKufirin = (k) => ruaj({ lidhja: { lloji: 'copa', copat: copatNgaKufijte(kufijte.filter((_, j) => j !== k), K, d.lidhja.copat.filter((_, j) => j !== k + 1)) } });
  const ndryshoCopen = (k, ndr) => ruaj({ lidhja: { lloji: 'copa', copat: d.lidhja.copat.map((c, j) => (j === k ? { ...c, ...ndr } : c)) } });

  const gjithsej = videot.reduce((a, x) => a + (x.madhesia || 0), 0);
  const kaUshtrime = videot.some((x) => x.teDhenat?.lidhja);
  const perqind = (t) => `${K ? (100 * t) / K : 0}%`;

  return (
    <div className="main" style={{ gap: 16 }}>
      <div style={{ width: 470, flex: 'none', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <div className="h2" style={{ margin: 0 }}>Videot e mia</div>
          <span style={{ color: 'var(--mu)', fontSize: 12.5 }}>{videot.length} video{videot.length ? ` · ${madhesia(gjithsej)}` : ''} · lexohen në vend</span>
          <span style={{ flex: 1 }} />
          <button className="btn sm" onClick={() => shto(false)}>+ Video…</button>
          <button className="btn sm" onClick={() => shto(true)}>+ Dosje…</button>
        </div>
        {videot.length === 0 && (
          <div className="card" style={{ color: 'var(--mu)', lineHeight: 1.6 }}>
            Shto videot e tua (MP4, MOV, WEBM). Lëviz nuk i kopjon: i lexon aty ku janë.
            <br />Pastaj secilën e lidh si <b style={{ color: 'var(--tx)' }}>ushtrim të ri</b>, si videon tënde për një <b style={{ color: 'var(--tx)' }}>ushtrim të bibliotekës</b>, ose e <b style={{ color: 'var(--tx)' }}>pret në copa</b> (një seancë e gjatë → shumë ushtrime).
          </div>
        )}
        <div className="video-grid">
          {videot.map((x) => (
            <button key={x.uuid} className={`video-karta${x.uuid === zgjedhur ? ' on' : ''}`} onClick={() => setZgjedhur(x.uuid)}>
              <div className="vthumb">
                {x.mungon ? <span className="mungon">Skedari s'gjendet</span> : <video src={`${urlEVideos(x.uuid)}#t=${Math.min(1, (x.kohezgjatja || 2) / 2)}`} preload="metadata" muted />}
                {x.kohezgjatja > 0 && <span className="du">{sek(x.kohezgjatja)}</span>}
              </div>
              <div className="vemri">{x.emri}</div>
              <div className="vlidhja">{pershkrimiILidhjes(x.teDhenat, (id) => EMRI[id] || id)}</div>
            </button>
          ))}
        </div>
        <button className="btn pr" style={{ marginTop: 'auto' }} disabled={!kaUshtrime} onClick={ndertoMeVideot}
          title={kaUshtrime ? 'Gjeneratori zgjedh vetëm ushtrimet që kanë video' : 'Lidh të paktën një video me një ushtrim'}>
          Ndërto program mbi videot e mia
        </button>
      </div>

      {!v ? (
        <div className="card" style={{ flex: 1, display: 'grid', placeItems: 'center', color: 'var(--mu)' }}>Zgjidh ose shto një video.</div>
      ) : (
        <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflowY: 'auto' }}>
          {v.mungon ? (
            <div className="hint">Skedari s'gjendet më aty ku ishte. Shtoje sërish nga vendi i ri: Lëviz e njeh nga gjurma dhe lidhjet mbeten.</div>
          ) : (
            <VideoLoop key={v.uuid} ref={lojtari} v={{ ...d, uuid: v.uuid, paZe: d.paZe }} luan={false} kontrolle style={{ width: '100%', height: 260, borderRadius: 10 }}
              ngaKoha={setTani}
              ngaMeta={(dur) => { if (Number.isFinite(dur) && Math.abs(dur - K) > 0.3) window.leviz.videot.ruaj(v.uuid, { kohezgjatja: dur, teDhenat: pastroTeDhenat(v.teDhenat || teDhenatERe(dur), dur, IDTE) }).then(rilexo); }} />
          )}
          <div style={{ margin: '12px 0 4px', fontSize: 12, color: 'var(--mu)', display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ flex: 1 }}>{d.lidhja?.lloji === 'copa' ? 'Copat: shëno ku nis ushtrimi tjetër gjatë shikimit' : 'Pikat: fillimi dhe fundi i pjesës që luhet në përsëritje'}</span>
            <span>{sek(tani)} / {sek(K)}</span>
          </div>
          <div className="vija-kohes" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); if (lojtari.current && K) lojtari.current.currentTime = ((e.clientX - r.left) / r.width) * K; }}>
            {d.lidhja?.lloji === 'copa'
              ? kufijte.map((t, k) => <div key={t} className="kufiri" style={{ left: perqind(t) }} title={`${sek(t)} · kliko × poshtë për ta hequr`} />)
              : <div className="zona" style={{ left: perqind(d.fillimi), right: `calc(100% - ${perqind(d.fundi)})` }} />}
            <div className="tani" style={{ left: perqind(tani) }} />
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            {d.lidhja?.lloji === 'copa' ? (
              <button className="btn sm" onClick={priteKetu} disabled={!K}>✂ Prije këtu ({sek(tani)})</button>
            ) : (
              <>
                <button className="btn sm" onClick={() => ruaj({ fillimi: tani })} disabled={!K}>⟦ Fillimi këtu ({sek(tani)})</button>
                <button className="btn sm" onClick={() => ruaj({ fundi: tani })} disabled={!K}>Fundi këtu ({sek(tani)}) ⟧</button>
                <span style={{ fontSize: 12, color: 'var(--ac)', alignSelf: 'center' }}>{sek(d.fillimi)}–{sek(d.fundi)}</span>
              </>
            )}
          </div>

          <div className="forma-videos">
            <span>Emri</span>
            <input className="kerko" defaultValue={v.emri} key={`emri-${v.uuid}`} onBlur={(e) => window.leviz.videot.ruaj(v.uuid, { emri: e.target.value }).then(rilexo)} aria-label="Emri i videos" />
            <span>Lidhe si</span>
            <div className="seg">
              {[['ri', 'Ushtrim i ri'], ['biblioteka', 'Ushtrim i bibliotekës'], ['copa', 'Prije në copa']].map(([k, t]) => (
                <button key={k} className={d.lidhja?.lloji === k ? 'on' : ''} onClick={() => lidhu(k)}>{t}</button>
              ))}
            </div>
            {d.lidhja?.lloji === 'ri' && (<><span>Ushtrimi</span><UshtrimiIm x={d.lidhja.ushtrimi} ndrysho={(n) => ruaj({ lidhja: { lloji: 'ri', ushtrimi: { ...d.lidhja.ushtrimi, ...n } } })} /></>)}
            {d.lidhja?.lloji === 'biblioteka' && (
              <>
                <span>Ushtrimi</span>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  <input className="kerko" style={{ width: 150 }} placeholder="🔍 Kërko…" value={kerko} onChange={(e) => setKerko(e.target.value)} />
                  <select className="kerko" style={{ width: 260 }} value={d.lidhja.id} onChange={(e) => ruaj({ lidhja: { lloji: 'biblioteka', id: e.target.value } })} aria-label="Ushtrimi i bibliotekës">
                    {!opsionet.some((x) => x.id === d.lidhja.id) && <option value={d.lidhja.id}>{EMRI[d.lidhja.id]}</option>}
                    {opsionet.map((x) => <option key={x.id} value={x.id}>{x.emri}</option>)}
                  </select>
                  <span style={{ fontSize: 12, color: 'var(--mu)' }}>gjeneratori e shfaq këtë video kur zgjedh këtë ushtrim</span>
                </div>
              </>
            )}
            {d.lidhja?.lloji === 'copa' && (
              <>
                <span>Copat</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {d.lidhja.copat.map((c, k) => (
                    <div key={`${c.fillimi}-${k}`} className="copa">
                      <button className="chip sm" onClick={() => { if (lojtari.current) lojtari.current.currentTime = c.fillimi; }} style={{ whiteSpace: 'nowrap', flex: 'none' }} title="Shko te fillimi i copës">▶ {sek(c.fillimi)}–{sek(c.fundi)}</button>
                      <UshtrimiIm kompakt x={c} ndrysho={(n) => ndryshoCopen(k, n)} />
                      {k > 0 && <button className="ii" onClick={() => hiqKufirin(k - 1)} title="Bashkoje me copën para">×</button>}
                    </div>
                  ))}
                </div>
              </>
            )}
            <span>Luajtja</span>
            <div className="chips" style={{ gap: 6 }}>
              <button className={`chip sm${d.perserit ? ' on' : ''}`} onClick={() => ruaj({ perserit: !d.perserit })}>Në përsëritje</button>
              <button className={`chip sm${d.pasqyre ? ' on' : ''}`} onClick={() => ruaj({ pasqyre: !d.pasqyre })}>Pasqyrë</button>
              <button className={`chip sm${d.paZe ? ' on' : ''}`} onClick={() => ruaj({ paZe: !d.paZe })}>Pa zë</button>
              <select className="kerko" style={{ width: 130 }} value={d.shpejtesia} onChange={(e) => ruaj({ shpejtesia: Number(e.target.value) })} aria-label="Shpejtësia">
                {SHPEJTESITE.map((s) => <option key={s} value={s}>Shpejtësia {String(s).replace('.', ',')}×</option>)}
              </select>
            </div>
            <span>iPhone-i</span>
            <div style={{ fontSize: 12.5, color: 'var(--mu)' }}>Kalojnë vetëm të dhënat (vendimi 6). Kopjoje videon vetë te iPhone-i: Lëviz e njeh nga gjurma dhe lidhjet vijnë vetë.</div>
          </div>
          <div style={{ display: 'flex', marginTop: 14 }}>
            <span style={{ flex: 1, fontSize: 12, color: 'var(--mu2)' }}>{madhesia(v.madhesia)} · {koha(Math.round(K))}</span>
            <button className="btn gh sm" onClick={hiq}>Hiqe nga lista</button>
          </div>
        </div>
      )}
    </div>
  );
}
