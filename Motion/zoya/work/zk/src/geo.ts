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
type RK = 'moskva' | 'moskvaw' | 'moskvae' | 'yauza' | 'luzha' | 'protva' | 'nara' | 'ugra' | 'izver' | 'shanya' | 'pakhra' | 'oka' | 'canal';
export const RV = riv as unknown as Record<RK, LL[]>;
// w — толщина линии на обзоре, real — настоящая ширина русла в единицах карты (≈1,4 км на единицу у Москвы)
const RW: Partial<Record<RK, number>> = {moskva: 1.35, moskvaw: 1.15, moskvae: 1.35, yauza: 0.55, ugra: 1.25, nara: 0.8, protva: 0.85, pakhra: 0.75, shanya: 0.7, izver: 0.7, luzha: 0.8, oka: 1.7, canal: 1.1};
export const LOCAL: {k: RK; d: string; w: number; real: number; bb: BB; main: boolean}[] = (Object.keys(RW) as RK[]).map(k => ({k, d: ptsD(RV[k], false), w: RW[k]!, real: 0.012, bb: bboxOf(RV[k]), main: ['moskva', 'moskvaw', 'moskvae', 'oka', 'canal', 'ugra'].includes(k)}));
// ── растры рельефа (scripts/prep/boxes.json) ──
export type Box = {x: number; y: number; w: number; h: number};
export type BK = 'ov' | 'me' | 'mo' | 'mc' | 'zo' | 'pe';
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
// Общие отрезки двух соседних фаз стоят на месте, движется только то, что изменилось. Ориентировочно по схемам операций (как в «Дороге на Москву» и «33-й армии»).
const A0 = A([22.5, 59.0], [24.0, 59.48], [25.5, 59.66], [28.0, 59.65], [29.2, 59.85], [30.0, 59.78], [30.6, 59.75], [31.0, 59.95], [31.4, 59.8], [31.9, 59.3], [31.3, 58.6], [31.6, 58.0], [32.4, 57.5], [32.3, 57.0], [32.5, 56.6]);
const A7 = A(...A0.slice(0, 12), [32.6, 57.5], [33.2, 57.0], [34.0, 56.65]);
const KAL = A([34.0, 56.65], [34.7, 56.66], [35.25, 56.84], [35.6, 56.93], [35.92, 56.93], [36.12, 56.82]);
const NARA = A([36.7, 55.4], [36.76, 55.29], [36.93, 55.18], [37.05, 55.1], [37.18, 55.02], [37.16, 54.93], [37.1, 54.84]);
const M_OCT = A(...A7.slice(0, -1), ...KAL, [36.12, 56.62], [36.0, 56.4], [36.05, 56.1], [36.2, 55.82], [36.45, 55.6], ...NARA);
const M_2 = A(...A7.slice(0, -1), ...KAL, [36.45, 56.76], [36.95, 56.66], [37.3, 56.48], [37.445, 56.35], [37.45, 56.25], [37.36, 56.12], [37.2, 56.02], [37.02, 55.93], [36.88, 55.8], [36.72, 55.6], ...NARA);
// ── юг: до Азовского моря, Крым; зимой 1942-го у нас Керчь и Севастополь ──
const TSO = A([36.0, 51.6], [35.8, 51.2], [35.7, 50.7], [35.9, 50.1], [36.3, 49.5], [36.8, 48.9], [37.5, 48.3], [38.0, 47.8], [38.1, 47.2], [37.4, 46.9], [36.4, 46.5], [35.6, 46.1], [35.45, 45.6], [35.42, 45.2], [35.4, 44.8], [34.9, 44.3], [33.9, 43.9], [32.5, 43.6], [31.0, 43.2]);
const GS0 = A([36.6, 52.3], [36.3, 52.0], ...TSO);
const GS1 = A([38.5, 53.3], [38.4, 52.8], [37.9, 52.4], [37.2, 52.1], [36.5, 51.8], ...TSO);
const T_0 = A([37.02, 54.68], [36.85, 54.5], [36.55, 54.3], [36.3, 54.05], [36.1, 53.8], [36.2, 53.55], [36.45, 53.4], [36.6, 53.3], [36.75, 53.15], [36.9, 52.9], [36.8, 52.6], ...GS0);
const T_9 = A([37.06, 54.68], [37.12, 54.55], [37.25, 54.46], [37.335, 54.4], [37.345, 54.355], [37.28, 54.29], [37.27, 54.21], [37.35, 54.15], [37.47, 54.125], [37.515, 54.13], [37.6, 54.125], [37.72, 54.1], [37.835, 54.15], [37.84, 54.24], [37.785, 54.385], [37.96, 54.45], [38.22, 54.545], [38.48, 54.48], [38.7, 54.44], [39.1, 54.3], [39.3, 54.0], [39.2, 53.7], [38.9, 53.45], ...GS1);
const TJ = A([35.7, 53.75], [36.0, 53.55], [36.4, 53.35], [36.55, 53.05], [36.5, 52.7], [36.7, 52.4], [36.7, 52.1], [36.4, 51.8], ...TSO);
// 8 января, 20 января и середина февраля 1942-го
const J_N = A([34.0, 56.6], [34.6, 56.38], [35.2, 56.3]);
const J08 = A(...A7.slice(0, -1), ...J_N, [35.6, 56.24], [35.9, 56.1], [36.1, 55.92], [36.22, 55.72], [36.33, 55.56], [36.37, 55.46], [36.32, 55.3], [36.15, 55.08], [35.95, 54.92], [35.75, 54.72], [35.55, 54.45], [35.4, 54.15], [35.4, 53.9], ...TJ);
const J20 = A(...A7.slice(0, -1), ...J_N, [35.5, 56.2], [35.68, 56.02], [35.72, 55.82], [35.76, 55.62], [35.8, 55.5], [35.9, 55.38], [36.0, 55.28], [35.88, 55.18], [35.7, 55.08], [35.5, 54.95], [35.5, 54.75], [35.4, 54.45], [35.3, 54.15], [35.4, 53.9], ...TJ);
const F18 = A(...A7.slice(0, -1), ...J_N, [35.1, 56.15], [35.3, 55.9], [35.4, 55.65], [35.38, 55.4], [35.28, 55.15], [35.18, 54.98], [35.3, 54.88], [35.42, 54.72], [35.2, 54.5], [35.05, 54.25], [35.3, 53.95], ...TJ);
export const PH: Record<string, LL[]> = {oct: A(...M_OCT, ...T_0), nov: A(...M_2, ...T_9), j08: J08, j20: J20, f18: F18};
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
// Севастополь держится до июля 1942-го; Ленинград и Ораниенбаум — за линией фронта с моря
export const ISLES: Record<string, XY[][]> = {
  sev: [resample([[33.28, 44.67], [33.40, 44.71], [33.535, 44.695], [33.57, 44.672], [33.615, 44.655], [33.655, 44.645], [33.675, 44.63], [33.67, 44.605], [33.65, 44.588], [33.65, 44.57], [33.645, 44.548], [33.63, 44.515], [33.6, 44.485], [33.45, 44.43], [33.33, 44.50], [33.28, 44.58]], 200)],
  oran: [resample([[28.95, 60.05], [28.9, 59.9], [29.1, 59.8], [29.5, 59.8], [29.8, 59.87], [29.9, 59.95], [29.6, 60.05]], 120)],
};

