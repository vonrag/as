import {PHOTOS} from './theme';
import words from './audio-words.json';
import {project, CITY, MAP_W, LL, WAR, WAR_M, COL_IN, EAST, PODW, FWD, BYPASS, PUSH, BREAKIN, REAR, ATT, TO_NARA, RES, NARA_L, DOT_LL} from './geo';

// ── привязка ко времени слов диктора: tw('слово слово', n) — начало n-го вхождения фразы; tw(..., 'e') — конец ──
type Wd = {w: string; s: number; e: number};
const WORDS = words as Wd[];
const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/[^а-яa-z0-9]/g, '');
const NW = WORDS.map(w => norm(w.w));
export function tw(phrase: string, nth = 0, edge: 's' | 'e' = 's'): number {
  const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
  let seen = 0;
  for (let i = 0; i + toks.length <= NW.length; i++) {
    if (toks.every((t, k) => NW[i + k] === t)) {
      if (seen === nth) return edge === 's' ? WORDS[i].s : WORDS[i + toks.length - 1].e;
      seen++;
    }
  }
  throw new Error('нет фразы в озвучке: ' + phrase + ' #' + nth);
}
export const LAST_E = WORDS[WORDS.length - 1].e;
const END = LAST_E + 6;

export type Cam = {t: number; at: [number, number]; z: number};
const BASE_S = 1080 / MAP_W;

const sm3 = (p: LL[]): LL[] => { let P = p; for (let k = 0; k < 2; k++) { const Q: LL[] = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; Q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } Q.push(P[P.length - 1]); P = Q; } return P; };
// ── опорные моменты ──
export const T_Q = tw('Как три'), T_5 = tw('Пятое октября'), T_YU = tw('Немцы берут'), T_WAR = tw('По Варшавскому'), T_200 = tw('двести танков'), T_20K = tw('двадцать тысяч'), T_KM = tw('До Москвы'), T_NET = tw('а войск'), T_POD = tw('В тот'), T_TRV = tw('поднимают'), T_PEH = tw('пехотное'), T_ART = tw('артиллерийское'), T_AGE = tw('Курсантам по'), T_ZAD = tw('Задача'), T_RUBI = tw('занять рубеж'), T_57 = tw('пять-семь');
export const T_PER = tw('Первыми'), T_250 = tw('двести пятьдесят'), T_2P = tw('двумя пушками'), T_NOCH = tw('Ночью они'), T_STAR = tw('капитана Старчака'), T_UTR = tw('Утром шестого'), T_ATT = tw('вместе идут'), T_OTB = tw('и отбрасывают'), T_POT = tw('Потом несколько'), T_MOST = tw('и взрывают'), T_8 = tw('К восьмому'), T_20 = tw('двадцать человек'), T_VR = tw('Но время'), T_GL = tw('главные силы');
export const T_RUB = tw('Рубеж не'), T_DOTY = tw('Доты стоят'), T_DV = tw('без дверей'), T_SCH = tw('и броневых'), T_OR = tw('Орудия в'), T_RYA = tw('Рядом занимают'), T_ZEN = tw('зенитчики'), T_312 = tw('триста двенадцатая'), T_11 = tw('Одиннадцатого'), T_BOM = tw('Бьют бомбардировщики'), T_TYA = tw('и тяжёлые'), T_TIP = tw('за ними'), T_OTBI = tw('Атаку отбивают'), T_NSL = tw('На следующий');
export const T_13 = tw('Тринадцатого'), T_OBH = tw('обходят Ильинское'), T_VYH = tw('и выходят'), T_SPI = tw('за спиной'), T_15 = tw('Пятнадцать танков'), T_FL = tw('На головной'), T_FLAG = tw('красный флаг'), T_POK = tw('Их принимают'), T_OBM = tw('Но обман'), T_RAS = tw('раскрыт'), T_ZP = tw('Зенитки'), T_BORT = tw('бьют колонне'), T_UY = tw('Уйти'), T_ODN = tw('одному танку'), T_2D = tw('Через два'), T_5OR = tw('пять орудий'), T_16 = tw('Шестнадцатого'), T_PRR = tw('прорывают');
export const T_SM = tw('Генерал Смирнов'), T_12D = tw('идёт двенадцатый'), T_LP = tw('люди падают'), T_SER = tw('Но у'), T_DOT = tw('держит дот'), T_ALE = tw('лейтенанта'), T_SAR = tw('Снаружи'), T_BYU = tw('По нему'), T_ZAM = tw('он замолкает'), T_STR = tw('и стреляет'), T_VEC = tw('К вечеру'), T_GRA = tw('и забрасывают'), T_OST = tw('Остатки училищ'), T_20O = tw('Двадцатого октября'), T_NARA = tw('к реке'), T_CH = tw('Точного числа'), T_25 = tw('Чаще всего'), T_2T = tw('две с'), T_OT = tw('От курсантов'), T_ON = tw('Они дали'), T_2N = tw('почти две', 1);
export const FIN_T = tw('За это') - 0.05, FIN2_T = tw('и на реке') - 0.05, FIN3_T = tw('остановили') + 0.1;

