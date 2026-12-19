import geodata from './geodata.json';

export type LL = [number, number];

// Меркатор: окно долгот −100…300° (400°), широты −45…80°; ширина карты 1000 единиц.
// Долготы западнее −60° для Тихого океана и Аляски пишем со сдвигом +360 (Сиэтл = 237,7).
export const MAP_W = 1000, MAP_H = 475.21400860962;
const KS = 143.2394487827058, CLON = 100.0, CLAT = 40.634607325178244;
const rad = Math.PI / 180;
const merc = (lat: number) => Math.asinh(Math.tan(lat * rad));
const M0 = merc(CLAT);
export const project = (lon: number, lat: number): [number, number] => [MAP_W / 2 + KS * (lon - CLON) * rad, MAP_H / 2 - KS * (merc(lat) - M0)];
export const KM_PER_UNIT = (lat: number) => 6371 * Math.cos(lat * rad) / KS;

const f2 = (v: number) => String(Math.round(v * 1000) / 1000);
const ringD = (r: number[][]) => 'M' + r.map(p => { const [x, y] = project(p[0], p[1]); return f2(x) + ',' + f2(y); }).join('L') + 'Z';
const polysD = (polys: number[][][][]) => polys.map(p => p.map(ringD).join('')).join('');
export const ptsD = (pts: number[][], close = true) => 'M' + pts.map(p => { const [x, y] = project(p[0], p[1]); return f2(x) + ',' + f2(y); }).join('L') + (close ? 'Z' : '');

// ── страны (Natural Earth 10m): N — прочие, A — союзники-отправители (США, Британия, Канада), X — ось и оккупированные, U — СССР ──
const G = geodata as any;
export const NEUTRAL_D = polysD(G.countries.N);
export const ALLY_D = polysD(G.countries.A);
export const AXIS_D = polysD(G.countries.X);
export const USSR_D = polysD(G.countries.U);
export const LAND_D = NEUTRAL_D + ALLY_D + AXIS_D + USSR_D;
// оккупированный Японией Китай (Маньчжурия и побережье, 1942, ориентировочно)
export const CHINA_OCC_D = ptsD([[119.5, 53.3], [127, 49.5], [131, 47.8], [134.8, 48.3], [131, 42.6], [129.5, 42.4], [124.4, 40], [121.5, 38.8], [122.5, 37.2],
  [120.5, 32.5], [122, 30], [121.5, 28], [119.5, 25.5], [116.8, 23.2], [113.5, 22], [110.2, 20.6], [108.4, 21.6], [110, 24], [113, 26.5], [113.2, 30], [111.5, 31.2],
  [113.5, 34.3], [111.2, 35.3], [111.5, 38.3], [113.5, 40.6], [117, 41.8], [118.5, 44], [119, 46.5], [117.5, 49.3]]);

export type BB = [number, number, number, number];
const bboxOf = (ring: number[][]): BB => {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  ring.forEach(p => { const [x, y] = project(p[0], p[1]); a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); });
  return [a, b, c, d];
};
export type Shape = {d: string; diag: number; bb: BB};
const mk = (d: string, ring: number[][]): Shape => { const bb = bboxOf(ring); return {d, diag: Math.max(bb[2] - bb[0], bb[3] - bb[1]), bb}; };
export const LAKES: Shape[] = (G.lakes as number[][][][]).map(poly => mk(poly.map(ringD).join(''), poly[0])).sort((a, b) => b.diag - a.diag);
export const RIVERS: Shape[] = [];

// ── растры рельефа (scripts/prep/boxes.json) ──
export const BOX_OV = {x: 0, y: 0, w: MAP_W, h: MAP_H};
export const BOX_IR = {x: 345.0, y: 226.22428563954458, w: 60.0, h: 60.90654149222996};

