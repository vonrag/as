import {C} from './theme';
import words from './audio-words.json';
import * as G from './geo';
import {project, CITY, MAP_W, LL} from './geo';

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

export type Cam = {t: number; at: [number, number]; z: number};
const BASE_S = 1080 / MAP_W;
// ── камера ──
const OV: LL = [48.0, 52.5];          // общий план: от границы до Сибири
const WEST: LL = [33.0, 54.0];        // запад СССР
const MOS: LL = [37.0, 55.0];         // Москва
const KH: LL = [35.5, 51.0];          // Харьков — Украина
const MID: LL = [46.5, 54.0];         // путь Харьков — Урал
const UR: LL = [60.2, 55.7];          // Урал: Тагил — Челябинск — Магнитогорск
const MAG: LL = [59.0, 53.6];
const TAG: LL = [60.0, 57.6];
const KUI: LL = [50.1, 53.3];
const FINV: LL = [47.0, 53.0];

const CAM_RAW: Cam[] = [
  {t: 0, at: WEST, z: 2.4}, {t: tw('увезли') - 0.2, at: WEST, z: 2.5},
  {t: tw('увезли') + 1.6, at: OV, z: 1.75}, {t: tw('Как Советский'), at: OV, z: 1.8},
  {t: tw('Июнь') + 0.8, at: WEST, z: 2.3}, {t: tw('Двадцать четвертого') - 0.3, at: WEST, z: 2.4},
  {t: tw('Двадцать четвертого') + 0.8, at: MOS, z: 3.6}, {t: tw('Станки снимают') - 0.3, at: MOS, z: 3.8},
  {t: tw('Станки снимают') + 0.8, at: KH, z: 3.4}, {t: tw('На восток уходят') - 0.3, at: KH, z: 3.6},
  {t: tw('На восток уходят') + 1.2, at: OV, z: 1.75}, {t: tw('Харьковский') - 0.2, at: OV, z: 1.8},
  {t: tw('Харьковский') + 1.0, at: MID, z: 2.1}, {t: tw('Там рождается') - 0.3, at: MID, z: 2.2},
  {t: tw('Там рождается') + 0.8, at: UR, z: 4.2}, {t: tw('Всего за') - 0.2, at: UR, z: 4.5},
  {t: tw('Всего за') + 1.0, at: OV, z: 1.7}, {t: tw('На новом месте') - 0.2, at: OV, z: 1.75},
  {t: tw('На новом месте') + 0.9, at: UR, z: 3.6}, {t: tw('На Магнитке') - 0.2, at: UR, z: 3.9},
  {t: tw('На Магнитке') + 0.8, at: MAG, z: 6.5}, {t: tw('Первые тагильские') - 0.2, at: MAG, z: 7},
  {t: tw('Первые тагильские') + 0.8, at: TAG, z: 6.5}, {t: tw('А в Куйбышеве') - 0.2, at: TAG, z: 7},
  {t: tw('А в Куйбышеве') + 0.9, at: KUI, z: 5.5}, {t: tw('В тысяча') - 0.2, at: KUI, z: 6},
  {t: tw('В тысяча') + 1.0, at: OV, z: 1.75}, {t: tw('Заводы которые') - 0.2, at: OV, z: 1.8},
  {t: tw('Заводы которые') + 1.2, at: FINV, z: 1.75}, {t: LAST_E + 6, at: FINV, z: 1.85},
];
const ZOOM_RATE = 1.3, PAN_RATE = 240, MIN_GAP = 0.15;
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

