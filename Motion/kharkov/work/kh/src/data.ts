import {PHOTOS} from './theme';
import words from './audio-words.json';
import {project, CITY, LL, FK, WINT, PLAN_K, SHEAR, ATK_N, ATK_S, KLE17, KLE20, KLE22, PAU22, NECK_R, SQZ, OUT, OUT_E, BLAU, TO_ROS, TO_VOL, TO_CAU, URAN} from './geo';
import {fly} from './fly';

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

// ── опорные моменты ──
export const T_NAS = tw('наступление'), T_ZA2 = tw('за две'), T_KOT = tw('котлом');
export const T_VES = tw('Весна'), T_ZIM = tw('Ещё зимой'), T_VKL = tw('вклинилась'), T_100 = tw('почти на'), T_NAK = tw('На карте'), T_MSH = tw('похожий'), T_OTS = tw('Отсюда'), T_HOC = tw('хочет'), T_OSV = tw('освободить'), T_UN = tw('У него'), T_LUD = tw('шестисот'), T_TNK = tw('тысяча двести');
export const T_NOG = tw('Но на этот'), T_SOB = tw('Они собираются'), T_SRZ = tw('срезать'), T_PA1 = tw('с севера Паулюс'), T_KL1 = tw('с юга Клейст'), T_NCH = tw('Начало'), T_18 = tw('восемнадцатое'), T_PER = tw('Тимошенко успевает'), T_12 = tw('Двенадцатого'), T_DVU = tw('с двух сторон', 1), T_ODN = tw('одни'), T_DRU = tw('другие');
export const T_ZA3 = tw('За три'), T_50 = tw('пятидесяти'), T_PAP = tw('Паулюс просит'), T_KAZ = tw('Кажется'), T_SVB = tw('город свободен'), T_TOL = tw('Только каждый'), T_GLU = tw('все глубже'), T_ZAS = tw('А за спиной'), T_GRL = tw('горловина'), T_EDI = tw('Единственная');
export const T_17 = tw('Семнадцатого'), T_KLB = tw('Клейст бьёт'), T_OSN = tw('Прямо под'), T_PRV = tw('И в первый'), T_PRR = tw('прорывает'), T_POR = tw('Пора'), T_NON = tw('Но наступление'), T_PRD = tw('продолжается'), T_2D = tw('Ещё два'), T_UZE = tw('а горловина'), T_ORD = tw('Приказ'), T_19 = tw('девятнадцатого'), T_POZ = tw('Поздно');
export const T_20 = tw('Двадцатого'), T_OST = tw('километров двадцать'), T_22 = tw('Двадцать второго'), T_VST = tw('встречаются'), T_ZAV = tw('Мешок завязан'), T_ZV2 = tw('завязан'), T_VNU = tw('Внутри'), T_200 = tw('двухсот'), T_ONI = tw('Они идут'), T_SDO = tw('к Северскому'), T_PUL = tw('прямо на'), T_CH4 = tw('Через четыре'), T_PLS = tw('полоса'), T_16K = tw('шестнадцать'), T_NA3 = tw('на три'), T_K22 = tw('К своим'), T_22T = tw('двадцать две');
export const T_GIB = tw('Гибнут'), T_G1 = tw('Костенко'), T_G2 = tw('Бобкин'), T_G3 = tw('Городнянский'), T_G4 = tw('Подлас'), T_KON = tw('К концу'), T_POH = tw('Под Харьковом'), T_270 = tw('двухсот семидесяти'), T_170 = tw('Сто семьдесят'), T_POG = tw('погибли'), T_PBV = tw('пропали');
export const T_DYR = tw('А на юге'), T_DY2 = tw('дыра'), T_CHM = tw('Через месяц'), T_UDA = tw('ударят'), T_IYU = tw('В июле'), T_ROS = tw('Ростов'), T_AVG = tw('а в августе'), T_VOL = tw('к Волге'), T_PVD = tw('И поведёт'), T_TOT = tw('тот самый');
export const FIN_T = tw('Только там') - 0.05, FIN2_T = tw('под Сталинградом') - 0.05, FIN3_T = tw('в мешок', 1) - 0.05, FIN4_T = tw('уже он') - 0.05;
// кольцо смыкается: первый раз в завязке, второй — 22 мая, третий — под Сталинградом
export const T_R0 = T_KOT + 0.12, T_RING = T_VST + 0.75, T_RST = FIN3_T + 0.85;