// ── камера (центр кадра — y 1000: сверху место под виджеты) ──
const c_ = (t: number, at: LL, z: number): Cam => ({t, at, z});
const IL: LL = [36.19, 54.985];
const CAM_RAW: Cam[] = [
  c_(0, [36.45, 55.43], 5.0), c_(T_5 - 0.7, [36.42, 55.41], 5.3), c_(T_YU - 0.2, [35.3, 54.8], 23), c_(T_WAR - 0.1, [35.27, 54.775], 27), c_(T_WAR + 1.6, [35.3, 54.8], 14.5), c_(T_KM - 0.2, [35.4, 54.84], 15.5), c_(T_KM + 1.7, [36.42, 55.34], 5.6), c_(T_POD - 0.1, [36.45, 55.34], 5.75),
  c_(T_TRV + 0.5, [37.54, 55.455], 34), c_(T_AGE + 0.6, [37.54, 55.45], 40), c_(T_ZAD - 0.3, [37.5, 55.44], 38), c_(T_RUBI + 1.4, [36.62, 55.2], 10.5), c_(T_PER - 0.2, [36.55, 55.18], 11.2), c_(T_250 + 0.2, [36.75, 55.2], 12.5), c_(T_NOCH - 0.3, [36.2, 55.08], 13),
  c_(T_NOCH + 1.7, [35.56, 54.86], 27), c_(T_UTR - 0.2, [35.52, 54.85], 30), c_(T_ATT + 0.2, [35.4, 54.825], 38), c_(T_POT - 0.2, [35.345, 54.805], 44), c_(T_POT + 1.7, [35.52, 54.87], 21), c_(T_8 - 0.1, [35.6, 54.9], 20), c_(T_8 + 1.9, [35.78, 54.96], 30), c_(T_VR - 0.2, [35.79, 54.96], 32),
  c_(T_VR + 1.9, [36.27, 55.0], 28), c_(T_RUB - 0.1, [36.25, 54.995], 32), c_(T_RUB + 1.6, [36.196, 54.985], 100), c_(T_OR - 0.2, [36.19, 54.983], 114), c_(T_RYA - 0.1, [36.192, 54.983], 110), c_(T_RYA + 1.6, [36.205, 54.988], 82), c_(T_11 - 0.2, [36.205, 54.988], 86),
  c_(T_11 + 1.6, [36.182, 54.982], 92), c_(T_OTBI, [36.178, 54.980], 106), c_(T_NSL - 0.1, [36.18, 54.980], 102), c_(T_13 - 0.2, [36.192, 54.978], 90), c_(T_13 + 1.6, [36.228, 54.980], 72), c_(T_15 - 0.2, [36.236, 54.983], 78), c_(T_15 + 1.7, [36.236, 54.994], 112), c_(T_OBM - 0.2, [36.224, 54.991], 124),
  c_(T_ZP + 0.4, [36.216, 54.990], 138), c_(T_2D - 0.2, [36.224, 54.990], 126), c_(T_2D + 1.8, [36.187, 54.985], 88), c_(T_16 - 0.1, [36.187, 54.984], 92), c_(T_PRR + 0.6, [36.195, 54.984], 100), c_(T_SER - 0.3, [36.2, 54.984], 108), c_(T_SER + 1.9, [36.197, 54.9815], 210), c_(T_VEC - 0.1, [36.1965, 54.981], 250), c_(T_GRA + 0.6, [36.1965, 54.981], 275), c_(T_OST - 0.3, [36.1975, 54.981], 255),
  c_(T_OST + 2.3, [36.5, 55.09], 17), c_(T_20O - 0.1, [36.56, 55.17], 15.5), c_(T_CH - 0.3, [36.75, 55.17], 13), c_(T_CH + 1.8, [36.3, 55.05], 15), c_(T_OT - 0.2, [36.28, 55.03], 16.5), c_(T_OT + 1.8, [36.55, 55.36], 6.6), c_(FIN_T - 0.2, [36.6, 55.38], 6.3), c_(FIN_T + 1.8, [36.85, 55.42], 5.8), c_(END, [36.83, 55.41], 6.3),
];
const ZOOM_RATE = 1.45, PAN_RATE = 360, MIN_GAP = 0.15;
function retime(src: Cam[]): Cam[] {
  const out: Cam[] = src.map(c => ({...c}));
  for (let i = out.length - 1; i >= 1; i--) {
    const a = out[i - 1], b = out[i];
    const pa = project(a.at[0], a.at[1]), pb = project(b.at[0], b.at[1]);
    const dz = Math.abs(Math.log(b.z / a.z));
    const pan = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) * BASE_S * Math.min(a.z, b.z);
    const need = Math.max(dz / ZOOM_RATE, Math.min(pan, 900) / PAN_RATE);
    if (b.t - a.t < need) {
      a.t = Math.max(0, b.t - need);
      for (let j = i - 2; j >= 0; j--) { if (out[j].t > out[j + 1].t - MIN_GAP) out[j].t = Math.max(0, out[j + 1].t - MIN_GAP); else break; }
    }
  }
  return out;
}
export const CAM: Cam[] = retime(CAM_RAW);
// ── фронт: фаза → фаза; в хуке 12 дней пролетают за 5 секунд и отматываются назад ──
const ph = (t: number, f: number) => ({t, f});
export type TLs = {t: number; f: number}[];
export const smo = (tl: TLs, t: number) => { let i = 0; while (i < tl.length - 1 && tl[i + 1].t <= t) i++; const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)], u = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))); return a.f + (b.f - a.f) * u * u * (3 - 2 * u); };
export const HOOK_E = T_5 - 0.75;
export const hookU = (t: number) => Math.min(1, Math.max(0, (t + 0.3) / (HOOK_E + 0.3)));
export const hookDay = (t: number) => Math.min(12, 1 + Math.floor(12 * hookU(t) * 0.999));
export const FRONT_TL: TLs = [ph(-0.6, 0), ph(0.55, 1), ph(1.5, 3), ph(2.4, 4), ph(3.0, 4), ph(3.5, 5), ph(4.0, 4), ph(4.5, 5), ph(HOOK_E, 4), ph(T_5 + 0.35, 0), ph(T_YU + 0.1, 0), ph(T_YU + 1.5, 1), ph(T_OTB - 0.1, 1), ph(tw('за реку', 0, 'e') + 0.4, 2), ph(T_POT + 0.5, 2), ph(T_8 + 1.3, 3), ph(T_GL + 0.4, 3), ph(T_RUB + 0.4, 4), ph(T_TIP, 4), ph(tw('и пехота', 0, 'e'), 5), ph(tw('отбивают') + 0.1, 5), ph(tw('отбивают', 0, 'e') + 0.35, 4),
  ph(tw('всё повторяется'), 4), ph(tw('всё повторяется', 0, 'e'), 5), ph(T_OBH + 0.2, 5), ph(T_SPI + 0.2, 6), ph(T_UY, 6), ph(T_2D + 0.9, 7), ph(T_PRR - 0.1, 7), ph(tw('прорывают рубеж', 0, 'e') + 0.6, 8), ph(T_GRA + 0.5, 8), ph(T_OST + 0.9, 9), ph(T_OST + 1.7, 9), ph(T_20O + 0.4, 10), ph(T_CH - 0.1, 10), ph(T_CH + 1.3, 4), ph(T_OT + 0.2, 4), ph(T_OT + 1.6, 10), ph(FIN_T + 0.4, 10), ph(FIN2_T + 0.3, 11), ph(9999, 11)];
export type FS = {a: number; b: number; u: number};
export const frontAt = (t: number): FS => { let i = 0; while (i < FRONT_TL.length - 1 && FRONT_TL[i + 1].t <= t) i++; const A = FRONT_TL[i], B = FRONT_TL[Math.min(i + 1, FRONT_TL.length - 1)], v = B.t === A.t ? 0 : Math.min(1, Math.max(0, (t - A.t) / (B.t - A.t))); return {a: A.f, b: B.f, u: v * v * (3 - 2 * v)}; };

