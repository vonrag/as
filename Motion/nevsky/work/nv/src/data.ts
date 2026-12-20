import {C} from './theme';
import words from './audio-words.json';
import {project, CITY, MAP_W, LL, AR_ISKRA_W, AR_ISKRA_E, AR_CROSS, AR_54, AR_SIN, AR_GER1, AR_GER2, AR_GER3, PYAT_C} from './geo';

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
const PY: LL = [30.9555, 59.8372];    // пятачок крупно
const PYW: LL = [30.962, 59.840];     // пятачок и правый берег
const RIV: LL = [30.95, 59.85];       // излучина Невы у Дубровки
const RING: LL = [30.70, 59.90];      // город и кольцо
const GAP: LL = [31.12, 59.84];       // от Невы до 54-й армии
const ISK: LL = [31.05, 59.87];       // «Искра» и пятачок
const FINV: LL = [30.957, 59.838];    // финал

const CAM_RAW: Cam[] = [
  {t: 0, at: PY, z: 120}, {t: tw('Клочок') - 0.2, at: PY, z: 95},
  {t: tw('Клочок') + 1.0, at: PYW, z: 60}, {t: tw('Как') - 0.3, at: PYW, z: 52},
  {t: tw('Как') + 1.4, at: RIV, z: 12}, {t: tw('Сентябрь') - 0.4, at: RIV, z: 10},
  {t: tw('Сентябрь') + 1.4, at: RING, z: 3.4}, {t: tw('Чтобы') - 0.2, at: RING, z: 3.6},
  {t: tw('перейти') + 0.8, at: GAP, z: 6.5}, {t: tw('В ночь') - 0.3, at: GAP, z: 7.0},
  {t: tw('В ночь') + 1.4, at: RIV, z: 30}, {t: tw('лодках') - 0.2, at: PYW, z: 70},
  {t: tw('Они') + 0.4, at: PY, z: 105}, {t: tw('Каждую') - 0.2, at: PY, z: 110},
  {t: tw('Каждую') + 1.0, at: PYW, z: 55}, {t: tw('Под огнем') + 0.2, at: PYW, z: 60},
  {t: tw('А на самом') + 0.6, at: PY, z: 125}, {t: tw('Бойцы держатся') - 0.2, at: PY, z: 130},
  {t: tw('Атакуют') + 0.4, at: [31.0, 59.836], z: 34}, {t: tw('В апреле') - 0.2, at: [31.0, 59.836], z: 30},
  {t: tw('В апреле') + 1.0, at: PY, z: 90}, {t: tw('Осенью') + 0.2, at: PY, z: 100}, {t: tw('Земля') - 0.3, at: PY, z: 105},
  {t: tw('Земля') + 1.0, at: PY, z: 150}, {t: tw('снарядами') + 0.4, at: PY, z: 160}, {t: tw('после') + 0.4, at: PY, z: 60}, {t: tw('Сколько') - 0.2, at: PY, z: 56},
  {t: tw('Сколько') + 2.5, at: PYW, z: 45}, {t: tw('Январь') - 0.3, at: PYW, z: 40},
  {t: tw('Январь') + 1.4, at: ISK, z: 6.5}, {t: tw('Пятачок все') - 0.2, at: ISK, z: 7.0},
  {t: tw('Пятачок все') + 1.2, at: [31.0, 59.825], z: 18}, {t: tw('Сегодня') - 0.2, at: [31.0, 59.825], z: 20},
  {t: tw('Сегодня') + 1.2, at: FINV, z: 85}, {t: LAST_E + 6, at: FINV, z: 70},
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
export const T_RW = tw('Сентябрь');
const ANCH: [number, number][] = [
  [0, D(11, 7)], [T_RW - 0.3, D(11, 7)], [T_RW + 0.3, D(9, 8)], [tw('Чтобы'), D(9, 12)], [tw('В ночь'), D(9, 19)], [tw('В ночь') + 0.4, D(9, 20)],
  [tw('Так'), D(9, 20)], [tw('Каждую'), D(10, 1)], [tw('зимой'), D(12, 1)], [tw('Бойцы держатся'), D(1, 10, 1942)], [tw('В апреле'), D(4, 20, 1942)],
  [tw('гибнет'), D(4, 29, 1942)], [tw('Осенью') - 0.2, D(4, 29, 1942)], [tw('Осенью') + 0.3, D(9, 26, 1942)], [tw('дней'), D(10, 6, 1942)],
  [tw('Январь') - 0.2, D(10, 6, 1942)], [tw('Январь') + 0.3, D(1, 12, 1943)], [tw('Шлиссельбурга'), D(1, 18, 1943)], [999, D(1, 18, 1943)],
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

// ── территория у немцев: 0 до 8.09.1941 · 1 кольцо (фронт по Неве) · 2 после «Искры» ──
const ph = (t: number, f: number) => ({t, f});
export const FRONT_TL: {t: number; f: number}[] = [
  ph(0, 1), ph(T_RW - 0.3, 1), ph(T_RW + 0.6, 0), ph(tw('Кольцо блокады'), 0), ph(tw('замкнулось', 0, 'e'), 1),
  ph(tw('прорывают'), 1), ph(tw('Шлиссельбурга', 0, 'e') + 0.3, 2), ph(9999, 2),
];
// пятачок: 0 — нет, 1 — держится (плавные переходы между точками)
export const PYAT_TL: {t: number; f: number}[] = [
  ph(0, 1), ph(T_RW - 0.4, 1), ph(T_RW + 0.4, 0), ph(tw('Они'), 0), ph(tw('берег', 0, 'e'), 1),
  ph(tw('отрезанный'), 1), ph(tw('гибнет', 0, 'e'), 0), ph(tw('захватывают'), 0), ph(tw('снова'), 1),
  ph(tw('дней', 0, 'e') - 0.3, 1), ph(tw('Земля') - 0.2, 0), ph(tw('Пятачок все'), 0), ph(tw('держал'), 1), ph(9999, 1),
];
// лёд на Неве
export const ICE_TL: {t: number; f: number}[] = [ph(0, 1), ph(T_RW - 0.4, 1), ph(T_RW + 0.4, 0), ph(tw('а зимой') - 0.2, 0), ph(tw('по льду'), 1), ph(tw('лед на'), 1), ph(tw('тает', 0, 'e'), 0), ph(tw('Январь') - 0.2, 0), ph(tw('Январь') + 0.6, 1), ph(9999, 1)];
// обстрел пятачка: взрывов в секунду (между точками — линейно)
export const FIRE_TL: {t: number; f: number}[] = [
  ph(0, 10), ph(tw('Клочок'), 8), ph(tw('Как') + 1.0, 4), ph(T_RW - 0.3, 0), ph(tw('лодках') - 0.4, 0), ph(tw('лодках'), 4), ph(tw('Каждую'), 6),
  ph(tw('Под огнем'), 11), ph(tw('А на самом'), 13), ph(tw('Атакуют'), 8), ph(tw('гибнет', 0, 'e'), 13), ph(tw('Осенью'), 3), ph(tw('захватывают'), 8),
  ph(tw('Земля'), 11), ph(tw('Сколько') - 0.4, 4), ph(tw('Сколько') + 0.6, 0), ph(9999, 0),
];
// переправа: лодок в работе; winter — люди по льду
export const BOAT_TL: {t: number; f: number}[] = [
  ph(0, 0), ph(tw('лодках') - 0.3, 0), ph(tw('лодках'), 4), ph(tw('бойцы', 0, 'e') + 1.5, 4), ph(tw('цепляются') + 1.5, 0), ph(tw('Каждую'), 0), ph(tw('Каждую') + 0.4, 6),
  ph(tw('доплывают', 0, 'e') + 0.6, 6), ph(tw('А на самом') + 0.5, 0), ph(tw('захватывают'), 0), ph(tw('снова'), 4), ph(tw('держат') + 1.5, 0), ph(9999, 0),
];
// трассеры с Синявинских высот
export const TRACER_TL: {t: number; f: number}[] = [ph(0, 0), ph(tw('простреливается') - 0.2, 0), ph(tw('простреливается'), 1), ph(tw('могут', 0, 'e') + 0.4, 1), ph(tw('В апреле'), 0), ph(9999, 0)];
export const FIN_T = tw('Два километра', 1);
export const FIN2_T = tw('земли которые');
export const FIN3_T = tw('не отдали');

// подписи на карте (постоянного размера)
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number}[] = [
  {t: 'ЛАДОЖСКОЕ ОЗЕРО', at: [31.35, 60.15], z: [0, 99], sz: 24}, {t: 'ФИНСКИЙ ЗАЛИВ', at: [29.0, 60.05], z: [0, 99], sz: 22},
  {t: 'НЕВА', at: [30.937, 59.858], z: [0, 99], sz: 18}, {t: 'СИНЯВИНСКИЕ ВЫСОТЫ', at: [31.07, 59.815], z: [0, 99], sz: 16},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
const RED = '#FF5A4D';
const W_ = '#FFFFFF';
const ICE = '#9FD8FF';
const CALLS_RAW: Call[] = [
  // ── хук ──
  {k: 'counter', from: tw('Два') - 0.1, to: tw('и несколько') - 0.1, n: 2, text: 'КИЛОМЕТРА ВДОЛЬ НЕВЫ', y: 560},
  {k: 'stamp', from: tw('и несколько'), to: tw('Клочок') - 0.1, text: 'ДО 800 М В ГЛУБИНУ', y: 640, rot: -3, color: C.accent},
  {k: 'stamp', from: tw('десятками'), to: tw('Как') - 0.1, text: 'ДЕСЯТКИ ТЫСЯЧ ЖИЗНЕЙ', y: 1040, rot: 3, color: RED},
  {k: 'stamp', from: tw('Как'), to: T_RW - 0.2, text: 'САМОЕ СТРАШНОЕ МЕСТО?', y: 1050, rot: -3, color: W_},
  // ── сентябрь 1941 ──
  {k: 'stamp', from: tw('Кольцо блокады'), to: tw('Чтобы') - 0.1, text: 'КОЛЬЦО ЗАМКНУТО', y: 640, rot: 3, color: RED},
  {k: 'stamp', from: tw('перейти'), to: tw('навстречу') - 0.1, text: 'ПЕРЕЙТИ НЕВУ', y: 640, rot: -3, color: ICE},
  {k: 'counter', from: tw('меньше') - 0.1, to: tw('В ночь') - 0.1, n: 20, text: 'КМ ДО СВОИХ', y: 560, pre: '< '},
  {k: 'stamp', from: tw('Так появляется'), to: tw('Каждую') - 0.1, text: 'НЕВСКИЙ ПЯТАЧОК', y: 640, rot: -3, color: C.accent, size: 76},
  // ── переправа ──
  {k: 'stamp', from: tw('не доплывают'), to: tw('А на самом') - 0.1, text: 'МНОГИЕ НЕ ДОПЛЫВАЮТ', y: 1040, rot: 3, color: RED},
  {k: 'stamp', from: tw('простреливается') - 0.2, to: tw('Бойцы держатся') - 0.1, text: 'ВСЁ ПРОСТРЕЛИВАЕТСЯ', y: 640, rot: -3, color: RED},
  {k: 'stamp', from: tw('держатся'), to: tw('Атакуют') - 0.1, text: 'МЕСЯЦАМИ ПОД ОГНЁМ', y: 640, rot: 3, color: W_},
  {k: 'stamp', from: tw('но продвинуться'), to: tw('В апреле') - 0.1, text: 'ПРОДВИНУТЬСЯ НЕ ВЫШЛО', y: 1040, rot: -3, color: C.accent, size: 56},
  {k: 'stamp', from: tw('гибнет') - 0.3, to: tw('Осенью') - 0.1, text: 'ПЛАЦДАРМ ПОТЕРЯН', y: 640, rot: 3, color: RED},
  {k: 'counter', from: tw('около') - 0.1, to: tw('Земля') - 0.1, n: 10, text: 'ДНЕЙ — ВТОРОЙ ПЯТАЧОК', y: 560, pre: '≈ '},
  {k: 'stamp', from: tw('перекопана'), to: tw('после') - 0.4, text: 'ПЕРЕКОПАН СНАРЯДАМИ', y: 640, rot: -3, color: C.accent},
  // ── потери ──
  {k: 'stamp', from: tw('точно неизвестно'), to: tw('Оценки') - 0.1, text: 'ТОЧНЫХ ДАННЫХ НЕТ', y: 640, rot: 3, color: W_},
  {k: 'stamp', from: tw('Оценки'), to: tw('Январь') - 0.1, text: 'ОТ 50 000 ДО 200 000', y: 640, rot: -3, color: RED, size: 64},
  // ── «Искра» ──
  {k: 'stamp', from: tw('прорывают'), to: tw('Пятачок все') - 0.1, text: 'КОЛЬЦО ПРОРВАНО', y: 640, rot: 3, color: C.accent},
  {k: 'stamp', from: tw('держал'), to: tw('Сегодня') - 0.1, text: 'ОТТЯГИВАЛ НЕМЕЦКИЕ СИЛЫ', y: 640, rot: -3, color: W_, size: 56},
];

// ── стрелки ──
export type Path = {fire?: boolean; from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string};
const GRY = '#9AA3B5';
const END = LAST_E + 6;
export const PATHS: Path[] = [
  {from: tw('перейти') - 0.2, to: tw('В ночь') + 0.3, pts: AR_CROSS, color: RED, dur: 1.4, arrow: true, w: 10},
  {from: tw('навстречу') - 0.1, to: tw('В ночь') + 0.3, pts: AR_54, color: RED, dur: 1.4, arrow: true, w: 10},
  {from: tw('Атакуют'), to: tw('могут', 0, 'e') + 0.3, pts: AR_SIN, color: RED, dur: 1.2, arrow: true, w: 9},
  {from: tw('Атакуют') + 1.4, to: tw('могут', 0, 'e') + 0.3, pts: AR_SIN.slice(0, 2), color: RED, dur: 0.6, arrow: true, w: 9},
  {from: tw('Кольцо прорывают') - 0.1, to: tw('держал') + 0.4, pts: AR_ISKRA_W, color: RED, dur: 1.4, arrow: true, w: 10},
  {from: tw('прорывают') + 0.1, to: tw('держал') + 0.4, pts: AR_ISKRA_E, color: RED, dur: 1.4, arrow: true, w: 10},
  {from: tw('держал'), to: tw('Сегодня') + 0.2, pts: AR_GER1, color: GRY, dur: 1.2, arrow: true, w: 9},
  {from: tw('держал') + 0.2, to: tw('Сегодня') + 0.2, pts: AR_GER2, color: GRY, dur: 1.2, arrow: true, w: 9},
  {from: tw('держал') + 0.4, to: tw('Сегодня') + 0.2, pts: AR_GER3, color: GRY, dur: 1.2, arrow: true, w: 9},
];
export const RINGS: {from: number; to: number; at: LL; km: number; color: string}[] = [];
export const POLYS: {from: number; to: number; pts: LL[]; color: string}[] = [];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'};
const WH = '#FFFFFF', AMB = '#FFC531';
export const MARKERS: Marker[] = [
  {from: tw('Как') + 1.2, to: T_RW + 0.3, at: PYAT_C, label: 'НЕВСКИЙ ПЯТАЧОК', color: AMB, side: 'right'},
  {from: T_RW + 0.6, to: tw('В ночь') + 0.6, at: CITY.leningrad, label: 'ЛЕНИНГРАД', color: WH, side: 'left'},
  {from: tw('Кольцо блокады'), to: tw('В ночь') + 0.6, at: CITY.shlis, label: 'ШЛИССЕЛЬБУРГ', color: RED, side: 'right'},
  {from: tw('армии'), to: tw('В ночь') + 0.6, at: CITY.army54, label: '54-Я АРМИЯ', color: WH, side: 'left'},
  {from: tw('Московской') - 0.2, to: tw('Каждую') + 0.4, at: CITY.mdub, label: 'МОСКОВСКАЯ ДУБРОВКА', color: WH, side: 'right'},
  {from: tw('Синявино') - 0.3, to: tw('В апреле') + 0.3, at: CITY.sinyavino, label: 'СИНЯВИНО', color: RED, side: 'right'},
  {from: tw('Январь') + 0.8, to: tw('Сегодня') + 0.3, at: CITY.shlis, label: 'ШЛИССЕЛЬБУРГ', color: WH, side: 'right'},
  {from: tw('Январь') + 0.8, to: tw('Сегодня') + 0.3, at: PYAT_C, label: 'ПЯТАЧОК', color: AMB, side: 'left'},
  {from: tw('Рубежный') - 0.3, to: END, at: CITY.stone, label: 'РУБЕЖНЫЙ КАМЕНЬ', color: AMB, side: 'right'},
];
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: tw('Клочок'), to: tw('Как') - 0.15, img: 'neva', cap: 'НЕВА У ДУБРОВКИ', rot: -1.3},
  {from: tw('подкрепления') - 0.2, to: tw('плотах') + 0.6, img: 'boats', cap: 'ПЕРЕПРАВА ЧЕРЕЗ НЕВУ', rot: 1.2},
  {from: tw('а зимой'), to: tw('Под огнем') - 0.15, img: 'ice', cap: 'ПО ЛЬДУ НЕВЫ · ЗИМА 1941–42', rot: -1.2},
  {from: tw('Под огнем'), to: tw('А на самом') - 0.15, img: 'artillery', cap: 'ПОД ОГНЁМ АРТИЛЛЕРИИ', rot: 1.2},
  {from: tw('Атакуют'), to: tw('В апреле') - 0.15, img: 'attack', cap: 'АТАКА С ПЯТАЧКА', rot: -1.2},
  {from: tw('после') - 0.3, to: tw('Сколько') - 0.15, img: 'land', cap: 'ЗЕМЛЯ ПЯТАЧКА', rot: 1.3},
  {from: tw('течению'), to: tw('держал') - 0.15, img: 'meet', cap: 'ПРОРЫВ БЛОКАДЫ · ЯНВАРЬ 1943', rot: -1.2},
  {from: tw('Рубежный') - 0.3, to: FIN_T - 0.15, img: 'stone', cap: 'РУБЕЖНЫЙ КАМЕНЬ', rot: 1.2},
];
export const PLATES: Plate[] = PLATES_RAW.map((p, i, a) => (i < a.length - 1 ? {...p, to: Math.min(p.to, a[i + 1].from - 0.15)} : p));

// выноски, которые по времени и месту пересекаются с фото-плашкой (y 440–980), уезжают под плашку
const CALL_H = (c: Call) => (c.k === 'counter' ? 260 : c.k === 'stamp' ? 180 : 170);
export const CALLS: Call[] = CALLS_RAW.map(c => {
  const y0 = (c as any).y ?? (c.k === 'card' ? 560 : c.k === 'stamp' ? 640 : 560);
  const hit = PLATES.some(p => Math.min(p.to, c.to) - Math.max(p.from, c.from) > 0.05 && y0 < 915 && y0 + CALL_H(c) > 440);
  return hit ? ({...c, y: c.k === 'counter' ? 920 : 940} as Call) : c;
});

// пока на экране фото-плашка, камера сдвигается: действие карты уходит в свободную полосу под субтитрами (px, плавная огибающая).
// Плашки ближе 5.5 с друг к другу сливаются в один интервал — карта не «качается» вверх-вниз между ними.
const SHIFT_IV: {from: number; to: number; k: number}[] = (() => {
  const iv: {from: number; to: number; k: number}[] = [];
  [...PLATES].sort((a, b) => a.from - b.from).forEach(p => {
    const k = p.shift ?? 260, last = iv[iv.length - 1];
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
