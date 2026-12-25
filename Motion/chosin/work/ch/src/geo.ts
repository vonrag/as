import geodata from './geodata.json';

export type LL = [number, number];
type P2 = [number, number];

// Меркатор: окно 123–132° в. д., 34–43,6° с. ш.; ширина карты 1000 единиц (≈0,76 км на единицу у водохранилища)
export const MAP_W = 1000, MAP_H = 1372.372694122547;
const KS = 6366.197723675814, CLON = 127.5, CLAT = 38.962317112962836;
const rad = Math.PI / 180;
const merc = (lat: number) => Math.asinh(Math.tan(lat * rad));
const M0 = merc(CLAT);
export const project = (lon: number, lat: number): P2 => [MAP_W / 2 + KS * (lon - CLON) * rad, MAP_H / 2 - KS * (merc(lat) - M0)];
export const unproj = (x: number, y: number): LL => [(x - MAP_W / 2) / KS / rad + CLON, Math.atan(Math.sinh(M0 - (y - MAP_H / 2) / KS)) / rad];
export const MI_PER_UNIT = 6371 * Math.cos(40.2 * rad) / KS / 1.609;

const f2 = (v: number) => String(Math.round(v * 1000) / 1000);
const rawD = (r: number[][], close = true) => 'M' + r.map(p => f2(p[0]) + ',' + f2(p[1])).join('L') + (close ? 'Z' : '');
export const ptsD = (pts: number[][], close = true) => rawD(pts.map(p => project(p[0], p[1])), close);

// ── суша из высот (z9), граница по Ялуцзяну и Тумангану, водохранилище (z12), дороги по дну долин ──
const G = geodata as any;
export const LAND_D: string = G.land.map((r: number[][]) => rawD(r)).join('');
export const KOREA_D = rawD(G.korea), BORDER_D = rawD(G.border, false), RUSSIA_D: string = G.russia.map((r: number[][]) => rawD(r)).join(''), JAPAN_D: string = G.japan.map((r: number[][]) => rawD(r)).join('');
export const LAKE_D = rawD(G.lake);
export const RIVERS_D: string[] = G.rivers.map((r: number[][]) => rawD(r, false));

// ── главная дорога Хыннам → Юдам-ни (78 миль) и восточный берег ──
export type Way = {p: P2[]; L: number[]; tot: number; cut: number[]};
const way = (o: {p: number[][]; cut: number[]}): Way => { const p = o.p as P2[], L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return {p, L, tot: L[L.length - 1], cut: o.cut}; };
export const MSR = way(G.road.msr), EAST = way(G.road.east);
export const cutU = (w: Way, i: number) => w.L[w.cut[i]] / w.tot;
// доли пути до точек дороги: 0 — порт Хыннам, 1 — Юдам-ни
export const U = {hungnam: 0, hamhung: cutU(MSR, 1), sudong: cutU(MSR, 4), bridge: cutU(MSR, 5), koto: cutU(MSR, 6), hagaru: cutU(MSR, 7), toktong: cutU(MSR, 8), yudam: 1};
export const UE = {hagaru: 0, hudong: cutU(EAST, 1), hill: cutU(EAST, 2), inlet: cutU(EAST, 3), sinhung: 1};
export const onWay = (w: Way, u: number): P2 => { const want = Math.min(1, Math.max(0, u)) * w.tot; let i = 1; while (i < w.L.length - 1 && w.L[i] < want) i++; const f = (want - w.L[i - 1]) / Math.max(1e-9, w.L[i] - w.L[i - 1]); return [w.p[i - 1][0] + (w.p[i][0] - w.p[i - 1][0]) * f, w.p[i - 1][1] + (w.p[i][1] - w.p[i - 1][1]) * f]; };
export const partWay = (w: Way, a: number, b: number): P2[] => { const lo = Math.min(a, b), hi = Math.max(a, b), out: P2[] = [onWay(w, lo)]; w.L.forEach((l, i) => { if (l > lo * w.tot + 1e-4 && l < hi * w.tot - 1e-4) out.push(w.p[i]); }); out.push(onWay(w, hi)); return a <= b ? out : out.reverse(); };
export const wayD = (w: Way, a: number, b: number) => rawD(partWay(w, a, b), false);
export const wayLL = (w: Way, a: number, b: number): LL[] => partWay(w, a, b).map(p => unproj(p[0], p[1]));
export const llOn = (w: Way, u: number): LL => { const p = onWay(w, u); return unproj(p[0], p[1]); };
// мили от моря по официальным отметкам: Чинхын-ни 43, Кото-ри 53, Хагару-ри 64, Юдам-ни 78
const MI: [number, number][] = [[0, 0], [U.sudong, 37], [U.bridge, 50], [U.koto, 53], [U.hagaru, 64], [1, 78]];
export const milesAt = (u: number) => { let i = 0; while (i < MI.length - 2 && MI[i + 1][0] <= u) i++; const a = MI[i], b = MI[i + 1]; return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (u - a[0]) / (b[0] - a[0]))); };