// ── плашка даты; в начале дни бегут от 5 до 16 октября ──
const PILL: [number, string, string, string][] = [
  [T_5 - 0.05, '5 ОКТЯБРЯ', '1941', 'ЮХНОВ'], [T_POD - 0.05, '5 ОКТЯБРЯ', '1941', 'ПОДОЛЬСК'], [T_NOCH - 0.05, '5 ОКТЯБРЯ', '1941', 'НОЧЬ'], [T_UTR - 0.05, '6 ОКТЯБРЯ', '1941', 'УТРО'], [T_POT - 0.05, '7 ОКТЯБРЯ', '1941', 'ОТХОД'], [T_8 - 0.05, '8 ОКТЯБРЯ', '1941', 'ОТХОД'],
  [T_RUB - 0.05, '10 ОКТЯБРЯ', '1941', 'РУБЕЖ'], [T_11 - 0.05, '11 ОКТЯБРЯ', '1941', 'ШТУРМ'], [T_NSL - 0.05, '12 ОКТЯБРЯ', '1941', 'ШТУРМ'], [T_13 - 0.05, '13 ОКТЯБРЯ', '1941', 'ОБХОД'], [T_15 - 0.05, '13 ОКТЯБРЯ', '1941', 'ТАНКИ'], [T_2D - 0.05, '15 ОКТЯБРЯ', '1941', 'РУБЕЖ'], [T_16 - 0.05, '16 ОКТЯБРЯ', '1941', 'ПРОРЫВ'], [T_SER - 0.05, '16 ОКТЯБРЯ', '1941', 'ДОТ'],
  [T_OST - 0.05, '17 – 19 ОКТЯБРЯ', '1941', 'БОИ'], [T_20O - 0.05, '20 ОКТЯБРЯ', '1941', 'ОТХОД'], [T_CH - 0.05, 'ОКТЯБРЬ', '1941', 'ЦЕНА'], [T_OT - 0.05, 'ОКТЯБРЬ', '1941', 'ИТОГ'],
];
export function dateAt(t: number) {
  if (t < T_5 - 0.35) { const d = hookDay(t); return {text: `${d + 4} ОКТЯБРЯ`, year: '1941', tag: 'ДЕНЬ ' + d}; }
  let v = PILL[0]; for (const p of PILL) if (t >= p[0]) v = p; return {text: v[1], year: v[2], tag: v[3]};
}

// ── состояние мира ──
export const NIGHT_TL: TLs = [ph(0, 0), ph(T_NOCH - 0.7, 0), ph(T_NOCH + 0.5, 0.95), ph(T_UTR - 0.4, 0.9), ph(T_UTR + 1.5, 0), ph(T_VEC - 0.2, 0), ph(T_GRA, 0.55), ph(T_OST - 0.1, 0.6), ph(T_OST + 1.4, 0), ph(T_CH - 0.2, 0), ph(T_CH + 1.2, 0.8), ph(T_OT - 0.2, 0.75), ph(T_OT + 1.2, 0), ph(9999, 0)];
export const SNOW_TL: TLs = [ph(0, 0), ph(9999, 0)];
export const RAIN_TL: TLs = [ph(0, 0), ph(T_POT - 0.2, 0), ph(T_POT + 1.0, 0.5), ph(T_VR - 0.6, 0.5), ph(T_VR + 0.5, 0), ph(T_OST - 0.1, 0), ph(T_OST + 1.0, 0.5), ph(T_CH - 0.4, 0.5), ph(T_CH + 0.6, 0), ph(9999, 0)];
// рубеж: окопы и доты; когда виден
export const DEF_ON: [number, number] = [T_GL + 0.2, T_OST + 0.8];
export const PILL_T0 = T_DOTY - 0.1, PILL_DEAD = T_PRR + 0.5;

