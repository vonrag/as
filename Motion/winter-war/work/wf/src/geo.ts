import geodata from './geodata.json';
import {B39, NEWB, P_PET, P_SAL, P_LAD, HANKO, MANN, FRONT_PH, LAK_I, LL} from './front';

export {B39, NEWB, MANN, FRONT_PH, LAK_I};
export type {LL};

// Меркатор: центр 25° в. д., 62.1° с. ш.; карта 6–44° в. д., 49.5–71° с. ш.
export const MAP_W = 1000, MAP_H = 1192;
const KS = 1508, CLON = 25, CLAT = 62.1;
const rad = Math.PI / 180;
const merc = (lat: number) => Math.asinh(Math.tan(lat * rad));
const M0 = merc(CLAT);
export const project = (lon: number, lat: number): [number, number] => [MAP_W / 2 + KS * (lon - CLON) * rad, MAP_H / 2 - KS * (merc(lat) - M0)];

const f2 = (v: number) => String(Math.round(v * 100) / 100);
const ringD = (r: number[][]) => 'M' + r.map(p => { const [x, y] = project(p[0], p[1]); return f2(x) + ',' + f2(y); }).join('L') + 'Z';
const polysD = (polys: number[][][][]) => polys.map(p => p.map(ringD).join('')).join('');
export const ptsD = (pts: number[][], close = true) => 'M' + pts.map(p => { const [x, y] = project(p[0], p[1]); return f2(x) + ',' + f2(y); }).join('L') + (close ? 'Z' : '');

// ── страны (современные границы Natural Earth 10m) ──
const G = geodata as any;
export const COUNTRY_D: Record<string, string> = {};
// Калининградская область в 1939–41 — Восточная Пруссия (Германия): выносим из RU в отдельную «страну» KGD
{
  const ru = G.countries.RU as number[][][][];
  const isKgd = (poly: number[][][]) => { const r = poly[0]; const cx = r.reduce((a, q) => a + q[0], 0) / r.length, cy = r.reduce((a, q) => a + q[1], 0) / r.length; return cx < 24 && cy < 56 && cy > 53.5; };
  G.countries.KGD = ru.filter(isKgd);
  G.countries.RU = ru.filter(x => !isKgd(x));
}
Object.keys(G.countries).forEach(k => { COUNTRY_D[k] = polysD(G.countries[k]); });

// ── озёра и реки: отсев по размеру и по видимой области делается в MapLayer ──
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

// ── зоны Финляндии 1939 г.: земли, уступленные в 1940 (режутся по суше России), Петсамо, Ханко ──
export const RU_D = COUNTRY_D['RU'];
export const FI_D = COUNTRY_D['FI'];
export const Z_PET_D = ptsD(P_PET), Z_SAL_D = ptsD(P_SAL), Z_LAD_D = ptsD(P_LAD), HANKO_D = ptsD(HANKO);
export const BORDER_D = ptsD(B39, false);
export const NEWB_D = ptsD(NEWB, false);
export const MANN_D = ptsD(MANN, false);

// ── растры рельефа: прямоугольники в единицах карты ──
export const BOX_OV = {x: 0, y: 0, w: MAP_W, h: MAP_H};
export const BOX_FIN = {x: 328.9228267195158, y: 16.423572876886055, w: 447.43260704126635, h: 745.6719394251822};
export const BOX_ISTH = {x: 547.375217216134, y: 612.7912346347334, w: 152.6534776964321, h: 128.74356199053125};

// ── места [долгота, широта] ──
export const CITY: Record<string, LL> = {
  leningrad: [30.31, 59.94], vyborg: [28.75, 60.71], terijoki: [29.70, 60.19], beloostrov: [30.03, 60.14], hanko: [22.95, 59.82], helsinki: [24.94, 60.17],
  suomussalmi: [28.90, 65.02], raate: [29.45, 65.08], salla: [28.67, 66.83], petsamo: [31.25, 69.55], berlin: [13.40, 52.52], moscow: [37.62, 55.75], murmansk: [33.08, 68.97],
  summa: [28.60, 60.50], sortavala: [30.70, 61.70], suojarvi: [32.35, 62.09], tolvajarvi: [31.35, 61.55], taipale: [30.45, 61.12], kuhmo: [29.52, 64.13], geneva: [6.14, 46.2],
  tallinn: [24.75, 59.44], warsaw: [21.01, 52.23], kandalaksha: [32.4, 67.15], repola: [30.8, 64.0],
};