// ── календарь: время ролика → дата (ДЕНЬ 1 = 22 июня 1941) ──
const D = (m: number, d: number, y = 1941) => Date.UTC(y, m - 1, d) / 86400000;
const START = D(6, 22);
export const T_RW = tw('Июнь');
const ANCH: [number, number][] = [
  [0, D(6, 22)], [tw('Их разобрали'), D(6, 22)], [tw('фронт', 0, 'e'), D(12, 5)], [T_RW - 0.3, D(12, 5)], [T_RW + 0.3, D(6, 22)],
  [tw('Немцы идут'), D(6, 22)], [tw('Под угрозой'), D(7, 15)], [tw('Двадцать четвертого') - 0.2, D(7, 15)], [tw('Двадцать четвертого') + 0.2, D(6, 24)],
  [tw('Станки снимают'), D(6, 30)], [tw('Харьковский'), D(8, 20)], [tw('Там рождается'), D(10, 20)], [tw('Всего за'), D(10, 25)], [tw('На новом месте'), D(12, 1)],
  [tw('Первые тагильские'), D(12, 10)], [tw('А в Куйбышеве'), D(12, 20)], [tw('В тысяча'), D(12, 31)], [999, D(12, 31)],
];
const MONTHS = ['ЯНВАРЯ', 'ФЕВРАЛЯ', 'МАРТА', 'АПРЕЛЯ', 'МАЯ', 'ИЮНЯ', 'ИЮЛЯ', 'АВГУСТА', 'СЕНТЯБРЯ', 'ОКТЯБРЯ', 'НОЯБРЯ', 'ДЕКАБРЯ'];
export function dateAt(t: number) {
  let v = ANCH[ANCH.length - 1][1];
  for (let i = 0; i < ANCH.length - 1; i++) {
    const [t0, d0] = ANCH[i], [t1, d1] = ANCH[i + 1];
    if (t >= t0 && t < t1) { v = d0 + (d1 - d0) * (t - t0) / (t1 - t0); break; }
  }
  const day = Math.floor(v + 1e-6), dt = new Date(day * 86400000);
  return {text: `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`, year: String(dt.getUTCFullYear()), tag: `ДЕНЬ ${day - START + 1}`};
}

// ── территория противника: фазы 0..3 (22 июня · середина июля · конец сентября · начало декабря 1941) ──
const ph = (t: number, f: number) => ({t, f});
export const FRONT_TL: {t: number; f: number}[] = [
  ph(0, 0), ph(tw('Их разобрали'), 0), ph(tw('фронт', 0, 'e') + 0.4, 3), ph(T_RW - 0.2, 3), ph(T_RW + 1.2, 0),
  ph(tw('Немцы идут'), 0), ph(tw('ожидал', 0, 'e'), 1), ph(tw('Харьковский'), 1), ph(tw('Танкоград', 0, 'e'), 2),
  ph(tw('Всего за'), 2), ph(tw('предприятий', 0, 'e'), 3), ph(9999, 3),
];
// финал без вопроса
export const FIN_T = tw('Заводы которые');
export const FIN2_T = tw('ушли на');
export const FIN3_T = tw('И там');
export const PILL_END = tw('В тысяча') + 0.6;

