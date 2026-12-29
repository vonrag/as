import geodata from './geodata.json';
import riv from './rivers.json';
import boxes from '../scripts/prep/boxes.json';

export type LL = [number, number];

// Меркатор: 19,5–41,5° в. д. = 0…1000 единиц (≈1,7 км на единицу в Крыму); обзор 8–50° в. д., 40,2–60,5° с. ш.
export const MAP_W = 1000, MAP_H = 1161.8785303413683;
const KS = 2604.353614231015, CLON = 30.5, CLAT = 54.17351249243138;
const rad = Math.PI / 180;
const merc = (lat: number) => Math.asinh(Math.tan(lat * rad));
const M0 = merc(CLAT);
export const project = (lon: number, lat: number): [number, number] => [MAP_W / 2 + KS * (lon - CLON) * rad, MAP_H / 2 - KS * (merc(lat) - M0)];

const f2 = (v: number) => String(Math.round(v * 1000) / 1000);
const ringD = (r: number[][]) => 'M' + r.map(p => { const [x, y] = project(p[0], p[1]); return f2(x) + ',' + f2(y); }).join('L') + 'Z';
const polysD = (polys: number[][][][]) => polys.map(p => p.map(ringD).join('')).join('');
export const ptsD = (pts: number[][], close = true) => 'M' + pts.map(p => { const [x, y] = project(p[0], p[1]); return f2(x) + ',' + f2(y); }).join('L') + (close ? 'Z' : '');

// ── суша, озёра, реки (Natural Earth 10m; послевоенные водохранилища убраны; русла у городов — по рельефу) ──
const G = geodata as any;
export const LAND_D = polysD(G.countries.L), NEUTRAL_D = polysD(G.countries.N), THIRD_D = polysD(G.countries.T);
export type BB = [number, number, number, number];
const bboxOf = (ring: number[][]): BB => {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  ring.forEach(p => { const [x, y] = project(p[0], p[1]); a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); });
  return [a, b, c, d];
};
export type Shape = {d: string; diag: number; bb: BB};
const mk = (d: string, ring: number[][]): Shape => { const bb = bboxOf(ring); return {d, diag: Math.max(bb[2] - bb[0], bb[3] - bb[1]), bb}; };
// Краснопавловское водохранилище появилось только в 1970-х — в 1942-м его не было
export const LAKES: Shape[] = (G.lakes as number[][][][]).filter(p => !p[0].every(q => q[0] > 36 && q[0] < 36.8 && q[1] > 48.8 && q[1] < 49.2)).map(poly => mk(poly.map(ringD).join(''), poly[0])).sort((a, b) => b.diag - a.diag);
const RIV = G.rivers as {n: string | null; p: number[][]}[];
// Северский Донец и Оскол у Харькова рисуем по рельефу (rivers.json); грубые линии Natural Earth там вырезаем
const runs = (p: number[][], out: (q: number[]) => boolean) => { const o: number[][][] = []; let c: number[][] = []; p.forEach(q => { if (out(q)) { if (c.length > 1) o.push(c); c = []; } else c.push(q); }); if (c.length > 1) o.push(c); return o; };
const cutN = (r: {n: string | null; p: number[][]}): number[][][] => r.n === 'Donets_' ? runs(r.p, q => q[0] < 38.45 && q[1] < 50.58) : r.n === 'Oskol' ? runs(r.p, q => q[1] < 50.12) : r.n === 'Seversky Donets' ? runs(r.p, q => q[1] < 50.45) : [r.p];
export const RIVERS: Shape[] = RIV.filter(r => !(r.n || '').endsWith('_')).flatMap(cut1).filter(r => r.diag > 0.8);
export const BIG: Shape[] = RIV.filter(r => (r.n || '').endsWith('_')).flatMap(cut1);
function cut1(r: {n: string | null; p: number[][]}): Shape[] { return cutN(r).map(p => mk(ptsD(p, false), p)); }
type RK = 'sd' | 'ber' | 'osk';
export const RV = riv as unknown as Record<RK, LL[]>;
// w — толщина линии на обзоре, real — настоящая ширина русла в единицах карты (≈1,6 км на единицу)
const RW: Record<RK, {w: number; real: number}> = {sd: {w: 1.35, real: 0.07}, ber: {w: 0.62, real: 0.02}, osk: {w: 0.85, real: 0.04}};
export const LOCAL: {k: RK; d: string; w: number; real: number; bb: BB; main: boolean}[] = (Object.keys(RV) as RK[]).map(k => ({k, d: ptsD(RV[k], false), ...RW[k], bb: bboxOf(RV[k]), main: k === 'sd'}));
// ── растры рельефа (scripts/prep/boxes.json) ──
export type Box = {x: number; y: number; w: number; h: number};
export type BK = 'ov' | 'ue' | 'vo' | 'kh' | 'kb' | 'kp';
export const BOX = boxes as Record<BK, Box>;

