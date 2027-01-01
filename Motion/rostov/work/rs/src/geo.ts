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
export const LAKES: Shape[] = (G.lakes as number[][][][]).map(poly => mk(poly.map(ringD).join(''), poly[0])).sort((a, b) => b.diag - a.diag);
const RIV = G.rivers as {n: string | null; p: number[][]}[];
export const RIVERS: Shape[] = RIV.filter(r => !(r.n || '').endsWith('_')).map(r => mk(ptsD(r.p, false), r.p)).filter(r => r.diag > 0.8);
// Дон в нижнем течении рисуем по рельефу (rivers.json), грубую линию Natural Earth там обрезаем
export const BIG: Shape[] = RIV.filter(r => (r.n || '').endsWith('_')).map(r => r.n === 'Don_' ? {...r, p: r.p.filter(p => !(p[0] > 38.8 && p[0] < 40.6 && p[1] < 48))} : r).map(r => mk(ptsD(r.p, false), r.p));
type RK = 'mius' | 'tuzl' | 'aksay' | 'md' | 'old' | 'zel' | 'donr';
export const RV = riv as unknown as Record<RK, LL[]>;
// w — толщина линии на обзоре, real — настоящая ширина русла в единицах карты (≈1,15 км на единицу)
const RW: Record<RK, {w: number; real: number}> = {mius: {w: 0.8, real: 0.05}, tuzl: {w: 0.7, real: 0.03}, aksay: {w: 0.7, real: 0.07}, md: {w: 0.7, real: 0.08}, old: {w: 0.8, real: 0.13}, zel: {w: 0.8, real: 0.09}, donr: {w: 1.5, real: 0.21}};
export const LOCAL: {k: RK; d: string; w: number; real: number; bb: BB; main: boolean}[] = (Object.keys(RV) as RK[]).map(k => ({k, d: ptsD(RV[k], false), ...RW[k], bb: bboxOf(RV[k]), main: k === 'donr'}));
// ── растры рельефа (scripts/prep/boxes.json) ──
export type Box = {x: number; y: number; w: number; h: number};
export type BK = 'ov' | 'ue' | 'rb' | 'rc';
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
const cum = (P: LL[]) => { const q = P.map(p => project(p[0], p[1])), L = [0]; for (let i = 1; i < q.length; i++) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); return {q, L}; };
const nearI = (P: LL[], at: LL) => { const {q} = cum(P), [x, y] = project(at[0], at[1]); let b = 0, bd = 1e9; q.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; b = i; } }); return b; };
const every = (P: LL[], n: number) => P.filter((_, i) => i % n === 0 || i === P.length - 1);
const sh = (dx: number, dy: number) => (p: LL): LL => [p[0] + dx, p[1] + dy];

