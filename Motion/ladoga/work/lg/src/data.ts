import {C} from './theme';
import words from './audio-words.json';
import {project, CITY, MAP_W, LL, AR_SHLIS, ROAD_LIFE, ROAD_BACK, AR_ISKRA_W, AR_ISKRA_E, RAIL, RAIL_TV, BARGE, PIPE} from './geo';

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
const LAD: LL = [31.45, 60.07];     // Дорога жизни через озеро
const RING: LL = [30.75, 59.98];    // город в кольце
const SHL: LL = [30.95, 59.90];     // Шлиссельбург
const REG: LL = [31.25, 60.10];     // кольцо и Ладога
const TVW: LL = [32.3, 59.80];      // общий план: Тихвин, Волхов, Ладога
const CITYV: LL = [30.36, 59.93];   // город крупно
const ISK: LL = [31.15, 59.87];     // «Искра»
const FINV: LL = [31.25, 60.0];     // финал: город и дорога

const CAM_RAW: Cam[] = [
  {t: 0, at: LAD, z: 4.2}, {t: tw('Единственная') - 0.3, at: LAD, z: 4.8},
  {t: tw('Единственная') + 1.2, at: RING, z: 4.0}, {t: tw('Как по') + 0.2, at: RING, z: 4.3},
  {t: tw('Сентябрь') + 1.2, at: SHL, z: 6.8}, {t: tw('замыкается', 0, 'e'), at: SHL, z: 7.4},
  {t: tw('С большой') + 1.0, at: REG, z: 3.2}, {t: tw('Осенью') + 0.3, at: REG, z: 3.5}, {t: tw('ноябре') - 0.3, at: REG, z: 3.6},
  {t: tw('ноябре') + 1.0, at: TVW, z: 2.0}, {t: tw('Хлеба') - 0.3, at: TVW, z: 2.1},
  {t: tw('Хлеба') + 1.0, at: CITYV, z: 8}, {t: tw('Двадцатого') - 0.3, at: CITYV, z: 9},
  {t: tw('Двадцатого') + 1.0, at: LAD, z: 5.0}, {t: tw('Девятого') - 0.3, at: LAD, z: 5.6},
  {t: tw('Девятого') + 1.0, at: TVW, z: 2.0}, {t: tw('Поезда') + 1.2, at: TVW, z: 2.1},
  {t: tw('и поток') + 0.5, at: LAD, z: 4.6}, {t: tw('Обратно') + 0.3, at: LAD, z: 5.0}, {t: tw('За ту') - 0.2, at: LAD, z: 5.4},
  {t: tw('За ту') + 1.0, at: LAD, z: 4.2}, {t: tw('Январь') - 0.3, at: LAD, z: 4.6},
  {t: tw('Январь') + 1.0, at: ISK, z: 7.0}, {t: tw('Город выстоял') - 0.3, at: ISK, z: 7.8},
  {t: tw('Город выстоял') + 1.2, at: FINV, z: 3.3}, {t: LAST_E + 6, at: FINV, z: 3.6},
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

// ── календарь: время ролика → дата (ДЕНЬ 1 = 8 сентября 1941, начало блокады) ──
const D = (m: number, d: number, y = 1941) => Date.UTC(y, m - 1, d) / 86400000;
const START = D(9, 8);
export const T_RW = tw('Сентябрь');
const ANCH: [number, number][] = [
  [0, D(11, 22)], [T_RW - 0.3, D(11, 22)], [T_RW + 0.3, D(9, 8)], [tw('Осенью'), D(9, 8)], [tw('ноябре') - 0.2, D(10, 31)], [tw('Тихвин'), D(11, 8)],
  [tw('Хлеба'), D(11, 10)], [tw('норма'), D(11, 19)], [tw('Двадцатого') - 0.1, D(11, 19)], [tw('Двадцатого') + 0.3, D(11, 20)], [tw('Через два'), D(11, 20)],
  [tw('Через два') + 0.6, D(11, 22)], [tw('Девятого') - 0.2, D(12, 8)], [tw('Девятого') + 0.3, D(12, 9)], [tw('Поезда'), D(12, 9)],
  [tw('конце') - 0.1, D(12, 24)], [tw('конце') + 0.3, D(12, 25)], [tw('Обратно'), D(12, 25)], [tw('апреле'), D(4, 20, 1942)], [tw('закрывается'), D(4, 24, 1942)],
  [tw('Летом'), D(6, 1, 1942)], [tw('трубопровод'), D(6, 18, 1942)], [tw('зимой'), D(12, 19, 1942)], [tw('Январь') - 0.2, D(12, 31, 1942)], [tw('Январь') + 0.3, D(1, 12, 1943)],
  [tw('прорывают'), D(1, 12, 1943)], [tw('Шлиссельбурга'), D(1, 18, 1943)], [tw('семнадцать'), D(1, 18, 1943)], [tw('железную дорогу', 1, 'e'), D(2, 6, 1943)], [999, D(2, 6, 1943)],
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

// ── территория у немцев: номер фазы (0 до 8.09 · 1 кольцо · 2 кольцо + Тихвин · 3 после «Искры»), между точками — плавный переход ──
const ph = (t: number, f: number) => ({t, f});
export const FRONT_TL: {t: number; f: number}[] = [
  ph(0, 2), ph(T_RW - 0.3, 2), ph(T_RW + 0.6, 0), ph(tw('Шлиссельбург'), 0), ph(tw('замыкается', 0, 'e'), 1),
  ph(tw('захватывают'), 1), ph(tw('Тихвин') + 0.9, 2), ph(tw('армия'), 2), ph(tw('Тихвин', 1, 'e') + 0.3, 1),
  ph(tw('прорывают'), 1), ph(tw('Шлиссельбурга', 0, 'e') + 0.3, 3), ph(9999, 3),
];
// финал: «ГОРОД ВЫСТОЯЛ» — на завершающей фразе, «ДОРОГА ЖИЗНИ» — на последних словах
export const FIN_T = tw('Город выстоял');
export const FIN2_T = tw('выстоял');
export const FIN3_T = tw('Дорога жизни');

// подписи на карте (постоянного размера, всегда видны)
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number}[] = [
  {t: 'ЛАДОЖСКОЕ ОЗЕРО', at: [31.45, 60.42], z: [0, 99], sz: 26}, {t: 'ФИНСКИЙ ЗАЛИВ', at: [29.0, 60.05], z: [0, 99], sz: 22},
  {t: 'ФИНЛЯНДИЯ', at: [29.9, 60.75], z: [0, 99], sz: 24}, {t: 'НЕВА', at: [30.72, 59.83], z: [0, 99], sz: 16},
  {t: 'ВОЛХОВ', at: [32.47, 59.62], z: [0, 99], sz: 16}, {t: 'ГРУППА АРМИЙ «СЕВЕР»', at: [30.6, 59.2], z: [0, 99], sz: 20},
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
  {k: 'counter', from: tw('Тридцать') - 0.1, to: tw('Под бомбами') - 0.1, n: 30, text: 'КИЛОМЕТРОВ ЛЬДА', y: 560},
  {k: 'stamp', from: tw('Под бомбами'), to: tw('Единственная') - 0.1, text: 'ПОД БОМБАМИ · В МЕТЕЛЬ', y: 1040, rot: -3, color: ICE, size: 60},
  {k: 'stamp', from: tw('Единственная'), to: tw('два с'), text: 'ЕДИНСТВЕННАЯ ДОРОГА', y: 640, rot: 3, color: W_},
  {k: 'counter', from: tw('два с'), to: tw('Как по') - 0.1, n: 2500000, text: 'ЧЕЛОВЕК В КОЛЬЦЕ', y: 560},
  {k: 'stamp', from: tw('Как по'), to: T_RW - 0.2, text: 'КАК СПАСАЛИ ГОРОД?', y: 1050, rot: -3, color: W_},
  // ── сентябрь 1941 ──
  {k: 'stamp', from: tw('Шлиссельбург') - 0.1, to: tw('кольцо блокады') - 0.1, text: 'ШЛИССЕЛЬБУРГ ВЗЯТ', y: 640, rot: -3, color: C.accent},
  {k: 'stamp', from: tw('кольцо блокады'), to: tw('С большой') + 1.2, text: 'КОЛЬЦО ЗАМКНУТО', y: 640, rot: 3, color: RED},
  {k: 'stamp', from: tw('под обстрелом'), to: tw('ноябре') - 0.3, text: 'ОБСТРЕЛЫ И ШТОРМЫ', y: 1040, rot: -3, color: W_},
  // ── ноябрь: Тихвин ──
  {k: 'stamp', from: tw('Тихвин'), to: tw('перерезают') - 0.1, text: 'ТИХВИН ЗАХВАЧЕН', y: 640, rot: -3, color: RED},
  {k: 'stamp', from: tw('перерезают'), to: tw('Хлеба') - 0.1, text: 'ЖЕЛЕЗНАЯ ДОРОГА ПЕРЕРЕЗАНА', y: 640, rot: 3, color: C.accent, size: 50},
  {k: 'counter', from: tw('до ста') - 0.1, to: tw('Двадцатого') - 0.1, n: 125, text: 'ГРАММОВ ХЛЕБА В ДЕНЬ', y: 560},
  // ── ледовая трасса ──
  {k: 'stamp', from: tw('санный'), to: tw('Через два') - 0.1, text: 'ПЕРВЫЙ САННЫЙ ОБОЗ', y: 1040, rot: -3, color: ICE},
  {k: 'stamp', from: tw('наполовину'), to: tw('а водители') - 0.1, text: 'ГРУЗ — НАПОЛОВИНУ', y: 1040, rot: 3, color: W_},
  {k: 'stamp', from: tw('открытыми'), to: tw('Девятого') - 0.1, text: 'ДВЕРИ ОТКРЫТЫ', y: 1040, rot: -3, color: ICE},
  // ── декабрь ──
  {k: 'stamp', from: tw('отбивает'), to: tw('Поезда') + 0.4, text: 'ТИХВИН ОСВОБОЖДЁН', y: 640, rot: -3, color: C.accent},
  {k: 'stamp', from: tw('впервые') - 0.2, to: tw('Обратно') - 0.1, text: 'НОРМА ПОВЫШЕНА', y: 640, rot: 3, color: C.accent},
  // ── эвакуация и грузы ──
  {k: 'counter', from: tw('полумиллиона') - 0.1, to: tw('и доставили') - 0.1, n: 500000, text: 'ЧЕЛОВЕК ВЫВЕЗЛИ ПО ЛЬДУ', y: 560, plus: true},
  {k: 'counter', from: tw('и доставили'), to: tw('апреле') - 0.1, n: 360000, text: 'ТОНН ГРУЗОВ В ГОРОД', y: 560, plus: true},
  {k: 'stamp', from: tw('закрывается'), to: tw('Летом') - 0.1, text: 'ЛЁД РАСТАЯЛ', y: 640, rot: -3, color: ICE},
  {k: 'stamp', from: tw('трубопровод'), to: tw('а зимой') - 0.1, text: '≈ 29 КМ ПО ДНУ', y: 1040, rot: 3, color: C.accent},
  {k: 'stamp', from: tw('ледовая трасса'), to: tw('Январь') - 0.1, text: 'ВТОРАЯ ЗИМА НА ЛЬДУ', y: 640, rot: -3, color: ICE},
  // ── «Искра» ──
  {k: 'stamp', from: tw('Операция'), to: tw('кольцо', 1) - 0.1, text: 'ОПЕРАЦИЯ «ИСКРА»', y: 640, rot: -3, color: C.accent},
  {k: 'stamp', from: tw('кольцо', 1), to: tw('За семнадцать') - 0.1, text: 'КОЛЬЦО ПРОРВАНО', y: 640, rot: 3, color: RED},
  {k: 'counter', from: tw('семнадцать') - 0.1, to: FIN_T - 0.1, n: 17, text: 'ДНЕЙ — НОВАЯ ЖЕЛЕЗНАЯ ДОРОГА', y: 560},
];

// ── стрелки, маршруты ──
export type Path = {fire?: boolean; from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string};
const AMB = '#FFC531', GRY = '#9AA3B5';
const AR_TIKH: LL[] = [[31.85, 59.42], [32.4, 59.44], [33.0, 59.52], [33.45, 59.62]];
const AR_TIKH_BACK: LL[] = [[33.95, 59.82], [33.75, 59.70], [33.52, 59.60], [33.2, 59.45]];
const END = LAST_E + 6;
export const PATHS: Path[] = [
  // хук: ледовая трасса
  {from: 0.1, to: tw('Единственная') + 0.6, pts: ROAD_LIFE, color: ICE, dur: 2.0, arrow: true, w: 8, dash: '16 10'},
  // сентябрь
  {from: tw('берут') - 0.2, to: tw('С большой') + 0.4, pts: AR_SHLIS, color: GRY, dur: 2.0, arrow: true, w: 9},
  {from: tw('Осенью') - 0.1, to: tw('ноябре'), pts: BARGE, color: W_, dur: 2.0, arrow: true, w: 6, dash: '12 9'},
  // ноябрь: дорога к озеру и удар на Тихвин
  {from: tw('ноябре') - 0.1, to: tw('перерезают') + 0.4, pts: RAIL_TV, color: AMB, dur: 1.4, w: 6, dash: '6 8'},
  {from: tw('немцы', 1), to: tw('Хлеба') + 0.4, pts: AR_TIKH, color: GRY, dur: 1.4, arrow: true, w: 9},
  {from: tw('перерезают') + 0.4, to: tw('Хлеба') + 0.4, pts: RAIL_TV, color: GRY, dur: 0.01, w: 5, dash: '6 8'},
  // ледовая трасса: туда
  {from: tw('тонкий') - 0.2, to: tw('закрывается') + 0.2, pts: ROAD_LIFE, color: ICE, dur: 2.4, arrow: true, w: 7, dash: '16 10'},
  // декабрь: Тихвин отбит, поезда снова идут
  {from: tw('Девятого') + 0.6, to: tw('и поток') + 0.6, pts: RAIL_TV, color: GRY, dur: 0.01, w: 5, dash: '6 8'},
  {from: tw('отбивает') - 0.2, to: tw('и поток') + 0.6, pts: AR_TIKH_BACK, color: RED, dur: 1.2, arrow: true, w: 10},
  {from: tw('Поезда'), to: tw('и поток') + 0.6, pts: RAIL_TV, color: AMB, dur: 1.6, arrow: true, w: 7, dash: '6 8'},
  {from: tw('растет') - 0.2, to: tw('закрывается') + 0.2, pts: ROAD_LIFE, color: ICE, dur: 1.4, w: 13, dash: '16 10'},
  // обратно — люди
  {from: tw('Обратно') - 0.1, to: tw('закрывается') + 0.2, pts: ROAD_BACK, color: W_, dur: 2.0, arrow: true, w: 6, dash: '12 10'},
  // лето 1942: трубопровод; зима: трасса снова
  {from: tw('трубопровод') - 0.2, to: tw('Январь') + 0.4, pts: PIPE, color: AMB, dur: 1.8, w: 6},
  {from: tw('ледовая трасса') - 0.1, to: tw('Январь') + 0.4, pts: ROAD_LIFE, color: ICE, dur: 1.8, arrow: true, w: 7, dash: '16 10'},
  // «Искра»
  {from: tw('войска') - 0.1, to: tw('За семнадцать') + 0.6, pts: AR_ISKRA_W, color: RED, dur: 1.6, arrow: true, w: 10},
  {from: tw('войска') + 0.1, to: tw('За семнадцать') + 0.6, pts: AR_ISKRA_E, color: RED, dur: 1.6, arrow: true, w: 10},
  {from: tw('вдоль') - 0.2, to: FIN_T + 0.4, pts: RAIL, color: AMB, dur: 1.6, w: 6, dash: '6 8'},
  // финал: Дорога жизни
  {from: FIN_T + 0.6, to: END, pts: ROAD_LIFE, color: ICE, dur: 2.2, arrow: true, w: 9, dash: '16 10'},
];
export const RINGS: {from: number; to: number; at: LL; km: number; color: string}[] = [];
export const POLYS: {from: number; to: number; pts: LL[]; color: string}[] = [];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'};
const WH = '#FFFFFF';
export const MARKERS: Marker[] = [
  {from: 0.3, to: END, at: CITY.leningrad, label: 'ЛЕНИНГРАД', color: WH, side: 'left'},
  {from: tw('Шлиссельбург') - 0.3, to: tw('С большой') + 0.6, at: CITY.shlis, label: 'ШЛИССЕЛЬБУРГ', color: RED, side: 'right'},
  {from: 0.8, to: tw('Единственная') + 0.6, at: CITY.osin, label: 'ОСИНОВЕЦ', color: WH, side: 'left'},
  {from: 1.2, to: tw('Единственная') + 0.6, at: CITY.kobona, label: 'КОБОНА', color: WH, side: 'right'},
  {from: tw('Ладожское') - 0.2, to: FIN_T + 0.6, at: CITY.osin, label: 'ОСИНОВЕЦ', color: WH, side: 'left'},
  {from: tw('Осенью'), to: tw('Хлеба') + 0.4, at: CITY.novlad, label: 'НОВАЯ ЛАДОГА', color: WH, side: 'right'},
  {from: tw('ноябре'), to: tw('Хлеба') + 0.4, at: CITY.volkhov, label: 'ВОЛХОВ', color: WH, side: 'left'},
  {from: tw('Тихвин') - 0.2, to: tw('отбивает') + 0.3, at: CITY.tikhvin, label: 'ТИХВИН', color: RED, side: 'left'},
  {from: tw('отбивает'), to: tw('и поток') + 0.6, at: CITY.tikhvin, label: 'ТИХВИН', color: WH, side: 'left'},
  {from: tw('Двадцатого') + 0.4, to: FIN_T + 0.6, at: CITY.kobona, label: 'КОБОНА', color: WH, side: 'right'},
  {from: tw('Шлиссельбурга') - 0.2, to: FIN_T + 0.4, at: CITY.shlis, label: 'ШЛИССЕЛЬБУРГ', color: WH, side: 'left'},
];
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: tw('Под бомбами') - 0.1, to: tw('Единственная') - 0.15, img: 'sign', cap: 'ЛЕДЯНАЯ МАГИСТРАЛЬ · 30 КМ', pos: '50% 30%', rot: -1.3},
  {from: tw('грузы') - 0.2, to: tw('ноябре') - 0.15, img: 'barge', cap: 'БАРЖИ НА ЛАДОГЕ · ОСЕНЬ 1941', rot: 1.2},
  {from: tw('Хлеба'), to: tw('Двадцатого') - 0.15, img: 'card', cap: 'КАРТОЧКА НА ХЛЕБ · НОЯБРЬ 1941', rot: -1.2, fit: 'contain'},
  {from: tw('санный') - 0.3, to: tw('Их грузят') - 0.15, img: 'sleds', cap: 'САННЫЙ ОБОЗ НА ЛЬДУ · НОЯБРЬ 1941', rot: 1.3},
  {from: tw('Их грузят'), to: tw('Девятого') - 0.15, img: 'trucks', cap: 'ПОЛУТОРКИ НА ЛЬДУ ЛАДОГИ', rot: -1.2},
  {from: tw('везут людей') - 0.1, to: tw('За ту') - 0.15, img: 'evac', cap: 'ЭВАКУАЦИЯ ПО ЛЬДУ · ЗИМА 1942', rot: 1.2},
  {from: tw('Летом'), to: tw('а зимой') - 0.15, img: 'pipe', cap: 'ТРУБОПРОВОД ПО ДНУ ЛАДОГИ · 1942', rot: -1.2},
  {from: tw('кольцо', 1) + 0.2, to: tw('вдоль') - 0.15, img: 'meet', cap: 'ВСТРЕЧА ФРОНТОВ · 18 ЯНВАРЯ 1943', rot: 1.2, shift: 540},
  {from: tw('вдоль'), to: FIN_T - 0.15, img: 'train', cap: 'ПЕРВЫЙ ПОЕЗД · ФЕВРАЛЬ 1943', rot: -1.2, shift: 540},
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
