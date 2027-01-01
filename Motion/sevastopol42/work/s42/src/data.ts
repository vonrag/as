import {PHOTOS} from './theme';
import words from './audio-words.json';
import {CITY, LL, FK, B365, B54, DORA, RAILB, COL_ZK, TO_SEV, ISH_BR, PRIM, SV2, SV3, KER_L, FEO_L, MAN_K1, MAN_KE, MAN_KN, KER_OUT, BOATS, SAP, TO_KHE, AIR_OUT, TASH_IN, SUB_IN, SEA_S2, BLAU, TO_VOLGA, oval} from './geo';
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
export const T_250 = tw('двести'), T_PROT = tw('против'), T_SOB = tw('собиралась'), T_SHOD = tw('с ходу');
export const T_30O = tw('Тридцатое октября'), T_MAN = tw('Манштейн прорвался'), T_PRV = tw('прорвался'), T_KOL = tw('его колонны'), T_IDU = tw('идут'), T_GOR = tw('Город готовили'), T_VRG = tw('а враг'), T_SUS = tw('с суши');
export const T_GAR = tw('В гарнизоне'), T_20K = tw('около двадцати'), T_MOR = tw('моряки'), T_KUR = tw('курсанты'), T_ART = tw('артиллеристы');
export const T_54 = tw('Первой открывает'), T_OG1 = tw('огонь'), T_NIK = tw('у Николаевки'), T_3D = tw('Она держится'), T_9N = tw('Девятого ноября'), T_PRI = tw('Приморская армия'), T_1SH = tw('Первый штурм'), T_OTB = tw('отбит');
export const T_17D = tw('Семнадцатого декабря'), T_NEM = tw('Немцы уже'), T_NSK = tw('нескольких'), T_ITU = tw('И тут'), T_KRE = tw('крейсеры'), T_BRG = tw('морской бригадой'), T_POC = tw('Почти сразу'), T_VBO = tw('в бой');
export const T_POT = tw('Потом под'), T_KER = tw('Керчью'), T_SNI = tw('и Манштейн'), T_SOR = tw('Штурм сорван'), T_SO2 = tw('сорван');
export const T_ZIM = tw('Зимой'), T_SHT = tw('В штольнях'), T_GRA = tw('гранаты'), T_LEC = tw('лечат'), T_B30 = tw('На тридцатой'), T_STV = tw('меняют'), T_50T = tw('пятьдесят тонн'), T_INS = tw('По инструкции'), T_60D = tw('шестьдесят дней'), T_ZDE = tw('Здесь'), T_16D = tw('за шестнадцать'), T_15K = tw('в полутора');
export const T_AVD = tw('А вдоль'), T_BRP = tw('бронепоезд'), T_ZHE = tw('Железняков'), T_VYL = tw('Вылетит'), T_OTS = tw('отстреляется'), T_ISC = tw('исчезнет'), T_PRZ = tw('Немцы прозвали'), T_ZEL = tw('зеленым');
export const T_MAY = tw('В мае'), T_RAZ = tw('разбит'), T_ODN = tw('Севастополь остается'), T_UMA = tw('У Манштейна'), T_200 = tw('двести тысяч'), T_600 = tw('шестьсот'), T_DOR = tw('Дора'), T_7T = tw('Ее снаряд'), T_SEM = tw('семь тонн'), T_ZAS = tw('Защитников'), T_MRM = tw('и снаряды');
export const T_7J = tw('Седьмого июня'), T_13J = tw('Тринадцатого'), T_VRY = tw('врываются'), T_365 = tw('триста'), T_OTN = tw('Отбиваться'), T_PYA = tw('Старший лейтенант'), T_PER = tw('передает'), T_OTK = tw('открывайте'), T_POZ = tw('по нашей');
export const T_KON = tw('На тридцатой', 1), T_BOL = tw('и она бьет'), T_NOC = tw('В ночь'), T_LOD = tw('на лодках'), T_CHD = tw('Через день'), T_OST = tw('оставить'), T_KOM = tw('Командование'), T_SAM = tw('самолетами'), T_POD = tw('подводными'), T_HER = tw('А на мысе'), T_DES = tw('десятки'), T_SPI = tw('За спиной'), T_NET = tw('но кораблей');
export const T_4J = tw('Четвертого июля'), T_PAL = tw('пал'), FIN_T = tw('Его собирались') - 0.05, T_F250 = tw('двести', 2), T_DER = tw('держал'), T_28J = tw('Двадцать восьмого июня'), T_VOL = tw('к Волге'), FIN2_T = tw('Этой армии') - 0.05, T_NBY = tw('с ними не');

