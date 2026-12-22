// Lojtari (mokapi 1, B). Hapësira = pauzë, → = kalo, ← = mbrapa, Esc = mbaro.
// Koha matet nga ora (performance.now), jo nga numërimi i tik-ave, që të mos rrëshqasë.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Figura from './Figura.jsx';
import VideoLoop from './Video.jsx';
import { u, koha, sasiaNeBllok, videoE } from './teksti.js';
import { zeri } from './zeri.js';
import { nderro, meLehte, meVeshtire } from './gjen.js';
import { vendimiIDhimbjes } from '../../perbashket/shpatulla.js';
import { GATI_MS, etiketaEHapit as etiketa, nentitulliIHapit, kontrolliShkurt } from '../../perbashket/ecuria.js';
import { zgjatHapin, PERGATITJA_SHTESE } from '../../perbashket/pergatitja.js';

const nentitulli = (h) => nentitulliIHapit(h, u(h.ushtrimi));
import { RrjetaEDhimbjes, TEKSTI_I_VENDIMIT } from './Shpatulla.jsx';

const NGJYRA = { ngrohja: 'var(--ng)', puna: 'var(--pu)', shtrirja: 'var(--sh)' };

export default function Lojtari({ program, vendosProgram, opsionet, mbaro, info, infoHapur, rehab = false }) {
  const hapat = program.hapat;
  const [i, setI] = useState(-1);
  const [luan, setLuan] = useState(true);
  const [tani, setTani] = useState(() => performance.now());
  const [raundet, setRaundet] = useState({});
  const baza = useRef(0);
  const nisur = useRef(performance.now());
  const ngjarjet = useRef([]);
  const fillimi = useRef(Date.now());
  const njoftuar = useRef(new Set());
  const mbaruar = useRef(false);
  // Vetëm te shpatulla: dhimbja gjatë seancës dhe mpirja.
  const [dhimbja, setDhimbja] = useState(null);
  const [mesazhi, setMesazhi] = useState(null);
  const dhimbjaMax = useRef(null);
  const mpirjeTe = useRef([]);

  useEffect(() => { const t = setInterval(() => setTani(performance.now()), 100); return () => clearInterval(t); }, []);

  const hapi = i >= 0 ? hapat[i] : null;
  const kohezgjatja = i < 0 ? GATI_MS : hapi.sek * 1000;
  const kaluar = baza.current + (luan ? tani - nisur.current : 0);
  const mbetur = Math.max(0, kohezgjatja - kaluar);
  const perKohe = hapi?.lloji === 'blloku' && hapi.menyra === 'perkohe';

  const perfundo = useCallback((plote) => {
    if (mbaruar.current) return;
    mbaruar.current = true;
    ngjarjet.current.push({ lloji: 'mbaro', kur: Date.now() });
    if (plote) zeri.fund();
    mbaro({ kur: fillimi.current, ngjarjet: ngjarjet.current, plote, raundet, dhimbjaGjate: dhimbjaMax.current, mpirjeTe: [...new Set(mpirjeTe.current)] });
  }, [mbaro, raundet]);

  const shko = useCallback((j) => {
    if (j >= hapat.length) { perfundo(true); return; }
    const jj = Math.max(0, j);
    if (i < 0 && ngjarjet.current.length === 0) {
      fillimi.current = Date.now();
      ngjarjet.current.push({ lloji: 'nis', kur: Date.now() });
    }
    setI(jj);
    baza.current = 0;
    nisur.current = performance.now();
    njoftuar.current = new Set();
    setMesazhi(null);
    if (!luan) { setLuan(true); ngjarjet.current.push({ lloji: 'vazhdo', kur: Date.now() }); }
    const h = hapat[jj];
    if (h.lloji === 'pushim') zeri.pushim(); else zeri.fillo();
  }, [hapat, i, luan, perfundo]);

  const ndrysho = useCallback(() => {
    if (luan) {
      baza.current += performance.now() - nisur.current;
      setLuan(false);
      if (i >= 0) ngjarjet.current.push({ lloji: 'pauze', kur: Date.now() });
    } else {
      nisur.current = performance.now();
      setLuan(true);
      if (i >= 0) ngjarjet.current.push({ lloji: 'vazhdo', kur: Date.now() });
    }
  }, [luan, i]);

  const mbrapa = useCallback(() => {
    if (i < 0) return;
    if (kaluar > 3000 || i === 0) { baza.current = 0; nisur.current = performance.now(); njoftuar.current = new Set(); }
    else shko(i - 1);
  }, [i, kaluar, shko]);

  // Kalon te ushtrimi tjetër (pa seritë e mbetura të këtij).
  const kaloUshtrimin = useCallback(() => {
    const id = hapat[Math.max(0, i)]?.ushtrimi;
    const j = hapat.findIndex((h, k) => k > i && h.lloji === 'ushtrim' && h.ushtrimi !== id);
    if (j < 0) perfundo(true); else shko(j);
  }, [hapat, i, perfundo, shko]);
  const pauzo = () => {
    if (!luan) return;
    baza.current += performance.now() - nisur.current;
    setLuan(false);
    if (i >= 0) ngjarjet.current.push({ lloji: 'pauze', kur: Date.now() });
  };
  const shenoDhimbjen = (n) => {
    setDhimbja(n);
    dhimbjaMax.current = Math.max(dhimbjaMax.current ?? 0, n);
    const v = vendimiIDhimbjes(n);
    setMesazhi(v === 'vazhdo' ? null : { lloji: v, teksti: TEKSTI_I_VENDIMIT[v] });
    if (v === 'ndalo') pauzo();
  };
  const shenoMpirjen = () => {
    const id = hapat[Math.max(0, i)]?.ushtrimi || tjetriId();
    if (id) mpirjeTe.current.push(id);
    pauzo();
    setMesazhi({ lloji: 'mpirje', teksti: 'U shënua. Ndalo këtë ushtrim. Po ikën shpejt, vazhdo me tjetrin; po s\'ikën, ose vjen me dobësi në dorë, mbylle seancën.' });
  };
  const tjetriId = () => hapat.slice(Math.max(0, i)).find((h) => h.lloji === 'ushtrim')?.ushtrimi;

  const ndalo = useCallback(() => {
    if (window.confirm('Ta mbyll seancën këtu? Koha e bërë ruhet si «e pambaruar».')) perfundo(false);
  }, [perfundo]);

  // Fundi i hapit, bip-et 3-2-1 dhe ndërrimi i anës.
  useEffect(() => {
    if (!luan || mbaruar.current) return;
    if (mbetur <= 0) { shko(i + 1); return; }
    const sek = Math.ceil(mbetur / 1000);
    if ((kohezgjatja >= 8000 || hapi?.pergatitu) && sek <= 3 && !njoftuar.current.has(sek)) { njoftuar.current.add(sek); zeri.numero(); }
    if (hapi?.njeanshem && hapi.lloji === 'ushtrim' && !hapi.perseritje && kaluar >= kohezgjatja / 2 && !njoftuar.current.has('ana')) {
      njoftuar.current.add('ana'); zeri.ana();
    }
  }, [tani]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const t = (e) => {
      if (infoHapur) return;
      if (e.key === ' ') { e.preventDefault(); ndrysho(); }
      else if (e.key === 'ArrowRight') shko(i + 1);
      else if (e.key === 'ArrowLeft') mbrapa();
      else if (e.key === 'Escape') ndalo();
    };
    window.addEventListener('keydown', t);
    return () => window.removeEventListener('keydown', t);
  }, [ndrysho, shko, mbrapa, ndalo, i, infoHapur]);

  // Segmentet: ngrohja një, çdo hap pune një, shtrirja një.
  const segmentet = useMemo(() => {
    const s = [];
    hapat.forEach((h, j) => {
      if (h.lloji === 'pushim') return;
      if (h.pjesa !== 'puna') {
        const e = s[s.length - 1];
        if (e && e.pjesa === h.pjesa) { e.deri = j; return; }
      }
      s.push({ pjesa: h.pjesa, nga: j, deri: j });
    });
    return s;
  }, [hapat]);

  const mbetenGjithsej = (i < 0 ? program.gjithsej * 1000 : hapat.slice(i + 1).reduce((a, h) => a + h.sek * 1000, 0) + mbetur) / 1000;
  const tjetri = hapat.slice(Math.max(0, i) + (i < 0 ? 0 : 1)).find((h) => h.lloji !== 'pushim');
  const pushim = hapi?.lloji === 'pushim';
  const iDukshmi = pushim || i < 0 ? tjetri : hapi;
  const figuraId = iDukshmi?.lloji === 'blloku' ? iDukshmi.ushtrimet[0].ushtrimi : iDukshmi?.ushtrimi;
  const pergatitu = !!hapi?.pergatitu;
  const ngjyra = i < 0 ? 'var(--mu)' : pergatitu ? 'var(--pg)' : pushim ? 'var(--ps)' : NGJYRA[hapi.pjesa];
  const raporti = perKohe ? Math.min(1, kaluar / kohezgjatja) : mbetur / kohezgjatja;

  const zevendeso = (fn) => {
    const id = hapi?.ushtrimi;
    if (!id) return;
    const r = fn(program, id, opsionet);
    if (r) vendosProgram(r.program);
  };
  const mundTeNdrysho = hapi?.lloji === 'ushtrim' && hapi.pjesa === 'puna';

  return (
    <div className="lojtari">
      <div className="segbar">
        {segmentet.map((s, k) => {
          const bere = i > s.deri;
          const tani_ = i >= s.nga && i <= s.deri;
          const c = NGJYRA[s.pjesa];
          return <div key={k} style={{ background: bere ? c : tani_ ? `linear-gradient(90deg, ${c} ${Math.round((1 - (s.nga === s.deri ? raporti : (i - s.nga) / (s.deri - s.nga + 1))) * 100)}%, var(--line) 0)` : undefined }} />;
        })}
      </div>
      <div style={{ display: 'flex', gap: 40, flex: 1, minHeight: 0 }}>
        <div className="card" style={{ width: 480, flex: 'none', display: 'grid', placeItems: 'center', position: 'relative', padding: 0 }}>
          {figuraId && (videoE(figuraId)
            ? <VideoLoop key={figuraId} v={videoE(figuraId)} luan={luan && !pushim && i >= 0} style={{ width: '100%', height: '100%', borderRadius: 12 }} />
            : <Figura ushtrimi={u(figuraId)} ndalur={!luan} shpejtesia={pushim || i < 0 ? 0.45 : 1} style={{ width: 400, height: 400 }} />)}
          {(pushim || i < 0) && tjetri && <div style={{ position: 'absolute', top: 14, left: 16, color: pergatitu ? 'var(--pg)' : 'var(--ps)', fontSize: 12, fontWeight: 600, letterSpacing: 1 }}>PASTAJ</div>}
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div className="etiketa" style={{ color: ngjyra }}>{i < 0 ? 'Bëhu gati' : etiketa(hapat, i)}</div>
          {hapi?.lloji === 'blloku' ? (
            <>
              <div style={{ fontSize: 34, fontWeight: 700, margin: '6px 0 4px' }}>
                {hapi.menyra === 'amrap' ? `${hapi.sek / 60} minuta` : `${hapi.rrathe} raunde`}
              </div>
              <div style={{ color: 'var(--mu)', fontSize: 15, marginBottom: 6 }}>
                {hapi.menyra === 'amrap' ? 'Bëji me radhë, pa ndalesë. Numëro raundet.' : `Sa më shpejt, me formë të mirë. Kufiri ${hapi.sek / 60} min.`}
              </div>
              {hapi.ushtrimet.map((r) => (
                <div className="blloku-rresht" key={r.ushtrimi}><b>{sasiaNeBllok(r)}</b>{u(r.ushtrimi).emri}{r.njeanshem ? ' (çdo anë)' : ''}
                  <span style={{ flex: 1 }} /><button className="ii" onClick={() => info(r.ushtrimi)}>i</button></div>
              ))}
            </>
          ) : (
            <>
              <div style={{ fontSize: 38, fontWeight: 700, margin: '6px 0 2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {pushim || i < 0 ? (tjetri?.lloji === 'blloku' ? (tjetri.menyra === 'amrap' ? 'AMRAP' : 'Për kohë') : u(tjetri?.ushtrimi)?.emri) : u(hapi.ushtrimi).emri}
              </div>
              <div style={{ color: 'var(--mu)', fontSize: 15 }}>
                {pushim || i < 0 ? (tjetri?.lloji === 'ushtrim' ? `Tjetri: ${nentitulli(tjetri)}` : 'Merr frymë') : nentitulli(hapi)}
              </div>
            </>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 40, margin: hapi?.lloji === 'blloku' ? '12px 0' : '20px 0' }}>
            <div className={`ring${hapi?.lloji === 'blloku' ? ' vogel' : ''}`}>
              <svg viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="#2a303b" strokeWidth="6" />
                <circle cx="50" cy="50" r="45" fill="none" stroke={i < 0 ? '#8a93a2' : pergatitu ? '#5aa9ff' : pushim ? '#3fcf8e' : '#ff7a50'} strokeWidth="6" strokeLinecap="round"
                  strokeDasharray="282.7" strokeDashoffset={282.7 * (1 - raporti)} />
              </svg>
              <div className="t"><div>
                <b className="mono">{koha(Math.ceil((perKohe ? kaluar : mbetur) / 1000))}</b>
                <span>{perKohe ? `kufiri ${koha(hapi.sek)}` : `nga ${koha(kohezgjatja / 1000)}`}{!luan ? ' · pauzë' : ''}</span>
              </div></div>
            </div>
            {hapi?.lloji === 'ushtrim' && !pushim && u(hapi.ushtrimi).info?.levizja && (
              <div style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--mu)', minWidth: 0 }}>
                <div style={{ color: 'var(--tx)', fontWeight: 600, marginBottom: 2 }}>Kujdes</div>
                {u(hapi.ushtrimi).info.levizja.slice(0, 3).map((t) => <div key={t}>• {t}</div>)}
                {u(hapi.ushtrimi).info.kontrolli && <div className="kontr">✓ {kontrolliShkurt(u(hapi.ushtrimi).info)}</div>}
              </div>
            )}
            {pergatitu && (
              <button className="btn" style={{ fontSize: 18, padding: '12px 20px' }} onClick={() => vendosProgram(zgjatHapin(program, i))}
                title="Shto 5 sekonda për t'u përgatitur">+{PERGATITJA_SHTESE} s</button>
            )}
            {hapi?.lloji === 'blloku' && (
              <div className="numeruesi">
                <span style={{ color: 'var(--mu)' }}>Raunde</span>
                <b className="big mono">{raundet[i] || 0}</b>
                <button className="btn" onClick={() => setRaundet((r) => ({ ...r, [i]: (r[i] || 0) + 1 }))}>+1 raund</button>
                {perKohe && <button className="btn pr" onClick={() => shko(i + 1)}>✓ Mbarova</button>}
              </div>
            )}
          </div>
          {rehab ? (
            <div style={{ marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <span style={{ color: 'var(--mu)', fontSize: 13 }}>Dhimbja tani</span>
                <div style={{ flex: 1, maxWidth: 400 }}><RrjetaEDhimbjes vlera={dhimbja} ndrysho={shenoDhimbjen} e_vogel /></div>
                <button className="btn sm mpirje" onClick={shenoMpirjen} title="Ndalon ushtrimin dhe e shënon">Mpirje</button>
                {(hapi?.ushtrimi || (pushim && tjetri?.ushtrimi)) && <button className="btn sm" onClick={() => info(hapi?.ushtrimi || tjetri.ushtrimi)}>ⓘ Forma</button>}
              </div>
              {mesazhi && (
                <div className={mesazhi.lloji === 'ule' ? 'hint' : 'ishp kuq'} style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }}>
                  <span style={{ flex: 1 }}>{mesazhi.teksti}</span>
                  {(mesazhi.lloji === 'ndalo' || mesazhi.lloji === 'mpirje') && <button className="btn sm" onClick={kaloUshtrimin}>Kalo te ushtrimi tjetër</button>}
                </div>
              )}
            </div>
          ) : (
          <div style={{ display: 'flex', gap: 10, marginBottom: 22 }}>
            <button className="btn" disabled={!mundTeNdrysho || !meLehte(program, hapi?.ushtrimi, opsionet)} onClick={() => zevendeso(meLehte)}>↓ Më lehtë</button>
            <button className="btn" disabled={!mundTeNdrysho} onClick={() => zevendeso(nderro)}>⇄ Ndërro</button>
            <button className="btn" disabled={!mundTeNdrysho || !meVeshtire(program, hapi?.ushtrimi, opsionet)} onClick={() => zevendeso(meVeshtire)}>↑ Më vështirë</button>
            {(hapi?.ushtrimi || (pushim && tjetri?.ushtrimi)) && <button className="btn" onClick={() => info(hapi?.ushtrimi || tjetri.ushtrimi)}>ⓘ Forma</button>}
          </div>
          )}
          <div className="ctl">
            <button className="cb" onClick={mbrapa} title="Mbrapa (←)">⏮</button>
            <button className="cb pl" onClick={ndrysho} title="Pauzë (Hapësira)">{luan ? '❚❚' : '▶'}</button>
            <button className="cb" onClick={() => shko(i + 1)} title="Kalo (→)">⏭</button>
            <div style={{ marginLeft: 24, color: 'var(--mu)' }}>Mbeten <b className="mono" style={{ color: 'var(--tx)' }}>{koha(Math.ceil(mbetenGjithsej))}</b></div>
            <span style={{ flex: 1 }} />
            <button className="btn gh" onClick={ndalo} title="Mbaro (Esc)">✕ Mbaro</button>
          </div>
          {!pushim && i >= 0 && tjetri && (
            <div className="row" style={{ marginTop: 'auto', padding: '10px 12px', background: 'var(--p1)', border: '1px solid var(--line)' }}>
              <span style={{ color: hapat[i + 1]?.pergatitu ? 'var(--pg)' : 'var(--ps)', fontSize: 12, fontWeight: 600, width: 130 }}>
                {hapat[i + 1]?.pergatitu ? `PËRGATITU ${hapat[i + 1].sek} s` : hapat[i + 1]?.lloji === 'pushim' ? `PAS PUSHIMIT ${hapat[i + 1].sek} s` : 'PASTAJ'}
              </span>
              {tjetri.lloji === 'blloku'
                ? <div className="nm">{tjetri.menyra === 'amrap' ? 'AMRAP' : 'Për kohë'}<small>{tjetri.ushtrimet.length} ushtrime</small></div>
                : (<><Figura ushtrimi={u(tjetri.ushtrimi)} statike={0.6} /><div className="nm">{u(tjetri.ushtrimi).emri}<small>{nentitulli(tjetri)}</small></div></>)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