export type Ring = {from: number; to: number; pts: LL[]; dur: number; color: string; fill?: boolean; dash?: boolean};
const circ = (c: LL, r: number, n = 48, k = 1.73): LL[] => Array.from({length: n + 1}, (_, i) => [c[0] + r * k * Math.cos(-1.57 + i * 2 * Math.PI / n), c[1] - r * Math.sin(-1.57 + i * 2 * Math.PI / n)] as LL);
export const RINGS: Ring[] = [
  {from: T_TRV - 0.1, to: T_AGE + 0.2, pts: circ(CITY.podolsk, 0.045), dur: 0.7, color: '#FFC531', dash: true}, {from: T_RUBI + 1.2, to: T_250, pts: circ([36.175, 54.975], 0.05), dur: 0.7, color: '#FFC531', fill: true}, {from: T_SPI, to: T_15 + 0.5, pts: circ([36.29, 54.989], 0.0085), dur: 0.5, color: '#FF5A4D', fill: true},
  {from: T_DOT - 0.05, to: T_SAR + 0.4, pts: circ(DOT_LL, 0.0024), dur: 0.6, color: '#FFC531', dash: true}, {from: T_CH + 1.2, to: T_OT + 0.2, pts: circ([36.2, 54.98], 0.05), dur: 0.9, color: '#FF5A4D', dash: true},
];
// ── разрывы: сколько в секунду и где ──
export type Fire = {from: number; to: number; r: number; c: LL; d: [number, number]; water?: boolean; k?: number};
export const FIRES: Fire[] = [
  {from: 0.0, to: 1.0, r: 12, c: [35.2, 54.76], d: [0.18, 0.08]}, {from: 0.7, to: 2.2, r: 14, c: [35.65, 54.9], d: [0.25, 0.08]}, {from: 2.2, to: T_5 - 0.5, r: 24, c: [36.17, 54.985], d: [0.09, 0.07]},
  {from: T_YU - 0.1, to: T_WAR, r: 13, c: [35.22, 54.745], d: [0.05, 0.022]}, {from: T_ATT, to: T_POT + 0.4, r: 17, c: [35.36, 54.785], d: [0.07, 0.022]}, {from: T_POT + 0.6, to: T_8 + 0.6, r: 11, c: [35.58, 54.875], d: [0.13, 0.04]}, {from: T_8 + 1.4, to: T_VR, r: 8, c: [35.78, 54.94], d: [0.04, 0.018]},
  {from: T_11 + 0.7, to: T_BOM + 0.2, r: 10, c: [36.17, 54.984], d: [0.014, 0.018]}, {from: T_BOM, to: T_TIP + 0.3, r: 32, c: [36.176, 54.980], d: [0.013, 0.02]}, {from: T_TIP, to: T_OTBI + 1.4, r: 17, c: [36.165, 54.976], d: [0.013, 0.013]}, {from: T_NSL + 0.1, to: T_13 + 0.3, r: 26, c: [36.178, 54.974], d: [0.02, 0.022]},
  {from: T_OBH, to: T_15 + 0.2, r: 15, c: [36.235, 54.966], d: [0.035, 0.013]}, {from: T_ZP + 0.1, to: T_ODN + 0.5, r: 9, c: [36.234, 54.9835], d: [0.03, 0.0035], k: 0.75}, {from: T_2D + 0.9, to: T_16, r: 13, c: [36.175, 54.98], d: [0.02, 0.02]}, {from: T_16, to: T_SM + 0.6, r: 27, c: [36.18, 54.978], d: [0.022, 0.016]}, {from: T_SM + 0.6, to: T_SER, r: 10, c: [36.18, 54.98], d: [0.025, 0.016]},
  {from: T_BYU, to: T_STR, r: 13, c: DOT_LL, d: [0.004, 0.0018], k: 0.9}, {from: T_GRA + 0.1, to: T_OST - 0.3, r: 15, c: DOT_LL, d: [0.0022, 0.001], k: 1.1}, {from: T_OST + 0.9, to: T_20O + 0.4, r: 11, c: [36.4, 55.0], d: [0.09, 0.05]}, {from: T_CH + 1.6, to: T_OT, r: 5, c: [36.2, 54.98], d: [0.08, 0.05], k: 0.8}, {from: FIN2_T, to: END, r: 9, c: [36.88, 55.2], d: [0.16, 0.13], k: 0.85},
];
// ── дуги снарядов: откуда → куда ──
export type Arc = {from: number; to: number; a: LL; da: [number, number]; b: LL; db: [number, number]; n: number; ours: boolean};
export const ARCS: Arc[] = [
  {from: T_ATT, to: T_POT - 0.2, a: [35.45, 54.822], da: [0.03, 0.012], b: [35.3, 54.765], db: [0.04, 0.012], n: 5, ours: true}, {from: T_ATT + 0.2, to: T_POT - 0.4, a: [35.27, 54.755], da: [0.03, 0.01], b: [35.42, 54.81], db: [0.04, 0.012], n: 5, ours: false},
  {from: T_TYA - 0.2, to: T_OTBI + 0.3, a: [36.125, 54.972], da: [0.006, 0.012], b: [36.18, 54.98], db: [0.012, 0.016], n: 8, ours: false}, {from: T_TIP, to: T_NSL, a: [36.182, 54.981], da: [0.006, 0.014], b: [36.143, 54.975], db: [0.01, 0.012], n: 8, ours: true}, {from: T_NSL + 0.2, to: T_13 + 0.2, a: [36.13, 54.965], da: [0.01, 0.014], b: [36.185, 54.972], db: [0.02, 0.018], n: 8, ours: false}, {from: T_NSL + 0.4, to: T_13 + 0.2, a: [36.187, 54.98], da: [0.008, 0.012], b: [36.15, 54.968], db: [0.014, 0.014], n: 6, ours: true},
  {from: T_ZP, to: T_ODN + 0.3, a: [36.206, 54.9895], da: [0.008, 0.0016], b: [36.232, 54.9834], db: [0.026, 0.0008], n: 7, ours: true}, {from: T_ZP + 0.2, to: T_ODN + 0.3, a: [36.206, 54.9765], da: [0.008, 0.0014], b: [36.232, 54.9832], db: [0.026, 0.0008], n: 7, ours: true},
  {from: T_16, to: T_SM + 0.4, a: [36.13, 54.973], da: [0.01, 0.012], b: [36.183, 54.978], db: [0.014, 0.012], n: 8, ours: false}, {from: T_BYU - 0.1, to: T_ZAM + 0.2, a: [36.1868, 54.9795], da: [0.0014, 0.0014], b: DOT_LL, db: [0.0008, 0.0004], n: 5, ours: false}, {from: T_STR - 0.05, to: T_VEC + 0.3, a: [36.196, 54.9778], da: [0.0001, 0.0001], b: [36.1874, 54.979], db: [0.001, 0.0012], n: 4, ours: true}, {from: T_ALE, to: T_SAR + 0.8, a: [36.196, 54.9778], da: [0.0001, 0.0001], b: [36.1874, 54.979], db: [0.001, 0.0012], n: 3, ours: true},
];
// ── движущиеся объекты ──
export type Mover = {kind: 'truck' | 'train' | 'tank' | 'plane' | 'foot' | 'cav' | 'aid' | 'car' | 'gtruck'; pts: LL[]; from: number; to: number; n: number; v: number; once?: boolean; k?: number; load?: boolean; gap?: number; enemy?: boolean; f?: (t: number) => number};
const L_ = (...p: LL[]): LL[] => p;
export const MOVERS: Mover[] = [
  {kind: 'tank', pts: WAR_M.filter(p => p[0] < 36.17), from: -0.6, to: HOOK_E + 0.2, n: 4, v: 0.42, once: true, gap: 0.09, k: 1.1, enemy: true}, {kind: 'truck', pts: PODW, from: -0.8, to: HOOK_E + 0.2, n: 5, v: 0.34, once: true, gap: 0.09, k: 1.05, load: true},
  {kind: 'tank', pts: COL_IN, from: T_YU - 0.9, to: T_WAR + 0.6, n: 5, v: 0.42, once: true, gap: 0.12, k: 1.3, enemy: true}, {kind: 'gtruck', pts: WAR.filter(p => p[0] > 34.5 && p[0] < 35.43), from: T_WAR + 0.2, to: T_KM + 0.4, n: 16, v: 0.05, k: 1.15, enemy: true},
  {kind: 'plane', pts: L_([34.6, 54.45], [35.3, 54.8], [36.1, 55.1]), from: T_YU, to: T_KM, n: 3, v: 0.24, k: 1.25, enemy: true}, {kind: 'truck', pts: PODW, from: T_RUBI + 0.4, to: T_250 + 0.1, n: 5, v: 0.12, k: 1.15, load: true}, {kind: 'truck', pts: FWD, from: T_PER + 0.2, to: T_NOCH + 0.4, n: 6, v: 0.16, once: true, gap: 0.045, k: 1.3, load: true},
  {kind: 'truck', pts: WAR.filter(p => p[0] > 35.5 && p[0] < 36.0).slice().reverse(), from: T_NOCH - 0.2, to: T_UTR + 0.2, n: 5, v: 0.32, once: true, gap: 0.12, k: 1.3, load: true}, {kind: 'foot', pts: sm3(L_([35.36, 54.86], [35.42, 54.852], [35.5, 54.852])), from: T_NOCH + 0.8, to: T_UTR + 0.6, n: 4, v: 0.34, once: true, gap: 0.2, k: 1.4},
  ...ATT.map((p, i): Mover => ({kind: 'foot', pts: p, from: T_ATT - 0.3 + i * 0.2, to: T_POT + 0.4, n: 6, v: 0.24, once: true, gap: 0.12, k: 1.45})), {kind: 'tank', pts: L_([35.41, 54.812], [35.33, 54.785], [35.29, 54.768], [35.2, 54.735]), from: T_OTB - 0.4, to: T_POT + 0.5, n: 3, v: 0.27, once: true, gap: 0.18, k: 1.35, enemy: true},
  {kind: 'foot', pts: EAST.filter(p => p[0] > 35.3 && p[0] < 35.9), from: T_POT + 0.8, to: T_8 + 1.6, n: 5, v: 0.17, once: true, gap: 0.07, k: 1.3}, {kind: 'tank', pts: EAST.filter(p => p[0] < 35.8), from: T_POT + 1.0, to: T_VR + 0.4, n: 4, v: 0.13, once: true, gap: 0.09, k: 1.2, enemy: true},
  {kind: 'truck', pts: PODW, from: T_VR + 0.7, to: T_RUB + 1.2, n: 14, v: 0.07, k: 1.25, load: true},
  {kind: 'plane', pts: L_([36.08, 54.955], [36.17, 54.981], [36.27, 55.01]), from: T_BOM - 0.5, to: T_TIP + 0.8, n: 5, v: 0.36, k: 1.5, enemy: true}, {kind: 'plane', pts: L_([36.09, 54.99], [36.17, 54.977], [36.26, 54.966]), from: T_NSL, to: T_13 + 0.4, n: 4, v: 0.36, k: 1.5, enemy: true},
  ...PUSH.map((p, i): Mover => ({kind: 'tank', pts: p, from: T_TIP - 0.2 + i * 0.15, to: T_OTBI + 1.3, n: 4, v: 0.3, once: true, gap: 0.2, k: 1.35, enemy: true})), ...PUSH.map((p, i): Mover => ({kind: 'tank', pts: p, from: T_NSL + 0.2 + i * 0.2, to: T_13 + 0.5, n: 4, v: 0.36, once: true, gap: 0.2, k: 1.35, enemy: true})),
  {kind: 'tank', pts: BYPASS, from: T_OBH - 0.1, to: T_15 + 0.5, n: 7, v: 0.26, once: true, gap: 0.12, k: 1.25, enemy: true}, ...BREAKIN.map((p, i): Mover => ({kind: 'tank', pts: p, from: T_16 + 0.4 + i * 0.3, to: T_SM + 1.6, n: 5, v: 0.28, once: true, gap: 0.17, k: 1.35, enemy: true})),
  ...REAR.map((p, i): Mover => ({kind: 'foot', pts: p, from: T_VEC + 0.2 + i * 0.2, to: T_OST - 0.2, n: 4, v: 0.36, once: true, gap: 0.17, k: 1.5, enemy: true})), ...TO_NARA.map((p, i): Mover => ({kind: 'foot', pts: p, from: T_OST + 1.6 + i * 0.3, to: T_CH + 0.2, n: 5, v: 0.17, once: true, gap: 0.09, k: 1.35})), {kind: 'tank', pts: WAR.filter(p => p[0] > 36.2 && p[0] < 36.68), from: T_20O - 0.2, to: T_CH + 0.4, n: 4, v: 0.22, once: true, gap: 0.12, k: 1.2, enemy: true},
  ...RES.map((p, i): Mover => ({kind: 'train', pts: p, from: FIN_T - 0.1 + i * 0.15, to: END, n: 3, v: 0.13, k: 1.0})), {kind: 'tank', pts: L_([36.4, 55.02], [36.6, 55.1], [36.8, 55.17]), from: FIN2_T - 0.4, to: END, n: 3, v: 0.28, once: true, gap: 0.16, k: 1.15, enemy: true},
];
export type Line = {from: number; to: number; pts: LL[]; kind: 'rail' | 'road' | 'hwy' | 'wire'; dur: number};
export const LINES: Line[] = [{from: -1, to: T_WAR + 0.4, pts: WAR, kind: 'hwy', dur: 0.4}, {from: T_WAR - 0.1, to: END, pts: WAR, kind: 'hwy', dur: 1.2}, {from: T_TRV + 0.1, to: T_ZAD + 0.6, pts: L_([37.62, 55.72], [37.6, 55.52], [37.546, 55.431]), kind: 'wire', dur: 0.8}, ...RES.map((p, i): Line => ({from: FIN_T - 0.2 + i * 0.12, to: END, pts: p, kind: 'rail', dur: 1.2}))];

