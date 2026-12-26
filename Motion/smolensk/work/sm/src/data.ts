import {PHOTOS} from './theme';
import words from './audio-words.json';
import {project, CITY, MAP_W, LL, HWY, HWY_E, RUSH, TO_MSK, TO_MSK_X, GOT, GUD, GUD_YE, INTO, CUT, SUP_W, RES, RES_LINE, STRIKE, TO_SM, KA_JAW, KA_OUT, KACH_R, ROK_IN, OUT_E, TO_KIEV, GUD_S, YE_MSK, YE_HIT, YE_OUT, TYPH, BULGE_R} from './geo';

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
const e_ = (p: string, n = 0) => tw(p, n, 'e');
// ── опорные моменты ──
export const T_500 = tw('пятьсот'), T_Q = tw('Как бои'), T_ZD = tw('задержали их'), T_JUL = tw('Июль сорок'), T_CEN = tw('Группа армий'), T_DN = tw('к Днепру'), T_SM = tw('Впереди Смоленск'), T_RD = tw('за ним'), T_400 = tw('четыреста'), T_HAL = tw('Начальник немецкого'), T_KMP = tw('кампания');
export const T_PI = tw('К городу'), T_GOT = tw('Гот обходит'), T_GUD = tw('Гудериан с'), T15 = tw('Пятнадцатого июля'), T_IN = tw('врываются'), T_NI = tw('Ночью защитники'), T_BR = tw('взрывают'), T_FI = tw('Бои за'), T_KV = tw('кварталы');
export const T_YA = tw('А восточнее'), T_CUT = tw('и перерезают'), T_3A = tw('Три советские'), T_KO = tw('почти в'), T_PO = tw('Связь с'), T_PN = tw('понтонах'), T_OP = tw('Казалось'), T_NEW = tw('Но из'), T_5 = tw('В конце'), T_5G = tw('пять ударных'), T_3S = tw('с трёх'), T_NO = tw('Город вернуть');
export const T_KA = tw('Группа генерала'), T_KG = tw('сама гибнет'), T_TN = tw('Но немецкие'), T_NM = tw('и не'), T30 = tw('Тридцатого июля'), T_OB = tw('перейти'), T_RO = tw('А в'), T_RK = tw('Рокоссовский'), T_BO = tw('Под бомбами'), T_OS = tw('остатки'), T_TH = tw('Тысячи людей');
export const T11 = tw('Одиннадцатого августа'), T_ND = tw('мы недооценили'), T_DIV = tw('Ждали двести'), T_NAS = tw('а насчитали'), T_PL = tw('Гитлер меняет'), T_SO = tw('Танки Гудериана'), T_YE = tw('А под'), T_VY = tw('нацелен'), T_ZH = tw('наступает Жуков'), T30A = tw('Тридцатого августа'), T_800 = tw('бьют'), T6 = tw('Шестого сентября'), T_FREE = tw('город свободен'), T_GV = tw('Четыре дивизии'), T_GVS = tw('первыми');
export const T_PR = tw('Цена огромная'), T_760 = tw('За два'), T_N100 = tw('Немцы около'), T_TK = tw('И в'), T_AU = tw('На Москву они'), T_RAS = tw('Впереди распутица'), T_FR = tw('потом мороз'), FIN_T = tw('Два месяца которых') - 0.05, FIN2_T = tw('остались под') - 0.05, FIN3_T = tw('Смоленском', 1) - 0.05;

