import {PHOTOS} from './theme';
import words from './audio-words.json';
import {project, CITY, MAP_W, LL, ORL, MSK, RAIL, ORL_IN, ORL_NEAR, ARMY50, DODGE, DODGE2, REPEL, EASTW, TO_STAL, TO_KASH, BELOV, JAW_E, JAW_E1, JAW_W, REG999, GETMAN, BACK, PUSH_OUT, EVAC, GUNS} from './geo';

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

// ── опорные моменты ──
export const T_Q = tw('Как Тулу'), T_NO = tw('а Гудериан'), T_OKT = tw('Конец октября'), T_KV = tw('Кольцо под'), T_KUR = tw('курсанты задержали'), T_YUG = tw('А с юга'), T_STO = tw('На их пути'), T_ONE = tw('От неё'), T_170 = tw('сто семьдесят');
export const T_29 = tw('Двадцать девятого'), T_4 = tw('в четырёх'), T_50 = tw('Пятидесятая'), T_NEP = tw('и ещё только'), T_GAR = tw('В Туле'), T_NK = tw('полк НКВД'), T_ZEN = tw('зенитчики и'), T_RAB = tw('рабочий полк'), T_15 = tw('полторы тысячи'), T_4D = tw('за четыре');
export const T_30 = tw('Утром тридцатого'), T_40 = tw('сорок танков'), T_2Z = tw('Их встречают'), T_DVE = tw('две зенитки'), T_VOL = tw('Командует'), T_20 = tw('ему двадцать'), T_UP = tw('Зенитки бьют'), T_14 = tw('четырнадцать машин'), T_SAM = tw('Сам Волнянский');
export const T_ROV = tw('Рядом танки'), T_VRY = tw('и врываются'), T_OTB = tw('Их отбрасывают'), T_3D = tw('За три'), T_38 = tw('тридцать восемь'), T_GUD = tw('Гудериан потом'), T_VZ = tw('взять город');
export const T_KR = tw('Тула становится'), T_BAR = tw('На улицах'), T_ZAV = tw('Главные заводы'), T_VOS = tw('на восток'), T_NO2 = tw('но в'), T_CHI = tw('чинят'), T_PUS = tw('и пушки'), T_PUL = tw('пулемёты'), T_MIN = tw('и миномёты');
export const T_OBH = tw('Тогда Гудериан'), T_VO = tw('с востока'), T_18 = tw('Восемнадцатого'), T_PRO = tw('прорывает'), T_POT = tw('Потеряны'), T_VEN = tw('и Венёв'), T_25 = tw('Двадцать пятого'), T_KAS = tw('у Каширы'), T_100 = tw('до Москвы'), T_TAM = tw('Там их'), T_BEL = tw('а конница'), T_NAZ = tw('отбрасывает назад');
export const T_OST = tw('Остаётся последний'), T_ZAM = tw('замкнуть'), T_2D = tw('Второго декабря'), T_NAV = tw('Навстречу им'), T_3DK = tw('Третьего декабря'), T_ZHD = tw('железная'), T_SHO = tw('и шоссе'), T_KL = tw('Между клещами'), T_10 = tw('десять километров');
export const T_ZHU = tw('Жуков звонит'), T_DVA = tw('Тот уже'), T_VYA = tw('второй раз'), T_V3 = tw('В третий'), T_MNO = tw('Не считаете'), T_BOL = tw('Болдин отвечает'), T_ESL = tw('Если бы'), T_ZAN = tw('Гудериан немедленно');
export const T_17 = tw('Семнадцать часов'), T_SEV = tw('С севера'), T_SOE = tw('Они соединяются'), T_OTK = tw('и дорога'), T_MOR = tw('Мороз'), T_35 = tw('тридцать пять'), T_GOR = tw('У немцев'), T_PEH = tw('пехота с'), T_6 = tw('В ночь'), T_PRI = tw('Гудериан приказывает'), T_POS = tw('По его'), T_VPE = tw('впервые');
export const FIN_T = tw('Битва за') - 0.05, FIN2_T = tw('сорок три') - 0.05, FIN3_T = tw('Последние десять') - 0.05, FIN4_T = tw('Гудериан так', 1) - 0.05;