// подписи на карте; z = диапазон масштабов камеры, где подпись видна
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number}[] = [
  {t: 'УРАЛ', at: [59.2, 60.4], z: [0.9, 3], sz: 30}, {t: 'ПОВОЛЖЬЕ', at: [47.5, 52.6], z: [0.9, 2.5], sz: 18},
  {t: 'СИБИРЬ', at: [70.5, 58.6], z: [0.9, 3], sz: 26}, {t: 'СРЕДНЯЯ АЗИЯ', at: [64.5, 42.4], z: [0.9, 3], sz: 20},
  {t: 'КАЗАХСТАН', at: [65.5, 48.5], z: [0.9, 2.5], sz: 18}, {t: 'КАСПИЙ', at: [50.5, 42.6], z: [0.9, 3], sz: 16},
  {t: 'УКРАИНА', at: [31.6, 49.0], z: [0.9, 3], sz: 18}, {t: 'БЕЛОРУССИЯ', at: [28.0, 53.2], z: [1.3, 4], sz: 16},
  {t: 'ВОЛГА', at: [46.6, 50.0], z: [1.3, 4], sz: 15}, {t: 'УРАЛЬСКИЕ ГОРЫ', at: [59.3, 55.0], z: [3, 9], sz: 15},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
const RED = '#FF5A4D';
const W_ = '#FFFFFF';
// ── подписи на экране, привязаны к словам ──
const BLU = '#9FD8FF';
const CALLS_RAW: Call[] = [
  // ── хук ──
  {k: 'counter', from: tw('Полторы'), to: tw('Их разобрали') + 1.8, n: 1500, text: 'ЗАВОДОВ — НА ВОСТОК', y: 560, plus: true},
  {k: 'stamp', from: tw('пока к'), to: tw('Как Советский') - 0.1, text: 'ФРОНТ ВСЁ БЛИЖЕ', y: 640, rot: -3, color: RED},
  {k: 'stamp', from: tw('Как Советский'), to: T_RW - 0.2, text: 'КАК ИХ ПЕРЕВЕЗЛИ?', y: 1050, rot: 3, color: W_},
  // ── июнь ──
  {k: 'stamp', from: tw('быстрее'), to: tw('Под угрозой') - 0.1, text: 'БЛИЦКРИГ', y: 1050, rot: -3, color: RED},
  {k: 'stamp', from: tw('треть'), to: tw('больше половины') - 0.1, text: '⅓ ПРОДУКЦИИ СТРАНЫ', y: 1050, rot: 3, color: C.accent},
  {k: 'stamp', from: tw('больше половины'), to: tw('Двадцать четвертого') - 0.1, text: '½ СТАЛИ И УГЛЯ', y: 1050, rot: -3, color: C.accent},
  // ── совет ──
  {k: 'stamp', from: tw('Совет по'), to: tw('Решение') - 0.1, text: '24 ИЮНЯ · СОВЕТ ПО ЭВАКУАЦИИ', y: 640, rot: -3, color: W_},
  {k: 'stamp', from: tw('можно увезти'), to: tw('Остальное') - 0.1, text: 'УВЕЗТИ', y: 1050, rot: 3, color: C.accent},
  {k: 'stamp', from: tw('Остальное'), to: tw('Станки снимают') - 0.1, text: 'ИЛИ ВЗОРВАТЬ', y: 1050, rot: -3, color: RED},
  // ── демонтаж ──
  {k: 'counter', from: tw('полтора миллиона'), to: tw('Харьковский') - 0.1, n: 1500000, text: 'ВАГОНОВ НА ВОСТОК', y: 560, plus: true},
  // ── Танкоград ──
  {k: 'stamp', from: tw('рождается'), to: tw('Всего за') - 0.1, text: 'ТАНКОГРАД', y: 1050, rot: -3, color: C.accent},
  {k: 'counter', from: tw('больше полутора'), to: tw('Шестьсот') - 0.1, n: 1523, text: 'ПРЕДПРИЯТИЯ ЗА ПОЛГОДА', y: 560},
  {k: 'counter', from: tw('Шестьсот'), to: tw('Остальные') - 0.1, n: 667, text: 'ЗАВОДОВ — НА УРАЛ', y: 560},
  {k: 'stamp', from: tw('Остальные'), to: tw('На новом месте') - 0.1, text: 'СИБИРЬ · ПОВОЛЖЬЕ · СРЕДНЯЯ АЗИЯ', y: 1050, rot: 3, color: W_},
  // ── в поле ──
  {k: 'stamp', from: tw('под открытым'), to: tw('Стены') - 0.1, text: 'ЦЕХ ПОД ОТКРЫТЫМ НЕБОМ', y: 1050, rot: -3, color: BLU},
  {k: 'stamp', from: tw('смены'), to: tw('У станков') - 0.1, text: 'СМЕНЫ ПО 12 ЧАСОВ', y: 1050, rot: 3, color: W_},
  // ── Магнитка ──
  {k: 'stamp', from: tw('блюминге'), to: tw('И получается') - 0.1, text: 'БРОНЯ НА БЛЮМИНГЕ', y: 1050, rot: -3, color: C.accent},
  {k: 'stamp', from: tw('И получается'), to: tw('Первые') - 0.1, text: 'ПОЛУЧИЛОСЬ', y: 1050, rot: 3, color: C.accent},
  // ── Т-34, Ил-2 ──
  {k: 'stamp', from: tw('в декабре'), to: tw('А в Куйбышеве') - 0.1, text: 'ДЕКАБРЬ 1941 · ПЕРВЫЕ Т-34', y: 1050, rot: -3, color: W_},
  {k: 'stamp', from: tw('как воздух'), to: tw('В тысяча') - 0.1, text: '«КАК ВОЗДУХ, КАК ХЛЕБ»', y: 1050, rot: 3, color: C.accent},
  // ── 1942 ──
  {k: 'counter', from: tw('почти двадцать'), to: tw('Это в') - 0.1, n: 24500, text: 'ТАНКОВ · СССР · 1942', y: 560, plus: true},
  {k: 'counter', from: tw('Это в'), to: FIN_T - 0.1, n: 9300, text: 'ТАНКОВ И САУ · ГЕРМАНИЯ · 1942', y: 560, plus: true},
];

// ── стрелки, маршруты, зоны ──
export type Path = {fire?: boolean; from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string};
const AMB = '#FFC531', GRY = '#9AA3B5', ICE = '#9FD8FF';
const TR = (from: number, to: number, pts: LL[], dur = 2.2, w = 6): Path => ({from, to, pts, color: AMB, dur, arrow: true, w, dash: '14 9'});
const FAN = [G.R_KH_TAG, G.R_LEN_CHE, G.R_ZAP_MAG, G.R_MOS_KUI, G.R_KIEV_TASH, G.R_DNE_SIB, G.R_MOS_OMSK, G.R_LEN_KAZ, G.R_KIEV_SAR, G.R_MIN_GOR, G.R_STA_UFA, G.R_KIEV_PERM];
const fan = (t0: number, t1: number, step = 0.18, dur = 2.2) => FAN.map((p, i) => TR(t0 + i * step, t1, p, dur, 5));
const FIRE_W: LL[] = [[34.8, 50.6], [35.6, 50.3], [36.23, 49.99], [36.6, 49.4], [37.2, 48.6], [37.55, 47.6]];
export const PATHS: Path[] = [
  // хук: веер эшелонов
  ...fan(tw('погрузили'), tw('Как Советский') + 0.5, 0.15, 2.0),
  // демонтаж под бомбёжками: огни у заводов Украины
  {fire: true, from: tw('под бомбежками') - 0.3, to: tw('На восток уходят') + 0.3, pts: FIRE_W, color: RED, dur: 1.2},
  ...fan(tw('На восток уходят'), tw('Харьковский') + 0.3, 0.12, 1.8),
  // Харьков → Тагил, Ленинград и Харьков → Челябинск
  TR(tw('Харьковский'), tw('Всего за') + 0.3, G.R_KH_TAG, 2.0, 9),
  TR(tw('Ленинградский'), tw('Всего за') + 0.3, G.R_LEN_CHE, 2.0, 9),
  TR(tw('харьковский дизельный'), tw('Всего за') + 0.3, G.R_KH_CHE, 1.8, 9),
  // за полгода — весь веер
  ...fan(tw('Всего за'), tw('На новом месте') + 0.3, 0.12, 1.8),
  TR(tw('Шестьсот') + 0.2, tw('На новом месте') + 0.3, G.R_MAR_MAG, 1.6, 5),
  TR(tw('Шестьсот') + 0.4, tw('На новом месте') + 0.3, G.R_MOS_SVE, 1.6, 5),
  // Ил-2: Воронеж и Москва → Куйбышев
  TR(tw('А в Куйбышеве'), tw('В тысяча') + 0.3, G.R_VOR_KUI, 1.4, 8),
  TR(tw('А в Куйбышеве') + 0.3, tw('В тысяча') + 0.3, G.R_MOS_KUI, 1.4, 8),
  // финал: весь веер ещё раз
  ...fan(FIN2_T - 0.4, LAST_E + 6, 0.1, 2.0),
];
// кольца — нет
export const RINGS: {from: number; to: number; at: LL; km: number; color: string}[] = [];
// зоны: угроза на западе, районы размещения на востоке
const Z = (...p: LL[]): LL[] => p;
const WEST_Z = Z([24.5, 60.2], [31.5, 60.4], [38.5, 57.5], [40.5, 52.0], [40.0, 47.0], [33.0, 45.8], [28.5, 47.5], [24.5, 49.5], [23.8, 54.0]);
const URAL_Z = Z([56.0, 60.0], [61.5, 60.4], [63.5, 56.5], [63.0, 52.3], [57.5, 51.6], [55.3, 54.0]);
const VOLGA_Z = Z([44.0, 57.0], [50.5, 57.0], [52.0, 53.0], [49.0, 50.5], [44.5, 51.0]);
const SIB_Z = Z([67.0, 58.5], [76.5, 58.5], [76.5, 53.0], [67.0, 53.0]);
const ASIA_Z = Z([60.0, 44.5], [72.0, 44.0], [72.5, 40.0], [60.0, 39.0]);
export const POLYS: {from: number; to: number; pts: LL[]; color: string}[] = [
  {from: tw('Под угрозой'), to: tw('Двадцать четвертого'), pts: WEST_Z, color: RED},
  {from: tw('на Урал'), to: tw('На новом месте') + 0.3, pts: URAL_Z, color: AMB},
  {from: tw('в Сибирь'), to: tw('На новом месте') + 0.3, pts: SIB_Z, color: AMB},
  {from: tw('Поволжье'), to: tw('На новом месте') + 0.3, pts: VOLGA_Z, color: AMB},
  {from: tw('Среднюю Азию'), to: tw('На новом месте') + 0.3, pts: ASIA_Z, color: AMB},
  {from: FIN3_T, to: LAST_E + 6, pts: URAL_Z, color: AMB},
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'};
const WH = '#FFFFFF';
const c = CITY;
export const MARKERS: Marker[] = [
  {from: tw('Украина') - 0.1, to: tw('Двадцать четвертого'), at: c.kiev, label: 'КИЕВ', color: WH, side: 'left'},
  {from: tw('Белоруссия') - 0.1, to: tw('Двадцать четвертого'), at: c.minsk, label: 'МИНСК', color: WH, side: 'left'},
  {from: tw('Ленинград') - 0.1, to: tw('Двадцать четвертого'), at: c.leningrad, label: 'ЛЕНИНГРАД', color: WH, side: 'right'},
  {from: tw('Москва') - 0.1, to: tw('Станки снимают') + 0.3, at: c.moscow, label: 'МОСКВА', color: WH, side: 'right'},
  {from: tw('Станки снимают') + 0.3, to: tw('На восток уходят') + 0.3, at: c.kharkov, label: 'ХАРЬКОВ', color: RED, side: 'right'},
  {from: tw('Харьковский') - 0.1, to: tw('Там рождается') + 0.3, at: c.kharkov, label: 'ХАРЬКОВ', color: WH, side: 'left'},
  {from: tw('Нижний Тагил') - 0.1, to: tw('Всего за') + 0.3, at: c.tagil, label: 'НИЖНИЙ ТАГИЛ', color: AMB, side: 'right'},
  {from: tw('Ленинградский') - 0.1, to: tw('Там рождается') + 0.3, at: c.leningrad, label: 'ЛЕНИНГРАД', color: WH, side: 'right'},
  {from: tw('Челябинск') - 0.1, to: tw('Всего за') + 0.3, at: c.chelyabinsk, label: 'ЧЕЛЯБИНСК', color: AMB, side: 'right'},
  {from: tw('На Магнитке') - 0.1, to: tw('Первые тагильские') + 0.3, at: c.magnitogorsk, label: 'МАГНИТОГОРСК', color: AMB, side: 'right'},
  {from: tw('Первые тагильские') - 0.1, to: tw('А в Куйбышеве') + 0.3, at: c.tagil, label: 'НИЖНИЙ ТАГИЛ', color: AMB, side: 'right'},
  {from: tw('Куйбышеве') - 0.1, to: tw('В тысяча') + 0.3, at: c.kuibyshev, label: 'КУЙБЫШЕВ', color: AMB, side: 'right'},
  {from: FIN3_T, to: LAST_E + 6, at: c.chelyabinsk, label: 'УРАЛ', color: AMB, side: 'right'},
  {from: FIN3_T, to: LAST_E + 6, at: c.moscow, label: 'МОСКВА', color: WH, side: 'left'},
];
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: tw('эшелоны'), to: tw('Как Советский') - 0.15, img: 'train', cap: 'ЭШЕЛОН СО СТАНКАМИ · 1941', rot: -1.3},
  {from: tw('Станки снимают'), to: tw('полтора миллиона') - 0.15, img: 'loading', cap: 'ПОГРУЗКА СТАНКОВ В ЭШЕЛОН', rot: 1.2, fit: 'contain'},
  {from: tw('Станки ставят'), to: tw('смены') - 0.15, img: 'shop', cap: 'ЦЕХ ЭВАКУИРОВАННОГО ЗАВОДА', rot: -1.2},
  {from: tw('У станков'), to: tw('На Магнитке') - 0.15, img: 'teens', cap: 'ПОДРОСТКИ НА ЗАВОДЕ', rot: 1.3},
  {from: tw('На Магнитке') + 0.4, to: tw('И получается') - 0.15, img: 'magnitka', cap: 'МАГНИТОГОРСКИЙ КОМБИНАТ', rot: -1.2},
  {from: tw('тридцатьчетверки'), to: tw('А в Куйбышеве') - 0.15, img: 'tanks', cap: 'СБОРКА Т-34', rot: 1.2},
  {from: tw('штурмовики'), to: tw('как воздух') - 0.15, img: 'il2', cap: 'СБОРКА ШТУРМОВИКОВ ИЛ-2', rot: -1.3},
  {from: tw('Заводы которые') + 0.1, to: FIN3_T - 0.15, img: 'column', cap: 'ТАНКИ ИДУТ НА ФРОНТ', rot: 1.2},
];
// плашки не накладываются друг на друга: предыдущая уходит за 0,15 с до следующей
export const PLATES: Plate[] = PLATES_RAW.map((p, i, a) => (i < a.length - 1 ? {...p, to: Math.min(p.to, a[i + 1].from - 0.15)} : p));

