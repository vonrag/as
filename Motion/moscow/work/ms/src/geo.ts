import geodata from './geodata.json';
import {FRONT_PH, MOZH, KREMLIN, KHIMKI, TY_3PG, TY_4PG, TY_2PG, TY_KAL, TY_MOS, TY_TUL, CO_KAL, CO_KLIN, CO_VOL, CO_TULA, CO_KAL2} from './front';

export type LL = [number, number];
export {FRONT_PH, MOZH, KREMLIN, KHIMKI, TY_3PG, TY_4PG, TY_2PG, TY_KAL, TY_MOS, TY_TUL, CO_KAL, CO_KLIN, CO_VOL, CO_TULA, CO_KAL2};

// Меркатор: окно 27.5–47.5° в. д., 49.5–59.5° с. ш.; ширина карты 1000 единиц (≈1,28 км на единицу на широте Москвы)
export const MAP_W = 1000, MAP_H = 866.4786246855945;
const KS = 2864.7889756541163, CLON = 37.5, CLAT = 54.80799322710042;
const rad = Math.PI / 180;
const merc = (lat: number) => Math.asinh(Math.tan(lat * rad));
const M0 = merc(CLAT);
export const project = (lon: number, lat: number): [number, number] => [MAP_W / 2 + KS * (lon - CLON) * rad, MAP_H / 2 - KS * (merc(lat) - M0)];
export const KM_PER_UNIT = (lat: number) => 6371 * Math.cos(lat * rad) / KS; // км на единицу карты на широте lat

const f2 = (v: number) => String(Math.round(v * 100) / 100);
const ringD = (r: number[][]) => 'M' + r.map(p => { const [x, y] = project(p[0], p[1]); return f2(x) + ',' + f2(y); }).join('L') + 'Z';
const polysD = (polys: number[][][][]) => polys.map(p => p.map(ringD).join('')).join('');
export const ptsD = (pts: number[][], close = true) => 'M' + pts.map(p => { const [x, y] = project(p[0], p[1]); return f2(x) + ',' + f2(y); }).join('L') + (close ? 'Z' : '');

// ── страны (современные границы Natural Earth 10m) ──
const G = geodata as any;
export const COUNTRY_D: Record<string, string> = {};
Object.keys(G.countries).forEach(k => { COUNTRY_D[k] = polysD(G.countries[k]); });
export const LAND_D = Object.values(COUNTRY_D).join('');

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

// ── Можайская линия ──
export const MOZH_D = ptsD(MOZH, false);

// ── растры рельефа: прямоугольники в единицах карты ──
export const BOX_OV = {x: 0, y: 0, w: MAP_W, h: MAP_H};
export const BOX_MOS = {x: 275.0, y: 182.13101893386664, w: 425.0, h: 387.92701173992174};

// ── места [долгота, широта] ──
export const CITY: Record<string, LL> = {
  moscow: [37.62, 55.75], khimki: [37.40, 55.90], vyazma: [34.29, 55.21], bryansk: [34.37, 53.25], orel: [36.07, 52.97], tula: [37.62, 54.19],
  kalinin: [35.90, 56.86], klin: [36.73, 56.33], solnechnogorsk: [36.98, 56.18], istra: [36.86, 55.91], volokolamsk: [35.95, 56.03],
  mozhaisk: [36.03, 55.51], naro: [36.72, 55.39], maloyaroslavets: [36.45, 55.01], kaluga: [36.26, 54.51], kashira: [38.20, 54.85],
  venev: [38.27, 54.35], yelets: [38.50, 52.62], smolensk: [32.04, 54.78], rzhev: [34.33, 56.26], kursk: [36.19, 51.73], kharkov: [36.23, 50.0],
  redsquare: [37.62, 55.754],
};

// ── стрелки и маршруты [долгота, широта] ──
const A = (...p: LL[]): LL[] => p;
// удар «Тайфуна»
export {TY_3PG as TYPH_N, TY_4PG as TYPH_S, TY_2PG as TYPH_BRY, TY_KAL as TYPH_KAL, TY_MOS as TYPH_MOS, TY_TUL as TYPH_TUL};
// правительство — в Куйбышев (на восток, за край карты)
export const TO_KUYB = A([37.9, 55.6], [40.5, 55.3], [43.5, 54.9], [46.8, 54.3]);
// парад: войска уходят с Красной площади на запад
export const TO_FRONT = A([37.55, 55.755], [37.1, 55.72], [36.6, 55.62], [36.1, 55.55]);
// второй штурм 15–18 ноября: клещи с севера и юга
export const NOV_N = A([35.9, 56.9], [36.6, 56.5], [37.0, 56.25], [37.45, 56.1]);
export const NOV_C = A([35.3, 55.55], [36.0, 55.55], [36.7, 55.45], [37.1, 55.7]);
export const NOV_S = A([36.6, 53.9], [37.4, 54.3], [38.0, 54.55], [38.4, 54.85]);
// резервы: из Сибири и с Дальнего Востока (с края карты на Москву)
export const RES1 = A([47.4, 56.4], [44.5, 56.2], [41.5, 56.0], [38.9, 55.85]);
export const RES2 = A([47.4, 55.3], [44.5, 55.5], [41.5, 55.6], [38.9, 55.7]);
export const RES3 = A([47.4, 54.3], [44.5, 54.8], [41.5, 55.1], [38.9, 55.55]);
// ближний рубеж
export const KHIMKI_RULER = A(CITY.khimki, CITY.moscow);