// ── места [долгота, широта]: деревни — по OpenStreetMap и справочникам ──
export const CITY = {
  moscow: [37.62, 55.75], kolizey: [37.645, 55.764], kunts: [37.44, 55.73], naro: [36.735, 55.387], vereya: [36.183, 55.338], borovsk: [36.49, 55.21], mozh: [36.03, 55.505], kubinka: [36.695, 55.577], doroh: [36.375, 55.55], golits: [36.99, 55.615], odint: [37.27, 55.675], ruza: [36.195, 55.7], zven: [36.855, 55.73], podolsk: [37.546, 55.431],
  petr: [36.306, 55.495], golov: [36.511, 55.489], push: [36.158, 55.486],
  leningrad: [30.33, 59.94], gorky: [44.0, 56.33], yaros: [39.89, 57.62], vologda: [39.89, 59.22], ryazan: [39.74, 54.63], voron: [39.2, 51.67], tambov: [41.45, 52.72], sarat: [46.0, 51.53], stal: [44.5, 48.71], rostov: [39.71, 47.235], tula: [37.617, 54.193], kalinin: [35.9, 56.86], ivan: [40.98, 57.0], kirov: [49.66, 58.6], penza: [45.0, 53.2], kazan: [49.1, 55.79],
} satisfies Record<string, LL>;

