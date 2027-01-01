import geodata from './geodata.json';

export type LL = [number, number];

// Меркатор: окно 27.5–35.5° в. д., 43.9–48.7° с. ш.; ширина карты 1000 единиц (≈0,6 км на единицу на широте Одессы)
export const MAP_W = 1000, MAP_H = 869.2661930533375;
const KS = 7161.97243913529, CLON = 31.5, CLAT = 46.35266363942102;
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
// вне СССР 1941 (Румыния) — цвет противника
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
export const BOX_OD = {x: 300, y: 316.69662834778643, w: 200, h: 163.58913657916173};

// ── места [долгота, широта] ──
export const CITY: Record<string, LL> = {
  odessa: [30.733, 46.477], port: [30.752, 46.494], belyaevka: [30.205, 46.482], grigorievka: [30.975, 46.625],
  sevastopol: [33.525, 44.605], perekop: [33.69, 46.16], nikolaev: [31.99, 46.97], kherson: [32.62, 46.64],
  tiraspol: [29.64, 46.84], kishinev: [28.86, 47.01], pervomaisk: [30.85, 48.04],
};

// ── занятая противником территория по фазам (ориентировочно по схемам) ──
// у всех фаз одинаковые вершины: NW · фронт (9) · море (2) · кольцо вокруг Одессы (7) · море (3) · низ (2)
// 0 — начало августа (фронт у Днестра) · 1 — 13 августа (Одесса отрезана, немцы на Днепре) · 2 — сентябрь (кольцо сжато)
// 3 — после десанта у Григорьевки · 4 — конец сентября (немцы у Перекопа) · 5 — 16 октября (Одесса оставлена)
const NW: LL = [27.0, 49.3], BOT: LL[] = [[28.2, 43.5], [27.0, 43.5]];
const SEA_W: LL[] = [[30.62, 46.14], [30.25, 45.7], [29.85, 45.1]];
const F0: LL[] = [[31.6, 49.3], [31.2, 48.6], [30.9, 48.05], [30.6, 47.6], [30.1, 47.25], [29.95, 46.85], [30.05, 46.5], [30.2, 46.25], [30.3, 46.05]];
const F1: LL[] = [[35.1, 49.3], [35.05, 48.5], [35.15, 47.85], [34.4, 47.57], [33.48, 46.81], [32.62, 46.62], [32.1, 46.52], [31.6, 46.5], [31.45, 46.43]];
const F4: LL[] = [[36.2, 49.3], [36.2, 47.6], [36.2, 46.7], [35.4, 46.45], [34.85, 46.12], [34.4, 46.1], [33.72, 46.13], [33.3, 46.05], [32.4, 45.98]];
const S0: LL[] = [[30.36, 45.97], [30.40, 45.95]], S1: LL[] = [[31.2, 46.43], [31.05, 46.55]], S4: LL[] = [[31.6, 46.12], [31.05, 46.55]];
const P0: LL[] = [[30.42, 45.94], [30.44, 45.935], [30.46, 45.93], [30.48, 45.925], [30.50, 45.92], [30.52, 45.915], [30.54, 45.91]];
const P1: LL[] = [[31.05, 46.70], [30.85, 46.84], [30.55, 46.84], [30.28, 46.72], [30.12, 46.50], [30.28, 46.32], [30.42, 46.20]];
const P2: LL[] = [[30.95, 46.66], [30.82, 46.71], [30.6, 46.69], [30.45, 46.61], [30.38, 46.45], [30.45, 46.33], [30.55, 46.24]];
const P3: LL[] = [[31.06, 46.71], [30.9, 46.79], [30.63, 46.73], [30.45, 46.61], [30.38, 46.45], [30.45, 46.33], [30.55, 46.24]];
const P5: LL[] = [[31.0, 46.5], [30.95, 46.45], [30.9, 46.4], [30.85, 46.35], [30.8, 46.3], [30.75, 46.25], [30.7, 46.2]];
const ph = (F: LL[], S: LL[], P: LL[]): LL[] => [NW, ...F, ...S, ...P, ...SEA_W, ...BOT];
const RAW: LL[][] = [ph(F0, S0, P0), ph(F1, S1, P1), ph(F1, S1, P2), ph(F1, S1, P3), ph(F4, S4, P3), ph(F4, S4, P5)];
// каждое ребро делится на одинаковое число точек: вершины фаз соответствуют друг другу, кольцо сжимается без «завихрений»
const PER_EDGE = 14;
function densify(ring: LL[]): [number, number][] {
  const P = ring.map(p => project(p[0], p[1]));
  const out: [number, number][] = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length];
    for (let k = 0; k < PER_EDGE; k++) out.push([a[0] + (b[0] - a[0]) * k / PER_EDGE, a[1] + (b[1] - a[1]) * k / PER_EDGE]);
  }
  return out;
}
export const ENEMY_PH: [number, number][][] = RAW.map(densify);

// ── стрелки и маршруты [долгота, широта] ──
const A = (...p: LL[]): LL[] => p;
// немцы: на Николаев и к Днепру
export const AR_G1 = A([30.95, 48.3], [31.3, 47.7], [31.85, 47.1]);
export const AR_G2 = A([32.3, 48.4], [32.8, 47.7], [33.3, 47.0]);
// румыны штурмуют Одессу
export const AR_R1 = A([29.85, 46.62], [30.05, 46.58], [30.30, 46.55]);
export const AR_R2 = A([30.62, 47.05], [30.62, 46.92], [30.60, 46.78]);
export const AR_R3 = A([31.15, 46.95], [31.0, 46.85], [30.88, 46.76]);
export const AR_R4 = A([30.05, 46.25], [30.2, 46.3], [30.36, 46.36]);
// днестровский водовод: Беляевка → город
export const WATER = A([30.205, 46.482], [30.45, 46.49], [30.70, 46.48]);
// морской путь Одесса ↔ Севастополь
export const SEA_SEV = A([30.80, 46.45], [31.35, 45.95], [32.45, 45.2], [33.45, 44.66]);
export const SEA_BACK = A([33.40, 44.72], [32.3, 45.35], [31.25, 46.05], [30.82, 46.42]);
export const SEA_SEV2 = A([30.83, 46.43], [31.6, 45.85], [32.7, 45.1], [33.48, 44.7]);
export const SEA_SEV3 = A([30.78, 46.42], [31.15, 45.8], [32.2, 45.05], [33.4, 44.62]);
// артиллерия по порту (с восточного сектора)
export const ART = A([30.97, 46.67], [30.87, 46.6], [30.77, 46.51]);
// десант у Григорьевки и удар из города
export const AR_LAND = A([31.2, 46.45], [31.08, 46.56], [30.99, 46.62]);
export const AR_CITY = A([30.80, 46.58], [30.88, 46.66], [30.96, 46.72]);
// немцы к Крыму
export const AR_G3 = A([33.3, 47.1], [33.5, 46.6], [33.7, 46.22]);
export const AR_G4 = A([34.6, 47.4], [35.0, 46.9], [35.3, 46.55]);
