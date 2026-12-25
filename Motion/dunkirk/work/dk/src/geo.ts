import geodata from './geodata.json';

export type LL = [number, number];

// Меркатор: окно 1,5° з. д. – 6° в. д., 48,8–52,4° с. ш.; ширина карты 1000 единиц (≈0,53 км на единицу у Дюнкерка)
export const MAP_W = 1000, MAP_H = 756.720182258224;
const KS = 7639.437268410977, CLON = 2.25, CLAT = 50.63444850804228;
const rad = Math.PI / 180;
const merc = (lat: number) => Math.asinh(Math.tan(lat * rad));
const M0 = merc(CLAT);
export const project = (lon: number, lat: number): [number, number] => [MAP_W / 2 + KS * (lon - CLON) * rad, MAP_H / 2 - KS * (merc(lat) - M0)];
export const KM_PER_UNIT = (lat: number) => 6371 * Math.cos(lat * rad) / KS;

const f2 = (v: number) => String(Math.round(v * 1000) / 1000);
const ringD = (r: number[][]) => 'M' + r.map(p => { const [x, y] = project(p[0], p[1]); return f2(x) + ',' + f2(y); }).join('L') + 'Z';
const polysD = (polys: number[][][][]) => polys.map(p => p.map(ringD).join('')).join('');
export const ptsD = (pts: number[][], close = true) => 'M' + pts.map(p => { const [x, y] = project(p[0], p[1]); return f2(x) + ',' + f2(y); }).join('L') + (close ? 'Z' : '');

// ── суша, озёра, реки (Natural Earth 10m; водохранилища на Днепре убраны — в 1941 их не было) ──
const G = geodata as any;
export const LAND_D = polysD(G.countries.L);

export type BB = [number, number, number, number];
const bboxOf = (ring: number[][]): BB => {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  ring.forEach(p => { const [x, y] = project(p[0], p[1]); a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); });
  return [a, b, c, d];
};
export type Shape = {d: string; diag: number; bb: BB};
const mk = (d: string, ring: number[][]): Shape => { const bb = bboxOf(ring); return {d, diag: Math.max(bb[2] - bb[0], bb[3] - bb[1]), bb}; };
export const LAKES: Shape[] = (G.lakes as number[][][][]).map(poly => mk(poly.map(ringD).join(''), poly[0])).sort((a, b) => b.diag - a.diag);
const RIV = G.rivers as {n: string | null; p: number[][]}[];
export const BIG_D = RIV.filter(r => ['Maas', 'Schelde', 'Thames', 'Seine', 'Somme', 'Waal', 'Rhine'].includes(r.n || '')).map(r => ptsD(r.p, false)).join('');
export const RIVERS: Shape[] = RIV.map(r => mk(ptsD(r.p, false), r.p)).filter(r => r.diag > 0.8);

// ── растры рельефа (scripts/prep/boxes.json) ──
export const BOX_OV = {x: 0, y: 0, w: MAP_W, h: MAP_H};
export const BOX_KV = {x: 360.0, y: 216.09850724912687, w: 266.66666666666674, h: 169.50058753014886};

// ── места [долгота, широта] ──
export const CITY: Record<string, LL> = {
  dunkirk: [2.377, 51.034], dover: [1.313, 51.127], calais: [1.858, 50.951], boulogne: [1.614, 50.726], abbeville: [1.833, 50.106],
  sedan: [4.94, 49.70], lille: [3.063, 50.629], brussels: [4.352, 50.847], arras: [2.78, 50.29], stomer: [2.25, 50.75], watten: [2.21, 50.83],
  lapanne: [2.59, 51.10], bray: [2.52, 51.08], malo: [2.41, 51.05], ramsgate: [1.42, 51.33], london: [-0.12, 51.51], paris: [2.35, 48.86],
};

