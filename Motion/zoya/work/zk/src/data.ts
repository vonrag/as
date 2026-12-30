import {PHOTOS} from './theme';
import words from './audio-words.json';
import {project, CITY, LL, FK, HWY, TO_MOS, G_IN, G_BH, G_PE, K_BACK, KL_PL, Z_LES, Z_RET, COUNTER, EFR, A5, LID, BARN} from './geo';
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
export const T_SOV = tw('совсем'), T_NET = tw('не Таней'), T_OCT = tw('Конец октября'), T_POD = tw('Немцы подходят'), T_KOL = tw('В кинотеатре'), T_KO2 = tw('Колизей'), T_2K = tw('около двух'), T_ZOY = tw('Среди них'), T_ZO2 = tw('Зоя'), T_DES = tw('десятиклассница'), T_18 = tw('Ей восемнадцать');
export const T_DIV = tw('Её берут'), T_DI2 = tw('диверсионную'), T_PDG = tw('На подготовку'), T_TRD = tw('три дня'), T_ORD = tw('Семнадцатого'), T_OR2 = tw('приказ'), T_SJG = tw('сжигать'), T_MOR = tw('выгонять'), T_LET = tw('В этот же'), T_LE2 = tw('письмо'), T_POS = tw('последним');
export const T_GRP = tw('Две группы'), T_PRH = tw('переходят'), T_TSK = tw('Задание'), T_10D = tw('десять деревень'), T_ODN = tw('Одна из них'), T_PET = tw('Петрищево'), T_DOH = tw('До Петрищева'), T_TRO = tw('трое'), T_KRA = tw('Борис Крайнов'), T_KLU = tw('Василий Клубков'), T_ZO3 = tw('Зоя', 2);
export const T_N27 = tw('В ночь'), T_ZAG = tw('загораются'), T_3DM = tw('три дома'), T_TER = tw('Но трое'), T_KR2 = tw('Крайнов возвращается'), T_KSV = tw('к своим'), T_KL2 = tw('Клубков попадает'), T_PLN = tw('в плен'), T_OST = tw('Зоя остаётся'), T_LES = tw('в лесу одна'), T_MOG = tw('Она могла'), T_NOV = tw('Но вечером'), T_VOZ = tw('возвращается', 1), T_PRB = tw('и пробует'), T_SAR = tw('сарай');
export const T_ZAM = tw('Её замечает'), T_HOZ = tw('хозяин'), T_HVA = tw('И немцы'), T_HV2 = tw('хватают'), T_DOP = tw('Всю ночь'), T_IMY = tw('Своего настоящего'), T_NEN = tw('так и не'), T_29 = tw('Двадцать девятого'), T_KAZ = tw('казнят'), T_ZAP = tw('Они запомнят'), T_Q1 = tw('Это счастье'), T_Q2 = tw('умереть'), T_Q3 = tw('за свой');
export const T_6D = tw('Через шесть'), T_KON = tw('начинается'), T_JAN = tw('В январе'), T_SYD = tw('доходит'), T_19 = tw('Девятнадцатого'), T_EFR = tw('армия Ефремова'), T_OSV = tw('освобождает'), T_PUS = tw('В деревне'), T_LID = tw('Пётр Лидов'), T_VOE = tw('военный'), T_OLD = tw('Рядом'), T_RAS = tw('рассказывает'), T_VSH = tw('Её вешали'), T_REC = tw('а она'), T_NOC = tw('Той же ночью'), T_PES = tw('пешком'), T_VPE = tw('в Петрищево', 1);
export const T_DOR = tw('По дороге'), T_LS2 = tw('в лесу им'), T_DEV = tw('девушка'), T_NAZ = tw('Она назвалась'), T_TAN = tw('Таней', 1), T_BLK = tw('Лидов записывает'), T_ETO = tw('это имя'), T_27 = tw('Двадцать седьмого'), T_PRV = tw('«Правда»'), T_OCH = tw('очерк'), T_RAD = tw('Его читают'), T_STR = tw('узнаёт вся'), T_KTO = tw('Но кто'), T_NIK = tw('не знает');
export const T_3W = tw('Настоящее имя'), T_NAH = tw('находят'), T_16 = tw('Шестнадцатого'), T_PSM = tw('посмертно'), T_GER = tw('Героя'), T_PER = tw('Первой'), T_18F = tw('А восемнадцатого'), T_IM2 = tw('её имя'), T_PR2 = tw('печатает', 1);
export const FIN_T = tw('В том последнем') - 0.05, T_VER = tw('Вернусь'), T_TAK = tw('так приеду'), T_DOM = tw('домой'), FIN2_T = tw('Через двенадцать') - 0.05, T_NES = tw('не стало'), T_81 = tw('А ещё через'), FIN3_T = tw('её имя', 1) - 0.05, FIN4_T = tw('узнала', 1) - 0.05;
// первый дом загорается под «загораются», третий — к концу фразы
export const T_F = [T_ZAG - 0.1, T_ZAG + 0.4, T_3DM - 0.05];