// ── камера (центр кадра — y 1000: сверху место под виджеты) ──
const c_ = (t: number, at: LL, z: number): Cam => ({t, at, z});
const CAM_RAW: Cam[] = [
  c_(0, [25.3, 53.55], 2.9), c_(T_500 + 0.6, [28.7, 53.95], 2.75), c_(T_Q + 1.9, [34.6, 54.95], 2.85), c_(e_('к Москве'), [34.6, 54.95], 2.95),
  c_(T_JUL + 1.7, [30.5, 54.35], 4.5), c_(T_SM - 0.2, [30.55, 54.38], 4.8), c_(T_RD + 1.4, [34.7, 54.95], 2.9), c_(T_HAL, [34.7, 54.95], 2.95), c_(T_HAL + 2.4, [32.6, 54.75], 3.9), c_(T_PI - 0.2, [32.0, 54.75], 4.3),
  c_(T_PI + 1.8, [31.35, 54.8], 6.8), c_(T15 - 0.1, [31.4, 54.8], 7.1), c_(T15 + 2.4, [32.045, 54.772], 46), c_(T_NI - 0.1, [32.045, 54.775], 50), c_(T_BR, [32.047, 54.785], 78), c_(T_FI - 0.1, [32.047, 54.785], 82), c_(T_FI + 1.4, [32.045, 54.783], 60), c_(T_YA - 0.1, [32.045, 54.783], 66),
  c_(T_YA + 2.0, [32.55, 55.02], 17), c_(T_3A - 0.2, [32.55, 55.02], 18.5), c_(T_3A + 1.6, [31.9, 54.88], 9.4), c_(T_PO - 0.1, [31.95, 54.88], 9.8), c_(T_PN + 0.5, [32.719, 54.923], 62), c_(T_OP - 1.2, [32.719, 54.923], 66),
  c_(T_OP + 2.0, [34.8, 55.05], 2.95), c_(T_NEW - 0.1, [34.8, 55.05], 3.05), c_(T_NEW + 1.6, [35.0, 55.05], 3.05), c_(T_5 - 0.1, [34.8, 55.0], 3.2), c_(T_5G + 0.7, [32.75, 55.17], 4.7), c_(T_NO - 0.1, [32.75, 55.17], 4.9), c_(T_NO + 1.5, [32.4, 54.9], 8.0), c_(T_KA - 0.1, [32.4, 54.88], 8.2),
  c_(T_KA + 1.6, [32.63, 54.1], 14), c_(T_TN - 0.1, [32.63, 54.1], 15.5), c_(T_TN + 1.7, [32.75, 54.8], 8.2), c_(T30 - 0.1, [32.75, 54.8], 8.8), c_(T30 + 2.0, [32.5, 54.7], 5.2), c_(T_RO - 0.1, [32.5, 54.7], 5.5), c_(T_RO + 2.0, [32.76, 54.95], 25), c_(T_BO - 0.2, [32.75, 54.94], 27), c_(T_BO + 1.4, [32.715, 54.922], 58), c_(e_('у этой переправы'), [32.715, 54.922], 70),
  c_(T11 + 2.4, [32.4, 54.75], 4.6), c_(T_DIV, [32.4, 54.75], 4.2), c_(T_PL - 0.1, [33.2, 54.8], 3.8), c_(T_PL + 1.4, [34.4, 54.8], 3.1), c_(T_SO + 0.1, [34.3, 54.7], 3.1), c_(T_SO + 2.4, [32.2, 51.35], 3.1), c_(T_YE - 0.6, [32.2, 51.3], 3.15),
  c_(T_YE + 0.9, [32.9, 53.75], 4.6), c_(T_YE + 2.5, [33.35, 54.6], 15), c_(T_ZH, [33.35, 54.6], 17), c_(T30A - 0.1, [33.3, 54.585], 22), c_(T30A + 1.4, [33.32, 54.58], 26), c_(T6, [33.3, 54.58], 27), c_(T6 + 2.4, [33.15, 54.58], 21), c_(T_PR - 0.2, [33.15, 54.58], 23),
  c_(T_PR + 1.9, [32.6, 54.75], 6.0), c_(T_AU - 0.2, [32.4, 54.75], 5.0), c_(T_AU + 1.7, [35.0, 55.0], 2.95), c_(FIN_T - 0.4, [35.0, 55.0], 3.1), c_(FIN_T + 1.9, [32.4, 54.95], 7.0), c_(END, [32.3, 54.92], 8.6),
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

// ── плашка даты; в начале дни войны бегут от 22 июня до 10 июля ──
export const RUN_E = e_('километров') - 0.3;
const rushU = (t: number) => Math.min(1, Math.max(0, (t + 0.25) / (RUN_E + 0.25)));   // доля из 18 дней
// путь по дням: 28 июня уже у Минска, дальше медленнее, к Березине и Днепру
export const rushAt = (t: number) => {
  const u = rushU(t), X = [0, 0.33, 1], Y = [0, 0.69, 1], M = [2.4, 0.95, 0.42], i = u < X[1] ? 0 : 1, h = X[i + 1] - X[i], v = (u - X[i]) / h, v2 = v * v, v3 = v2 * v;
  return Y[i] * (2 * v3 - 3 * v2 + 1) + M[i] * h * (v3 - 2 * v2 + v) + Y[i + 1] * (3 * v2 - 2 * v3) + M[i + 1] * h * (v3 - v2);
};
export const dayAt = (t: number) => Math.max(1, Math.round(18 * rushU(t)));
const PILL: [number, string, string, string][] = [
  [T_Q - 0.05, 'ИЮЛЬ – СЕНТЯБРЬ', '1941', 'СМОЛЕНСК'], [T_JUL - 0.1, '10 ИЮЛЯ', '1941', 'ДНЕПР'], [T_HAL - 0.05, '3 ИЮЛЯ', '1941', 'ДНЕВНИК'], [T_PI - 0.05, '10 ИЮЛЯ', '1941', 'НАСТУПЛЕНИЕ'], [T15 - 0.05, '15 ИЮЛЯ', '1941', 'СМОЛЕНСК'], [T_FI - 0.05, 'ИЮЛЬ', '1941', 'УЛИЧНЫЕ БОИ'],
  [T_YA - 0.05, '16 ИЮЛЯ', '1941', 'ЯРЦЕВО'], [T_3A - 0.05, 'ИЮЛЬ', '1941', 'ОКРУЖЕНИЕ'], [T_PO - 0.05, 'ИЮЛЬ', '1941', 'ПЕРЕПРАВА'], [T_OP - 0.05, 'ИЮЛЬ', '1941', 'К МОСКВЕ'], [T_NEW - 0.05, 'ИЮЛЬ', '1941', 'РЕЗЕРВЫ'], [T_5 - 0.05, 'КОНЕЦ ИЮЛЯ', '1941', 'КОНТРУДАР'], [T_KA - 0.05, 'ИЮЛЬ – АВГУСТ', '1941', 'РОСЛАВЛЬ'], [T_TN - 0.05, 'КОНЕЦ ИЮЛЯ', '1941', 'СТОП'],
  [T30 - 0.05, '30 ИЮЛЯ', '1941', 'ПРИКАЗ'], [T_RO - 0.05, 'НАЧАЛО АВГУСТА', '1941', 'ПРОРЫВ'], [T11 - 0.05, '11 АВГУСТА', '1941', 'ДНЕВНИК'], [T_PL - 0.05, 'АВГУСТ', '1941', 'НОВЫЙ ПЛАН'], [T_YE - 0.05, 'АВГУСТ', '1941', 'ЕЛЬНЯ'], [T30A - 0.05, '30 АВГУСТА', '1941', 'ЕЛЬНЯ'], [T6 - 0.05, '6 СЕНТЯБРЯ', '1941', 'ЕЛЬНЯ'], [T_GV - 0.05, '18 СЕНТЯБРЯ', '1941', 'ГВАРДИЯ'],
  [T_PR - 0.05, 'ИЮЛЬ – СЕНТЯБРЬ', '1941', 'ЦЕНА'], [T_AU - 0.05, 'ОСЕНЬ', '1941', 'К МОСКВЕ'], [T_RAS - 0.05, 'ОКТЯБРЬ', '1941', 'РАСПУТИЦА'], [T_FR - 0.05, 'НОЯБРЬ', '1941', 'МОРОЗ'],
];
export function dateAt(t: number) {
  if (t < T_Q - 0.05) { const d = 22 + Math.round(18 * rushU(t)); return {text: d <= 30 ? `${d} ИЮНЯ` : `${d - 30} ИЮЛЯ`, year: '1941', tag: 'ДЕНЬ ВОЙНЫ ' + dayAt(t)}; }
  let v = PILL[0]; for (const p of PILL) if (t >= p[0]) v = p; return {text: v[1], year: v[2], tag: v[3]};
}

const ph = (t: number, f: number) => ({t, f});
export type TLs = {t: number; f: number}[];
export const smo = (tl: TLs, t: number) => { let i = 0; while (i < tl.length - 1 && tl[i + 1].t <= t) i++; const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)], u = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))); return a.f + (b.f - a.f) * u * u * (3 - 2 * u); };
// ── фазы фронта (см. geo.ts); первые секунды фронт идёт по rushAt ──
export const FRONT_TL: TLs = [ph(0, 1), ph(T_PI + 0.3, 1), ph(T15 + 0.4, 2), ph(T_OP - 0.5, 2), ph(T_OP + 1.0, 3), ph(T_KA + 0.7, 3), ph(T_KG + 0.6, 4), ph(T_SO + 0.2, 4), ph(T_SO + 2.6, 5), ph(T6 + 0.1, 5), ph(T6 + 2.0, 6), ph(T_PR + 0.4, 6), ph(T_PR + 1.9, 7), ph(9999, 7)];
export const W2_TL: TLs = [ph(0, 0), ph(T_OP - 0.3, 0), ph(T_OP + 1.0, 1), ph(T30 + 0.4, 1), ph(T30 + 2.0, 2), ph(T_OS, 2), ph(T_TH + 1.6, 3), ph(9999, 3)], W2_ON: [number, number] = [T_PI + 0.2, T_TH + 1.8];
export const KA_TL: TLs = [ph(0, 0), ph(T_KG + 0.7, 0), ph(e_('в окружении') + 0.5, 1), ph(9999, 1)], KA_ON: [number, number] = [T_KA + 0.4, e_('в окружении') + 0.7];

