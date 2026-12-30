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

// ── суша, озёра, реки (Natural Earth 10m; послевоенные водохранилища убраны; русла у Москвы — по рельефу) ──
const G = geodata as any;
export const LAND_D = polysD(G.countries.L), NEUTRAL_D = polysD(G.countries.N), THIRD_D = '';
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
export const BIG: Shape[] = RIV.filter(r => (r.n || '').endsWith('_')).map(r => mk(ptsD(r.p, false), r.p));
type RK = 'moskva' | 'moskvaw' | 'moskvae' | 'yauza' | 'protva' | 'nara' | 'pakhra' | 'oka' | 'canal' | 'ruza' | 'lama' | 'istra';
export const RV = riv as unknown as Record<RK, LL[]>;
// w — толщина линии на обзоре, real — настоящая ширина русла в единицах карты (≈1,4 км на единицу у Москвы)
const RW: Partial<Record<RK, number>> = {moskva: 1.35, moskvaw: 1.15, moskvae: 1.35, yauza: 0.55, nara: 0.8, protva: 0.85, pakhra: 0.75, oka: 1.7, canal: 1.1, ruza: 1.0, lama: 0.95, istra: 1.0};
export const LOCAL: {k: RK; d: string; w: number; real: number; bb: BB; main: boolean}[] = (Object.keys(RW) as RK[]).map(k => ({k, d: ptsD(RV[k], false), w: RW[k]!, real: 0.012, bb: bboxOf(RV[k]), main: ['moskva', 'moskvaw', 'moskvae', 'oka', 'canal', 'ruza', 'lama', 'istra'].includes(k)}));
// ── растры рельефа (scripts/prep/boxes.json) ──
export type Box = {x: number; y: number; w: number; h: number};
export type BK = 'ov' | 'me' | 'mo' | 'mc' | 'vo' | 'kr' | 'du';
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
// Общие отрезки двух соседних фаз стоят на месте, движется только то, что изменилось. Ориентировочно по схемам операций (как в «Дороге на Москву»).
const A0 = A([22.5, 59.0], [24.0, 59.48], [25.5, 59.66], [28.0, 59.65], [29.2, 59.85], [30.0, 59.78], [30.6, 59.75], [31.0, 59.95], [31.4, 59.8], [31.9, 59.3], [31.3, 58.6], [31.6, 58.0], [32.4, 57.5], [32.3, 57.0], [32.5, 56.6]);
const A7 = A(...A0.slice(0, 12), [32.6, 57.5], [33.2, 57.0], [34.0, 56.65]);
const KAL = A([34.0, 56.65], [34.7, 56.66], [35.25, 56.84], [35.6, 56.93], [35.92, 56.93], [36.12, 56.82]);
const NARA = A([36.7, 55.4], [36.76, 55.29], [36.93, 55.18], [37.05, 55.1], [37.18, 55.02], [37.16, 54.93], [37.1, 54.84]);
// ── от Волги у Калинина до Наро-Фоминска: полоса дивизии Панфилова и всё, что было после ──
const N15 = A(...A7.slice(0, -1), [34.0, 56.65], [34.7, 56.66], [35.25, 56.84], [35.6, 56.93], [35.85, 56.9], [35.86, 56.78], [35.74, 56.62], [35.64, 56.45], [35.63, 56.28]);
const N30 = A(...A7.slice(0, -1), ...KAL, [36.12, 56.62], [36.02, 56.42]);
const S15 = A([35.8, 55.5], [35.95, 55.4], [36.2, 55.33], [36.45, 55.26], [36.62, 55.1], [36.72, 54.95], [36.68, 54.75], [36.58, 54.55], [36.4, 54.35], [36.2, 54.05]);
const O15 = A(...N15, [35.655, 56.12], [35.63, 56.06], [35.62, 56.0], [35.64, 55.94], [35.65, 55.88], [35.635, 55.83], [35.645, 55.785], [35.66, 55.74], [35.7, 55.66], ...S15);
const O17 = A(...N15, [35.655, 56.12], [35.64, 56.06], [35.65, 56.0], [35.7, 55.94], [35.755, 55.88], [35.81, 55.82], [35.85, 55.765], [35.87, 55.7], [35.86, 55.6], ...S15.slice(1));
const O23 = A(...N15, [35.72, 56.14], [35.725, 56.06], [35.77, 55.99], [35.85, 55.92], [35.94, 55.86], [36.03, 55.79], [36.13, 55.71], [36.26, 55.62], [36.45, 55.53], ...NARA);
const O27 = A(...N30, [35.93, 56.24], [35.985, 56.12], [36.0, 56.055], [35.995, 56.01], [35.975, 55.96], [36.0, 55.91], [36.07, 55.84], [36.17, 55.75], [36.3, 55.65], [36.45, 55.56], ...NARA);
const O30 = A(...N30, [36.0, 56.24], [36.045, 56.12], [36.05, 56.06], [36.035, 56.015], [36.002, 55.985], [36.0, 55.95], [36.05, 55.9], [36.11, 55.84], [36.19, 55.76], [36.3, 55.66], [36.45, 55.56], ...NARA);
const N16 = A(...N30, [36.0, 56.24], [36.05, 56.12], [36.07, 56.06], [36.078, 56.02], [36.07, 55.985], [36.075, 55.945], [36.1, 55.9], [36.15, 55.84], [36.22, 55.76], [36.32, 55.66], [36.45, 55.56], ...NARA);
const N18 = A(...N30, [36.1, 56.32], [36.15, 56.18], [36.175, 56.09], [36.185, 56.04], [36.17, 55.99], [36.17, 55.94], [36.2, 55.88], [36.24, 55.82], [36.3, 55.74], [36.36, 55.66], [36.47, 55.56], ...NARA);
const D05 = A(...A7.slice(0, -1), ...KAL, [36.45, 56.76], [36.95, 56.66], [37.3, 56.48], [37.445, 56.35], [37.45, 56.25], [37.38, 56.13], [37.27, 56.05], [37.215, 56.0], [37.19, 55.96], [37.09, 55.925], [36.95, 55.87], [36.86, 55.78], [36.7, 55.62], ...NARA);
const D08 = A(...A7.slice(0, -1), ...KAL, [36.45, 56.76], [36.95, 56.66], [37.3, 56.48], [37.4, 56.35], [37.38, 56.25], [37.27, 56.15], [37.13, 56.07], [37.05, 56.0], [37.0, 55.95], [36.93, 55.9], [36.84, 55.84], [36.8, 55.76], [36.68, 55.62], ...NARA);
// ── юг: до Азовского моря, Крым; зимой 1942-го у нас Керчь и Севастополь ──
const TSO = A([36.0, 51.6], [35.8, 51.2], [35.7, 50.7], [35.9, 50.1], [36.3, 49.5], [36.8, 48.9], [37.5, 48.3], [38.0, 47.8], [38.1, 47.2], [37.4, 46.9], [36.4, 46.5], [35.6, 46.1], [35.45, 45.6], [35.42, 45.2], [35.4, 44.8], [34.9, 44.3], [33.9, 43.9], [32.5, 43.6], [31.0, 43.2]);
const GS0 = A([36.6, 52.3], [36.3, 52.0], ...TSO);
const GS1 = A([38.5, 53.3], [38.4, 52.8], [37.9, 52.4], [37.2, 52.1], [36.5, 51.8], ...TSO);
const T_0 = A([37.02, 54.68], [36.85, 54.5], [36.55, 54.3], [36.3, 54.05], [36.1, 53.8], [36.2, 53.55], [36.45, 53.4], [36.6, 53.3], [36.75, 53.15], [36.9, 52.9], [36.8, 52.6], ...GS0);
const T_9 = A([37.06, 54.68], [37.12, 54.55], [37.25, 54.46], [37.335, 54.4], [37.345, 54.355], [37.28, 54.29], [37.27, 54.21], [37.35, 54.15], [37.47, 54.125], [37.515, 54.13], [37.6, 54.125], [37.72, 54.1], [37.835, 54.15], [37.84, 54.24], [37.785, 54.385], [37.96, 54.45], [38.22, 54.545], [38.48, 54.48], [38.7, 54.44], [39.1, 54.3], [39.3, 54.0], [39.2, 53.7], [38.9, 53.45], ...GS1);
const D25 = A(...A7.slice(0, -1), [34.0, 56.65], [34.7, 56.55], [35.2, 56.45], [35.6, 56.3], [35.8, 56.15], [35.86, 56.05], [35.9, 55.95], [36.0, 55.85], [36.1, 55.75], [36.25, 55.62], [36.45, 55.53], ...NARA);
export const PH: Record<string, LL[]> = {o15: A(...O15, ...T_0.slice(4)), o17: A(...O17, ...T_0.slice(4)), o23: A(...O23, ...T_0), o27: A(...O27, ...T_0), o30: A(...O30, ...T_0), n16: A(...N16, ...T_0), n18: A(...N18, ...T_0), d05: A(...D05, ...T_9), d08: A(...D08, ...T_9), d25: A(...D25, ...T_9)};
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
const CLOSE: XY[] = [project(31, 36), project(-2, 36), project(-2, 62.5), project(22.5, 62.5)];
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
export const ISLES: Record<string, XY[][]> = {};

