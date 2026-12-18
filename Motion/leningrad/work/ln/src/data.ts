import {C} from './theme';
import words from './audio-words.json';
import {
  project, CITY, MAP_W, LL, AR_SHLIS, ROAD_LIFE, ROAD_BACK, AR_ISKRA_W, AR_ISKRA_E, RAIL, AR_LIFT1, AR_LIFT2, AR_LIFT3,
} from './geo';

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
const CITYV: LL = [30.36, 59.93];   // город крупно
const RING: LL = [30.75, 59.98];    // город в кольце
const SHL: LL = [30.85, 59.88];     // Шлиссельбург и юг кольца
const REG: LL = [31.0, 60.15];      // кольцо целиком с Ладогой
const OV: LL = [30.8, 59.6];        // общий план: юг, Финляндия
const LAD: LL = [31.45, 60.07];     // Дорога жизни
const ISK: LL = [31.15, 59.90];     // «Искра»
const LIFT: LL = [30.0, 59.45];     // январь 1944
const FINV: LL = [30.9, 59.95];     // финал

const CAM_RAW: Cam[] = [
  {t: 0, at: CITYV, z: 6.5}, {t: tw('Город почти') - 0.2, at: CITYV, z: 7.5},
  {t: tw('Город почти') + 1.2, at: RING, z: 4.2}, {t: tw('Как Ленинград') + 0.2, at: RING, z: 4.5},
  {t: tw('Восьмого сентября') + 1.0, at: SHL, z: 7.5}, {t: tw('Кольцо замкнуто', 0, 'e'), at: SHL, z: 8.2},
  {t: tw('В городе') + 0.8, at: REG, z: 3.6}, {t: tw('Гитлер') + 0.3, at: REG, z: 3.7},
  {t: tw('город приказано') + 0.8, at: OV, z: 1.7}, {t: tw('Запасов') - 0.2, at: OV, z: 1.8},
  {t: tw('Запасов') + 1.2, at: CITYV, z: 8}, {t: tw('Единственный') - 0.3, at: CITYV, z: 10},
  {t: tw('Единственный') + 1.0, at: LAD, z: 4.0}, {t: tw('Машины') + 0.3, at: LAD, z: 6.0}, {t: tw('Город работает') - 0.3, at: LAD, z: 6.4},
  {t: tw('Город работает') + 1.0, at: CITYV, z: 11}, {t: tw('Восемнадцатого') - 0.4, at: CITYV, z: 13},
  {t: tw('Восемнадцатого') + 1.0, at: ISK, z: 8.5}, {t: tw('Но полностью') - 0.2, at: ISK, z: 9.2},
  {t: tw('Но полностью') + 1.2, at: LIFT, z: 1.9}, {t: tw('Над Невой') - 0.3, at: LIFT, z: 2.0},
  {t: tw('Над Невой') + 0.9, at: CITYV, z: 9}, {t: tw('Блокада длилась') + 0.2, at: CITYV, z: 9.5},
  {t: tw('Блокада длилась') + 1.4, at: FINV, z: 3.6}, {t: LAST_E + 6, at: FINV, z: 3.9},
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

// ── календарь: время ролика → дата (ДЕНЬ 1 = 8 сентября 1941) ──
const D = (m: number, d: number, y = 1941) => Date.UTC(y, m - 1, d) / 86400000;
const START = D(9, 8);
export const T_RW = tw('Восьмого сентября');
const ANCH: [number, number][] = [
  [0, D(11, 20)], [T_RW - 0.3, D(11, 20)], [T_RW + 0.3, D(9, 8)], [tw('Гитлер'), D(9, 8)], [tw('Запасов'), D(9, 29)],
  [tw('С двадцатого'), D(11, 19)], [tw('С двадцатого') + 0.3, D(11, 20)], [tw('В январе') - 0.2, D(12, 31)], [tw('месяц', 0, 'e'), D(2, 28, 1942)],
  [tw('Когда озеро'), D(11, 20)], [tw('Дорогу жизни'), D(11, 22)], [tw('За первую'), D(1, 20, 1942)], [tw('Город работает') - 0.2, D(4, 20, 1942)],
  [tw('Девятого августа') - 0.2, D(8, 8, 1942)], [tw('Девятого августа') + 0.2, D(8, 9, 1942)], [tw('Восемнадцатого') - 0.2, D(8, 9, 1942)],
  [tw('Восемнадцатого') + 0.2, D(1, 18, 1943)], [tw('За семнадцать'), D(1, 18, 1943)], [tw('дорогу', 1, 'e'), D(2, 6, 1943)],
  [tw('Но полностью') + 0.2, D(2, 6, 1943)], [tw('двадцать седьмого'), D(1, 26, 1944)], [tw('двадцать седьмого') + 0.3, D(1, 27, 1944)], [999, D(1, 27, 1944)],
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

// ── территория у немцев: фазы 0..3 (до 8.09.1941 · кольцо · после «Искры» · 27.01.1944) ──
const ph = (t: number, f: number) => ({t, f});
export const FRONT_TL: {t: number; f: number}[] = [
  ph(0, 1), ph(T_RW - 0.2, 1), ph(T_RW + 0.9, 0), ph(tw('Шлиссельбург'), 0), ph(tw('замкнуто', 0, 'e'), 1),
  ph(tw('встречаются'), 1), ph(tw('Ладоги', 0, 'e') + 0.4, 2), ph(tw('Но полностью') + 1.0, 2), ph(tw('сорок четвертого', 0, 'e'), 3), ph(9999, 3),
];
// финал без вопроса: «ВЫСТОЯЛ» — на завершающей фразе, даты — следом, память — на «И каждый год»
export const FIN_T = tw('Город который');
export const FIN2_T = tw('выстоял');
export const FIN3_T = tw('И каждый год');

// подписи на карте; z = диапазон масштабов камеры, где подпись видна
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number}[] = [
  {t: 'ЛАДОЖСКОЕ ОЗЕРО', at: [31.55, 60.75], z: [1.4, 6], sz: 26}, {t: 'ФИНСКИЙ ЗАЛИВ', at: [28.9, 60.05], z: [1.4, 6], sz: 24},
  {t: 'ФИНЛЯНДИЯ', at: [29.6, 61.0], z: [1.2, 4.5], sz: 26}, {t: 'ОНЕЖСКОЕ ОЗЕРО', at: [34.9, 61.6], z: [1.2, 3], sz: 20},
  {t: 'НЕВА', at: [30.72, 59.83], z: [6, 30], sz: 16}, {t: 'ВОЛХОВ', at: [32.45, 59.55], z: [2.5, 9], sz: 16},
  {t: 'ГРУППА АРМИЙ «СЕВЕР»', at: [29.4, 58.85], z: [1.2, 4], sz: 20}, {t: 'КРОНШТАДТ', at: [29.77, 60.03], z: [6, 30], sz: 14},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
const RED = '#FF5A4D';
const W_ = '#FFFFFF';
const ICE = '#9FD8FF';
// ── подписи на экране, привязаны к словам ──
const CALLS_RAW: Call[] = [
  // ── хук ──
  {k: 'counter', from: tw('Сто двадцать'), to: tw('Город почти') - 0.1, n: 125, text: 'ГРАММОВ ХЛЕБА В ДЕНЬ', y: 560},
  {k: 'counter', from: tw('Город почти') + 0.2, to: tw('без света') - 0.1, n: 900, text: 'ДНЕЙ В КОЛЬЦЕ', y: 560, plus: true},
  {k: 'stamp', from: tw('без света'), to: tw('Как Ленинград') - 0.1, text: 'БЕЗ СВЕТА · ТЕПЛА · ВОДЫ', y: 640, rot: -3, color: ICE, size: 62},
  {k: 'stamp', from: tw('Как Ленинград'), to: T_RW - 0.2, text: 'КАК ГОРОД ВЫЖИЛ?', y: 1050, rot: 3, color: W_},
  // ── 8 сентября 1941 ──
  {k: 'stamp', from: tw('Шлиссельбург') - 0.2, to: tw('Кольцо замкнуто') - 0.1, text: 'ШЛИССЕЛЬБУРГ ВЗЯТ', y: 640, rot: -3, color: C.accent},
  {k: 'stamp', from: tw('Кольцо замкнуто'), to: tw('В городе') - 0.1, text: 'КОЛЬЦО ЗАМКНУТО', y: 640, rot: 3, color: RED},
  {k: 'counter', from: tw('В городе'), to: tw('Гитлер') - 0.1, n: 2500000, text: 'ЖИТЕЛЕЙ В КОЛЬЦЕ', y: 560, plus: true},
  {k: 'stamp', from: tw('Гитлер'), to: tw('город приказано') - 0.1, text: 'ШТУРМА НЕ БУДЕТ', y: 640, rot: -3, color: W_},
  {k: 'card', from: tw('город приказано'), to: tw('Запасов') - 0.1, who: '!', name: 'ДИРЕКТИВА · СЕНТЯБРЬ 1941', text: 'ОКРУЖИТЬ, СРОВНЯТЬ С ЗЕМЛЁЙ, КАПИТУЛЯЦИЮ НЕ ПРИНИМАТЬ', y: 1040},
  // ── голод ──
  {k: 'stamp', from: tw('Нормы режут'), to: tw('С двадцатого') - 0.1, text: 'НОРМЫ ВСЁ МЕНЬШЕ', y: 1050, rot: 3, color: RED},
  {k: 'counter', from: tw('сто двадцать', 1), to: tw('Морозы') - 0.1, n: 125, text: 'ГРАММОВ · С 20 НОЯБРЯ', y: 560},
  {k: 'counter', from: tw('Морозы'), to: tw('Не работают') - 0.1, n: -30, text: 'МОРОЗЫ ЗИМЫ 1941–42', y: 560, suf: '°'},
  {k: 'stamp', from: tw('Не работают'), to: tw('В январе') - 0.1, text: 'НЕТ ВОДЫ · ТЕПЛА · ТРАМВАЕВ', y: 1050, rot: -3, color: ICE, size: 58},
  {k: 'counter', from: tw('умирает'), to: tw('Единственный') - 0.1, n: 100000, text: 'СМЕРТЕЙ В МЕСЯЦ · ЗИМА 1942', y: 560, plus: true},
  // ── Дорога жизни ──
  {k: 'stamp', from: tw('Дорогу жизни'), to: tw('Машины') - 0.1, text: 'ДОРОГА ЖИЗНИ', y: 640, rot: -3, color: ICE},
  {k: 'stamp', from: tw('под обстрелом'), to: tw('но везут') - 0.1, text: 'ПОД ОБСТРЕЛОМ', y: 1050, rot: 3, color: RED},
  {k: 'counter', from: tw('эвакуируют'), to: tw('Город работает') - 0.1, n: 500000, text: 'ЭВАКУИРОВАНЫ ПО ЛЬДУ', y: 560, plus: true},
  // ── город работает ──
  {k: 'stamp', from: tw('Город работает'), to: tw('Девятого августа') - 0.1, text: 'ГОРОД РАБОТАЕТ', y: 1050, rot: -3, color: C.accent},
  {k: 'stamp', from: tw('Седьмую'), to: tw('Восемнадцатого') - 0.1, text: 'СЕДЬМАЯ СИМФОНИЯ', y: 1050, rot: 3, color: W_},
  // ── «Искра» ──
  {k: 'stamp', from: tw('Искра'), to: tw('встречаются') - 0.1, text: 'ОПЕРАЦИЯ «ИСКРА»', y: 640, rot: -3, color: C.accent},
  {k: 'stamp', from: tw('встречаются'), to: tw('Пробит') - 0.1, text: 'ФРОНТЫ ВСТРЕТИЛИСЬ', y: 640, rot: 3, color: RED},
  {k: 'counter', from: tw('Пробит'), to: tw('За семнадцать') - 0.1, n: 10, text: 'КМ — КОРИДОР ВДОЛЬ ЛАДОГИ', y: 560, plus: true},
  {k: 'counter', from: tw('За семнадцать'), to: tw('Но полностью') - 0.1, n: 17, text: 'ДНЕЙ — НОВАЯ ЖЕЛЕЗНАЯ ДОРОГА', y: 560},
  {k: 'stamp', from: tw('двадцать седьмого'), to: tw('Над Невой') - 0.1, text: '27 ЯНВАРЯ 1944', y: 1050, rot: -3, color: C.accent},
  {k: 'stamp', from: tw('Над Невой'), to: tw('Блокада длилась') - 0.1, text: 'БЛОКАДА СНЯТА', y: 1050, rot: 3, color: C.accent},
  // ── итог ──
  {k: 'counter', from: tw('Блокада длилась'), to: tw('Погибли') - 0.1, n: 872, text: 'ДНЯ БЛОКАДЫ', y: 560},
  {k: 'stamp', from: tw('Погибли'), to: FIN_T - 0.1, text: 'ОТ 0,6 ДО 1,5 МЛН ПОГИБШИХ', y: 640, rot: -3, color: W_, size: 60},
];

// ── стрелки, маршруты, зоны ──
export type Path = {fire?: boolean; from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string};
const AMB = '#FFC531', GRY = '#9AA3B5';
export const PATHS: Path[] = [
  {from: tw('немцы берут') - 0.2, to: tw('В городе') + 0.4, pts: AR_SHLIS, color: GRY, dur: 2.4, arrow: true, w: 9},
  {from: tw('Дорогу жизни') - 0.3, to: tw('Город работает'), pts: ROAD_LIFE, color: ICE, dur: 2.2, arrow: true, w: 7, dash: '16 10'},
  {from: tw('вывозят'), to: tw('Город работает'), pts: ROAD_BACK, color: W_, dur: 1.8, arrow: true, w: 6, dash: '12 10'},
  {from: tw('войска Ленинградского'), to: tw('Пробит') + 1.0, pts: AR_ISKRA_W, color: RED, dur: 1.8, arrow: true, w: 10},
  {from: tw('Волховского'), to: tw('Пробит') + 1.0, pts: AR_ISKRA_E, color: RED, dur: 1.8, arrow: true, w: 10},
  {from: tw('проводят'), to: tw('Но полностью') + 0.5, pts: RAIL, color: AMB, dur: 1.6, w: 6, dash: '6 8'},
  {from: tw('снимают'), to: tw('Над Невой') + 0.4, pts: AR_LIFT1, color: RED, dur: 2.0, arrow: true, w: 10},
  {from: tw('снимают') + 0.2, to: tw('Над Невой') + 0.4, pts: AR_LIFT2, color: RED, dur: 2.0, arrow: true, w: 10},
  {from: tw('снимают') + 0.4, to: tw('Над Невой') + 0.4, pts: AR_LIFT3, color: RED, dur: 1.8, arrow: true, w: 9},
];
// кольца: метроном и город
export const RINGS: {from: number; to: number; at: LL; km: number; color: string}[] = [
  {from: tw('метроном') - 0.2, to: tw('Девятого августа') + 0.3, at: CITY.philharm, km: 4, color: AMB},
];
export const POLYS: {from: number; to: number; pts: LL[]; color: string}[] = [];
// салют над Невой
export const SALUTE: {from: number; to: number; at: LL} = {from: tw('гремит') - 0.1, to: tw('Блокада длилась') + 0.6, at: [30.32, 59.945]};
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'};
const WH = '#FFFFFF';
export const MARKERS: Marker[] = [
  {from: 0.3, to: T_RW + 0.3, at: CITY.leningrad, label: 'ЛЕНИНГРАД', color: WH, side: 'left'},
  {from: tw('Шлиссельбург') - 0.3, to: tw('В городе') + 0.4, at: CITY.shlis, label: 'ШЛИССЕЛЬБУРГ', color: RED, side: 'right'},
  {from: tw('В городе') - 0.1, to: tw('Запасов') + 0.4, at: CITY.leningrad, label: 'ЛЕНИНГРАД', color: WH, side: 'left'},
  {from: tw('Запасов') + 0.6, to: tw('Единственный') + 0.3, at: CITY.leningrad, label: 'ЛЕНИНГРАД', color: WH, side: 'left'},
  {from: tw('Когда озеро') - 0.2, to: tw('Город работает') + 0.2, at: CITY.osin, label: 'ОСИНОВЕЦ', color: WH, side: 'left'},
  {from: tw('Дорогу жизни') + 0.6, to: tw('Город работает') + 0.2, at: CITY.kobona, label: 'КОБОНА', color: WH, side: 'right'},
  {from: tw('Заводы') - 0.2, to: tw('Восемнадцатого') + 0.2, at: CITY.philharm, label: 'ФИЛАРМОНИЯ', color: AMB, side: 'right'},
  {from: tw('встречаются') + 0.4, to: tw('Но полностью') + 0.4, at: CITY.rp5, label: 'РАБОЧИЙ ПОСЁЛОК № 5', color: AMB, side: 'right'},
  {from: tw('проводят'), to: tw('Но полностью') + 0.4, at: CITY.shlis, label: 'ШЛИССЕЛЬБУРГ', color: WH, side: 'left'},
  {from: tw('снимают') + 1.0, to: tw('Над Невой') + 0.4, at: CITY.novgorod, label: 'НОВГОРОД', color: WH, side: 'right'},
  {from: tw('Над Невой') + 0.2, to: tw('Блокада длилась') + 1.0, at: CITY.leningrad, label: 'ЛЕНИНГРАД', color: WH, side: 'left'},
];
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: tw('без света') - 0.1, to: tw('Как Ленинград') - 0.15, img: 'water', cap: 'ВОДА ИЗ ПРОРУБИ · ЗИМА 1941–42', rot: -1.3},
  {from: tw('В городе') + 0.1, to: tw('Гитлер') - 0.15, img: 'balloons', cap: 'АЭРОСТАТЫ НАД ГОРОДОМ', rot: 1.2},
  {from: tw('С двадцатого') - 0.1, to: tw('сто двадцать', 1) - 0.15, img: 'bread', cap: 'ДЕТСКАЯ ХЛЕБНАЯ КАРТОЧКА · 1942', rot: -1.2, fit: 'contain'},
  {from: tw('Не работают') - 0.1, to: tw('умирает') - 0.15, img: 'sledges', cap: 'ЗА ВОДОЙ НА НЕВСКОМ · ЗИМА 1942', rot: 1.3},
  {from: tw('Машины'), to: tw('эвакуируют') - 0.15, img: 'ice', cap: 'ДОРОГА ЖИЗНИ · ЛАДОГА', rot: -1.2},
  {from: tw('Заводы'), to: tw('Девятого августа') - 0.15, img: 'factory', cap: 'РАБОЧИЕ У НАРВСКИХ ВОРОТ', pos: '50% 45%', rot: 1.2},
  {from: tw('Девятого августа'), to: tw('Седьмую') - 0.15, img: 'symphony', cap: 'СЕДЬМАЯ СИМФОНИЯ · 9 АВГУСТА 1942', rot: -1.3},
  {from: tw('Пробит'), to: tw('За семнадцать') - 0.15, img: 'meeting', cap: 'ВСТРЕЧА ФРОНТОВ · 18 ЯНВАРЯ 1943', rot: 1.2},
  {from: tw('двадцать седьмого'), to: tw('Над Невой') - 0.15, img: 'salute', cap: 'САЛЮТ · 27 ЯНВАРЯ 1944', rot: -1.2},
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