// ── места [долгота, широта] ──
export const CITY: Record<string, LL> = {
  washington: [-77.04, 38.9], newyork: [-74.0, 40.7], liverpool: [-3.0, 53.4], lochewe: [-5.6, 57.8], reykjavik: [-21.9, 64.15],
  murmansk: [33.08, 68.97], arkhangelsk: [40.54, 64.54], moscow: [37.62, 55.75], capetown: [18.42, -33.92],
  bushehr: [50.84, 28.97], shahpur: [49.1, 30.42], tehran: [51.39, 35.69], bandarshah: [54.03, 36.9], pahlavi: [49.47, 37.47], baku: [49.87, 40.41],
  seattle: [237.67, 47.6], vladivostok: [131.9, 43.12], greatfalls: [248.7, 47.5], fairbanks: [212.28, 64.84], uelkal: [-178.9 + 360, 65.53],
  yakutsk: [129.73, 62.03], krasnoyarsk: [92.87, 56.01], stalingrad: [44.5, 48.7],
};
const c = CITY;
const A = (...p: LL[]): LL[] => p;
// ── маршруты ──
// 1. Северный: Британия → Исландия → вокруг Норвегии → Мурманск; ветка в Архангельск
export const R_UK_ICE = A(c.lochewe, [-9.5, 60.2], [-15.5, 63.0], c.reykjavik);
export const R_ICE_MUR = A(c.reykjavik, [-17.0, 67.2], [-5.0, 70.6], [10.0, 73.2], [20.0, 74.0], [30.0, 72.6], [34.5, 70.6], c.murmansk);
export const R_TO_ARK = A([30.0, 72.6], [38.5, 71.0], [42.5, 68.2], [40.5, 66.2], c.arkhangelsk);
export const R_ARCTIC = A(c.lochewe, [-9.5, 60.2], [-15.5, 63.0], c.reykjavik, [-17.0, 67.2], [-5.0, 70.6], [10.0, 73.2], [20.0, 74.0], [30.0, 72.6], [34.5, 70.6], c.murmansk);
// 2. Персидский коридор: Британия → вокруг Африки → Персидский залив; дальше по суше к Каспию
export const R_AFRICA = A(c.liverpool, [-8.5, 50.5], [-14.0, 42.0], [-19.5, 28.0], [-21.0, 16.0], [-15.5, 6.0], [-2.0, -5.0], [8.0, -20.0], [14.0, -31.0], [19.0, -36.3],
  [27.0, -35.5], [35.5, -28.5], [42.5, -17.0], [44.5, -5.0], [52.0, 6.0], [58.5, 16.5], [60.5, 22.5], [57.0, 26.3], [53.0, 27.0], [50.2, 29.2], c.shahpur);
export const R_IRAN_RAIL = A(c.shahpur, [48.7, 31.4], [48.6, 32.8], [49.6, 34.0], [50.9, 34.6], c.tehran, [52.6, 36.1], c.bandarshah);
export const R_IRAN_ROAD = A(c.bushehr, [51.8, 29.9], [51.6, 32.6], [49.9, 34.2], [48.5, 34.8], [50.0, 36.3], c.pahlavi);
export const R_CASPIAN = A(c.pahlavi, [49.9, 38.8], c.baku);
// 3. Тихоокеанский: Сиэтл → вдоль Алеутских островов → пролив Лаперуза → Владивосток
export const R_PACIFIC = A(c.seattle, [235.3, 48.4], [226.0, 50.6], [210.0, 52.6], [195.0, 51.8], [178.0, 50.2], [162.0, 48.0], [150.0, 46.3], [142.0, 45.75], [137.5, 44.3], c.vladivostok);
// 4. Воздушный мост АЛСИБ: Грейт-Фолс → Фэрбенкс → Уэлькаль → Якутск → Красноярск
export const R_ALSIB = A(c.greatfalls, [235.0, 56.5], [224.0, 61.0], c.fairbanks, [197.0, 64.7], c.uelkal, [165.0, 64.8], [152.4, 62.8], c.yakutsk, [108.1, 57.8], c.krasnoyarsk);
// закон о ленд-лизе: США → Британия
export const R_US_UK = A(c.newyork, [-55.0, 45.5], [-30.0, 51.0], c.liverpool);