// подписи на карте (постоянного размера)
const BL = '#A9D0FF';
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number; hide?: [number, number][]; col?: string}[] = [
  {t: 'УГРА', at: [35.36, 54.757], z: [24, 60], sz: 28, col: BL}, {t: 'ИЗВЕРЬ', at: [35.6, 54.835], z: [18, 34], sz: 22, col: BL, hide: [[T_NOCH - 1, T_POT]]}, {t: 'ШАНЯ', at: [35.745, 54.985], z: [18, 60], sz: 22, col: BL, hide: [[T_VR + 0.4, T_RUB]]}, {t: 'ЛУЖА', at: [36.158, 55.012], z: [60, 300], sz: 28, col: BL}, {t: 'ВЫПРЕЙКА', at: [36.176, 54.9545], z: [60, 160], sz: 26, col: BL, hide: [[T_OBH - 1, T_15]]}, {t: 'НАРА', at: [36.985, 55.262], z: [6.8, 22], sz: 26, col: BL, hide: [[0, T_OST]]}, {t: 'ПАХРА', at: [37.42, 55.447], z: [28, 60], sz: 24, col: BL},
];
export type Ruler = {from: number; to: number; a: LL; b: LL; label: string; left?: boolean};
export const RULERS: Ruler[] = [{from: T_KM + 0.5, to: T_POD - 0.1, a: [35.38, 54.53], b: [37.78, 55.45], label: '200 КМ'}, {from: T_SPI + 0.2, to: T_15 + 0.3, a: [36.166, 54.9855], b: [36.289, 54.9995], label: '8 КМ'}];
// плашки частей на карте
export type Chip = {n: string; at: LL | ((t: number) => LL); from: number; to: number; ours: boolean};
export const CHIPS: Chip[] = [
  {n: '57-й МОТОКОРПУС', at: [35.13, 54.665], from: T_WAR + 1.4, to: T_KM + 0.1, ours: false}, {n: 'КУРСАНТЫ', at: [35.7, 54.925], from: T_NOCH + 0.8, to: T_UTR + 0.2, ours: true}, {n: 'ДЕСАНТНИКИ', at: [35.45, 54.83], from: T_STAR - 0.6, to: T_UTR + 0.2, ours: true}, {n: 'КУРСАНТЫ И ДЕСАНТНИКИ', at: [35.5, 54.862], from: T_ATT, to: T_POT + 0.2, ours: true},
  {n: 'ПОДОЛЬСКИЕ УЧИЛИЩА', at: [36.31, 55.032], from: T_GL - 0.05, to: T_RUB + 0.5, ours: true}, {n: 'ДОТЫ', at: [36.202, 54.9945], from: T_DOTY + 0.5, to: T_RYA, ours: true}, {n: 'ЗЕНИТЧИКИ', at: [36.222, 54.9885], from: T_ZEN - 0.05, to: T_11 + 0.2, ours: true}, {n: '312-я ДИВИЗИЯ', at: [36.255, 54.974], from: T_312 - 0.05, to: T_11 + 0.2, ours: true},
  {n: '15 ТАНКОВ', at: [36.262, 54.9785], from: T_15 + 0.5, to: T_OBM, ours: false}, {n: 'ЗЕНИТКИ', at: [36.206, 54.9925], from: T_ZP, to: T_2D, ours: true}, {n: 'ПУШКИ', at: [36.206, 54.9735], from: T_ZP + 0.5, to: T_2D, ours: true}, {n: 'ДОТ АЛЁШКИНА', at: [36.1965, 54.9719], from: T_ALE - 0.05, to: T_VEC + 0.4, ours: true}, {n: 'РЕЗЕРВЫ', at: [37.6, 55.24], from: FIN_T + 1.0, to: END, ours: true},
];