// ── места [долгота, широта]: деревни — по OpenStreetMap и справочникам; Гусенево — ориентировочно, в 2 км севернее станции Чисмена ──
export const CITY = {
  moscow: [37.62, 55.75], volok: [35.958, 56.035], bolych: [35.7192, 55.7608], lvovo: [35.7277, 56.1029], ostash: [35.875, 55.862], dubos: [36.025, 55.985], gusen: [36.215, 56.04], chism: [36.2166, 56.0217], istra: [36.86, 55.915], novop: [36.467, 55.985], kryuk: [37.173, 55.982], klin: [36.73, 56.335], soln: [36.985, 56.185], ruza: [36.195, 55.7], mozh: [36.03, 55.505], zven: [36.855, 55.73], kalinin: [35.9, 56.86], naro: [36.735, 55.387], podolsk: [37.546, 55.431], tula: [37.617, 54.193], krasnog: [37.33, 55.825],
} satisfies Record<string, LL>;

// ═══ дороги (ориентировочно) ═══
export const HWY = sm(A([35.0, 56.12], [35.45, 56.06], [35.7, 56.03], [35.93, 56.028], [36.05, 56.03], [36.2166, 56.024], [36.34, 55.997], [36.467, 55.985], [36.66, 55.955], [36.86, 55.915], [37.0, 55.885], [37.12, 55.865], [37.25, 55.835], [37.33, 55.825], [37.44, 55.81], [37.54, 55.79], [37.62, 55.755]));   // Волоколамское шоссе
export const RAIL = sm(A([35.6, 56.0], [35.8, 55.998], [35.93, 55.995], [35.985, 55.984], [36.025, 55.9835], [36.1, 55.99], [36.17, 56.008], [36.2166, 56.0165], [36.34, 55.985], [36.45, 55.955], [36.65, 55.93], [36.86, 55.908]));
export const RAIL_L = sm(A([36.73, 56.335], [36.985, 56.185], [37.08, 56.07], [37.173, 55.984], [37.3, 55.93], [37.45, 55.87], [37.62, 55.77]));   // Октябрьская дорога