const SEV: LL = [33.515, 44.592], B30 = CITY.b30, KH = CITY.khers;
// ── камера: at — место, которое должно оказаться в свободной части кадра (на dy px ниже центра: сверху виджеты) ──
export type Cam = {t: number; at: LL; z: number};
const c_ = (t: number, p: LL, z: number, dy = 130): Cam => ({t, at: [p[0], p[1] + dy / (1.08 * z * 45.4545 / Math.cos(p[1] * Math.PI / 180))], z});
const RING: LL = [33.53, 44.60], BAY: LL = [33.566, 44.617];
const CAM_RAW: Cam[] = [
  c_(0, RING, 33), c_(T_SOB, RING, 37), c_(T_30O - 0.5, RING, 38), c_(T_MAN + 0.1, [34.15, 45.25], 7.4, 110), c_(T_IDU, [33.95, 45.1], 9.6, 110), c_(T_GOR - 0.2, [33.75, 44.95], 13), c_(T_GOR + 1.6, [33.44, 44.62], 34), c_(T_VRG, [33.48, 44.63], 33), c_(T_SUS + 0.5, [33.56, 44.67], 31), c_(T_GAR + 0.9, [33.54, 44.605], 41), c_(T_ART + 0.7, [33.545, 44.61], 45),
  c_(T_OG1 + 0.5, [33.66, 45.005], 46), c_(T_NIK + 0.4, [33.66, 45.0], 52), c_(T_9N - 0.4, [33.665, 45.0], 56), c_(T_9N + 1.3, [33.95, 44.72], 17), c_(T_PRI + 0.9, [33.85, 44.63], 20), c_(T_1SH + 0.3, RING, 36), c_(T_OTB + 0.3, RING, 38), c_(T_17D + 1.3, [33.60, 44.66], 50), c_(T_NEM + 1, [33.60, 44.65], 56), c_(T_ITU - 0.3, [33.595, 44.645], 59),
  c_(T_ITU + 1.2, [33.44, 44.62], 41), c_(T_BRG, [33.48, 44.62], 47), c_(T_POC + 1.0, [33.575, 44.64], 60), c_(T_POT - 0.45, [33.585, 44.645], 64), c_(T_KER + 0.5, [36.2, 45.32], 12.5), c_(T_SNI - 0.1, [36.0, 45.25], 12), c_(T_SNI + 1.5, [34.76, 44.93], 6.2, 110), c_(T_ZIM - 0.2, [34.72, 44.93], 6.4, 110),
  c_(T_ZIM + 1.3, [33.57, 44.61], 46), c_(T_GRA, [33.593, 44.611], 66), c_(T_B30 - 0.2, [33.595, 44.611], 72), c_(T_B30 + 1.5, B30, 72), c_(T_INS, B30, 86), c_(T_ZDE, B30, 96), c_(T_AVD - 0.2, [33.563, 44.667], 122), c_(T_AVD + 1.5, [33.58, 44.6085], 138), c_(T_VYL - 0.3, [33.581, 44.609], 150), c_(T_PRZ, [33.583, 44.609], 158), c_(T_MAY - 0.3, [33.583, 44.61], 148),
  c_(T_MAY + 1.5, [34.9, 44.94], 6.2, 110), c_(T_ODN - 0.1, [34.85, 44.93], 6.4, 110), c_(T_ODN + 1.3, [33.64, 44.615], 17), c_(T_UMA - 0.1, [33.61, 44.61], 19), c_(T_200 + 0.8, [33.575, 44.63], 31), c_(T_600 + 1.2, [33.58, 44.635], 34), c_(T_DOR + 0.3, [33.705, 44.72], 50), c_(T_7T, [33.69, 44.71], 53), c_(T_ZAS - 0.1, [33.62, 44.67], 41), c_(T_ZAS + 1.5, [35.62, 44.25], 4.4, 110), c_(T_7J - 0.2, [35.55, 44.25], 4.5, 110),
  c_(T_7J + 1.5, [33.60, 44.635], 40), c_(T_13J, [33.595, 44.64], 45), c_(T_VRY + 0.6, [33.582, 44.651], 128, 90), c_(T_OTN, [33.58, 44.6508], 144, 90), c_(T_PYA, B365, 150, 90), c_(T_OTK, B365, 154, 90), c_(T_KON - 0.3, B365, 158, 90), c_(T_KON + 1.3, B30, 84), c_(T_NOC - 0.2, B30, 92), c_(T_NOC + 1.4, BAY, 112), c_(T_CHD - 0.2, [33.562, 44.617], 124),
  c_(T_CHD + 1.3, [33.535, 44.60], 44), c_(T_KOM - 0.1, [33.53, 44.595], 42), c_(T_KOM + 1.5, [33.72, 44.45], 15), c_(T_HER - 0.3, [33.75, 44.45], 15.5), c_(T_HER + 1.2, [33.42, 44.575], 60), c_(T_SPI - 0.1, [33.41, 44.573], 68), c_(T_NET + 0.3, [33.335, 44.565], 54), c_(T_4J - 0.1, [33.335, 44.565], 52), c_(T_4J + 1.4, [33.47, 44.59], 40), c_(T_PAL + 0.3, [33.48, 44.59], 39),
  c_(FIN_T + 1.5, [33.62, 44.66], 22, 90), c_(T_DER - 0.2, [33.64, 44.66], 21, 90), c_(T_28J - 0.3, [33.75, 44.72], 15, 90), c_(T_28J + 2.0, [39.6, 47.0], 1.78, 165), c_(FIN2_T - 0.1, [39.5, 46.95], 1.8, 165), c_(FIN2_T + 1.7, [35.6, 44.75], 3.3, 135), c_(LAST_E + 1.5, [35.4, 44.75], 3.5, 135), c_(END, [35.3, 44.75], 3.6, 135),
];
const RATE = 2.1, MIN_GAP = 0.15;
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

export type TLs = {t: number; f: number}[];
const ph = (t: number, f: number) => ({t, f});

// ── фронт: [начало перехода, конец, фаза] ──
const FRONT: [number, number, FK][] = [
  [-1, -1, 'y17'], [T_30O - 0.35, T_30O + 1.3, 'y14'], [T_PRV, T_IDU + 0.8, 'y15'], [T_9N - 0.5, T_9N + 1.9, 'y16'], [T_PRI, T_OTB, 'y17'], [T_KER + 0.3, T_SNI - 0.3, 'y20a'], [T_SNI, T_SOR, 'y20'], [T_ZIM, T_SHT, 'y21'], [T_MAY + 0.9, T_RAZ + 0.7, 'y21k'], [T_28J + 0.9, FIN2_T - 0.5, 'y25'],
];
export type FS = {a: FK; b: FK; u: number};
export const frontAt = (t: number): FS => { let i = 0; while (i < FRONT.length - 1 && FRONT[i + 1][0] <= t) i++; const c = FRONT[i], p = FRONT[Math.max(0, i - 1)], v = c[1] <= c[0] ? 1 : Math.min(1, Math.max(0, (t - c[0]) / (c[1] - c[0]))); return {a: p[2], b: c[2], u: i === 0 ? 1 : v * v * (3 - 2 * v)}; };
export const FRONT_LIST = FRONT;
// Севастополь внутри занятого Крыма: 0 — первые дни, 1 — 21 ноября, 2 — конец декабря, 3 — 13 июня, 4 — север потерян, 5 — 29 июня, 6 — Херсонес, 7–8 — последние дни
export const ISL: {k: string; on: [number, number]; tl: TLs}[] = [
  {k: 'sev', on: [-1, T_30O + 1.3], tl: [ph(-1, 1), ph(9999, 1)]},
  {k: 'sev', on: [T_9N - 0.5, 9999], tl: [ph(0, 0), ph(T_1SH, 0), ph(T_OTB + 0.5, 1), ph(T_17D + 0.9, 1), ph(T_ITU - 0.4, 2), ph(T_7J + 0.6, 2), ph(T_OTN - 0.2, 3), ph(T_BOL + 1.4, 3), ph(T_NOC + 1.0, 4), ph(T_LOD + 0.8, 4), ph(T_CHD + 2.0, 5), ph(T_KOM + 0.6, 5), ph(T_DES, 6), ph(T_NET + 0.5, 6), ph(T_4J + 0.8, 7), ph(T_PAL + 0.2, 8), ph(9999, 8)]},
];