export type WK = 'hook' | 'corps' | 'schools' | 'age' | 'task' | 'forward' | 'bridges' | 'twenty' | 'pillbox' | 'allies' | 'assault' | 'flank' | 'flag' | 'ambush' | 'guns5' | 'report' | 'barn' | 'loss' | 'compare' | 'gen';
export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number; under?: boolean}
  | {k: 'title'; from: number; to: number; a: string; b: string; y?: number}
  | {k: 'gen'; from: number; to: number; y: number; p: string; name: string; rank: string; lines: {t: string; at: number; col?: string}[]}
  | {k: Exclude<WK, 'gen'>; from: number; to: number; y: number};
const RED = '#FF5A4D', YL = '#FFC531';
const Y = 470;
const st = (from: number, to: number, text: string, color: string, o: {rot?: number; size?: number; y?: number} = {}): Call => ({k: 'stamp', from, to, text, color, y: Y, rot: -3, size: 70, ...o});
const ti = (from: number, to: number, a: string, b: string): Call => ({k: 'title', from, to, a, b, y: 430});
const wg = (k: Exclude<WK, 'gen'>, from: number, to: number, y = 430): Call => ({k, from, to, y});
const gen = (from: number, to: number, p: string, name: string, rank: string, lines: {t: string; at: number; col?: string}[]): Call => ({k: 'gen', from, to, y: 430, p, name, rank, lines});
const P_ = PHOTOS;
const CALLS_RAW: Call[] = [
  wg('hook', -0.6, T_5 - 0.2), ti(T_5 - 0.05, T_YU - 0.1, '5 ОКТЯБРЯ', 'СОРОК ПЕРВОГО'), st(T_YU - 0.02, T_WAR - 0.1, 'НЕМЦЫ БЕРУТ ЮХНОВ', RED, {rot: 3, size: 72}), wg('corps', T_WAR - 0.05, T_KM - 0.1), {k: 'counter', from: T_KM - 0.05, to: T_NET - 0.1, n: 200, text: 'КИЛОМЕТРОВ ДО МОСКВЫ', y: 430}, st(T_NET - 0.02, T_POD - 0.1, 'ДОРОГА ПОЧТИ ПУСТА', RED, {rot: 3, size: 72}),
  wg('schools', T_POD - 0.03, T_AGE - 0.1), ...(P_.cadets ? [] : [wg('age', T_AGE - 0.05, T_ZAD - 0.1)]), wg('task', T_ZAD - 0.05, T_PER - 0.1), wg('forward', T_PER - 0.05, T_NOCH - 0.1), gen(T_NOCH - 0.05, T_UTR - 0.1, 'starchak', 'СТАРЧАК', 'КАПИТАН', [{t: 'ДЕСАНТНИКИ', at: tw('десантников')}, {t: 'ДЕРЖАТ ДОРОГУ', at: T_STAR, col: YL}, {t: 'У ЮХНОВА', at: tw('Старчака'), col: YL}]),
  ti(T_UTR - 0.05, T_OTB - 0.12, '6 ОКТЯБРЯ', 'ВМЕСТЕ В АТАКУ'), st(T_OTB - 0.02, T_POT - 0.1, 'ОТБРОСИЛИ ЗА УГРУ', YL, {rot: -3, size: 74}), wg('bridges', T_POT - 0.05, T_8 - 0.1), wg('twenty', T_8 - 0.05, T_VR - 0.1), st(T_VR - 0.02, T_GL - 0.1, 'ВРЕМЯ ВЫИГРАНО', YL, {rot: 3, size: 82}), ti(T_GL - 0.05, T_RUB - 0.1, 'ГЛАВНЫЕ СИЛЫ', 'УЖЕ У ИЛЬИНСКОГО'),
  ...(P_.pillbox ? [] : [ti(T_RUB - 0.05, T_DOTY - 0.12, 'РУБЕЖ', 'НЕ ДОСТРОЕН')]), wg('pillbox', (P_.pillbox ? T_DV : T_DOTY) - 0.05, T_RYA - 0.1), wg('allies', (P_.flak ? T_312 : T_RYA) - 0.05, T_11 - 0.1), ti(T_11 - 0.05, T_BOM - 0.1, '11 ОКТЯБРЯ', 'НАЧИНАЕТСЯ ШТУРМ'), wg('assault', T_BOM - 0.05, T_OTBI - 0.1), st(T_OTBI - 0.02, T_NSL - 0.1, 'АТАКУ ОТБИЛИ', YL, {rot: -3, size: 86}), ti(T_NSL - 0.05, T_13 - 0.1, '12 ОКТЯБРЯ', 'ВСЁ ПОВТОРЯЕТСЯ'),
  wg('flank', T_13 - 0.05, T_15 - 0.1), wg('flag', T_15 - 0.05, T_OBM - 0.1), st(T_OBM - 0.02, T_ZP - 0.1, 'ОБМАН РАСКРЫТ', RED, {rot: 3, size: 86}), wg('ambush', (P_.tanks ? T_BORT + 1.5 : T_ZP) - 0.05, T_2D - 0.1), wg('guns5', T_2D - 0.05, T_16 - 0.1), ti(T_16 - 0.05, T_PRR - 0.12, '16 ОКТЯБРЯ', 'НОВЫЙ УДАР'), st(T_PRR - 0.02, T_SM - 0.1, 'РУБЕЖ ПРОРВАН', RED, {rot: 3, size: 86}), wg('report', T_SM - 0.05, T_SER - 0.1),
  gen(T_SER - 0.05, T_SAR - 0.1, 'aleshkin', 'АЛЁШКИН', 'ЛЕЙТЕНАНТ', [{t: 'ДЕРЕВНЯ СЕРГЕЕВКА', at: tw('Сергеевка')}, {t: 'ДОТ НА ШОССЕ', at: T_DOT, col: YL}, {t: 'ЕЩЁ ДЕРЖИТСЯ', at: T_ALE, col: YL}]), wg('barn', T_SAR - 0.05, T_VEC - 0.1), st(T_VEC - 0.02, T_GRA - 0.1, 'ОБОШЛИ С ТЫЛА', RED, {rot: 3, size: 82}), st(T_GRA - 0.02, T_OST - 0.1, 'ЗАБРОСАЛИ ГРАНАТАМИ', RED, {rot: -3, size: 70}),
  ti(T_OST - 0.05, T_20O - 0.1, 'ОСТАТКИ УЧИЛИЩ', 'ЕЩЁ ДЕРУТСЯ'), ti(T_20O - 0.05, T_CH - 0.1, '20 ОКТЯБРЯ', 'ОТХОД К НАРЕ'), ...(P_.memorial ? [] : [st(T_CH - 0.02, T_25 - 0.1, 'ТОЧНОГО ЧИСЛА НЕТ', RED, {rot: 3, size: 74})]), wg('loss', T_25 - 0.05, T_OT - 0.1), wg('compare', T_OT - 0.05, FIN_T - 0.1),
];