// ── камера: at — место, которое должно оказаться в свободной части кадра (на dy px ниже центра: сверху виджеты) ──
export type Cam = {t: number; at: LL; z: number};
const c_ = (t: number, p: LL, z: number, dy = 190): Cam => ({t, at: [p[0], p[1] + dy / (1.08 * z * 45.4545 / Math.cos(p[1] * Math.PI / 180))], z});
const PT = CITY.petr, WOOD: LL = [36.2835, 55.5058], WIDE: LL = [38.2, 55.4];
const CAM_RAW: Cam[] = [
  c_(0, WIDE, 1.62, 250), c_(T_SOV, WIDE, 1.76, 230), c_(T_OCT - 0.3, [37.7, 55.6], 2.0), c_(T_POD + 0.2, [36.75, 55.72], 5.9), c_(T_KOL - 0.3, [36.95, 55.74], 6.8), c_(T_KO2 + 0.7, CITY.kolizey, 34), c_(T_ZOY, CITY.kolizey, 40), c_(T_18 + 0.6, CITY.kolizey, 47), c_(T_DIV + 1.0, [37.5, 55.73], 22), c_(T_PDG, [37.42, 55.72], 20), c_(T_TRD + 0.4, [37.38, 55.71], 18.5),
  c_(T_SJG, [36.35, 55.6], 9.4), c_(T_MOR + 1.2, [36.3, 55.6], 10.2), c_(T_LET + 0.8, [37.05, 55.62], 12.5), c_(T_POS + 0.5, [37.0, 55.6], 14), c_(T_GRP + 1.0, [36.98, 55.55], 15.5), c_(T_PRH + 1.2, [36.74, 55.424], 23), c_(T_TSK + 0.4, [36.6, 55.475], 25), c_(T_PET, [36.415, 55.492], 35), c_(T_DOH + 0.3, [36.42, 55.493], 38), c_(T_KRA, [36.38, 55.497], 48), c_(T_ZO3, [36.335, 55.4965], 66),
  c_(T_N27 + 1.4, PT, 175), c_(T_3DM + 0.6, PT, 236), c_(T_TER + 0.4, PT, 215), c_(T_KR2 + 0.8, [36.345, 55.503], 84), c_(T_KSV + 0.4, [36.38, 55.504], 70), c_(T_KL2 + 1.0, [36.307, 55.4915], 140), c_(T_PLN + 0.4, [36.305, 55.4905], 165), c_(T_OST + 1.0, [36.288, 55.503], 175), c_(T_LES + 0.7, WOOD, 205), c_(T_MOG + 1.2, [36.292, 55.5035], 112), c_(T_NOV, [36.293, 55.503], 118), c_(T_VOZ + 1.4, [36.293, 55.5012], 215), c_(T_SAR, [36.2948, 55.5006], 305),
  c_(T_HOZ, [36.295, 55.5003], 316), c_(T_HV2 + 0.6, [36.298, 55.499], 262), c_(T_DOP + 1.0, PT, 215), c_(T_NEN + 0.4, PT, 185), c_(T_KAZ, PT, 135), c_(T_Q1, PT, 74), c_(T_Q3 + 1.0, PT, 52),
  c_(T_6D + 1.6, [36.75, 55.72], 5.6), c_(T_KON + 1.4, [36.6, 55.72], 5.3), c_(T_SYD + 0.7, [36.35, 55.47], 13.5), c_(T_19 + 0.8, [36.36, 55.4], 16.5), c_(T_OSV + 1.4, [36.27, 55.37], 21), c_(T_PUS + 1.2, CITY.push, 54), c_(T_OLD, CITY.push, 60), c_(T_REC + 0.8, CITY.push, 70), c_(T_PES + 0.2, [36.2, 55.488], 62), c_(T_DOR, [36.222, 55.489], 64),
  c_(T_LS2 + 0.8, [36.243, 55.4915], 92), c_(T_TAN, [36.246, 55.492], 112), c_(T_ETO + 0.4, [36.262, 55.493], 96), c_(T_27 - 0.2, [36.28, 55.494], 78), c_(T_OCH + 0.35, [37.45, 55.72], 12), c_(T_RAD + 1.5, WIDE, 1.75, 230), c_(T_STR + 0.8, WIDE, 1.5, 230), c_(T_NIK + 0.8, WIDE, 1.42, 230),
  c_(T_3W + 1.4, [36.9, 55.62], 9), c_(T_16 - 0.1, [36.7, 55.6], 10), c_(T_GER - 0.6, PT, 58), c_(T_PER + 0.6, PT, 66), c_(T_18F - 0.2, PT, 60), c_(T_IM2 + 0.8, [37.3, 55.7], 12), c_(FIN_T - 0.2, [37.45, 55.72], 13), c_(T_VER, [37.3, 55.68], 9.5, 260), c_(T_DOM - 0.2, [37.1, 55.65], 9.8, 240), c_(T_NES + 0.3, PT, 26, 170), c_(T_81 - 0.2, PT, 27, 170), c_(FIN3_T + 0.6, [37.62, 55.75], 2.16, 262), c_(LAST_E + 1.2, [37.62, 55.75], 2.08, 262), c_(END, [37.62, 55.75], 2.04, 262),
];
const RATE = 1.75, MIN_GAP = 0.15;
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
const fr = (t: number, f: FK) => ({t, f});
const FRONT: {t: number; f: FK}[] = [
  fr(-1, 'f18'), fr(T_OCT - 0.2, 'f18'), fr(T_POD - 0.1, 'oct'), fr(T_ORD - 0.4, 'oct'), fr(T_SJG - 0.2, 'nov'), fr(T_KON - 0.9, 'nov'), fr(T_SYD + 0.1, 'j08'), fr(T_SYD + 0.2, 'j08'), fr(T_OSV + 1.2, 'j20'), fr(T_RAD - 0.3, 'j20'), fr(T_RAD + 1.0, 'f18'), fr(9999, 'f18'),
];
export type FS = {a: FK; b: FK; u: number};
export const frontAt = (t: number): FS => { let i = 0; while (i < FRONT.length - 1 && FRONT[i + 1].t <= t) i++; const A = FRONT[i], B = FRONT[Math.min(i + 1, FRONT.length - 1)], v = B.t === A.t ? 0 : Math.min(1, Math.max(0, (t - A.t) / (B.t - A.t))); return {a: A.f, b: B.f, u: v * v * (3 - 2 * v)}; };
export const ISL: {k: string; on: [number, number]; tl: TLs; foe?: boolean; fade?: boolean}[] = [{k: 'sev', on: [-1, 9999], tl: [ph(-1, 0), ph(9999, 0)]}, {k: 'oran', on: [-1, 9999], tl: [ph(-1, 0), ph(9999, 0)]}];