// ═══ маршруты ═══
export const HWY = sm(A([37.44, 55.728], [37.2, 55.655], [36.95, 55.603], [36.72, 55.566], [36.5, 55.553], [36.33, 55.55], [36.158, 55.507], [36.03, 55.478], [35.85, 55.46]));   // Минское шоссе, ориентировочно
export const TO_MOS: LL[][] = [sm(A([35.3, 56.55], [35.9, 56.38], [36.5, 56.2], [37.0, 56.0])), sm(A([35.35, 55.55], [35.75, 55.6], [36.15, 55.65], [36.5, 55.67])), sm(A([35.75, 54.75], [36.15, 54.95], [36.5, 55.1], [36.85, 55.25]))];
export const G_IN = sm(A([37.42, 55.725], [37.22, 55.64], [37.0, 55.545], [36.86, 55.475], [36.74, 55.45]));      // к линии фронта у Наро-Фоминска
export const G_BH = sm(A([36.74, 55.45], [36.66, 55.462], [36.585, 55.482], [36.511, 55.489]));                   // в тылу: до Головкова
export const G_PE = sm(A([36.511, 55.489], [36.46, 55.5], [36.4, 55.502], [36.352, 55.4965], [36.331, 55.4958]));      // трое — к Петрищеву
export const K_BACK = sm(A([36.322, 55.4985], [36.342, 55.507], [36.385, 55.512], [36.46, 55.502], [36.56, 55.487], [36.68, 55.468]));   // Крайнов — к своим
export const KL_PL = sm(A([36.31, 55.4915], [36.3085, 55.4882], [36.304, 55.4852]));                              // Клубков — в плен
export const Z_LES = sm(A([36.303, 55.4966], [36.2985, 55.4995], [36.2905, 55.5035], [36.2818, 55.5068]));         // Зоя — в лес
export const Z_RET = sm(A([36.2818, 55.5068], [36.2835, 55.504], [36.2868, 55.5022], [36.2896, 55.5009]));       // и обратно, к сараю
export const COUNTER: LL[][] = [sm(A([37.2, 56.45], [36.75, 56.5], [36.3, 56.42], [35.85, 56.25])), sm(A([37.2, 55.85], [36.85, 55.9], [36.5, 55.92], [36.2, 55.85])), sm(A([37.35, 55.2], [37.0, 55.2], [36.75, 55.22], [36.52, 55.24]))];
export const EFR = sm(A([36.74, 55.36], [36.62, 55.27], [36.46, 55.24], [36.32, 55.28], [36.205, 55.328])), A5 = sm(A([36.6, 55.6], [36.42, 55.575], [36.25, 55.55], [36.07, 55.515]));
export const LID = sm(A([36.158, 55.486], [36.185, 55.4895], [36.215, 55.488], [36.245, 55.492], [36.272, 55.4935], [36.288, 55.4952]));    // Лидов: пешком, ночью

// ── города крупным планом: схема кварталов ──
export type Cell = {x: number; y: number; w: number; h: number; k: number; town: number; S: number};
export const TOWNS: {c: LL; rx: number; ry: number; S: number}[] = [{c: CITY.moscow, rx: 7.2, ry: 6.6, S: 0.85}, {c: CITY.naro, rx: 1.3, ry: 1.1, S: 0.3}, {c: CITY.vereya, rx: 0.8, ry: 0.7, S: 0.22}, {c: CITY.mozh, rx: 1.1, ry: 0.9, S: 0.28}, {c: CITY.borovsk, rx: 0.8, ry: 0.7, S: 0.24}, {c: CITY.kubinka, rx: 0.7, ry: 0.5, S: 0.22}, {c: CITY.doroh, rx: 0.6, ry: 0.4, S: 0.2}, {c: CITY.golits, rx: 0.7, ry: 0.5, S: 0.22}, {c: CITY.odint, rx: 0.9, ry: 0.7, S: 0.26}, {c: CITY.podolsk, rx: 1.4, ry: 1.2, S: 0.32}, {c: CITY.zven, rx: 0.7, ry: 0.5, S: 0.22}, {c: CITY.ruza, rx: 0.6, ry: 0.5, S: 0.22}, {c: CITY.golov, rx: 0.32, ry: 0.16, S: 0.09}, {c: CITY.push, rx: 0.3, ry: 0.16, S: 0.09}, {c: CITY.tula, rx: 2.2, ry: 2.0, S: 0.5}, {c: CITY.leningrad, rx: 6, ry: 4.5, S: 0.9}];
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

