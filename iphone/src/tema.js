// Ngjyrat dhe stilet e përbashkëta: të njëjtat vlera si te PC-ja (App.css) dhe mokapet.
import { StyleSheet } from 'react-native';
import { u as uP, koha as kohaP } from '../../perbashket/pamja.js';

export const N = {
  bg: '#0a0c10', app: '#101318', p1: '#171b22', p2: '#1e232c', line: '#2a303b',
  tx: '#e8ebf0', mu: '#8a93a2', mu2: '#626b7a', ac: '#ff7a50', acs: 'rgba(255,122,80,0.14)',
  ng: '#5aa9ff', ps: '#3fcf8e', sh: '#b68cff', kuq: '#ff8a8a', verdhe: '#ffd166',
};

// `u` = biblioteka E PLOTË (edhe ushtrimet nga videot e AB-së), si te PC-ja.
export const u = uP;
export const koha = kohaP;

export const s = StyleSheet.create({
  ekrani: { flex: 1, backgroundColor: N.app },
  titulli: { fontSize: 30, fontWeight: '700', color: N.tx, marginTop: 4, marginBottom: 12 },
  h2: { fontSize: 19, fontWeight: '700', color: N.tx },
  h3: { fontSize: 12, color: N.mu, textTransform: 'uppercase', letterSpacing: 0.6, marginTop: 14, marginBottom: 6 },
  karta: { backgroundColor: N.p1, borderColor: N.line, borderWidth: 1, borderRadius: 14, padding: 12 },
  rresht: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: N.p2, borderRadius: 10, padding: 8, marginBottom: 5 },
  tx: { color: N.tx, fontSize: 14 },
  mu: { color: N.mu, fontSize: 12.5 },
  btn: { borderRadius: 12, borderWidth: 1, borderColor: N.line, backgroundColor: N.p2, paddingVertical: 12, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  btnTx: { color: N.tx, fontSize: 15, fontWeight: '600' },
  btnPr: { backgroundColor: N.ac, borderColor: N.ac },
  btnPrTx: { color: '#1a0d07', fontSize: 16, fontWeight: '700' },
  hint: { fontSize: 13, color: '#ffc9b5', backgroundColor: 'rgba(255,122,80,0.08)', borderColor: 'rgba(255,122,80,0.4)', borderWidth: 1, borderStyle: 'dashed', borderRadius: 9, padding: 9, marginTop: 10 },
  okej: { fontSize: 13, color: '#9be7c1', backgroundColor: 'rgba(63,207,142,0.08)', borderColor: 'rgba(63,207,142,0.3)', borderWidth: 1, borderRadius: 9, padding: 9, marginTop: 10 },
  kuq: { fontSize: 13, color: '#ffc4c4', backgroundColor: 'rgba(255,107,107,0.08)', borderColor: 'rgba(255,107,107,0.35)', borderWidth: 1, borderRadius: 9, padding: 9, marginTop: 10 },
  ii: { width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: N.line, alignItems: 'center', justifyContent: 'center' },
  iiTx: { color: N.mu, fontStyle: 'italic', fontWeight: '700', fontSize: 13 },
});