// ── плашка даты ──
const PILL: [number, string, string, string][] = [
  [-1, 'ЯНВАРЬ', '1942', 'ОЧЕРК'], [T_OCT - 0.05, 'ОКТЯБРЬ', '1941', 'МОСКВА'], [T_KOL - 0.05, '31 ОКТЯБРЯ', '1941', '«КОЛИЗЕЙ»'], [T_DIV - 0.05, 'НОЯБРЬ', '1941', 'ОТРЯД'], [T_ORD - 0.05, '17 НОЯБРЯ', '1941', 'ПРИКАЗ'], [T_LET - 0.05, '17 НОЯБРЯ', '1941', 'ПИСЬМО'], [T_GRP - 0.05, 'НОЯБРЬ', '1941', 'ТЫЛ ВРАГА'], [T_N27 - 0.05, '27 НОЯБРЯ', '1941', 'ПЕТРИЩЕВО'],
  [T_NOV - 0.05, '28 НОЯБРЯ', '1941', 'ПЕТРИЩЕВО'], [T_29 - 0.05, '29 НОЯБРЯ', '1941', 'ПЕТРИЩЕВО'], [T_6D - 0.05, '5 ДЕКАБРЯ', '1941', 'УДАР'], [T_JAN - 0.05, 'ЯНВАРЬ', '1942', 'ФРОНТ'], [T_19 - 0.05, '19 ЯНВАРЯ', '1942', 'ВЕРЕЯ'], [T_PUS - 0.05, 'ЯНВАРЬ', '1942', 'ЛИДОВ'], [T_27 - 0.05, '27 ЯНВАРЯ', '1942', '«ПРАВДА»'], [T_3W - 0.05, 'ФЕВРАЛЬ', '1942', 'ИМЯ'], [T_16 - 0.05, '16 ФЕВРАЛЯ', '1942', 'УКАЗ'], [T_18F - 0.05, '18 ФЕВРАЛЯ', '1942', '«ПРАВДА»'],
];
export function dateAt(t: number) { let v = PILL[0]; for (const p of PILL) if (t >= p[0]) v = p; return {text: v[1], year: v[2], tag: v[3]}; }

