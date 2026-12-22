// Ndërton mokapet/mokapi-11.html: të gjitha ushtrimet me figurën e re (një ngjyrë), të gjalla.
// `node tools/mokapi-levizjet.mjs [--statike]`: me --statike, 4 kuadro për ushtrim (për kontroll).
import fs from 'node:fs';
import { BIBLIOTEKA } from '../perbashket/biblioteka/index.js';

const statike = process.argv.includes('--statike');
const burimi = fs.readFileSync(new URL('../perbashket/levizjet.js', import.meta.url), 'utf8').replace(/^export /gm, '');
const arg = (emri, v) => (process.argv.includes(emri) ? Number(process.argv[process.argv.indexOf(emri) + 1]) : v);
const ushtrimet = BIBLIOTEKA.slice(arg('--nga', 0), arg('--nga', 0) + arg('--sa', 999)).map((u) => ({ id: u.id, emri: u.emri, lloji: u.lloji, levizja: (u.info?.levizja || [])[0] || '' }));
const dalja = statike ? process.argv[process.argv.indexOf('--statike') + 1] : new URL('../mokapet/mokapi-11.html', import.meta.url);

const html = `<!DOCTYPE html>
<html lang="sq"><head><meta charset="utf-8"><title>Lëviz — mokapi 11: lëvizjet e figurës</title>
<style>
  body { margin: 0; background: #0a0c10; color: #e8ebf0; font: 13px/1.4 "Segoe UI", system-ui, sans-serif; padding: 24px 28px; }
  h1 { font-size: 21px; margin: 0 0 4px; } .nen { color: #8a93a2; margin: 0 0 18px; max-width: 980px; }
  .rrjeta { display: grid; grid-template-columns: repeat(${statike ? 2 : 5}, 1fr); gap: 10px; }
  .k { background: #171b22; border: 1px solid #2a303b; border-radius: 10px; padding: 8px 10px; }
  .k b { display: block; font-size: 12.5px; } .k small { color: #8a93a2; display: block; min-height: 32px; font-size: 11.5px; }
  .k .id { color: #626b7a; font-size: 10.5px; }
  svg { display: block; background: #12161c; border-radius: 6px; }
  .kuadrot { display: flex; gap: 4px; }
  .pg { display: grid; grid-template-columns: 1.55fr 1fr; gap: 16px; margin: 0 0 14px; }
  .ek { background: #12161c; border: 1px solid #2a303b; border-radius: 14px; padding: 16px; position: relative; }
  .ek .et { color: #8a93a2; font-size: 11px; letter-spacing: 1px; font-weight: 600; margin-bottom: 8px; }
  .lojtari { display: flex; gap: 18px; align-items: center; }
  .lojtari .djathtas { flex: 1; }
  .shiriti { font-size: 12px; letter-spacing: 1.5px; font-weight: 700; color: #5aa9ff; }
  .shiriti.puna { color: #ff7a50; }
  .emri { font-size: 26px; font-weight: 700; margin: 4px 0 2px; } .nent { color: #8a93a2; }
  .unaza { position: relative; width: 120px; height: 120px; margin-top: 14px; }
  .unaza b { position: absolute; inset: 0; display: grid; place-items: center; font-size: 38px; font-weight: 700; }
  .tel { width: 270px; margin: 0 auto; border: 2px solid #2a303b; border-radius: 34px; padding: 18px 14px; background: #0d1015; text-align: center; }
  .tel .emri { font-size: 20px; }
  .vija { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; margin: 6px 0 2px; font-size: 11px; }
  .vija span { padding: 3px 7px; border-radius: 6px; background: #1f2530; color: #b8c0cc; }
  .vija .n { background: #2b2440; } .vija .w { background: #3a2a22; } .vija .s { background: #1f3330; }
  .vija .g { background: #14304d; color: #9cc9ff; font-weight: 600; }
  .vendimet { background: #171b22; border: 1px solid #2a303b; border-radius: 10px; padding: 12px 16px; margin: 0 0 22px; }
  .vendimet li { margin: 4px 0; } h2 { font-size: 16px; margin: 22px 0 8px; }
</style></head><body>
<h1>Mokapi 11 · «Përgatitu» mes ushtrimeve dhe figura e re (një ngjyrë)</h1>
<p class="nen">Të ${ushtrimet.length} ushtrimet e bibliotekës. Gjymtyrët kanë gjatësi të fiksuara dhe lëvizin si te përshkrimi. Pamja anash për shumicën; përpara për ato që lëvizin anash (kërcimet me hapje, ngritjet anash, rrotullimet e shpatullës). Gri: muri, karrigia, dera. E verdha: llastiku.</p>
${statike ? '' : `<h2>1 · Pushimi «Përgatitu» mes ushtrimeve</h2>
<p class="nen">Kur një ushtrim s'ka pushim para tij (te ngrohja, te shtrirjet, kur kalon nga ngrohja te puna dhe nga puna te shtrirjet, dhe te «Programet e mia» kur pushimi është 0), lojtari jep <b>5 sekonda «Përgatitu»</b>: tregon ushtrimin e radhës, figura e lëviz ngadalë që ta shohësh si bëhet, dhe bie «bip» te 3, 2, 1. Ku ka pushim (mes ushtrimeve të punës, te shpatulla), s'shtohet asgjë: pushimi tashmë tregon «Pastaj».</p>
<div class="pg">
  <div class="ek"><div class="et">PC · LOJTARI</div>
    <div class="lojtari"><svg width="300" height="284" viewBox="-5 -10 110 104" data-pg="1"></svg>
      <div class="djathtas"><div class="shiriti" data-shiriti>PËRGATITU · NGROHJA → PUNA</div><div class="emri" data-emri>Shtytje në mur</div><div class="nent" data-nent>40 s · Tjetri pas 5 sekondash</div>
        <div class="unaza"><svg width="120" height="120" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="none" stroke="#2a303b" stroke-width="6"/><circle data-unaza cx="50" cy="50" r="45" fill="none" stroke="#5aa9ff" stroke-width="6" stroke-linecap="round" transform="rotate(-90 50 50)" stroke-dasharray="282.7" stroke-dashoffset="0"/></svg><b data-num>5</b></div>
      </div></div></div>
  <div class="ek"><div class="et">IPHONE · LOJTARI</div>
    <div class="tel"><div class="shiriti" data-shiriti>PËRGATITU</div><svg width="220" height="208" viewBox="-5 -10 110 104" data-pg="1"></svg><div class="emri" data-emri>Shtytje në mur</div><div class="nent" data-nent>40 s</div><div style="font-size:42px;font-weight:700;margin-top:6px" data-num>5</div></div></div>