// ── занятая противником территория СССР по фазам (ориентировочно по схемам) ──
// 0 — граница 22 июня 1941 (оккупации нет) · 1 — начало декабря 1941 · 2 — ноябрь 1942 (Сталинград, Кавказ)
const NW: LL = [10, 69], SW: LL[] = [[30.8, 43.8], [28.0, 41.0], [10, 33]];
const RAW: LL[][] = [
  [NW, [29.6, 69], [29.8, 66.5], [30.2, 64.8], [31.3, 64.0], [31.5, 62.0], [29.7, 61.2], [27.8, 60.5], [26.5, 59.9], [21.5, 59.0], [20.5, 57.0], [21.0, 55.7], [22.8, 54.35], [23.5, 53.9],
   [23.9, 53.15], [23.6, 52.1], [24.1, 50.8], [22.7, 49.1], [24.6, 48.0], [26.6, 48.25], [28.2, 46.6], [29.7, 45.2], ...SW],
  [NW, [30.6, 69], [31.2, 66.5], [32.0, 64.8], [33.6, 63.8], [34.5, 62.9], [35.3, 62.0], [34.2, 61.0], [33.0, 60.9], [30.6, 60.6], [30.0, 60.2], [29.6, 59.95], [30.1, 59.8], [31.0, 59.93],
   [31.8, 59.6], [33.5, 59.65], [32.5, 59.0], [31.6, 58.4], [33.0, 57.3], [34.2, 57.1], [35.9, 56.9], [36.7, 56.4], [37.4, 56.1], [37.2, 55.6],
   [36.7, 55.2], [37.2, 54.9], [38.2, 54.7], [38.3, 54.0], [38.5, 53.2], [38.5, 52.6], [37.3, 51.8], [36.2, 51.5], [36.6, 50.6], [36.9, 49.8],
   [37.6, 49.0], [38.3, 48.3], [38.9, 47.25], [38.0, 46.5], [36.6, 45.2], [33.5, 44.3], ...SW],
  [NW, [30.6, 69], [31.2, 66.5], [32.0, 64.8], [33.6, 63.8], [34.5, 62.9], [35.3, 62.0], [34.2, 61.0], [33.0, 60.9], [30.6, 60.6], [30.0, 60.2], [29.6, 59.95], [30.1, 59.8], [31.0, 59.93],
   [31.6, 59.3], [31.4, 58.6], [31.8, 58.2], [32.6, 57.9], [31.5, 57.0], [30.8, 56.4], [32.0, 56.3], [33.2, 56.6], [34.3, 56.3], [35.0, 55.6], [35.2, 55.0], [34.6, 54.4],
   [35.3, 53.6], [36.3, 53.3], [37.0, 52.6], [37.9, 52.0], [39.2, 51.7], [39.8, 51.0], [40.8, 50.2], [41.8, 49.6], [43.0, 49.3], [44.5, 48.75], [44.6, 48.3], [44.2, 47.6],
   [44.6, 46.6], [45.2, 46.0], [45.6, 45.3], [44.9, 44.3], [44.6, 43.75], [43.8, 43.4], [42.8, 43.3], [41.6, 43.5], [40.2, 43.9], [39.3, 44.2], [38.1, 44.6], [37.8, 44.7],
   [37.2, 44.3], [35.0, 44.0], [33.5, 44.0], ...SW],
];
const N_RES = 480;
function resample(ring: LL[]): [number, number][] {
  const P = ring.map(p => project(p[0], p[1]));
  P.push(P[0]);
  const L = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1]));
  const tot = L.reduce((a, b) => a + b, 0);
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
