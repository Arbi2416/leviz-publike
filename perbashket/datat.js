// Datat shqip, me dorë (lokalja e sistemit s'e jep shqipen si duhet — mësim nga Bollëku).
export const DITET = ['E hënë', 'E martë', 'E mërkurë', 'E enjte', 'E premte', 'E shtunë', 'E diel'];
export const DITET_SHKURT = ['Hën', 'Mar', 'Mër', 'Enj', 'Pre', 'Sht', 'Die'];
export const DITET_KALENDAR = ['Hë', 'Ma', 'Më', 'En', 'Pr', 'Sh', 'Di'];
export const MUAJT = ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'];
export const MUAJT_SHKURT = ['jan', 'shk', 'mar', 'pri', 'maj', 'qer', 'kor', 'gus', 'sht', 'tet', 'nën', 'dhj'];

/** Indeksi i ditës me të hënën 0. */
export const ditaEJaves = (d) => (d.getDay() + 6) % 7;

const dy = (n) => String(n).padStart(2, '0');

/** 'YYYY-MM-DD' sipas orës vendore. */
export function celesiDites(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${dy(d.getMonth() + 1)}-${dy(d.getDate())}`;
}

/** Fillimi (00:00 vendore) i javës që përmban `ms`, me të hënën. */
export function fillimiIJaves(ms) {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ditaEJaves(d));
  return d.getTime();
}

/** «Sht 19» */
export function ditaShkurt(ms) {
  const d = new Date(ms);
  return `${DITET_SHKURT[ditaEJaves(d)]} ${d.getDate()}`;
}

/** «19 dhjetor 2026» */
export function dataEPlote(ms) {
  const d = new Date(ms);
  return `${d.getDate()} ${MUAJT[d.getMonth()]} ${d.getFullYear()}`;
}

/** 95 → «1:35»; 3725 → «1:02:05» */
export function kohaOre(sek) {
  const s = Math.max(0, Math.round(sek));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}:${dy(m)}:${dy(r)}` : `${m}:${dy(r)}`;
}

/** «08:12» (ora vendore, 24 orë) */
export function kohaEDites(ms) {
  const d = new Date(ms);
  return `${dy(d.getHours())}:${dy(d.getMinutes())}`;
}