// ── состояние мира ──
export const NIGHT_TL: TLs = [ph(0, 0.55), ph(T_OCT - 0.6, 0.55), ph(T_OCT + 0.8, 0), ph(T_TSK, 0), ph(T_DOH + 1.5, 0.35), ph(T_N27, 0.8), ph(T_IMY, 0.86), ph(T_KAZ, 0.72), ph(T_ZAP + 0.6, 0.9), ph(T_Q3 + 0.8, 0.9), ph(T_6D + 1.4, 0), ph(T_PUS + 0.4, 0), ph(T_PUS + 1.8, 0.62), ph(T_NOC, 0.74), ph(T_ETO, 0.74), ph(T_27 + 0.9, 0.1), ph(T_RAD, 0.1), ph(T_RAD + 1.2, 0.6), ph(T_NIK + 1.0, 0.6), ph(T_3W + 1.0, 0.1), ph(T_16 + 0.8, 0.45), ph(T_18F, 0.45), ph(T_IM2, 0.1), ph(FIN2_T, 0.15), ph(FIN3_T, 0.55), ph(9999, 0.6)];
export const SNOW_TL: TLs = [ph(0, 0.35), ph(T_OCT, 0.3), ph(T_POD, 0), ph(T_ORD - 0.4, 0), ph(T_MOR + 0.4, 0.75), ph(T_GRP, 0.6), ph(T_N27, 0.85), ph(T_29, 0.8), ph(T_6D, 0.8), ph(T_6D + 1.4, 0.45), ph(T_NOC, 0.8), ph(T_27, 0.7), ph(T_27 + 1, 0.35), ph(9999, 0.35)];
export const RAIN_TL: TLs = [ph(0, 0), ph(T_OCT + 0.6, 0), ph(T_POD + 0.6, 0.45), ph(T_KOL, 0.45), ph(T_KOL + 1.4, 0), ph(9999, 0)];

// ── волны радио из Москвы и огни городов ──
export const WAVES: {from: number; to: number}[] = [{from: -4, to: T_OCT - 0.4}, {from: T_RAD + 0.3, to: T_3W + 0.3}, {from: FIN3_T + 0.2, to: 9999}];
const NET: [LL, number][] = [[CITY.tula, 0.1], [CITY.yaros, 0.25], [CITY.ryazan, 0.18], [CITY.leningrad, 0.8], [CITY.gorky, 0.55], [CITY.vologda, 0.5], [CITY.voron, 0.6], [CITY.tambov, 0.45], [CITY.penza, 0.75], [CITY.sarat, 0.95], [CITY.stal, 1.05], [CITY.rostov, 1.2], [CITY.ivan, 0.3], [CITY.kalinin, 0.15]];
export const LIT: {at: LL; from: number; to: number; k: number}[] = [...NET.map(([at, d]) => ({at, from: d * 2.2 - 0.3, to: T_OCT - 0.2, k: 0.55})), ...NET.map(([at, d]) => ({at, from: T_RAD + 0.8 + d * 1.6, to: T_3W + 0.5, k: 0.55})), ...NET.map(([at, d]) => ({at, from: FIN3_T + 0.6 + d * 1.4, to: 9999, k: 0.55}))];
// деревни в тылу немцев, где стоят гарнизоны: условные места вдоль фронта, без названий
export const HAMLETS: {at: LL; t: number}[] = Array.from({length: 24}, (_, i) => { const r = (k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }, la = 55.86 - 0.58 * ((i + 0.5) / 24), fx = 36.62 + (la < 55.5 ? 0.06 : 0) + (la > 55.7 ? 0.1 : 0); return {at: [fx - 0.12 - 0.62 * r(1), la + 0.02 * (r(2) - 0.5)] as LL, t: T_SJG - 0.1 + 2.6 * r(3)}; });