// ── камера (центр кадра — y 1000: сверху место под виджеты) ──
const c_ = (t: number, at: LL, z: number): Cam => ({t, at, z});
const CAM_RAW: Cam[] = [
  c_(0, [37.63, 54.24], 7.4), c_(T_OKT - 0.65, [37.6, 54.27], 9.6), c_(T_OKT + 0.7, [36.35, 55.12], 3.62), c_(T_YUG - 0.2, [36.4, 55.1], 3.7), c_(T_ONE, [36.9, 54.98], 3.95), c_(T_170 + 0.5, [37.05, 54.98], 4.2),
  c_(T_29 + 1.55, [37.545, 54.13], 32), c_(T_50 - 0.2, [37.553, 54.137], 38), c_(T_50 + 1.4, [36.8, 54.0], 8.2), c_(T_GAR - 0.5, [36.98, 54.04], 9.6), c_(T_GAR + 1.7, [37.605, 54.166], 45), c_(T_30 - 0.2, [37.603, 54.163], 53),
  c_(T_30 + 1.4, [37.567, 54.138], 84), c_(T_2Z - 0.1, [37.572, 54.142], 96), c_(T_DVE + 0.3, [37.582, 54.1505], 124), c_(T_UP - 0.1, [37.583, 54.152], 140), c_(T_UP + 1.0, [37.578, 54.1475], 124), c_(T_SAM - 0.1, [37.577, 54.147], 116), c_(T_SAM + 1.2, [37.584, 54.1555], 165), c_(T_ROV - 0.1, [37.583, 54.1555], 172),
  c_(T_ROV + 1.2, [37.571, 54.158], 98), c_(T_OTB, [37.573, 54.161], 106), c_(T_3D - 0.1, [37.573, 54.155], 86), c_(T_GUD - 0.1, [37.58, 54.15], 56), c_(T_KR - 0.2, [37.585, 54.155], 50), c_(T_KR + 1.5, [37.61, 54.184], 76), c_(T_ZAV - 0.1, [37.612, 54.185], 84), c_(T_ZAV + 1.6, [37.8, 54.215], 26), c_(T_NO2 - 0.1, [37.83, 54.22], 24), c_(T_NO2 + 1.4, [37.618, 54.188], 62), c_(T_OBH - 0.2, [37.62, 54.189], 70),
  c_(T_OBH + 1.8, [37.92, 54.12], 11), c_(T_18 - 0.1, [38.0, 54.1], 12.5), c_(T_POT - 0.1, [38.08, 54.14], 14), c_(T_25 - 0.2, [38.15, 54.2], 13.5), c_(T_25 + 1.6, [38.05, 54.52], 9.6), c_(T_100, [38.03, 54.6], 8.2), c_(T_100 + 1.5, [37.95, 55.065], 5.7), c_(T_TAM - 0.2, [37.95, 55.045], 5.9), c_(T_TAM + 1.3, [38.17, 54.72], 21), c_(T_BEL + 0.6, [38.2, 54.68], 19), c_(T_OST - 0.1, [38.17, 54.66], 17),
  c_(T_OST + 1.5, [37.6, 54.24], 11.5), c_(T_2D - 0.1, [37.6, 54.26], 13), c_(T_NAV, [37.62, 54.29], 14.5), c_(T_3DK - 0.1, [37.58, 54.3], 15.5), c_(T_3DK + 1.5, [37.56, 54.322], 23.5), c_(T_KL - 0.1, [37.55, 54.328], 25), c_(T_KL + 1.3, [37.38, 54.345], 35), c_(T_ZHU - 0.2, [37.378, 54.345], 37), c_(T_ZHU + 1.8, [37.58, 54.23], 17), c_(T_V3, [37.59, 54.22], 19), c_(T_BOL, [37.6, 54.21], 21), c_(T_17 - 0.3, [37.61, 54.2], 26),
  c_(T_17 + 1.2, [37.53, 54.305], 27), c_(T_SEV, [37.525, 54.33], 23), c_(T_SOE + 0.2, [37.52, 54.355], 20.5), c_(T_MOR - 0.2, [37.52, 54.365], 19.5), c_(T_MOR + 1.3, [37.62, 54.33], 14), c_(T_GOR + 0.5, [37.62, 54.33], 15.5), c_(T_6 - 0.2, [37.58, 54.33], 16.5), c_(T_6 + 1.6, [37.75, 54.24], 11), c_(T_POS, [37.78, 54.2], 10), c_(FIN_T - 0.1, [37.75, 54.18], 9.6), c_(FIN_T + 2.0, [37.58, 54.25], 8.2), c_(END, [37.55, 54.25], 7.4),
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
// ── фронт: фаза → фаза; в хуке 43 дня пролетают за 4 секунды и отматываются назад ──
const ph = (t: number, f: number) => ({t, f});
export type TLs = {t: number; f: number}[];
export const smo = (tl: TLs, t: number) => { let i = 0; while (i < tl.length - 1 && tl[i + 1].t <= t) i++; const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)], u = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))); return a.f + (b.f - a.f) * u * u * (3 - 2 * u); };
export const HOOK_E = T_OKT - 0.65;
export const hookU = (t: number) => Math.min(1, Math.max(0, (t + 0.2) / (T_NO + 1.35 + 0.2)));
export const DAYS = 43, hookDay = (t: number) => Math.min(DAYS, 1 + Math.floor(DAYS * hookU(t) * 0.999));
export const FRONT_TL: TLs = [ph(-0.7, 1), ph(0.3, 3), ph(0.8, 4), ph(1.3, 6), ph(2.25, 8), ph(T_NO + 1.0, 8), ph(T_NO + 1.9, 10), ph(HOOK_E, 10), ph(T_OKT + 0.4, 0), ph(T_YUG + 1.5, 0), ph(T_29 - 0.2, 1), ph(T_ROV + 0.9, 1), ph(T_VRY + 0.9, 2), ph(T_OTB + 0.15, 2), ph(T_3D + 0.3, 1), ph(T_ZAV + 0.6, 1), ph(T_NO2 + 0.2, 3), ph(T_PRO - 0.1, 3), ph(T_VEN + 0.5, 4), ph(T_25 - 0.1, 4), ph(T_KAS + 0.3, 5), ph(T_BEL + 0.3, 5), ph(T_OST - 0.1, 6),
  ph(T_2D + 0.6, 6), ph(T_NAV + 1.4, 7), ph(T_3DK + 0.4, 7), ph(T_KL + 0.2, 8), ph(T_17 + 1.4, 8), ph(T_OTK + 0.7, 9), ph(T_PRI + 0.2, 9), ph(T_POS + 1.6, 10), ph(FIN3_T - 0.4, 10), ph(FIN4_T + 1.4, 11), ph(9999, 11)];
export type FS = {a: number; b: number; u: number};
export const frontAt = (t: number): FS => { let i = 0; while (i < FRONT_TL.length - 1 && FRONT_TL[i + 1].t <= t) i++; const A = FRONT_TL[i], B = FRONT_TL[Math.min(i + 1, FRONT_TL.length - 1)], v = B.t === A.t ? 0 : Math.min(1, Math.max(0, (t - A.t) / (B.t - A.t))); return {a: A.f, b: B.f, u: v * v * (3 - 2 * v)}; };

// ── плашка даты; в начале дни бегут от 24 октября до 5 декабря ──
const PILL: [number, string, string, string][] = [
  [T_OKT - 0.05, 'ОКТЯБРЬ', '1941', 'С ЮГА'], [T_29 - 0.05, '29 ОКТЯБРЯ', '1941', 'ТУЛА'], [T_30 - 0.05, '30 ОКТЯБРЯ', '1941', 'УТРО'], [T_ROV - 0.05, '30 ОКТЯБРЯ', '1941', 'ШТУРМ'], [T_3D - 0.05, '30.10 – 1.11', '1941', 'ШТУРМ'], [T_KR - 0.05, 'НОЯБРЬ', '1941', 'КРЕПОСТЬ'], [T_OBH - 0.05, 'НОЯБРЬ', '1941', 'ОБХОД'],
  [T_18 - 0.05, '18 НОЯБРЯ', '1941', 'ПРОРЫВ'], [T_25 - 0.05, '25 НОЯБРЯ', '1941', 'КАШИРА'], [T_BEL - 0.05, '27 – 30 НОЯБРЯ', '1941', 'УДАР'], [T_OST - 0.05, 'КОНЕЦ НОЯБРЯ', '1941', 'КОЛЬЦО'], [T_2D - 0.05, '2 ДЕКАБРЯ', '1941', 'КЛЕЩИ'], [T_3DK - 0.05, '3 ДЕКАБРЯ', '1941', 'КЛЕЩИ'], [T_17 - 0.05, 'ДЕКАБРЬ', '1941', 'УДАР'], [T_MOR - 0.05, 'ДЕКАБРЬ', '1941', 'МОРОЗ'], [T_6 - 0.05, '6 ДЕКАБРЯ', '1941', 'НОЧЬ'],
];
export function dateAt(t: number) {
  if (t < T_OKT - 0.35) { const d = hookDay(t), n = d + 23, m = n <= 31 ? [n, 'ОКТЯБРЯ'] : n <= 61 ? [n - 31, 'НОЯБРЯ'] : [n - 61, 'ДЕКАБРЯ']; return {text: `${m[0]} ${m[1]}`, year: '1941', tag: 'ДЕНЬ ' + d}; }
  let v = PILL[0]; for (const p of PILL) if (t >= p[0]) v = p; return {text: v[1], year: v[2], tag: v[3]};
}

