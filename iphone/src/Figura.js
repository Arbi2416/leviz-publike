// Figurat e ushtrimeve me View të rrotulluara (pa react-native-svg, që s'është në cache).
// Pozat dhe interpolimi vijnë nga perbashket/figurat.js: të njëjtat si te PC-ja.
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { POZAT, poza, fazaNgaKoha } from '../../perbashket/figurat.js';
import { N } from './tema';

// Një kohëmatës i vetëm për të gjitha figurat e gjalla (~30 kuadro në sekondë).
const degjuesit = new Set();
let kohematesi = null;
function regjistro(fn) {
  degjuesit.add(fn);
  if (!kohematesi) kohematesi = setInterval(() => { const t = Date.now(); for (const f of degjuesit) f(t); }, 33);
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
/** @param {{lloji?:string, madhesia?:number, statike?:number, ndalur?:boolean}} props */
export default function Figura({ lloji = 'stretch', madhesia = 40, statike, ndalur = false }) {
  const [A, B] = POZAT[lloji] || POZAT.stretch;
  const [off] = useState(() => (numri++ * 0.37) % 1);
  const [t, setT] = useState(statike ?? 0);
  useEffect(() => {
    if (statike !== undefined || ndalur) return undefined;
    return regjistro((ms) => setT(fazaNgaKoha(ms, off)));
  }, [statike, ndalur, off]);
  const q = poza(A, B, statike ?? t);
  const sh = madhesia / 110;
  const k = (w) => Math.max(1.5, w * sh);
  return (
    <View style={{ width: madhesia, height: (madhesia * 104) / 110 }} pointerEvents="none">
      <Vija a={[0, 90]} b={[100, 90]} sh={sh} trash={k(1.5)} ngjyra={N.line} />
      {q.a && <Vija a={q.wL} b={q.a} sh={sh} trash={k(1.6)} ngjyra={N.verdhe} op={0.7} />}
      <Vija a={q.p} b={q.kR} sh={sh} trash={k(5)} ngjyra={N.mu} op={0.55} />
      <Vija a={q.kR} b={q.fR} sh={sh} trash={k(5)} ngjyra={N.mu} op={0.55} />
      <Vija a={q.n} b={q.eR} sh={sh} trash={k(4.2)} ngjyra={N.mu} op={0.55} />
      <Vija a={q.eR} b={q.wR} sh={sh} trash={k(4.2)} ngjyra={N.mu} op={0.55} />
      <Vija a={q.n} b={q.p} sh={sh} trash={k(5.5)} ngjyra={N.tx} />
      <Vija a={q.p} b={q.kL} sh={sh} trash={k(5.5)} ngjyra={N.ac} />
      <Vija a={q.kL} b={q.fL} sh={sh} trash={k(5.5)} ngjyra={N.ac} />
      <Vija a={q.n} b={q.eL} sh={sh} trash={k(4.6)} ngjyra={N.tx} />
      <Vija a={q.eL} b={q.wL} sh={sh} trash={k(4.6)} ngjyra={N.tx} />
      <View style={{ position: 'absolute', left: (q.h[0] + 5) * sh - 6.2 * sh, top: (q.h[1] + 10) * sh - 6.2 * sh, width: 12.4 * sh, height: 12.4 * sh, borderRadius: 6.2 * sh, backgroundColor: N.tx }} />
    </View>
  );
}