export type Ring = {from: number; to: number; pts: LL[]; dur: number; color: string; fill?: boolean; dash?: boolean};
const circ = (c: LL, r: number, n = 48, k = 1.76, a0 = -1.57, a1 = 4.71): LL[] => Array.from({length: n + 1}, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [c[0] + r * k * Math.cos(a), c[1] - r * Math.sin(a)] as LL; });
export const RINGS: Ring[] = [{from: T_ODN - 0.1, to: T_DOH + 0.6, pts: circ(PT, 0.011), dur: 0.7, color: '#FFC531', dash: true}];
export const FLASH: {t: number; at: LL}[] = [{t: T_OSV + 1.0, at: CITY.vereya}];
// ── разрывы: сколько в секунду и где ──
export type Fire = {from: number; to: number; r: number; c: LL; d: [number, number]; water?: boolean; k?: number};
export const FIRES: Fire[] = [
  {from: T_POD - 0.6, to: T_KOL + 0.4, r: 15, c: [36.55, 55.65], d: [0.35, 0.45]}, {from: T_PRH - 0.3, to: T_TSK + 0.3, r: 9, c: [36.72, 55.42], d: [0.1, 0.06]}, {from: T_PET + 0.55, to: T_DOH + 1.5, r: 20, c: [36.513, 55.489], d: [0.02, 0.009]},
  {from: T_KON - 0.8, to: T_SYD, r: 20, c: [36.6, 55.8], d: [0.6, 0.6]}, {from: T_SYD, to: T_OSV + 1.4, r: 14, c: [36.22, 55.42], d: [0.16, 0.12]},
];
// ── дуги снарядов ──
export type Arc = {from: number; to: number; a: LL; da: [number, number]; b: LL; db: [number, number]; n: number; ours: boolean};
export const ARCS: Arc[] = [
  {from: T_POD - 0.2, to: T_KOL, a: [36.2, 55.65], da: [0.2, 0.3], b: [36.85, 55.68], db: [0.15, 0.3], n: 5, ours: false}, {from: T_PET + 0.4, to: T_DOH + 1.1, a: [36.47, 55.482], da: [0.01, 0.004], b: [36.513, 55.489], db: [0.012, 0.005], n: 5, ours: false}, {from: T_KON - 0.6, to: T_SYD - 0.2, a: [37.1, 55.8], da: [0.2, 0.4], b: [36.4, 55.8], db: [0.3, 0.4], n: 6, ours: true}, {from: T_19 - 0.2, to: T_OSV + 1.0, a: [36.45, 55.3], da: [0.05, 0.05], b: [36.2, 55.34], db: [0.04, 0.03], n: 4, ours: true},
];
// ── колонны и люди ──
export type Mover = {kind: 'truck' | 'gtruck' | 'car' | 'tank' | 'plane' | 'foot'; pts: LL[]; from: number; to: number; n: number; v: number; once?: boolean; gap?: number; k?: number; load?: boolean; enemy?: boolean; f?: (t: number) => number};
const go = (a: number, b: number, u0 = 0, u1 = 1) => (t: number) => u0 + (u1 - u0) * Math.min(1, Math.max(0, (t - a) / (b - a)));
const STR_G: LL[] = [[36.272, 55.4952], [36.29, 55.4948], [36.31, 55.4952], [36.345, 55.4948]];
export const MOVERS: Mover[] = [
  ...TO_MOS.map((p): Mover => ({kind: 'tank', enemy: true, pts: p, from: T_POD - 0.1, to: T_KOL + 0.5, n: 3, v: 0.26, k: 1.05})),
  {kind: 'foot', pts: G_IN, from: T_GRP + 0.2, to: T_PRH + 1.0, n: 2, v: 1, gap: 0.14, k: 1.25, f: go(T_GRP + 0.2, T_PRH + 0.9, 0.1, 1.2)}, {kind: 'foot', pts: G_BH, from: T_PRH + 0.8, to: T_DOH + 0.7, n: 2, v: 1, gap: 0.13, k: 1.25, f: go(T_PRH + 0.8, T_PET + 0.4, 0.1, 1.13)},
  {kind: 'foot', enemy: true, pts: STR_G, from: T_N27 + 0.3, to: T_TER + 1.2, n: 2, v: 0.16, k: 1.0}, {kind: 'foot', enemy: true, pts: [[36.306, 55.4955], [36.302, 55.4985], [36.2978, 55.5005]], from: T_HVA - 0.5, to: T_DOP + 0.2, n: 2, v: 1, gap: 0.22, k: 1.0, f: go(T_HVA - 0.5, T_HV2 + 0.5, 0.1, 1.1)},
  ...COUNTER.map((p): Mover => ({kind: 'tank', pts: p, from: T_KON - 0.3, to: T_JAN + 0.6, n: 4, v: 0.26, k: 1.05})), {kind: 'foot', pts: EFR, from: T_19 + 0.3, to: T_PUS, n: 4, v: 0.2, k: 1.15}, {kind: 'tank', pts: A5, from: T_19 - 0.2, to: T_PUS, n: 3, v: 0.2, k: 1.0},
];
export type Line = {from: number; to: number; pts: LL[]; kind: 'rail' | 'road' | 'hwy'; dur: number};
export const LINES: Line[] = [{from: T_ORD + 0.2, to: T_PET - 0.4, pts: HWY, kind: 'hwy', dur: 1.6}, {from: T_JAN - 0.4, to: T_PUS + 0.4, pts: HWY, kind: 'hwy', dur: 1.2}, {from: T_IM2 - 0.8, to: FIN3_T, pts: HWY, kind: 'hwy', dur: 1.2}];

