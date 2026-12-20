// Bip-et e lojtarit, me WebAudio: pa skedarë zëri.
let ctx = null;
function kontektsi() {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function ton(frekuenca, kohezgjatja, vonesa = 0, forca = 0.18) {
  const c = kontektsi();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'sine';
  o.frequency.value = frekuenca;
  const t = c.currentTime + vonesa;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(forca, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + kohezgjatja);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + kohezgjatja + 0.02);
}

export const zeri = {
  numero: () => ton(660, 0.12),                          // 3, 2, 1
  fillo: () => { ton(880, 0.25); ton(1320, 0.3, 0.12); }, // puna nis
  pushim: () => ton(440, 0.35),                          // pushimi nis
  ana: () => { ton(990, 0.1); ton(990, 0.1, 0.16); },    // ndërro anën
  fund: () => { ton(660, 0.2); ton(880, 0.2, 0.2); ton(1320, 0.45, 0.4); },
};