// ── стрелки ──
export type Path = {from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string; x?: boolean; tl?: TLs; f?: (t: number) => number};
const GRY = '#C3CAD6', OUR = '#FF6A5A', YEL = '#FFC531';
const P = (from: number, to: number, pts: LL[], color: string, dur: number, w = 15, o: Partial<Path> = {}): Path => ({from, to, pts, color, dur, arrow: true, w, ...o});
export const PATHS: Path[] = [
  P(-0.4, HOOK_E, WAR.filter(p => p[0] > 34.9 && p[0] < 36.14), GRY, 2.7, 22), P(1.0, HOOK_E, PODW, OUR, 1.5, 15), P(T_YU - 0.3, T_WAR + 0.4, COL_IN, GRY, 1.4, 22), P(T_WAR + 1.5, T_KM + 0.4, WAR.filter(p => p[0] > 35.24 && p[0] < 35.62), GRY, 1.8, 17, {dash: '24 14'}), P(T_KM + 0.8, T_POD - 0.1, WAR_M.filter(p => p[0] < 37.62), GRY, 2.0, 14, {dash: '24 14'}),
  P(T_RUBI - 0.1, T_PER + 0.2, PODW, OUR, 1.7, 16), P(T_PER + 0.1, T_NOCH + 0.2, FWD, OUR, 2.6, 13, {dash: '22 13'}), ...ATT.map((p, i) => P(T_ATT - 0.2 + i * 0.2, T_POT + 0.2, p, OUR, 2.0, 22)), P(T_VR + 0.6, T_RUB + 0.2, PODW.filter(p => p[0] < 36.6), OUR, 1.5, 17),
  ...PUSH.map((p, i) => P(T_TIP - 0.1 + i * 0.2, T_OTBI + 1.0, p, GRY, 1.4, 22, {x: true})), ...PUSH.map((p, i) => P(T_NSL + 0.2 + i * 0.2, T_13 + 0.2, p, GRY, 1.3, 22)), P(T_OBH - 0.05, T_15 + 0.4, BYPASS, GRY, T_SPI - T_OBH + 0.1, 24), ...BREAKIN.map((p, i) => P(T_16 + 0.5 + i * 0.3, T_SM + 1.8, p, GRY, 1.6, 24)), ...REAR.map((p, i) => P(T_VEC + 0.1 + i * 0.25, T_OST - 0.1, p, GRY, 1.7, 20)),
  ...TO_NARA.map((p, i) => P(T_20O + 0.1 + i * 0.25, T_CH + 0.2, p, OUR, 2.0, 17, {dash: '24 14'})), P(FIN2_T - 0.2, END, NARA_L, YEL, 1.4, 11, {arrow: false, dash: '20 12'}), ...RES.map((p, i) => P(FIN_T + 0.2 + i * 0.2, END, p, OUR, 2.2, 16)), P(FIN2_T - 0.5, END, sm3(L_([36.35, 55.01], [36.55, 55.08], [36.78, 55.16])), GRY, 1.4, 20, {x: true}),
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'; below?: boolean};
const WH = '#FFFFFF', AMB = '#FFC531', GR = '#C9CED8';
export const MARKERS: Marker[] = [
  {from: 0.05, to: T_5 + 0.2, at: CITY.moscow, label: 'МОСКВА', color: AMB, side: 'left'}, {from: 0.05, to: T_5, at: CITY.podolsk, label: 'ПОДОЛЬСК', color: WH, side: 'left'}, {from: 0.3, to: T_5, at: CITY.ilin, label: 'ИЛЬИНСКОЕ', color: AMB, below: true}, 
  {from: 0.05, to: T_POD + 0.3, at: CITY.yukhnov, label: 'ЮХНОВ', color: AMB, side: 'left'}, {from: T_KM + 1.0, to: T_TRV + 0.4, at: CITY.moscow, label: 'МОСКВА', color: AMB, side: 'left'}, {from: T_KM + 1.0, to: T_TRV + 0.2, at: CITY.maloyar, label: 'МАЛОЯРОСЛАВЕЦ', color: GR, below: true}, 
  {from: T_POD + 0.5, to: T_NOCH - 0.2, at: CITY.podolsk, label: 'ПОДОЛЬСК', color: AMB, below: true}, {from: T_RUBI + 1.0, to: T_NOCH + 0.3, at: CITY.ilin, label: 'ИЛЬИНСКОЕ', color: AMB, below: true}, {from: T_RUBI + 1.1, to: T_NOCH - 0.3, at: CITY.maloyar, label: 'МАЛОЯРОСЛАВЕЦ', color: WH}, {from: T_NOCH + 0.9, to: T_8 + 0.7, at: CITY.yukhnov, label: 'ЮХНОВ', color: GR, below: true},
  {from: T_POT + 0.9, to: T_RUB - 0.6, at: CITY.medyn, label: 'МЕДЫНЬ', color: WH, below: true}, {from: T_VR + 0.9, to: T_RUB + 0.4, at: CITY.maloyar, label: 'МАЛОЯРОСЛАВЕЦ', color: WH, below: true},
  {from: T_VR + 0.9, to: T_SER + 0.6, at: CITY.ilin, label: 'ИЛЬИНСКОЕ', color: AMB}, {from: T_RUB + 1.3, to: T_11, at: CITY.lukyan, label: 'ЛУКЬЯНОВО', color: WH}, {from: T_RUB + 1.3, to: T_TIP - 0.6, at: CITY.bshub, label: 'БОЛЬШАЯ ШУБИНКА', color: WH, below: true}, {from: T_13 - 0.1, to: T_15 + 0.5, at: CITY.bshub, label: 'БОЛЬШАЯ ШУБИНКА', color: WH, below: true}, {from: T_13 + 1.0, to: T_ODN + 0.4, at: CITY.cherk, label: 'ЧЕРКАСОВО', color: WH, below: false, side: 'right'}, {from: T_RYA + 0.6, to: T_11 + 0.5, at: CITY.kudin, label: 'КУДИНОВО', color: GR, below: true},
  {from: T_SER + 0.7, to: T_OST + 0.5, at: CITY.sergeevka, label: 'СЕРГЕЕВКА', color: AMB, side: 'left'}, {from: T_OST + 1.4, to: END, at: CITY.ilin, label: 'ИЛЬИНСКОЕ', color: WH, below: true}, {from: T_OST + 1.4, to: T_OT + 0.2, at: CITY.maloyar, label: 'МАЛОЯРОСЛАВЕЦ', color: WH, side: 'left'}, {from: T_20O + 0.6, to: T_CH + 0.3, at: CITY.naro, label: 'НАРО-ФОМИНСК', color: WH},
  {from: T_OT + 0.9, to: END, at: CITY.moscow, label: 'МОСКВА', color: AMB, side: 'left'}, {from: T_OT + 0.9, to: END, at: CITY.podolsk, label: 'ПОДОЛЬСК', color: WH},
];

// ── фото-плашки ──
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: T_AGE - 0.05, to: T_ZAD - 0.12, img: 'cadets', cap: 'БОЙЦЫ В СТРОЮ', rot: -1.2}, {from: T_RUB - 0.05, to: T_DV - 0.12, img: 'pillbox', cap: 'ДОТ С ОРУДИЕМ · НАШИ ДНИ', rot: 1.2}, {from: T_ZP - 0.05, to: T_BORT + 1.4, img: 'tanks', cap: 'ПОДБИТЫЕ ТАНКИ · ИЛЬИНСКИЙ РУБЕЖ', rot: -1.2}, {from: T_RYA - 0.05, to: T_312 - 0.12, img: 'flak', cap: 'ЗЕНИТНОЕ ОРУДИЕ', rot: 1.2}, {from: T_CH - 0.05, to: T_25 - 0.12, img: 'memorial', cap: 'ПАМЯТНИК КУРСАНТАМ · ПОДОЛЬСК', rot: -1.2},
];
export const PLATES: Plate[] = PLATES_RAW.filter(p => PHOTOS[p.img]);
const HGT: Record<string, number> = {counter: 260, stamp: 130, title: 190, gen: 372, hook: 330, corps: 390, schools: 360, age: 350, task: 372, forward: 350, bridges: 300, twenty: 360, pillbox: 400, allies: 350, assault: 350, flank: 350, flag: 370, ambush: 380, guns5: 330, report: 390, barn: 400, loss: 390, compare: 370};
export const CALL_H = (c: Call) => HGT[c.k];
// выноски, которые по времени пересекаются с фото-плашкой (y 440–905), уезжают под неё
export const CALLS: Call[] = CALLS_RAW.map(c => {
  const y0 = (c as any).y ?? Y, hit = PLATES.some(p => Math.min(p.to, c.to) - Math.max(p.from, c.from) > 0.05 && y0 < 915 && y0 + CALL_H(c) > 440);
  return hit && (c.k === 'counter' || c.k === 'stamp') ? ({...c, y: c.k === 'counter' ? 905 : 948} as Call) : c;
});