const A = (...p: LL[]): LL[] => p;
export function smooth(line: LL[], closed: boolean, it = 2): LL[] {
  let P = line;
  for (let k = 0; k < it; k++) {
    const Q: LL[] = closed ? [] : [P[0]], n = P.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) { const a = P[i], b = P[(i + 1) % n]; Q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); }
    if (!closed) Q.push(P[n - 1]);
    P = Q;
  }
  return P;
}
const sm = (p: LL[]) => smooth(p, false, 2);

// ═══ линия фронта: одна ломаная с севера на юг на каждую дату; всё, что западнее, занято немцами ═══
// Общие отрезки двух соседних фаз стоят на месте, движется только то, что изменилось. Ориентировочно по схемам операций.
// ── север и центр: из «Дороги на Москву» (зима 1941/42) ──
const M30 = A([22.5, 59], [24, 59.48], [25.5, 59.66], [28, 59.65], [29.2, 59.85], [30, 59.78], [30.6, 59.75], [31, 59.95], [31.4, 59.8], [31.9, 59.3], [31.3, 58.6], [31.6, 58], [32.6, 57.5], [33.2, 57], [34, 56.6], [34.6, 56.38], [35.2, 56.3], [35.6, 56.2], [35.8, 56.06], [35.82, 55.9], [35.98, 55.72], [36.2, 55.55], [36.35, 55.4], [36.4, 55.25], [36.42, 55.1], [36.4, 54.95], [36.25, 54.75], [36.05, 54.6], [35.95, 54.4], [35.85, 54.15], [35.75, 53.95], [35.7, 53.75], [36, 53.55], [36.4, 53.35], [36.55, 53.05], [36.5, 52.7], [36.7, 52.4], [36.7, 52.1], [36.4, 51.8], [36.4, 51.4], [36.65, 50.6]);
// ── сектор севернее Харькова: до наступления и 15 мая ──
const NA = A([36.72, 50.44], [36.76, 50.33], [36.745, 50.22], [36.68, 50.14], [36.67, 50.05], [36.76, 49.98], [36.9, 49.92]);
const NB = A([36.72, 50.44], [36.62, 50.36], [36.5, 50.27], [36.44, 50.16], [36.47, 50.05], [36.6, 49.97], [36.9, 49.92]);
const CH = A([36.99, 49.84], [36.97, 49.72], [36.94, 49.6], [36.97, 49.5], [36.955, 49.42]);
// ── от Славянска до Миуса и берега ──
const SE = A([37.68, 48.91], [37.9, 48.87], [38.1, 48.78], [38.25, 48.6], [38.42, 48.4], [38.58, 48.22], [38.72, 48.08], [38.92, 47.8], [38.91, 47.57], [38.99, 47.4], [39.07, 47.27], [39.09, 47.1], [38.3, 46.95], [37.6, 46.85], [36.9, 46.5], [36.8, 45.9], [36.65, 45.45], [36.6, 45.3], [36.5, 45.1], [36.35, 44.85], [35.0, 44.2], [33.9, 43.9], [32.5, 43.6], [31.0, 43.2]);
const SBASE = A([36.35, 48.7], [36.58, 48.685], [36.8, 48.71], [37.02, 48.74], [37.24, 48.78], [37.42, 48.84], [37.55, 48.91]);   // южный край выступа
const DON_S = A([37.0, 49.15], [37.17, 49.125], [37.24, 49.14], [37.31, 49.115], [37.42, 49.06], [37.52, 49.0], [37.62, 48.955]);   // южный берег Донца у Изюма
const W0 = A(...M30, ...NA, ...CH, [37.0, 49.3], [37.04, 49.17], [37.1, 49.05], [37.24, 48.97], [37.42, 48.93], [37.55, 48.91], ...SE);   // до января 1942-го
const K0 = A(...M30, ...NA, ...CH, [36.86, 49.385], [36.74, 49.41], [36.6, 49.455], [36.45, 49.5], [36.25, 49.54], [36.08, 49.5], [35.95, 49.38], [35.9, 49.22], [35.92, 49.05], [36.0, 48.9], [36.14, 48.78], ...SBASE, ...SE);   // 11 мая
const ADV = A([36.86, 49.385], [36.74, 49.41], [36.58, 49.47], [36.42, 49.56], [36.26, 49.65], [36.06, 49.7], [35.86, 49.66], [35.66, 49.55], [35.53, 49.42], [35.5, 49.28], [35.56, 49.12], [35.7, 48.96], [35.92, 48.84], [36.14, 48.78]);
const K1 = A(...M30, ...NB, ...CH, ...ADV, ...SBASE, ...SE);   // 15–16 мая
const K2 = A(...M30, ...NB, ...CH, ...ADV, [36.35, 48.7], [36.55, 48.73], [36.68, 48.85], [36.8, 48.97], [36.98, 49.02], [37.15, 49.04], [37.34, 48.99], [37.5, 48.96], [37.6, 48.94], ...SE);   // вечер 17 мая
const K2B = A(...M30, ...NB, ...CH, ...ADV, [36.34, 48.75], [36.5, 48.87], [36.6, 49.0], [36.74, 49.09], [36.9, 49.12], ...DON_S, ...SE);   // 19 мая
const K3 = A(...M30, ...NA, ...CH, [36.86, 49.385], [36.74, 49.41], [36.58, 49.46], [36.42, 49.53], [36.24, 49.58], [36.05, 49.57], [35.87, 49.47], [35.77, 49.32], [35.8, 49.14], [35.95, 48.98], [36.15, 48.88], [36.34, 48.86], [36.48, 48.97], [36.58, 49.09], [36.7, 49.17], [36.82, 49.205], [36.905, 49.225], [36.925, 49.18], ...DON_S, ...SE);   // 20 мая: горловина ~20 км
// 22 мая: горловина сжалась в точку; внутренний контур — будущий котёл
const SACK = A([36.8, 49.375], [36.68, 49.42], [36.52, 49.47], [36.34, 49.5], [36.16, 49.47], [36.03, 49.36], [36.02, 49.2], [36.12, 49.06], [36.28, 48.99], [36.44, 49.04], [36.57, 49.13], [36.7, 49.2], [36.8, 49.255], [36.85, 49.3]);
const NK_N = A([36.915, 49.385], [36.876, 49.338]), NK_S = A([36.878, 49.332], [36.905, 49.29], [36.912, 49.24], [36.925, 49.18]);
const K3Z = A(...M30, ...NA, ...CH, ...NK_N, ...SACK, ...NK_S, ...DON_S, ...SE), K4 = A(...M30, ...NA, ...CH, ...NK_N, ...NK_S, ...DON_S, ...SE);
// лето 1942: 24 июля потерян Ростов, 23 августа немцы у Волги
const N42 = A(...M30.slice(0, -5), [36.9, 52.2], [37.8, 52.0], [38.7, 51.9], [39.12, 51.6], [39.3, 51.0], [39.9, 50.2]);
const S1 = A(...N42, [41.2, 49.6], [42.6, 49.2], [43.2, 48.8], [42.9, 48.1], [42.0, 47.65], [40.9, 47.5], [40.3, 47.2], [39.95, 46.98], [39.6, 46.95], [39.35, 47.0], [39.09, 47.1], ...SE.slice(12));
const VOL = A([44.62, 48.84], [44.6, 48.72], [44.55, 48.58]);
const CAU = A([45.1, 46.0], [45.0, 45.0], [44.7, 44.1], [44.3, 43.55], [43.4, 43.4], [42.3, 43.55], [41.2, 43.75], [40.0, 44.1], [39.0, 44.35], [38.2, 44.55], [37.85, 44.72], [37.6, 44.6], [36.9, 44.4], [36.2, 44.3], [35.0, 44.2], [33.9, 43.9], [32.5, 43.6], [31.0, 43.2]);
const S2 = A(...N42, [41.0, 49.75], [42.0, 49.6], [42.8, 49.5], [43.5, 49.35], [44.0, 49.1], [44.35, 48.95], ...VOL, [44.45, 48.42], [44.3, 48.1], [44.4, 47.5], [44.9, 46.8], ...CAU);
// конец ноября 1942-го: кольцо вокруг 6-й армии
const PKT_N = A([43.42, 48.68], [43.5, 48.82], [43.75, 48.93], [44.05, 48.96], [44.35, 48.91]), PKT_S = A([44.3, 48.5], [44.0, 48.46], [43.7, 48.46], [43.48, 48.5]);
const U_N = A([41.0, 49.75], [41.5, 49.5], [41.9, 49.2], [42.25, 48.92], [42.65, 48.72], [43.05, 48.62], [43.3, 48.582]), U_S = A([43.3, 48.572], [43.12, 48.48], [43.08, 48.3], [43.2, 48.0], [43.4, 47.7], [43.8, 47.3], [44.4, 46.95], [44.9, 46.8]);
const S3Z = A(...N42, ...U_N, ...PKT_N, ...VOL, ...PKT_S, ...U_S, ...CAU), S3 = A(...N42, ...U_N, ...U_S, ...CAU);