// ═══ Петрищево крупным планом: схема, не план деревни. Дома вдоль улицы, лес вокруг, окраина с сараем ═══
const PE = project(CITY.petr[0], CITY.petr[1]);
export const VIL = {x: PE[0], y: PE[1]};
export type House = {x: number; y: number; k: number; f?: number};
// f — номер пожара: 1–3 — дома в ночь на 27 ноября
export const HOUSES: House[] = [[-1.18, -0.2], [-0.92, 0.17], [-0.7, -0.2, 1], [-0.44, 0.19], [-0.22, -0.18], [0.02, 0.2, 2], [0.24, -0.18], [0.46, 0.18], [0.68, -0.17, 3], [0.9, 0.19], [1.14, -0.15]].map(([x, y, f], i) => ({x: PE[0] + x, y: PE[1] + y, k: 1.12 + 0.2 * ((i * 37) % 10) / 10, f}));
export const BARN: LL = [36.2961, 55.5012], BARN_P = project(BARN[0], BARN[1]);
export const STREET: [number, number][] = [[-1.7, 0.03], [-1.2, 0.0], [-0.5, 0.03], [0.2, 0.0], [0.9, 0.03], [1.6, -0.02]].map(([x, y]) => [PE[0] + x, PE[1] + y]);
// лес: ёлки вокруг деревни, просеки вдоль дорог и маршрутов
const RT = [G_PE, G_BH, LID, K_BACK.slice(0, 6), Z_LES, Z_RET, KL_PL, HWY].map(p => p.map(q => project(q[0], q[1])));
const segD = (x: number, y: number, P: [number, number][]) => { let b = 1e9; for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], dx = bx - ax, dy = by - ay, u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); b = Math.min(b, Math.hypot(ax + dx * u - x, ay + dy * u - y)); } return b; };
const hs = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
export type Tree = {x: number; y: number; h: number; c: number};
export const TREES: Tree[] = (() => { const o: Tree[] = [], GX = 0.24, x0 = PE[0] - 9.2, y0 = PE[1] - 9.4; let id = 0;
  for (let j = 0; j < 78; j++) for (let i = 0; i < 92; i++) { id++; const x = x0 + (i + 0.5 * (j % 2) + 0.55 * (hs(id, 1) - 0.5)) * GX, y = y0 + (j + 0.5 * (hs(id, 2) - 0.5)) * GX, dx = (x - PE[0]) / 1.95, dy = (y - PE[1]) / 0.72, near = dx * dx + dy * dy;
    if (near < 1) continue;
    // поля: лес пятнами, у деревни гуще
    const n = Math.sin(x * 1.7 + 0.6 * Math.sin(y * 2.3)) + Math.sin(y * 2.1 + 1.3 * Math.sin(x * 0.9 + 2)); const ed = Math.max(0, (Math.abs(y - PE[1]) - 3.6) / 5.8) + Math.max(0, (Math.abs(x - PE[0] - 1.8) - 6.4) / 4.6); if (n < (near < 7 ? -0.75 : 0.0) + 2.0 * ed + 0.9 * ed * (hs(id, 6) - 0.5)) continue;
    if (RT.some((P, k) => segD(x, y, P) < (k === 7 ? 0.2 : 0.13))) continue; if (Math.hypot(x - BARN_P[0], y - BARN_P[1]) < 0.26) continue;
    o.push({x, y, h: 0.24 + 0.14 * hs(id, 3), c: Math.floor(hs(id, 4) * 3)}); } return o; })();
