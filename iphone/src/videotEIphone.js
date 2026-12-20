// Videot e AB-së te iPhone-i (hapi 6c): skedarët rrinë te Files › Lëviz › Videot dhe lexohen në vend.
// Gjurma = sha256 e madhësisë + 1 MB-it të parë, E NJËJTA si te PC-ja: videoja e riemërtuar ose e
// zhvendosur brenda dosjes i mban lidhjet. «Hiqe nga lista» s'e fshin kurrë skedarin.
import { Directory, File, Paths } from 'expo-file-system';
import { sha256, utf8, neHex } from '../../perbashket/kriptografia.js';
import { listaEVideove, videoMeGjurme, shtoVideon, vendosSkedarin } from './baza';

const TIPET = new Set(['.mp4', '.m4v', '.mov']);
const MB = 1024 * 1024;
export const EMRI_I_DOSJES = 'Videot';

let uriPer = new Map();
/** uri e skedarit për një video (ose null po mungon). */
export const uriEVideos = (uuid) => uriPer.get(uuid) || null;

export function dosjaEVideove() {
  const d = new Directory(Paths.document, EMRI_I_DOSJES);
  if (!d.exists) d.create({ intermediates: true, idempotent: true });
  return d;
}

/** Gjurma e një skedari, si `gjurmaE` e PC-së (electron.cjs). */
export function gjurmaE(file, madhesia) {
  const h = file.open();
  try {
    const b = h.readBytesSync(Math.min(madhesia, MB));
    return neHex(sha256(utf8(String(madhesia)), b)).slice(0, 24);
  } finally { h.close(); }
}

const prapashtesa = (emri) => { const i = emri.lastIndexOf('.'); return i < 0 ? '' : emri.slice(i).toLowerCase(); };

/**
 * Skanon dosjen: shton videot e reja, gjen ato të riemërtuarat (nga gjurma), shënon ato që mungojnë.
 * → { videot (me `mungon`), shtuar }
 */
export async function skanoVideot() {
  const d = dosjaEVideove();
  const skedaret = d.list().filter((x) => x instanceof File && TIPET.has(prapashtesa(x.name)));
  const teRuajtura = listaEVideove();
  const sipasEmrit = new Map(teRuajtura.map((v) => [v.skedari, v]));
  let shtuar = 0;
  for (const f of skedaret) {
    const madhesia = f.size ?? 0;
    const e = sipasEmrit.get(f.name);
    if (e && e.madhesia === madhesia) continue;
    // Lëshon radhën që ekrani të mos ngrijë kur ka shumë video të reja.
    await new Promise((r) => setTimeout(r, 0));
    const gjurma = gjurmaE(f, madhesia);
    const ekziston = videoMeGjurme(gjurma);
    if (ekziston) { vendosSkedarin(ekziston.uuid, f.name); continue; }
    shtoVideon({ emri: f.name.replace(/\.[^.]+$/, ''), gjurma, skedari: f.name, madhesia });
    shtuar++;
  }
  const emrat = new Set(skedaret.map((f) => f.name));
  const videot = listaEVideove().map((v) => ({ ...v, mungon: !emrat.has(v.skedari) }));
  uriPer = new Map(videot.filter((v) => !v.mungon).map((v) => [v.uuid, new File(d, v.skedari).uri]));
  return { videot, shtuar };
}