export const PH: Record<string, LL[]> = {w0: W0, k0: K0, k1: K1, k2: K2, k2b: K2B, k3: K3, k3z: K3Z, k4: K4, s1: S1, s2: S2, s3z: S3Z, s3: S3};
export type FK = keyof typeof PH;

// ── переход между фазами: общие звенья двух ломаных стоят на месте, остальное перетекает по длине дуги; концы переходов точны ──
type XY = [number, number];
type Pair = {a: XY[]; b: XY[]};
const key = (p: LL) => p[0] + ',' + p[1];
const SM: Record<string, {S: XY[]; L: number[]; mid: number[]}> = {};
function smoothed(k: string) {
  if (SM[k]) return SM[k];
  const raw = PH[k], S = smooth(raw, false).map(p => project(p[0], p[1])), L = [0]; for (let i = 1; i < S.length; i++) L.push(L[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]));
  // середина каждого исходного звена лежит на сглаженной линии
  const mid: number[] = []; let from = 0;
  for (let i = 0; i < raw.length - 1; i++) {
    const m = project((raw[i][0] + raw[i + 1][0]) / 2, (raw[i][1] + raw[i + 1][1]) / 2); let bd = 1e9, bl = L[from], bi = from;
    for (let j = from; j < Math.min(S.length - 1, from + 14); j++) { const dx = S[j + 1][0] - S[j][0], dy = S[j + 1][1] - S[j][1], q = dx * dx + dy * dy, u = q > 0 ? Math.max(0, Math.min(1, ((m[0] - S[j][0]) * dx + (m[1] - S[j][1]) * dy) / q)) : 0, d = Math.hypot(S[j][0] + dx * u - m[0], S[j][1] + dy * u - m[1]); if (d < bd - 1e-7) { bd = d; bl = L[j] + (L[j + 1] - L[j]) * u; bi = j; } }
    mid.push(bl); from = bi;
  }
  return (SM[k] = {S, L, mid});
}
const PC: Record<string, Pair> = {};
function pairOf(ka: string, kb: string): Pair {
  const id = ka + '>' + kb; if (PC[id]) return PC[id];
  const A1 = PH[ka], B1 = PH[kb], a = smoothed(ka), b = smoothed(kb), ea = A1.slice(0, -1).map((p, i) => key(p) + '|' + key(A1[i + 1])), eb = B1.slice(0, -1).map((p, i) => key(p) + '|' + key(B1[i + 1]));
  const n = ea.length, m = eb.length, T = Array.from({length: n + 1}, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = ea[i] === eb[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const an: [number, number][] = [[0, 0]]; let i = 0, j = 0;
  while (i < n && j < m) { if (ea[i] === eb[j]) { an.push([a.mid[i], b.mid[j]]); i++; j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; }
  an.push([a.L[a.L.length - 1], b.L[b.L.length - 1]]);
  const at = (s: {S: XY[]; L: number[]}, l: number): XY => { let lo = 0, hi = s.L.length - 1; while (hi - lo > 1) { const c = (lo + hi) >> 1; if (s.L[c] <= l) lo = c; else hi = c; } const d = s.L[hi] - s.L[lo], u = d > 0 ? (l - s.L[lo]) / d : 0; return [s.S[lo][0] + (s.S[hi][0] - s.S[lo][0]) * u, s.S[lo][1] + (s.S[hi][1] - s.S[lo][1]) * u]; };
  const pa: XY[] = [], pb: XY[] = [];
  for (let k = 0; k < an.length - 1; k++) {
    const [a0, b0] = an[k], [a1, b1] = an[k + 1], da = a1 - a0, db = b1 - b0; if (da < 1e-9 && db < 1e-9) continue;
    const us = new Set<number>([0]); if (da > 1e-9) a.L.forEach(l => { if (l > a0 && l < a1) us.add((l - a0) / da); }); if (db > 1e-9) b.L.forEach(l => { if (l > b0 && l < b1) us.add((l - b0) / db); });
    [...us].sort((x, y) => x - y).forEach(u => { pa.push(at(a, a0 + da * u)); pb.push(at(b, b0 + db * u)); });
  }
  pa.push(a.S[a.S.length - 1]); pb.push(b.S[b.S.length - 1]);
  return (PC[id] = {a: pa, b: pb});
}
const CLOSE: XY[] = [project(31, 36), project(-2, 36), project(-2, 60.5)];
export function frontPoly(ka: string, kb: string, u: number): XY[] {
  if (ka === kb || u <= 0) return [...smoothed(ka).S, ...CLOSE];
  if (u >= 1) return [...smoothed(kb).S, ...CLOSE];
  const p = pairOf(ka, kb); return [...p.a.map((q, i): XY => [q[0] + (p.b[i][0] - q[0]) * u, q[1] + (p.b[i][1] - q[1]) * u]), ...CLOSE];
}
// земли, присоединённые в 1939 году, при современной границе не видны — красим их отдельно; второй контур — плацдарм за Дунаем
export const SOV41_D = ptsD([[22.75, 54.7], [22.8, 54.4], [22.6, 54.05], [22.3, 53.7], [21.9, 53.4], [21.7, 53.2], [22.0, 52.9], [22.4, 52.7], [23.2, 52.45], [23.55, 52.2], [23.7, 52.1], [23.6, 51.4], [24.0, 50.85], [23.9, 50.4], [23.1, 50.2], [22.72, 49.95], [22.75, 49.81], [22.72, 49.7], [22.6, 49.2], [23.2, 48.7], [24.5, 48.9], [25.5, 51.0], [25.5, 53.0], [25.0, 54.6]]) + ptsD([[28.6, 45.36], [29.75, 45.52], [29.75, 45.1], [28.6, 45.1]]);

// ── острова сопротивления: красные участки внутри занятой территории ──
function resample(raw: LL[], N: number): XY[] {
  const P = smooth(raw, true).map(p => project(p[0], p[1])); P.push(P[0]);
  const L = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1])), tot = L.reduce((a, c) => a + c, 0), out: XY[] = []; let seg = 0, acc = 0;
  for (let k = 0; k < N; k++) { const want = tot * k / N; while (seg < L.length - 1 && acc + L[seg] < want) { acc += L[seg]; seg++; } const u = L[seg] > 0 ? Math.min(1, (want - acc) / L[seg]) : 0; out.push([P[seg][0] + (P[seg + 1][0] - P[seg][0]) * u, P[seg][1] + (P[seg + 1][1] - P[seg][1]) * u]); }
  return out;
}
// Севастополь держится до июля 1942-го
const PKT = A(...PKT_N, ...VOL, ...PKT_S);
export const ISLES: Record<string, XY[][]> = {
  sev: [resample([[33.28, 44.67], [33.40, 44.71], [33.535, 44.695], [33.57, 44.672], [33.615, 44.655], [33.655, 44.645], [33.675, 44.63], [33.67, 44.605], [33.65, 44.588], [33.65, 44.57], [33.645, 44.548], [33.63, 44.515], [33.6, 44.485], [33.45, 44.43], [33.33, 44.50], [33.28, 44.58]], 200)],
  // котёл: 22 мая, 24 мая, полоса 16 на 3 км вдоль Береки 26 мая, последние очаги
  sack: [resample([[36.873, 49.335], ...SACK], 240),
    resample([[36.77, 49.29], [36.7, 49.335], [36.6, 49.37], [36.5, 49.395], [36.39, 49.4], [36.3, 49.36], [36.26, 49.28], [36.29, 49.19], [36.37, 49.13], [36.47, 49.11], [36.57, 49.13], [36.66, 49.17], [36.73, 49.215], [36.77, 49.25]], 240),
    resample([[36.618, 49.186], [36.581, 49.222], [36.545, 49.257], [36.508, 49.289], [36.481, 49.307], [36.459, 49.306], [36.447, 49.293], [36.455, 49.279], [36.492, 49.245], [36.53, 49.21], [36.565, 49.178], [36.589, 49.163], [36.61, 49.164], [36.622, 49.174]], 240),
    resample([[36.612, 49.18], [36.606, 49.184], [36.6, 49.187], [36.594, 49.188], [36.59, 49.186], [36.589, 49.183], [36.591, 49.179], [36.596, 49.175], [36.602, 49.173], [36.608, 49.173], [36.612, 49.176]], 240)],
  stal: [resample(PKT, 200)],
};