// ── камера: at — место, которое должно оказаться в свободной части кадра (на dy px ниже центра: сверху виджеты) ──
export type Cam = {t: number; at: LL; z: number};
const c_ = (t: number, p: LL, z: number, dy = 215): Cam => ({t, at: [p[0], p[1] + dy / (1.08 * z * 45.4545 / Math.cos(p[1] * Math.PI / 180))], z});
const CAM_RAW: Cam[] = [
  c_(0, [36.42, 49.59], 7.7), c_(1.7, [36.4, 49.63], 8.3), c_(T_KOT + 0.1, [36.5, 49.27], 10.6), c_(T_VES - 0.35, [36.5, 49.27], 11), c_(T_VES + 1.5, [36.9, 49.5], 4.5), c_(T_ZIM, [36.9, 49.5], 4.6), c_(T_VKL - 0.1, [36.62, 49.2], 7.8), c_(T_NAK, [36.6, 49.15], 8.2), c_(T_MSH + 0.4, [36.55, 49.12], 8.9),
  c_(T_OTS, [36.55, 49.14], 8.8), c_(T_HOC + 0.6, [36.42, 49.58], 7.4), c_(T_UN + 0.5, [36.42, 49.61], 7.5), c_(T_TNK + 0.4, [36.42, 49.61], 7.5), c_(T_NOG, [36.5, 49.3], 8.1), c_(T_SOB, [36.7, 49.2], 7.6), c_(T_PA1 - 0.3, [36.8, 49.23], 8.0), c_(T_KL1 + 0.8, [36.92, 49.1], 8.8), c_(T_NCH, [36.9, 49.1], 8.8), c_(T_PER, [36.7, 49.35], 7.4),
  c_(T_12 + 0.4, [36.5, 49.68], 7.0), c_(T_DVU + 0.3, [36.5, 49.7], 7.2), c_(T_ODN + 0.6, [36.55, 50.06], 11), c_(T_DRU - 0.1, [36.5, 50.03], 11), c_(T_DRU + 1.1, [36.05, 49.42], 8.8), c_(T_ZA3 + 0.8, [36.2, 49.62], 7.6), c_(T_PAP - 0.2, [36.18, 49.62], 7.9), c_(T_PAP + 1.5, [36.3, 49.86], 10), c_(T_KAZ, [36.3, 49.87], 11), c_(T_TOL - 0.2, [36.27, 49.92], 14),
  c_(T_TOL + 1.6, [36.1, 49.4], 8.6), c_(T_ZAS - 0.1, [36.05, 49.38], 9.0), c_(T_GRL - 0.3, [36.86, 49.12], 9.4), c_(T_EDI + 0.7, [36.84, 49.22], 11.5), c_(T_17 - 0.1, [36.84, 49.2], 11.8), c_(T_KLB - 0.2, [36.98, 48.95], 9.4), c_(T_OSN, [37.0, 48.88], 10.6), c_(T_PRV, [37.0, 48.88], 11.2), c_(T_POR, [36.98, 48.92], 12),
  c_(T_POR + 1.6, [36.2, 49.56], 8.5), c_(T_2D, [36.05, 49.5], 9.2), c_(T_UZE - 0.4, [36.0, 49.5], 9.6), c_(T_UZE + 1.2, [36.72, 49.22], 9.8), c_(T_ORD, [36.76, 49.22], 11), c_(T_POZ, [36.8, 49.25], 12.4), c_(T_20 + 0.6, [36.86, 49.3], 17), c_(T_22, [36.87, 49.31], 19), c_(T_RING, [36.87, 49.33], 27), c_(T_ZAV - 0.4, [36.86, 49.33], 28), c_(T_ZAV + 1.1, [36.46, 49.24], 11.4),
  c_(T_ONI - 0.2, [36.48, 49.25], 13), c_(T_SDO - 0.3, [36.68, 49.27], 17), c_(T_CH4 - 0.1, [36.72, 49.255], 21), c_(T_16K, [36.55, 49.235], 28, 130), c_(T_K22 + 0.2, [36.55, 49.235], 29.5, 130), c_(T_K22 + 1.5, [36.76, 49.215], 21), c_(T_GIB, [36.77, 49.215], 21.5), c_(T_G3, [36.68, 49.22], 17), c_(T_KON, [36.66, 49.22], 15.5),
  c_(T_KON + 1.8, [36.66, 49.63], 8.0), c_(T_170, [36.66, 49.62], 7.7), c_(T_DYR, [36.7, 49.58], 7.3), c_(T_DY2, [37.9, 49.1], 4.7), c_(T_CHM, [38.0, 49.1], 4.6), c_(T_IYU - 0.2, [39.9, 48.7], 3.75), c_(T_ROS + 0.4, [41.2, 48.2], 3.7), c_(T_AVG + 0.3, [41.9, 48.2], 3.75), c_(T_VOL + 0.7, [43.6, 48.4], 4.4), c_(T_PVD + 0.4, [43.8, 48.45], 5.0),
  c_(FIN_T, [43.75, 48.6], 6.2, 260), c_(FIN3_T - 0.2, [43.9, 48.66], 7.6, 285), c_(T_RST + 0.8, [44.0, 48.7], 8.7, 300), c_(END, [44.04, 48.7], 9.4, 300),
];
const RATE = 1.0, MIN_GAP = 0.15;
function retime(src: Cam[]): Cam[] {
  const out: Cam[] = src.map(c => ({...c}));
  for (let i = out.length - 1; i >= 1; i--) {
    const a = out[i - 1], b = out[i], need = fly(a, b).S / RATE;
    if (b.t - a.t < need) {
      a.t = Math.max(0, b.t - need);
      for (let j = i - 2; j >= 0; j--) { if (out[j].t > out[j + 1].t - MIN_GAP) out[j].t = Math.max(0, out[j + 1].t - MIN_GAP); else break; }
    }
  }
  return out;
}
export const CAM: Cam[] = retime(CAM_RAW);