// ── состояние мира ──
export const NIGHT_TL: TLs = [ph(0, 0), ph(T_HAL - 0.1, 0), ph(T_HAL + 0.8, 0.45), ph(T_PI - 0.2, 0.4), ph(T_PI + 0.7, 0), ph(T_NI - 0.5, 0), ph(T_NI + 0.5, 0.85), ph(T_FI - 0.2, 0.75), ph(T_FI + 0.9, 0.1), ph(T_YA, 0.05), ph(T_YA + 1, 0), ph(T_BO - 0.4, 0), ph(T_BO + 0.8, 0.3), ph(T_TH, 0.35), ph(T_TH + 1.2, 0.8), ph(T11, 0.75), ph(T11 + 1, 0.5), ph(T_DIV, 0.4), ph(T_PL, 0.1), ph(T_PL + 0.8, 0), ph(T_PR - 0.2, 0), ph(T_PR + 1, 0.4), ph(T_AU - 0.2, 0.4), ph(T_AU + 0.8, 0), ph(9999, 0)];
export const RAIN_TL: TLs = [ph(0, 0), ph(T_RAS - 0.3, 0), ph(T_RAS + 0.5, 1), ph(T_FR - 0.1, 0.9), ph(T_FR + 0.5, 0), ph(9999, 0)];
export const SNOW_TL: TLs = [ph(0, 0), ph(T_FR - 0.2, 0), ph(T_FR + 0.6, 0.95), ph(FIN_T, 0.9), ph(FIN_T + 1.4, 0), ph(9999, 0)];
export const DNEPR_TL: TLs = [ph(0, 0), ph(T_DN - 0.5, 0), ph(T_DN + 0.2, 1), ph(T_RD, 1), ph(T_RD + 0.8, 0), ph(9999, 0)];   // подсветка рубежа по Днепру
export const CROSS_ON: [number, number][] = [[T_PO + 0.6, T_OP + 0.6], [T_RO + 0.8, T11 + 0.8]];