// ── растры рельефа (те же прямоугольники, что в scripts/prep/chgeo.py) ──
export type Box = {x: number; y: number; w: number; h: number};
export const BOX_OV: Box = {x: 0, y: 0, w: MAP_W, h: MAP_H}, BOX_RD: Box = {x: 433.333, y: 437.672, w: 100, h: 139.657}, BOX_FP: Box = {x: 466.667, y: 491.733, w: 22.222, h: 21.832}, BOX_TK: Box = {x: 450, y: 455.238, w: 34.444, h: 30.665};

export const CITY: Record<string, LL> = {
  yudam: [127.112, 40.478], sinhung: [127.27, 40.553], hagaru: [127.249, 40.3838], koto: [127.3, 40.284], bridge: [127.2889, 40.2324], hamhung: [127.54, 39.915], hungnam: [127.62, 39.83], toktong: [127.161, 40.3938],
  wonsan: [127.44, 39.16], pyongyang: [125.75, 39.03], seoul: [126.98, 37.56], pusan: [129.04, 35.1], foxhill: [127.166, 40.4],
};

// ── линия войск ООН: 0 — октябрь, 1 — 26 ноября, 2 — после удара, 3 — середина декабря (38-я параллель) ──
const LN: LL[][] = [
  [[122.4, 38.8], [124.6, 38.9], [125.3, 39.12], [125.9, 39.2], [126.5, 39.18], [127.0, 39.25], [127.45, 39.32], [128.2, 39.4], [132.6, 39.4]],
  [[122.4, 39.5], [124.4, 39.6], [125.1, 39.75], [125.6, 39.88], [126.1, 39.9], [126.45, 39.78], [126.75, 39.72], [126.98, 39.95], [127.0, 40.25], [126.99, 40.42], [127.06, 40.53], [127.2, 40.6], [127.38, 40.64], [127.58, 40.85], [127.85, 41.2], [128.15, 41.46], [128.45, 41.3], [128.8, 41.22], [129.25, 41.42], [129.7, 41.78], [130.0, 41.9], [132.6, 42.0]],
  [[122.4, 39.1], [124.6, 39.2], [125.5, 39.4], [126.1, 39.35], [126.7, 39.42], [126.98, 39.62], [127.1, 39.85], [127.2, 40.05], [127.26, 40.155], [127.32, 40.2], [127.39, 40.16], [127.5, 40.12], [127.72, 40.25], [127.95, 40.55], [128.3, 40.75], [128.8, 40.95], [129.3, 41.25], [129.8, 41.6], [132.6, 41.8]],
  [[122.4, 37.8], [124.7, 37.85], [125.6, 38.0], [126.4, 38.02], [127.0, 38.1], [127.6, 38.12], [128.1, 38.1], [128.5, 38.15], [132.6, 38.3]],
];
export function smooth(line: LL[], closed: boolean, it = 2): LL[] {   // сглаживание углов (Чайкин)
  let P = line;
  for (let k = 0; k < it; k++) {
    const Q: LL[] = closed ? [] : [P[0]], n = P.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) { const a = P[i], b = P[(i + 1) % n]; Q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); }
    if (!closed) Q.push(P[n - 1]);
    P = Q;
  }
  return P;
}
function resample(raw: LL[], N: number, closed: boolean): P2[] {   // все фазы с одинаковым числом точек, чтобы плавно перетекать
  const P = smooth(raw, closed).map(p => project(p[0], p[1])); if (closed) P.push(P[0]);
  const L = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1])), tot = L.reduce((a, c) => a + c, 0), D = closed ? N : N - 1, out: P2[] = [];
  let seg = 0, acc = 0;
  for (let k = 0; k < N; k++) { const want = tot * k / D; while (seg < L.length - 1 && acc + L[seg] < want) { acc += L[seg]; seg++; } const u = L[seg] > 0 ? Math.min(1, (want - acc) / L[seg]) : 0; out.push([P[seg][0] + (P[seg + 1][0] - P[seg][0]) * u, P[seg][1] + (P[seg + 1][1] - P[seg][1]) * u]); }
  return out;
}
export const UN_PH: P2[][] = LN.map(l => [...resample(l, 420, false), project(132.6, 33), project(122.4, 33)]);
// плацдарм у Хыннама (середина декабря); к сочельнику стягивается к порту
const HUNG: P2[] = resample([[127.3, 39.72], [127.33, 39.86], [127.42, 39.97], [127.56, 40.02], [127.72, 40.0], [127.86, 39.9], [127.93, 39.78], [127.8, 39.6], [127.45, 39.6]], 160, true);
const HC = project(127.62, 39.79);
export const hungPoly = (k: number): P2[] => HUNG.map(p => [HC[0] + (p[0] - HC[0]) * k, HC[1] + (p[1] - HC[1]) * k]);
export const polyD = (P: P2[]) => rawD(P);

