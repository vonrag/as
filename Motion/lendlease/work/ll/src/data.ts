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
const HOOK: LL = [95.0, 45.0];        // хук: от Британии до Тихого океана
const WORLD: LL = [95.0, 40.0];       // весь путь: Атлантика — СССР — Тихий океан
const ATL: LL = [-35.0, 45.0];        // США — Британия (камера упрётся в левый край карты)
const USSR: LL = [70.0, 58.0];
const ARC: LL = [6.0, 65.0];         // Исландия — Мурманск — Архангельск
const ARC2: LL = [22.0, 72.5];        // Баренцево море: PQ-17
const PER: LL = [17.0, 8.0];          // вокруг Африки
const IRAN: LL = [50.6, 21.3];        // Персидский залив — Тегеран — Каспий (центр южнее: под фото карта сдвинута вниз)
const PAC: LL = [185.0, 49.0];        // Сиэтл — Владивосток
const ALS1: LL = [205.0, 60.0];       // Грейт-Фолс — Фэрбенкс — Чукотка
const ALS2: LL = [130.0, 60.0];       // Чукотка — Якутск — Красноярск
const ALL: LL = [95.0, 52.0];         // все пути сходятся в СССР
const FRONT: LL = [41.0, 51.0];       // фронт 1942: Воронеж — Сталинград