// ── люди на карте: идут по снегу и оставляют следы ──
export type Pawn = {n: string; col: string; pts: LL[]; from: number; to: number; go: [number, number]; side?: 'left' | 'right'; end?: 'x' | 'ok'; endAt?: number; hold?: number; ghost?: boolean};
const RD = '#FF6A5A', YL = '#FFC531', WH = '#FFFFFF';
export const PAWNS: Pawn[] = [
  {n: 'ТРОЕ', col: YL, pts: G_PE, from: T_DOH + 0.5, to: T_N27 + 0.9, go: [T_DOH + 0.6, T_ZO3 + 0.4]},
  {n: 'КРАЙНОВ', col: WH, pts: K_BACK, from: T_TER + 0.1, to: T_KL2 + 0.9, go: [T_TER + 0.6, T_KSV + 2.4], side: 'right'}, {n: 'КЛУБКОВ', col: '#C3CAD6', pts: KL_PL, from: T_TER + 0.1, to: T_OST + 0.7, go: [T_TER + 0.6, T_PLN - 0.1], side: 'right', end: 'x', endAt: T_PLN},
  {n: 'ЗОЯ', col: YL, pts: Z_LES, from: T_TER + 0.1, to: T_VOZ + 0.05, go: [T_TER + 0.6, T_LES + 0.2], side: 'left', hold: T_HV2 + 0.6}, {n: 'ЗОЯ', col: YL, pts: Z_RET, from: T_VOZ, to: T_HV2 + 0.4, go: [T_VOZ, T_PRB + 0.7], side: 'left'},
  {n: 'ЛИДОВ', col: YL, pts: LID, from: T_NOC - 0.1, to: T_27 + 0.5, go: [T_PES - 0.1, T_27 + 0.1], side: 'left'},
];

