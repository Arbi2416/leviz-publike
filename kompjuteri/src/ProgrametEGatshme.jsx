// «Programet e gatshme» (mokapi 4): 12 shabllone majtas, zgjedhjet e çastit dhe parapamja djathtas.
import { useMemo, useState } from 'react';
import { u, koha, rreshtatEPunes, sasia, sasiaNeBllok, pershkrimiIPunes } from './teksti.js';
import { ndertoProgramin } from './gjen.js';
import { TE_GATSHMET, etiketat, hyrjaEShabllonit, minutatEShabllonit } from '../../perbashket/teGatshmet.js';
import { NIVELET } from '../../perbashket/modelet.js';
import { fareERe } from '../../perbashket/rastesia.js';

const FORMATET_PER_TE_MITE = new Set(['rrathe', 'seri']);

export default function ProgrametEGatshme({ zgjedhjet, ndryshoZgjedhjet, seancat, progresioni, fillo, info, ruajTeTeMite, kujto, ruajKujtesen }) {
  const [id, setId] = useState(() => kujto?.id || TE_GATSHMET[0].id);
  const sh = TE_GATSHMET.find((s) => s.id === id) || TE_GATSHMET[0];
  const zgj = kujto?.sipas?.[sh.id] || {};
  const [fara, setFara] = useState(fareERe);
  const niveli = zgj.niveli ?? sh.niveli ?? zgjedhjet.niveli;
  const minutat = zgj.minutat ?? sh.minutat[2];
  const minutet = minutatEShabllonit(sh);
  const [mesazhi, setMesazhi] = useState('');

  const vendos = (ndr) => ruajKujtesen({ id: sh.id, sipas: { ...(kujto?.sipas || {}), [sh.id]: { niveli, minutat, ...ndr } } });
  const zgjidh = (s) => { setId(s.id); setMesazhi(''); ruajKujtesen({ ...(kujto || {}), id: s.id }); };

  const program = useMemo(() => {
    try {
      const p = ndertoProgramin(hyrjaEShabllonit(sh, {
        niveli, minutat, pallat: zgjedhjet.pallat, pajisja: zgjedhjet.pajisja, shpatulla: zgjedhjet.shpatulla,
        ngrohjaShtrirja: true, historia: seancat.slice(0, 12).map((s) => ({ kur: s.kur, ushtrimet: s.ushtrimet })),
        zhvendosjet: progresioni.zhvendosjet, perseritjet: progresioni.perseritjet, sot: Date.now(), fara,
      }));
      return { ...p, gatshem: { id: sh.id, emri: sh.emri } };
    } catch (e) {
      return { gabim: e.message };
    }
  }, [sh, niveli, minutat, zgjedhjet.pallat, zgjedhjet.pajisja, zgjedhjet.shpatulla, seancat, progresioni, fara]);

  const rreshtat = program.gabim ? [] : rreshtatEPunes(program);
  const kercimeTeLejuara = niveli >= 3 && !sh.paKercime && !zgjedhjet.pallat;

  return (
    <div className="main" style={{ gap: 16 }}>
      <div className="card" style={{ flex: 1, minWidth: 0, overflowY: 'auto' }}>
        <div className="grid-gatshme">
          {TE_GATSHMET.map((s) => (
            <button key={s.id} className={`kartegatshme${s.id === sh.id ? ' on' : ''}`} onClick={() => zgjidh(s)}>
              <span className="ikona">{s.ikona}</span>
              <b>{s.emri}</b>
              <div className="d">{s.pershkrimi}</div>
              <div className="t">
                {etiketat(s).map((e) => <span key={e} className="tag">{e}</span>)}
                {s.shpatulla && <span className="tag sh">kufiri i shpatullës</span>}
                {s.kercimeNgaNiveli3 && <span className="tag k">kërcime nga niveli 3</span>}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="card" style={{ width: 380, flex: 'none', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <div className="h2" style={{ marginBottom: 4 }}>{sh.emri}</div>
        <div style={{ color: 'var(--mu)', fontSize: 13 }}>{sh.shenim || sh.pershkrimi}</div>

        <div className="h3">Vështirësia</div>
        <div className="seg">
          {[1, 2, 3, 4, 5].map((n) => <button key={n} className={n === niveli ? 'on' : ''} onClick={() => vendos({ niveli: n })} title={NIVELET[n].emri}>{n}</button>)}
        </div>
        <div style={{ fontSize: 12, color: 'var(--mu)', marginTop: 5 }}>
          {NIVELET[niveli].emri}{sh.ritmi ? ` · ${sh.ritmi.pune} s / ${sh.ritmi.pushim} s` : ''} · {kercimeTeLejuara ? 'kërcime të lejuara' : 'pa kërcime'}
        </div>

        <div className="h3">Minutat</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <b style={{ fontSize: 26 }}>{minutat}</b><span style={{ color: 'var(--mu)' }}>min</span>
          <input type="range" min={0} max={minutet.length - 1} step={1} style={{ flex: 1 }}
            value={Math.max(0, minutet.indexOf(minutat))} onChange={(e) => vendos({ minutat: minutet[Number(e.target.value)] })} aria-label="Minutat" />
        </div>

        <div className="tg">Pallat (pa kërcime)
          <button className={`sw${sh.paKercime || zgjedhjet.pallat ? ' on' : ''}`} disabled={sh.paKercime}
            title={sh.paKercime ? 'Ky program është gjithmonë pa kërcime' : 'Vlen edhe te «Sot»'}
            onClick={() => ndryshoZgjedhjet({ ...zgjedhjet, pallat: !zgjedhjet.pallat })} aria-label="Pallat" />
        </div>
        <div className="tg">Shpatulla e djathtë
          <select className="kerko" style={{ width: 170 }} value={zgjedhjet.shpatulla || 0}
            onChange={(e) => ndryshoZgjedhjet({ ...zgjedhjet, shpatulla: Number(e.target.value) })} aria-label="Kufiri i shpatullës">
            <option value={1}>Faza 1 · Qetësim</option><option value={2}>Faza 2 · Forcim i lehtë</option>
            <option value={3}>Faza 3 · Forcim</option><option value={4}>Faza 4 · Kthim</option><option value={0}>Pa kufizim</option>
          </select>
        </div>

        <div className="h3" style={{ display: 'flex' }}>
          <span style={{ flex: 1 }}>Sot del kështu</span>
          {!program.gabim && <span style={{ textTransform: 'none', letterSpacing: 0 }}>{koha(program.gjithsej)}</span>}
        </div>
        {program.gabim ? (
          <div className="hint">{program.gabim}</div>
        ) : (
          <>
            <div style={{ fontSize: 12, color: 'var(--mu)', marginBottom: 6 }}>{pershkrimiIPunes(program)}</div>
            <div style={{ overflowY: 'auto', minHeight: 0, flex: 1 }}>
              {rreshtat.map((r, k) => (r.blloku ? (
                <div key={`b${k}`} className="row">{r.blloku.menyra === 'amrap' ? 'AMRAP' : 'Për kohë'}: {r.blloku.ushtrimet.map((x) => `${sasiaNeBllok(x)} ${u(x.ushtrimi).emri}`).join(' · ')}</div>
              ) : (
                <div key={r.hapi.ushtrimi} className="row">
                  {u(r.hapi.ushtrimi).emri}{r.hapi.finalja ? ' (finalja)' : ''}
                  <button className="ii" style={{ marginLeft: 6 }} onClick={() => info(r.hapi.ushtrimi)} title="Forma">i</button>
                  <small>{sasia(r.hapi)}{r.here > 1 && !r.hapi.seri ? ` × ${r.here}` : ''}</small>
                </div>
              )))}
            </div>
          </>
        )}
        {mesazhi && <div className="hint">{mesazhi}</div>}
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button className="btn pr" style={{ flex: 1 }} disabled={!!program.gabim} onClick={() => fillo(program)}>▶ Fillo</button>
          <button className="btn" onClick={() => { setFara(fareERe()); setMesazhi(''); }} title="Ushtrime të tjera, me të njëjtat zgjedhje">🎲</button>
          <button className="btn" disabled={!!program.gabim || !FORMATET_PER_TE_MITE.has(program.formati)}
            title={FORMATET_PER_TE_MITE.has(program.formati) ? 'Kopjoje te «Programet e mia» për ta ndryshuar' : 'Vetëm rrathët dhe seritë mund të ruhen te «Të mitë»'}
            onClick={() => setMesazhi(ruajTeTeMite(program, sh.emri))}>☆ Te të mitë</button>
        </div>
      </div>
    </div>
  );
}