// ═══ полоса дивизии: от Львова до совхоза Болычево, 41 км ═══
export const DEF: LL[] = sm(A([35.7277, 56.103], [35.705, 56.06], [35.69, 56.01], [35.7, 55.96], [35.712, 55.91], [35.7, 55.86], [35.703, 55.81], [35.719, 55.761]));
export const along = (P: LL[], u: number): LL => { const L = P.slice(1).map((q, i) => Math.hypot((q[0] - P[i][0]) * 0.56, q[1] - P[i][1])), T = L.reduce((a, c) => a + c, 0); let w = u * T; for (let i = 0; i < L.length; i++) { if (w <= L[i]) { const k = L[i] ? w / L[i] : 0; return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k]; } w -= L[i]; } return P[P.length - 1]; };
// куда могут пройти танки: дороги через полосу — там пушки и мины
export const TANKWAYS: LL[][] = [sm(A([35.45, 56.06], [35.58, 56.043], [35.73, 56.03])), sm(A([35.45, 55.93], [35.58, 55.925], [35.75, 55.91])), sm(A([35.45, 55.735], [35.58, 55.75], [35.74, 55.77]))];
export const GUNS: LL[] = [[35.735, 56.045], [35.74, 56.012], [35.762, 55.925], [35.755, 55.892], [35.765, 55.79], [35.77, 55.752]];
export const MINES: LL[] = TANKWAYS.flatMap((_, i) => { const c: LL = [[35.61, 56.039], [35.615, 55.921], [35.612, 55.7545]][i] as LL; return [-1, 0, 1].flatMap(r => [0, 1].map(k => [c[0] + 0.022 * k + 0.008 * r, c[1] + 0.0125 * r] as LL)); });
// ═══ маршруты ═══
export const TO_VOL: LL[][] = [sm(A([34.7, 56.35], [35.1, 56.25], [35.5, 56.15])), sm(A([34.6, 55.98], [35.05, 56.0], [35.52, 56.02])), sm(A([34.8, 55.62], [35.2, 55.68], [35.55, 55.75]))];
export const BOL_IN = sm(A([35.36, 55.7], [35.5, 55.728], [35.61, 55.749], [35.695, 55.761]));
export const VOL_IN: LL[][] = [sm(A([35.68, 55.95], [35.79, 55.975], [35.89, 56.0], [35.95, 56.025])), sm(A([35.64, 56.09], [35.75, 56.075], [35.86, 56.058], [35.945, 56.042]))];
export const NOV_IN: LL[][] = [sm(A([35.72, 56.1], [35.9, 56.09], [36.06, 56.085])), sm(A([35.72, 55.985], [35.88, 55.985], [36.0, 55.98])), sm(A([35.8, 55.84], [35.97, 55.87], [36.1, 55.89]))];
export const DUB_IN: LL[][] = [sm(A([35.945, 55.963], [35.973, 55.97], [36.0, 55.9775])), sm(A([35.94, 55.985], [35.968, 55.9875], [35.999, 55.9865]))];
export const TO_MSK: LL[][] = [sm(A([36.2, 56.03], [36.47, 56.0], [36.8, 55.95], [37.03, 55.93])), sm(A([36.25, 56.2], [36.6, 56.18], [36.95, 56.1], [37.13, 56.0]))];
export const KR_OUT: LL[][] = [sm(A([37.32, 55.94], [37.25, 55.965], [37.165, 55.99], [37.07, 56.02])), sm(A([37.36, 56.06], [37.27, 56.055], [37.17, 56.055], [37.06, 56.07])), sm(A([37.24, 55.875], [37.17, 55.905], [37.09, 55.935], [36.99, 55.96]))];
export const BACK: LL[][] = [sm(A([37.35, 56.4], [36.9, 56.42], [36.4, 56.42], [36.0, 56.3])), sm(A([37.15, 56.02], [36.8, 56.02], [36.4, 56.03], [36.05, 56.04])), sm(A([36.95, 55.75], [36.7, 55.76], [36.45, 55.75], [36.2, 55.73]))];
// ═══ 4-я рота у разъезда: окопы перед железной дорогой ═══
export const TRENCH = sm(A([36.0085, 55.995], [36.0095, 55.991], [36.008, 55.987], [36.009, 55.983], [36.011, 55.979], [36.0125, 55.975]));

