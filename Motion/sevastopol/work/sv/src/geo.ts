import geodata from './geodata.json';

export type LL = [number, number];

// Меркатор: окно 27–41° в. д., 40.5–47.5° с. ш.; ширина карты 1000 единиц (≈1,1 км на единицу на широте Севастополя)
export const MAP_W = 1000, MAP_H = 696.3245647115251;
const KS = 4092.55567950588, CLON = 34.0, CLAT = 44.10348455518782;
const rad = Math.PI / 180;
const merc = (lat: number) => Math.asinh(Math.tan(lat * rad));
const M0 = merc(CLAT);
export const project = (lon: number, lat: number): [number, number] => [MAP_W / 2 + KS * (lon - CLON) * rad, MAP_H / 2 - KS * (merc(lat) - M0)];
export const KM_PER_UNIT = (lat: number) => 6371 * Math.cos(lat * rad) / KS;

const f2 = (v: number) => String(Math.round(v * 1000) / 1000);
const ringD = (r: number[][]) => 'M' + r.map(p => { const [x, y] = project(p[0], p[1]); return f2(x) + ',' + f2(y); }).join('L') + 'Z';
const polysD = (polys: number[][][][]) => polys.map(p => p.map(ringD).join('')).join('');
export const ptsD = (pts: number[][], close = true) => 'M' + pts.map(p => { const [x, y] = project(p[0], p[1]); return f2(x) + ',' + f2(y); }).join('L') + (close ? 'Z' : '');

// ── суша (Natural Earth 10m; в рамках Крыма и Севастополя — маски по рельефу) ──
const G = geodata as any;
export const LAND_D = polysD(G.countries.L);
// страны вне СССР (Румыния, Болгария, Турция, Греция) — нейтральный цвет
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

// ── растры: рельеф (overlay) и маски суши — прямоугольники в единицах карты (scripts/prep/boxes.json) ──
export const BOX_OV = {x: 0, y: 0, w: MAP_W, h: MAP_H};
export const BOX_CR = {x: 371.4285714285716, y: 109.92458710011286, w: 335.7142857142854, h: 233.60893304490796};
export const BOX_SEV = {x: 442.85714285714306, y: 270.4072962751119, w: 60.714285714285325, h: 55.17991944841788};

// ── места [долгота, широта] ──
export const CITY: Record<string, LL> = {
  sevastopol: [33.525, 44.605], simferopol: [34.10, 44.95], kerch: [36.47, 45.36], perekop: [33.70, 46.15], sivash: [34.38, 45.93],
  feodosia: [35.38, 45.03], yalta: [34.16, 44.50], constanta: [28.65, 44.17], istanbul: [28.98, 41.02],
  sapun: [33.6078, 44.5572], mekenzi: [33.655, 44.645], khersones: [33.385, 44.583], balaklava: [33.598, 44.50],
};