// ── плашка даты; «день N» — счёт от 30 октября 1941 ──
const PILL: [number, string, string, string][] = [
  [-1, 'ОБОРОНА', '1941–1942', 'СЕВАСТОПОЛЬ'], [T_30O - 0.05, '30 ОКТЯБРЯ', '1941', 'ДЕНЬ 1'], [T_9N - 0.05, '9 НОЯБРЯ', '1941', 'ДЕНЬ 11'], [T_1SH - 0.05, 'НОЯБРЬ', '1941', 'ПЕРВЫЙ ШТУРМ'], [T_17D - 0.05, '17 ДЕКАБРЯ', '1941', 'ДЕНЬ 49'], [T_ITU - 0.05, '21 ДЕКАБРЯ', '1941', 'ДЕНЬ 53'], [T_POT - 0.05, '26 ДЕКАБРЯ', '1941', 'КЕРЧЬ'], [T_SNI - 0.05, 'ДЕКАБРЬ', '1941', 'ВТОРОЙ ШТУРМ'],
  [T_ZIM - 0.05, 'ЗИМА', '1942', 'ШТОЛЬНИ'], [T_B30 - 0.05, 'ЗИМА', '1942', 'БАТАРЕЯ № 30'], [T_AVD - 0.05, 'ЗИМА', '1942', 'БРОНЕПОЕЗД'], [T_MAY - 0.05, 'МАЙ', '1942', 'КРЫМ'], [T_UMA - 0.05, 'ИЮНЬ', '1942', 'ПЕРЕД ШТУРМОМ'], [T_7J - 0.05, '7 ИЮНЯ', '1942', 'ДЕНЬ 221'], [T_13J - 0.05, '13 ИЮНЯ', '1942', 'ДЕНЬ 227'], [T_KON - 0.05, 'ИЮНЬ', '1942', 'БАТАРЕЯ № 30'],
  [T_NOC - 0.05, '29 ИЮНЯ', '1942', 'ДЕНЬ 243'], [T_CHD - 0.05, '30 ИЮНЯ', '1942', 'ДЕНЬ 244'], [T_HER - 0.05, 'ИЮЛЬ', '1942', 'МЫС ХЕРСОНЕС'], [T_4J - 0.05, '4 ИЮЛЯ', '1942', 'СЕВАСТОПОЛЬ'],
];
export function dateAt(t: number) { let v = PILL[0]; for (const p of PILL) if (t >= p[0]) v = p; return {text: v[1], year: v[2], tag: v[3]}; }

// ── состояние мира ──
export const NIGHT_TL: TLs = [ph(0, 0), ph(T_NOC - 0.3, 0), ph(T_NOC + 0.9, 0.85), ph(T_CHD - 0.1, 0.85), ph(T_CHD + 1.0, 0), ph(T_KOM + 0.2, 0), ph(T_KOM + 1.3, 0.75), ph(T_HER, 0.75), ph(T_DES, 0), ph(T_4J + 0.3, 0), ph(T_PAL + 0.1, 0.6), ph(FIN_T + 0.5, 0.6), ph(FIN_T + 1.6, 0), ph(9999, 0)];
export const SNOW_TL: TLs = [ph(0, 0), ph(T_17D - 0.3, 0), ph(T_17D + 0.8, 0.45), ph(T_POT, 0.55), ph(T_SNI, 0.9), ph(T_ZIM, 0.7), ph(T_AVD, 0.5), ph(T_PRZ, 0.35), ph(T_MAY - 0.5, 0), ph(9999, 0)];
export const RAIN_TL: TLs = [ph(0, 0), ph(9999, 0)];