// ── фронт: фаза → фаза ──
const ph = (t: number, f: number) => ({t, f});
export type TLs = {t: number; f: number}[];
const fr = (t: number, f: FK) => ({t, f}), J = 0.001;   // J — кольцо сомкнулось: выступ в тот же кадр становится отдельным котлом
const FRONT: {t: number; f: FK}[] = [
  fr(-0.7, 'k0'), fr(0.35, 'k0'), fr(T_NAS + 0.75, 'k1'), fr(T_ZA2 + 0.35, 'k1'), fr(T_KOT - 0.55, 'k2b'), fr(T_R0, 'k3z'), fr(T_R0 + J, 'k4'), fr(T_VES - 0.3, 'k4'), fr(T_VES - 0.3 + J, 'k3z'), fr(T_VES + 0.8, 'w0'),
  fr(T_VKL - 0.35, 'w0'), fr(T_100 + 1.0, 'k0'), fr(T_DVU, 'k0'), fr(T_50 + 0.9, 'k1'), fr(T_KLB + 0.4, 'k1'), fr(T_PRR + 0.9, 'k2'), fr(T_2D + 0.3, 'k2'), fr(T_ORD + 0.6, 'k2b'), fr(T_POZ - 0.6, 'k2b'), fr(T_OST - 0.1, 'k3'), fr(T_22 + 0.3, 'k3'), fr(T_RING, 'k3z'), fr(T_RING + J, 'k4'),
  fr(T_CHM + 0.6, 'k4'), fr(T_ROS + 0.5, 's1'), fr(T_AVG + 0.1, 's1'), fr(T_VOL + 0.5, 's2'), fr(FIN2_T - 0.2, 's2'), fr(T_RST, 's3z'), fr(T_RST + J, 's3'), fr(9999, 's3'),
];
export type FS = {a: FK; b: FK; u: number};
export const frontAt = (t: number): FS => { let i = 0; while (i < FRONT.length - 1 && FRONT[i + 1].t <= t) i++; const A = FRONT[i], B = FRONT[Math.min(i + 1, FRONT.length - 1)], v = B.t === A.t ? 0 : Math.min(1, Math.max(0, (t - A.t) / (B.t - A.t))); return {a: A.f, b: B.f, u: v * v * (3 - 2 * v)}; };
// foe — немецкий котёл внутри нашей территории
export const ISL: {k: string; on: [number, number]; tl: TLs; foe?: boolean; fade?: boolean}[] = [
  {k: 'sack', on: [T_R0 + J, T_VES - 0.3 + J], tl: [ph(-1, 0), ph(9999, 0)]},
  {k: 'sack', on: [T_RING + J, T_KON + 0.9], fade: true, tl: [ph(T_RING, 0), ph(T_ZAV + 1.0, 0), ph(T_SDO, 1), ph(T_PUL, 1), ph(T_16K + 0.2, 2), ph(T_K22 + 0.6, 2), ph(T_G4, 3), ph(9999, 3)]},
  {k: 'stal', on: [T_RST + J, 9999], foe: true, tl: [ph(-1, 0), ph(9999, 0)]}, {k: 'sev', on: [-1, T_IYU], tl: [ph(-1, 0), ph(9999, 0)]},
];

// ── плашка даты ──
const PILL: [number, string, string, string][] = [
  [-1, 'МАЙ', '1942', 'ХАРЬКОВ'], [T_VES - 0.05, 'ВЕСНА', '1942', 'ЮГ'], [T_ZIM - 0.05, 'ЯНВАРЬ', '1942', 'ЗИМА'], [T_NAK - 0.05, 'НАЧАЛО МАЯ', '1942', 'ВЫСТУП'], [T_NOG - 0.05, 'НАЧАЛО МАЯ', '1942', 'ПЛАНЫ'], [T_12 - 0.05, '12 МАЯ', '1942', 'УДАР'], [T_ZA3 - 0.05, '12 – 15 МАЯ', '1942', 'УДАР'], [T_TOL - 0.05, '16 МАЯ', '1942', 'МЕШОК'],
  [T_17 - 0.05, '17 МАЯ', '1942', 'КЛЕЙСТ'], [T_2D - 0.05, '17 – 19 МАЯ', '1942', 'ВЫСТУП'], [T_ORD - 0.05, '19 МАЯ', '1942', 'ПРИКАЗ'], [T_20 - 0.05, '20 МАЯ', '1942', 'ГОРЛОВИНА'], [T_22 - 0.05, '22 МАЯ', '1942', 'КОЛЬЦО'], [T_VNU - 0.05, '22 – 26 МАЯ', '1942', 'КОТЁЛ'], [T_CH4 - 0.05, '26 МАЯ', '1942', 'КОТЁЛ'], [T_KON - 0.05, 'КОНЕЦ МАЯ', '1942', 'ИТОГ'],
  [T_DYR - 0.05, 'ИЮНЬ', '1942', 'ЮГ'], [T_CHM - 0.05, '28 ИЮНЯ', '1942', 'УДАР'], [T_IYU - 0.05, 'ИЮЛЬ', '1942', 'РОСТОВ'], [T_AVG - 0.05, 'АВГУСТ', '1942', 'ВОЛГА'],
];
export function dateAt(t: number) { let v = PILL[0]; for (const p of PILL) if (t >= p[0]) v = p; return {text: v[1], year: v[2], tag: v[3]}; }

// ── состояние мира ──
export const NIGHT_TL: TLs = [ph(0, 0), ph(T_GIB - 0.4, 0), ph(T_GIB + 0.8, 0.75), ph(T_KON, 0.75), ph(T_KON + 1.0, 0), ph(9999, 0)];
export const SNOW_TL: TLs = [ph(0, 0), ph(T_ZIM - 0.3, 0), ph(T_ZIM + 0.7, 0.75), ph(T_100 + 1, 0.7), ph(T_NAK + 0.3, 0), ph(FIN_T, 0), ph(FIN_T + 1.4, 0.55), ph(9999, 0.55)];
export const RAIN_TL: TLs = [ph(0, 0), ph(9999, 0)];
export const CUT: {at: LL; from: number; to: number}[] = [];

