// «iPhone-i» (mokapi 5, K6, ana e PC-së): kodi QR për lidhjen, gjendja, «Harroje».
// Sinkronizimi nis VETËM nga iPhone-i («Sinkronizo tani»); këtu shihet çfarë ndodhi.
import { useEffect, useState } from 'react';
import { ditaShkurt, dataEPlote, kohaEDites } from '../../perbashket/datat.js';

const api = window.leviz;

const CFARE_KALON = [
  ['Seancat dhe historia', 'shtohen, s\'fshihen'],
  ['Shpatulla: faza; dhimbja është te seancat', 'i fundit fiton'],
  ['Programet e mia', 'i ndryshuari i fundit'],
  ['Zgjedhjet, progresioni, pesha', 'i fundit fiton'],
  ['Videot', 'jo: skedarët rrinë ku janë'],
];

export default function Iphone() {
  const [g, setG] = useState(null);
  const [tani, setTani] = useState(Date.now());
  useEffect(() => {
    api.iphone.gjendja().then(setG);
    const hiq = api.iphone.ndegjo((lloji, te) => { if (lloji === 'gjendja') setG(te); });
    const t = setInterval(() => setTani(Date.now()), 1000);
    return () => { hiq(); clearInterval(t); };
  }, []);
  if (!g) return <div className="main" />;
  const mbetur = g.kodi ? Math.max(0, Math.ceil((g.kodi.skadon - tani) / 1000)) : 0;

  return (
    <div className="main" style={{ gap: 16 }}>
      <div className="card" style={{ width: 460, flex: 'none', alignSelf: 'flex-start' }}>
        <div className="h2">iPhone-i</div>
        {g.lidhur ? (
          <>
            <div className="tg">I lidhur<b>{g.lidhur.emri}</b></div>
            <div className="tg">Që nga<span>{dataEPlote(g.lidhur.lidhur)}</span></div>
            <div className="tg">Sinkronizimi i fundit
              <span>{g.lidhur.sinkronizuar ? `${ditaShkurt(g.lidhur.sinkronizuar)} ${kohaEDites(g.lidhur.sinkronizuar)}` : 'ende jo'}</span>
            </div>
            {g.lidhur.permbledhja && <div className="okej">{g.lidhur.permbledhja}</div>}
            <div style={{ color: 'var(--mu)', fontSize: 13, marginTop: 10 }}>
              Për të sinkronizuar: te iPhone-i, <b>⚙ › Kompjuteri › Sinkronizo tani</b>. Lëviz duhet të jetë i hapur këtu, në të njëjtin Wi-Fi.
            </div>
            <button className="btn gh" style={{ marginTop: 14 }}
              onClick={() => { if (window.confirm(`Ta harroj «${g.lidhur.emri}»? Seancat që erdhën mbeten. Për t'u lidhur sërish duhet kodi QR.`)) api.iphone.harroje().then(setG); }}>
              Harroje iPhone-in
            </button>
          </>
        ) : g.kodi ? (
          <>
            <div style={{ color: 'var(--mu)', fontSize: 13.5 }}>Hap <b>Kamerën</b> e iPhone-it dhe drejtoje te kodi. Prek njoftimin «Hap në Lëviz».</div>
            <div style={{ background: '#fff', borderRadius: 12, padding: 10, width: 260, margin: '14px auto' }}>
              <svg viewBox={`0 0 ${g.kodi.qr.madhesia} ${g.kodi.qr.madhesia}`} width="240" height="240" shapeRendering="crispEdges" aria-label="Kodi QR i lidhjes">
                <path d={g.kodi.qr.d} fill="#000" />
              </svg>
            </div>
            <div style={{ textAlign: 'center', color: 'var(--mu)', fontSize: 12.5 }}>
              Wi-Fi i shtëpisë · i fshehtëzuar (AES-256-GCM) · vlen edhe <b className="mono" style={{ color: 'var(--tx)' }}>{Math.floor(mbetur / 60)}:{String(mbetur % 60).padStart(2, '0')}</b> · një herë
            </div>
            <button className="btn gh" style={{ marginTop: 12 }} onClick={() => api.iphone.mbyllKodin().then(setG)}>Mbylle kodin</button>
          </>
        ) : (
          <>
            <div style={{ color: 'var(--mu)', fontSize: 13.5, lineHeight: 1.6 }}>
              Lidhe iPhone-in një herë me një kod QR. Pastaj, sa herë shtyp «Sinkronizo tani» te iPhone-i, seancat dhe programet kalojnë në të dyja anët, brenda Wi-Fi-t të shtëpisë. Asgjë s'del në internet.
            </div>
            <button className="btn pr" style={{ marginTop: 14 }} onClick={() => api.iphone.kodi().then(setG)}>⇄ Lidhu</button>
            {g.gabim === 'portat' && <div className="hint">Portat 47881–47885 janë të zëna. Mbyll programin që i përdor dhe provo sërish.</div>}
            <div style={{ color: 'var(--mu2)', fontSize: 12, marginTop: 10 }}>
              Herën e parë Windows-i mund të pyesë për murin mbrojtës (firewall): lejo vetëm «Rrjetet private».
            </div>
          </>
        )}
        {!g.adresat?.length && <div className="hint">Ky kompjuter s'duket i lidhur me një Wi-Fi shtëpie (s'ka adresë 192.168.x.x / 10.x.x.x).</div>}
      </div>
      <div className="card" style={{ width: 380, flex: 'none', alignSelf: 'flex-start' }}>
        <div className="h3" style={{ marginTop: 0 }}>Çfarë kalon</div>
        {CFARE_KALON.map(([a, b]) => <div className="tg" key={a}>{a}<span style={{ color: 'var(--mu)', fontSize: 12.5, textAlign: 'right' }}>{b}</span></div>)}
        <div style={{ color: 'var(--mu2)', fontSize: 12, marginTop: 10 }}>Protokolli i Bollëkut dhe i Muzikës, me porta të veta. Çelësi lind te kodi QR dhe s'kalon kurrë nëpër rrjet.</div>
      </div>
    </div>
  );
}