// ── маршруты и стрелки [долгота, широта] ──
const A = (...p: LL[]): LL[] => p;
// вторжение 30 ноября: секторы с севера на юг
export const ARW_PET = A([33.1, 69.35], [32.0, 69.55], [31.0, 69.55], [30.3, 69.25]);
export const ARW_SAL = A([32.4, 66.95], [31.0, 66.92], [29.9, 66.85], [29.0, 66.8]);
export const ARW_SUO = A([32.0, 65.2], [30.9, 65.16], [29.9, 65.1], [29.0, 65.03]);
export const ARW_KUH = A([32.2, 64.0], [31.3, 64.0], [30.4, 64.0], [29.7, 64.05]);
export const ARW_LAD = A([34.1, 62.1], [33.2, 62.0], [32.2, 61.9], [31.3, 61.75]);
export const ARW_LAD2 = A([33.4, 61.3], [32.6, 61.5], [31.7, 61.6], [30.9, 61.6]);
export const ARW_ISTH = A([30.25, 59.95], [30.0, 60.2], [29.55, 60.45], [29.0, 60.55]);
export const ARW_ISTH2 = A([30.7, 60.2], [30.5, 60.55], [30.3, 60.9]);
// требование Сталина: сдвинуть границу на север; обмен — земля в Восточной Карелии
export const SHIFT = A([29.7, 60.22], [29.5, 60.5]);
export const SHIFT2 = A([30.3, 60.28], [30.2, 60.62]);
export const DEMAND_LINE = A([28.4, 60.38], [29.0, 60.48], [29.6, 60.58], [30.2, 60.68], [30.8, 60.75]);
export const EXCHANGE: LL[] = [[30.6, 63.55], [32.0, 63.7], [32.3, 64.4], [30.9, 64.5]];
// Раатская дорога: колонна растягивается с границы к Суомуссалми
export const RAATE_ROAD = A([30.35, 65.17], [30.0, 65.15], [29.7, 65.12], [29.45, 65.08], [29.2, 65.05], [28.95, 65.02]);
// финские лыжники режут колонну
export const SKI1 = A([29.95, 65.32], [29.88, 65.22], [29.84, 65.13]);
export const SKI2 = A([29.6, 64.92], [29.55, 65.02], [29.52, 65.08]);
export const SKI3 = A([29.25, 65.2], [29.22, 65.12], [29.18, 65.06]);
// февральский штурм: стрелки на линию Маннергейма
export const ASLT1 = A([29.2, 60.2], [28.95, 60.4], [28.7, 60.5]);
export const ASLT2 = A([28.7, 60.15], [28.6, 60.35], [28.55, 60.5]);
export const ASLT3 = A([29.9, 60.5], [29.75, 60.7], [29.6, 60.8]);
export const ASLT4 = A([30.1, 60.7], [30.0, 60.95], [29.9, 61.0]);
export const TO_VYBORG = A([28.65, 60.5], [28.6, 60.6], [28.72, 60.69]);
// эвакуация: из уступленных земель вглубь Финляндии
export const EVAC1 = A([29.4, 60.9], [28.2, 61.2], [26.3, 61.4]);
export const EVAC2 = A([30.2, 61.9], [28.5, 62.2], [26.4, 62.3]);
export const EVAC3 = A([30.3, 66.8], [28.0, 66.5], [26.2, 66.3]);
// 22 июня 1941: Германия → СССР
export const BARBAROSSA1 = A([18.5, 52.8], [22.0, 53.0], [26.0, 53.1], [30.0, 53.4]);
export const BARBAROSSA2 = A([19.5, 50.8], [23.0, 51.1], [27.5, 51.4], [31.5, 51.8]);
export const BARBAROSSA3 = A([20.5, 54.6], [24.0, 55.5], [27.0, 56.5], [29.5, 57.4]);
