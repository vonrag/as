import geodata from './geodata.json';

export type LL = [number, number];

// Меркатор: окно 22–33° в. д., 50.5–56° с. ш.; ширина карты 1000 единиц (≈0,75 км на единицу на широте Бреста)
export const MAP_W = 1000, MAP_H = 837.1433519363807;
const KS = 5208.70722846203, CLON = 27.5, CLAT = 53.33855496476735;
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
// вне СССР 1941 (Польша — под немцами) — цвет противника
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

// ── Брестская крепость: схема (ориентировочно по плану крепости) ──
export const FORT_C: LL = [23.6553, 52.0832];          // цитадель
export const BUG: LL[] = [[23.652, 52.112], [23.646, 52.100], [23.641, 52.090], [23.6395, 52.082], [23.642, 52.073], [23.648, 52.064], [23.652, 52.052]];
export const MUKH_N: LL[] = [[23.700, 52.0815], [23.680, 52.0815], [23.666, 52.0835], [23.660, 52.0868], [23.652, 52.0872], [23.646, 52.0855], [23.6405, 52.0835]];
export const MUKH_S: LL[] = [[23.666, 52.0835], [23.662, 52.0795], [23.655, 52.0788], [23.648, 52.0798], [23.641, 52.0815]];
export const RIVER_PTS = [BUG, MUKH_N, MUKH_S].map(r => ptsD(r, false));
// кольцо казарм цитадели — эллипс
export const CITADEL_RING: LL[] = Array.from({length: 48}, (_, i) => {
  const a = (i / 48) * Math.PI * 2;
  return [FORT_C[0] + 0.0040 * Math.cos(a), FORT_C[1] + 0.0023 * Math.sin(a)] as LL;
});
export const KOBRIN_WALL: LL[] = [[23.6455, 52.0875], [23.650, 52.0945], [23.660, 52.0985], [23.672, 52.0975], [23.680, 52.091], [23.678, 52.0835]];
export const EAST_FORT: LL = [23.6705, 52.0912];
export const TERESPOL_GATE: LL = [23.6512, 52.0834];
export const KHOLM_GATE: LL = [23.6568, 52.0810];
export const CHURCH: LL = [23.6556, 52.0838];

// ── растры: рельеф (overlay) — прямоугольники в единицах карты (scripts/prep/boxes.json) ──
export const BOX_OV = {x: 0, y: 0, w: MAP_W, h: MAP_H};
export const BOX_BR = {x: 81.81818181818164, y: 545.011094099454, w: 145.45454545454555, h: 118.39746962668823};

// ── места [долгота, широта] ──
export const CITY: Record<string, LL> = {
  brest: [23.70, 52.095], minsk: [27.56, 53.90], smolensk: [32.05, 54.78], bialystok: [23.16, 53.13], grodno: [23.83, 53.68],
  vitebsk: [30.20, 55.19], mogilev: [30.33, 53.90], bobruisk: [29.22, 53.14], pinsk: [26.07, 52.11], kobrin: [24.36, 52.21],
  baranovichi: [26.0, 53.13], slonim: [25.32, 53.09], terespol: [23.616, 52.076],
};

// ── занятая немцами территория по фазам (ориентировочно по схемам) ──
// 0 — граница 22 июня 1941 · 1 — 28–30 июня (Минск) · 2 — середина июля (Смоленск)
const RAW: LL[][] = [
  [[21.5, 54.40], [22.8, 54.36], [23.0, 54.12], [22.75, 53.6], [22.2, 53.38], [21.5, 53.15], [21.5, 52.95], [22.2, 52.78], [22.9, 52.55], [23.25, 52.30], [23.55, 52.13],
   [23.6395, 52.082], [23.66, 51.95], [23.80, 51.65], [24.0, 51.25], [24.1, 50.85], [23.95, 50.3], [21.5, 50.3]],
  [[21.5, 56.3], [24.6, 56.3], [25.6, 55.6], [26.4, 55.0], [27.1, 54.5], [27.9, 54.1], [28.2, 53.7], [28.4, 53.25], [29.3, 53.05], [28.5, 52.6], [27.4, 52.3], [26.4, 52.2],
   [25.4, 51.7], [25.2, 51.2], [25.8, 50.85], [26.3, 50.3], [21.5, 50.3]],
  [[21.5, 56.3], [27.6, 56.3], [28.6, 55.8], [29.6, 55.4], [30.6, 55.25], [31.6, 55.1], [32.45, 54.95], [32.6, 54.6], [31.9, 54.25], [30.9, 53.85], [30.2, 53.35],
   [30.0, 52.85], [29.4, 52.3], [28.6, 51.8], [28.2, 51.3], [28.6, 50.8], [28.9, 50.3], [21.5, 50.3]],
];
// пересэмплирование по длине дуги — все фазы с одинаковым числом точек, чтобы плавно перетекать
const N_RES = 320;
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

// ── стрелки и маршруты [долгота, широта] ──
const A = (...p: LL[]): LL[] => p;
// штурмовые группы 45-й дивизии
export const AR_W = A([23.628, 52.0835], [23.640, 52.0834], [23.6505, 52.0834]);
export const AR_N = A([23.6455, 52.1000], [23.6530, 52.0920], [23.6550, 52.0870]);
export const AR_S = A([23.6500, 52.0700], [23.6540, 52.0760], [23.6560, 52.0800]);
export const AR_IN = A([23.6512, 52.0834], [23.6535, 52.0836], [23.6552, 52.0838]);
export const WATER = A([23.6560, 52.0812], [23.6562, 52.0798], [23.6565, 52.0790]);
// группы армий: удары на восток
export const AR_GUD = A([23.70, 52.05], [24.4, 52.2], [25.4, 52.6], [26.6, 53.3], [27.45, 53.85]);
export const AR_HOTH = A([23.9, 54.2], [25.0, 54.4], [26.3, 54.3], [27.4, 54.0]);
export const AR_SMOL1 = A([28.5, 54.4], [29.6, 54.9], [30.9, 54.95], [31.9, 54.85]);
export const AR_SMOL2 = A([29.4, 53.3], [30.3, 53.9], [31.2, 54.35], [31.95, 54.72]);
export const BOMB = A([23.6705, 52.1020], [23.6705, 52.0915]);
