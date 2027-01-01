import geodata from './geodata.json';

export type LL = [number, number];

// Меркатор: окно 20–80° в. д., 34–67° с. ш.; ширина карты 1000 единиц (≈3,4 км на единицу на широте Москвы)
export const MAP_W = 1000, MAP_H = 917.368056681496;
const KS = 954.9296585513721, CLON = 50.0, CLAT = 53.587568146369826;
const rad = Math.PI / 180;
const merc = (lat: number) => Math.asinh(Math.tan(lat * rad));
const M0 = merc(CLAT);
export const project = (lon: number, lat: number): [number, number] => [MAP_W / 2 + KS * (lon - CLON) * rad, MAP_H / 2 - KS * (merc(lat) - M0)];
export const KM_PER_UNIT = (lat: number) => 6371 * Math.cos(lat * rad) / KS;

const f2 = (v: number) => String(Math.round(v * 1000) / 1000);
const ringD = (r: number[][]) => 'M' + r.map(p => { const [x, y] = project(p[0], p[1]); return f2(x) + ',' + f2(y); }).join('L') + 'Z';
const polysD = (polys: number[][][][]) => polys.map(p => p.map(ringD).join('')).join('');
export const ptsD = (pts: number[][], close = true) => 'M' + pts.map(p => { const [x, y] = project(p[0], p[1]); return f2(x) + ',' + f2(y); }).join('L') + (close ? 'Z' : '');

// ── суша (Natural Earth 10m) ──
const G = geodata as any;
export const LAND_D = polysD(G.countries.L);
// вне СССР 1941 (Турция, Иран, Китай…) — нейтральный цвет
export const NEUTRAL_D = polysD(G.countries.N);

export type BB = [number, number, number, number];
const bboxOf = (ring: number[][]): BB => {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  ring.forEach(p => { const [x, y] = project(p[0], p[1]); a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); });
  return [a, b, c, d];
};
export type Shape = {d: string; diag: number; bb: BB};
const mk = (d: string, ring: number[][]): Shape => { const bb = bboxOf(ring); return {d, diag: Math.max(bb[2] - bb[0], bb[3] - bb[1]), bb}; };
export const LAKES: Shape[] = (G.lakes as number[][][][]).map(poly => mk(poly.map(ringD).join(''), poly[0])).sort((a, b) => b.diag - a.diag);
export const RIVERS: Shape[] = (G.rivers as {n: string | null; p: number[][]}[]).map(r => mk(ptsD(r.p, false), r.p)).filter(r => r.diag > 0.8);

// ── растры: рельеф (overlay) — прямоугольники в единицах карты (scripts/prep/boxes.json) ──
export const BOX_OV = {x: 0, y: 0, w: MAP_W, h: MAP_H};
export const BOX_UR = {x: 600, y: 279.49714565298234, w: 133.33333333333337, h: 222.95054555400174};

// ── места [долгота, широта] ──
export const CITY: Record<string, LL> = {
  leningrad: [30.32, 59.94], moscow: [37.62, 55.75], kiev: [30.52, 50.45], kharkov: [36.23, 49.99], minsk: [27.56, 53.90],
  zaporozhye: [35.14, 47.84], dnepr: [35.04, 48.46], mariupol: [37.55, 47.10], voronezh: [39.20, 51.66], stalino: [37.80, 48.00],
  chelyabinsk: [61.40, 55.16], tagil: [59.97, 57.91], magnitogorsk: [58.98, 53.41], sverdlovsk: [60.60, 56.84], perm: [56.25, 58.01],
  kuibyshev: [50.10, 53.20], kazan: [49.12, 55.79], gorky: [44.00, 56.33], saratov: [46.03, 51.53], omsk: [73.37, 54.98],
  tashkent: [69.24, 41.30], ufa: [55.97, 54.73],
};