export type Ring = {from: number; to: number; pts: LL[]; dur: number; color: string; fill?: boolean; dash?: boolean};
const circ = (c: LL, r: number, n = 48): LL[] => Array.from({length: n + 1}, (_, i) => [c[0] + r * 1.73 * Math.cos(-1.57 + i * 2 * Math.PI / n), c[1] - r * Math.sin(-1.57 + i * 2 * Math.PI / n)] as LL);
export const RINGS: Ring[] = [
  {from: T_Q + 0.5, to: T_JUL + 0.1, pts: circ(CITY.smolensk, 0.22), dur: 0.9, color: '#FFC531', fill: true}, {from: T_SM + 0.2, to: T_RD + 1.8, pts: circ(CITY.smolensk, 0.2), dur: 0.7, color: '#FFC531', fill: true},
  {from: T_KG - 0.2, to: T_TN + 0.1, pts: [...KACH_R, KACH_R[0]], dur: 1.0, color: '#FF5A4D'}, {from: T_YE + 1.2, to: T30A + 0.2, pts: [...BULGE_R, BULGE_R[0]], dur: 1.0, color: '#FFC531', dash: true},
  {from: FIN_T + 1.0, to: END, pts: circ(CITY.smolensk, 0.16), dur: 1.2, color: '#FFC531', fill: true},
];
// ── разрывы: сколько в секунду и где ──
export type Fire = {from: number; to: number; r: number; c: LL; d: [number, number]; water?: boolean; k?: number};
export const FIRES: Fire[] = [
  {from: 0.02, to: 1.1, r: 14, c: [24.2, 53.4], d: [0.9, 0.9]}, {from: 0.7, to: 2.2, r: 14, c: [26.4, 53.8], d: [0.9, 0.9]}, {from: 1.8, to: 3.4, r: 14, c: [28.4, 54.1], d: [0.8, 0.8]}, {from: 3.0, to: T_Q + 0.6, r: 11, c: [30.3, 54.4], d: [0.4, 0.9]},
  {from: T_Q + 1.2, to: T_JUL, r: 7, c: [32.1, 54.8], d: [0.5, 0.35]}, {from: T_JUL + 1.0, to: T_SM + 0.2, r: 8, c: [30.35, 54.4], d: [0.2, 0.7]}, {from: T_PI + 1.0, to: T15 + 0.4, r: 9, c: [31.5, 54.9], d: [0.7, 0.45]},
  {from: T15 + 0.8, to: T_NI, r: 9, c: [32.03, 54.765], d: [0.07, 0.022]}, {from: T_NI, to: T_FI, r: 5, c: [32.05, 54.782], d: [0.06, 0.02]}, {from: T_FI, to: T_YA + 0.2, r: 13, c: [32.045, 54.785], d: [0.07, 0.03]},
  {from: T_YA + 1.0, to: T_3A, r: 10, c: [32.66, 55.07], d: [0.12, 0.06]}, {from: T_3A + 0.8, to: T_PO, r: 11, c: [31.7, 54.9], d: [0.75, 0.25]}, {from: T_PN, to: T_OP, r: 8, c: [32.72, 54.923], d: [0.05, 0.022], water: true}, {from: T_PN, to: T_OP, r: 4, c: [32.72, 54.93], d: [0.08, 0.04]},
  {from: T_5G + 0.4, to: T_NO + 0.6, r: 13, c: [32.45, 55.05], d: [0.55, 0.55]}, {from: T_NO, to: T_KA, r: 10, c: [32.4, 54.95], d: [0.35, 0.3]}, {from: T_KA + 0.9, to: T_TN, r: 12, c: [32.62, 54.1], d: [0.22, 0.12]}, {from: T_TN + 0.8, to: T30, r: 10, c: [32.75, 54.95], d: [0.25, 0.35]},
  {from: T_RO + 1.0, to: T_BO + 0.4, r: 11, c: [32.8, 54.95], d: [0.12, 0.06]}, {from: T_BO + 0.2, to: T_TH + 0.5, r: 11, c: [32.72, 54.922], d: [0.06, 0.028], water: true}, {from: T_BO + 0.2, to: T_TH + 0.8, r: 6, c: [32.68, 54.925], d: [0.07, 0.035]},
  {from: T_YE + 1.6, to: T30A, r: 7, c: [33.45, 54.6], d: [0.12, 0.1]}, {from: T_800 - 0.1, to: T6 + 0.3, r: 26, c: [33.28, 54.575], d: [0.16, 0.085]}, {from: T6, to: T6 + 2.2, r: 9, c: [33.05, 54.58], d: [0.12, 0.08]},
  {from: T_AU + 1.0, to: FIN_T, r: 6, c: [35.4, 55.4], d: [1.3, 0.4], k: 0.9},
];
// ── дуги снарядов: откуда → куда ──
export type Arc = {from: number; to: number; a: LL; da: [number, number]; b: LL; db: [number, number]; n: number; ours: boolean};
export const ARCS: Arc[] = [
  {from: T_FI + 0.2, to: T_YA, a: [32.03, 54.735], da: [0.05, 0.005], b: [32.05, 54.80], db: [0.04, 0.01], n: 4, ours: false}, {from: T_FI + 0.4, to: T_YA, a: [32.05, 54.835], da: [0.05, 0.005], b: [32.03, 54.77], db: [0.04, 0.01], n: 4, ours: true},
  {from: T_800 - 0.15, to: T6 + 0.2, a: [33.70, 54.60], da: [0.02, 0.12], b: [33.35, 54.58], db: [0.1, 0.07], n: 11, ours: true}, {from: T_800 - 0.1, to: T6 + 0.2, a: [33.45, 54.80], da: [0.12, 0.01], b: [33.25, 54.61], db: [0.1, 0.04], n: 7, ours: true},
  {from: T_RO + 1.2, to: T_BO + 0.2, a: [33.05, 55.0], da: [0.02, 0.04], b: [32.75, 54.95], db: [0.05, 0.03], n: 4, ours: true},
];
// ── движущиеся объекты ──
export type Mover = {kind: 'truck' | 'train' | 'tank' | 'plane' | 'foot' | 'cav' | 'aid'; pts: LL[]; from: number; to: number; n: number; v: number; once?: boolean; k?: number; load?: boolean; gap?: number; enemy?: boolean};
const REV = <T,>(a: T[]) => [...a].reverse();
const L_ = (...p: LL[]): LL[] => p;
export const MOVERS: Mover[] = [
  ...RUSH.map((p, i): Mover => ({kind: 'tank', pts: p, from: -0.7, to: T_Q + 0.8, n: 4, v: 0.215, once: true, gap: 0.07, k: 1.15, enemy: true})), {kind: 'plane', pts: L_([23.5, 53.0], [27.0, 54.4], [31.5, 55.6]), from: 0.1, to: T_Q, n: 3, v: 0.3, k: 0.95, enemy: true},
  {kind: 'tank', pts: GOT, from: T_GOT - 0.3, to: T15 + 0.5, n: 4, v: 0.26, once: true, gap: 0.09, k: 1.15, enemy: true}, {kind: 'tank', pts: GUD, from: T_GUD - 0.2, to: T15 + 0.8, n: 4, v: 0.34, once: true, gap: 0.11, k: 1.15, enemy: true},
  ...INTO.map((p, i): Mover => ({kind: 'tank', pts: p, from: T_IN - 0.6 + i * 0.25, to: T_BR + 0.5, n: 2, v: 0.32, once: true, gap: 0.2, k: 1.35, enemy: true})),
  ...CUT.map((p, i): Mover => ({kind: 'tank', pts: p, from: T_YA + 0.9 + i * 0.3, to: T_3A + 0.2, n: 3, v: 0.32, once: true, gap: 0.14, k: 1.3, enemy: true})),
  {kind: 'truck', pts: SUP_W, from: T_PO + 0.8, to: T_OP + 0.3, n: 14, v: 0.055, load: true, k: 1.3}, {kind: 'plane', pts: L_([32.55, 55.03], [32.72, 54.924], [32.9, 54.82]), from: T_PN + 0.3, to: T_OP + 0.3, n: 2, v: 0.4, k: 1.3, enemy: true},
  ...RES.map((p, i): Mover => ({kind: 'train', pts: p, from: T_NEW - 0.1 + i * 0.12, to: T_5 + 0.7, n: 2, v: 0.2, k: 0.95})),
  ...STRIKE.map((g, i): Mover => ({kind: i === 3 || i === 4 ? 'tank' : 'cav', pts: g.p, from: T_5G + i * 0.32, to: T_NO + 1.0, n: 3, v: 0.21, once: true, gap: 0.13, k: 1.15})),
  ...KA_JAW.map((p): Mover => ({kind: 'tank', pts: p, from: T_KA + 0.6, to: T_TN + 0.2, n: 4, v: 0.42, once: true, gap: 0.13, k: 1.2, enemy: true})), ...KA_OUT.map((p): Mover => ({kind: 'foot', pts: p, from: T_KG - 0.4, to: e_('в окружении') + 0.5, n: 2, v: 0.3, once: true, gap: 0.25, k: 1.15})),
  ...ROK_IN.map((p, i): Mover => ({kind: i ? 'foot' : 'tank', pts: p, from: T_RK - 0.2 + i * 0.2, to: T_BO + 1.0, n: 4, v: 0.33, once: true, gap: 0.14, k: 1.25})),
  {kind: 'foot', pts: OUT_E[0], from: T_RO + 1.4, to: T11 + 0.4, n: 16, v: 0.05, k: 1.3}, {kind: 'aid', pts: OUT_E[0], from: T_BO - 0.2, to: T11 + 0.4, n: 6, v: 0.05, k: 1.25}, {kind: 'plane', pts: L_([32.52, 54.99], [32.72, 54.924], [32.92, 54.86]), from: T_BO, to: T_TH + 1.6, n: 3, v: 0.36, k: 1.35, enemy: true}, {kind: 'plane', pts: L_([32.9, 55.0], [32.71, 54.918], [32.5, 54.84]), from: T_BO + 0.9, to: T_TH + 1.4, n: 2, v: 0.33, k: 1.35, enemy: true},
  {kind: 'tank', pts: GUD_S, from: T_SO + 0.3, to: T_YE + 0.6, n: 5, v: 0.27, once: true, gap: 0.09, k: 1.15, enemy: true},
  ...YE_HIT.map((p, i): Mover => ({kind: i % 2 ? 'foot' : 'tank', pts: p, from: T6 - 0.6 + i * 0.12, to: T_GV + 0.4, n: 3, v: 0.3, once: true, gap: 0.16, k: 1.25})), ...YE_OUT.map((p): Mover => ({kind: 'tank', pts: p, from: T6 + 0.2, to: T_GV + 0.2, n: 3, v: 0.4, once: true, gap: 0.18, k: 1.2, enemy: true})),
  ...TYPH.map((p, i): Mover => ({kind: 'tank', pts: p, from: T_AU + 1.0 + i * 0.2, to: FIN_T + 0.3, n: 5, v: 0.13, once: true, gap: 0.07, k: 1.1, enemy: true})),
];
export type Line = {from: number; to: number; pts: LL[]; kind: 'rail' | 'road' | 'hwy'; dur: number};
export const LINES: Line[] = [
  {from: T_Q + 1.0, to: T_JUL + 0.2, pts: HWY_E, kind: 'hwy', dur: 1.4}, {from: T_RD + 0.1, to: T_HAL + 1.4, pts: HWY_E, kind: 'hwy', dur: 1.8}, {from: T_YA + 0.6, to: T_3A + 0.8, pts: HWY, kind: 'hwy', dur: 0.4}, {from: T_PO + 0.4, to: T_OP + 0.6, pts: SUP_W, kind: 'road', dur: 0.9}, {from: T_OP + 0.4, to: T_NEW + 0.6, pts: HWY_E, kind: 'hwy', dur: 1.2},
  ...RES.map((p, i): Line => ({from: T_NEW - 0.1 + i * 0.1, to: T_5 + 0.8, pts: p, kind: 'rail', dur: 1.2})), {from: T_RO + 1.0, to: T11 + 0.4, pts: OUT_E[0], kind: 'road', dur: 0.6}, {from: T_AU + 0.6, to: FIN_T + 0.4, pts: HWY_E, kind: 'hwy', dur: 1.4},
];