export type Ring = {from: number; to: number; pts: LL[]; dur: number; color: string; fill?: boolean; dash?: boolean};
const circ = (c: LL, r: number, n = 48, k = 1.53, a0 = -1.57, a1 = 4.71): LL[] => Array.from({length: n + 1}, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [c[0] + r * k * Math.cos(a), c[1] - r * Math.sin(a)] as LL; });
export const RINGS: Ring[] = [
  {from: T_MSH - 0.6, to: T_HOC, pts: circ([36.42, 49.1], 0.5, 48, 1.42), dur: 1.0, color: '#FFC531', dash: true}, {from: T_SVB - 1.0, to: T_TOL + 0.3, pts: circ(CITY.kharkov, 0.13), dur: 0.7, color: '#FFC531', dash: true},
  {from: T_GRL - 0.1, to: T_17 - 0.1, pts: circ([36.87, 49.17], 0.2, 48, 1.1), dur: 0.7, color: '#FFC531', dash: true},
];
// вспышка там, где сомкнулось кольцо
export const FLASH: {t: number; at: LL}[] = [{t: T_R0, at: [36.873, 49.335]}, {t: T_RING, at: [36.873, 49.335]}, {t: T_RST, at: [43.3, 48.577]}];
// ── разрывы: сколько в секунду и где ──
export type Fire = {from: number; to: number; r: number; c: LL; d: [number, number]; water?: boolean; k?: number};
export const FIRES: Fire[] = [
  {from: -0.4, to: T_ZA2 + 0.4, r: 16, c: [36.0, 49.6], d: [0.45, 0.14]}, {from: -0.2, to: T_ZA2 + 0.4, r: 8, c: [36.55, 50.1], d: [0.12, 0.1]}, {from: T_ZA2 + 0.4, to: T_VES - 0.2, r: 18, c: [36.75, 49.1], d: [0.25, 0.2]}, {from: T_VKL - 0.2, to: T_100 + 1.2, r: 15, c: [36.4, 49.15], d: [0.5, 0.35]},
  {from: T_12 + 0.2, to: T_ODN + 0.4, r: 14, c: [36.55, 50.12], d: [0.12, 0.14]}, {from: T_12 + 0.2, to: T_ZA3, r: 14, c: [36.0, 49.5], d: [0.4, 0.14]}, {from: T_ODN + 0.4, to: T_DRU + 0.8, r: 14, c: [36.56, 50.1], d: [0.1, 0.13]}, {from: T_ZA3, to: T_PAP + 0.5, r: 17, c: [35.95, 49.58], d: [0.42, 0.13]}, {from: T_ZA3, to: T_KAZ, r: 9, c: [36.48, 50.12], d: [0.08, 0.12]}, {from: T_PAP + 0.8, to: T_TOL, r: 12, c: [36.25, 49.72], d: [0.2, 0.05]}, {from: T_TOL + 0.4, to: T_ZAS + 0.4, r: 11, c: [35.75, 49.55], d: [0.25, 0.14]},
  {from: T_KLB + 0.2, to: T_POR + 0.4, r: 22, c: [37.0, 48.92], d: [0.3, 0.12]}, {from: T_NON - 0.2, to: T_UZE + 0.6, r: 14, c: [35.8, 49.58], d: [0.3, 0.14]}, {from: T_UZE + 0.6, to: T_POZ, r: 16, c: [36.8, 49.08], d: [0.28, 0.08]}, {from: T_POZ, to: T_22 + 0.8, r: 14, c: [36.86, 49.21], d: [0.09, 0.03]}, {from: T_20 + 0.8, to: T_22 + 0.8, r: 10, c: [36.85, 49.4], d: [0.08, 0.025]}, {from: T_22 + 0.6, to: T_ZAV, r: 17, c: [36.87, 49.33], d: [0.05, 0.035]},
  {from: T_ZAV + 0.4, to: T_SDO + 0.4, r: 17, c: [36.45, 49.28], d: [0.3, 0.17]}, {from: T_SDO, to: T_CH4 + 0.4, r: 17, c: [36.72, 49.27], d: [0.12, 0.06]}, {from: T_CH4 + 0.4, to: T_K22 + 0.4, r: 13, c: [36.54, 49.235], d: [0.1, 0.08]}, {from: T_K22, to: T_GIB, r: 8, c: [36.72, 49.21], d: [0.1, 0.03]},
  {from: T_CHM + 0.3, to: T_AVG, r: 17, c: [39.0, 48.7], d: [1.4, 1.3]}, {from: T_ROS - 0.6, to: T_AVG, r: 12, c: [39.6, 47.4], d: [0.5, 0.25]}, {from: T_AVG + 0.4, to: T_PVD, r: 14, c: [43.7, 48.7], d: [0.8, 0.3]}, {from: T_PVD, to: FIN2_T, r: 13, c: [44.4, 48.7], d: [0.2, 0.18]}, {from: FIN2_T, to: T_RST + 0.6, r: 16, c: [43.2, 48.6], d: [0.35, 0.25]}, {from: T_RST + 0.6, to: END, r: 11, c: [43.95, 48.7], d: [0.5, 0.2]},
];
// ── дуги снарядов ──
export type Arc = {from: number; to: number; a: LL; da: [number, number]; b: LL; db: [number, number]; n: number; ours: boolean};
export const ARCS: Arc[] = [
  {from: T_12 + 0.3, to: T_ODN + 0.2, a: [36.1, 49.3], da: [0.3, 0.06], b: [36.05, 49.62], db: [0.3, 0.05], n: 4, ours: true}, {from: T_ODN + 0.3, to: T_DRU + 0.6, a: [36.9, 50.1], da: [0.05, 0.1], b: [36.55, 50.08], db: [0.06, 0.1], n: 5, ours: true}, {from: T_ZA3 + 0.2, to: T_PAP, a: [36.0, 49.38], da: [0.3, 0.06], b: [36.0, 49.66], db: [0.3, 0.05], n: 4, ours: true},
  {from: T_KLB + 0.4, to: T_POR, a: [37.05, 48.62], da: [0.25, 0.05], b: [37.0, 48.92], db: [0.25, 0.06], n: 5, ours: false}, {from: T_SDO, to: T_CH4, a: [36.93, 49.27], da: [0.02, 0.05], b: [36.7, 49.27], db: [0.06, 0.05], n: 5, ours: false}, {from: FIN2_T, to: T_RST + 0.4, a: [43.0, 49.5], da: [0.4, 0.1], b: [43.3, 48.9], db: [0.3, 0.12], n: 4, ours: true},
];
// ── колонны и люди ──
export type Mover = {kind: 'truck' | 'gtruck' | 'car' | 'aid' | 'tank' | 'plane' | 'foot' | 'cav' | 'train' | 'ship' | 'war' | 'boat' | 'sub'; pts: LL[]; from: number; to: number; n: number; v: number; once?: boolean; gap?: number; k?: number; load?: boolean; enemy?: boolean; f?: (t: number) => number};
// три волны прорыва: вперёд — и назад под огнём
const wave = (off: number, top: number) => (t: number) => { const a = t - T_ONI - 0.5 - off, Pr = 2.2; if (a < 0) return 0; const u = (a % Pr) / Pr; return top * (u < 0.62 ? u / 0.62 : 1 - 0.75 * (u - 0.62) / 0.38); };
export const MOVERS: Mover[] = [
  ...ATK_S.map((p, i): Mover => ({kind: i === 1 ? 'cav' : 'tank', pts: p, from: -0.5, to: T_ZA2 + 0.7, n: 3, v: 0.34, k: 1.0})), {kind: 'tank', enemy: true, pts: KLE22, from: T_ZA2 + 1.1, to: T_VES - 0.2, n: 3, v: 0.4, k: 1.0}, {kind: 'tank', enemy: true, pts: PAU22, from: T_ZA2 + 1.1, to: T_VES - 0.2, n: 2, v: 0.4, k: 1.0},
  ...WINT.map((p): Mover => ({kind: 'foot', pts: p, from: T_VKL + 0.9, to: T_NAK, n: 3, v: 0.24, k: 1.0})),
  ...ATK_N.map((p): Mover => ({kind: 'foot', pts: p, from: T_DVU + 1.0, to: T_DRU + 0.9, n: 3, v: 0.24, k: 1.05})), ...ATK_S.map((p, i): Mover => ({kind: i === 1 ? 'cav' : 'tank', pts: p, from: T_DVU + 2.2, to: T_PAP + 0.6, n: 4, v: 0.22, k: 1.0})), ...ATK_S.map((p, i): Mover => ({kind: i === 1 ? 'cav' : 'tank', pts: p, from: T_TOL + 1.3, to: T_ZAS + 0.4, n: 3, v: 0.2, k: 1.0})),
  {kind: 'truck', pts: NECK_R.slice().reverse(), from: T_GRL, to: T_17 + 0.2, n: 5, v: 0.12, load: true, k: 0.95}, ...KLE17.map((p, i): Mover => ({kind: 'tank', enemy: true, pts: p, from: T_KLB + 1.7, to: T_POR + 0.8, n: 4 - (i ? 1 : 0), v: 0.24, k: 1.05})),
  ...ATK_S.map((p, i): Mover => ({kind: i === 1 ? 'cav' : 'tank', pts: p, from: T_NON + 1.0, to: T_UZE + 0.6, n: 4, v: 0.22, k: 1.0})), ...KLE20.map((p): Mover => ({kind: 'tank', enemy: true, pts: p, from: T_UZE + 2.0, to: T_22, n: 3, v: 0.2, k: 1.0})),
  {kind: 'tank', enemy: true, pts: KLE22, from: T_22 + 1.6, to: T_ZAV - 0.1, n: 4, v: 0.3, k: 1.15}, {kind: 'tank', enemy: true, pts: PAU22, from: T_22 + 1.6, to: T_ZAV - 0.1, n: 3, v: 0.3, k: 1.15}, ...SQZ.map((p): Mover => ({kind: 'tank', enemy: true, pts: p, from: T_ZAV + 1.4, to: T_SDO, n: 2, v: 0.3, k: 0.95})),
  ...OUT.map((p, i): Mover => ({kind: 'foot', pts: p, from: T_ONI + 1.0, to: T_CH4 + 0.2, n: 4, v: 1, gap: 0.16, k: 1.1, f: wave(i * 0.3, 1.2)})), {kind: 'foot', pts: OUT_E, from: T_K22 + 1.3, to: T_GIB + 0.4, n: 5, v: 0.24, k: 1.15},
  ...BLAU.map((p): Mover => ({kind: 'tank', enemy: true, pts: p, from: T_UDA + 0.6, to: T_AVG, n: 4, v: 0.24, k: 0.92})), {kind: 'tank', enemy: true, pts: TO_ROS, from: T_IYU + 0.9, to: T_AVG + 0.4, n: 3, v: 0.32, k: 0.95}, ...TO_VOL.map((p): Mover => ({kind: 'tank', enemy: true, pts: p, from: T_AVG + 1.1, to: FIN2_T, n: 4, v: 0.2, k: 0.95})), ...URAN.map((p): Mover => ({kind: 'tank', pts: p, from: FIN2_T + 1.0, to: END, n: 4, v: 0.26, k: 1.05})),
];
export type Line = {from: number; to: number; pts: LL[]; kind: 'rail' | 'road' | 'hwy' | 'trench' | 'ditch' | 'cut'; dur: number};
export const LINES: Line[] = [{from: T_GRL - 0.2, to: T_17 + 0.2, pts: NECK_R, kind: 'road', dur: 1.0}, {from: T_UZE + 0.6, to: T_22 + 0.3, pts: NECK_R, kind: 'road', dur: 0.6}];
export const SIGNS: {k: 'turret' | 'mine' | 'cave' | 'bread' | 'coal' | 'oil' | 'dora'; at: LL; from: number; to: number; k2?: number; z?: number; ang?: number; fire?: [number, number]}[] = [];
export const LIT: {at: LL; from: number; to: number; color?: string}[] = [];
export const COLS: {pts: LL[]; n: number; from: number; to: number; adv0: number; adv1: number; t0: number; t1: number; hits: {i: number; t: number}[]; back?: number; gap: number}[] = [];
const W_ = (at: LL, t: number, to: number) => ({at, t, to});
export const WRECKS: {at: LL; t: number; to: number}[] = [W_([37.12, 48.93], T_OSN + 0.4, T_POR + 1), W_([36.88, 48.86], T_PRV, T_POR + 1), W_([37.2, 49.0], T_PRR, T_POR + 1), W_([36.42, 49.36], T_VNU, T_SDO), W_([36.58, 49.2], T_VNU + 1.2, T_CH4), W_([36.66, 49.3], T_ONI + 1.4, T_K22), W_([36.74, 49.23], T_PUL, T_K22 + 1), W_([36.52, 49.262], T_CH4 + 1.2, T_G4), W_([36.575, 49.2], T_PLS + 0.4, T_G4), W_([43.5, 48.62], T_RST + 0.7, END), W_([44.1, 48.68], T_RST + 1.3, END)];