// ── занятая противником территория по фазам (ориентировочно по схемам) ──
// 0 — 22 июня 1941 · 1 — середина июля · 2 — конец сентября · 3 — начало декабря 1941
const NW: LL = [10, 69], SW: LL[] = [[30.8, 43.8], [28.0, 41.0], [10, 33]];
const RAW: LL[][] = [
  [NW, [29.6, 69], [29.8, 66.5], [30.2, 64.8], [31.3, 64.0], [31.5, 62.0], [29.7, 61.2], [27.8, 60.5], [26.5, 59.9], [21.5, 59.0], [20.5, 57.0], [21.0, 55.7], [22.8, 54.35], [23.5, 53.9],
   [23.9, 53.15], [23.6, 52.1], [24.1, 50.8], [22.7, 49.1], [24.6, 48.0], [26.6, 48.25], [28.2, 46.6], [29.7, 45.2], ...SW],
  [NW, [29.6, 69], [29.8, 66.5], [30.2, 64.8], [31.3, 64.0], [31.5, 62.0], [30.6, 61.3], [29.0, 60.6], [27.6, 59.6], [24.0, 58.7], [27.0, 58.3], [29.2, 58.6], [30.5, 57.9], [31.0, 56.5],
   [31.8, 55.0], [31.0, 53.6], [30.2, 52.4], [30.0, 51.0], [30.3, 50.3], [29.2, 49.3], [29.8, 48.0], [30.0, 46.9], [30.3, 46.0], ...SW],
  [NW, [30.6, 69], [31.2, 66.5], [32.0, 64.8], [33.6, 63.8], [34.5, 62.0], [33.6, 61.0], [33.0, 60.9], [30.6, 60.6], [30.0, 60.2], [29.6, 59.95], [30.1, 59.8], [31.0, 59.93], [31.4, 59.1],
   [31.6, 58.4], [32.8, 57.4], [32.9, 56.3], [33.0, 54.8], [32.9, 53.9], [33.6, 52.6], [34.0, 51.7], [34.7, 50.6], [34.6, 49.6], [35.0, 48.5],
   [35.2, 47.8], [35.4, 46.7], [33.7, 46.15], [32.4, 45.9], ...SW],
  [NW, [30.6, 69], [31.2, 66.5], [32.0, 64.8], [33.6, 63.8], [34.5, 62.9], [35.3, 62.0], [34.2, 61.0], [33.0, 60.9], [30.6, 60.6], [30.0, 60.2], [29.6, 59.95], [30.1, 59.8], [31.0, 59.93],
   [31.8, 59.6], [33.5, 59.65], [32.5, 59.0], [31.6, 58.4], [33.0, 57.3], [34.2, 57.1], [35.9, 56.9], [36.7, 56.4], [37.4, 56.1], [37.2, 55.6],
   [36.7, 55.2], [37.2, 54.9], [38.2, 54.7], [38.3, 54.0], [38.5, 53.2], [38.5, 52.6], [37.3, 51.8], [36.2, 51.5], [36.6, 50.6], [36.9, 49.8],
   [37.6, 49.0], [38.3, 48.3], [38.9, 47.25], [38.0, 46.5], [36.6, 45.2], [33.5, 44.3], ...SW],
];
// пересэмплирование по длине дуги — все фазы с одинаковым числом точек, чтобы плавно перетекать
const N_RES = 480;
function resample(ring: LL[]): [number, number][] {
  const P = ring.map(p => project(p[0], p[1]));
  P.push(P[0]);
  const L = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1]));
  const tot = L.reduce((a, c) => a + c, 0);
  const out: [number, number][] = [];
  let seg = 0, acc = 0;
  for (let k = 0; k < N_RES; k++) {
    const want = tot * k / N_RES;
    while (seg < L.length - 1 && acc + L[seg] < want) { acc += L[seg]; seg++; }
    const u = L[seg] > 0 ? (want - acc) / L[seg] : 0;
    out.push([P[seg][0] + (P[seg + 1][0] - P[seg][0]) * u, P[seg][1] + (P[seg + 1][1] - P[seg][1]) * u]);
  }
  return out;
}
export const ENEMY_PH: [number, number][][] = RAW.map(resample);

// ── маршруты эшелонов [долгота, широта] ──
const A = (...p: LL[]): LL[] => p;
const c = CITY;
export const R_KH_TAG = A(c.kharkov, [42.0, 52.6], [50.0, 55.2], [56.0, 57.2], c.tagil);
export const R_KH_CHE = A(c.kharkov, [43.0, 51.6], [51.5, 53.6], [57.0, 54.7], c.chelyabinsk);
export const R_LEN_CHE = A(c.leningrad, [38.0, 59.6], [47.0, 58.6], [55.0, 56.6], c.chelyabinsk);
export const R_ZAP_MAG = A(c.zaporozhye, [42.0, 49.6], [50.0, 51.4], [55.5, 52.9], c.magnitogorsk);
export const R_MAR_MAG = A(c.mariupol, [44.0, 49.0], [52.0, 51.0], c.magnitogorsk);
export const R_VOR_KUI = A(c.voronezh, [44.5, 52.6], c.kuibyshev);
export const R_MOS_KUI = A(c.moscow, [44.0, 54.6], c.kuibyshev);
export const R_MOS_SVE = A(c.moscow, [44.0, 57.0], [52.0, 57.6], c.sverdlovsk);
export const R_MOS_OMSK = A(c.moscow, [46.0, 56.6], [58.0, 56.6], [67.0, 55.6], c.omsk);
export const R_KIEV_TASH = A(c.kiev, [40.0, 48.0], [50.0, 45.5], [60.0, 43.0], c.tashkent);
export const R_DNE_SIB = A(c.dnepr, [44.0, 51.5], [55.0, 54.2], [66.0, 55.4], [75.5, 55.2]);
export const R_KIEV_SAR = A(c.kiev, [37.0, 51.4], [42.0, 51.6], c.saratov);
export const R_LEN_KAZ = A(c.leningrad, [38.0, 58.4], [44.0, 56.8], c.kazan);
export const R_MIN_GOR = A(c.minsk, [33.0, 55.2], [39.0, 56.0], c.gorky);
export const R_STA_UFA = A(c.stalino, [44.0, 50.4], [51.0, 53.0], c.ufa);
export const R_KIEV_PERM = A(c.kiev, [38.0, 53.6], [47.0, 56.6], c.perm);