// подписи на карте (постоянного размера)
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number; hide?: [number, number][]; col?: string}[] = [
  {t: 'ДНЕПР', at: [30.8, 54.2], z: [4.0, 5.6], sz: 26, col: '#A9D0FF'}, {t: 'ДНЕПР', at: [31.78, 54.722], z: [8.8, 13], sz: 24, col: '#A9D0FF'}, {t: 'ДНЕПР', at: [32.105, 54.792], z: [40, 90], sz: 28, col: '#BFE0FF'}, {t: 'ДНЕПР', at: [32.66, 54.905], z: [40, 90], sz: 28, col: '#BFE0FF', hide: [[T_BO - 0.3, T11 + 1]]}, {t: 'ДНЕПР', at: [32.95, 54.955], z: [16, 32], sz: 24, col: '#A9D0FF', hide: [[T_YE - 0.5, T_PR + 1]]}, {t: 'ВОПЬ', at: [32.735, 55.135], z: [14, 30], sz: 22, col: '#A9D0FF'}, {t: 'ДЕСНА', at: [33.345, 54.475], z: [16, 32], sz: 22, col: '#A9D0FF', hide: [[T_ZH, T_GV + 0.3]]},
];
export type Ruler = {from: number; to: number; a: LL; b: LL; label: string; left?: boolean};
export const RULERS: Ruler[] = [{from: T_400 - 0.2, to: T_HAL + 0.4, a: [32.25, 54.25], b: [37.7, 55.2], label: '400 КМ'}];
// плашки частей на карте
export type Chip = {n: string; at: LL | ((t: number) => LL); from: number; to: number; ours: boolean};
export const CHIPS: Chip[] = [
  {n: '«ЦЕНТР»', at: [29.55, 54.5], from: T_CEN + 0.2, to: T_SM + 0.6, ours: false}, {n: 'ГУДЕРИАН', at: [30.75, 54.47], from: T_GUD, to: T15 + 0.3, ours: false},
  {n: 'ТАНКИ ГОТА', at: [32.42, 55.15], from: T_CUT - 0.2, to: T_3A - 0.1, ours: false}, {n: '20-я АРМИЯ', at: [31.25, 54.88], from: T_3A + 0.6, to: T_PO + 0.6, ours: true}, {n: '19-я АРМИЯ', at: [31.95, 55.01], from: T_3A + 0.85, to: T_PO + 0.6, ours: true}, {n: '16-я АРМИЯ', at: [32.15, 54.86], from: T_3A + 1.1, to: T_PO + 0.6, ours: true},
  {n: 'НОВЫЕ АРМИИ', at: [35.4, 54.85], from: T_NEW + 0.8, to: T_5 + 0.2, ours: true}, ...STRIKE.map((g, i): Chip => ({n: g.n, at: g.at, from: T_5G + 0.1 + i * 0.32, to: T_NO + 0.8, ours: true})), {n: 'КАЧАЛОВ', at: [32.62, 54.165], from: T_KA + 0.8, to: e_('в окружении') + 0.2, ours: true},
  {n: 'РОКОССОВСКИЙ', at: [33.0, 55.0], from: T_RK, to: T_BO + 0.3, ours: true}, {n: 'ДВЕ АРМИИ', at: [32.56, 54.9], from: T_RO + 1.2, to: T_BO + 0.5, ours: true}, {n: 'ГУДЕРИАН', at: [32.2, 53.35], from: T_SO + 0.6, to: T_YE, ours: false}, {n: 'НЕМЕЦКИЙ ВЫСТУП', at: [33.2, 54.51], from: T_YE + 1.6, to: T30A - 0.1, ours: false},
];