// ═══ линия фронта: одна ломаная с севера на юг на каждую дату; всё, что западнее, занято немцами ═══
// Общие отрезки двух соседних фаз стоят на месте, движется только то, что изменилось. Ориентировочно по схемам операций.
// ── север и центр: из «Дороги на Москву» (21 ноября, 5 декабря, конец декабря) ──
const M21 = A([22.5, 59], [24, 59.48], [25.5, 59.66], [28, 59.65], [29.2, 59.85], [30, 59.78], [30.6, 59.75], [31, 59.95], [31.4, 59.8], [31.9, 59.3], [31.3, 58.6], [31.6, 58], [32.6, 57.5], [33.2, 57], [34, 56.65], [34.7, 56.66], [35.25, 56.84], [35.6, 56.93], [35.92, 56.93], [36.12, 56.82], [36.45, 56.76], [36.85, 56.62], [37.08, 56.42], [37.12, 56.2], [36.98, 56.02], [36.72, 55.93], [36.58, 55.78], [36.55, 55.6], [36.7, 55.4], [36.76, 55.29], [36.93, 55.18], [37.05, 55.1], [37.18, 55.02], [37.16, 54.93], [37.1, 54.84], [37.02, 54.68], [36.95, 54.52], [37.05, 54.36], [37.17, 54.23], [37.32, 54.15], [37.47, 54.125], [37.515, 54.13], [37.557, 54.1285], [37.6, 54.125], [37.66, 54.115], [37.72, 54.1], [37.79, 54.075], [37.86, 54.02], [37.89, 53.95], [37.93, 53.86], [38.02, 53.68], [38, 53.4], [37.7, 53.1], [37.2, 52.7], [36.6, 52.3], [36.3, 52], [36.2, 51.6], [36.4, 51.1], [36.65, 50.6]);
const M05 = A([22.5, 59], [24, 59.48], [25.5, 59.66], [28, 59.65], [29.2, 59.85], [30, 59.78], [30.6, 59.75], [31, 59.95], [31.4, 59.8], [31.9, 59.3], [31.3, 58.6], [31.6, 58], [32.6, 57.5], [33.2, 57], [34, 56.65], [34.7, 56.66], [35.25, 56.84], [35.6, 56.93], [35.92, 56.93], [36.12, 56.82], [36.45, 56.76], [36.95, 56.66], [37.3, 56.48], [37.445, 56.35], [37.455, 56.22], [37.48, 56.1], [37.475, 56.02], [37.4, 55.96], [37.2, 55.94], [37.02, 55.9], [36.88, 55.8], [36.72, 55.6], [36.7, 55.4], [36.76, 55.29], [36.93, 55.18], [37.05, 55.1], [37.18, 55.02], [37.16, 54.93], [37.1, 54.84], [37.06, 54.68], [37.12, 54.55], [37.25, 54.46], [37.335, 54.4], [37.345, 54.355], [37.28, 54.29], [37.27, 54.21], [37.35, 54.15], [37.47, 54.125], [37.515, 54.13], [37.557, 54.1285], [37.6, 54.125], [37.66, 54.115], [37.72, 54.1], [37.79, 54.075], [37.835, 54.15], [37.84, 54.24], [37.8, 54.3], [37.765, 54.335], [37.76, 54.36], [37.785, 54.385], [37.86, 54.41], [37.96, 54.45], [38.08, 54.51], [38.22, 54.545], [38.33, 54.525], [38.48, 54.48], [38.7, 54.44], [39.1, 54.3], [39.3, 54], [39.2, 53.7], [38.9, 53.45], [38.5, 53.3], [38.4, 52.8], [37.9, 52.4], [37.2, 52.1], [36.5, 51.8], [36.4, 51.4], [36.65, 50.6]);
const M30 = A([22.5, 59], [24, 59.48], [25.5, 59.66], [28, 59.65], [29.2, 59.85], [30, 59.78], [30.6, 59.75], [31, 59.95], [31.4, 59.8], [31.9, 59.3], [31.3, 58.6], [31.6, 58], [32.6, 57.5], [33.2, 57], [34, 56.6], [34.6, 56.38], [35.2, 56.3], [35.6, 56.2], [35.8, 56.06], [35.82, 55.9], [35.98, 55.72], [36.2, 55.55], [36.35, 55.4], [36.4, 55.25], [36.42, 55.1], [36.4, 54.95], [36.25, 54.75], [36.05, 54.6], [35.95, 54.4], [35.85, 54.15], [35.75, 53.95], [35.7, 53.75], [36, 53.55], [36.4, 53.35], [36.55, 53.05], [36.5, 52.7], [36.7, 52.4], [36.7, 52.1], [36.4, 51.8], [36.4, 51.4], [36.65, 50.6]);
// ── юг: общие хвосты ──
const DN_ = A([36.95, 50.1], [37.1, 49.7], [37.4, 49.2], [37.8, 48.85], [38.2, 48.55], [38.5, 48.3]);
const SEA_ = A([39.25, 47.08], [39.0, 47.02], [38.3, 46.95], [37.6, 46.85], [36.9, 46.5], [36.8, 45.9], [36.65, 45.45], [36.6, 45.3], [36.5, 45.1], [36.35, 44.85], [35.0, 44.2], [33.9, 43.9], [32.5, 43.6], [31.0, 43.2]);
// берег Дона от Аксая до Азова: фронт стоит ровно по реке
const i0 = nearI(RV.donr, [39.878, 47.2505]), i1 = nearI(RV.donr, [39.415, 47.12]);
const BANK: LL[] = every(RV.donr.slice(i0, i1), 5), W0 = nearI(BANK, [39.668, 47.196]), W1 = nearI(BANK, [39.622, 47.182]);
const TIP: LL[] = [...BANK, [39.33, 47.11]];
// плацдарм ополченцев на правом берегу в ночь на 28 ноября
const TIPB: LL[] = [...BANK.slice(0, W0), [39.669, 47.2025], [39.655, 47.2085], [39.637, 47.2055], [39.624, 47.1955], ...BANK.slice(W1 + 1), [39.33, 47.11]];
const R0 = A(...M21, ...DN_, [38.8, 48.18], [39.08, 48.02], [39.32, 47.87], [39.45, 47.72], [39.5, 47.57], [39.47, 47.45], [39.4, 47.36], [39.34, 47.27], [39.27, 47.18], ...SEA_);                    // 16 ноября
const R1 = A(...M21, ...DN_, [38.78, 48.12], [39.02, 47.95], [39.26, 47.8], [39.5, 47.7], [39.72, 47.58], [39.82, 47.44], [39.78, 47.33], [39.69, 47.268], [39.6, 47.235], [39.5, 47.2], [39.4, 47.16], [39.33, 47.11], ...SEA_);   // 18–19 ноября
const R2 = A(...M21, ...DN_, [38.76, 48.06], [38.98, 47.88], [39.2, 47.74], [39.42, 47.65], [39.65, 47.59], [39.88, 47.53], [40.0, 47.44], [39.98, 47.34], [39.91, 47.272], ...TIP, ...SEA_);         // 21 ноября
const R3 = A(...M21, ...DN_, [38.72, 48.0], [38.92, 47.8], [39.12, 47.66], [39.32, 47.575], [39.48, 47.5], [39.62, 47.475], [39.78, 47.46], [39.9, 47.42], [39.94, 47.345], [39.9, 47.275], ...TIP, ...SEA_);  // 27 ноября
const R4 = A(...M21, ...DN_, [38.72, 48.0], [38.92, 47.8], [39.12, 47.66], [39.32, 47.575], [39.48, 47.5], [39.62, 47.475], [39.78, 47.46], [39.9, 47.42], [39.94, 47.345], [39.9, 47.275], ...TIPB, ...SEA_); // ночь на 28 ноября
const R5 = A(...M21, ...DN_, [38.72, 47.98], [38.88, 47.78], [39.03, 47.63], [39.17, 47.53], [39.27, 47.44], [39.3, 47.35], [39.27, 47.26], [39.22, 47.17], ...SEA_);                                       // вечер 29 ноября
const R5B = A(...M21, ...DN_, [38.72, 48.03], [38.9, 47.79], [38.98, 47.6], [39.1, 47.46], [39.18, 47.34], [39.17, 47.22], [39.16, 47.12], ...SEA_.slice(1));   // первые километры отхода
const MI_ = A([38.72, 48.08], [38.92, 47.8], [38.91, 47.57], [38.99, 47.4], [39.07, 47.27], [39.09, 47.1], ...SEA_.slice(2));
const R6 = A(...M21, ...DN_, ...MI_), R6B = A(...M05, ...DN_, ...MI_), R7 = A(...M30, ...DN_, ...MI_);                                                                                                       // Миус; к концу декабря — Москва
// лето 1942: после 24 июля Ростов снова потерян
const R8 = A(...M30.slice(0, -5), [36.9, 52.2], [37.8, 52.0], [38.7, 51.9], [39.12, 51.6], [39.3, 51.0], [39.9, 50.2], [41.2, 49.6], [42.6, 49.2], [43.2, 48.8], [42.9, 48.1], [42.0, 47.65], [40.9, 47.5], [40.3, 47.2], [39.95, 46.98], [39.6, 46.95], [39.35, 47.0], ...SEA_);