// ── состояние мира ──
export const NIGHT_TL: TLs = [ph(0, 0), ph(T_6 - 0.5, 0), ph(T_6 + 0.7, 0.95), ph(T_POS + 0.2, 0.9), ph(FIN_T + 0.4, 0), ph(9999, 0)];
export const SNOW_TL: TLs = [ph(0, 0.0), ph(T_OBH + 0.5, 0), ph(T_18 + 0.5, 0.45), ph(T_OST - 0.2, 0.5), ph(T_2D + 0.5, 0.75), ph(T_MOR - 0.2, 0.75), ph(T_MOR + 0.6, 1.45), ph(T_6, 1.3), ph(FIN_T, 0.9), ph(9999, 0.8)];
export const RAIN_TL: TLs = [ph(0, 0), ph(T_29 + 0.4, 0), ph(T_50 + 0.4, 0.5), ph(T_GAR - 0.2, 0.5), ph(T_GAR + 0.8, 0), ph(T_3D - 0.2, 0), ph(T_3D + 0.8, 0.5), ph(T_KR - 0.2, 0.5), ph(T_KR + 0.8, 0), ph(9999, 0)];
export const DEF_ON: [number, number] = [T_NK - 0.2, T_ZAV + 0.4];
export const CUT: {at: LL; from: number; to: number}[] = [{at: [37.6655, 54.358], from: T_ZHD + 0.25, to: T_OTK + 0.2}, {at: [37.5, 54.352], from: T_SHO + 0.25, to: T_OTK - 0.1}];