// выноски, которые по времени и месту пересекаются с фото-плашкой (y 440–980), уезжают под плашку
const CALL_H = (c: Call) => (c.k === 'counter' ? 260 : c.k === 'stamp' ? 180 : 170);
export const CALLS: Call[] = CALLS_RAW.map(c => {
  const y0 = (c as any).y ?? (c.k === 'card' ? 560 : c.k === 'stamp' ? 640 : 560);
  const hit = PLATES.some(p => Math.min(p.to, c.to) - Math.max(p.from, c.from) > 0.05 && y0 < 980 && y0 + CALL_H(c) > 440);
  return hit ? ({...c, y: c.k === 'counter' ? 1010 : 1040} as Call) : c;
});

// пока на экране фото-плашка, камера сдвигается: действие карты уходит в свободную полосу под субтитрами (px, плавная огибающая).
// Плашки ближе 5.5 с друг к другу сливаются в один интервал — карта не «качается» вверх-вниз между ними.
const SHIFT_IV: {from: number; to: number; k: number}[] = (() => {
  const iv: {from: number; to: number; k: number}[] = [];
  [...PLATES].sort((a, b) => a.from - b.from).forEach(p => {
    const k = p.shift ?? 700, last = iv[iv.length - 1];
    if (last && p.from - last.to < 5.5) { last.to = Math.max(last.to, p.to); last.k = Math.max(last.k, k); }
    else iv.push({from: p.from, to: p.to, k});
  });
  return iv;
})();
export function plateShift(t: number): number {
  let m = 0;
  for (const p of SHIFT_IV) {
    const a = Math.min(1, Math.max(0, (t - (p.from - 1.0)) / 1.4)), b = Math.min(1, Math.max(0, (p.to + 0.3 - t) / 1.4));
    const u = Math.min(a, b);
    m = Math.max(m, p.k * u * u * (3 - 2 * u));
  }
  return m;
}
