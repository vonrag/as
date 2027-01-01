import geodata from './geodata.json';

export type LL = [number, number];

// Меркатор: окно 27–35° в. д., 58–62° с. ш.; ширина карты 1000 единиц (≈0,45 км на единицу на широте Ленинграда)
export const MAP_W = 1000, MAP_H = 1001.4253335091566;
const KS = 7161.97243913529, CLON = 31.0, CLAT = 60.06054610958162;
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
// вне СССР 1941 (Финляндия, Эстония…) — цвет противника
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

// реки, которых нет в Natural Earth 10m (Нева, Волхов) — ориентировочно по карте
export const NEVA: LL[] = [[31.03, 59.955], [31.0, 59.90], [30.93, 59.85], [30.86, 59.80], [30.80, 59.775], [30.70, 59.79], [30.58, 59.81], [30.50, 59.84], [30.45, 59.88], [30.41, 59.915], [30.395, 59.945], [30.34, 59.948], [30.30, 59.94], [30.24, 59.93]];
export const VOLKHOV: LL[] = [[31.28, 58.52], [31.42, 58.72], [31.68, 58.98], [31.92, 59.22], [32.03, 59.45], [32.12, 59.65], [32.30, 59.90], [32.31, 60.10]];
export const RIVER_PTS = [NEVA, VOLKHOV].map(r => ptsD(r, false));

// ── растры: рельеф (overlay) — прямоугольники в единицах карты (scripts/prep/boxes.json) ──
export const BOX_OV = {x: 0, y: 0, w: MAP_W, h: MAP_H};
export const BOX_LAD = {x: 300, y: 415.2527230851113, w: 375, h: 212.35315322850016};

// ── места [долгота, широта] ──
export const CITY: Record<string, LL> = {
  leningrad: [30.32, 59.94], shlis: [31.035, 59.945], osin: [31.06, 60.12], kobona: [31.90, 60.0], kolpino: [30.60, 59.75],
  pulkovo: [30.32, 59.77], kronstadt: [29.77, 60.0], oranienbaum: [29.76, 59.915], volkhov: [32.33, 59.92], tikhvin: [33.55, 59.64],
  sinyavino: [31.07, 59.83], rp5: [31.12, 59.885], novgorod: [31.27, 58.52], narva: [28.19, 59.38], philharm: [30.33, 59.936], novlad: [32.30, 60.11],
};

// ── Финляндия: занятая финнами территория (Карельский перешеек до старой границы, Свирь) — без изменений 1941–44 ──
export const FIN_HELD: LL[] = [[29.0, 60.03], [29.95, 60.10], [30.10, 60.16], [30.30, 60.29], [30.55, 60.39], [30.80, 60.45], [31.2, 60.55], [32.2, 60.62],
  [32.95, 60.52], [33.25, 60.62], [33.55, 60.73], [34.2, 60.85], [35.6, 60.95], [35.6, 62.6], [26.5, 62.6], [26.5, 60.0]];

// ── занятая немцами территория по фазам (южнее и западнее кольца; ориентировочно по схемам) ──
// 0 — до 8 сентября 1941 · 1 — кольцо замкнуто · 2 — кольцо + тихвинский выступ (8.11–9.12.1941) · 3 — после «Искры» (январь 1943)
const POCKET: LL[] = [[29.10, 59.90], [29.15, 59.84], [29.40, 59.79], [29.70, 59.80], [29.85, 59.87], [29.90, 59.915], [30.02, 59.90], [30.13, 59.865]];
const SOUTH: LL[] = [[30.20, 59.82], [30.32, 59.78], [30.47, 59.76], [30.58, 59.72], [30.70, 59.73], [30.82, 59.78]];
const EAST: LL[] = [[31.50, 59.70], [31.60, 59.50], [31.95, 59.42], [32.10, 59.38], [31.95, 59.20], [31.75, 59.0], [31.55, 58.80], [31.35, 58.60], [31.4, 58.3], [31.5, 57.4], [26.5, 57.4], [26.5, 59.65]];
// выступ к Тихвину: от Киришей на восток через Будогощь, Тихвин — на острие
const TIKH: LL[] = [[31.50, 59.70], [31.65, 59.55], [31.95, 59.47], [32.30, 59.47], [32.75, 59.52], [33.15, 59.56], [33.40, 59.66], [33.58, 59.72], [33.78, 59.64],
  [33.62, 59.42], [33.25, 59.22], [32.75, 59.12], [32.30, 59.10], [31.95, 59.08], [31.75, 59.0], [31.55, 58.80], [31.35, 58.60], [31.4, 58.3], [31.5, 57.4], [26.5, 57.4], [26.5, 59.65]];
const RING_N: LL[] = [[30.90, 59.83], [30.97, 59.87], [31.0, 59.91], [31.02, 59.952], [31.10, 60.0], [31.25, 59.99], [31.35, 59.92], [31.42, 59.86]];
const RAW: LL[][] = [
  [...POCKET, ...SOUTH, [30.95, 59.76], [31.10, 59.74], [31.20, 59.725], [31.30, 59.71], [31.38, 59.705], [31.44, 59.70], [31.47, 59.70], [31.49, 59.70], ...EAST],
  [...POCKET, ...SOUTH, ...RING_N, ...EAST],
  [...POCKET, ...SOUTH, ...RING_N, ...TIKH],
  [...POCKET, ...SOUTH, [30.90, 59.83], [30.96, 59.853], [31.06, 59.85], [31.18, 59.85], [31.30, 59.855], [31.42, 59.85], ...EAST],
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
export const AR_SHLIS = A([31.10, 59.74], [31.08, 59.82], [31.05, 59.90], [31.04, 59.945]);
export const ROAD_LIFE = A([31.06, 60.12], [31.30, 60.09], [31.55, 60.05], [31.90, 60.0]);
export const ROAD_BACK = A([31.88, 60.02], [31.55, 60.07], [31.30, 60.11], [31.08, 60.135]);
export const AR_ISKRA_W = A([30.93, 59.90], [31.0, 59.895], [31.10, 59.888]);
export const AR_ISKRA_E = A([31.42, 59.92], [31.30, 59.905], [31.15, 59.89]);
export const RAIL = A([31.035, 59.945], [31.2, 59.94], [31.45, 59.90], [31.75, 59.88], [32.0, 59.86]);
// железная дорога Тихвин — Волхов — Войбокало — Лаврово (к восточному берегу)
export const RAIL_TV = A([33.55, 59.64], [33.20, 59.68], [32.85, 59.76], [32.55, 59.85], [32.33, 59.92], [32.10, 59.90], [31.90, 59.90], [31.82, 59.96], [31.90, 60.0]);
// осенняя навигация: Новая Ладога → Осиновец (баржи)
export const BARGE = A([32.30, 60.11], [32.10, 60.19], [31.75, 60.24], [31.40, 60.22], [31.15, 60.16], [31.07, 60.125]);
// трубопровод по дну: Кобона → мыс Кареджи (≈29 км)
export const PIPE = A([31.86, 59.99], [31.60, 60.03], [31.35, 60.07], [31.12, 60.10]);