// пока на экране фото-плашка, карта уходит чуть ниже (px, плавная огибающая); близкие плашки сливаются в один интервал
const SHIFT_IV: {from: number; to: number; k: number}[] = (() => {
  const iv: {from: number; to: number; k: number}[] = [];
  [...PLATES].sort((a, b) => a.from - b.from).forEach(p => {
    const k = p.shift ?? 170, last = iv[iv.length - 1];
    if (last && p.from - last.to < 3) { last.to = Math.max(last.to, p.to); last.k = Math.max(last.k, k); }
    else iv.push({from: p.from, to: p.to, k});
  });
  return iv;
})();
export function plateShift(t: number): number {
  let m = 0;
  for (const p of SHIFT_IV) {
    const a = Math.min(1, Math.max(0, (t - (p.from - 1.0)) / 1.4)), b = Math.min(1, Math.max(0, (p.to + 0.3 - t) / 1.4)), u = Math.min(a, b);
    m = Math.max(m, p.k * u * u * (3 - 2 * u));
  }
  return m;
}// день обороны: 5 октября — первый, 16 октября — двенадцатый
export const DAY_K: [number, number][] = [[T_POD, 1], [T_UTR - 0.3, 1], [T_UTR + 0.3, 2], [T_POT, 2], [T_8, 3], [T_8 + 1.0, 4], [T_RUB - 0.4, 4], [T_RUB + 0.6, 6], [T_11 - 0.2, 6], [T_11 + 0.4, 7], [T_NSL - 0.1, 7], [T_NSL + 0.5, 8], [T_13 - 0.1, 8], [T_13 + 0.5, 9], [T_2D - 0.1, 9], [T_2D + 0.9, 11], [T_16 - 0.1, 11], [T_16 + 0.5, 12], [9999, 12]];