export type Ring = {from: number; to: number; pts: LL[]; dur: number; color: string; fill?: boolean; dash?: boolean};
const circ = (c: LL, r: number, n = 48, k = 1.73, a0 = -1.57, a1 = 4.71): LL[] => Array.from({length: n + 1}, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [c[0] + r * k * Math.cos(a), c[1] - r * Math.sin(a)] as LL; });
export const RINGS: Ring[] = [
  {from: T_KV - 0.1, to: T_YUG + 0.6, pts: circ(CITY.vyazma, 0.24), dur: 0.8, color: '#C3CAD6', fill: true}, {from: T_KUR - 0.05, to: T_YUG + 1.6, pts: circ(CITY.ilin, 0.17), dur: 0.6, color: '#FFC531', dash: true}, {from: T_STO + 0.2, to: T_29 - 0.2, pts: circ(CITY.tula, 0.16), dur: 0.6, color: '#FFC531', dash: true},
  {from: T_ZAM - 0.05, to: T_2D + 0.6, pts: circ(CITY.tula, 0.135, 48, 1.73, -1.05, 4.2), dur: 1.5, color: '#C3CAD6', dash: true}, {from: T_BAR - 0.3, to: T_ZAV + 0.2, pts: circ([37.612, 54.187], 0.0245, 48, 1.8), dur: 1.2, color: '#FFC531', dash: true},
];
// ── разрывы: сколько в секунду и где ──
export type Fire = {from: number; to: number; r: number; c: LL; d: [number, number]; water?: boolean; k?: number};
export const FIRES: Fire[] = [
  {from: 0.0, to: 1.2, r: 14, c: [37.95, 54.1], d: [0.35, 0.12]}, {from: 0.8, to: 2.4, r: 18, c: [37.85, 54.35], d: [0.3, 0.16]}, {from: 0.4, to: T_NO + 1.0, r: 13, c: [37.56, 54.11], d: [0.12, 0.03]}, {from: T_NO, to: HOOK_E, r: 14, c: [37.6, 54.35], d: [0.16, 0.06]},
  {from: T_YUG + 0.4, to: T_29 - 0.5, r: 9, c: [36.95, 53.6], d: [0.6, 0.35], k: 0.85}, {from: T_29 + 0.4, to: T_50, r: 9, c: [37.55, 54.12], d: [0.05, 0.02]}, {from: T_50 + 0.8, to: T_GAR - 0.1, r: 8, c: [36.0, 53.75], d: [0.4, 0.2]},
  {from: T_30 + 0.8, to: T_2Z, r: 7, c: [37.585, 54.156], d: [0.02, 0.007]}, {from: T_UP, to: T_SAM + 0.2, r: 15, c: [37.571, 54.142], d: [0.009, 0.011], k: 0.85}, {from: T_UP + 0.5, to: T_ROV - 0.2, r: 9, c: [37.586, 54.158], d: [0.009, 0.0035], k: 0.9}, {from: T_SAM + 0.1, to: T_SAM + 1.6, r: 10, c: GUNS[0], d: [0.004, 0.002], k: 1.1},
  {from: T_ROV + 0.4, to: T_OTB, r: 17, c: [37.56, 54.16], d: [0.02, 0.012]}, {from: T_OTB, to: T_3D + 0.4, r: 24, c: [37.566, 54.158], d: [0.018, 0.016]}, {from: T_3D + 0.2, to: T_KR - 0.4, r: 14, c: [37.58, 54.14], d: [0.045, 0.02]}, {from: T_NO2 + 0.8, to: T_OBH - 0.2, r: 4, c: [37.58, 54.14], d: [0.05, 0.012]},
  {from: T_PRO - 0.3, to: T_POT + 0.4, r: 15, c: [37.98, 53.97], d: [0.12, 0.05]}, {from: T_POT, to: T_25 + 0.2, r: 15, c: [38.24, 54.16], d: [0.12, 0.18]}, {from: T_25 + 0.5, to: T_100, r: 9, c: [38.18, 54.72], d: [0.07, 0.07]}, {from: T_TAM + 0.6, to: T_NAZ, r: 16, c: [38.17, 54.765], d: [0.07, 0.03]}, {from: T_BEL + 0.5, to: T_OST, r: 18, c: [38.22, 54.66], d: [0.12, 0.07]},
  {from: T_OST + 1.0, to: T_2D, r: 6, c: [37.6, 54.115], d: [0.16, 0.02]}, {from: T_2D + 0.5, to: T_3DK, r: 15, c: [37.8, 54.33], d: [0.13, 0.07]}, {from: T_3DK, to: T_KL, r: 16, c: [37.6, 54.36], d: [0.1, 0.035]}, {from: T_KL, to: T_ZHU, r: 7, c: [37.49, 54.36], d: [0.03, 0.03]}, {from: T_ZHU + 1.0, to: T_17 - 0.3, r: 6, c: [37.58, 54.33], d: [0.12, 0.04]}, {from: T_ZHU + 1.8, to: T_17, r: 9, c: [37.58, 54.1], d: [0.16, 0.02]}, {from: T_ZHU + 2.2, to: T_17, r: 7, c: [37.83, 54.2], d: [0.04, 0.07]},
  {from: T_17, to: T_SOE, r: 21, c: [37.52, 54.355], d: [0.045, 0.028]}, {from: T_SOE, to: T_OTK + 0.6, r: 13, c: [37.6, 54.36], d: [0.05, 0.03]}, {from: T_GOR, to: T_6, r: 5, c: [37.36, 54.38], d: [0.06, 0.05]}, {from: T_PRI, to: FIN_T, r: 7, c: [37.95, 54.28], d: [0.25, 0.14]}, {from: FIN_T + 0.6, to: END, r: 9, c: [37.7, 53.98], d: [0.5, 0.16], k: 0.85},
];
// ── дуги снарядов: откуда → куда ──
export type Arc = {from: number; to: number; a: LL; da: [number, number]; b: LL; db: [number, number]; n: number; ours: boolean};
export const ARCS: Arc[] = [
  {from: T_2Z + 0.4, to: T_VOL + 1.0, a: GUNS[0], da: [0.0003, 0.0002], b: [37.571, 54.143], db: [0.004, 0.005], n: 3, ours: true}, {from: T_UP - 0.1, to: T_SAM + 0.3, a: GUNS[0], da: [0.0003, 0.0002], b: [37.569, 54.1425], db: [0.006, 0.007], n: 5, ours: true}, {from: T_UP, to: T_SAM + 0.6, a: GUNS[1], da: [0.0003, 0.0002], b: [37.569, 54.1415], db: [0.006, 0.007], n: 5, ours: true}, {from: T_UP + 0.3, to: T_ROV - 0.3, a: [37.569, 54.1425], da: [0.004, 0.005], b: [37.586, 54.158], db: [0.007, 0.0025], n: 5, ours: false},
  {from: T_OTB - 0.4, to: T_3D + 0.5, a: [37.588, 54.168], da: [0.012, 0.004], b: [37.561, 54.156], db: [0.01, 0.01], n: 8, ours: true}, {from: T_ROV + 1.0, to: T_OTB, a: [37.553, 54.147], da: [0.008, 0.007], b: [37.577, 54.17], db: [0.012, 0.004], n: 6, ours: false}, {from: T_3D + 0.4, to: T_KR - 0.3, a: [37.6, 54.163], da: [0.025, 0.004], b: [37.575, 54.13], db: [0.04, 0.012], n: 7, ours: true}, {from: T_3D + 0.4, to: T_KR - 0.3, a: [37.57, 54.122], da: [0.04, 0.008], b: [37.6, 54.158], db: [0.03, 0.006], n: 7, ours: false},
  {from: T_ZHU + 1.8, to: T_17 - 0.2, a: [37.6, 54.17], da: [0.1, 0.02], b: [37.6, 54.06], db: [0.16, 0.02], n: 5, ours: true}, {from: T_ZHU + 1.6, to: T_17 - 0.2, a: [37.56, 54.03], da: [0.2, 0.02], b: [37.6, 54.14], db: [0.14, 0.03], n: 6, ours: false}, {from: T_TAM + 0.7, to: T_OST - 0.4, a: [38.17, 54.825], da: [0.06, 0.006], b: [38.17, 54.745], db: [0.06, 0.03], n: 7, ours: true}, {from: T_17 - 0.1, to: T_SOE + 0.2, a: [37.515, 54.305], da: [0.02, 0.01], b: [37.52, 54.355], db: [0.03, 0.02], n: 6, ours: true}, {from: T_SEV, to: T_OTK, a: [37.54, 54.435], da: [0.03, 0.015], b: [37.53, 54.375], db: [0.03, 0.015], n: 6, ours: true}, {from: T_17 + 0.3, to: T_SEV + 0.6, a: [37.55, 54.36], da: [0.03, 0.015], b: [37.5, 54.31], db: [0.02, 0.012], n: 5, ours: false},
];
// ── движущиеся объекты ──
export type Mover = {kind: 'truck' | 'train' | 'tank' | 'plane' | 'foot' | 'cav' | 'aid' | 'car' | 'gtruck'; pts: LL[]; from: number; to: number; n: number; v: number; once?: boolean; k?: number; load?: boolean; gap?: number; enemy?: boolean; f?: (t: number) => number};
const L_ = (...p: LL[]): LL[] => p;
const RAIL_S: LL[] = RAIL.filter(p => p[1] < 54.7), MSK_S: LL[] = MSK.filter(p => p[1] < 54.75).slice().reverse();
export const MOVERS: Mover[] = [
  {kind: 'tank', pts: EASTW, from: -0.7, to: 2.2, n: 4, v: 0.55, once: true, gap: 0.13, k: 1.1, enemy: true}, {kind: 'tank', pts: JAW_E[0], from: 0.7, to: HOOK_E, n: 4, v: 0.5, once: true, gap: 0.12, k: 1.1, enemy: true}, {kind: 'foot', pts: JAW_W, from: 0.9, to: HOOK_E, n: 3, v: 0.42, once: true, gap: 0.2, k: 1.05, enemy: true}, {kind: 'plane', pts: L_([38.6, 53.9], [37.6, 54.2], [36.8, 54.6]), from: 0.2, to: HOOK_E, n: 3, v: 0.3, k: 1.2, enemy: true},
  {kind: 'tank', pts: ORL_IN, from: T_YUG - 0.2, to: T_29 + 0.2, n: 6, v: 0.24, once: true, gap: 0.09, k: 1.05, enemy: true}, {kind: 'plane', pts: L_([35.2, 53.0], [36.6, 54.2], [37.8, 55.4]), from: T_YUG + 0.4, to: T_29, n: 3, v: 0.2, k: 1.1, enemy: true}, {kind: 'tank', pts: ORL_NEAR.filter(p => p[1] < 54.127), from: T_29 + 0.2, to: T_50 + 0.6, n: 6, v: 0.24, once: true, gap: 0.09, k: 1.25, enemy: true},
  ...ARMY50.map((p, i): Mover => ({kind: 'foot', pts: p, from: T_50 + 0.3 + i * 0.3, to: T_GAR + 0.8, n: 7, v: 0.17, once: true, gap: 0.075, k: 1.3})), {kind: 'truck', pts: ARMY50[0], from: T_50 + 1.0, to: T_GAR + 0.8, n: 4, v: 0.2, once: true, gap: 0.12, k: 1.05, load: true},
  ...[DODGE, DODGE2].map((p, i): Mover => ({kind: 'tank', pts: p, from: T_ROV - 0.1 + i * 0.4, to: T_OTB + 0.7, n: 4, v: 0.3, once: true, gap: 0.15, k: 1.3, enemy: true})), ...REPEL.map((p, i): Mover => ({kind: 'tank', pts: p, from: T_OTB - 0.3 + i * 0.2, to: T_3D + 0.6, n: 3, v: 0.5, once: true, gap: 0.2, k: 1.25})), ...REPEL.map((p, i): Mover => ({kind: 'foot', pts: p, from: T_OTB + 0.2 + i * 0.2, to: T_3D + 1.0, n: 4, v: 0.42, once: true, gap: 0.17, k: 1.3})),
  {kind: 'plane', pts: L_([37.45, 54.09], [37.58, 54.15], [37.72, 54.21]), from: T_3D + 0.3, to: T_KR, n: 4, v: 0.33, k: 1.35, enemy: true}, {kind: 'train', pts: EVAC[0], from: T_ZAV - 0.1, to: T_NO2 + 0.6, n: 5, v: 0.21, k: 1.25}, {kind: 'truck', pts: L_([37.655, 54.195], [37.617, 54.189], [37.59, 54.168]), from: T_NO2 + 0.8, to: T_OBH, n: 5, v: 0.14, k: 1.25, load: true}, {kind: 'tank', pts: L_([37.63, 54.196], [37.605, 54.182], [37.585, 54.162]), from: T_CHI + 0.6, to: T_OBH, n: 3, v: 0.16, k: 1.25},
  {kind: 'tank', pts: EASTW, from: T_OBH + 0.4, to: T_POT + 0.8, n: 6, v: 0.15, once: true, gap: 0.07, k: 1.25, enemy: true}, {kind: 'tank', pts: TO_STAL, from: T_18 + 0.4, to: T_25, n: 4, v: 0.28, once: true, gap: 0.14, k: 1.25, enemy: true}, {kind: 'tank', pts: EASTW.filter(p => p[1] > 54.05), from: T_POT - 0.3, to: T_25 + 0.4, n: 4, v: 0.4, once: true, gap: 0.15, k: 1.25, enemy: true}, {kind: 'tank', pts: TO_KASH, from: T_25 - 0.3, to: T_100 + 0.6, n: 5, v: 0.36, once: true, gap: 0.12, k: 1.15, enemy: true},
  ...BELOV.map((p, i): Mover => ({kind: 'cav', pts: p, from: T_BEL - 0.1 + i * 0.2, to: T_OST + 0.6, n: 5, v: 0.36, once: true, gap: 0.14, k: 1.25})), {kind: 'tank', pts: TO_KASH.slice().reverse(), from: T_NAZ - 0.3, to: T_OST + 0.8, n: 3, v: 0.36, once: true, gap: 0.14, k: 1.15, enemy: true},
  ...JAW_E1.map((p, i): Mover => ({kind: 'tank', pts: p, from: T_2D + 0.3 + i * 0.3, to: T_3DK + 0.4, n: 5, v: 0.23, once: true, gap: 0.1, k: 1.25, enemy: true})), {kind: 'foot', pts: JAW_W, from: T_NAV + 0.2, to: T_KL, n: 5, v: 0.2, once: true, gap: 0.13, k: 1.25, enemy: true}, {kind: 'tank', pts: JAW_E[0].filter(p => p[0] < 37.95), from: T_3DK - 0.2, to: T_KL + 0.5, n: 6, v: 0.3, once: true, gap: 0.12, k: 1.3, enemy: true},
  {kind: 'plane', pts: L_([36.85, 54.09], [37.5, 54.15], [38.15, 54.33]), from: T_ZHU + 1.6, to: T_17, n: 3, v: 0.13, k: 1.2, enemy: true}, {kind: 'truck', pts: L_([37.66, 54.23], [37.617, 54.189], [37.585, 54.14]), from: T_ZHU + 1.6, to: T_17 - 0.2, n: 4, v: 0.13, k: 1.0, load: true}, {kind: 'foot', pts: REG999, from: T_17 - 0.4, to: T_OTK + 0.8, n: 7, v: 0.17, once: true, gap: 0.085, k: 1.4}, {kind: 'tank', pts: GETMAN, from: T_SEV - 0.3, to: T_OTK + 0.8, n: 5, v: 0.36, once: true, gap: 0.13, k: 1.35}, {kind: 'truck', pts: MSK_S, from: T_OTK + 0.1, to: T_6, n: 9, v: 0.09, k: 1.15, load: true}, {kind: 'train', pts: RAIL_S.slice().reverse(), from: T_MOR + 0.2, to: T_6 + 0.4, n: 2, v: 0.12, k: 1.0},
  ...BACK.map((p, i): Mover => ({kind: i < 2 ? 'tank' : 'foot', pts: p, from: T_PRI - 0.2 + i * 0.3, to: FIN_T + 0.4, n: 5, v: 0.19, once: true, gap: 0.11, k: 1.15, enemy: true})), ...PUSH_OUT.map((p, i): Mover => ({kind: i === 1 ? 'cav' : 'foot', pts: p, from: FIN_T + 0.9 + i * 0.3, to: END, n: 5, v: 0.17, once: true, gap: 0.11, k: 1.2})),
];
export type Line = {from: number; to: number; pts: LL[]; kind: 'rail' | 'road' | 'hwy' | 'wire'; dur: number};
export const LINES: Line[] = [{from: -3, to: END, pts: ORL, kind: 'hwy', dur: 0.4}, {from: -3, to: END, pts: MSK, kind: 'hwy', dur: 0.4}, {from: T_29 + 0.4, to: END, pts: RAIL, kind: 'rail', dur: 0.6}, {from: T_ZAV - 0.4, to: T_NO2 + 0.8, pts: EVAC[0], kind: 'rail', dur: 0.9}];

