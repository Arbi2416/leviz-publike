// Biblioteka e ushtrimeve: bashkon skedarët dhe plotëson vlerat e parazgjedhura.
import kembet from './kembet.js';
import krahet from './krahet.js';
import barku from './barku.js';
import kardio from './kardio.js';
import ngrohja from './ngrohja.js';
import shtrirja from './shtrirja.js';
import rehab from './rehab.js';
import FORMA_SHPATULLA from './forma.js';
import FORMA_KEMBET from './forma-kembet.js';
import FORMA_KRAHET from './forma-krahet.js';
import FORMA_BARKU_KARDIO from './forma-barku-kardio.js';
import FORMA_NGROHJE_SHTRIRJE from './forma-ngrohje-shtrirje.js';

/** Forma e detajuar e çdo ushtrimi (id → fushat e `info`). Shpatulla e fundit: ka përparësi. */
export const FORMA = { ...FORMA_KEMBET, ...FORMA_KRAHET, ...FORMA_BARKU_KARDIO, ...FORMA_NGROHJE_SHTRIRJE, ...FORMA_SHPATULLA };

/** Plotëson fushat që mungojnë. Përdoret edhe për ushtrimet e AB-së (burimi 'imi'). */
export function normalizo(u) {
  return {
    lloji: 'pune',
    burimi: 'biblioteka',
    familja: u.id,
    shkalla: 1,
    muskujt: [],
    pajisja: [],
    kercim: false,
    njeanshem: false,
    shpatulla: 0, // 0 = s'ka kufizim
    tempo: u.matja === 'perseritje' ? 3 : 0,
    ...u,
  };
}

export const BIBLIOTEKA = Object.freeze(
  [...kembet, ...krahet, ...barku, ...kardio, ...ngrohja, ...shtrirja, ...rehab]
    // Forma e detajuar (forma.js) mbulon tekstin e shkurtër, por mban fushat e tjera (p.sh. «shpatulla»).
    .map((u) => (FORMA[u.id] ? { ...u, info: { ...u.info, ...FORMA[u.id] } } : u))
    .map((u) => Object.freeze(normalizo(u))),
);

/** Map id → ushtrim, për një bibliotekë çfarëdo. */
export function indeksi(biblioteka = BIBLIOTEKA) {
  const m = new Map();
  for (const u of biblioteka) m.set(u.id, u);
  return m;
}