export const PH: Record<string, LL[]> = {r0: R0, r1: R1, r2: R2, r3: R3, r4: R4, r5: R5, r5b: R5B, r6: R6, r6b: R6B, r7: R7, r8: R8};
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
export const ISLES: Record<string, XY[][]> = {sev: [resample([[33.28, 44.67], [33.40, 44.71], [33.535, 44.695], [33.57, 44.672], [33.615, 44.655], [33.655, 44.645], [33.675, 44.63], [33.67, 44.605], [33.65, 44.588], [33.65, 44.57], [33.645, 44.548], [33.63, 44.515], [33.6, 44.485], [33.45, 44.43], [33.33, 44.50], [33.28, 44.58]], 200)]};

// ── места [долгота, широта] ──
export const CITY = {
  moscow: [37.62, 55.75], rostov: [39.712, 47.235], taganrog: [38.9, 47.215], mariupol: [37.55, 47.1], donetsk: [37.8, 48.0], maikop: [40.1, 44.61], krasnodar: [38.98, 45.04], novoch: [40.1, 47.415], shakhty: [40.215, 47.71], bataysk: [39.745, 47.138], azov: [39.425, 47.105], kharkov: [36.25, 49.99], sevast: [33.525, 44.605], volga: [44.5, 48.72],
  bridge: [39.6935, 47.2045], gnil: [39.65, 47.2005], bkrep: [39.27, 47.605], bsaly: [39.655, 47.37], groz: [45.7, 43.32], voron: [39.2, 51.67], tuzlov: [39.62, 47.47], mius: [38.9, 47.6],
} satisfies Record<string, LL>;