// ── стрелки ──
const A = (...p: LL[]): LL[] => smooth(p, false, 2);
export const AR_NORTH: LL[][] = [A([125.4, 38.75], [125.3, 39.2], [125.35, 39.68]), A([126.4, 38.7], [126.35, 39.2], [126.3, 39.68]), A([127.45, 39.35], [127.55, 39.75], [127.35, 40.15], [127.15, 40.45]), A([128.3, 40.2], [128.2, 40.7], [128.13, 41.25]), A([129.25, 40.9], [129.4, 41.15], [129.6, 41.55])];
// 9-я армейская группа: через Ялуцзян у Маньпхо и Линьцзяна к водохранилищу
export const AR_SLIP: LL[][] = [A([126.1, 41.75], [126.35, 41.2], [126.6, 40.85], [126.95, 40.55]), A([126.75, 42.1], [126.9, 41.6], [127.0, 41.05], [127.1, 40.66]), A([127.35, 41.95], [127.28, 41.45], [127.3, 41.0], [127.3, 40.7])];
export const AR_HIT: LL[][] = [
  A([127.0, 40.54], [127.05, 40.51], [127.095, 40.49]), A([127.02, 40.42], [127.06, 40.445], [127.1, 40.468]), A([127.35, 40.57], [127.32, 40.54], [127.285, 40.515]), A([127.36, 40.45], [127.33, 40.47], [127.285, 40.49]),
  A([127.12, 40.34], [127.17, 40.36], [127.225, 40.38]), A([127.36, 40.39], [127.31, 40.392], [127.268, 40.388]), A([127.18, 40.25], [127.23, 40.27], [127.28, 40.285]), A([127.42, 40.3], [127.37, 40.292], [127.322, 40.286]),
];
export const AR_FAITH: LL[][] = [A([127.36, 40.56], [127.33, 40.54], [127.29, 40.525]), A([127.37, 40.49], [127.33, 40.495], [127.285, 40.495]), A([127.35, 40.43], [127.32, 40.445], [127.285, 40.452])];
export const AR_FOX: LL[][] = [A([127.128, 40.424], [127.142, 40.415], [127.157, 40.4055]), A([127.2, 40.424], [127.187, 40.414], [127.174, 40.4055]), A([127.122, 40.393], [127.138, 40.396], [127.153, 40.399]), A([127.212, 40.398], [127.196, 40.4], [127.18, 40.4005])];
// по льду к Хагару-ри
export const ICE_WAY: {p: LL[]; ok: boolean}[] = [
  {p: A([127.258, 40.482], [127.245, 40.468], [127.238, 40.44], [127.243, 40.41], [127.247, 40.39]), ok: true}, {p: A([127.264, 40.455], [127.248, 40.448], [127.242, 40.425], [127.247, 40.392]), ok: true}, {p: A([127.262, 40.47], [127.25, 40.458], [127.244, 40.43], [127.25, 40.392]), ok: true},
  {p: A([127.27, 40.45], [127.278, 40.438], [127.28, 40.425], [127.268, 40.405]), ok: false}, {p: A([127.268, 40.46], [127.285, 40.45], [127.3, 40.44], [127.315, 40.42]), ok: false},
];
export const AIR_IN = A([127.62, 40.12], [127.45, 40.25], [127.33, 40.34], [127.2455, 40.381]), AIR_OUT = A([127.2455, 40.381], [127.2, 40.4], [127.25, 40.3], [127.5, 40.1]);
export const STRIP: LL[] = [[127.2385, 40.3895], [127.2425, 40.3745]];   // полоса у Хагару-ри (схематично)
export const DROP_FLY: LL[][] = [0, 1, 2, 3].map(i => A([127.62 + i * 0.03, 40.05 + i * 0.012], [127.4, 40.2 + i * 0.012], [127.3, 40.278 + i * 0.008], [127.15, 40.38 + i * 0.01]));
export const SHIP_WAY: LL[][] = [A([127.66, 39.8], [128.1, 39.5], [129.0, 38.4], [129.75, 36.9], [129.6, 35.6], [129.12, 35.08]), A([127.68, 39.78], [128.3, 39.3], [129.4, 38.0], [130.0, 36.6], [129.7, 35.3], [129.12, 35.06])];