// подписи на карте (постоянного размера)
const BL = '#A9D0FF';
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number; hide?: [number, number][]; col?: string}[] = [
  {t: 'УПА', at: [37.655, 54.2025], z: [40, 100], sz: 28, col: BL}, {t: 'ОКА', at: [37.78, 54.872], z: [7, 26], sz: 26, col: BL, hide: [[0, T_25], [T_100 + 0.3, T_TAM]]}, {t: 'ОРЛОВСКОЕ ШОССЕ', at: [37.6085, 54.1385], z: [70, 135], sz: 26, col: '#E6EBF5', hide: [[T_ROV - 0.3, 9999]]},
];
export type Ruler = {from: number; to: number; a: LL; b: LL; label: string; left?: boolean};
export const RULERS: Ruler[] = [{from: T_170 - 0.6, to: T_29 - 0.05, a: [38.35, 54.193], b: [38.35, 55.75], label: '170 КМ'}, {from: T_4 - 0.1, to: T_50 - 0.1, a: [37.6, 54.127], b: [37.6, 54.1625], label: '4 КМ'}, {from: T_100 + 0.4, to: T_TAM + 0.1, a: [38.75, 54.78], b: [38.75, 55.75], label: '>100 КМ'}, {from: T_10 - 0.35, to: T_ZHU + 0.3, a: [37.348, 54.371], b: [37.489, 54.371], label: '10 КМ'}];
// плашки частей на карте
export type Chip = {n: string; at: LL | ((t: number) => LL); from: number; to: number; ours: boolean};
export const CHIPS: Chip[] = [
  {n: 'ТАНКИ ГУДЕРИАНА', at: [35.6, 53.36], from: T_YUG + 0.6, to: T_29 - 0.2, ours: false}, {n: '50-я АРМИЯ', at: [36.55, 54.17], from: T_50 + 0.4, to: T_GAR + 0.1, ours: true}, {n: 'ПОЛК НКВД', at: [37.508, 54.1585], from: T_NK - 0.05, to: PHOTOS.workers ? T_15 + 0.1 : T_30 + 0.2, ours: true}, {n: 'ЗЕНИТЧИКИ', at: [37.6, 54.1815], from: T_ZEN - 0.05, to: PHOTOS.workers ? T_15 + 0.1 : T_30 + 0.2, ours: true}, {n: 'РАБОЧИЙ ПОЛК', at: [37.64, 54.1475], from: T_RAB - 0.05, to: PHOTOS.workers ? T_15 + 0.1 : T_30 + 0.2, ours: true},
  {n: '40 ТАНКОВ', at: [37.5545, 54.1455], from: T_40 - 0.05, to: T_VOL, ours: false}, {n: '2 ЗЕНИТКИ', at: [37.5915, 54.1615], from: T_DVE - 0.05, to: T_SAM - 0.1, ours: true}, {n: 'РОВ', at: [37.605, 54.1452], from: T_ROV + 0.2, to: T_3D, ours: true}, {n: 'РОГОЖИНСКИЙ ПОСЁЛОК', at: [37.5905, 54.1758], from: T_VRY + 0.2, to: T_3D + 0.2, ours: true}, {n: 'ЗАВОДЫ — НА ВОСТОК', at: [37.98, 54.32], from: T_ZAV + 0.9, to: T_NO2 + 0.2, ours: true},
  {n: 'КОННИЦА БЕЛОВА', at: [38.5, 54.735], from: T_BEL - 0.05, to: T_OST + 0.2, ours: true}, {n: 'ЗЕНИТЧИКИ', at: [37.93, 54.74], from: T_TAM + 1.0, to: T_BEL + 1.2, ours: true}, {n: 'ТАНКИ', at: [37.98, 54.23], from: T_2D + 0.5, to: T_3DK + 0.2, ours: false}, {n: 'ПЕХОТА', at: [37.17, 54.318], from: T_NAV + 0.1, to: T_3DK + 0.2, ours: false}, {n: '50-я АРМИЯ', at: [37.44, 54.235], from: T_ZHU + 0.9, to: T_17 - 0.2, ours: true},
  {n: '999-й ПОЛК', at: [37.455, 54.29], from: T_17 + 0.4, to: T_SOE + 0.6, ours: true}, {n: 'НЕТ ГОРЮЧЕГО', at: [37.95, 54.38], from: T_GOR + 0.6, to: T_6, ours: false}, {n: 'НЕ ПРОБИЛАСЬ', at: [37.2, 54.43], from: T_PEH + 0.4, to: T_6, ours: false},
];