export type Ring = {from: number; to: number; pts: LL[]; dur: number; color: string; fill?: boolean; dash?: boolean};
export const RINGS: Ring[] = [
  {from: T_NIK - 0.1, to: T_3D + 0.6, pts: oval(B54, 0.022, 0.0155), dur: 0.7, color: '#FFC531', dash: true}, {from: T_B30 + 0.9, to: T_INS, pts: oval(B30, 0.0135, 0.0095), dur: 0.7, color: '#FFC531', dash: true}, {from: T_ODN + 0.3, to: T_UMA + 0.4, pts: oval([33.54, 44.595], 0.175, 0.126), dur: 0.8, color: '#FFC531'}, {from: T_HER + 1.0, to: T_SPI + 0.4, pts: oval([33.375, 44.577], 0.05, 0.032), dur: 0.7, color: '#FFC531', dash: true},
  {from: FIN_T + 0.9, to: T_28J + 0.4, pts: oval([33.55, 44.6], 0.27, 0.19), dur: 1.0, color: '#C3CAD6'},
];
export const FLASH: {t: number; at: LL}[] = [{t: T_OTB + 0.02, at: [33.64, 44.64]}, {t: T_SO2, at: CITY.sevast}, {t: T_OTK + 1.05, at: B365}];
export const CUT: {from: number; to: number; at: LL}[] = [{from: T_RAZ, to: T_ODN + 0.4, at: [35.6, 45.2]}];
// ── разрывы: сколько в секунду и где ──
export type Fire = {from: number; to: number; r: number; c: LL; d: [number, number]; water?: boolean; k?: number};
const F_ = (from: number, to: number, r: number, c: LL, d: [number, number], o: Partial<Fire> = {}): Fire => ({from, to, r, c, d, ...o});
export const FIRES: Fire[] = [
  F_(-1, T_30O - 0.3, 11, [33.63, 44.64], [0.06, 0.07]), F_(-1, T_30O - 0.3, 4, [33.55, 44.6], [0.05, 0.03]), F_(T_PRV - 0.3, T_IDU, 7, [33.82, 45.95], [0.12, 0.07], {k: 0.8}), F_(T_OG1, T_9N, 10, [33.715, 45.045], [0.045, 0.035], {k: 1.05}), F_(T_1SH - 0.3, T_17D, 10, [33.66, 44.65], [0.05, 0.08]),
  F_(T_17D + 0.6, T_ITU + 0.4, 12, [33.625, 44.675], [0.06, 0.025]), F_(T_ITU + 0.3, T_POC + 0.3, 7, [33.45, 44.628], [0.06, 0.012], {water: true}), F_(T_POC + 0.3, T_POT + 0.1, 12, [33.625, 44.665], [0.04, 0.016]), F_(T_KER - 0.1, T_SNI + 0.3, 8, [36.4, 45.35], [0.22, 0.12]), F_(T_SNI + 1.2, T_ZIM, 3, [35.36, 45.04], [0.06, 0.04]),
  F_(T_SHT, T_B30 + 0.4, 5, [33.59, 44.64], [0.04, 0.014]), F_(T_STV, T_AVD + 0.4, 5, [33.57, 44.674], [0.018, 0.006], {k: 0.9}), F_(T_OTS + 0.3, T_ISC + 0.9, 13, [33.615, 44.6285], [0.016, 0.005], {k: 0.9}), F_(T_MAY + 0.9, T_ODN + 0.3, 8, [35.7, 45.2], [0.35, 0.14]), F_(T_ODN + 0.5, T_UMA + 0.3, 7, [33.6, 44.63], [0.09, 0.08]),
  F_(T_200, T_DOR, 11, [33.59, 44.635], [0.06, 0.05]), F_(T_7T + 0.9, T_ZAS + 0.2, 7, [33.6, 44.655], [0.02, 0.01], {k: 1.5}), F_(T_ZAS + 1.0, T_7J + 0.3, 7, [35.0, 44.2], [0.7, 0.18], {water: true}), F_(T_7J + 0.4, T_VRY + 0.3, 17, [33.6, 44.66], [0.05, 0.03]), F_(T_VRY, T_OTK + 0.9, 7, [33.586, 44.653], [0.008, 0.004], {k: 0.9}),
  F_(T_OTK + 1.0, T_KON + 0.3, 22, B365, [0.0065, 0.0042], {k: 1.05}), F_(T_KON + 0.5, T_NOC + 0.3, 9, [33.576, 44.675], [0.014, 0.006]), F_(T_LOD - 0.3, T_CHD + 0.2, 12, [33.563, 44.6175], [0.026, 0.0035], {water: true, k: 0.9}), F_(T_CHD + 0.7, T_KOM + 0.3, 12, [33.585, 44.57], [0.03, 0.035]), F_(T_DES - 0.4, T_NET + 0.2, 10, [33.432, 44.575], [0.016, 0.014]), F_(T_4J, T_PAL + 0.3, 8, [33.47, 44.585], [0.05, 0.02]),
  F_(T_28J + 1.6, FIN2_T + 0.6, 7, [39.6, 48.4], [3.2, 2.4], {k: 0.8}),
];
// ── дуги снарядов ──
export type Arc = {from: number; to: number; a: LL; da: [number, number]; b: LL; db: [number, number]; n: number; ours: boolean};
const R_ = (from: number, to: number, ours: boolean, n: number, a: LL, da: [number, number], b: LL, db: [number, number]): Arc => ({from, to, ours, n, a, da, b, db});
export const ARCS: Arc[] = [
  R_(-0.5, T_30O - 0.4, true, 6, [33.54, 44.61], [0.03, 0.02], [33.67, 44.67], [0.05, 0.05]), R_(-0.5, T_30O - 0.4, false, 4, [33.74, 44.69], [0.03, 0.04], [33.57, 44.61], [0.04, 0.03]), R_(T_GOR + 1.2, T_VRG + 0.4, true, 6, [33.46, 44.6], [0.06, 0.03], [33.25, 44.63], [0.05, 0.05]), R_(T_OG1 + 0.2, T_9N, true, 6, B54, [0.003, 0.002], [33.715, 45.045], [0.035, 0.03]),
  R_(T_1SH - 0.2, T_17D, true, 7, [33.56, 44.61], [0.03, 0.02], [33.69, 44.67], [0.04, 0.06]), R_(T_17D + 0.6, T_ITU + 0.5, false, 6, [33.69, 44.715], [0.05, 0.015], [33.6, 44.655], [0.04, 0.015]), R_(T_KRE - 0.6, T_POC + 0.8, true, 5, [33.48, 44.625], [0.025, 0.004], [33.64, 44.685], [0.04, 0.02]), R_(T_POC + 0.4, T_POT, true, 6, [33.56, 44.62], [0.02, 0.004], [33.64, 44.672], [0.03, 0.012]),
  R_(T_STV, T_AVD + 0.2, false, 3, [33.6, 44.695], [0.015, 0.006], [33.565, 44.668], [0.012, 0.004]), R_(T_OTS + 0.1, T_ISC + 0.3, true, 9, [33.59, 44.6052], [0.005, 0.0006], [33.615, 44.6285], [0.014, 0.005]), R_(T_200, T_DOR - 0.2, false, 8, [33.7, 44.71], [0.06, 0.06], [33.57, 44.62], [0.04, 0.03]), R_(T_7T + 0.1, T_ZAS + 0.1, false, 1, DORA, [0.0008, 0.0008], [33.6, 44.655], [0.006, 0.004]),
  R_(T_7J + 0.3, T_VRY, false, 10, [33.68, 44.72], [0.06, 0.03], [33.59, 44.65], [0.04, 0.02]), R_(T_OTK + 0.55, T_KON, true, 6, [33.545, 44.617], [0.006, 0.002], B365, [0.005, 0.003]), R_(T_OTK + 0.6, T_KON, true, 4, B30, [0.0015, 0.001], B365, [0.005, 0.003]), R_(T_BOL - 0.1, T_NOC + 0.2, true, 6, B30, [0.002, 0.001], [33.592, 44.685], [0.012, 0.006]),
  R_(T_LOD - 0.2, T_CHD, true, 5, [33.56, 44.609], [0.025, 0.002], [33.56, 44.62], [0.025, 0.003]), R_(T_CHD + 0.7, T_KOM, false, 7, [33.65, 44.55], [0.015, 0.03], [33.57, 44.575], [0.02, 0.02]), R_(T_DES - 0.2, T_NET, false, 6, [33.47, 44.582], [0.01, 0.012], [33.415, 44.576], [0.016, 0.008]), R_(T_DES, T_NET, true, 4, [33.42, 44.576], [0.008, 0.006], [33.465, 44.582], [0.01, 0.01]),
];
// ── колонны, корабли, люди ──
export type Mover = {kind: 'truck' | 'gtruck' | 'car' | 'aid' | 'tank' | 'plane' | 'foot' | 'cav' | 'train' | 'ship' | 'war' | 'boat' | 'sub'; pts: LL[]; from: number; to: number; n: number; v: number; once?: boolean; gap?: number; k?: number; load?: boolean; enemy?: boolean; f?: (t: number) => number};
const E = {enemy: true};
const SEA_IN: LL[] = [[33.3, 44.60], [33.38, 44.618], [33.45, 44.6235], [33.5, 44.6215], [33.53, 44.6195], [33.555, 44.6185]];
const BRG: LL[] = [[33.56, 44.6225], [33.58, 44.635], [33.6, 44.648], [33.62, 44.659]], BRG2: LL[] = [[33.58, 44.62], [33.6, 44.63], [33.625, 44.64], [33.645, 44.645]];
const IN365: LL[][] = [[[33.612, 44.667], [33.602, 44.661], [33.593, 44.6565], [33.5855, 44.6535]], [[33.617, 44.653], [33.604, 44.6525], [33.595, 44.6515], [33.5875, 44.6508]], [[33.591, 44.673], [33.588, 44.667], [33.584, 44.661], [33.581, 44.6568]]];
export const MOVERS: Mover[] = [
  ...SV3.map((p, i): Mover => ({kind: i % 2 ? 'tank' : 'foot', ...E, pts: p, from: -1, to: T_30O - 0.3, n: 4, v: 0.15, k: 1.05})), {kind: 'plane', ...E, pts: [[33.85, 44.8], [33.66, 44.68], [33.5, 44.58], [33.35, 44.48]], from: -0.6, to: T_30O - 0.2, n: 4, v: 0.2, k: 1.1},
  ...ISH_BR.slice(0, 2).map((p): Mover => ({kind: 'tank', ...E, pts: p, from: T_PRV, to: T_GOR - 0.2, n: 5, v: 0.16, k: 1.0})), {kind: 'gtruck', ...E, pts: TO_SEV, from: T_IDU - 0.2, to: T_GAR + 0.4, n: 5, v: 0.14, k: 1.05}, {kind: 'gtruck', ...E, pts: COL_ZK, from: T_54 - 0.4, to: T_9N + 0.2, n: 8, v: 0.055, k: 1.2},
  {kind: 'foot', pts: [[33.52, 44.6], [33.555, 44.63], [33.6, 44.66]], from: T_GAR + 0.3, to: T_54 + 0.1, n: 6, v: 0.15, k: 1.15}, {kind: 'foot', pts: [[33.53, 44.595], [33.57, 44.59], [33.63, 44.585]], from: T_GAR + 0.6, to: T_54 + 0.1, n: 6, v: 0.15, k: 1.15},
  {kind: 'foot', pts: PRIM, from: T_9N + 0.3, to: T_1SH + 0.5, n: 9, v: 0.16, k: 1.15}, ...SV2.map((p, i): Mover => ({kind: i === 1 ? 'foot' : 'tank', ...E, pts: p, from: T_17D + 0.3, to: T_POC, n: 4, v: 0.13, k: 1.15})),
  {kind: 'war', pts: SEA_IN, from: T_ITU - 0.1, to: T_POT, n: 4, v: 0.15, once: true, gap: 0.13, k: 1.55}, {kind: 'foot', pts: BRG, from: T_POC + 0.2, to: T_POT + 0.3, n: 6, v: 0.22, k: 1.25}, {kind: 'foot', pts: BRG2, from: T_POC + 0.4, to: T_POT + 0.3, n: 5, v: 0.22, k: 1.25},
  ...KER_L.map((p): Mover => ({kind: 'boat', pts: p, from: T_POT + 0.3, to: T_SNI + 0.6, n: 5, v: 0.2, k: 1.35})), {kind: 'boat', pts: FEO_L, from: T_SNI - 0.3, to: T_ZIM, n: 4, v: 0.18, k: 1.1}, {kind: 'gtruck', ...E, pts: MAN_K1, from: T_SNI + 0.3, to: T_ZIM + 0.2, n: 5, v: 0.17, k: 1.05},
  {kind: 'tank', ...E, pts: MAN_KE, from: T_MAY + 0.7, to: T_ODN + 0.3, n: 6, v: 0.16, k: 1.0}, {kind: 'tank', ...E, pts: MAN_KN, from: T_MAY + 1.0, to: T_ODN, n: 3, v: 0.16, k: 1.0}, {kind: 'boat', pts: KER_OUT, from: T_RAZ, to: T_ODN + 0.4, n: 3, v: 0.2, k: 0.9},
  {kind: 'plane', ...E, pts: [[33.9, 44.86], [33.68, 44.72], [33.5, 44.6], [33.3, 44.47]], from: T_600 - 0.1, to: T_7T - 0.2, n: 7, v: 0.2, k: 1.2}, {kind: 'plane', ...E, pts: [[33.95, 44.72], [33.72, 44.64], [33.5, 44.55], [33.3, 44.46]], from: T_600 + 0.2, to: T_DOR + 1.0, n: 6, v: 0.21, k: 1.2}, {kind: 'plane', ...E, pts: [[33.72, 44.92], [33.55, 44.76], [33.42, 44.62], [33.3, 44.5]], from: T_600 + 0.4, to: T_DOR + 0.6, n: 5, v: 0.21, k: 1.2},
  {kind: 'ship', load: true, pts: TASH_IN, from: T_ZAS + 0.6, to: T_7J + 0.4, n: 4, v: 0.1, k: 1.2}, {kind: 'sub', pts: SUB_IN, from: T_ZAS + 0.8, to: T_7J + 0.4, n: 4, v: 0.11, k: 1.15}, {kind: 'plane', ...E, pts: [[34.2, 45.0], [34.8, 44.5], [35.3, 44.0], [35.7, 43.6]], from: T_ZAS + 0.9, to: T_7J + 0.3, n: 4, v: 0.25, k: 1.1},
  ...SV3.map((p, i): Mover => ({kind: i % 2 ? 'tank' : 'foot', ...E, pts: p, from: T_7J + 0.2, to: T_VRY + 0.4, n: 5, v: 0.15, k: 1.1})), ...IN365.map((p, i): Mover => ({kind: i === 1 ? 'tank' : 'foot', ...E, pts: p, from: T_VRY - 0.4, to: T_KON + 0.2, n: 3, v: 0.11, k: 1.35})),
  ...BOATS.map((p, i): Mover => ({kind: 'boat', ...E, pts: p, from: T_NOC + 1.0 + i * 0.12, to: T_CHD + 0.4, n: 3, v: 0.23, k: 1.35})), ...SAP.map((p): Mover => ({kind: 'tank', ...E, pts: p, from: T_CHD + 0.5, to: T_KOM + 0.4, n: 4, v: 0.2, k: 1.1})), {kind: 'foot', ...E, pts: [[33.56, 44.611], [33.55, 44.604], [33.535, 44.597]], from: T_CHD + 0.5, to: T_KOM + 0.3, n: 4, v: 0.2, k: 1.1},
  {kind: 'plane', pts: AIR_OUT, from: T_SAM - 0.4, to: T_HER + 0.3, n: 4, v: 0.16, k: 1.3}, {kind: 'sub', pts: SUB_IN.slice().reverse(), from: T_POD - 0.5, to: T_HER + 0.3, n: 5, v: 0.1, k: 1.3}, ...TO_KHE.map((p): Mover => ({kind: 'foot', pts: p, from: T_HER + 0.5, to: T_NET + 0.4, n: 7, v: 0.09, k: 1.15})),
  ...BLAU.map((p): Mover => ({kind: 'tank', ...E, pts: p, from: T_28J + 1.1, to: FIN2_T + 1.4, n: 5, v: 0.14, k: 1.0})), {kind: 'tank', ...E, pts: TO_VOLGA, from: T_28J + 1.3, to: FIN2_T + 1.2, n: 0, v: 0.14, k: 1.0},
];
export type Line = {from: number; to: number; pts: LL[]; kind: 'rail' | 'road' | 'hwy' | 'trench' | 'ditch' | 'cut'; dur: number};
export const LINES: Line[] = [{from: T_AVD - 0.4, to: T_MAY + 0.6, pts: RAILB, kind: 'rail', dur: 1.3}, {from: T_ZIM + 0.9, to: T_B30 + 0.9, pts: RAILB, kind: 'rail', dur: 0.8}];
export const COLS: {pts: LL[]; n: number; from: number; to: number; adv0: number; adv1: number; t0: number; t1: number; hits: {i: number; t: number}[]; back?: number; gap: number}[] = [];
export const WRECKS: {at: LL; t: number; to: number}[] = [[33.712, 45.052], [33.735, 45.085], [33.69, 45.033], [33.752, 45.11], [33.722, 45.068]].map((p, i) => ({at: p as LL, t: T_OG1 + 0.9 + i * 0.55, to: T_9N + 0.5}));