const CAM_RAW: Cam[] = [
  {t: 0, at: HOOK, z: 1.95}, {t: tw('Март') - 0.6, at: WORLD, z: 1.6},
  {t: tw('Март') + 1.0, at: ATL, z: 2.6}, {t: tw('Осенью') - 0.3, at: ATL, z: 2.75},
  {t: tw('Осенью') + 1.0, at: USSR, z: 2.3}, {t: tw('Первый') - 0.3, at: USSR, z: 2.4},
  {t: tw('Первый') + 1.2, at: ARC, z: 4.1}, {t: tw('Летом') - 0.3, at: ARC, z: 4.3},
  {t: tw('Летом') + 0.9, at: ARC2, z: 5.6}, {t: tw('Второй') - 0.3, at: ARC2, z: 5.9},
  {t: tw('Второй') + 1.4, at: PER, z: 3.6}, {t: tw('Дальше') - 0.3, at: PER, z: 3.75},
  {t: tw('Дальше') + 1.2, at: IRAN, z: 12}, {t: tw('Третий') - 0.3, at: IRAN, z: 12.5},
  {t: tw('Третий') + 1.5, at: PAC, z: 3.5}, {t: tw('И еще') - 0.3, at: PAC, z: 3.6},
  {t: tw('И еще') + 1.2, at: ALS1, z: 3.8}, {t: tw('советские летчики') - 0.2, at: ALS1, z: 3.9},
  {t: tw('советские летчики') + 1.6, at: ALS2, z: 3.4}, {t: tw('Что получал') - 0.3, at: ALS2, z: 3.5},
  {t: tw('Что получал') + 1.3, at: ALL, z: 1.9}, {t: tw('Грузовики') - 0.1, at: ALL, z: 1.95},
  {t: tw('Грузовики') + 1.2, at: FRONT, z: 5.0}, {t: tw('Всего') - 0.3, at: FRONT, z: 5.4},
  {t: tw('Всего') + 1.4, at: WORLD, z: 1.6}, {t: LAST_E + 6, at: WORLD, z: 1.7},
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

// ── плашка сверху: этап рассказа (крупно) + две строки ──
const PILLS: [number, string, string, string][] = [
  [0, '1941–1945', 'ЛЕНД-ЛИЗ', 'В СССР'],
  [tw('Март'), '11 МАРТА', '1941', 'США'],
  [tw('Осенью'), 'ОСЕНЬ', '1941', 'СССР'],
  [tw('Первый'), 'ПУТЬ 1', 'АРКТИКА', 'СЕВЕРНЫЙ'],
  [tw('Летом'), 'ИЮЛЬ', '1942', 'PQ-17'],
  [tw('Второй'), 'ПУТЬ 2', 'ИРАН', 'ЮЖНЫЙ'],
  [tw('Третий'), 'ПУТЬ 3', 'ТИХИЙ', 'ОКЕАН'],
  [tw('И еще'), 'ПУТЬ 4', 'АЛСИБ', 'ПО ВОЗДУХУ'],
  [tw('Что получал'), '1941–1945', 'ФРОНТ', 'ПОСТАВКИ'],
  [tw('Всего'), 'ИТОГ', 'ЛЕНД-ЛИЗ', '1941–1945'],
  [tw('последний'), '2006', 'ПОСЛЕДНИЙ', 'ПЛАТЁЖ'],
];
export function dateAt(t: number) {
  let p = PILLS[0];
  for (const q of PILLS) if (t >= q[0] - 0.05) p = q;
  return {text: p[1], year: p[2], tag: p[3]};
}

// ── оккупированная территория СССР: 0 — граница 1941 (фронта нет) · 1 — декабрь 1941 · 2 — ноябрь 1942 ──
const ph = (t: number, f: number) => ({t, f});
export const FRONT_TL: {t: number; f: number}[] = [
  ph(0, 2), ph(tw('Март') - 0.3, 2), ph(tw('Март') + 0.9, 0), ph(tw('Осенью'), 0), ph(tw('Союз', 1, 'e') + 0.6, 1),
  ph(tw('Летом'), 1), ph(tw('теряет'), 2), ph(9999, 2),
];
// финал без вопроса
export const FIN_T = tw('Воевали');
export const FIN2_T = tw('американских');
export const FIN3_T = tw('через полпланеты', 1);
export const PILL_END = FIN_T;

// подписи на карте; z = диапазон масштабов камеры, где подпись видна
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number}[] = [
  {t: 'АТЛАНТИЧЕСКИЙ ОКЕАН', at: [-40, 28], z: [0.9, 4.5], sz: 16}, {t: 'ТИХИЙ ОКЕАН', at: [195, 30], z: [0.9, 5], sz: 20},
  {t: 'ИНДИЙСКИЙ ОКЕАН', at: [76, -12], z: [0.9, 5], sz: 16}, {t: 'СССР', at: [92, 62], z: [0.9, 3], sz: 34},
  {t: 'США', at: [-90, 39], z: [0.9, 4], sz: 22}, {t: 'США', at: [262, 39], z: [0.9, 4], sz: 22},
  {t: 'ГЕРМАНИЯ', at: [10.5, 51], z: [1.5, 5], sz: 13}, {t: 'ЯПОНИЯ', at: [138.5, 36.3], z: [1.5, 6], sz: 14},
  {t: 'ИРАН', at: [55, 32.5], z: [2, 16], sz: 16}, {t: 'АФРИКА', at: [20, 5], z: [0.9, 5], sz: 22},
  {t: 'АЛЯСКА', at: [208, 66.5], z: [2, 6], sz: 16}, {t: 'СИБИРЬ', at: [105, 63], z: [1.5, 5], sz: 20},
  {t: 'КАСПИЙ', at: [51, 41.8], z: [3, 16], sz: 14}, {t: 'БАРЕНЦЕВО МОРЕ', at: [41, 73.2], z: [3, 8], sz: 14},
  {t: 'НОРВЕГИЯ', at: [13, 65], z: [3, 8], sz: 12},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
const RED = '#FF5A4D';
const W_ = '#FFFFFF';
const ICE = '#9FD8FF', AMB = '#FFC531', MINT = '#6FE3B5', ALLYC = '#8FB4FF';
// ── подписи на экране, привязаны к словам ──
const CALLS_RAW: Call[] = [
  // ── хук ──
  {k: 'counter', from: tw('Четыреста'), to: tw('Почти') - 0.1, n: 400000, text: 'ГРУЗОВИКОВ', plus: true},
  {k: 'counter', from: tw('Почти'), to: tw('Паровозы') - 0.1, n: 18000, text: 'САМОЛЁТОВ', plus: true},
  {k: 'stamp', from: tw('Паровозы'), to: tw('миллионы') - 0.1, text: 'ПАРОВОЗЫ · БЕНЗИН · АЛЮМИНИЙ', rot: -3, color: C.accent},
  {k: 'stamp', from: tw('миллионы'), to: tw('Как') - 0.1, text: 'МИЛЛИОНЫ ТОНН ГРУЗОВ', rot: 3, color: W_},
  {k: 'stamp', from: tw('Как'), to: tw('Март') - 0.2, text: 'ЧЕРЕЗ ПОЛПЛАНЕТЫ — КАК?', y: 1050, rot: 3, color: W_},
  {k: 'stamp', from: tw('вокруг'), to: tw('Март') - 0.2, text: 'А ВОКРУГ — ВОЙНА', rot: -3, color: RED},
  // ── закон ──
  {k: 'stamp', from: tw('закон'), to: tw('оружие') - 0.1, text: 'ЗАКОН О ЛЕНД-ЛИЗЕ', rot: -3, color: W_},
  {k: 'stamp', from: tw('в долг'), to: tw('Осенью') - 0.1, text: 'В ДОЛГ ИЛИ В АРЕНДУ', y: 1050, rot: 3, color: C.accent},
  {k: 'stamp', from: tw('распространяется'), to: tw('Первый') - 0.1, text: 'ТЕПЕРЬ — И СССР', rot: -3, color: W_},
  // ── путь 1 ──
  {k: 'stamp', from: tw('Первый'), to: tw('Конвои') - 0.1, text: 'ПУТЬ 1 · СЕВЕРНЫЙ', rot: -3, color: ICE},
  {k: 'stamp', from: tw('короткий'), to: tw('самый опасный') - 0.1, text: 'САМЫЙ КОРОТКИЙ', y: 1050, rot: 3, color: C.accent},
  {k: 'stamp', from: tw('самый опасный'), to: tw('подлодки') - 0.1, text: 'САМЫЙ ОПАСНЫЙ', y: 1050, rot: -3, color: RED},
  {k: 'stamp', from: tw('полярная'), to: tw('Летом') - 0.1, text: 'ПОЛЯРНАЯ НОЧЬ И ЛЁД', rot: 3, color: ICE},
  {k: 'counter', from: tw('двадцать четыре'), to: tw('Второй') - 0.1, n: 24, suf: ' ИЗ 35', text: 'СУДОВ PQ-17 ПОТЕРЯНО', y: 1010},
  // ── путь 2 ──
  {k: 'stamp', from: tw('Второй'), to: tw('Суда') - 0.1, text: 'ПУТЬ 2 · ЧЕРЕЗ ИРАН', rot: -3, color: AMB},
  {k: 'stamp', from: tw('огибают'), to: tw('Дальше') - 0.1, text: 'ВОКРУГ АФРИКИ', y: 1050, rot: 3, color: AMB},
  // ── путь 3 ──
  {k: 'stamp', from: tw('Третий'), to: tw('Японией') - 0.4, text: 'ПУТЬ 3 · ТИХИЙ ОКЕАН', rot: -3, color: MINT},
  {k: 'stamp', from: tw('Японией'), to: tw('советские суда') - 0.1, text: 'СССР И ЯПОНИЯ НЕ ВОЮЮТ', y: 1050, rot: 3, color: W_},
  {k: 'counter', from: tw('почти половина'), to: tw('И еще') - 0.1, n: 47, suf: '%', text: 'ВСЕХ ГРУЗОВ', plus: true},
  // ── путь 4 ──
  {k: 'stamp', from: tw('И еще'), to: tw('Через Аляску') - 0.1, text: 'ПУТЬ 4 · ПО ВОЗДУХУ', rot: -3, color: W_},
  {k: 'stamp', from: tw('Через Аляску'), to: tw('американские самолеты') - 0.1, text: 'АЛЯСКА — СИБИРЬ', y: 1050, rot: 3, color: ICE},
  {k: 'counter', from: tw('Около'), to: tw('Что получал') - 0.1, n: 7900, text: 'САМОЛЁТОВ ПО ВОЗДУХУ', plus: true},
  // ── фронт ──
  {k: 'stamp', from: tw('Что получал'), to: tw('Грузовики') - 0.1, text: 'ЧТО ПОЛУЧАЛ ФРОНТ', y: 1050, rot: -3, color: W_},
  {k: 'stamp', from: tw('ставят'), to: tw('К сорок') - 0.1, text: 'ШАССИ ДЛЯ «КАТЮШ»', rot: 3, color: C.accent},
  {k: 'stamp', from: tw('каждая'), to: tw('Паровозы', 1) - 0.1, text: 'КАЖДАЯ 3-Я МАШИНА', rot: -3, color: C.accent},
  {k: 'stamp', from: tw('Паровозы', 1), to: tw('авиабензин') - 0.1, text: 'ПАРОВОЗЫ · РЕЛЬСЫ', rot: 3, color: W_},
  {k: 'stamp', from: tw('авиабензин'), to: tw('телефоны') - 0.1, text: 'АВИАБЕНЗИН', rot: -3, color: C.accent},
  {k: 'stamp', from: tw('телефоны'), to: tw('тушенку') - 0.1, text: 'ТЕЛЕФОНЫ И ПРОВОД', rot: 3, color: W_},
  {k: 'stamp', from: tw('вторым'), to: tw('Всего') - 0.1, text: '«ВТОРОЙ ФРОНТ»', rot: -3, color: C.accent},
  // ── итог ──
  {k: 'counter', from: tw('одиннадцать'), to: tw('Расчеты') - 0.1, n: 11, pre: '≈$', suf: ' МЛРД', text: 'ПОСТАВКИ В СССР'},
  {k: 'stamp', from: tw('десятилетия'), to: tw('последний') - 0.1, text: 'РАСЧЁТЫ — ДЕСЯТИЛЕТИЯМИ', rot: 3, color: W_},
  {k: 'stamp', from: tw('последний'), to: FIN_T - 0.1, text: 'ПОСЛЕДНИЙ ПЛАТЁЖ — 2006', rot: -3, color: C.accent},
];

// ── стрелки, маршруты, зоны ──
export type Path = {fire?: boolean; from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string};
const RT = (from: number, to: number, pts: LL[], color: string, dur = 2.2, w = 7, dash?: string): Path => ({from, to, pts, color, dur, arrow: true, w, dash});
const R_PERSIA: LL[] = [...G.R_AFRICA, ...G.R_IRAN_RAIL.slice(1)];
const four = (t0: number, t1: number, step: number, dur: number, w = 6): Path[] => [
  RT(t0, t1, G.R_ARCTIC, ICE, dur, w), RT(t0 + step, t1, R_PERSIA, AMB, dur, w),
  RT(t0 + 2 * step, t1, G.R_PACIFIC, MINT, dur, w), RT(t0 + 3 * step, t1, G.R_ALSIB, W_, dur, w, '14 9'),
];
const PQ17: LL[] = [G.CITY.reykjavik, [-10, 69.5], [5, 72.2], [16, 73.4], [26, 73.6]];
const PQ_FIRE: LL[] = [[13, 72.9], [19, 73.4], [25, 73.6], [31, 73.4], [37, 73.0], [43, 72.4]];
export const PATHS: Path[] = [
  // хук: четыре пути
  ...four(0.4, tw('Март') - 0.4, 0.4, 3.0),
  // закон: США → Британия
  RT(tw('оружие'), tw('Осенью') + 0.3, G.R_US_UK, ALLYC, 1.8, 8),
  // путь 1
  RT(tw('Британии', 1), tw('Второй') + 0.3, G.R_UK_ICE, ICE, 1.4, 8),
  RT(tw('Исландии'), tw('Второй') + 0.3, G.R_ICE_MUR, ICE, 2.4, 8),
  RT(tw('Архангельск'), tw('Второй') + 0.3, G.R_TO_ARK, ICE, 1.2, 7),
  RT(tw('конвой'), tw('Второй') + 0.3, PQ17, RED, 2.0, 7, '14 9'),
  {fire: true, from: tw('теряет'), to: tw('Второй') - 0.5, pts: PQ_FIRE, color: RED, dur: 1.6},
  // путь 2
  RT(tw('огибают') - 0.2, tw('Третий') + 0.3, G.R_AFRICA, AMB, 3.0, 8),
  RT(tw('железной'), tw('Третий') + 0.3, G.R_IRAN_RAIL, AMB, 1.6, 8, '12 7'),
  RT(tw('грузовиках'), tw('Третий') + 0.3, G.R_IRAN_ROAD, W_, 1.6, 7),
  RT(tw('Каспию'), tw('Третий') + 0.3, G.R_CASPIAN, AMB, 1.0, 7),
  // путь 3
  RT(tw('Тихий') + 1.0, tw('И еще') + 0.3, G.R_PACIFIC, MINT, 6.5, 8),   // судно идёт весь рассказ и приходит во Владивосток на слове
  // путь 4
  RT(tw('Через Аляску'), tw('Что получал') + 0.3, G.R_ALSIB, W_, 5.5, 7, '14 9'),
  // все пути — в СССР; итог
  ...four(tw('Что получал'), tw('Всего') + 0.3, 0.2, 1.8),
  ...four(tw('Всего'), LAST_E + 6, 0.3, 2.4),
];
// опасность на северном пути: подлодки и авиация с баз в Норвегии
export const RINGS: {from: number; to: number; at: LL; km: number; color: string}[] = [
  {from: tw('подлодки'), to: tw('Летом'), at: [8, 72.4], km: 330, color: RED},
  {from: tw('самолеты'), to: tw('Летом'), at: [25, 71.4], km: 280, color: RED},
];
export const POLYS: {from: number; to: number; pts: LL[]; color: string}[] = [];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'};
const WH = '#FFFFFF';
const c = CITY;
export const MARKERS: Marker[] = [
  {from: tw('Америки') - 0.1, to: tw('Март') - 0.2, at: c.washington, label: 'США', color: ALLYC, side: 'right'},
  {from: tw('Британии') - 0.1, to: tw('Март') - 0.2, at: c.liverpool, label: 'БРИТАНИЯ', color: ALLYC, side: 'left'},
  {from: tw('Советский Союз') - 0.1, to: tw('Март') - 0.2, at: c.moscow, label: 'СССР', color: WH, side: 'right'},
  {from: tw('США') - 0.1, to: tw('Осенью') + 0.3, at: c.washington, label: 'ВАШИНГТОН', color: ALLYC, side: 'right'},
  {from: tw('союзникам') - 0.1, to: tw('Осенью') + 0.3, at: c.liverpool, label: 'БРИТАНИЯ', color: ALLYC, side: 'right'},
  {from: tw('Осенью') + 0.6, to: tw('Первый') + 0.3, at: c.moscow, label: 'МОСКВА', color: WH, side: 'right'},
  {from: tw('Британии', 1) - 0.1, to: tw('Второй'), at: c.lochewe, label: 'БРИТАНИЯ', color: ALLYC, side: 'right'},
  {from: tw('Исландии') - 0.1, to: tw('Второй'), at: c.reykjavik, label: 'ИСЛАНДИЯ', color: ALLYC, side: 'right'},
  {from: tw('Мурманск') - 0.1, to: tw('Второй'), at: c.murmansk, label: 'МУРМАНСК', color: ICE, side: 'left'},
  {from: tw('Архангельск') - 0.1, to: tw('Второй'), at: c.arkhangelsk, label: 'АРХАНГЕЛЬСК', color: ICE, side: 'right'},
  {from: tw('Персидский') - 0.1, to: tw('Третий'), at: c.shahpur, label: 'ПЕРСИДСКИЙ ЗАЛИВ', color: AMB, side: 'right'},
  {from: tw('железной') - 0.1, to: tw('Третий'), at: c.tehran, label: 'ТЕГЕРАН', color: WH, side: 'right'},
  {from: tw('Каспию') - 0.1, to: tw('Третий'), at: c.baku, label: 'БАКУ', color: AMB, side: 'right'},
  {from: tw('советские суда') - 0.3, to: tw('И еще'), at: c.seattle, label: 'СИЭТЛ', color: ALLYC, side: 'left'},
  {from: tw('японских') - 0.1, to: tw('И еще'), at: [138.5, 36.3], label: 'ЯПОНИЯ', color: RED, side: 'right'},
  {from: tw('Владивосток') - 0.3, to: tw('И еще'), at: c.vladivostok, label: 'ВЛАДИВОСТОК', color: MINT, side: 'left'},
  {from: tw('Аляску') - 0.1, to: tw('Что получал'), at: c.fairbanks, label: 'ФЭРБЕНКС', color: ALLYC, side: 'right'},
  {from: tw('советские летчики') - 0.1, to: tw('Что получал'), at: c.yakutsk, label: 'ЯКУТСК', color: WH, side: 'right'},
  {from: tw('советские летчики') + 1.0, to: tw('Что получал') + 0.3, at: c.krasnoyarsk, label: 'КРАСНОЯРСК', color: WH, side: 'right'},
  {from: tw('Грузовики') + 0.8, to: tw('Всего'), at: c.stalingrad, label: 'СТАЛИНГРАД', color: RED, side: 'right'},
  {from: tw('Грузовики') + 0.8, to: tw('Всего'), at: c.moscow, label: 'МОСКВА', color: WH, side: 'right'},
];
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: tw('Осенью') + 0.2, to: tw('Первый') - 0.15, img: 'unload', cap: 'ВЫГРУЗКА ТАНКОВ ПО ЛЕНД-ЛИЗУ', rot: -1.3},
  {from: tw('подлодки'), to: tw('Летом') - 0.15, img: 'arctic', cap: 'АРКТИЧЕСКИЙ КОНВОЙ · ЛЁД НА ПАЛУБЕ', rot: 1.2},
  {from: tw('Летом') + 0.3, to: tw('теряет') - 0.1, img: 'attack', cap: 'КОНВОЙ ПОД АТАКОЙ · АРКТИКА', rot: -1.2},
  {from: tw('Дальше') + 0.4, to: tw('Третий') - 0.15, img: 'iran', cap: 'ГРУЗОВИКИ ДЛЯ СССР', rot: 1.3},
  {from: tw('советские суда'), to: tw('По этому') - 0.15, img: 'vlad', cap: 'СОВЕТСКОЕ СУДНО «ЖАН ЖОРЕС»', rot: -1.2},
  {from: tw('американские самолеты'), to: tw('Около') - 0.15, img: 'cobra', cap: 'ИСТРЕБИТЕЛЬ P-39 «АЭРОКОБРА»', rot: 1.2},
  {from: tw('Грузовики') + 0.3, to: tw('К сорок') - 0.15, img: 'katyusha', cap: '«КАТЮША» НА ШАССИ «СТУДЕБЕКЕРА»', rot: -1.3},
  {from: tw('К сорок'), to: tw('Паровозы', 1) - 0.15, img: 'column', cap: '«СТУДЕБЕКЕР» В КРАСНОЙ АРМИИ', rot: 1.2},
  {from: tw('тушенку'), to: tw('Всего') - 0.15, img: 'tushonka', cap: 'АМЕРИКАНСКАЯ ТУШЁНКА', rot: -1.2},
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
