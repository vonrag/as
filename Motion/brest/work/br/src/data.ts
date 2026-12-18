import {C} from './theme';
import words from './audio-words.json';
import {
  project, CITY, MAP_W, LL, FORT_C, EAST_FORT, TERESPOL_GATE, CHURCH, AR_W, AR_N, AR_S, AR_IN, WATER, AR_GUD, AR_HOTH, AR_SMOL1, AR_SMOL2, BOMB,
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
const FORT: LL = [23.6575, 52.0855];  // крепость: схема
const CIT: LL = [23.6555, 52.0832];   // цитадель
const EF: LL = [23.6660, 52.0895];    // Восточный форт
const BRG: LL = [23.80, 52.12];       // Брест и граница по Бугу
const OV: LL = [27.6, 53.45];         // общий план: Белоруссия до Смоленска
const FINV: LL = [26.2, 53.2];        // финал

const CAM_RAW: Cam[] = [
  {t: 0, at: FORT, z: 300}, {t: tw('Через месяц') - 0.2, at: FORT, z: 340},
  {t: tw('восток', 0, 'e'), at: OV, z: 1.15}, {t: tw('а в подвалах'), at: OV, z: 1.2},
  {t: tw('Как гарнизон') + 0.8, at: FORT, z: 45}, {t: tw('врага', 0, 'e'), at: FORT, z: 50},
  {t: tw('Двадцать второе') + 1.2, at: BRG, z: 14}, {t: tw('Артиллерия'), at: BRG, z: 16},
  {t: tw('В казармах') + 0.6, at: FORT, z: 220}, {t: tw('Штурмует') - 0.2, at: FORT, z: 240},
  {t: tw('Штурмует') + 1.0, at: FORT, z: 190}, {t: tw('Но цитадель') - 0.2, at: FORT, z: 200},
  {t: tw('Но цитадель') + 0.8, at: CIT, z: 520}, {t: tw('Оборону') - 0.2, at: CIT, z: 560},
  {t: tw('Оборону') + 0.9, at: FORT, z: 270}, {t: tw('Двадцать девятого') - 0.2, at: FORT, z: 290},
  {t: tw('Двадцать девятого') + 0.8, at: EF, z: 420}, {t: tw('Немецкая дивизия') - 0.2, at: EF, z: 440},
  {t: tw('Немецкая дивизия') + 0.9, at: FORT, z: 150}, {t: tw('А фронт') - 0.2, at: FORT, z: 130},
  {t: tw('Двадцать восьмого') + 0.6, at: OV, z: 1.15}, {t: tw('Но в подвалах') - 0.2, at: OV, z: 1.2},
  {t: tw('Раненого') + 0.8, at: EF, z: 380}, {t: tw('На стене') + 0.2, at: EF, z: 400},
  {t: tw('Долгие годы') + 1.0, at: FORT, z: 60}, {t: tw('Звание') + 0.2, at: FORT, z: 55},
  {t: tw('Крепость которую') + 1.2, at: FINV, z: 1.5}, {t: LAST_E + 6, at: FINV, z: 1.6},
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
export const T_RW = tw('Двадцать второе');
const ANCH: [number, number][] = [
  [0, D(6, 22)], [tw('Через месяц') - 0.1, D(6, 22)], [tw('восток', 0, 'e'), D(7, 23)], [T_RW - 0.3, D(7, 23)], [T_RW + 0.3, D(6, 22)],
  [tw('Оборону'), D(6, 22)], [tw('Двадцать девятого') - 0.3, D(6, 28)], [tw('Двадцать девятого') + 0.1, D(6, 29)], [tw('А фронт'), D(6, 30)],
  [tw('Двадцать восьмого') - 0.2, D(6, 30)], [tw('Двадцать восьмого') + 0.2, D(6, 28)], [tw('в середине'), D(6, 28)], [tw('Смоленском', 0, 'e'), D(7, 16)],
  [tw('Раненого'), D(7, 22)], [tw('двадцать третьего') + 0.3, D(7, 23)], [999, D(7, 23)],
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

// ── территория у немцев: фазы 0..2 (22 июня · 28–30 июня · середина июля) ──
const ph = (t: number, f: number) => ({t, f});
export const FRONT_TL: {t: number; f: number}[] = [
  ph(0, 2), ph(T_RW - 0.2, 2), ph(T_RW + 1.2, 0), ph(tw('Штурмует'), 0), ph(tw('Штурмует') + 2.0, 0.25),
  ph(tw('А фронт'), 0.25), ph(tw('пал Минск', 0, 'e') + 0.2, 1), ph(tw('в середине'), 1), ph(tw('Смоленском', 0, 'e') + 0.3, 2), ph(9999, 2),
];
// крепость в немецком тылу: «островок» (дыра в немецкой территории), радиус в единицах карты
export const HOLE_R = 2.2;
// финал без вопроса: «ПО ПЛАНУ — 8 ЧАСОВ» → «СРАЖАЛАСЬ МЕСЯЦ» → даты
export const FIN_T = tw('Крепость которую');
export const FIN2_T = tw('сражалась');
export const FIN3_T = tw('И первой');
export const PILL_END = tw('Долгие годы') - 0.2;

// подписи на карте; z = диапазон масштабов камеры, где подпись видна
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number}[] = [
  {t: 'БЕЛОРУССИЯ', at: [27.2, 53.0], z: [0.9, 3], sz: 26}, {t: 'ГЕНЕРАЛ-ГУБЕРНАТОРСТВО', at: [22.7, 51.3], z: [0.9, 3], sz: 18},
  {t: 'ПРИПЯТСКИЕ БОЛОТА', at: [27.4, 51.85], z: [0.9, 3], sz: 16}, {t: 'БУГ', at: [23.47, 52.35], z: [6, 40], sz: 16},
  {t: 'ЦИТАДЕЛЬ', at: [23.6553, 52.0826], z: [150, 2000], sz: 22}, {t: 'БУГ', at: [23.6385, 52.095], z: [90, 2000], sz: 16},
  {t: 'МУХАВЕЦ', at: [23.672, 52.0825], z: [90, 2000], sz: 15}, {t: 'КОБРИНСКОЕ УКРЕПЛЕНИЕ', at: [23.665, 52.0955], z: [90, 400], sz: 14},
  {t: 'ТЕРЕСПОЛЬ', at: [23.625, 52.077], z: [60, 400], sz: 14}, {t: 'ГОРОД БРЕСТ', at: [23.69, 52.10], z: [30, 120], sz: 16},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
const RED = '#FF5A4D';
const W_ = '#FFFFFF';
// ── подписи на экране, привязаны к словам ──
const CALLS_RAW: Call[] = [
  // ── хук ──
  {k: 'counter', from: tw('Восемь'), to: tw('Через месяц') - 0.1, n: 8, text: 'ЧАСОВ НА ШТУРМ — ПО ПЛАНУ', y: 560},
  {k: 'counter', from: tw('шестьсот'), to: tw('а в подвалах') - 0.1, n: 600, text: 'КМ — ФРОНТ УШЁЛ НА ВОСТОК', y: 560},
  {k: 'stamp', from: tw('а в подвалах'), to: tw('Как гарнизон') - 0.1, text: 'КРЕПОСТЬ ЕЩЁ СТРЕЛЯЕТ', y: 640, rot: -3, color: RED},
  {k: 'stamp', from: tw('Как гарнизон'), to: T_RW - 0.2, text: 'КАК ОНИ ДЕРЖАЛИСЬ?', y: 1050, rot: 3, color: W_},
  // ── 22 июня ──
  {k: 'stamp', from: tw('четыре пятнадцать'), to: tw('Артиллерия') - 0.1, text: '4:15 · ВОЙНА', y: 640, rot: -3, color: RED},
  {k: 'stamp', from: tw('новой границе') - 0.2, to: tw('В казармах') - 0.1, text: 'ГРАНИЦА — ПО БУГУ', y: 1050, rot: 3, color: C.accent},
  {k: 'counter', from: tw('около семи'), to: tw('и около трехсот') - 0.1, n: 7000, text: 'БОЙЦОВ В КРЕПОСТИ', y: 560, plus: true},
  {k: 'counter', from: tw('и около трехсот'), to: tw('Многие') - 0.1, n: 300, text: 'СЕМЕЙ КОМАНДИРОВ', y: 560, plus: true},
  {k: 'stamp', from: tw('ворота под'), to: tw('Штурмует') - 0.1, text: 'ВОРОТА ПОД ОГНЁМ', y: 1050, rot: -3, color: RED},
  {k: 'counter', from: tw('семнадцати'), to: tw('Но цитадель') - 0.1, n: 17000, text: '45-Я ПЕХОТНАЯ ДИВИЗИЯ', y: 560, plus: true},
  // ── цитадель ──
  {k: 'stamp', from: tw('встречает'), to: tw('Немцы прорываются') - 0.1, text: 'ШТУРМ ОТБИТ', y: 1050, rot: 3, color: C.accent},
  {k: 'stamp', from: tw('сами оказываются'), to: tw('Оборону') - 0.1, text: 'НЕМЦЫ В ОКРУЖЕНИИ', y: 1050, rot: -3, color: RED},
  {k: 'stamp', from: tw('Связи'), to: tw('Воды') - 0.1, text: 'НЕТ СВЯЗИ', y: 1050, rot: 3, color: W_},
  {k: 'stamp', from: tw('Воды'), to: tw('Двадцать девятого') - 0.1, text: 'НЕТ ВОДЫ', y: 1050, rot: -3, color: '#9FD8FF'},
  // ── 29 июня ──
  {k: 'counter', from: tw('весом'), to: tw('К концу') - 0.1, n: 1800, text: 'КГ — БОМБА НА ВОСТОЧНЫЙ ФОРТ', y: 560},
  {k: 'stamp', from: tw('К концу'), to: tw('Немецкая дивизия') - 0.1, text: 'ОБОРОНА СЛОМЛЕНА', y: 1050, rot: 3, color: RED},
  {k: 'counter', from: tw('Немецкая дивизия'), to: tw('и около тысячи') - 0.1, n: 482, text: 'УБИТЫХ · 45-Я ДИВИЗИЯ', y: 560},
  {k: 'counter', from: tw('и около тысячи'), to: tw('А фронт') - 0.1, n: 1000, text: 'РАНЕНЫХ · 45-Я ДИВИЗИЯ', y: 560, plus: true},
  // ── фронт далеко ──
  {k: 'stamp', from: tw('пал Минск'), to: tw('в середине') - 0.1, text: '28 ИЮНЯ · МИНСК ПАЛ', y: 1050, rot: -3, color: RED},
  {k: 'stamp', from: tw('в середине'), to: tw('Но в подвалах') - 0.1, text: 'ИЮЛЬ · НЕМЦЫ ПОД СМОЛЕНСКОМ', y: 1050, rot: 3, color: RED},
  {k: 'stamp', from: tw('Но в подвалах'), to: tw('Раненого') - 0.1, text: 'КРЕПОСТЬ ДЕРЖИТСЯ', y: 1050, rot: -3, color: C.accent},
  {k: 'stamp', from: tw('двадцать третьего'), to: tw('На стене') - 0.1, text: '23 ИЮЛЯ · ГАВРИЛОВ В ПЛЕНУ', y: 1050, rot: 3, color: W_},
  // ── память ──
  {k: 'stamp', from: tw('многие из'), to: tw('Звание') - 0.1, text: 'ПРОШЛИ ПЛЕН', y: 1050, rot: -3, color: W_},
  {k: 'stamp', from: tw('Брест получил'), to: FIN_T - 0.1, text: '1965 · КРЕПОСТЬ-ГЕРОЙ', y: 1050, rot: 3, color: C.accent},
];

// ── стрелки, маршруты, зоны ──
export type Path = {fire?: boolean; from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string};
const AMB = '#FFC531', GRY = '#9AA3B5', ICE = '#9FD8FF';
const FIRE_BUG: LL[] = [[23.60, 52.24], [23.62, 52.17], [23.64, 52.11], [23.655, 52.06], [23.68, 51.99], [23.72, 51.92]];
const FIRE_CIT: LL[] = [[23.6513, 52.0834], [23.6535, 52.0851], [23.6575, 52.0852], [23.6593, 52.0832], [23.6575, 52.0812], [23.6535, 52.0813], [23.6513, 52.0832]];
export const PATHS: Path[] = [
  {fire: true, from: tw('Артиллерия'), to: tw('В казармах') + 0.3, pts: FIRE_BUG, color: RED, dur: 1.8},
  {fire: true, from: tw('В казармах') + 0.4, to: tw('Штурмует'), pts: FIRE_CIT, color: RED, dur: 2.0},
  {from: tw('Штурмует'), to: tw('Немцы прорываются') + 0.5, pts: AR_W, color: GRY, dur: 1.6, arrow: true, w: 10},
  {from: tw('Штурмует') + 0.3, to: tw('Немцы прорываются') + 0.5, pts: AR_N, color: GRY, dur: 1.6, arrow: true, w: 10},
  {from: tw('Штурмует') + 0.6, to: tw('Немцы прорываются') + 0.5, pts: AR_S, color: GRY, dur: 1.6, arrow: true, w: 10},
  {from: tw('Немцы прорываются'), to: tw('Оборону') + 0.3, pts: AR_IN, color: GRY, dur: 1.4, arrow: true, w: 9},
  {from: tw('к реке'), to: tw('Двадцать девятого') + 0.2, pts: WATER, color: ICE, dur: 1.2, arrow: true, w: 7, dash: '10 8'},
  {from: tw('сбрасывают'), to: tw('К концу') + 0.4, pts: BOMB, color: RED, dur: 1.0, arrow: true, w: 10},
  {fire: true, from: tw('бомбу') + 0.4, to: tw('Немецкая дивизия'), pts: [[23.6690, 52.0905], [23.6705, 52.0915], [23.6720, 52.0908]], color: RED, dur: 0.6},
  {from: tw('А фронт'), to: tw('в середине') + 0.4, pts: AR_GUD, color: GRY, dur: 2.0, arrow: true, w: 10},
  {from: tw('А фронт') + 0.3, to: tw('в середине') + 0.4, pts: AR_HOTH, color: GRY, dur: 2.0, arrow: true, w: 10},
  {from: tw('в середине'), to: tw('Но в подвалах') + 0.6, pts: AR_SMOL1, color: GRY, dur: 1.8, arrow: true, w: 10},
  {from: tw('в середине') + 0.3, to: tw('Но в подвалах') + 0.6, pts: AR_SMOL2, color: GRY, dur: 1.8, arrow: true, w: 10},
];
// кольца: крепость в тылу
export const RINGS: {from: number; to: number; at: LL; km: number; color: string}[] = [
  {from: tw('а в подвалах'), to: tw('Как гарнизон') + 0.6, at: FORT_C, km: 25, color: AMB},
  {from: tw('Но в подвалах'), to: tw('Раненого') + 0.3, at: FORT_C, km: 25, color: AMB},
  {from: FIN3_T, to: LAST_E + 6, at: FORT_C, km: 25, color: AMB},
];
export const POLYS: {from: number; to: number; pts: LL[]; color: string}[] = [];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'};
const WH = '#FFFFFF';
export const MARKERS: Marker[] = [
  {from: tw('Брестскую') - 0.2, to: tw('Через месяц') + 0.2, at: FORT_C, label: 'БРЕСТСКАЯ КРЕПОСТЬ', color: WH, side: 'right'},
  {from: tw('а в подвалах'), to: tw('Как гарнизон') + 0.6, at: FORT_C, label: 'КРЕПОСТЬ', color: AMB, side: 'right'},
  {from: tw('восток') - 0.3, to: tw('а в подвалах') + 0.4, at: CITY.smolensk, label: 'СМОЛЕНСК', color: WH, side: 'left'},
  {from: tw('Артиллерия') - 0.2, to: tw('В казармах') + 0.3, at: FORT_C, label: 'КРЕПОСТЬ', color: WH, side: 'right'},
  {from: tw('Немцы прорываются') + 0.6, to: tw('Оборону') + 0.4, at: CHURCH, label: 'НЕМЦЫ У ЦЕРКВИ', color: RED, side: 'right'},
  {from: tw('капитан Зубачев') - 0.1, to: tw('Связи'), at: [23.6575, 52.0848], label: 'ЗУБАЧЁВ И ФОМИН', color: AMB, side: 'right'},
  {from: tw('лейтенант Кижеватов') - 0.1, to: tw('Связи'), at: TERESPOL_GATE, label: 'КИЖЕВАТОВ', color: AMB, side: 'left'},
  {from: tw('майор Гаврилов') - 0.1, to: tw('Связи') + 1.0, at: EAST_FORT, label: 'ГАВРИЛОВ · ВОСТОЧНЫЙ ФОРТ', color: AMB, side: 'left'},
  {from: tw('Двадцать девятого') + 0.4, to: tw('Немецкая дивизия') + 0.4, at: EAST_FORT, label: 'ВОСТОЧНЫЙ ФОРТ', color: WH, side: 'left'},
  {from: tw('пал Минск') - 0.2, to: tw('Но в подвалах') + 0.4, at: CITY.minsk, label: 'МИНСК', color: WH, side: 'right'},
  {from: tw('Смоленском') - 0.2, to: tw('Раненого'), at: CITY.smolensk, label: 'СМОЛЕНСК', color: WH, side: 'left'},
  {from: tw('Но в подвалах') - 0.1, to: tw('Раненого') + 0.3, at: FORT_C, label: 'КРЕПОСТЬ', color: AMB, side: 'right'},
  {from: tw('Раненого') + 0.6, to: tw('Долгие годы') + 0.3, at: EAST_FORT, label: 'ВОСТОЧНЫЙ ФОРТ', color: WH, side: 'left'},
  {from: FIN3_T, to: LAST_E + 6, at: FORT_C, label: 'БРЕСТ', color: AMB, side: 'right'},
];
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: tw('Брестскую') - 0.1, to: tw('Через месяц') - 0.15, img: 'gate', cap: 'ВОРОТА БРЕСТСКОЙ КРЕПОСТИ · ДО ВОЙНЫ', rot: -1.3},
  {from: tw('Артиллерия'), to: tw('В казармах') - 0.15, img: 'gun', cap: 'РАЗБИТОЕ ОРУДИЕ', rot: 1.2},
  {from: tw('Штурмует'), to: tw('Но цитадель') - 0.15, img: 'troops', cap: 'СОЛДАТЫ ВЕРМАХТА', rot: -1.2},
  {from: tw('Немцы прорываются'), to: tw('Оборону') - 0.15, img: 'citadel', cap: 'БОИ У КАЗАРМ ЦИТАДЕЛИ · 1941', rot: 1.3},
  {from: tw('Оборону'), to: tw('капитан Зубачев') - 0.15, img: 'portrait', cap: 'ЗАЩИТНИК КРЕПОСТИ', rot: -1.2, fit: 'contain'},
  {from: tw('Раненого'), to: tw('На стене') - 0.15, img: 'wounded', cap: 'РАНЕНОГО ВЫНОСЯТ ИЗ КРЕПОСТИ', rot: 1.2},
  {from: tw('На стене'), to: tw('Долгие годы') - 0.15, img: 'inscription', cap: '«Я УМИРАЮ, НО НЕ СДАЮСЬ» · 20.VII.41', rot: -1.3},
  {from: tw('Звание'), to: FIN_T - 0.15, img: 'memorial', cap: 'МЕМОРИАЛ «БРЕСТСКАЯ КРЕПОСТЬ-ГЕРОЙ»', rot: 1.2},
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