// ── стрелки ──
export type Path = {from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string; x?: boolean};
const GRY = '#C3CAD6', OUR = '#FF6A5A';
const P = (from: number, to: number, pts: LL[], color: string, dur: number, w = 15, o: Partial<Path> = {}): Path => ({from, to, pts, color, dur, arrow: true, w, ...o});
export const PATHS: Path[] = [
  ...ATK_S.map((p, i) => P(-0.5 + i * 0.12, T_ZA2 + 0.4, p, OUR, 1.7, 24)), P(-0.3, T_ZA2 + 0.4, ATK_N[0], OUR, 1.7, 20), P(T_ZA2 + 0.5, T_VES - 0.3, KLE22, GRY, 0.95, 26), P(T_ZA2 + 0.5, T_VES - 0.3, PAU22, GRY, 0.95, 26),
  ...WINT.map((p, i) => P(T_VKL - 0.4 + i * 0.15, T_NAK + 0.1, p, OUR, 2.4, 23)), ...PLAN_K.slice(0, 1).map(p => P(T_HOC - 0.1, T_NOG, p, OUR, 1.4, 21, {dash: '26 14'})), P(T_PA1 - 0.2, T_PER + 0.4, SHEAR[0], GRY, 1.3, 23, {dash: '26 14'}), P(T_KL1 - 0.2, T_PER + 0.4, SHEAR[1], GRY, 1.3, 23, {dash: '26 14'}),
  ...ATK_N.map((p, i) => P(T_DVU - 0.6 + i * 0.2, T_KAZ, p, OUR, 2.6, 22)), ...ATK_S.map((p, i) => P(T_DVU - 0.4 + i * 0.2, T_KAZ, p, OUR, 5.2, 24)), ...ATK_S.map((p, i) => P(T_TOL + 0.2 + i * 0.15, T_ZAS + 0.6, p, OUR, 1.8, 23)),
  ...KLE17.map((p, i) => P(T_KLB - 0.1 + i * 0.25, T_POR + 0.8, p, GRY, 3.4, i ? 21 : 27)), ...ATK_S.map((p, i) => P(T_NON - 0.1 + i * 0.15, T_UZE + 0.5, p, OUR, 2.2, 23)), ...KLE20.map((p, i) => P(T_UZE + 0.2 + i * 0.2, T_22 + 0.2, p, GRY, 3.6, 24)),
  P(T_22 + 0.3, T_ZAV + 0.2, KLE22, GRY, T_RING - T_22 - 0.35, 30), P(T_22 + 0.3, T_ZAV + 0.2, PAU22, GRY, T_RING - T_22 - 0.35, 30), ...SQZ.map((p, i) => P(T_ZAV + 0.5 + i * 0.15, T_SDO, p, GRY, 1.5, 22)), ...OUT.map((p, i) => P(T_ONI + 0.2 + i * 0.25, T_CH4 + 0.1, p, OUR, 1.6, 21, {x: i !== 1})), P(T_K22, T_GIB + 0.4, OUT_E, OUR, 2.4, 20, {dash: '24 14'}),
  ...BLAU.map((p, i) => P(T_UDA - 0.6 + i * 0.2, T_AVG, p, GRY, 2.0, 25)), P(T_IYU + 0.1, T_AVG + 0.4, TO_ROS, GRY, 1.4, 24), P(T_ROS + 0.4, T_PVD, TO_CAU, GRY, 1.0, 19, {dash: '24 14'}), ...TO_VOL.map((p, i) => P(T_AVG + 0.1 + i * 0.2, FIN2_T, p, GRY, 1.7, 25)), ...URAN.map((p, i) => P(FIN2_T - 0.1 + i * 0.15, END, p, OUR, T_RST - FIN2_T - 0.1, 28)),
];
// ── подписи на карте ──
const WAT = 'rgba(150,196,255,.92)', TWN = 'rgba(236,240,250,.9)';
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number; col?: string; hide?: [number, number][]}[] = [
  {t: 'СЕВЕРСКИЙ ДОНЕЦ', at: [37.14, 49.335], z: [16, 40], sz: 24, col: WAT, hide: [[T_20, T_ZAV]]}, {t: 'р. БЕРЕКА', at: [36.68, 49.125], z: [15, 40], sz: 22, col: WAT}, {t: 'ДОН', at: [40.2, 49.83], z: [3.4, 6], sz: 24, col: WAT}, {t: 'ВОЛГА', at: [45.05, 48.42], z: [4.6, 12], sz: 26, col: WAT}, {t: 'АЗОВСКОЕ МОРЕ', at: [37.0, 46.2], z: [3.2, 7], sz: 22, col: WAT},
  {t: 'ЧУГУЕВ', at: [36.72, 49.88], z: [6.6, 15], sz: 21, col: TWN}, {t: 'ВОЛЧАНСК', at: [37.06, 50.34], z: [6.6, 15], sz: 21, col: TWN}, {t: 'БАЛАКЛЕЯ', at: [36.86, 49.505], z: [6.6, 40], sz: 22, col: TWN}, {t: 'ИЗЮМ', at: [37.3, 49.258], z: [6.6, 40], sz: 22, col: TWN}, {t: 'БАРВЕНКОВО', at: [37.02, 48.952], z: [6.6, 30], sz: 22, col: TWN}, {t: 'ЛОЗОВАЯ', at: [36.316, 48.937], z: [6.6, 30], sz: 21, col: TWN}, {t: 'КРАСНОГРАД', at: [35.45, 49.42], z: [6.6, 15], sz: 21, col: TWN}, {t: 'СЛАВЯНСК', at: [37.62, 48.905], z: [6.6, 15], sz: 21, col: TWN},
];
export type Marker = {from: number; to: number; at: LL; label: string; color?: string; side?: 'right' | 'left'; below?: boolean; big?: boolean};
const WH = '#FFFFFF', AMB = '#FFC531';
export const MARKERS: Marker[] = [
  {from: -0.6, to: T_CHM + 0.6, at: CITY.kharkov, label: 'ХАРЬКОВ', color: AMB, big: true, side: 'left'}, {from: T_CHM, to: T_AVG + 0.2, at: CITY.rostov, label: 'РОСТОВ', color: AMB, big: true}, {from: T_UDA, to: T_IYU + 0.6, at: CITY.voron, label: 'ВОРОНЕЖ', color: WH}, {from: T_VOL - 0.1, to: END, at: CITY.stal, label: 'СТАЛИНГРАД', color: AMB, big: true},
];
export const FIN_PTS: {at: LL; t: number; a: string; b: string; side: 'left' | 'right' | 'below'; dy?: number}[] = [];
export type Chip = {n: string; at: LL; from: number; to: number; ours: boolean};
export const CHIPS: Chip[] = [
  {n: 'ТИМОШЕНКО', at: [36.2, 49.37], from: T_OTS + 0.6, to: T_NOG, ours: true}, {n: 'ПАУЛЮС', at: [36.62, 49.7], from: T_PA1, to: T_PER, ours: false}, {n: 'КЛЕЙСТ', at: [37.12, 48.66], from: T_KL1, to: T_PER, ours: false},
  {n: 'С СЕВЕРО-ВОСТОКА', at: [36.78, 49.97], from: T_ODN + 0.2, to: T_DRU + 0.6, ours: true}, {n: 'ИЗ ВЫСТУПА', at: [36.22, 49.2], from: T_DRU + 0.3, to: T_PAP, ours: true}, {n: 'ПАУЛЮС', at: [36.4, 49.9], from: T_PAP + 0.2, to: T_KAZ + 0.2, ours: false}, {n: 'ГОРЛОВИНА', at: [36.93, 49.06], from: T_GRL, to: T_17 - 0.1, ours: true},
  {n: 'КЛЕЙСТ', at: [37.0, 48.62], from: T_KLB, to: T_POR + 0.4, ours: false}, {n: 'АРМИИ ТИМОШЕНКО', at: [35.98, 49.3], from: T_NON, to: T_UZE + 0.2, ours: true}, {n: 'ГОРЛОВИНА', at: [36.66, 49.32], from: T_UZE + 1.2, to: T_POZ, ours: true}, {n: 'ПАУЛЮС', at: [36.66, 49.5], from: T_20 + 0.6, to: T_ZAV, ours: false}, {n: 'КЛЕЙСТ', at: [36.93, 49.09], from: T_20 + 0.6, to: T_ZAV, ours: false},
  {n: 'КОТЁЛ', at: [36.42, 49.24], from: T_ZAV + 0.4, to: T_ONI + 0.6, ours: true}, {n: '6-я АРМИЯ', at: [43.1, 49.02], from: T_PVD + 0.4, to: FIN2_T + 0.4, ours: false}, {n: '6-я АРМИЯ ПАУЛЮСА', at: [43.96, 48.87], from: T_RST + 0.5, to: END, ours: false},
];
export type Ruler = {from: number; to: number; a: LL; b: LL; label: string; left?: boolean; low?: boolean};
export const RULERS: Ruler[] = [{from: T_100 - 0.05, to: T_OTS, a: [37.27, 49.3], b: [35.9, 49.3], label: '≈ 100 КМ'}, {from: T_OST - 0.1, to: T_22 + 0.5, a: [36.885, 49.385], b: [36.905, 49.222], label: '≈ 20 КМ'}, {from: T_16K - 0.05, to: T_K22 + 0.4, a: [36.42, 49.281], b: [36.565, 49.145], label: '16 КМ', left: true}, {from: T_NA3 - 0.1, to: T_K22 + 0.4, a: [36.56, 49.262], b: [36.527, 49.236], label: '3 КМ'}];