export type WK = 'hook' | 'halder1' | 'halder2' | 'pincer' | 'blocks' | 'ring3' | 'five' | 'speed' | 'order' | 'rok' | 'divs' | 'guards' | 'loss' | 'tanks' | 'season';
export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number; under?: boolean}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string}
  | {k: 'title'; from: number; to: number; a: string; b: string; y?: number}
  | {k: WK; from: number; to: number; y: number};
const RED = '#FF5A4D', W_ = '#FFFFFF', YL = '#FFC531';
const Y = 470;
const st = (from: number, to: number, text: string, color: string, o: {rot?: number; size?: number; y?: number} = {}): Call => ({k: 'stamp', from, to, text, color, y: Y, rot: -3, size: 70, ...o});
const ti = (from: number, to: number, a: string, b: string): Call => ({k: 'title', from, to, a, b, y: 430});
const wg = (k: WK, from: number, to: number, y = 430): Call => ({k, from, to, y});
const P_ = PHOTOS;
const CALLS_RAW: Call[] = [
  wg('hook', -0.6, T_Q - 0.08), ti(T_Q - 0.03, T_ZD - 0.12, 'БОИ ПОД СМОЛЕНСКОМ', 'ДВА МЕСЯЦА'), st(T_ZD - 0.03, T_JUL - 0.2, 'КАК ОНИ ЗАДЕРЖАЛИ НЕМЦЕВ?', YL, {rot: 3, size: 60}),
  ti(T_JUL - 0.05, T_CEN - 0.12, 'ИЮЛЬ', 'СОРОК ПЕРВОГО'), ...(P_.pontoon ? [] : [st(T_CEN + 0.1, T_SM - 0.12, 'НЕМЦЫ ВЫХОДЯТ К ДНЕПРУ', W_, {size: 60})]), ti(T_SM - 0.05, T_RD - 0.1, 'ВПЕРЕДИ', 'СМОЛЕНСК'), st(T_RD - 0.03, T_400 - 0.12, 'ДАЛЬШЕ ДОРОГА НА МОСКВУ', W_, {rot: 3, size: 60}), {k: 'counter', from: T_400 - 0.05, to: T_HAL - 0.12, n: 400, text: 'КИЛОМЕТРОВ ДО МОСКВЫ', y: 430},
  wg('halder1', T_HAL - 0.05, T_PI - 0.12), P_.tanks ? st(T_PI + 0.35, T_GOT - 0.12, 'ДВЕ ТАНКОВЫЕ ГРУППЫ', YL, {rot: 3, size: 66}) : ti(T_PI - 0.05, T_GOT - 0.12, 'НА ГОРОД ИДУТ', 'ДВЕ ТАНКОВЫЕ ГРУППЫ'), wg('pincer', T_GOT - 0.05, T15 - 0.12), ti(T15 - 0.05, T_NI - 0.15, '15 ИЮЛЯ', 'НЕМЦЫ В СМОЛЕНСКЕ'), st(T_BR + 0.45, T_FI - 0.12, 'МОСТЫ ВЗОРВАНЫ', YL, {rot: 3, size: 78}), wg('blocks', T_FI - 0.05, (P_.ruins ? T_KV : T_YA) - 0.12),
  ti(T_YA - 0.03, T_CUT - 0.1, 'ТАНКИ ГОТА', 'БЕРУТ ЯРЦЕВО'), st(T_CUT, T_3A - 0.12, 'ШОССЕ ПЕРЕРЕЗАНО', RED, {rot: 3, size: 76}), wg('ring3', T_3A - 0.05, T_PO - 0.12), ti(T_PO - 0.05, T_OP - 0.15, 'ПОНТОНЫ', 'У СОЛОВЬЁВА'),
  ti(T_OP - 0.03, T_NEW - 0.12, 'ДОРОГА НА МОСКВУ', 'ОТКРЫТА?'), st(T_NEW - 0.03, T_5 - 0.12, 'ПОДОШЛИ НОВЫЕ АРМИИ', YL, {rot: 3, size: 66}), wg('five', T_5 - 0.05, T_NO - 0.12), st(T_NO - 0.03, T_KA - 0.12, 'СМОЛЕНСК НЕ ВЕРНУТЬ', RED, {size: 70}), ti(T_KA - 0.03, T_KG - 0.1, 'ГРУППА', 'ГЕНЕРАЛА КАЧАЛОВА'), st(T_KG - 0.02, T_TN - 0.12, 'ГИБНЕТ В ОКРУЖЕНИИ', RED, {rot: 3, size: 68}),
  wg('speed', T_TN - 0.05, T30 - 0.12), wg('order', T30 - 0.05, T_RO - 0.12), wg('rok', T_RO - 0.03, T_BO - 0.12), st(T_BO - 0.03, T_TH - 0.12, 'ПОД БОМБАМИ, ПО ПОНТОНАМ', W_, {size: 58}), ti(T_TH - 0.03, T11 - 0.12, 'ТЫСЯЧИ ЛЮДЕЙ', 'ОСТАЛИСЬ ТАМ НАВСЕГДА'),
  wg('halder2', T11 - 0.05, T_DIV - 0.12), wg('divs', T_DIV - 0.05, T_PL - 0.12), ti(T_PL - 0.03, T_SO - 0.12, 'ГИТЛЕР', 'МЕНЯЕТ ПЛАН'), {k: 'card', from: T_SO - 0.05, to: T_YE - 0.12, who: 'Г', name: 'ГЕЙНЦ ГУДЕРИАН', text: 'Идёт на юг, к Киеву', portrait: 'guderian', y: 430},
  ti(T_YE - 0.03, T_VY - 0.12, 'ЕЛЬНИНСКИЙ', 'ВЫСТУП'), st(T_VY - 0.03, T_ZH - 0.1, 'НАЦЕЛЕН НА МОСКВУ', RED, {size: 72}), {k: 'card', from: T_ZH - 0.05, to: T_800 - 0.1, who: 'Ж', name: 'ГЕОРГИЙ ЖУКОВ', text: 'Командует Резервным фронтом, бьёт по выступу', portrait: 'zhukov', y: 430}, {k: 'counter', from: T_800 - 0.02, to: T6 - 0.1, n: 800, text: 'ОРУДИЙ', y: 430},
  ...(P_.yelnya ? [] : [ti(T6 - 0.03, T_GV - 0.12, '6 СЕНТЯБРЯ', 'ЕЛЬНЯ СВОБОДНА')]), ...(P_.yelnya ? [st(T_FREE - 0.05, T_GV - 0.12, 'ЕЛЬНЯ СВОБОДНА', YL, {rot: 3, size: 76})] : []), wg('guards', T_GV - 0.05, T_PR - 0.12),
  st(T_PR - 0.03, T_760 - 0.12, 'ЦЕНА ОГРОМНАЯ', RED, {rot: 3, size: 82}), wg('loss', T_760 - 0.05, T_TK - 0.1), wg('tanks', T_TK - 0.05, T_AU - 0.12), ti(T_AU - 0.03, T_RAS - 0.12, 'НА МОСКВУ', 'ТОЛЬКО ОСЕНЬЮ'), wg('season', T_RAS - 0.05, FIN_T - 0.12),
];

