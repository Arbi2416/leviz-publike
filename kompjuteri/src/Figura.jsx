// Figurat: poza nyjesh (0–100) dhe interpolim i butë mes tyre (mokapet 1 dhe 2).
// Vizatuar me kod, pa asnjë material të huaj. Një rAF i vetëm për të gjitha figurat.
import { useEffect, useRef } from 'react';

import { POZAT, poza, ease } from '../../perbashket/figurat.js';

export { POZAT };

const pts = (...a) => a.map((p) => p.join(',')).join(' ');

function vizato(el, q) {
  el.farLeg.setAttribute('points', pts(q.p, q.kR, q.fR));
  el.farArm.setAttribute('points', pts(q.n, q.eR, q.wR));
  el.body.setAttribute('points', pts(q.n, q.p));
  el.nearLeg.setAttribute('points', pts(q.p, q.kL, q.fL));
  el.nearArm.setAttribute('points', pts(q.n, q.eL, q.wL));
  el.head.setAttribute('cx', q.h[0]); el.head.setAttribute('cy', q.h[1]);
  if (q.a) el.band.setAttribute('points', pts(q.wL, q.a)); else el.band.setAttribute('points', '');
}

// Një rAF për të gjitha figurat e gjalla.
const tegjalla = new Set();
let rafi = 0;
function tik(ms) {
  for (const f of tegjalla) {
    if (f.ndalur()) continue;
    const ph = ((ms / 1000 / 2.4) + f.off) % 1; // 2,4 s për një përsëritje
    const t = ph < 0.5 ? ph * 2 : 2 - ph * 2;
    vizato(f.el, poza(f.A, f.B, ease(t)));
  }
  rafi = tegjalla.size ? requestAnimationFrame(tik) : 0;
}

let numri = 0;
/** @param {{lloji:string, statike?:number, ndalur?:boolean, className?:string, style?:object}} props */
export default function Figura({ lloji = 'stretch', statike, ndalur = false, className, style }) {
  const ref = useRef(null);
  const ndalurRef = useRef(ndalur);
  ndalurRef.current = ndalur;
  useEffect(() => {
    const g = ref.current;
    const q = (s) => g.querySelector(s);
    const el = { farLeg: q('.fl'), farArm: q('.fa'), body: q('.tr'), nearLeg: q('.nl'), nearArm: q('.na'), head: q('circle'), band: q('.bd') };
    const [A, B] = POZAT[lloji] || POZAT.stretch;
    if (statike !== undefined) { vizato(el, poza(A, B, statike)); return undefined; }
    vizato(el, A);
    const f = { el, A, B, off: (numri++ * 0.37) % 1, ndalur: () => ndalurRef.current };
    tegjalla.add(f);
    if (!rafi) rafi = requestAnimationFrame(tik);
    return () => { tegjalla.delete(f); };
  }, [lloji, statike]);
  return (
    <svg ref={ref} viewBox="-5 -10 110 104" className={className} style={style} aria-hidden="true">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <line x1="0" x2="100" y1="90" y2="90" stroke="#2a303b" strokeWidth="1.5" />
        <polyline className="bd" stroke="#ffd166" strokeWidth="2" opacity=".9" strokeDasharray="1 2.2" />
        <polyline className="fl" stroke="#8a93a2" strokeWidth="5" opacity=".55" />
        <polyline className="fa" stroke="#8a93a2" strokeWidth="4.2" opacity=".55" />
        <polyline className="tr" stroke="#e8ebf0" strokeWidth="5.5" />
        <polyline className="nl" stroke="#ff7a50" strokeWidth="5.5" />
        <polyline className="na" stroke="#e8ebf0" strokeWidth="4.6" />
        <circle r="6.2" fill="#e8ebf0" />
      </g>
    </svg>
  );
}