// ── занятая немцами территория по фазам (кольцо: от моря через линию фронта и обратно по морю; ориентировочно по схемам операции) ──
// 0 — 7 апреля · 1 — 13 апреля · 2 — 16 апреля–6 мая (рубеж у Севастополя) · 3 — вечер 8 мая · 4 — 9–12 мая (Херсонес) · 5 — 12 мая
const RAW: LL[][] = [
  [[32.3, 45.45], [32.6, 45.75], [32.95, 46.02], [33.58, 46.15], [33.66, 46.162], [33.75, 46.165], [33.84, 46.16], [33.93, 46.11], [34.05, 46.0],
   [34.18, 45.93], [34.30, 45.885], [34.45, 45.885], [34.56, 45.95], [34.70, 46.02], [34.86, 46.08], [34.96, 46.13], [35.25, 46.1], [35.8, 45.66],
   [36.25, 45.56], [36.38, 45.50], [36.40, 45.465], [36.42, 45.42], [36.44, 45.385], [36.47, 45.37], [36.53, 45.345], [36.63, 45.28], [36.55, 45.0],
   [35.42, 44.88], [35.0, 44.64], [34.4, 44.43], [33.85, 44.30], [33.45, 44.34], [33.25, 44.55], [33.3, 44.85], [33.22, 45.15], [32.6, 45.3]],
  [[33.15, 45.05], [33.45, 45.02], [33.60, 44.98], [33.80, 44.93], [34.00, 44.85], [34.15, 44.78], [34.30, 44.72], [34.40, 44.69], [34.52, 44.62],
   [34.2, 44.44], [33.8, 44.31], [33.45, 44.34], [33.25, 44.55], [33.22, 44.85]],
  [[33.30, 44.66], [33.40, 44.73], [33.555, 44.705], [33.60, 44.69], [33.64, 44.685], [33.675, 44.665], [33.685, 44.635], [33.665, 44.61],
   [33.645, 44.595], [33.645, 44.575], [33.64, 44.55], [33.625, 44.53], [33.605, 44.515], [33.585, 44.50], [33.585, 44.46], [33.45, 44.44],
   [33.33, 44.50], [33.28, 44.58]],
  [[33.30, 44.65], [33.45, 44.64], [33.50, 44.622], [33.545, 44.621], [33.566, 44.619], [33.57, 44.605], [33.575, 44.585], [33.57, 44.56],
   [33.56, 44.535], [33.555, 44.51], [33.55, 44.47], [33.42, 44.45], [33.30, 44.52], [33.27, 44.60]],
  [[33.30, 44.65], [33.36, 44.63], [33.425, 44.592], [33.435, 44.57], [33.445, 44.55], [33.455, 44.525], [33.44, 44.49], [33.34, 44.52], [33.28, 44.58]],
  [[33.322, 44.575], [33.328, 44.578], [33.334, 44.575], [33.328, 44.572]],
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
export const AR_PEREKOP = A([33.72, 46.38], [33.75, 46.12], [33.86, 45.75], [34.0, 45.35], [34.08, 45.02]);
export const AR_SIVASH = A([34.36, 46.1], [34.36, 45.86], [34.27, 45.5], [34.14, 45.08]);
export const AR_KERCH = A([36.56, 45.43], [36.3, 45.33], [35.8, 45.2], [35.38, 45.06], [34.9, 44.86]);
export const AR_YALTA = A([34.8, 44.82], [34.45, 44.66], [34.16, 44.52]);
export const RT_EAST = A([35.3, 45.08], [34.7, 44.8], [34.2, 44.6], [33.75, 44.6]);
export const RT_NORTH = A([34.0, 45.4], [33.88, 45.05], [33.75, 44.8], [33.66, 44.67]);
export const EVAC = A([33.42, 44.6], [32.0, 44.45], [30.4, 44.3], [28.85, 44.2]);
export const AR_MEK1 = A([33.645, 44.76], [33.64, 44.715], [33.628, 44.668]);
export const AR_MEK2 = A([33.76, 44.71], [33.715, 44.672], [33.672, 44.645]);
export const RT_RES = A([33.585, 44.565], [33.6, 44.598], [33.628, 44.632]);
export const AR_SAP1 = A([33.715, 44.568], [33.67, 44.562], [33.618, 44.558]);
export const AR_SAP2 = A([33.705, 44.535], [33.66, 44.54], [33.617, 44.547]);
export const AR_SAP3 = A([33.66, 44.51], [33.635, 44.522], [33.605, 44.532]);
export const FIRE_SAP = A([33.600, 44.580], [33.605, 44.565], [33.609, 44.552], [33.615, 44.54], [33.62, 44.527]);
export const AR_CITY1 = A([33.60, 44.56], [33.575, 44.585], [33.54, 44.6]);
export const AR_CITY2 = A([33.66, 44.64], [33.6, 44.632], [33.56, 44.628]);
export const RT_KHER = A([33.535, 44.585], [33.48, 44.575], [33.43, 44.58]);
export const SHIPS = A([33.05, 44.47], [33.2, 44.53], [33.36, 44.578]);
export const FIRE_SEA = A([33.25, 44.55], [33.30, 44.565], [33.34, 44.56], [33.30, 44.60], [33.36, 44.605]);