// ── стрелки ──
export type Path = {from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string; x?: boolean; tl?: TLs; f?: (t: number) => number};
const GRY = '#C3CAD6', OUR = '#FF6A5A', YEL = '#FFC531';
const P = (from: number, to: number, pts: LL[], color: string, dur: number, w = 15, o: Partial<Path> = {}): Path => ({from, to, pts, color, dur, arrow: true, w, ...o});
const rushF = (t: number) => Math.min(1, 0.06 + 0.94 * rushAt(t));
export const PATHS: Path[] = [
  ...RUSH.map((p, i) => P(-1, T_Q + 0.6, p, GRY, 1, i === 2 ? 14 : 22, {f: rushF})), P(T_Q + 0.9, T_JUL - 0.1, TO_MSK_X, GRY, 1.9, 24, {x: true}), P(T_RD + 0.2, T_HAL + 0.8, TO_MSK, GRY, 2.6, 14, {dash: '24 14'}),
  P(T_GOT - 0.2, T15 + 0.6, GOT, GRY, 3.0, 22), P(T_GUD - 0.2, T15 + 0.6, GUD, GRY, 2.2, 22), ...INTO.map((p, i) => P(T_IN - 0.5 + i * 0.2, T_NI + 0.8, p, GRY, 1.6, 20)), ...CUT.map((p, i) => P(T_YA + 0.7 + i * 0.25, T_3A + 0.3, p, GRY, 1.9, 22)), P(T_3A + 1.0, T_PO + 0.3, GUD_YE, GRY, 1.4, 16),
  P(T_OP + 0.5, T_NEW + 0.7, TO_MSK, GRY, 2.2, 18, {dash: '26 15'}), P(T_NEW + 0.9, T_5 + 0.6, RES_LINE, YEL, 1.7, 9, {arrow: false, dash: '18 12'}), ...STRIKE.map((g, i) => P(T_5G - 0.1 + i * 0.32, T_NO + 1.2, g.p, OUR, 1.7, 20)), ...TO_SM.map((p, i) => P(T_NO + 0.4 + i * 0.2, T_KA + 0.2, p, OUR, 0.9, 16, {x: true})),
  ...KA_JAW.map((p, i) => P(T_KA + 0.5 + i * 0.2, T_TN + 0.2, p, GRY, 2.0, 20)), ...KA_OUT.map((p, i) => P(T_KG - 0.3 + i * 0.2, T_TN - 0.2, p, OUR, 0.8, 12, {x: true})), P(T_TN + 1.0, T30 + 0.4, [[32.6, 55.0], [32.95, 55.02], [33.25, 55.05]], GRY, 1.6, 20, {x: true}), P(T_NM - 0.3, T30 + 0.4, [[33.2, 54.58], [33.5, 54.64], [33.78, 54.7]], GRY, 1.3, 20, {x: true}),
  ...ROK_IN.map((p, i) => P(T_RK - 0.2 + i * 0.2, T_BO + 0.6, p, OUR, 1.6, 20)), ...OUT_E.map((p, i) => P(T_RO + 1.6 + i * 0.3, T_BO + 0.8, p, YEL, 1.8, 11, {dash: '18 12'})), P(T_PL + 0.5, T_SO + 0.8, TO_MSK, GRY, 1.0, 16, {dash: '24 14', x: true}), P(T_SO + 0.2, T_YE + 0.4, TO_KIEV, GRY, 2.6, 24),
  P(T_VY - 0.2, T30A, YE_MSK, GRY, 1.6, 18, {dash: '24 14'}), ...YE_HIT.map((p, i) => P(T_ZH + 0.1 + i * 0.18, T_GV + 0.2, p, OUR, T6 + 1.0 - T_ZH, 19)), ...YE_OUT.map(p => P(T6 + 0.2, T_GV + 0.4, p, GRY, 1.8, 15, {dash: '18 12'})), ...TYPH.map((p, i) => P(T_AU + 0.9 + i * 0.25, FIN_T + 0.2, p, GRY, 5.6, 22)),
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'; below?: boolean};
const WH = '#FFFFFF', AMB = '#FFC531', GR = '#C9CED8';
export const MARKERS: Marker[] = [
  {from: 0.05, to: 2.6, at: CITY.brest, label: 'БРЕСТ', color: GR}, {from: 0.7, to: T_Q + 0.9, at: CITY.minsk, label: 'МИНСК', color: GR}, {from: 1.6, to: T_JUL + 1.0, at: CITY.smolensk, label: 'СМОЛЕНСК', color: AMB, below: true}, {from: T_Q + 1.0, to: T_JUL + 0.5, at: CITY.moscow, label: 'МОСКВА', color: WH, side: 'left', below: true},
  {from: T_JUL + 1.2, to: T_RD + 0.8, at: CITY.vitebsk, label: 'ВИТЕБСК', color: GR}, {from: T_JUL + 1.2, to: T_RD + 0.8, at: CITY.orsha, label: 'ОРША', color: WH}, {from: T_JUL + 1.2, to: T_RD + 0.8, at: CITY.mogilev, label: 'МОГИЛЁВ', color: WH}, {from: T_JUL + 1.2, to: T15 + 1.0, at: CITY.smolensk, label: 'СМОЛЕНСК', color: AMB, below: true}, {from: T_RD + 0.8, to: T_HAL + 1.8, at: CITY.moscow, label: 'МОСКВА', color: WH, below: true}, {from: T_GOT + 0.1, to: T15 + 0.8, at: CITY.yartsevo, label: 'ЯРЦЕВО', color: WH, side: 'left', below: true}, {from: T_GOT - 0.05, to: T15 + 0.8, at: CITY.vitebsk, label: 'ВИТЕБСК', color: GR, below: true},
  {from: T_YA + 0.8, to: T_PO + 0.8, at: CITY.yartsevo, label: 'ЯРЦЕВО', color: AMB}, {from: T_YA + 1.4, to: T_PO + 1.0, at: CITY.smolensk, label: 'СМОЛЕНСК', color: WH, below: true}, {from: T_3A + 1.6, to: T_PO + 1.2, at: CITY.solov, label: 'СОЛОВЬЁВО', color: AMB, below: true}, {from: T_OP + 0.9, to: T_5 + 0.8, at: CITY.moscow, label: 'МОСКВА', color: WH, below: true}, {from: T_OP + 0.7, to: T_5 + 0.8, at: CITY.smolensk, label: 'СМОЛЕНСК', color: GR, below: true}, {from: T_NEW + 1.0, to: T_5 + 0.6, at: CITY.vyazma, label: 'ВЯЗЬМА', color: WH, below: true}, {from: T_NEW + 1.0, to: T_5 + 0.6, at: CITY.rzhev, label: 'РЖЕВ', color: WH},
  {from: T_5 + 1.2, to: T_KA + 1.0, at: CITY.smolensk, label: 'СМОЛЕНСК', color: AMB, below: true}, {from: T_5 + 1.2, to: T_KA + 0.6, at: CITY.yelnya, label: 'ЕЛЬНЯ', color: GR, below: true}, {from: T_5 + 1.2, to: T_TN + 0.8, at: CITY.roslavl, label: 'РОСЛАВЛЬ', color: WH, below: true}, {from: T_TN + 0.9, to: T_RO + 1.4, at: CITY.smolensk, label: 'СМОЛЕНСК', color: WH, side: 'left', below: true}, {from: T_TN + 0.9, to: T_RO + 1.4, at: CITY.yartsevo, label: 'ЯРЦЕВО', color: WH, side: 'left'}, {from: T_TN + 0.9, to: T_RO + 0.8, at: CITY.yelnya, label: 'ЕЛЬНЯ', color: WH, below: true},
  {from: T_RO + 1.4, to: T_BO + 0.6, at: CITY.solov, label: 'СОЛОВЬЁВО', color: AMB, below: true}, {from: T_RO + 1.4, to: T_BO + 0.5, at: CITY.yartsevo, label: 'ЯРЦЕВО', color: WH}, {from: T11 + 1.2, to: T_SO + 1.4, at: CITY.smolensk, label: 'СМОЛЕНСК', color: GR, below: true}, {from: T11 + 1.2, to: T_PL + 0.4, at: CITY.yelnya, label: 'ЕЛЬНЯ', color: GR}, {from: T_PL + 0.5, to: T_SO + 1.2, at: CITY.moscow, label: 'МОСКВА', color: WH, below: true},
  {from: T_SO + 1.4, to: T_YE + 0.7, at: CITY.kiev, label: 'КИЕВ', color: AMB}, {from: T_SO + 1.0, to: T_YE + 0.6, at: CITY.bryansk, label: 'БРЯНСК', color: GR}, {from: T_SO + 1.4, to: T_YE + 0.6, at: CITY.gomel, label: 'ГОМЕЛЬ', color: GR, side: 'left'}, {from: T_YE + 1.2, to: T_PR + 0.8, at: CITY.yelnya, label: 'ЕЛЬНЯ', color: AMB, side: 'left'}, {from: T_PR + 1.2, to: T_AU + 0.5, at: CITY.smolensk, label: 'СМОЛЕНСК', color: WH, below: true}, {from: T_PR + 1.2, to: T_AU + 0.4, at: CITY.yelnya, label: 'ЕЛЬНЯ', color: WH, below: true},
  {from: T_AU + 0.9, to: FIN_T + 1.0, at: CITY.moscow, label: 'МОСКВА', color: AMB, below: true}, {from: T_AU + 0.7, to: END, at: CITY.smolensk, label: 'СМОЛЕНСК', color: AMB, below: true}, {from: T_AU + 1.0, to: FIN_T + 0.8, at: CITY.vyazma, label: 'ВЯЗЬМА', color: WH, below: true},
];

// ── фото-плашки ──
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: T_CEN + 0.05, to: T_SM - 0.12, img: 'pontoon', cap: 'НЕМЕЦКИЙ ТАНК НА ПЕРЕПРАВЕ', rot: -1.2}, {from: T_PI - 0.05, to: T_GOT - 0.12, img: 'tanks', cap: 'НЕМЕЦКАЯ КОЛОННА', rot: 1.2}, {from: T_KV - 0.05, to: T_YA - 0.12, img: 'ruins', cap: 'ГОРОД ПОСЛЕ БОЁВ', rot: -1.2}, {from: T6 - 0.05, to: T_GV - 0.12, img: 'yelnya', cap: 'КОЛОННА КРАСНОЙ АРМИИ', rot: 1.2},
];
export const PLATES: Plate[] = PLATES_RAW.filter(p => PHOTOS[p.img]);
const HGT: Record<string, number> = {counter: 260, stamp: 130, card: 190, title: 190, hook: 350, halder1: 385, halder2: 385, pincer: 330, blocks: 300, ring3: 290, five: 320, speed: 355, order: 325, rok: 385, divs: 400, guards: 330, loss: 440, tanks: 330, season: 330};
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
}
// день сражения: 10 июля — первый, 10 сентября — шестьдесят третий
export const DAY_K: [number, number][] = [[T_PI, 1], [T15, 6], [T_NI, 6], [T_YA, 7], [T_3A, 8], [T_5, 14], [T_NO, 20], [T_TN, 20], [T30, 21], [T_RO, 23], [T11 - 0.3, 27], [T11, 33], [T_PL, 33], [T_PL + 1, 43], [T_YE, 48], [T30A, 52], [T_800 + 0.6, 52], [T6, 59], [T_GV, 60], [T_GV + 2, 63], [9999, 63]];