// ═══ стрелки и маршруты ═══
const rev = <T,>(p: T[]) => p.slice().reverse();
export const TO_MSK: LL[][] = [sm(A([33.4, 55.0], [34.8, 55.35], [36.2, 55.5], [37.2, 55.65])), sm(A([34.4, 53.1], [35.6, 53.6], [36.9, 54.3], [37.45, 55.2])), sm(A([33.8, 56.5], [35.2, 56.6], [36.4, 56.35], [37.2, 55.95]))];
export const KL_FAR = sm(A([34.8, 48.0], [36.2, 47.75], [37.6, 47.62], [38.8, 47.5], [39.35, 47.36]));                          // Клейст издалека
export const KL_IN: LL[][] = [sm(A([38.98, 47.62], [39.25, 47.58], [39.5, 47.48], [39.64, 47.38], [39.69, 47.275])), sm(A([38.92, 47.3], [39.12, 47.32], [39.35, 47.3], [39.52, 47.26], [39.64, 47.235]))];
export const A37: LL[][] = [sm(A([39.38, 48.32], [39.28, 48.12], [39.17, 47.95], [39.1, 47.8])), sm(A([39.78, 48.2], [39.65, 48.02], [39.5, 47.85], [39.4, 47.72])), sm(A([40.14, 48.05], [40.0, 47.88], [39.85, 47.74], [39.72, 47.64]))];
export const A37B: LL[][] = [sm(A([39.02, 48.0], [39.0, 47.84], [39.08, 47.7], [39.2, 47.6])), sm(A([39.48, 47.95], [39.42, 47.76], [39.42, 47.62], [39.46, 47.52])), sm(A([39.95, 47.82], [39.82, 47.7], [39.72, 47.58], [39.68, 47.49]))];
export const A37C: LL[][] = [sm(A([39.46, 47.58], [39.42, 47.47], [39.37, 47.38], [39.32, 47.3])), sm(A([39.1, 47.75], [39.08, 47.62], [39.1, 47.5], [39.15, 47.4]))];
export const TO_BR = sm(A([39.692, 47.252], [39.69, 47.235], [39.689, 47.22], [39.6925, 47.2085])), RAIL = A([39.655, 47.262], [39.668, 47.24], [39.681, 47.222], [39.6935, 47.2045], [39.703, 47.186], [39.722, 47.164], [39.745, 47.138], [39.75, 47.09]);
export const BACK_N: LL[][] = [sm(A([39.69, 47.25], [39.655, 47.31], [39.58, 47.38], [39.48, 47.46])), sm(A([39.75, 47.26], [39.76, 47.33], [39.73, 47.4], [39.67, 47.455]))];
export const ICE: LL[][] = [sm(A([39.655, 47.166], [39.652, 47.176], [39.649, 47.187], [39.646, 47.1985])), sm(A([39.712, 47.186], [39.711, 47.196], [39.709, 47.206], [39.706, 47.2155])), sm(A([39.768, 47.193], [39.767, 47.203], [39.765, 47.213], [39.762, 47.2255])), sm(A([39.605, 47.158], [39.606, 47.168], [39.607, 47.178], [39.608, 47.1885]))];
export const ICE2: LL[][] = [sm(A([39.66, 47.168], [39.655, 47.182], [39.66, 47.2], [39.677, 47.222])), sm(A([39.715, 47.186], [39.712, 47.2], [39.712, 47.215], [39.72, 47.24])), sm(A([39.775, 47.193], [39.77, 47.208], [39.768, 47.225], [39.765, 47.245])), sm(A([39.86, 47.215], [39.845, 47.23], [39.825, 47.243], [39.8, 47.252])), sm(A([39.6, 47.158], [39.603, 47.175], [39.615, 47.2], [39.635, 47.225]))];
export const OUT_W: LL[][] = [sm(A([39.66, 47.262], [39.56, 47.3], [39.43, 47.34], [39.28, 47.37])), sm(A([39.62, 47.228], [39.5, 47.245], [39.36, 47.27], [39.22, 47.3]))];
export const TO_MIUS: LL[][] = [sm(A([39.4, 47.33], [39.24, 47.34], [39.06, 47.37], [38.88, 47.41])), sm(A([39.32, 47.5], [39.15, 47.52], [38.97, 47.55], [38.78, 47.58])), sm(A([39.18, 47.66], [39.05, 47.7], [38.9, 47.74], [38.7, 47.78]))];
export const TRAP: LL[][] = [sm(A([38.98, 48.05], [38.86, 47.88], [38.82, 47.7], [38.87, 47.5], [38.98, 47.36])), sm(A([39.66, 47.2], [39.52, 47.27], [39.36, 47.31], [39.18, 47.33]))];
export const MIUS_T: LL[] = smooth(every(RV.mius.filter(p => p[1] > 47.38 && p[1] < 48.1), 16).map(p => [p[0] - 0.02, p[1]] as LL).sort((a, b) => b[1] - a[1]), false, 2);
export const FLY_IN = sm(A([31.0, 52.6], [32.6, 51.4], [34.6, 50.0], [36.6, 48.3], [37.5, 47.25]));
export const CNT_M: LL[][] = [sm(A([37.0, 57.0], [36.5, 56.7], [36.0, 56.5], [35.4, 56.4])), sm(A([38.1, 56.25], [37.4, 56.15], [36.7, 56.0], [36.0, 55.9])), sm(A([39.4, 54.2], [38.6, 54.0], [37.6, 53.8], [36.6, 53.6])), sm(A([37.9, 54.9], [37.3, 54.75], [36.8, 54.5], [36.4, 54.4]))];
export const PUSH_R: LL[][] = [sm(A([40.1, 47.5], [39.7, 47.42], [39.35, 47.4], [39.12, 47.42])), sm(A([39.9, 47.95], [39.55, 47.85], [39.25, 47.75], [39.0, 47.68]))];
export const S42: LL[][] = [sm(A([37.6, 49.4], [39.2, 49.3], [40.8, 48.9], [42.2, 48.6])), sm(A([38.6, 48.1], [39.3, 47.95], [39.8, 47.65], [39.78, 47.32])), sm(A([38.6, 47.45], [39.0, 47.4], [39.35, 47.33], [39.62, 47.25]))];
export const S42B = sm(A([39.75, 47.05], [40.2, 46.3], [40.6, 45.4], [40.3, 44.75]));
export const OIL = A([39.74, 47.12], [39.98, 46.2], [40.09, 45.4], [40.1, 44.72]);
void rev;

