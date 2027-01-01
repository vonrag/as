import geodata from './geodata.json';
import {NEWB, GADS, STRIP, NUECES, RG, NCHAIN, NPH, SCOTT, KEARNY1, KEARNY2, TAYLOR, TAYLOR2, TAYLOR3, LANDING} from './front';
import type {LL} from './front';

export {NEWB, GADS, STRIP, NUECES, RG, NCHAIN, NPH, SCOTT, KEARNY1, KEARNY2, TAYLOR, TAYLOR2, TAYLOR3, LANDING};
export type {LL};

// Меркатор: окно −128…−64° в. д., 12…52° с. ш.; центр −96°, 34.33°; ширина карты 1000 единиц
export const MAP_W = 1000, MAP_H = 765.5915934958201;
const KS = 895.2465548919113, CLON = -96, CLAT = 34.327903754946014;
const rad = Math.PI / 180;
const merc = (lat: number) => Math.asinh(Math.tan(lat * rad));
const M0 = merc(CLAT);
export const project = (lon: number, lat: number): [number, number] => [MAP_W / 2 + KS * (lon - CLON) * rad, MAP_H / 2 - KS * (merc(lat) - M0)];
/** км на единицу карты на широте lat (для колец радиусом в км) */
export const KM_PER_UNIT_EQ = 6371 / KS;

const f2 = (v: number) => String(Math.round(v * 100) / 100);
const ringD = (r: number[][]) => 'M' + r.map(p => { const [x, y] = project(p[0], p[1]); return f2(x) + ',' + f2(y); }).join('L') + 'Z';
const polysD = (polys: number[][][][]) => polys.map(p => p.map(ringD).join('')).join('');
export const ptsD = (pts: number[][], close = true) => 'M' + pts.map(p => { const [x, y] = project(p[0], p[1]); return f2(x) + ',' + f2(y); }).join('L') + (close ? 'Z' : '');

// ── страны (современные границы Natural Earth 10m) и штаты США (us-atlas) ──
const G = geodata as any;
export const COUNTRY_D: Record<string, string> = {};
Object.keys(G.countries).forEach(k => { COUNTRY_D[k] = polysD(G.countries[k]); });
export const STATE_D: Record<string, string> = {};
Object.keys(G.states).forEach(k => { STATE_D[k] = polysD(G.states[k]); });
const stD = (ids: string[]) => ids.map(i => STATE_D[i]).join('');
export const US_D = COUNTRY_D['US'];
export const MX_D = COUNTRY_D['MX'];
export const STATES_ALL_D = Object.keys(STATE_D).map(k => STATE_D[k]).join('');
export const CSA_IDS: string[] = G.CSA;
export const SLAVE_IDS: string[] = G.SLAVE46;
export const CSA_D = stD(CSA_IDS);
export const SLAVE_D = stD(SLAVE_IDS);
export const CSA_LINE_D = (G.csaLine as number[][][]).map(l => ptsD(l, false)).join('');
export const SLAVE_LINE_D = (G.slaveLine as number[][][]).map(l => ptsD(l, false)).join('');
// центры штатов для подписей (середина рамки самого большого полигона)
export const STATE_CENTER: Record<string, LL> = {};
Object.keys(G.states).forEach(k => {
  let best: number[][] = [], area = -1;
  G.states[k].forEach((poly: number[][][]) => { const r = poly[0]; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; r.forEach(p => { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }); const ar = (c - a) * (d - b); if (ar > area) { area = ar; best = [[a, b], [c, d]]; } });
  STATE_CENTER[k] = [(best[0][0] + best[1][0]) / 2, (best[0][1] + best[1][1]) / 2];
});

