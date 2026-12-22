// Figura e ushtrimit (mokapi 11) me View të rrotulluara (pa react-native-svg, që s'është në cache).
// Lëvizjet vijnë nga perbashket/levizjet.js: të njëjtat si te PC-ja. Një ngjyrë për trupin.
import { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { levizjaPer, kuadriNe, kuadriNePjese, vijatEFigures, cikli } from '../../perbashket/levizjet.js';
import { N } from './tema';

const NGJYRAT = { dysheme: N.line, objekt: '#4a5463', llastik: N.verdhe, litar: '#9aa3ae', trup: N.tx };

// Një kohëmatës i vetëm për të gjitha figurat e gjalla (~30 kuadro në sekondë).
const degjuesit = new Set();
let kohematesi = null;
function regjistro(fn) {
  degjuesit.add(fn);
  if (!kohematesi) kohematesi = setInterval(() => { for (const f of degjuesit) f(0.033); }, 33);
  return () => { degjuesit.delete(fn); if (!degjuesit.size) { clearInterval(kohematesi); kohematesi = null; } };
}

function Vija({ a, b, sh, trash, ngjyra, op = 1 }) {
  const x1 = (a[0] + 5) * sh, y1 = (a[1] + 10) * sh, x2 = (b[0] + 5) * sh, y2 = (b[1] + 10) * sh;
  const gjatesia = Math.hypot(x2 - x1, y2 - y1) + trash;
  const kendi = Math.atan2(y2 - y1, x2 - x1);
  return (
    <View style={{
      position: 'absolute', left: (x1 + x2) / 2 - gjatesia / 2, top: (y1 + y2) / 2 - trash / 2,
      width: gjatesia, height: trash, borderRadius: trash / 2, backgroundColor: ngjyra, opacity: op,
      transform: [{ rotate: `${kendi}rad` }],
    }} />
  );
}

let numri = 0;
/**
 * @param {{ushtrimi?:object|string, lloji?:string, madhesia?:number, statike?:number, ndalur?:boolean, shpejtesia?:number}} props
 * `ushtrimi`: ushtrimi (ose id-ja); `lloji`: figura e vjetër (ikonat e fokuseve). `statike`: pika e ciklit 0–1.
 */
export default function Figura({ ushtrimi, lloji, madhesia = 40, statike, ndalur = false, shpejtesia = 1 }) {
  const celesi = typeof ushtrimi === 'string' ? ushtrimi : ushtrimi?.id || '';
  const lev = useMemo(() => levizjaPer(ushtrimi || lloji || 'squat'), [celesi, lloji]); // eslint-disable-line react-hooks/exhaustive-deps
  const [t, setT] = useState(() => ((numri++ * 0.37) % 1) * cikli(lev));
  const shpejt = useRef(shpejtesia);
  shpejt.current = shpejtesia;
  useEffect(() => {
    if (statike !== undefined || ndalur) return undefined;
    return regjistro((dt) => setT((x) => x + dt * shpejt.current));
  }, [statike, ndalur]);
  const kuadri = statike !== undefined ? kuadriNePjese(lev, statike) : kuadriNe(lev, t);
  const { vijat, koka } = vijatEFigures(lev, kuadri);
  const sh = madhesia / 110;
  const k = (w) => Math.max(1.2, w * sh);
  const segmentet = [];
  vijat.forEach((v, i) => {
    for (let j = 1; j < v.pika.length; j++) {
      segmentet.push(<Vija key={`${i}-${j}`} a={v.pika[j - 1]} b={v.pika[j]} sh={sh} trash={k(v.trash)} ngjyra={NGJYRAT[v.lloji]} op={v.lloji === 'llastik' ? 0.8 : 1} />);
    }
  });
  return (
    <View style={{ width: madhesia, height: (madhesia * 104) / 110 }} pointerEvents="none">
      {segmentet}
      <View style={{ position: 'absolute', left: (koka[0] + 5) * sh - 6.2 * sh, top: (koka[1] + 10) * sh - 6.2 * sh, width: 12.4 * sh, height: 12.4 * sh, borderRadius: 6.2 * sh, backgroundColor: N.tx }} />
    </View>
  );
}