// ── стрелки ──
export type Path = {from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string; x?: boolean};
const GRY = '#C3CAD6', OUR = '#FF6A5A';
const P = (from: number, to: number, pts: LL[], color: string, dur: number, w = 15, o: Partial<Path> = {}): Path => ({from, to, pts, color, dur, arrow: true, w, ...o});
export const PATHS: Path[] = [
  ...TO_MOS.map((p, i) => P(T_POD - 0.6 + i * 0.15, T_KOL + 0.6, p, GRY, 1.6, 27)), P(T_GRP - 0.1, T_TSK + 0.2, G_IN, OUR, 2.6, 13, {dash: '20 14'}), P(T_PRH + 0.6, T_DOH + 0.6, G_BH, OUR, 3.6, 13, {dash: '20 14'}), P(T_MOG + 0.25, T_NOV + 0.5, [[36.2835, 55.507], [36.292, 55.5078], [36.302, 55.5075], [36.316, 55.5066], [36.33, 55.5062]], '#7FE08A', 1.0, 14, {dash: '22 14'}),
  ...COUNTER.map((p, i) => P(T_KON - 0.6 + i * 0.15, T_JAN + 0.6, p, OUR, 1.7, 27)), P(T_19 - 0.1, T_PUS + 0.1, EFR, OUR, 2.9, 25), P(T_JAN + 0.3, T_PUS + 0.1, A5, OUR, 2.4, 20),
];
// ── подписи на карте ──
const WAT = 'rgba(150,196,255,.92)', TWN = 'rgba(236,240,250,.9)';
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number; col?: string; hide?: [number, number][]}[] = [
  {t: 'МОСКВА-РЕКА', at: [36.55, 55.69], z: [8, 17], sz: 21, col: WAT}, {t: 'р. НАРА', at: [36.88, 55.3], z: [9, 26], sz: 21, col: WAT}, {t: 'р. ПРОТВА', at: [36.34, 55.265], z: [9, 26], sz: 21, col: WAT}, {t: 'МИНСКОЕ ШОССЕ', at: [37.22, 55.612], z: [11, 24], sz: 21, col: '#F2DDA4', hide: [[-9, T_ORD + 1], [T_PET - 0.4, 9999]]},
  {t: 'МОЖАЙСК', at: [36.03, 55.525], z: [5.2, 48], sz: 22, col: TWN}, {t: 'НАРО-ФОМИНСК', at: [36.79, 55.365], z: [5.2, 40], sz: 22, col: TWN, hide: [[T_GRP, T_PET]]}, {t: 'КУБИНКА', at: [36.72, 55.59], z: [11, 40], sz: 20, col: TWN}, {t: 'ДОРОХОВО', at: [36.375, 55.562], z: [19, 60], sz: 20, col: TWN}, {t: 'БОРОВСК', at: [36.49, 55.19], z: [6.5, 40], sz: 20, col: TWN}, {t: 'ВЕРЕЯ', at: [36.183, 55.318], z: [8, 40], sz: 21, col: TWN, hide: [[T_19 - 0.3, T_PUS + 0.6]]},
  {t: 'ЛЕНИНГРАД', at: [30.33, 60.35], z: [1.2, 3], sz: 20, col: TWN}, {t: 'ГОРЬКИЙ', at: [43.6, 56.75], z: [1.2, 3], sz: 20, col: TWN}, {t: 'СТАЛИНГРАД', at: [43.7, 49.2], z: [1.2, 3], sz: 20, col: TWN}, {t: 'РОСТОВ', at: [40.3, 47.6], z: [1.2, 3], sz: 20, col: TWN}, {t: 'САРАТОВ', at: [44.9, 51.95], z: [1.2, 3], sz: 20, col: TWN}, {t: 'ВОЛОГДА', at: [39.89, 59.6], z: [1.2, 3], sz: 20, col: TWN}, {t: 'ВОРОНЕЖ', at: [39.2, 51.3], z: [1.2, 3], sz: 20, col: TWN},
];
export type Marker = {from: number; to: number; at: LL; label: string; color?: string; side?: 'right' | 'left'; below?: boolean; big?: boolean};
export const MARKERS: Marker[] = [
  {from: -0.6, to: T_KOL + 0.3, at: CITY.moscow, label: 'МОСКВА', color: YL, big: true}, {from: T_KOL + 0.4, to: T_DIV + 0.4, at: CITY.kolizey, label: '«КОЛИЗЕЙ»', color: YL, big: true}, {from: T_ORD - 0.4, to: T_GRP + 1.6, at: CITY.moscow, label: 'МОСКВА', color: YL, big: true, side: 'left'},
  {from: T_GRP, to: T_ODN, at: CITY.naro, label: 'НАРО-ФОМИНСК', color: WH, side: 'right'}, {from: T_ODN - 0.05, to: T_N27 + 0.5, at: PT, label: 'ПЕТРИЩЕВО', color: YL, big: true, below: true}, {from: T_TSK + 0.8, to: T_KRA + 0.6, at: CITY.golov, label: 'ГОЛОВКОВО', color: WH, below: true},
  {from: T_6D + 0.7, to: T_SYD, at: CITY.moscow, label: 'МОСКВА', color: YL, big: true, side: 'left'}, {from: T_SYD - 0.2, to: T_PUS + 0.4, at: PT, label: 'ПЕТРИЩЕВО', color: YL}, {from: T_19, to: T_PUS + 0.3, at: CITY.vereya, label: 'ВЕРЕЯ', color: YL, big: true, side: 'left'}, {from: T_PUS + 0.3, to: T_DOR + 0.6, at: CITY.push, label: 'ПУШКИНО', color: YL, big: true, below: true}, {from: T_PES + 0.6, to: T_27 + 0.4, at: PT, label: 'ПЕТРИЩЕВО', color: WH, below: true},
  {from: T_27 + 0.7, to: T_3W + 0.8, at: CITY.moscow, label: 'МОСКВА', color: YL, big: true}, {from: T_16 + 0.6, to: T_18F + 0.6, at: PT, label: 'ПЕТРИЩЕВО', color: YL, big: true, below: true}, {from: T_18F + 0.8, to: END, at: CITY.moscow, label: 'МОСКВА', color: YL, big: true}, {from: FIN2_T - 0.2, to: T_81 + 0.6, at: PT, label: 'ПЕТРИЩЕВО', color: YL, big: true},
];
export type Chip = {n: string; at: LL; from: number; to: number; ours: boolean};
export const CHIPS: Chip[] = [
  {n: 'НЕМЕЦКИЙ ТЫЛ', at: [36.05, 55.66], from: T_SJG, to: T_LET + 0.2, ours: false}, {n: 'ЛИНИЯ ФРОНТА', at: [36.775, 55.505], from: T_PRH + 0.1, to: T_TSK + 0.4, ours: true}, {n: 'ОБСТРЕЛ', at: [36.511, 55.502], from: T_PET + 0.55, to: T_DOH + 0.6, ours: false}, {n: 'К СВОИМ', at: [36.322, 55.5105], from: T_MOG + 0.4, to: T_NOV + 0.4, ours: true},
  {n: 'САРАЙ', at: [36.2972, 55.5043], from: T_VOZ + 0.6, to: T_HV2 + 0.8, ours: true}, {n: '33-я АРМИЯ', at: [36.52, 55.29], from: T_19 + 0.3, to: T_PUS, ours: true}, {n: 'ПАРТИЗАНЫ', at: [36.244, 55.4985], from: T_DOR + 0.3, to: T_BLK + 0.2, ours: true},
];
export type Ruler = {from: number; to: number; a: LL; b: LL; label: string; left?: boolean; low?: boolean};
export const RULERS: Ruler[] = [];

// ── виджеты ──
export type WK = 'hook' | 'vol' | 'zoya' | 'three' | 'order' | 'letter' | 'cross' | 'ten' | 'trio' | 'fire3' | 'split' | 'choice' | 'barn' | 'silent' | 'day29' | 'six' | 'old' | 'walk' | 'meet' | 'note' | 'paper' | 'radio' | 'who' | 'weeks' | 'hero' | 'paper2';
export type Ln = {t: string; at: number; col?: string};
export type Call =
  | {k: 'title'; from: number; to: number; a: string; b: string; y?: number}
  | {k: 'gen'; from: number; to: number; y: number; p: string; name: string; rank: string; lines: Ln[]}
  | {k: WK; from: number; to: number; y: number};