export type WK = 'hook' | 'west' | 'route' | 'army50' | 'garrison' | 'duel' | 'hits' | 'ditch' | 'n38' | 'barric' | 'works' | 'lost' | 'kash' | 'belov' | 'pincer' | 'cut' | 'gap' | 'phone' | 'h17' | 'frost' | 'fuel' | 'quote' | 'gen';
export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number; under?: boolean}
  | {k: 'title'; from: number; to: number; a: string; b: string; y?: number}
  | {k: 'gen'; from: number; to: number; y: number; p: string; name: string; rank: string; lines: {t: string; at: number; col?: string}[]}
  | {k: 'quote'; from: number; to: number; y: number; p: string; name: string; head: string; lines: {t: string; at: number; col?: string}[]}
  | {k: Exclude<WK, 'gen' | 'quote'>; from: number; to: number; y: number};
const RED = '#FF5A4D', YL = '#FFC531';
const Y = 470;
const st = (from: number, to: number, text: string, color: string, o: {rot?: number; size?: number; y?: number} = {}): Call => ({k: 'stamp', from, to, text, color, y: Y, rot: -3, size: 70, ...o});
const ti = (from: number, to: number, a: string, b: string): Call => ({k: 'title', from, to, a, b, y: 430});
const wg = (k: Exclude<WK, 'gen' | 'quote'>, from: number, to: number, y = 430): Call => ({k, from, to, y});
const gen = (from: number, to: number, p: string, name: string, rank: string, lines: {t: string; at: number; col?: string}[]): Call => ({k: 'gen', from, to, y: 430, p, name, rank, lines});
const quo = (from: number, to: number, p: string, name: string, head: string, lines: {t: string; at: number; col?: string}[]): Call => ({k: 'quote', from, to, y: 430, p, name, head, lines});
const P_ = PHOTOS, INK = '#A8342D';
const CALLS_RAW: Call[] = [
  wg('hook', -0.6, T_OKT - 0.2), ti(T_OKT - 0.05, T_KV - 0.1, 'КОНЕЦ ОКТЯБРЯ', 'СОРОК ПЕРВОГО'), wg('west', T_KV - 0.05, T_YUG - 0.1), wg('route', T_YUG - 0.05, T_29 - 0.1), ti(T_29 - 0.05, T_4 - 0.1, '29 ОКТЯБРЯ', 'ТАНКИ У ТУЛЫ'), {k: 'counter', from: T_4 - 0.05, to: T_50 - 0.1, n: 4, text: 'КИЛОМЕТРА ДО ГОРОДА', y: 430}, wg('army50', T_50 - 0.05, T_GAR - 0.1),
  wg('garrison', T_GAR - 0.05, (P_.workers ? T_RAB + 0.35 : T_30) - 0.1), ...(P_.workers ? [{k: 'counter', from: T_15 - 0.05, to: T_30 - 0.1, n: 1500, text: 'ЧЕЛОВЕК ЗА 4 ДНЯ', y: 430} as Call] : []), ti(T_30 - 0.05, T_40 - 0.25, '30 ОКТЯБРЯ', 'ОРЛОВСКОЕ ШОССЕ'), wg('duel', T_40 - 0.2, (P_.zenitka ? T_2Z : T_VOL) - 0.1), gen(T_VOL - 0.05, T_UP - 0.1, 'volnyansky', 'ВОЛНЯНСКИЙ', 'ЛЕЙТЕНАНТ', [{t: 'КОМАНДУЕТ', at: T_VOL + 0.3}, {t: 'ЗЕНИТЧИКАМИ', at: tw('лейтенант'), col: YL}, {t: '20 ЛЕТ', at: T_20, col: YL}]),
  wg('hits', T_UP - 0.05, T_SAM - 0.1), gen(T_SAM - 0.05, T_ROV - 0.1, 'volnyansky', 'ВОЛНЯНСКИЙ', 'ЛЕЙТЕНАНТ', [{t: 'ПОГИБ', at: tw('погибает'), col: RED}, {t: 'В ЭТОМ БОЮ', at: tw('в этом бою'), col: RED}, {t: '30 ОКТЯБРЯ 1941', at: tw('бою')}]), wg('ditch', T_ROV - 0.05, T_3D - 0.1), wg('n38', T_3D - 0.05, T_GUD - 0.1),
  quo(T_GUD - 0.05, T_KR - 0.1, 'guderian', 'ГУДЕРИАН', 'ПРИЗНАЕТ:', [{t: 'ВЗЯТЬ ГОРОД', at: T_VZ}, {t: 'С ХОДУ', at: tw('с ходу')}, {t: 'НЕ ВЫШЛО', at: tw('не вышло'), col: INK}]), ti(T_KR - 0.05, T_BAR - 0.1, 'ТУЛА —', 'КРЕПОСТЬ'), ...(P_.barricades ? [] : [wg('barric', T_BAR - 0.05, T_ZAV - 0.1)]), wg('works', T_ZAV - 0.05, (P_.repair ? T_CHI - 0.3 : T_OBH) - 0.1), ...(P_.repair ? [wg('works', T_PUL - 0.35, T_OBH - 0.1)] : []),
  st(T_OBH - 0.02, T_18 - 0.1, 'В ОБХОД С ВОСТОКА', RED, {rot: 3, size: 74}), ti(T_18 - 0.05, T_POT - 0.1, '18 НОЯБРЯ', 'ФРОНТ ПРОРВАН'), wg('lost', T_POT - 0.05, T_25 - 0.1), ti(T_25 - 0.05, T_100 - 0.1, '25 НОЯБРЯ', 'ТАНКИ У КАШИРЫ'), wg('kash', T_100 - 0.05, T_TAM - 0.1), wg('belov', T_TAM - 0.05, T_OST - 0.1),
  st(T_OST - 0.02, T_ZAM - 0.1, 'ПОСЛЕДНИЙ ШАНС', RED, {rot: -3, size: 82}), ti(T_ZAM - 0.05, T_2D - 0.1, 'ЗАМКНУТЬ КОЛЬЦО', 'ВОКРУГ ТУЛЫ'), wg('pincer', T_2D - 0.05, T_3DK - 0.1), wg('cut', T_3DK - 0.05, T_KL - 0.1), wg('gap', T_KL - 0.05, T_ZHU - 0.1), wg('phone', T_ZHU - 0.05, T_17 - 0.1), wg('h17', T_17 - 0.05, T_SOE - 0.1), st(T_SOE - 0.02, T_MOR - 0.1, 'ДОРОГА ОТКРЫТА', YL, {rot: -3, size: 86}),
  ...(P_.frost ? [{k: 'counter', from: T_MOR + 0.15, to: T_GOR - 0.1, n: -35, suf: '°', text: 'МОРОЗ', y: 430} as Call] : [wg('frost', T_MOR - 0.05, T_GOR - 0.1)]), wg('fuel', T_GOR - 0.05, T_6 - 0.1), ti(T_6 - 0.05, T_PRI - 0.12, 'НОЧЬ НА 6 ДЕКАБРЯ', 'ПРИКАЗ ГУДЕРИАНА'), st(T_PRI - 0.02, T_POS - 0.1, 'ОТХОДИТЬ', YL, {rot: -3, size: 100}), quo(T_POS - 0.05, FIN_T - 0.1, 'guderian', 'ГУДЕРИАН', 'ПО ЕГО СЛОВАМ:', [{t: 'ВПЕРВЫЕ', at: T_VPE, col: INK}, {t: 'ЗА ВСЮ ВОЙНУ', at: tw('за всю')}]),
];