</div>
<div class="ek" style="margin-bottom:14px"><div class="et">KU SHTOHET (PROGRAMI 20 MIN, SI SOT)</div>
  <div class="vija"><b style="width:70px">Sot:</b><span class="n">Ngrohja 30</span><span class="n">30</span><span class="n">30</span><span class="n">30</span><span class="w">Puna 40</span><span>P 20</span><span class="w">40</span><span>…</span><span class="w">40</span><span class="s">Shtrirja 60</span><span class="s">30</span><span class="s">30</span></div>
  <div class="vija"><b style="width:70px">Me të:</b><span class="n">Ngrohja 25</span><span class="g">5</span><span class="n">25</span><span class="g">5</span><span class="n">25</span><span class="g">5</span><span class="n">25</span><span class="g">5</span><span class="w">Puna 40</span><span>P 20</span><span class="w">40</span><span>…</span><span class="w">40</span><span class="g">5</span><span class="s">Shtrirja 55</span><span class="g">5</span><span class="s">25</span><span class="g">5</span><span class="s">25</span></div>
  <p class="nen" style="margin:8px 0 0">7 kalime × 5 s = 35 s (blu). Propozimi: këto 35 s merren nga ngrohja (20 s) dhe shtrirjet (15 s), që programi të mbetet <b>saktë sa minutat që zgjedh</b> (rregull që provat e mbajnë). Puna nuk preket. Para ushtrimit të parë mbetet «Bëhu gati» 5 s si sot.</p></div>
<div class="vendimet"><b>Për të vendosur:</b><ol>
  <li>Sa sekonda «Përgatitu»: <b>5</b> (propozimi), 10 apo 15?</li>
  <li>Brenda minutave të zgjedhura (propozimi) apo mbi to (p.sh. 20 min bëhen 20:35)?</li>
  <li>Te «Programet e mia» me pushim 0: të dalë «Përgatitu» edhe aty (propozimi: po)?</li></ol></div>