// ── знаки: батареи, штольни, «Дора», тоннель ──
export const SIGNS: {k: 'turret' | 'coast' | 'cave' | 'dora' | 'tun'; at: LL; from: number; to: number; k2?: number; z?: number; ang?: number; fire?: [number, number]}[] = [
  {k: 'coast', at: [33.395, 44.585], from: T_GOR + 0.3, to: T_54, k2: 1.0, ang: 200, fire: [T_GOR + 1.0, T_VRG]}, {k: 'coast', at: [33.44, 44.61], from: T_GOR + 0.45, to: T_54, k2: 1.0, ang: 190, fire: [T_GOR + 1.0, T_VRG]}, {k: 'coast', at: [33.5, 44.635], from: T_GOR + 0.6, to: T_54, k2: 1.0, ang: 180, fire: [T_GOR + 1.0, T_VRG]}, {k: 'turret', at: B30, from: T_GOR + 0.75, to: T_54, k2: 1.0, ang: 190, fire: [T_GOR + 1.0, T_VRG]},
  {k: 'coast', at: B54, from: T_54 + 0.3, to: T_9N + 0.5, k2: 1.7, ang: -42, fire: [T_OG1 + 0.1, T_9N]}, {k: 'turret', at: B30, from: T_17D + 0.5, to: T_POT + 0.1, k2: 1.15, ang: -50, fire: [T_17D + 0.9, T_POT]}, {k: 'cave', at: [33.606, 44.606], from: T_SHT - 0.5, to: T_B30 + 0.5, k2: 1.9}, {k: 'cave', at: [33.577, 44.604], from: T_SHT - 0.2, to: T_B30 + 0.5, k2: 1.5},
  {k: 'turret', at: B30, from: T_B30, to: T_AVD + 0.3, k2: 1.85, ang: -50}, {k: 'tun', at: RAILB[0], from: -9, to: -8}, {k: 'dora', at: DORA, from: T_DOR - 0.3, to: T_ZAS + 0.5, k2: 1.75, fire: [T_7T, T_ZAS]}, {k: 'turret', at: B30, from: T_7J + 0.4, to: T_NOC + 0.5, k2: 1.45, ang: -52, fire: [T_OTK + 0.5, T_NOC + 0.2]},
];
// ── бронепоезд: положение головы на линии (0 — вокзал, 1 — Инкерман); TUN — выход из тоннеля ──
export const GHOST = {on: [T_AVD + 0.3, T_MAY + 0.3] as [number, number], tun: [0.2, 0.44] as [number, number], head: [ph(T_AVD + 0.3, 0.98), ph(T_ZHE + 0.9, 0.24), ph(T_VYL, 0.24), ph(T_OTS - 0.1, 0.9), ph(T_ISC + 0.1, 0.9), ph(T_ISC + 1.2, 0.24), ph(9999, 0.24)] as TLs, ghost: [T_ZEL - 0.5, T_MAY + 0.1] as [number, number]};
export const POS365: [number, number] = [T_VRY - 0.3, T_KON + 0.6];

