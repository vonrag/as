import {C} from './theme';
import {CITY, BALTIC_WAY, TANKS, SPOKE_TO} from './geo';

// время выхода из СССР (с, шкала сценария)
export const EXIT: Record<string, number> = {
  lt: 77, ua: 120.5, by: 121.6, md: 122.7, az: 123.8, uz: 124.9, ee: 126.0, lv: 126.4, ge: 126.8, am: 127.2, kg: 127.5, tj: 127.8, tm: 128.1, kz: 128.4,
};
export const GORB_RESIGN = 140.6; // над Кремлём спускают флаг: республик в Союзе 0
export const TINT: Record<string, string> = {
  lt: '#2F63C4', ua: '#2A9D8F', by: '#7A5CC2', md: '#3A86C8', az: '#4C9F70', uz: '#C78A2C', ee: '#3F7FBF', lv: '#8E6BBF', ge: '#2B8FA3',
  am: '#C25F8A', kg: '#5FA05F', tj: '#B7733A', tm: '#4D9AA8', kz: '#3E78C9', ru: '#C8372D',
};
export const NONPART = ['lv', 'ee', 'ge', 'am', 'md']; // не участвовали в референдуме 17 марта 1991 (Литва уже вышла)

export type Cam = {t: number; at: [number, number]; z: number};
export const CAM: Cam[] = [
  {t: 0, at: [75, 57], z: 0.95}, {t: 3, at: [72, 57], z: 1.05}, {t: 11, at: [70, 57], z: 1.15}, {t: 12, at: [70, 57], z: 1.15},
  {t: 13.5, at: [37.6, 55.8], z: 4.6}, {t: 16, at: [42, 54], z: 3.2}, {t: 22, at: [60, 55], z: 1.7}, {t: 27, at: [70, 57], z: 1.2},
  {t: 28.5, at: [30.1, 51.4], z: 7}, {t: 34, at: [32, 52], z: 5}, {t: 38, at: [60, 58], z: 1.4}, {t: 46, at: [60, 57], z: 1.5}, {t: 51.5, at: [46, 42], z: 3.0},
  {t: 53, at: [46.7, 39.8], z: 7}, {t: 58, at: [46.7, 39.8], z: 6.5}, {t: 60.5, at: [24.5, 57], z: 6.5}, {t: 68, at: [24.5, 57], z: 7},
  {t: 70, at: [16, 52], z: 4}, {t: 74, at: [13.4, 52.5], z: 5}, {t: 75.3, at: [24, 55], z: 8}, {t: 80, at: [24, 55], z: 8.5}, {t: 82.5, at: [25.3, 54.7], z: 9},
  {t: 86, at: [45, 55], z: 2.2}, {t: 92, at: [60, 58], z: 1.5}, {t: 95.5, at: [52, 54], z: 1.6}, {t: 103.5, at: [52, 54], z: 1.6},
  {t: 105, at: [37.6, 55.8], z: 5}, {t: 112, at: [37.6, 55.8], z: 6}, {t: 118, at: [50, 55], z: 1.5},
  {t: 120, at: [40, 48], z: 3.2}, {t: 124, at: [50, 45], z: 2.0}, {t: 128, at: [66, 45], z: 1.6}, {t: 131, at: [70, 57], z: 1.2},
  {t: 133, at: [23.85, 52.7], z: 7.5}, {t: 138, at: [37.6, 55.8], z: 6}, {t: 142, at: [62, 53], z: 1.6}, {t: 152, at: [58, 52], z: 1.8},
];