<h2>2 · Figura e re për çdo ushtrim</h2>`}
<div class="rrjeta" id="rrjeta"></div>
<script>
${burimi}
const USHTRIMET = ${JSON.stringify(ushtrimet)};
const STATIKE = ${statike};
const NGJ = '#e8ebf0';
function svgFig(id, m) {
  return '<svg width="' + m + '" height="' + Math.round(m * 104 / 110) + '" viewBox="-5 -10 110 104" data-id="' + id + '"></svg>';
}
function vizato(svg, lev, kuadri) {
  const q = vizatimi(kuadri);
  const v = (pts, w, ngj, extra = '') => '<polyline points="' + pts.map((p) => p.join(',')).join(' ') + '" stroke="' + ngj + '" stroke-width="' + w + '" ' + extra + '/>';
  let s = '<g fill="none" stroke-linecap="round" stroke-linejoin="round">';
  if (q.pamje !== 'lart') s += v([[-5, 90], [105, 90]], 1.5, '#2a303b');
  for (const o of lev.o || []) s += v(o, 2, '#4a5463');
  for (const d of q.din) s += v(d, q.llojiDin === 'litar' ? 1.4 : 2, q.llojiDin === 'litar' ? '#9aa3ae' : '#ffd166', q.llojiDin === 'litar' ? '' : 'stroke-dasharray="1 2.2"');
  s += v([q.p, q.kR, q.fR, q.tR], 5.5, NGJ) + v([q.n, q.eR, q.wR], 4.6, NGJ);
  s += v([q.n, q.m, q.p], 6, NGJ);
  s += v([q.p, q.kL, q.fL, q.tL], 5.5, NGJ) + v([q.n, q.eL, q.wL], 4.6, NGJ);
  s += '<circle cx="' + q.h[0] + '" cy="' + q.h[1] + '" r="6.2" fill="' + NGJ + '" stroke="none"/></g>';
  svg.innerHTML = s;
}
const rr = document.getElementById('rrjeta');
rr.innerHTML = USHTRIMET.map((u) => '<div class="k"><b>' + u.emri + '</b><small>' + u.levizja + '</small>' +
  (STATIKE ? '<div class="kuadrot">' + [0, 1, 2, 3].map(() => svgFig(u.id, 170)).join('') + '</div>' : svgFig(u.id, 200)) +
  '<span class="id">' + u.id + '</span></div>').join('');
const figurat = [...document.querySelectorAll('svg[data-id]')];
if (STATIKE) {
  const sipas = {};
  for (const s of figurat) { const id = s.dataset.id; sipas[id] = (sipas[id] || 0) + 1; const lev = levizjaPer(id); vizato(s, lev, kuadriNePjese(lev, (sipas[id] - 1) / 4)); }
} else {
  const t0 = performance.now();
  const tik = () => { const sek = (performance.now() - t0) / 1000; for (const s of figurat) { const lev = levizjaPer(s.dataset.id); vizato(s, lev, kuadriNe(lev, sek)); } requestAnimationFrame(tik); };
  requestAnimationFrame(tik);
  // «Përgatitu»: 5 s me figurën ngadalë, pastaj 4 s ushtrimi në ritëm normal.
  const pg = [...document.querySelectorAll('svg[data-pg]')], levPg = levizjaPer('shtytje-mur');
  const set = (sel, f) => document.querySelectorAll(sel).forEach(f);
  const tikPg = () => {
    const sek = (performance.now() - t0) / 1000, c = sek % 9, gati = c < 5;
    for (const s of pg) vizato(s, levPg, kuadriNe(levPg, gati ? c * 0.45 : c));
    set('[data-num]', (e) => { e.textContent = gati ? String(Math.ceil(5 - c)) : String(Math.ceil(40 - (c - 5))); });
    set('[data-shiriti]', (e) => { e.textContent = gati ? (e.closest('.tel') ? 'PËRGATITU' : 'PËRGATITU · NGROHJA → PUNA') : 'PUNA · 1 / 6'; e.classList.toggle('puna', !gati); });
    set('[data-nent]', (e) => { e.textContent = gati ? (e.closest('.tel') ? 'Tjetri · 40 s' : 'Tjetri · 40 s · nis pas 5 sekondash') : 'Afroje gjoksin te muri'; });
    set('[data-unaza]', (e) => { e.setAttribute('stroke', gati ? '#5aa9ff' : '#ff7a50'); e.setAttribute('stroke-dashoffset', String(282.7 * (gati ? c / 5 : (c - 5) / 40))); });
    requestAnimationFrame(tikPg);
  };
  requestAnimationFrame(tikPg);
}
</script></body></html>`;
fs.writeFileSync(dalja, html);
console.log('u shkrua', String(dalja));