// ── места [долгота, широта] ──
export const CITY = {
  kharkov: [36.23, 49.99], chuguev: [36.688, 49.836], volchansk: [36.941, 50.288], balakl: [36.845, 49.462], izyum: [37.262, 49.212], barv: [37.02, 48.906], lozov: [36.316, 48.889], krasn: [35.45, 49.37], slav: [37.605, 48.853], kramat: [37.58, 48.735], zmiev: [36.36, 49.69], merefa: [36.06, 49.82], kupyansk: [37.61, 49.71],
  rostov: [39.712, 47.235], stal: [44.5, 48.71], voron: [39.2, 51.67],
} satisfies Record<string, LL>;

// ═══ стрелки и маршруты ═══
export const WINT: LL[][] = [sm(A([37.35, 49.2], [36.95, 49.2], [36.5, 49.22], [36.12, 49.25])), sm(A([37.35, 49.05], [36.95, 48.98], [36.55, 48.93], [36.2, 48.95])), sm(A([37.2, 49.36], [36.9, 49.33], [36.6, 49.36], [36.3, 49.42]))];
export const PLAN_K: LL[][] = [sm(A([36.42, 49.25], [36.33, 49.48], [36.26, 49.7], [36.235, 49.9])), sm(A([36.98, 50.12], [36.75, 50.1], [36.52, 50.05], [36.33, 50.01]))];
export const SHEAR: LL[][] = [sm(A([36.72, 49.66], [36.8, 49.54], [36.86, 49.43], [36.89, 49.31])), sm(A([37.36, 48.6], [37.2, 48.78], [37.04, 48.96], [36.93, 49.14]))];
export const ATK_N: LL[][] = [sm(A([36.96, 50.1], [36.8, 50.09], [36.64, 50.06], [36.49, 50.03])), sm(A([36.93, 50.27], [36.78, 50.27], [36.62, 50.23], [36.5, 50.17]))];
export const ATK_S: LL[][] = [sm(A([36.42, 49.28], [36.3, 49.42], [36.2, 49.55], [36.14, 49.68])), sm(A([36.22, 49.15], [35.98, 49.22], [35.76, 49.3], [35.56, 49.36])), sm(A([36.22, 49.3], [36.05, 49.43], [35.92, 49.54], [35.84, 49.64]))];
export const KLE17: LL[][] = [sm(A([37.02, 48.56], [37.0, 48.74], [36.99, 48.88], [36.97, 49.01])), sm(A([37.52, 48.72], [37.4, 48.86], [37.28, 48.96], [37.16, 49.04])), sm(A([36.68, 48.56], [36.7, 48.7], [36.74, 48.82], [36.78, 48.94]))];
export const KLE20: LL[][] = [sm(A([37.02, 48.86], [36.98, 48.99], [36.93, 49.1], [36.89, 49.205])), sm(A([37.3, 48.93], [37.24, 49.0], [37.18, 49.06], [37.13, 49.11]))];
export const KLE22 = sm(A([36.94, 49.05], [36.885, 49.14], [36.862, 49.24], [36.868, 49.322])), PAU22 = sm(A([36.8, 49.53], [36.83, 49.46], [36.855, 49.41], [36.868, 49.35]));
export const NECK_R = sm(A([36.4, 49.28], [36.6, 49.3], [36.8, 49.3], [37.0, 49.26], [37.26, 49.23]));                    // дорога назад через горловину
export const SQZ: LL[][] = [sm(A([35.88, 49.3], [36.0, 49.3], [36.12, 49.29], [36.22, 49.28])), sm(A([36.42, 49.62], [36.43, 49.54], [36.44, 49.47], [36.45, 49.41])), sm(A([36.32, 48.88], [36.36, 48.96], [36.4, 49.03], [36.43, 49.09]))];
export const OUT: LL[][] = [sm(A([36.55, 49.3], [36.66, 49.29], [36.77, 49.275], [36.87, 49.265])), sm(A([36.6, 49.21], [36.69, 49.215], [36.79, 49.22], [36.88, 49.225])), sm(A([36.47, 49.36], [36.57, 49.355], [36.68, 49.345], [36.79, 49.335]))];
export const OUT_E = sm(A([36.6, 49.195], [36.7, 49.205], [36.82, 49.215], [36.94, 49.225], [37.05, 49.24]));              // те, кто дошёл до Донца
export const BLAU: LL[][] = [sm(A([37.0, 51.6], [37.7, 51.65], [38.4, 51.65], [39.0, 51.65])), sm(A([37.0, 49.75], [38.2, 49.85], [39.4, 49.75], [40.6, 49.5])), sm(A([37.9, 48.55], [38.7, 48.65], [39.6, 48.5], [40.5, 48.2]))];
export const TO_ROS = sm(A([38.5, 47.75], [38.95, 47.68], [39.35, 47.5], [39.62, 47.3])), TO_VOL: LL[][] = [sm(A([40.8, 49.1], [42.0, 49.0], [43.2, 48.88], [44.35, 48.83])), sm(A([41.4, 47.5], [42.6, 47.7], [43.6, 48.05], [44.35, 48.45]))];
export const TO_CAU = sm(A([39.9, 46.95], [40.7, 46.1], [41.6, 45.2], [42.6, 44.4]));
export const URAN: LL[][] = [sm(A([42.75, 49.75], [42.72, 49.4], [42.85, 49.05], [43.22, 48.68])), sm(A([44.95, 47.85], [44.45, 47.9], [43.9, 48.1], [43.42, 48.45]))];