// ── виджеты ──
export type WK = 'hook' | 'wedge' | 'sack' | 'force' | 'shears' | 'cal' | 'two' | 'km50' | 'almost' | 'deep' | 'mouth' | 'breach' | 'fork' | 'narrow' | 'order' | 'neck20' | 'meet' | 'tied' | 'in200' | 'rush' | 'strip' | 'out22' | 'four' | 'loss' | 'gap' | 'steps';
export type Ln = {t: string; at: number; col?: string};
export type Call =
  | {k: 'title'; from: number; to: number; a: string; b: string; y?: number}
  | {k: 'gen'; from: number; to: number; y: number; p: string; name: string; rank: string; lines: Ln[]}
  | {k: WK; from: number; to: number; y: number};
const YL = '#FFC531', Y = 430;
const ti = (from: number, to: number, a: string, b: string): Call => ({k: 'title', from, to, a, b, y: Y});
const wg = (k: WK, from: number, to: number, y = Y): Call => ({k, from, to, y});
const gen = (from: number, to: number, p: string, name: string, rank: string, lines: Ln[]): Call => ({k: 'gen', from, to, y: Y, p, name, rank, lines});
const g = 0.1;
export const CALLS: Call[] = [
  wg('hook', -0.6, T_VES - g), ti(T_VES - 0.05, T_ZIM - g, 'ВЕСНА', '1942 ГОДА'), wg('wedge', T_ZIM - 0.05, T_NAK - g), wg('sack', T_NAK - 0.05, T_OTS - g), gen(T_OTS - 0.05, T_UN - g, 'timoshenko', 'ТИМОШЕНКО', 'МАРШАЛ', [{t: 'ХОЧЕТ ОСВОБОДИТЬ', at: T_HOC}, {t: 'ХАРЬКОВ', at: tw('город'), col: YL}]), wg('force', T_UN - 0.05, T_NOG - g),
  wg('shears', T_SOB - 0.05, T_NCH - g), wg('cal', T_NCH - 0.05, T_12 - g), ti(T_12 - 0.05, T_DVU - g, '12 МАЯ', 'УДАР НА ХАРЬКОВ'), wg('two', T_DVU - 0.05, T_ZA3 - g), wg('km50', T_ZA3 - 0.05, T_PAP - g), gen(T_PAP - 0.05, T_KAZ - g, 'paulus', 'ПАУЛЮС', '6-я АРМИЯ', [{t: 'ПРОСИТ', at: tw('просит')}, {t: 'ПОДКРЕПЛЕНИЙ', at: tw('подкреплений'), col: YL}]), wg('almost', T_KAZ - 0.05, T_TOL - g),
  wg('deep', T_TOL - 0.05, T_ZAS - g), wg('mouth', T_ZAS - 0.05, T_17 - g), ti(T_17 - 0.05, T_KLB - g, '17 МАЯ', 'НА ДЕНЬ РАНЬШЕ СРОКА'), gen(T_KLB - 0.05, T_OSN - g, 'kleist', 'КЛЕЙСТ', 'АРМЕЙСКАЯ ГРУППА', [{t: 'БЬЁТ', at: tw('бьёт')}, {t: 'С ЮГА', at: tw('с юга', 1), col: YL}]), wg('breach', T_PRV - 0.05, T_POR - g), wg('fork', T_POR - 0.05, T_2D - g),
  wg('narrow', T_UZE - 0.05, T_ORD - g), wg('order', T_ORD - 0.05, T_20 + 0.62), wg('neck20', T_20 + 0.68, T_22 - g), wg('meet', T_22 - 0.05, T_ZAV - g), wg('tied', T_ZAV - 0.05, T_VNU - g), wg('in200', T_VNU - 0.05, T_ONI - g), wg('rush', T_ONI - 0.05, T_CH4 - g), wg('strip', T_CH4 - 0.05, T_K22 + 0.6), wg('out22', T_K22 + 0.66, T_GIB - g), wg('four', T_GIB - 0.05, T_KON - g),
  ti(T_KON - 0.05, T_POH - g, 'К КОНЦУ МАЯ', 'ВСЁ КОНЧЕНО'), wg('loss', T_POH - 0.05, T_PBV - g), wg('gap', T_DYR - 0.05, T_IYU - g), wg('steps', T_IYU - 0.05, T_PVD - g), gen(T_PVD - 0.05, FIN_T - g, 'paulus', 'ПАУЛЮС', '6-я АРМИЯ', [{t: 'ТОТ САМЫЙ', at: T_TOT, col: YL}]),
];