// ── города крупным планом: схема кварталов ──
export type Cell = {x: number; y: number; w: number; h: number; k: number; town: number; S: number};
export const TOWNS: {c: LL; rx: number; ry: number; S: number}[] = [{c: [39.712, 47.2395], rx: 3.5, ry: 1.45, S: 0.34}, {c: CITY.bataysk, rx: 1.35, ry: 1.25, S: 0.34}, {c: CITY.novoch, rx: 1.4, ry: 1.0, S: 0.36}, {c: CITY.shakhty, rx: 1.8, ry: 1.3, S: 0.42}, {c: [39.86, 47.278], rx: 0.9, ry: 0.45, S: 0.28}, {c: CITY.taganrog, rx: 1.2, ry: 1.0, S: 0.36}, {c: CITY.azov, rx: 0.9, ry: 0.55, S: 0.3}, {c: CITY.bkrep, rx: 0.7, ry: 0.45, S: 0.28}, {c: CITY.bsaly, rx: 0.6, ry: 0.4, S: 0.26}, {c: [39.93, 47.76], rx: 1.2, ry: 0.8, S: 0.36}, {c: CITY.mariupol, rx: 1.4, ry: 1.0, S: 0.4}, {c: CITY.donetsk, rx: 2.4, ry: 2.0, S: 0.5}, {c: CITY.moscow, rx: 5.4, ry: 4.9, S: 0.8}, {c: CITY.maikop, rx: 1.2, ry: 0.9, S: 0.4}];
// квартал не ставим на воду: ни на море, ни на реку
const RL: {r: [number, number][]; bb: BB}[] = (G.countries.L as number[][][][]).map(p => p[0]).map(r => ({r: r.map(q => project(q[0], q[1])), bb: bboxOf(r)}));
const inR = (P: [number, number][], x: number, y: number) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const dry = (x: number, y: number) => RL.some(q => x > q.bb[0] && x < q.bb[2] && y > q.bb[1] && y < q.bb[3] && inR(q.r, x, y));
const WATER: [number, number][] = [...RV.donr, ...RV.zel, ...RV.aksay].flatMap((p, i, a) => i && Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) < 0.1 ? [0, 0.25, 0.5, 0.75].map(u => project(a[i - 1][0] + (p[0] - a[i - 1][0]) * u, a[i - 1][1] + (p[1] - a[i - 1][1]) * u)) : [project(p[0], p[1])]);
const WG: Record<string, [number, number][]> = {}; WATER.forEach(q => { const k = Math.floor(q[0] / 2) + ',' + Math.floor(q[1] / 2); (WG[k] ??= []).push(q); });
const nearW = (x: number, y: number, dx: number, dy: number) => { const i = Math.floor(x / 2), j = Math.floor(y / 2); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const g = WG[(i + a) + ',' + (j + b)]; if (g && g.some(q => Math.abs(q[0] - x) < dx && Math.abs(q[1] - y) < dy)) return true; } return false; };
export const CELLS: Cell[] = TOWNS.flatMap((T, ti) => { const [cx, cy] = project(T.c[0], T.c[1]), o: Cell[] = [], S = T.S, ni = Math.ceil(T.rx / S) + 1, nj = Math.ceil(T.ry / S / 0.86) + 1; let id = ti * 500;
  for (let i = -ni; i <= ni; i++) for (let j = -nj; j <= nj; j++) { const x = cx + i * S + (j % 2 ? S * 0.25 : 0), y = cy + j * S * 0.86; id++;
    if (Math.pow((x - cx) / T.rx, 2) + Math.pow((y - cy) / T.ry, 2) > 1) continue;
    if (nearW(x, y, S * 0.62, S * 0.6) || ![[0, 0], [-0.4, -0.35], [0.4, -0.35], [-0.4, 0.35], [0.4, 0.35]].every(q => dry(x + q[0] * S, y + q[1] * S))) continue; const h = (n: number) => { const v = Math.sin(id * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
    o.push({x, y, w: S * (0.55 + 0.25 * h(1)), h: S * (0.46 + 0.22 * h(2)), k: h(3), town: ti, S}); }
  return o; });