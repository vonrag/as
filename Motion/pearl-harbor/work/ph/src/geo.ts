import {geoPath, geoMercator} from 'd3-geo';
import {feature} from 'topojson-client';
import world from 'world-atlas/countries-50m.json';

export const MAP_W = 975, MAP_H = 1000;
// Тихий океан: Меркатор, повёрнутый на 160° в. д.; центр 160° в. д., 24° с. ш.
const mk = () => geoMercator().rotate([-160, 0]).center([0, 24]).scale(450).translate([MAP_W / 2, MAP_H / 2]);
export const proj = mk().clipExtent([[0, 0], [MAP_W, MAP_H]]);
const projFree = mk();
export const project = (lon: number, lat: number): [number, number] => (projFree([lon, lat]) as [number, number]) || [0, 0];
const gen = geoPath(proj);

// ── страны; США делим: материк+Аляска / Гавайи без Оаху / Оаху ──
const all = (feature(world as any, (world as any).objects.countries) as any).features;
const bbox = (poly: number[][][]) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; poly[0].forEach(([x, y]) => { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }); return {a, b, c, d}; };
const mp = (polys: number[][][][]) => ({type: 'Feature', properties: {}, geometry: {type: 'MultiPolygon', coordinates: polys}});
const us = all.find((f: any) => String(f.id) === '840');
const usPolys: number[][][][] = us.geometry.type === 'MultiPolygon' ? us.geometry.coordinates : [us.geometry.coordinates];
const inHI = (p: number[][][]) => { const g = bbox(p); return g.a > -161 && g.c < -154 && g.b > 18 && g.d < 23; };
const isOahu = (p: number[][][]) => { const g = bbox(p); return g.a > -158.5 && g.c < -157.5 && g.b > 21.1 && g.d < 21.9; };
export const COUNTRIES: {id: string; d: string}[] = [
  ...all.filter((f: any) => String(f.id) !== '840').map((f: any) => ({id: String(f.id), d: gen(f) as string})),
  {id: 'us', d: gen(mp(usPolys.filter(p => !inHI(p))) as any) as string},
].filter(c => c.d);
export const HI_OTHER: string = (gen(mp(usPolys.filter(p => inHI(p) && !isOahu(p))) as any) as string) || '';
export const HI_OAHU: string = (gen(mp(usPolys.filter(p => isOahu(p))) as any) as string) || '';

// ── растры (в единицах карты) ──
export const OAHU_BOX = {x: 815.0110341367358, y: 519.2660845852693, w: 5.340707511102664, h: 4.388919243105875};
export const PH_BOX = {x: 817.2886888105886, y: 521.8844406986001, w: 1.0210176124166992, h: 1.1806567168621314};
export const PH_U = 2200; // пикселей растра на единицу карты
const SC = 450, M24 = Math.asinh(Math.tan(24 * Math.PI / 180));
/** пиксель детального растра Перл-Харбора → [долгота, широта] */
export function pxLL(px: number, py: number): [number, number] {
  const xm = PH_BOX.x + px / PH_U, ym = PH_BOX.y + py / PH_U;
  const lon = 160 + ((xm - MAP_W / 2) / SC) * 180 / Math.PI;
  const lat = Math.atan(Math.sinh(M24 - (ym - MAP_H / 2) / SC)) * 180 / Math.PI;
  return [lon > 180 ? lon - 360 : lon, lat];
}
export const ARIZONA_LL: [number, number] = [-157.95, 21.3649];

// ── места ──
export const CITY: Record<string, [number, number]> = {
  pearl: [-157.9525, 21.366], midway: [-177.37, 28.2], tokyo: [139.7, 35.7], kuril: [148.4, 45.2], wake: [166.6, 19.3],
  manila: [121.0, 14.6], singapore: [103.85, 1.3], java: [110.5, -7.0], borneo: [116.5, 1.5], rabaul: [152.2, -4.2], hawaii: [-157.5, 21.0],
};
// 8 линкоров: положение в пикселях детального растра (схематично: вдоль восточного берега о. Форд), угол корпуса
export type Ship = {name: string; px: number; py: number; ang: number; t1: number; t2: number};
export const SHIPS: Ship[] = [
  {name: 'Oklahoma', px: 957, py: 1302, ang: 164, t1: 5.3, t2: 62.5},
  {name: 'West Virginia', px: 1012, py: 1273, ang: 142, t1: 5.7, t2: 62.8},
  {name: 'California', px: 905, py: 1289, ang: 166, t1: 6.1, t2: 63.1},
  {name: 'Arizona', px: 1037, py: 1208, ang: 97, t1: 6.5, t2: 64.6},
  {name: 'Nevada', px: 1042, py: 1170, ang: 108, t1: 6.9, t2: 63.4},
  {name: 'Tennessee', px: 998, py: 1254, ang: 142, t1: 7.3, t2: 63.7},
  {name: 'Maryland', px: 950, py: 1279, ang: 164, t1: 7.7, t2: 64.0},
  {name: 'Pennsylvania', px: 1112, py: 1566, ang: 90, t1: 8.1, t2: 64.2},
];
export const PH_PLACES = {
  ford: pxLL(880, 1240), row: pxLL(1085, 1262), yard: pxLL(1090, 1545), hickam: pxLL(1560, 2050), tanks: pxLL(1195, 1425), pearl: pxLL(760, 1040), pearlCity: pxLL(560, 960),
};

