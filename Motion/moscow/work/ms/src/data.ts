import {C} from './theme';
import words from './audio-words.json';
import {
  project, CITY, MAP_W, LL, KREMLIN,
  TYPH_N, TYPH_S, TYPH_BRY, TYPH_KAL, TYPH_MOS, TYPH_TUL, TO_KUYB, TO_FRONT, NOV_N, NOV_C, NOV_S, RES1, RES2, RES3, KHIMKI_RULER,
  CO_KAL, CO_KLIN, CO_VOL, CO_TULA, CO_KAL2, MOZH,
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
const HOOKV: LL = [37.35, 55.85];   // Химки и Кремль
const OVR: LL = [36.0, 55.1];       // обзор: Смоленск — Москва — Брянск
const VYA: LL = [34.3, 54.7];       // Вязьма и Брянск
const MOSV: LL = [37.2, 55.5];      // оборона Москвы
const MOZ: LL = [36.4, 55.4];       // Можайская линия
const EAST: LL = [40.5, 55.4];      // восток (Куйбышев)
const PAR: LL = [37.62, 55.75];     // Красная площадь
const OFF: LL = [37.1, 55.4];       // второй штурм
const SIB: LL = [41.0, 55.5];       // резервы с востока
const CNT: LL = [37.0, 55.5];       // контрнаступление
const KLN: LL = [36.8, 56.1];       // Клин, Солнечногорск
const TUL: LL = [37.4, 54.5];       // Тула, Калуга
const FINV: LL = [36.8, 54.7];      // финал: общий план

const CAM_RAW: Cam[] = [
  {t: 0, at: HOOKV, z: 6.0}, {t: tw('Офицеры'), at: HOOKV, z: 6.8},
  {t: tw('Но через пять') + 0.5, at: [36.8, 55.4], z: 2.2}, {t: tw('Как проиграть', 0, 'e') + 0.9, at: [36.8, 55.4], z: 2.35},
  {t: tw('Всё начинается') + 1.2, at: OVR, z: 2.15}, {t: tw('больше миллиона') + 2.6, at: OVR, z: 2.3},
  {t: tw('В котлах') + 0.8, at: VYA, z: 3.0}, {t: tw('Дорога на Москву') + 2.0, at: VYA, z: 3.2},
  {t: tw('Но немцы') + 1.0, at: MOSV, z: 2.7},
  {t: tw('Оборону Москвы') + 0.4, at: MOZ, z: 3.6}, {t: tw('три оборонительных') + 2.4, at: MOZ, z: 3.8},
  {t: tw('Пятнадцатого октября') + 1.0, at: EAST, z: 2.7}, {t: tw('Но сам') + 0.2, at: EAST, z: 2.75},
  {t: tw('седьмого ноября') + 0.6, at: PAR, z: 8.0}, {t: tw('уходят') + 0.2, at: PAR, z: 7.0},
  {t: tw('Пятнадцатого ноября') + 0.8, at: OFF, z: 3.3}, {t: tw('Но у немцев') + 0.5, at: OFF, z: 3.5},
  {t: tw('И у Москвы') + 0.8, at: SIB, z: 2.3}, {t: tw('Что остановило вермахт') - 1.2, at: SIB, z: 2.35},
  {t: tw('Пятого декабря') + 0.6, at: CNT, z: 3.3},
  {t: tw('Двенадцатого') + 0.3, at: KLN, z: 4.5}, {t: tw('шестнадцатого') - 0.2, at: KLN, z: 4.7},
  {t: tw('шестнадцатого') + 1.6, at: TUL, z: 4.0},
  {t: tw('Немцев отбрасывают') + 0.5, at: CNT, z: 2.45},
  {t: tw('Девятнадцатого декабря') + 1.0, at: FINV, z: 1.85}, {t: LAST_E + 6, at: FINV, z: 1.95},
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

// ── календарь: время ролика → дата (ДЕНЬ 1 = 2 октября 1941) ──
const D = (m: number, d: number, y = 1941) => Date.UTC(y, m - 1, d) / 86400000;
const START = D(10, 2);
const T_RW = tw('Всё начинается');
const ANCH: [number, number][] = [
  [0, D(12, 2)], [tw('Но через пять') - 0.1, D(12, 2)], [tw('Но через пять') + 2.4, D(1, 7, 1942)], [T_RW - 0.4, D(1, 7, 1942)],
  [T_RW + 0.5, D(10, 2)], [tw('больше миллиона') + 2.5, D(10, 2)], [tw('В котлах') + 3.0, D(10, 8)],
  [tw('Но немцы') + 0.5, D(10, 7)], [tw('Седьмого октября') + 0.3, D(10, 7)], [tw('Оборону Москвы') + 0.6, D(10, 10)],
  [tw('Пятнадцатого октября') + 0.2, D(10, 15)], [tw('Но сам') + 1.5, D(10, 17)],
  [tw('седьмого ноября') + 0.1, D(11, 7)], [tw('уходят') + 2.5, D(11, 7)],
  [tw('Пятнадцатого ноября') + 0.1, D(11, 15)], [tw('Но у немцев') + 2.5, D(11, 28)],
  [tw('И у Москвы') + 1.5, D(12, 2)], [tw('Что остановило вермахт') + 3.5, D(12, 2)],
  [tw('Пятого декабря') + 0.1, D(12, 5)], [tw('Двенадцатого') + 0.1, D(12, 12)], [tw('пятнадцатого клин') + 0.1, D(12, 15)], [tw('шестнадцатого') + 0.1, D(12, 16)],
  [tw('Девятнадцатого декабря') + 0.1, D(12, 19)], [tw('Что остановило немцев') + 0.2, D(12, 19)], [999, D(12, 19)],
];
const MONTHS = ['ЯНВАРЯ', 'ФЕВРАЛЯ', 'МАРТА', 'АПРЕЛЯ', 'МАЯ', 'ИЮНЯ', 'ИЮЛЯ', 'АВГУСТА', 'СЕНТЯБРЯ', 'ОКТЯБРЯ', 'НОЯБРЯ', 'ДЕКАБРЯ'];
export function dateAt(t: number) {
  let v = ANCH[ANCH.length - 1][1];
  for (let i = 0; i < ANCH.length - 1; i++) {
    const [t0, d0] = ANCH[i], [t1, d1] = ANCH[i + 1];
    if (t >= t0 && t < t1) { v = d0 + (d1 - d0) * (t - t0) / (t1 - t0); break; }
    if (t < ANCH[0][0]) v = ANCH[0][1];
  }
  const day = Math.floor(v + 1e-6), dt = new Date(day * 86400000);
  const n = day - START + 1;
  return {text: `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`, year: String(dt.getUTCFullYear()), n};
}

// ── фронт: фазы 0..5 (2 окт · 20 окт · 15 ноя · 5 дек · 20 дек · 7 янв) ──
const ph = (t: number, f: number) => ({t, f});
export const FRONT_TL: {t: number; f: number}[] = [
  ph(0, 3), ph(tw('Но через пять') + 0.2, 3), ph(tw('Но через пять') + 2.6, 5), ph(T_RW - 0.5, 5), ph(T_RW + 0.5, 0),
  ph(tw('В котлах') + 1.0, 0), ph(tw('Оборону Москвы') + 1.0, 1), ph(tw('Пятнадцатого ноября') + 0.5, 2),
  ph(tw('Но у немцев') + 0.5, 2), ph(tw('И у Москвы') + 1.5, 3), ph(tw('Пятого декабря') - 0.2, 3),
  ph(tw('Двенадцатого') + 2.0, 4), ph(tw('шестнадцатого') + 2.0, 4), ph(tw('Мечте') + 0.3, 5), ph(9999, 5),
];
export const FIN_ANS = ['ЗИМА И РАСПУТИЦА', 'РЕЗЕРВЫ И ОБОРОНА'];
// финал: заголовок вопроса и кнопки появляются раньше, чем диктор задаёт вопрос
export const Q_T = tw('Что остановило немцев');
export const FIN_T = Math.min(Q_T - 4.6, tw('Девятнадцатого декабря') + 1.2);
export const BTN1_T = Math.min(Q_T - 3.4, FIN_T + 1.0);
export const BTN2_T = Math.min(Q_T - 2.2, FIN_T + 2.0);
// значок канала и призыв подписаться
export const BADGE_T = tw('Подписывайся') - 0.3;   // значок канала — перед призывом диктора
export const CTA_T = tw('Подписывайся') - 0.1;
// на момент «флешфорварда» в хуке
export const FLASH = {from: tw('Но через пять'), to: T_RW - 0.2};
export const MAXLINE_T = tw('Пятого декабря') + 1.0;   // с этого момента показывается линия максимального продвижения

// подписи на карте; z = диапазон масштабов камеры, где подпись видна
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number}[] = [
  {t: 'МОСКВА', at: [37.62, 55.58], z: [1.2, 3.2], sz: 26}, {t: 'БЕЛОРУССИЯ', at: [29.8, 53.9], z: [1, 2.8]}, {t: 'УКРАИНА', at: [32.2, 50.9], z: [1, 2.8]},
  {t: 'СССР', at: [41.5, 53.3], z: [1, 2.8], sz: 30}, {t: 'ЗАНЯТО ВЕРМАХТОМ', at: [29.6, 57.2], z: [1, 2.6], sz: 24},
  {t: 'ВОЛГА', at: [39.2, 57.0], z: [1.3, 3.6], sz: 18}, {t: 'ОКА', at: [39.6, 54.55], z: [1.6, 4.5], sz: 18},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
const RED = '#FF5A4D';
const W_ = '#FFFFFF';
// ── подписи на экране, привязаны к словам: [от слова, длительность] ──
const CALLS_RAW: Call[] = [
  // ── хук ──
  {k: 'counter', from: tw('в тридцати'), to: tw('Офицеры') + 0.1, n: 30, text: 'КМ ДО КРЕМЛЯ', y: 560},
  {k: 'stamp', from: tw('Офицеры') + 0.1, to: tw('Но через пять') + 0.1, text: 'МОСКВА — В БИНОКЛЬ', y: 1050, rot: -4, color: RED},
  {k: 'stamp', from: tw('Но через пять') + 0.3, to: tw('Но через пять') + 3.3, text: 'ОТБРОСЯТ НА 100–250 КМ', y: 640, rot: 3, color: C.accent},
  {k: 'stamp', from: tw('Как проиграть') + 0.1, to: T_RW - 0.2, text: 'ПРОИГРАТЬ У САМОЙ ЦЕЛИ?', y: 1050, rot: -3, color: W_},
  // ── «Тайфун» ──
  {k: 'stamp', from: T_RW + 0.2, to: Math.min(tw('Тайфун') + 1.4, tw('больше миллиона') - 0.25), text: '2 ОКТЯБРЯ · «ТАЙФУН»', y: 1050, rot: -4, color: RED},
  {k: 'counter', from: tw('больше миллиона') - 0.1, to: tw('В котлах') - 0.1, n: 1000000, text: 'СОЛДАТ У ГЕРМАНИИ', y: 560, pre: '>'},
  {k: 'stamp', from: tw('В котлах') - 0.1, to: tw('полумиллиона') - 0.4, text: 'КОТЛЫ: ВЯЗЬМА И БРЯНСК', y: 1050, rot: 3, color: C.accent},
  {k: 'counter', from: tw('полумиллиона') - 0.3, to: tw('Дорога на Москву') - 0.1, n: 500000, text: 'В ПЛЕНУ', y: 560, pre: '>'},
  {k: 'stamp', from: tw('Дорога на Москву') - 0.1, to: tw('Но немцы') - 0.1, text: 'ДОРОГА НА МОСКВУ ОТКРЫТА', y: 640, rot: -3, color: RED},
  // ── распутица, Жуков, паника, парад ──
  {k: 'stamp', from: tw('Но немцы'), to: tw('Седьмого октября'), text: 'НО НЕМЦЫ ВЯЗНУТ', y: 640, rot: 4, color: W_},
  {k: 'stamp', from: tw('Седьмого октября') + 0.1, to: tw('Оборону Москвы') - 0.1, text: '7 ОКТЯБРЯ · ПЕРВЫЙ СНЕГ', y: 1050, rot: -3, color: W_},
  {k: 'card', from: tw('Оборону Москвы'), to: tw('три оборонительных') - 0.1, who: 'Ж', name: 'Г. ЖУКОВ', text: 'ОБОРОНА МОСКВЫ · 10 ОКТЯБРЯ', y: 1040},
  {k: 'counter', from: tw('три оборонительных') - 0.1, to: tw('Пятнадцатого октября') - 0.2, n: 3, text: 'ОБОРОНИТЕЛЬНЫХ РУБЕЖА', y: 560},
  {k: 'stamp', from: tw('Пятнадцатого октября') + 0.1, to: tw('Куйбышев', 0, 'e') + 0.5, text: 'ПРАВИТЕЛЬСТВО — В КУЙБЫШЕВ', y: 1050, rot: -3, color: C.accent},
  {k: 'stamp', from: tw('паника') - 0.1, to: tw('Но сам') - 0.1, text: 'ПАНИКА В МОСКВЕ', y: 640, rot: 3, color: RED},
  {k: 'stamp', from: tw('Но сам'), to: tw('седьмого ноября') - 0.2, text: 'СТАЛИН ОСТАЁТСЯ', y: 640, rot: -4, color: W_},
  {k: 'stamp', from: tw('седьмого ноября'), to: tw('уходят') - 0.1, text: '7 НОЯБРЯ · ПАРАД', y: 640, rot: 3, color: C.accent},
  {k: 'stamp', from: tw('уходят'), to: tw('Пятнадцатого ноября') - 0.1, text: 'С ПАРАДА — НА ФРОНТ', y: 1050, rot: -3, color: RED},
  // ── второй штурм: цена обороны, мороз ──
  {k: 'stamp', from: tw('Пятнадцатого ноября'), to: tw('держится') - 0.1, text: '15 НОЯБРЯ · ВТОРОЙ ШТУРМ', y: 640, rot: -3, color: RED},
  {k: 'counter', from: tw('шестисот') - 0.2, to: tw('по сто') - 0.1, n: 600000, text: 'ПОТЕРЬ В ОБОРОНЕ', y: 560, pre: '>'},
  {k: 'stamp', from: tw('по сто') - 0.1, to: tw('Но у немцев') - 0.1, text: 'В ПОЛКАХ — 150–200 БОЙЦОВ', y: 1050, rot: 3, color: W_},
  {k: 'counter', from: tw('Но у немцев') + 0.5, to: tw('И у Москвы') - 0.1, n: -30, text: 'МОРОЗ · БЕЗ ЗИМНЕЙ ОДЕЖДЫ', y: 560, suf: '°'},
  // ── резервы, анонс ──
  {k: 'stamp', from: tw('резервы') - 0.3, to: tw('Сталин снимает') - 0.1, text: 'У МОСКВЫ — РЕЗЕРВЫ', y: 640, rot: -3, color: C.accent},
  {k: 'counter', from: tw('восемнадцати') - 0.2, to: tw('разведка докладывает') - 0.1, n: 18, text: 'ДИВИЗИЙ С ВОСТОКА', y: 560, pre: '>'},
  {k: 'stamp', from: tw('Что остановило вермахт'), to: tw('Ответ в самом конце') - 0.1, text: 'ЗИМА ИЛИ КРАСНАЯ АРМИЯ?', y: 640, rot: 3, color: W_},
  {k: 'stamp', from: tw('Ответ в самом конце'), to: tw('Пятого декабря') - 0.1, text: 'ОТВЕТ — В САМОМ КОНЦЕ', y: 1050, rot: -4, color: C.accent},
  // ── контрнаступление ──
  {k: 'stamp', from: tw('Пятого декабря'), to: tw('Двенадцатого') - 0.1, text: '5 ДЕКАБРЯ · КОНТРНАСТУПЛЕНИЕ', y: 640, rot: -3, color: C.accent, size: 62},
  {k: 'stamp', from: tw('Немцев отбрасывают'), to: tw('Девятнадцатого декабря') - 0.1, text: 'ОТБРОШЕНЫ НА 100–250 КМ', y: 640, rot: 3, color: RED},
];

// ── стрелки, маршруты, зоны ──
export type Path = {fire?: boolean; from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string};
const AMB = '#FFC531', WHT = '#E9ECF2', GRY = '#9AA3B5', GRN = '#C9D4EE';
export const PATHS: Path[] = [
  // хук: 30 км
  {from: tw('в тридцати'), to: tw('Но через пять') + 0.1, pts: KHIMKI_RULER, color: AMB, dur: 1.3, w: 5},
  // «Тайфун»: клещи на Вязьму, прорыв на Брянск и Калинин
  {from: T_RW + 0.6, to: tw('Но немцы'), pts: TYPH_N, color: GRY, dur: 2.2, arrow: true, w: 8},
  {from: T_RW + 0.8, to: tw('Но немцы'), pts: TYPH_S, color: GRY, dur: 2.2, arrow: true, w: 8},
  {from: T_RW + 1.0, to: tw('Но немцы'), pts: TYPH_BRY, color: GRY, dur: 2.4, arrow: true, w: 8},
  {from: tw('Дорога на Москву') - 0.6, to: tw('Но немцы'), pts: TYPH_MOS, color: GRY, dur: 2.2, arrow: true, w: 9},
  {from: tw('Дорога на Москву') - 0.4, to: tw('Но немцы'), pts: TYPH_KAL, color: GRY, dur: 2.0, arrow: true, w: 8},
  {from: tw('Дорога на Москву') - 0.2, to: tw('Но немцы'), pts: TYPH_TUL, color: GRY, dur: 2.0, arrow: true, w: 8},
  // правительство — в Куйбышев; парад — на фронт
  {from: tw('Пятнадцатого октября') + 0.4, to: tw('Но сам') + 0.2, pts: TO_KUYB, color: AMB, dur: 2.2, arrow: true, w: 8},
  {from: tw('уходят'), to: tw('Пятнадцатого ноября') - 0.1, pts: TO_FRONT, color: RED, dur: 1.6, arrow: true, w: 9},
  // второй штурм 15 ноября: клещи с севера и юга
  {from: tw('Пятнадцатого ноября') + 0.3, to: tw('Но у немцев') + 1.0, pts: NOV_N, color: GRY, dur: 2.2, arrow: true, w: 8},
  {from: tw('Пятнадцатого ноября') + 0.5, to: tw('Но у немцев') + 1.0, pts: NOV_C, color: GRY, dur: 2.2, arrow: true, w: 8},
  {from: tw('Пятнадцатого ноября') + 0.7, to: tw('Но у немцев') + 1.0, pts: NOV_S, color: GRY, dur: 2.2, arrow: true, w: 8},
  // резервы с востока
  {from: tw('Сталин снимает'), to: tw('Что остановило вермахт') + 0.6, pts: RES1, color: RED, dur: 2.6, arrow: true, w: 9},
  {from: tw('Сталин снимает') + 0.25, to: tw('Что остановило вермахт') + 0.6, pts: RES2, color: RED, dur: 2.6, arrow: true, w: 9},
  {from: tw('Сталин снимает') + 0.5, to: tw('Что остановило вермахт') + 0.6, pts: RES3, color: RED, dur: 2.6, arrow: true, w: 9},
  // контрнаступление
  {from: tw('Пятого декабря') + 0.2, to: tw('Двенадцатого') + 2.5, pts: CO_KLIN, color: RED, dur: 2.4, arrow: true, w: 9},
  {from: tw('Пятого декабря') + 0.4, to: tw('Двенадцатого') + 2.5, pts: CO_KAL, color: RED, dur: 2.4, arrow: true, w: 9},
  {from: tw('Пятого декабря') + 0.6, to: tw('Двенадцатого') + 2.5, pts: CO_VOL, color: RED, dur: 2.2, arrow: true, w: 9},
  {from: tw('шестнадцатого') - 0.6, to: tw('Немцев отбрасывают') + 0.5, pts: CO_TULA, color: RED, dur: 1.8, arrow: true, w: 9},
  {from: tw('шестнадцатого') - 0.3, to: tw('Немцев отбрасывают') + 0.5, pts: CO_KAL2, color: RED, dur: 1.8, arrow: true, w: 9},
];
// кольца: 30 км вокруг Кремля, окружённые группировки
const AMB2 = '#FFC531';
export const RINGS: {from: number; to: number; at: LL; km: number; color: string}[] = [
  {from: 0.6, to: tw('Но через пять') + 0.1, at: KREMLIN, km: 30, color: AMB2},
  {from: tw('В котлах') + 0.1, to: tw('Но немцы') + 0.4, at: CITY.vyazma, km: 55, color: AMB2},
  {from: tw('В котлах') + 0.5, to: tw('Но немцы') + 0.4, at: [34.5, 53.3], km: 60, color: AMB2},
];
export const POLYS: {from: number; to: number; pts: LL[]; color: string}[] = [];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'};
const WH = '#FFFFFF';
export const MARKERS: Marker[] = [
  {from: tw('Химкам') - 0.3, to: tw('Но через пять') + 0.1, at: CITY.khimki, label: 'ХИМКИ', color: RED, side: 'left'},
  {from: tw('в тридцати'), to: tw('Но через пять') + 0.1, at: CITY.moscow, label: 'КРЕМЛЬ', color: WH, side: 'right'},
  {from: tw('В котлах') + 0.2, to: tw('Дорога на Москву'), at: CITY.vyazma, label: 'ВЯЗЬМА', color: WH},
  {from: tw('В котлах') + 0.8, to: tw('Дорога на Москву'), at: CITY.bryansk, label: 'БРЯНСК', color: WH},
  {from: tw('Оборону Москвы') + 0.4, to: tw('три оборонительных') + 2.8, at: [36.03, 55.62], label: 'МОЖАЙСКАЯ ЛИНИЯ', color: AMB, side: 'left'},
  {from: tw('седьмого ноября') + 0.1, to: tw('уходят') + 1.8, at: CITY.redsquare, label: 'КРАСНАЯ ПЛОЩАДЬ', color: WH},
  {from: tw('Двенадцатого') - 0.1, to: tw('пятнадцатого клин') - 0.1, at: CITY.solnechnogorsk, label: 'СОЛНЕЧНОГОРСК · 12 ДЕК', color: WH, side: 'right'},
  {from: tw('пятнадцатого клин') - 0.1, to: tw('шестнадцатого') + 0.1, at: CITY.klin, label: 'КЛИН · 15 ДЕК', color: WH, side: 'left'},
  {from: tw('шестнадцатого') + 0.1, to: tw('Немцев отбрасывают') + 0.4, at: CITY.tula, label: 'ТУЛА · 16 ДЕК', color: WH},
];
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: tw('Немецкая') - 0.1, to: tw('Немецкая') + 3.6, img: 'germans', cap: 'НЕМЕЦКИЕ ВОЙСКА ПОД МОСКВОЙ · ОСЕНЬ 1941', rot: -1.3, pos: '50% 55%'},
  {from: tw('Тайфун') - 0.3, to: tw('Тайфун') + 3.5, img: 'typhoon', cap: 'ОПЕРАЦИЯ «ТАЙФУН» · ОКТЯБРЬ 1941', rot: 1.2, pos: '50% 55%'},
  {from: tw('В котлах') + 0.4, to: tw('В котлах') + 4.4, img: 'vyazma', cap: 'ПЛЕННЫЕ КРАСНОАРМЕЙЦЫ · ОСЕНЬ 1941', rot: -1.2, pos: '50% 55%'},
  {from: tw('Седьмого октября') + 0.7, to: tw('Седьмого октября') + 4.4, img: 'mud', cap: 'РАСПУТИЦА · ОКТЯБРЬ 1941', rot: 1.3, pos: '50% 55%'},
  {from: tw('Жуков') - 0.2, to: tw('Жуков') + 3.6, img: 'zhukov', cap: 'Г. К. ЖУКОВ · 1941', rot: -1.2, fit: 'contain'},
  {from: tw('паника') + 0.3, to: tw('паника') + 4.0, img: 'hedgehogs', cap: 'ПРОТИВОТАНКОВЫЕ «ЕЖИ» НА УЛИЦЕ МОСКВЫ · 1941', rot: 1.2, pos: '50% 60%'},
  {from: tw('седьмого ноября') - 0.1, to: tw('седьмого ноября') + 4.0, img: 'parade', cap: 'ПАРАД НА КРАСНОЙ ПЛОЩАДИ · 7 НОЯБРЯ 1941', rot: -1.2, pos: '50% 55%'},
  {from: tw('Но у немцев') + 0.2, to: tw('Но у немцев') + 4.2, img: 'winter', cap: 'НЕМЕЦКИЕ СОЛДАТЫ ЗИМОЙ · ДЕКАБРЬ 1941', rot: 1.3, pos: '50% 55%'},
  {from: tw('Сталин снимает') - 0.1, to: tw('Сталин снимает') + 3.8, img: 'siberia', cap: 'СИБИРСКИЕ БОЙЦЫ ЕДУТ К МОСКВЕ · ОСЕНЬ 1941', rot: -1.3, pos: '50% 60%'},
  {from: tw('Двенадцатого') + 0.1, to: tw('Двенадцатого') + 3.9, img: 'klin', cap: 'ОСВОБОЖДЁННЫЙ КЛИН · ДЕКАБРЬ 1941', rot: 1.2, pos: '50% 55%'},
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