// ── стрелки ──
export type Path = {from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string; x?: boolean};
const GRY = '#C3CAD6', OUR = '#FF6A5A', YL = '#FFC531', WH = '#FFFFFF';
const P = (from: number, to: number, pts: LL[], color: string, dur: number, w = 15, o: Partial<Path> = {}): Path => ({from, to, pts, color, dur, arrow: true, w, ...o});
export const PATHS: Path[] = [
  ...SV3.map((p, i) => P(-0.9 + i * 0.12, T_30O - 0.4, p, GRY, 1.9, 26)), ...ISH_BR.slice(0, 2).map((p, i) => P(T_PRV - 0.1 + i * 0.2, T_GOR - 0.2, p, GRY, 1.9, 24)), P(T_IDU - 0.2, T_GAR + 0.3, TO_SEV, GRY, 1.9, 26), P(T_VRG, T_54, [[33.86, 44.72], [33.79, 44.68], [33.7, 44.65]], GRY, 1.1, 26),
  P(T_9N + 0.5, T_1SH + 0.3, PRIM, OUR, 2.5, 22), ...SV2.map((p, i) => P(T_17D + 0.2 + i * 0.15, T_POC + 0.2, p, GRY, 2.0, 26)), P(T_ITU + 0.1, T_POC + 0.4, SEA_IN, YL, 2.2, 15, {dash: '20 13'}), P(T_POC + 0.1, T_POT, BRG, OUR, 1.4, 26), P(T_POC + 0.3, T_POT, BRG2, OUR, 1.4, 24),
  ...KER_L.map((p, i) => P(T_KER - 0.2 + i * 0.15, T_SNI + 0.7, p, OUR, 1.3, 24)), P(T_SNI - 0.1, T_ZIM, FEO_L, OUR, 1.3, 20), P(T_SNI + 0.4, T_ZIM, MAN_K1, GRY, 1.7, 22), P(T_MAY + 0.8, T_ODN + 0.3, MAN_KE, GRY, 1.5, 24), P(T_MAY + 1.1, T_ODN + 0.2, MAN_KN, GRY, 1.1, 18),
  ...SV3.map((p, i) => P(T_UMA + 0.3 + i * 0.1, T_DOR - 0.1, p, GRY, 1.3, 24)), P(T_ZAS + 0.7, T_7J + 0.3, TASH_IN, YL, 2.0, 13, {dash: '18 13'}), ...SV3.map((p, i) => P(T_7J + 0.1 + i * 0.1, T_VRY + 0.3, p, GRY, 1.5, 28)), ...IN365.map((p, i) => P(T_VRY - 0.3 + i * 0.12, T_OTK + 0.9, p, GRY, 1.5, 24)),
  ...BOATS.map((p, i) => P(T_LOD - 0.5 + i * 0.13, T_CHD + 0.3, p, GRY, 1.3, 20)), ...SAP.map((p, i) => P(T_CHD + 0.3 + i * 0.1, T_KOM + 0.3, p, GRY, 1.2, 24)), P(T_SAM - 0.5, T_HER + 0.2, AIR_OUT, YL, 1.5, 12, {dash: '16 12'}), ...TO_KHE.map((p, i) => P(T_HER + 0.5 + i * 0.1, T_SPI + 0.2, p, OUR, 1.7, 20)),
  ...BLAU.map((p, i) => P(T_28J + 1.0 + i * 0.25, FIN2_T + 1.6, p, GRY, 2.2, 26)),
];
// ── подписи на карте ──
const WAT = 'rgba(150,196,255,.92)', TWN = 'rgba(236,240,250,.9)';
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number; col?: string; hide?: [number, number][]}[] = [
  {t: 'СЕВЕРНАЯ БУХТА', at: [33.572, 44.6225], z: [66, 175], sz: 24, col: WAT, hide: [[T_LOD - 0.6, T_CHD + 0.2], [T_7J, T_NOC]]}, {t: 'ЧЁРНОЕ МОРЕ', at: [33.36, 44.53], z: [28, 62], sz: 24, col: WAT, hide: [[T_HER, T_4J]]}, {t: 'ЧЁРНОЕ МОРЕ', at: [33.7, 43.8], z: [5, 13], sz: 26, col: WAT}, {t: 'ЧЁРНОЕ МОРЕ', at: [33.3, 43.6], z: [1.6, 4.6], sz: 23, col: WAT}, {t: 'АЗОВСКОЕ МОРЕ', at: [35.9, 45.75], z: [6, 14], sz: 22, col: WAT},
  {t: 'БАЛАКЛАВА', at: CITY.balak, z: [28, 60], sz: 20, col: TWN}, {t: 'ЯЛТА', at: [34.16, 44.47], z: [14, 24], sz: 21, col: TWN}, {t: 'КРЫМ', at: [34.3, 45.35], z: [5, 9], sz: 34, col: 'rgba(214,224,246,.6)', hide: [[T_PRV - 0.3, T_GOR + 0.4]]},
];
export type Marker = {from: number; to: number; at: LL; label: string; color?: string; side?: 'right' | 'left'; below?: boolean; big?: boolean};
const M = (from: number, to: number, at: LL, label: string, o: Partial<Marker> = {}): Marker => ({from, to, at, label, color: YL, big: true, ...o});
const LF = {side: 'left' as const}, BL = {below: true};
export const MARKERS: Marker[] = [
  M(-0.6, T_30O - 0.1, SEV, 'СЕВАСТОПОЛЬ', BL), M(T_30O + 0.6, T_GOR + 0.2, SEV, 'СЕВАСТОПОЛЬ', BL), M(T_30O + 0.9, T_IDU + 0.3, CITY.perekop, 'ПЕРЕКОП', {color: WH, big: false}), M(T_GOR + 0.8, T_54 - 0.1, SEV, 'СЕВАСТОПОЛЬ', BL), M(T_NIK - 0.1, T_9N + 0.2, B54, 'БАТАРЕЯ № 54', BL), M(T_9N + 0.7, T_17D + 0.2, SEV, 'СЕВАСТОПОЛЬ', {...LF}), M(T_17D + 0.9, T_ITU, B30, 'БАТАРЕЯ № 30', {...LF, color: WH, big: false}),
  M(T_ITU + 0.7, T_POC + 0.2, SEV, 'СЕВАСТОПОЛЬ', BL), M(T_KER - 0.1, T_SNI + 0.4, CITY.kerch, 'КЕРЧЬ', BL), M(T_SNI + 0.8, T_ZIM + 0.1, CITY.sevast, 'СЕВАСТОПОЛЬ', BL), M(T_SNI + 0.9, T_ZIM + 0.1, CITY.kerch, 'КЕРЧЬ', {color: WH, big: false, below: true}), M(T_SNI + 1.1, T_ZIM + 0.1, CITY.feodos, 'ФЕОДОСИЯ', {color: WH, big: false, below: true}), M(T_SHT + 0.3, T_B30 + 0.2, [33.606, 44.606], 'ШТОЛЬНИ ИНКЕРМАНА', BL),
  M(T_B30 + 0.3, T_AVD + 0.1, B30, 'БАТАРЕЯ № 30', BL), M(T_AVD + 1.2, T_MAY, [33.556, 44.6054], 'ТОННЕЛЬ', {...BL, color: WH}), M(T_MAY + 0.8, T_ODN + 0.8, CITY.kerch, 'КЕРЧЬ', {color: GRY, below: true}), M(T_MAY + 0.8, T_UMA + 0.9, CITY.sevast, 'СЕВАСТОПОЛЬ', BL), M(T_200 + 0.6, T_DOR, SEV, 'СЕВАСТОПОЛЬ', BL), M(T_DOR, T_ZAS + 0.2, [33.735, 44.722], '«ДОРА»', {color: GRY, below: true}),
  M(T_ZAS + 0.9, T_7J + 0.1, CITY.sevast, 'СЕВАСТОПОЛЬ', {color: YL, big: false, side: 'right'}), M(T_ZAS + 0.9, T_7J + 0.1, CITY.novoros, 'НОВОРОССИЙСК', {color: WH, big: false, side: 'left', below: true}), M(T_7J + 0.8, T_VRY, SEV, 'СЕВАСТОПОЛЬ', BL), M(T_365 - 0.1, T_KON, [33.5775, 44.6395], '365-я БАТАРЕЯ', BL), M(T_KON + 0.5, T_NOC + 0.2, B30, 'БАТАРЕЯ № 30', BL), M(T_CHD + 0.8, T_KOM + 0.5, SEV, 'СЕВАСТОПОЛЬ', BL), M(T_KOM + 0.9, T_HER + 0.2, CITY.sevast, 'СЕВАСТОПОЛЬ', {big: false, side: 'left'}),
  M(T_HER + 0.9, T_4J, [33.381, 44.5815], 'МЫС ХЕРСОНЕС', LF), M(T_4J + 0.6, FIN_T, SEV, 'СЕВАСТОПОЛЬ', {...BL, color: GRY}), M(FIN_T + 0.6, T_28J + 0.6, CITY.sevast, 'СЕВАСТОПОЛЬ', BL), M(T_28J + 1.6, FIN2_T + 0.3, [44.3, 48.72], 'ВОЛГА', {color: WH, side: 'left'}), M(T_28J + 2.2, FIN2_T + 0.3, [43.6, 43.6], 'КАВКАЗ', {color: WH, side: 'left'}), M(T_28J + 2.2, END, CITY.sevast, 'СЕВАСТОПОЛЬ', BL),
];
export type Chip = {n: string; at: LL; from: number; to: number; ours: boolean};
const K = (n: string, at: LL, from: number, to: number, ours = false): Chip => ({n, at, from, to, ours});
export const CHIPS: Chip[] = [
  K('11-я АРМИЯ', [33.72, 44.71], 0.3, T_30O - 0.4), K('11-я АРМИЯ', [34.25, 45.62], T_PRV, T_GOR - 0.1), K('НЕМЕЦКАЯ КОЛОННА', [33.735, 45.075], T_OG1 + 0.3, T_9N), K('ПРИМОРСКАЯ АРМИЯ', [34.1, 44.63], T_PRI - 0.3, T_1SH + 0.3, true), K('11-я АРМИЯ', [33.66, 44.735], T_17D + 0.7, T_ITU), K('КРЕЙСЕРЫ', [33.42, 44.64], T_KRE - 0.1, T_POC + 0.3, true), K('МОРСКАЯ БРИГАДА', [33.6, 44.6285], T_POC + 0.5, T_POT, true),
  K('ДЕСАНТ', [36.62, 45.62], T_KER + 0.3, T_SNI + 0.6, true), K('11-я АРМИЯ УХОДИТ', [34.5, 45.2], T_SNI + 0.9, T_ZIM), K('НЕМЦЫ', [33.5835, 44.679], T_15K - 0.3, T_AVD), K('«ЖЕЛЕЗНЯКОВ»', [33.598, 44.6125], T_ZHE - 0.6, T_ZHE + 1.0, true), K('КРЫМСКИЙ ФРОНТ', [35.75, 45.47], T_MAY + 0.6, T_ODN + 0.2, true), K('11-я АРМИЯ', [33.72, 44.715], T_200 + 0.2, T_DOR), K('ПОДЛОДКИ', [35.2, 43.35], T_MRM, T_7J + 0.1, true),
  K('ПЕХОТА И ТАНКИ', [33.607, 44.6585], T_VRY + 0.6, T_OTK + 0.5), K('НЕМЦЫ НА ЛОДКАХ', [33.562, 44.629], T_LOD - 0.2, T_CHD), K('САПУН-ГОРА', [33.625, 44.545], T_CHD + 0.9, T_KOM + 0.3), K('11-я АРМИЯ', [33.79, 44.74], FIN_T + 1.0, T_28J + 0.5), K('11-я АРМИЯ ОСТАЛАСЬ ЗДЕСЬ', [36.35, 44.3], FIN2_T + 1.2, END),
];
export type Ruler = {from: number; to: number; a: LL; b: LL; label: string; left?: boolean; low?: boolean};
export const RULERS: Ruler[] = [{from: T_NSK - 0.3, to: T_ITU, a: [33.628, 44.655], b: [33.606, 44.6165], label: 'НЕСКОЛЬКО КМ'}, {from: T_15K - 0.1, to: T_AVD - 0.1, a: [33.558, 44.666], b: [33.569, 44.6775], label: '1,5 КМ', left: true}];