export const PILLS: {from: number; to: number; main: string; year: string; sub: string}[] = [
  {from: 12, to: 28, main: 'МАРТ', year: '1985', sub: 'ГОРБАЧЁВ'}, {from: 28, to: 40, main: '26 АПРЕЛЯ', year: '1986', sub: 'ЧЕРНОБЫЛЬ'},
  {from: 40, to: 52, main: '1986–1989', year: '', sub: 'КРИЗИС'}, {from: 52, to: 60, main: '1988', year: '', sub: 'КАРАБАХ'},
  {from: 60, to: 70, main: '23 АВГУСТА', year: '1989', sub: 'БАЛТИЙСКИЙ ПУТЬ'}, {from: 70, to: 75, main: 'НОЯБРЬ', year: '1989', sub: 'БЕРЛИН'},
  {from: 75, to: 82, main: '11 МАРТА', year: '1990', sub: 'ЛИТВА'}, {from: 82, to: 88, main: 'ЯНВАРЬ', year: '1991', sub: 'ВИЛЬНЮС'},
  {from: 88, to: 95, main: '1990–1991', year: '', sub: 'ПАРАД СУВЕРЕНИТЕТОВ'}, {from: 95, to: 104, main: '17 МАРТА', year: '1991', sub: 'РЕФЕРЕНДУМ'},
  {from: 104, to: 118, main: '19 АВГУСТА', year: '1991', sub: 'ГКЧП'}, {from: 118, to: 132, main: 'АВГУСТ–ДЕКАБРЬ', year: '1991', sub: 'НЕЗАВИСИМОСТЬ'},
  {from: 132, to: 138, main: '8 ДЕКАБРЯ', year: '1991', sub: 'БЕЛОВЕЖЬЕ'}, {from: 138, to: 142, main: '25 ДЕКАБРЯ', year: '1991', sub: 'ОТСТАВКА'},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
export const CALLS: Call[] = [
  {k: 'counter', from: 0.3, to: 5, n: 22000000, text: 'КМ² ПЛОЩАДИ', y: 540},
  {k: 'counter', from: 5.1, to: 9, n: 290000000, text: 'ЧЕЛОВЕК', y: 540, plus: true},
  {k: 'stamp', from: 9.2, to: 12, text: 'НЕ СТАЛО', y: 640, rot: -5},
  {k: 'card', from: 13.5, to: 19.5, name: 'ГОРБАЧЁВ · 1985', text: 'ПЕРЕСТРОЙКА И ГЛАСНОСТЬ', portrait: 'gorbachev', who: 'Г', y: 560},
  {k: 'stamp', from: 22.5, to: 25, text: 'ПЕРЕСТРОЙКА', y: 1050, rot: -5, color: C.accent},
  {k: 'stamp', from: 25.2, to: 28, text: 'ГЛАСНОСТЬ', y: 1050, rot: 4, color: C.accent},
  {k: 'card', from: 37, to: 43, name: 'НЕФТЬ', text: 'ЦЕНА ОБВАЛИЛАСЬ, ВАЛЮТЫ НЕТ', y: 1040, who: '↓'},
  {k: 'stamp', from: 43.5, to: 47, text: 'ТАЛОНЫ', y: 640, rot: -4},
  {k: 'card', from: 48, to: 52, name: 'НАЦИОНАЛЬНЫЕ ОБИДЫ', text: 'ТЕМА, О КОТОРОЙ МОЛЧАЛИ', y: 1040, who: '!'},
  {k: 'stamp', from: 54, to: 58, text: 'ПЕРВЫЙ КОНФЛИКТ', y: 640, rot: 4},
  {k: 'counter', from: 62, to: 67.5, n: 2000000, text: 'ЧЕЛОВЕК В ЖИВОЙ ЦЕПИ', y: 1030},
  {k: 'stamp', from: 75.5, to: 79.5, text: 'ЛИТВА ПЕРВАЯ', y: 640, rot: -4, color: '#7FB6FF'},
  {k: 'stamp', from: 80, to: 83, text: 'БЛОКАДА', y: 1050, rot: 4},
  {k: 'stamp', from: 88.5, to: 92.5, text: 'ПАРАД СУВЕРЕНИТЕТОВ', y: 640, rot: -3},
  {k: 'card', from: 92.5, to: 97, name: 'ЕЛЬЦИН · 1991', text: 'ПРЕЗИДЕНТ РОССИИ', portrait: 'yeltsin', who: 'Е', y: 560},
  {k: 'stamp', from: 97.5, to: 101, text: 'ЗА СОЮЗ', y: 1050, rot: -4},
  {k: 'stamp', from: 114.5, to: 117.5, text: '3 ДНЯ', y: 640, rot: 4},
  {k: 'stamp', from: 118, to: 121, text: 'ВЛАСТЬ ПОТЕРЯНА', y: 1050, rot: -4},
  {k: 'counter', from: 128.8, to: 132.5, n: 90, text: '% ЗА НЕЗАВИСИМОСТЬ · УКРАИНА', y: 560},
];
export type Path = {fire?: boolean; from: number; to: number; pts: [number, number][]; color: string; dur: number; arrow?: boolean; w?: number};
export const PATHS: Path[] = [
  ...SPOKE_TO.map((q, i): Path => ({from: 16 + i * 0.7, to: 24.5, pts: [CITY.moscow, q], color: '#FFFFFF', dur: 1.4, arrow: true, w: 3.5})),
  {from: 61, to: 68, pts: BALTIC_WAY, color: C.accent, dur: 4.5, w: 7},
  {from: 105, to: 113, pts: TANKS, color: C.south, dur: 3.5, arrow: true, w: 9},
  {from: 105.5, to: 113, pts: [[35, 56.3], [36.3, 56.1], [37.4, 55.85]], color: C.south, dur: 3.5, arrow: true, w: 9},
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string};
export const MARKERS: Marker[] = [
  {from: 13, to: 27, at: CITY.moscow, label: 'МОСКВА', color: C.accent}, {from: 29, to: 36, at: CITY.chernobyl, label: 'ЧЕРНОБЫЛЬ', color: C.accent},
  {from: 53, to: 59, at: CITY.stepanakert, label: 'КАРАБАХ', color: '#FFFFFF'}, {from: 70, to: 75, at: CITY.berlin, label: 'БЕРЛИН', color: '#FFFFFF'},
  {from: 82.5, to: 88, at: CITY.vilnius, label: 'ВИЛЬНЮС', color: C.accent}, {from: 105, to: 118, at: CITY.moscow, label: 'МОСКВА', color: C.accent},
  {from: 133, to: 138, at: CITY.belovezha, label: 'БЕЛОВЕЖЬЕ', color: C.accent}, {from: 138.2, to: 142, at: CITY.moscow, label: 'КРЕМЛЬ', color: C.accent},
];
export type Plate = {pos?: string; from: number; to: number; img: string; cap: string; rot: number};
export const PLATES: Plate[] = [
  {from: 29.5, to: 35.5, img: 'chernobyl', cap: 'ЧЕРНОБЫЛЬСКАЯ АЭС · 1986', rot: -1.3},
  {from: 62, to: 67.5, img: 'baltic', cap: 'БАЛТИЙСКИЙ ПУТЬ · 23 АВГУСТА 1989', rot: 1.3},
  {from: 69.5, to: 74.5, img: 'berlin', cap: 'ПАДЕНИЕ БЕРЛИНСКОЙ СТЕНЫ · НОЯБРЬ 1989', rot: -1.3},
  {from: 83, to: 88, img: 'vilnius', cap: 'ВИЛЬНЮС · ЯНВАРЬ 1991', rot: 1.4},
  {from: 108.5, to: 114.5, img: 'tanks', cap: 'ТАНКИ В МОСКВЕ · АВГУСТ 1991', rot: -1.2},
  {from: 118.5, to: 120.5, img: 'yeltsin-tank', cap: 'ЕЛЬЦИН У БЕЛОГО ДОМА · АВГУСТ 1991', rot: 1.3},
  {from: 133, to: 137.5, img: 'belovezha', cap: 'БЕЛОВЕЖЬЕ · 8 ДЕКАБРЯ 1991', rot: -1.3},
  {from: 138, to: 142, img: 'flag', cap: 'КРЕМЛЬ · 25 ДЕКАБРЯ 1991', rot: 1.3},
];