// ── зона, удерживаемая Японией: 49 вершин по часовой, [F0 lon,lat, F1 lon,lat, F2 lon,lat] ──
const S = (lon: number, lat: number) => [lon, lat, lon, lat, lon, lat];
const RING: number[][] = [
  // север (общий): граница с СССР/МНР, Сахалин, Курилы
  S(117.0, 49.5), S(121.4, 53.3), S(127.4, 50.2), S(132.8, 48.0), S(135.0, 48.4), S(133.2, 45.4), S(130.8, 42.4), S(131.5, 41.0),
  S(139.5, 45.5), S(141.5, 48.0), S(141.6, 50.0), S(143.9, 50.0), S(150.0, 50.4), S(156.8, 50.6),
  // океан и юг: 7 дек. 1941 | весна 1942 | 1945
  [160.0, 42.0, 163.0, 44.0, 146.5, 43.5],
  [156.0, 28.0, 168.0, 29.0, 144.5, 33.0],
  [155.0, 23.5, 167.5, 19.5, 142.0, 27.5],
  [173.5, 12.0, 178.0, 8.5, 138.0, 22.0],
  [174.0, 5.0, 178.0, -1.5, 128.0, 23.0],
  [163.0, 2.5, 169.0, -8.5, 124.0, 20.5],
  [153.0, 0.5, 162.5, -11.0, 119.5, 19.0],
  [140.0, 0.5, 156.0, -9.5, 116.5, 11.0],
  [131.0, 2.0, 148.0, -8.0, 116.0, 6.5],
  [130.5, 9.0, 143.0, -5.5, 119.5, 5.0],
  [127.5, 14.0, 138.0, -4.2, 125.5, 1.5],
  [123.2, 20.0, 131.5, -4.0, 129.0, 0.5],
  [119.5, 22.5, 127.0, -10.5, 127.0, -10.3],
  [113.5, 17.0, 116.0, -10.0, 116.0, -10.0],
  [108.0, 8.8, 105.5, -8.5, 105.5, -8.5],
  [104.5, 10.2, 99.0, -3.5, 99.0, -3.5],
  [102.7, 12.0, 95.0, 2.5, 95.0, 2.5],
  [102.4, 14.0, 91.5, 8.5, 92.0, 9.5],
  [105.2, 15.4, 91.5, 14.0, 97.8, 12.5],
  [103.2, 17.8, 92.5, 20.0, 98.9, 17.0],
  [101.0, 19.6, 93.8, 24.5, 99.8, 19.8],
  [101.2, 21.6, 97.0, 26.5, 101.0, 21.6],
  [103.0, 22.8, 100.5, 22.5, 101.0, 22.0],
  // линия фронта в Китае (общая)
  S(104.5, 23.2), S(110.5, 21.6), S(113.0, 24.2), S(113.5, 28.5), S(112.0, 30.8), S(110.8, 33.0), S(110.2, 34.8), S(110.8, 37.0), S(111.2, 39.0), S(109.8, 40.8), S(112.5, 43.5), S(115.5, 46.5),
];
export const FRONT_START = 13; // с этой вершины рисуем светящуюся линию фронта
const flat = (k: number) => RING.flatMap(v => [v[k], v[k + 1]]);
export const FRONTS: Record<'F0' | 'F1' | 'F2', number[]> = {F0: flat(0), F1: flat(2), F2: flat(4)};

// ── маршруты и стрелки [lon, lat] ──
export const OIL_US: [number, number][] = [[-138.5, 36.0], [-158.0, 33.5], [-176.0, 34.5], [165.0, 35.5], [147.0, 35.2]];
export const OIL_SEA: [number, number][] = [[116.5, 1.5], [121.0, 9.5], [127.0, 19.0], [134.5, 30.5]];
export const VOYAGE: [number, number][] = [[148.4, 45.2], [160.0, 43.6], [172.0, 42.4], [-178.0, 41.8], [-168.0, 40.4], [-160.0, 36.5], [-158.0, 30.5], [-158.0, 25.8]];
export const HOME: [number, number][] = [[-158.0, 25.8], [-166.0, 32.0], [-178.0, 37.5], [172.0, 41.0], [155.0, 43.5]];
export const AIR_N: [number, number][] = [[-157.9410, 21.5000], [-157.9460, 21.4300], [-157.9498, 21.3700]];
export const AIR_NE: [number, number][] = [[-157.8750, 21.4700], [-157.9150, 21.4200], [-157.9470, 21.3730]];
export const AIR_E: [number, number][] = [[-157.8700, 21.3900], [-157.9100, 21.3820], [-157.9455, 21.3675]];
export const MIDWAY_JP: [number, number][] = [[158.0, 36.5], [168.0, 34.5], [176.0, 32.2], [179.3, 31.0]];
export const MIDWAY_US: [number, number][] = [[-173.0, 32.0], [-177.0, 31.6], [-179.0, 31.2], [179.5, 31.0]];
