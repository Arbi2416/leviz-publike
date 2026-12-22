// Figura e ushtrimit (mokapi 11): skelet me gjatësi të fiksuara, një ngjyrë, lëvizja e vet për çdo ushtrim.
// Lëvizjet vijnë nga perbashket/levizjet.js (të njëjtat si te iPhone-i). Vizatuar me kod, pa material të huaj.
// Një rAF i vetëm për të gjitha figurat e gjalla.
import { useEffect, useRef } from 'react';
import { levizjaPer, kuadriNe, kuadriNePjese, vijatEFigures, cikli } from '../../perbashket/levizjet.js';

const NGJYRAT = { dysheme: '#2a303b', objekt: '#4a5463', llastik: '#ffd166', litar: '#9aa3ae', trup: '#e8ebf0' };

function vizato(g, lev, kuadri) {
  const { vijat, koka } = vijatEFigures(lev, kuadri);
  let s = '';
  for (const v of vijat) {
    s += `<polyline points="${v.pika.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ')}" stroke="${NGJYRAT[v.lloji]}" stroke-width="${v.trash}"${v.lloji === 'llastik' ? ' stroke-dasharray="1 2.2"' : ''}/>`;
  }
  s += `<circle cx="${koka[0].toFixed(2)}" cy="${koka[1].toFixed(2)}" r="6.2" fill="${NGJYRAT.trup}" stroke="none"/>`;
  g.innerHTML = s;
}

const tegjalla = new Set();
let rafi = 0, iFundit = 0;
function tik(ms) {
  const dt = iFundit ? Math.min(0.1, (ms - iFundit) / 1000) : 0;
  iFundit = ms;
  for (const f of tegjalla) {
    if (f.ndalur()) continue;
    f.t += dt * f.shpejtesia();
    vizato(f.g, f.lev, kuadriNe(f.lev, f.t));
  }
  if (tegjalla.size) rafi = requestAnimationFrame(tik); else { rafi = 0; iFundit = 0; }
}

let numri = 0;
/**
 * @param {{ushtrimi?:object|string, lloji?:string, statike?:number, ndalur?:boolean, shpejtesia?:number, className?:string, style?:object}} props
 * `ushtrimi`: ushtrimi (ose id-ja); `lloji`: figura e vjetër (për ikonat e fokuseve). `statike`: pika e ciklit 0–1.
 */
export default function Figura({ ushtrimi, lloji, statike, ndalur = false, shpejtesia = 1, className, style }) {
  const ref = useRef(null);
  const ndalurRef = useRef(ndalur);
  const shpejtRef = useRef(shpejtesia);
  ndalurRef.current = ndalur;
  shpejtRef.current = shpejtesia;
  const celesi = typeof ushtrimi === 'string' ? ushtrimi : ushtrimi?.id || '';
  const figura = typeof ushtrimi === 'object' ? ushtrimi?.figura : '';
  useEffect(() => {
    const g = ref.current;
    const lev = levizjaPer(ushtrimi || lloji || 'squat');
    if (statike !== undefined) { vizato(g, lev, kuadriNePjese(lev, statike)); return undefined; }
    const f = { g, lev, t: ((numri++ * 0.37) % 1) * cikli(lev), ndalur: () => ndalurRef.current, shpejtesia: () => shpejtRef.current };
    vizato(g, lev, kuadriNe(lev, f.t));
    tegjalla.add(f);
    if (!rafi) rafi = requestAnimationFrame(tik);
    return () => { tegjalla.delete(f); };
  }, [celesi, figura, lloji, statike]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <svg viewBox="-5 -10 110 104" className={className} style={style} aria-hidden="true">
      <g ref={ref} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