// ── фото-плашки ──
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: T_NOG - 0.05, to: T_SOB - 0.12, img: 'german', cap: 'НЕМЕЦКИЕ ВОЙСКА', rot: -1.2, pos: '50% 60%'}, {from: T_OSN - 0.05, to: T_PRV - 0.12, img: 'ktanks', cap: 'НЕМЕЦКИЕ ТАНКИ', rot: 1.2}, {from: T_2D - 0.05, to: T_UZE - 0.12, img: 't34', cap: 'ТАНК Т-34', rot: -1.2, pos: '60% 40%'}, {from: T_PBV - 0.05, to: T_DYR - 0.12, img: 'column', cap: 'КОЛОННА ПЛЕННЫХ', rot: 1.2, pos: '70% 40%'},
];
export const PLATES: Plate[] = PLATES_RAW.filter(p => PHOTOS[p.img]);
const HGT: Record<string, number> = {title: 190, gen: 372, hook: 390, wedge: 390, sack: 390, force: 390, shears: 392, cal: 360, two: 390, km50: 380, almost: 380, deep: 390, mouth: 390, breach: 380, fork: 390, narrow: 390, order: 330, neck20: 390, meet: 390, tied: 390, in200: 390, rush: 390, strip: 390, out22: 390, four: 430, loss: 390, gap: 390, steps: 380};
export const CALL_H = (c: Call) => HGT[c.k];
// пока на экране фото-плашка, карта уходит чуть ниже (px, плавная огибающая); близкие плашки сливаются в один интервал
const SHIFT_IV: {from: number; to: number; k: number}[] = (() => {
  const iv: {from: number; to: number; k: number}[] = [];
  [...PLATES].sort((a, b) => a.from - b.from).forEach(p => {
    const k = p.shift ?? 60, last = iv[iv.length - 1];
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
}
void project;