// ── города крупным планом: схема кварталов ──
export type Cell = {x: number; y: number; w: number; h: number; k: number; town: number; S: number};
export const TOWNS: {c: LL; rx: number; ry: number; S: number}[] = [{c: CITY.kharkov, rx: 4.3, ry: 4.0, S: 0.62}, {c: CITY.chuguev, rx: 1.1, ry: 0.9, S: 0.34}, {c: CITY.volchansk, rx: 1.2, ry: 1.0, S: 0.34}, {c: CITY.balakl, rx: 1.0, ry: 0.8, S: 0.3}, {c: CITY.izyum, rx: 1.2, ry: 1.1, S: 0.32}, {c: CITY.barv, rx: 1.2, ry: 0.9, S: 0.32}, {c: CITY.lozov, rx: 1.3, ry: 1.0, S: 0.34}, {c: CITY.krasn, rx: 1.2, ry: 1.0, S: 0.34}, {c: CITY.slav, rx: 1.6, ry: 1.3, S: 0.38}, {c: CITY.kramat, rx: 1.6, ry: 1.3, S: 0.38}, {c: CITY.zmiev, rx: 0.9, ry: 0.8, S: 0.3}, {c: CITY.merefa, rx: 1.1, ry: 0.9, S: 0.34}, {c: CITY.kupyansk, rx: 1.1, ry: 1.0, S: 0.34}, {c: CITY.rostov, rx: 3.5, ry: 1.5, S: 0.6}, {c: [44.5, 48.755], rx: 1.5, ry: 4.2, S: 0.5}, {c: [44.46, 48.63], rx: 1.4, ry: 2.6, S: 0.5}, {c: CITY.voron, rx: 3.0, ry: 2.8, S: 0.7}];
// квартал не ставим на воду
const WATER: [number, number][] = RV.sd.map(p => project(p[0], p[1])).flatMap((p, i, a): [number, number][] => i ? [[(p[0] + a[i - 1][0]) / 2, (p[1] + a[i - 1][1]) / 2], p] : [p]);
const WG: Record<string, [number, number][]> = {}; WATER.forEach(q => { const k = Math.floor(q[0] / 2) + ',' + Math.floor(q[1] / 2); (WG[k] ??= []).push(q); });
const nearW = (x: number, y: number, dx: number, dy: number) => { const i = Math.floor(x / 2), j = Math.floor(y / 2); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const g = WG[(i + a) + ',' + (j + b)]; if (g && g.some(q => Math.abs(q[0] - x) < dx && Math.abs(q[1] - y) < dy)) return true; } return false; };
export const CELLS: Cell[] = TOWNS.flatMap((T, ti) => { const [cx, cy] = project(T.c[0], T.c[1]), o: Cell[] = [], S = T.S, ni = Math.ceil(T.rx / S) + 1, nj = Math.ceil(T.ry / S / 0.86) + 1; let id = ti * 500;
  for (let i = -ni; i <= ni; i++) for (let j = -nj; j <= nj; j++) { const x = cx + i * S + (j % 2 ? S * 0.25 : 0), y = cy + j * S * 0.86; id++;
    if (Math.pow((x - cx) / T.rx, 2) + Math.pow((y - cy) / T.ry, 2) > 1) continue;
    if (nearW(x, y, S * 0.62, S * 0.6)) continue; const h = (n: number) => { const v = Math.sin(id * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
    o.push({x, y, w: S * (0.55 + 0.25 * h(1)), h: S * (0.46 + 0.22 * h(2)), k: h(3), town: ti, S}); }
  return o; });