// ── Мексиканская уступка = CA, NV, UT, AZ, NM + запад CO и юго-запад WY; полоса Гадсдена (1853) остаётся мексиканской ──
// запад Колорадо + юго-запад Вайоминга: Г-образный контур по границам штатов (не пересекает UT/AZ/NM — иначе при fill-rule nonzero в местах наложения появляются дыры)
const CO_WY_BOX: LL[] = [[-109.05, 37.0], [-106.3, 37.0], [-106.3, 42.0], [-111.05, 42.0], [-111.05, 41.0], [-109.05, 41.0]];
const boxD = ptsD(CO_WY_BOX);
export const M45N_D = stD(['CA', 'NV', 'UT', 'AZ', 'NM']) + boxD;
export const W1_D = stD(['NM', 'AZ']) + boxD;      // Санта-Фе, Нью-Мексико и юго-запад
export const W2_D = stD(['CA', 'NV', 'UT']);          // Калифорния
export const GADS_D = ptsD(GADS);
export const STRIP_D = ptsD(STRIP);
export const NEWB_D = ptsD(NEWB, false);
export const NUECES_D = ptsD(NUECES, false);
export const RG_D = ptsD(RG, false);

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

// ── растры рельефа: прямоугольники в единицах карты ──
export const BOX_OV = {x: 0, y: 0, w: MAP_W, h: MAP_H};
export const BOX_TX = {x: 382.8125, y: 457.29228372567866, w: 125.0, h: 136.22215513898368};
export const BOX_CEN = {x: 414.0625, y: 608.6868960520633, w: 104.6875, h: 66.36104603331114};
export const BOX_SW = {x: 54.6875, y: 291.73545146467796, w: 351.5625, h: 145.5362178111846};

// ── места [долгота, широта] ──
export const CITY: Record<string, LL> = {
  washington: [-77.04, 38.9], corpus: [-97.40, 27.80], matamoros: [-97.50, 25.87], thornton: [-97.80, 26.10], monterrey: [-100.31, 25.67], saltillo: [-101.0, 25.42],
  buenavista: [-101.1, 25.3], santafe: [-105.94, 35.69], leavenworth: [-94.92, 39.35], la: [-118.24, 34.05], monterey: [-121.89, 36.60], sutter: [-120.89, 38.80],
  veracruz: [-96.13, 19.18], jalapa: [-96.92, 19.53], puebla: [-98.2, 19.04], mexcity: [-99.13, 19.43], chapultepec: [-99.18, 19.42],
  charleston: [-79.93, 32.78], richmond: [-77.44, 37.54], nashville: [-86.78, 36.16], vicksburg: [-90.88, 32.35], austin: [-97.74, 30.27],
  sandiego: [-117.16, 32.72], elpaso: [-106.49, 31.76], gila: [-111.2, 33.1], washdc: [-77.04, 38.9],
};
const A = (...p: LL[]): LL[] => p;
// стрелки
export const ARW_CIVIL1 = A([-77.1, 39.4], [-77.2, 38.6], [-77.4, 37.9]);          // на Ричмонд
export const ARW_CIVIL2 = A([-85.7, 38.9], [-86.1, 37.8], [-86.6, 36.6]);          // на Нашвилл
export const ARW_CIVIL3 = A([-90.2, 37.6], [-90.4, 35.6], [-90.8, 33.2]);          // по Миссисипи
export const ARW_SLAVE = A([-95.6, 32.4], [-100.0, 33.0], [-105.0, 34.0], [-110.0, 35.0], [-115.0, 35.6]);   // рабство «следует за флагом» на запад
export const ARW_ENVOY = A([-77.0, 38.7], [-82.0, 36.4], [-88.0, 33.0], [-93.0, 29.6], [-97.5, 24.2]);        // посланник Полка
export const ARW_WAR = A([-77.3, 38.7], [-83.0, 35.8], [-90.0, 31.5], [-97.0, 27.5]);                            // «война» из Вашингтона к Техасу
export const MX_CAV = A([-97.85, 25.55], [-97.82, 25.9], [-97.78, 26.12]);          // мексиканская кавалерия