// ── виджеты ──
export type WK = 'hook' | 'sea' | 'garr' | 'b54' | 'near' | 'cruis' | 'leave' | 'under' | 'barrel' | 'days' | 'ghost' | 'alone' | 'force' | 'shell' | 'half' | 'pos' | 'radio' | 'blank' | 'boats' | 'order' | 'evac' | 'cape' | 'st1' | 'st2';
export type Ln = {t: string; at: number; col?: string};
export type Call =
  | {k: 'title'; from: number; to: number; a: string; b: string; y?: number}
  | {k: 'gen'; from: number; to: number; y: number; p: string; name: string; rank: string; lines: Ln[]}
  | {k: WK; from: number; to: number; y: number};
const Y = 430, g = 0.1;
const ti = (from: number, to: number, a: string, b: string): Call => ({k: 'title', from, to, a, b, y: Y});
const wg = (k: WK, from: number, to: number, y = Y): Call => ({k, from, to, y});
const gen = (from: number, to: number, p: string, name: string, rank: string, lines: Ln[]): Call => ({k: 'gen', from, to, y: Y, p, name, rank, lines});
export const CALLS: Call[] = [
  wg('hook', -0.6, T_30O - g), ti(T_30O - 0.05, T_MAN - g, 'НЕМЦЫ В КРЫМУ', 'ДОРОГА ОТКРЫТА'), gen(T_MAN - 0.05, T_GOR - g, 'manstein', 'МАНШТЕЙН', '11-я АРМИЯ', [{t: 'ПРОРВАЛСЯ В КРЫМ', at: T_PRV}, {t: 'ИДЁТ К ГОРОДУ', at: T_IDU, col: YL}]), wg('sea', T_GOR - 0.05, T_GAR - g), wg('garr', T_GAR - 0.05, T_54 - g), wg('b54', T_54 - 0.05, T_9N - g),
  gen(T_9N - 0.05, T_1SH - g, 'petrov', 'ПЕТРОВ', 'ПРИМОРСКАЯ АРМИЯ', [{t: 'ПРИШЛА НА ПОМОЩЬ', at: tw('на помощь')}, {t: 'СТАЛО 52 000', at: T_PRI + 0.2, col: YL}]), wg('st1', T_1SH - 0.05, T_17D - g), wg('near', T_17D - 0.05, T_ITU - g), wg('cruis', T_KRE - 0.05, T_POC - g), wg('leave', T_SNI - 0.05, T_SOR - g), wg('st2', T_SOR - 0.05, T_ZIM - g), wg('under', T_SHT - 0.05, T_B30 - g),
  wg('barrel', T_STV + 0.4, T_INS - g), wg('days', T_INS - 0.05, T_AVD - g), wg('ghost', T_AVD - 0.05, T_BRP - 0.35), wg('ghost', T_VYL - 0.05, T_MAY - g), wg('alone', T_MAY - 0.05, T_UMA - g), wg('force', T_UMA - 0.05, T_DOR - g), wg('shell', T_7T - 0.05, T_ZAS - g), wg('half', T_ZAS - 0.05, T_7J - g), ti(T_7J - 0.05, T_13J - g, 'ТРЕТИЙ ШТУРМ', 'САМЫЙ СИЛЬНЫЙ'),
  wg('pos', T_13J - 0.05, T_PYA - g), wg('radio', T_PYA - 0.05, T_KON - g), wg('blank', T_BOL - 0.05, T_NOC - g), wg('boats', T_NOC - 0.05, T_CHD - g), wg('order', T_CHD - 0.05, T_KOM - g), wg('evac', T_KOM - 0.05, T_HER - g), wg('cape', T_DES - 0.05, T_4J - g), ti(T_4J - 0.05, FIN_T - g, 'СЕВАСТОПОЛЬ', 'ПАЛ'),
];