// ── стрелки ──
export type Path = {from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string; x?: boolean; tl?: TLs; f?: (t: number) => number};
const GRY = '#C3CAD6', OUR = '#FF6A5A';
const P = (from: number, to: number, pts: LL[], color: string, dur: number, w = 15, o: Partial<Path> = {}): Path => ({from, to, pts, color, dur, arrow: true, w, ...o});
export const PATHS: Path[] = [
  P(-0.6, 2.6, EASTW, GRY, 1.3, 19), P(0.7, HOOK_E, JAW_E[0], GRY, 1.6, 21), P(0.9, HOOK_E, JAW_W, GRY, 1.4, 19), P(T_YUG - 0.1, T_29 + 0.3, ORL_IN, GRY, 2.4, 19), P(T_29 + 0.3, T_50 + 0.3, ORL_NEAR.filter(p => p[1] < 54.126), GRY, 1.6, 22), ...ARMY50.map((p, i) => P(T_50 + 0.2 + i * 0.3, T_GAR + 0.4, p, OUR, 3.2, 14, {dash: '24 14'})),
  P(T_ROV + 0.1, T_OTB + 0.4, DODGE, GRY, 2.2, 22), P(T_ROV + 0.6, T_OTB + 0.4, DODGE2, GRY, 2.3, 18), ...REPEL.map((p, i) => P(T_OTB - 0.05 + i * 0.2, T_3D + 0.8, p, OUR, 1.0, 22)), P(T_OBH + 0.8, T_POT + 0.4, EASTW, GRY, 2.6, 22, {dash: '26 14'}), P(T_18 + 0.7, T_25 - 0.1, TO_STAL, GRY, 1.9, 21), P(T_POT - 0.2, T_25 + 0.4, EASTW.filter(p => p[1] > 54.02), GRY, 1.8, 22), P(T_25 - 0.2, T_100 + 1.0, TO_KASH, GRY, 1.7, 20),
  ...BELOV.map((p, i) => P(T_BEL + 0.1 + i * 0.2, T_OST + 0.4, p, OUR, 1.7, 21)), ...JAW_E1.map((p, i) => P(T_2D + 0.4 + i * 0.3, T_3DK + 0.2, p, GRY, 2.3, i ? 17 : 24)), P(T_NAV + 0.1, T_KL + 1.0, JAW_W, GRY, 2.0, 21, {dash: '24 14'}), P(T_3DK - 0.1, T_KL + 1.0, JAW_E[0].filter(p => p[0] < 38.0), GRY, 2.6, 24),
  P(T_17 - 0.2, T_OTK + 0.6, REG999, OUR, 3.6, 22), P(T_SEV - 0.1, T_OTK + 0.6, GETMAN, OUR, 2.1, 22), ...BACK.map((p, i) => P(T_PRI + i * 0.25, FIN_T + 0.3, p, GRY, 2.0, 18, {dash: '24 14'})), ...PUSH_OUT.map((p, i) => P(FIN3_T - 0.2 + i * 0.25, END, p, OUR, 2.0, 21)),
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'; below?: boolean};
const WH = '#FFFFFF', AMB = '#FFC531', GR = '#C9CED8';
export const MARKERS: Marker[] = [
  {from: -1, to: T_GAR + 0.6, at: CITY.tula, label: 'ТУЛА', color: AMB, side: 'left'}, {from: T_ZAV + 0.7, to: END, at: CITY.tula, label: 'ТУЛА', color: AMB, side: 'left', below: true},
  {from: -1, to: T_OKT + 0.2, at: CITY.venev, label: 'ВЕНЁВ', color: GR}, {from: T_OKT + 0.5, to: T_29 + 0.3, at: CITY.moscow, label: 'МОСКВА', color: AMB, side: 'left', below: true}, {from: T_KV - 0.05, to: T_YUG + 0.8, at: CITY.vyazma, label: 'ВЯЗЬМА', color: GR, below: true}, {from: T_KUR - 0.05, to: T_YUG + 1.6, at: CITY.ilin, label: 'КУРСАНТЫ', color: WH, below: true},
  {from: T_YUG + 0.1, to: T_29 + 0.2, at: CITY.orel, label: 'ОРЁЛ', color: GR, side: 'left'}, {from: T_29 + 0.9, to: T_50 + 0.3, at: CITY.kosaya, label: 'КОСАЯ ГОРА', color: GR, side: 'left'}, {from: T_50 + 0.9, to: T_GAR + 0.3, at: CITY.belev, label: 'БЕЛЁВ', color: GR, below: true},
  {from: T_OBH + 0.9, to: T_100 + 0.6, at: CITY.stalin, label: 'СТАЛИНОГОРСК', color: WH, below: true}, {from: T_OBH + 0.9, to: T_100 + 0.6, at: CITY.venev, label: 'ВЕНЁВ', color: WH}, {from: T_25 + 0.6, to: T_OST + 0.5, at: CITY.kashira, label: 'КАШИРА', color: AMB, side: 'left'}, {from: T_100 + 0.5, to: T_TAM + 0.5, at: CITY.moscow, label: 'МОСКВА', color: AMB, side: 'left'}, {from: T_TAM + 0.8, to: T_OST + 0.4, at: CITY.mordves, label: 'МОРДВЕС', color: WH, below: true},
  {from: T_OST + 0.9, to: T_KL + 0.6, at: CITY.venev, label: 'ВЕНЁВ', color: GR}, {from: T_3DK + 0.5, to: T_KL + 1.0, at: CITY.revyakino, label: 'РЕВЯКИНО', color: WH}, {from: T_6 + 0.6, to: END, at: CITY.venev, label: 'ВЕНЁВ', color: WH}, {from: T_6 + 0.6, to: END, at: CITY.stalin, label: 'СТАЛИНОГОРСК', color: WH, side: 'left', below: true},
];

// ── фото-плашки ──
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: T_2Z - 0.05, to: T_VOL - 0.12, img: 'zenitka', cap: '85-мм ЗЕНИТНАЯ ПУШКА', rot: -1.2}, {from: T_RAB + 0.3, to: T_30 - 0.12, img: 'workers', cap: 'БОЙЦЫ В ШТАТСКОЙ ОДЕЖДЕ', rot: 1.2, fit: 'contain'}, {from: T_BAR - 0.05, to: T_ZAV - 0.12, img: 'barricades', cap: 'БАРРИКАДА НА УЛИЦЕ', rot: -1.2}, {from: T_CHI - 0.3, to: T_PUL - 0.4, img: 'repair', cap: 'РЕМОНТ ТАНКА Т-26', rot: 1.2}, {from: T_MOR - 0.05, to: T_GOR - 0.12, img: 'frost', cap: 'НЕМЕЦКИЙ ТАНК В СНЕГУ', rot: -1.2},
];
export const PLATES: Plate[] = PLATES_RAW.filter(p => PHOTOS[p.img]);
const HGT: Record<string, number> = {counter: 260, stamp: 130, title: 190, gen: 372, quote: 388, hook: 390, west: 340, route: 350, army50: 330, garrison: 400, duel: 360, hits: 380, ditch: 370, n38: 380, barric: 350, works: 400, lost: 330, kash: 330, belov: 380, pincer: 380, cut: 370, gap: 360, phone: 396, h17: 390, frost: 380, fuel: 380};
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
// день обороны: 24 октября — первый, 5 декабря — сорок третий
export const DAY_K: [number, number][] = [[T_29 - 0.6, 5], [T_29 + 0.3, 6], [T_30 - 0.2, 6], [T_30 + 0.3, 7], [T_3D, 7], [T_38, 9], [T_KR, 9], [T_OBH + 0.6, 24], [T_18 - 0.1, 25], [T_18 + 0.3, 26], [T_POT, 27], [T_VEN + 0.3, 32], [T_25 - 0.1, 32], [T_25 + 0.3, 33], [T_BEL, 35], [T_NAZ + 0.5, 38], [T_2D - 0.2, 39], [T_2D + 0.3, 40], [T_3DK - 0.1, 40], [T_3DK + 0.4, 41], [T_17 - 0.2, 41], [T_MOR + 0.5, 43], [9999, 43]];