// ── союзная территория (поверх серой «немецкой» суши): северный «мешок» N и юг Франции S, по фазам ──
// 0 — 10 мая · 1 — 15–16 мая (Седан, Нидерланды) · 2 — 20 мая (коридор до моря) · 3 — 26 мая (Аа, Лис) · 4 — 30 мая (периметр) · 5 — 4 июня
const N_PH: LL[][] = [
  [[0.9, 52.8], [5.95, 52.8], [5.95, 51.8], [5.95, 51.0], [5.95, 50.7], [5.95, 50.4], [5.95, 50.1], [5.95, 49.9], [5.0, 49.9], [3.0, 49.9], [2.0, 49.9], [1.4, 49.9], [0.9, 49.9], [0.9, 50.5]],
  [[0.9, 52.8], [3.9, 52.8], [4.0, 51.9], [4.4, 51.3], [4.6, 50.75], [4.85, 50.45], [4.8, 50.1], [4.5, 49.98], [4.2, 49.92], [3.0, 49.9], [2.0, 49.9], [1.4, 49.9], [0.9, 49.9], [0.9, 50.5]],
  [[0.9, 52.8], [3.6, 52.8], [3.8, 51.45], [3.82, 51.33], [3.72, 51.05], [3.6, 50.85], [3.39, 50.6], [3.43, 50.5], [3.52, 50.36], [2.78, 50.29], [2.3, 50.33], [1.95, 50.4], [1.6, 50.4], [0.9, 50.45]],
  [[0.9, 52.8], [2.9, 52.8], [3.25, 51.38], [3.45, 51.15], [3.45, 50.95], [3.27, 50.83], [3.15, 50.6], [2.8, 50.5], [2.64, 50.52], [2.4, 50.64], [2.25, 50.75], [2.13, 50.99], [1.95, 51.1], [0.9, 51.2]],
  [[0.9, 52.8], [2.6, 52.8], [2.76, 51.14], [2.7, 51.1], [2.66, 51.06], [2.6, 51.0], [2.55, 50.98], [2.48, 50.97], [2.43, 50.96], [2.35, 50.98], [2.28, 51.0], [2.22, 51.02], [2.1, 51.1], [0.9, 51.2]],
  [[0.9, 52.8], [2.4, 52.8], [2.45, 51.13], [2.44, 51.125], [2.43, 51.12], [2.42, 51.12], [2.41, 51.12], [2.4, 51.12], [2.39, 51.12], [2.38, 51.12], [2.37, 51.12], [2.36, 51.12], [2.1, 51.12], [0.9, 51.2]],
];
const S0: LL[] = [[-3, 50.6], [1.55, 50.6], [1.83, 50.6], [2.3, 50.6], [2.93, 50.6], [3.3, 50.6], [3.6, 50.6], [4.37, 50.6], [5.3, 50.6], [5.95, 50.6], [5.95, 48.4], [-3, 48.4]];
const S1: LL[] = [[-3, 50.6], [1.55, 50.6], [1.83, 50.6], [2.3, 50.6], [2.93, 50.6], [3.3, 50.5], [3.6, 50.3], [4.2, 49.9], [4.35, 49.7], [5.0, 49.55], [5.95, 49.45], [5.95, 48.4], [-3, 48.4]];
const S2: LL[] = [[-3, 50.25], [1.55, 50.2], [1.83, 50.1], [2.3, 49.9], [2.93, 49.93], [3.3, 49.6], [3.6, 49.52], [4.37, 49.5], [5.3, 49.45], [5.95, 49.45], [5.95, 48.4], [-3, 48.4]];
const S_PH: LL[][] = [S0, S1, S2, S2, S2, S2];
// Англия — всегда союзная (граница проходит по проливу между Кентом и мысом Гри-Не)
export const ENG: LL[] = [[-3, 50.15], [-2, 50.2], [1.2, 50.6], [1.5, 51.05], [1.7, 51.5], [1.9, 53.2], [-3, 53.2]];
// Лилль: окружённые французские дивизии (28–31 мая)
export const LILLE: LL[] = Array.from({length: 24}, (_, i) => { const a = i / 24 * Math.PI * 2; return [3.06 + 0.13 * Math.cos(a), 50.62 + 0.075 * Math.sin(a)] as LL; });
function resample(ring: LL[], N: number): [number, number][] {
  const P = ring.map(p => project(p[0], p[1]));
  P.push(P[0]);
  const L = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1]));
  const tot = L.reduce((a, c) => a + c, 0);
  const out: [number, number][] = [];
  let seg = 0, acc = 0;
  for (let k = 0; k < N; k++) {
    const want = tot * k / N;
    while (seg < L.length - 1 && acc + L[seg] < want) { acc += L[seg]; seg++; }
    const u = L[seg] > 0 ? (want - acc) / L[seg] : 0;
    out.push([P[seg][0] + (P[seg + 1][0] - P[seg][0]) * u, P[seg][1] + (P[seg + 1][1] - P[seg][1]) * u]);
  }
  return out;
}
export const ALLY_PH: [number, number][][][] = [N_PH, S_PH].map(ph => ph.map(r => resample(r, 1600)));

// ── линии ──
export const AA_CANAL: LL[] = [[2.13, 51.0], [2.18, 50.92], [2.21, 50.83], [2.25, 50.75], [2.4, 50.64], [2.64, 50.53], [2.8, 50.5]];
export const PERIM: LL[] = [[2.22, 51.03], [2.3, 51.0], [2.43, 50.96], [2.55, 50.98], [2.62, 51.03], [2.69, 51.09], [2.75, 51.14]];
export const MOLE: LL[] = [[2.362, 51.058], [2.356, 51.066], [2.352, 51.072]];
// маршруты через пролив: Z (короткий, под береговыми пушками), X и Y
export const ROUTE_Z: LL[] = [[2.36, 51.075], [2.1, 51.06], [1.85, 51.03], [1.6, 51.03], [1.4, 51.1]];
export const ROUTE_X: LL[] = [[2.36, 51.075], [2.2, 51.2], [1.8, 51.3], [1.5, 51.22], [1.38, 51.13]];
export const ROUTE_Y: LL[] = [[2.36, 51.075], [2.6, 51.2], [2.3, 51.4], [1.8, 51.45], [1.5, 51.4], [1.42, 51.25], [1.36, 51.14]];
// пляжи: «очереди» солдат в воду
export const BEACH: LL[] = [[2.41, 51.06], [2.45, 51.068], [2.5, 51.08], [2.53, 51.089], [2.56, 51.099], [2.6, 51.108]];

// ── стрелки ──
const A = (...p: LL[]): LL[] => p;
export const AR_INVADE = A([6.3, 51.0], [5.7, 50.9], [5.1, 50.85]);
export const AR_ALLIES = A([3.1, 50.5], [3.8, 50.65], [4.5, 50.8]);
export const AR_ARD1 = A([6.2, 49.9], [5.6, 49.85], [4.95, 49.72]);
export const AR_ARD2 = A([4.95, 49.72], [4.2, 49.85], [3.3, 49.98], [2.5, 50.1], [1.7, 50.18]);
export const AR_COAST = A([1.75, 50.3], [1.68, 50.6], [1.75, 50.85], [2.05, 50.93]);
export const AR_BELG = A([4.3, 51.05], [3.8, 51.0], [3.4, 50.98]);
// внутри мешка: армии
export const ARMIES: {n: string; at: LL}[] = [{n: 'BEF', at: [2.9, 50.75]}, {n: 'FR 1st ARMY', at: [3.25, 50.45]}, {n: 'BELGIANS', at: [3.35, 51.1]}];