const Y = 430, g = 0.1;
const ti = (from: number, to: number, a: string, b: string): Call => ({k: 'title', from, to, a, b, y: Y});
const wg = (k: WK, from: number, to: number, y = Y): Call => ({k, from, to, y});
const gen = (from: number, to: number, p: string, name: string, rank: string, lines: Ln[]): Call => ({k: 'gen', from, to, y: Y, p, name, rank, lines});
// начало виджета, если часть фразы отдана фото: есть снимок — виджет начинается после плашки
const af = (img: string, a: number, b: number) => PHOTOS[img] ? b : a;
const P_KOL = T_2K + 0.3, P_FOR = T_PDG - 0.05, P_GER = tw('где стоят') - 0.05;
export const CALLS: Call[] = [
  wg('hook', -0.6, T_OCT - g), ti(T_OCT - 0.05, T_KOL - g, 'КОНЕЦ ОКТЯБРЯ', 'НЕМЦЫ У МОСКВЫ'), wg('vol', af('kolizey', T_KOL - 0.05, P_KOL), T_ZOY - g), wg('zoya', T_ZOY - 0.05, T_DIV - g), wg('three', af('forest', T_DIV - 0.05, P_FOR), T_ORD - g), wg('order', T_ORD - 0.05, af('german', T_LET, P_GER) - g), wg('letter', T_LET - 0.05, T_GRP - g),
  wg('cross', T_GRP - 0.05, T_TSK - g), wg('ten', T_TSK - 0.05, T_DOH - g), wg('trio', T_DOH - 0.05, T_N27 - g, 420), wg('fire3', T_N27 - 0.05, T_TER - g), wg('split', T_TER - 0.05, T_MOG - g), wg('choice', T_MOG - 0.05, T_PRB - g), wg('barn', T_PRB - 0.05, T_DOP - g), wg('silent', T_DOP - 0.05, T_29 - g), wg('day29', T_29 - 0.05, T_6D - g),
  wg('six', T_6D - 0.05, T_JAN - g), ti(T_JAN - 0.05, T_19 - g, 'ЯНВАРЬ 1942', 'ФРОНТ ДОХОДИТ СЮДА'), gen(T_19 - 0.05, T_PUS - g, 'efremov', 'ЕФРЕМОВ', '33-я АРМИЯ', [{t: '19 ЯНВАРЯ', at: T_19 + 0.4}, {t: 'ВЕРЕЯ СВОБОДНА', at: T_OSV, col: YL}]), gen(T_PUS - 0.05, T_OLD - g, 'lidov', 'ЛИДОВ', 'ПЁТР', [{t: 'ВОЕНКОР «ПРАВДЫ»', at: T_VOE, col: YL}, {t: 'ДЕРЕВНЯ ПУШКИНО', at: T_LID}]),
  wg('old', T_OLD - 0.05, T_NOC - g), wg('walk', T_NOC - 0.05, T_DOR - g), wg('meet', T_DOR - 0.05, T_BLK - g), wg('note', T_BLK - 0.05, T_27 - g), wg('paper', T_27 - 0.05, T_RAD - g), wg('radio', T_RAD - 0.05, T_KTO - g), wg('who', T_KTO - 0.05, T_3W - g), wg('weeks', T_3W - 0.05, T_16 - g), wg('hero', T_16 - 0.05, T_18F - g), wg('paper2', T_18F - 0.05, FIN_T - g),
];

// ── фото-плашки: появятся, когда придут снимки ──
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number; y?: number};
const PLATES_RAW: Plate[] = [
  {from: T_KOL - 0.05, to: P_KOL - 0.07, img: 'kolizey', cap: 'КИНОТЕАТР «КОЛИЗЕЙ»', rot: 1.2}, {from: T_DIV - 0.05, to: P_FOR - 0.07, img: 'forest', cap: 'БОЙЦЫ В ЗИМНЕМ ЛЕСУ', rot: -1.2, pos: '50% 50%'},
  {from: P_GER, to: T_LET - 0.12, img: 'german', cap: 'НЕМЕЦКИЕ СОЛДАТЫ ЗИМОЙ', rot: 1.2, pos: '50% 50%'}, {from: FIN2_T - 0.02, to: T_81 - 0.12, img: 'petr', cap: 'ПАМЯТНИК ЗОЕ В ПЕТРИЩЕВЕ', rot: -1.0, pos: '50% 0%', y: 300},
];
void project; void FIN4_T;
export const PLATES: Plate[] = PLATES_RAW.filter(p => PHOTOS[p.img]);
const HGT: Record<string, number> = {title: 190, gen: 372, hook: 356, vol: 392, zoya: 372, three: 390, order: 350, letter: 340, cross: 390, ten: 380, trio: 440, fire3: 390, split: 400, choice: 390, barn: 390, silent: 350, day29: 400, six: 380, old: 390, walk: 380, meet: 390, note: 370, paper: 400, radio: 390, who: 380, weeks: 380, hero: 400, paper2: 400};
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