// ── города крупным планом: схема кварталов ──
export type Cell = {x: number; y: number; w: number; h: number; k: number; town: number; S: number};
export const TOWNS: {c: LL; rx: number; ry: number; S: number}[] = [{c: CITY.moscow, rx: 7.2, ry: 6.6, S: 0.85}, {c: CITY.volok, rx: 1.15, ry: 0.95, S: 0.27}, {c: CITY.kalinin, rx: 2.4, ry: 1.8, S: 0.5}, {c: CITY.klin, rx: 1.3, ry: 1.0, S: 0.34}, {c: CITY.soln, rx: 1.0, ry: 0.8, S: 0.3}, {c: CITY.istra, rx: 0.9, ry: 0.7, S: 0.26}, {c: CITY.kryuk, rx: 0.75, ry: 0.55, S: 0.2}, {c: CITY.naro, rx: 1.3, ry: 1.1, S: 0.3}, {c: CITY.mozh, rx: 1.1, ry: 0.9, S: 0.28}, {c: CITY.podolsk, rx: 1.4, ry: 1.2, S: 0.32}, {c: CITY.zven, rx: 0.7, ry: 0.5, S: 0.22}, {c: CITY.ruza, rx: 0.7, ry: 0.55, S: 0.22}, {c: CITY.krasnog, rx: 0.9, ry: 0.7, S: 0.26}, {c: CITY.tula, rx: 2.2, ry: 2.0, S: 0.5}, {c: CITY.bolych, rx: 0.42, ry: 0.3, S: 0.12}, {c: CITY.ostash, rx: 0.5, ry: 0.35, S: 0.14}, {c: CITY.novop, rx: 0.55, ry: 0.4, S: 0.16}, {c: CITY.chism, rx: 0.4, ry: 0.26, S: 0.12}];
// квартал не ставим на воду
const WATER: [number, number][] = [...RV.moskva, ...RV.yauza].map(p => project(p[0], p[1]));
const WG: Record<string, [number, number][]> = {}; WATER.forEach(q => { const k = Math.floor(q[0] / 2) + ',' + Math.floor(q[1] / 2); (WG[k] ??= []).push(q); });
const nearW = (x: number, y: number, dx: number, dy: number) => { const i = Math.floor(x / 2), j = Math.floor(y / 2); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const g = WG[(i + a) + ',' + (j + b)]; if (g && g.some(q => Math.abs(q[0] - x) < dx && Math.abs(q[1] - y) < dy)) return true; } return false; };
export const CELLS: Cell[] = TOWNS.flatMap((T, ti) => { const [cx, cy] = project(T.c[0], T.c[1]), o: Cell[] = [], S = T.S, ni = Math.ceil(T.rx / S) + 1, nj = Math.ceil(T.ry / S / 0.86) + 1; let id = ti * 500;
  for (let i = -ni; i <= ni; i++) for (let j = -nj; j <= nj; j++) { const x = cx + i * S + (j % 2 ? S * 0.25 : 0), y = cy + j * S * 0.86; id++;
    if (Math.pow((x - cx) / T.rx, 2) + Math.pow((y - cy) / T.ry, 2) > 1) continue;
    if (nearW(x, y, S * 0.62, S * 0.6)) continue; const h = (n: number) => { const v = Math.sin(id * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
    o.push({x, y, w: S * (0.55 + 0.25 * h(1)), h: S * (0.46 + 0.22 * h(2)), k: h(3), town: ti, S}); }
  return o; });

// ═══ Дубосеково и Гусенево крупным планом: схема. Домики и лес вокруг, поле перед окопами открыто ═══
export type House = {x: number; y: number; k: number};
const vil = (c: LL, P: [number, number][]): House[] => { const q = project(c[0], c[1]); return P.map(([x, y], i) => ({x: q[0] + x, y: q[1] + y, k: 1 + 0.2 * ((i * 37) % 10) / 10})); };
export const HOUSES: House[] = [...vil([36.034, 55.9875], [[-0.32, -0.12], [-0.05, -0.2], [0.24, -0.1], [0.5, -0.19]]), ...vil(CITY.gusen, [[-0.95, -0.2], [-0.66, 0.2], [-0.38, -0.24], [0.42, -0.22], [0.66, 0.17], [0.94, -0.18]])];
const segD = (x: number, y: number, P: [number, number][]) => { let b = 1e9; for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], dx = bx - ax, dy = by - ay, u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); b = Math.min(b, Math.hypot(ax + dx * u - x, ay + dy * u - y)); } return b; };
const hs = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
export type Tree = {x: number; y: number; h: number; c: number};
const RT = [RAIL.filter(p => p[0] > 35.85 && p[0] < 36.3), HWY.filter(p => p[0] > 35.85 && p[0] < 36.4), TRENCH, ...DUB_IN].map(p => p.map(q => project(q[0], q[1])));
const FIELD = [...DUB_IN[0], ...DUB_IN[1]].map(p => project(p[0], p[1]));
export const TREES: Tree[] = (() => { const o: Tree[] = [], GX = 0.25; let id = 0;
  ([[CITY.dubos, 46, 40], [CITY.gusen, 30, 34]] as [LL, number, number][]).forEach(([c, ni, nj]) => { const q = project(c[0], c[1]);
    for (let j = -nj; j <= nj; j++) for (let i = -ni; i <= ni; i++) { id++; const x = q[0] + (i + 0.5 * (Math.abs(j) % 2) + 0.55 * (hs(id, 1) - 0.5)) * GX, y = q[1] + (j + 0.5 * (hs(id, 2) - 0.5)) * GX;
      const n = Math.sin(x * 1.7 + 0.6 * Math.sin(y * 2.3)) + Math.sin(y * 2.1 + 1.3 * Math.sin(x * 0.9 + 2)), ed = Math.hypot(i / ni, j / nj); if (ed > 1 || n < 0.15 + 1.6 * Math.pow(ed, 3) + 0.5 * (hs(id, 6) - 0.5)) continue;
      if (RT.some(P => segD(x, y, P) < 0.2) || HOUSES.some(h => Math.hypot(h.x - x, h.y - y) < 0.34) || FIELD.some(f => Math.abs(f[0] - x) < 0.6 && Math.abs(f[1] - y) < 0.55)) continue;
      o.push({x, y, h: 0.24 + 0.14 * hs(id, 3), c: Math.floor(hs(id, 4) * 3)}); } }); return o; })();