// ── фото ──
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number; y?: number};
const PLATES_RAW: Plate[] = [
  {from: T_ITU - 0.05, to: T_KRE - 0.12, img: 'cruiser', cap: 'СОВЕТСКИЙ КРЕЙСЕР', rot: -1.2, pos: '50% 50%'}, {from: T_ZIM - 0.05, to: T_SHT - 0.12, img: 'shtolni', cap: 'ПОДЗЕМНЫЙ ХОД, НАШИ ДНИ', rot: 1.2, pos: '50% 50%'}, {from: T_B30 - 0.05, to: T_STV + 0.33, img: 'b30now', cap: 'БАТАРЕЯ № 30, НАШИ ДНИ', rot: -1.2, pos: '50% 50%'},
  {from: T_BRP - 0.3, to: T_VYL - 0.12, img: 'train', cap: 'ЖЕЛЕЗНОДОРОЖНОЕ ОРУДИЕ, НАШИ ДНИ', rot: 1.2, pos: '50% 50%'}, {from: T_HER - 0.05, to: T_DES - 0.12, img: 'khersones', cap: 'МЫС ХЕРСОНЕС, НАШИ ДНИ', rot: -1.2, pos: '50% 50%'},
  {from: T_POC - 0.05, to: T_POT - 0.12, img: 'sailors', cap: 'МОРЯКИ НА ПОЗИЦИИ', rot: 1.2, pos: '50% 40%'}, {from: T_POT - 0.05, to: T_SNI - 0.12, img: 'landing', cap: 'ДЕСАНТ ИДЁТ К БЕРЕГУ', rot: -1.2, pos: '50% 50%'}, {from: T_DOR - 0.05, to: T_7T - 0.12, img: 'dora', cap: 'ОРУДИЕ «ДОРА»', rot: 1.2, pos: '50% 40%'}, {from: T_KON - 0.05, to: T_BOL - 0.12, img: 'b30', cap: 'РАЗБИТАЯ БАШНЯ БЕРЕГОВОЙ БАТАРЕИ', rot: -1.2, pos: '50% 50%'},
  {from: FIN2_T + 0.05, to: 9999, img: 'ruins', cap: 'ГОРОД В РУИНАХ', rot: 0, pos: '50% 50%', y: 560},
];
export const PLATES: Plate[] = PLATES_RAW.filter(p => PHOTOS[p.img]);
const HGT: Record<string, number> = {title: 190, gen: 372, st1: 190, st2: 190};
export const CALL_H = (c: Call) => HGT[c.k] ?? 390;
void TO_VOLGA; void SEA_S2; void KH;
// пока на экране фото-плашка, карта уходит чуть ниже (px, плавная огибающая); близкие плашки сливаются в один интервал
const SHIFT_IV: {from: number; to: number; k: number}[] = (() => {
  const iv: {from: number; to: number; k: number}[] = [];
  [...PLATES].sort((a, b) => a.from - b.from).forEach(p => {
    const k = p.shift ?? 50, last = iv[iv.length - 1];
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
