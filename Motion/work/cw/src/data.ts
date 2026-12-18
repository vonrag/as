import {C} from './theme';
import {CITY, BLOCKADE, RETREAT, LEE_NORTH, MISSISSIPPI, MARCH, GRANT} from './geo';
export const NORTH = ['23','33','50','25','44','09','36','34','42','39','18','17','26','55','27','19','20','06','41'];
export const WESTDIM = ['53','16','30','56','49','08','35','04','38','46','31','40','32'];
export const BORDER = ['24','10','21','29','54'];
// штат: время отделения (с)
export const SECEDE: Record<string, number> = {'45': 14, '28': 15, '12': 16, '01': 17, '13': 18, '22': 19, '48': 20, '51': 21.5, '05': 22.5, '37': 23.5, '47': 24.5};
export const CUT = ['48', '05', '22'];
// порядок «растворения» красной зоны в сцене 7
const COLLAPSE: Record<string, number> = {'12': 116.2, '28': 116.6, '01': 117, '22': 117.4, '48': 117.8, '05': 118.2, '47': 118.6, '13': 119.4, '45': 120, '37': 120.6, '51': 121.4};

export function stateKeys(id: string): [number, string][] {
  if (NORTH.includes(id)) return [[0, C.slate], [0.5, C.slate], [1.6, C.north]];
  if (WESTDIM.includes(id)) return [[0, C.slate], [0.5, C.slate], [1.6, C.west]];
  if (BORDER.includes(id)) return [[0, C.slate], [0.5, C.slate], [1.6, C.khaki]];
  const sec = SECEDE[id];
  if (sec === undefined) return [[0, C.slate], [1.6, C.west]];
  const k: [number, string][] = [[0, C.slate], [0.5, C.slate], [1.6, C.south], [11.5, C.south], [12.5, C.north], [sec, C.north], [sec + 0.6, C.south]];
  let last = C.south;
  if (CUT.includes(id)) { k.push([88, C.south], [89.5, C.southCut]); last = C.southCut; }
  if (id === '13') { k.push([99, C.south], [112, C.burnt]); last = C.burnt; }
  const cT = COLLAPSE[id];
  k.push([cT, last], [cT + 1.2, C.occ], [134, C.occ], [135.6, C.south]);
  return k;
}
// фазы визуального «раскола» штатов в сцене 1 (смещение юга по вертикали, ед. карты)
export const SOUTH = Object.keys(SECEDE);

export type Cam = {t: number; at: [number, number]; z: number; tilt?: number; ext?: number};
export const CAM: Cam[] = [
  {t: 0, at: [-96, 37], z: 0.88}, {t: 3, at: [-95, 37], z: 1.0}, {t: 6, at: [-93, 36], z: 1.12}, {t: 10, at: [-92, 37], z: 1.1},
  {t: 12, at: [-92, 37], z: 1.1}, {t: 13.7, at: [-85, 34.5], z: 2.0}, {t: 14.3, at: [-81, 33.9], z: 3.1}, {t: 14.9, at: [-81.5, 33.6], z: 3.1},
  {t: 16.0, at: [-87, 31.5], z: 2.1}, {t: 17.6, at: [-86, 32.6], z: 2.3}, {t: 18.4, at: [-83.8, 32.8], z: 2.6}, {t: 19.3, at: [-91.5, 30.8], z: 2.7},
  {t: 20.1, at: [-98.5, 31], z: 2.4}, {t: 20.8, at: [-98.5, 31], z: 2.4}, {t: 21.8, at: [-79, 37.5], z: 3.3}, {t: 22.7, at: [-92.5, 34.6], z: 2.8},
  {t: 23.6, at: [-79.5, 35.5], z: 3.2}, {t: 24.5, at: [-86, 35.8], z: 2.9},
  {t: 26, at: [-79.87, 32.75], z: 4.5}, {t: 29, at: [-79.87, 32.75], z: 4.3}, {t: 30.5, at: [-80, 34], z: 2.0},
  {t: 32, at: [-79, 31], z: 1.9}, {t: 36, at: [-88, 29], z: 1.5}, {t: 38.5, at: [-77.5, 38.8], z: 4.0}, {t: 41.5, at: [-77.5, 38.8], z: 4.5},
  {t: 44, at: [-85, 36], z: 1.3}, {t: 46, at: [-88.3, 35.2], z: 3.4}, {t: 49.5, at: [-88.3, 35.2], z: 3.9}, {t: 52.5, at: [-77.7, 39.5], z: 4.0},
  {t: 58, at: [-77.7, 39.5], z: 4.6}, {t: 60.5, at: [-90, 34], z: 1.4}, {t: 65, at: [-84, 40], z: 1.5},
  {t: 66, at: [-78, 39.3], z: 2.8, tilt: 12}, {t: 72, at: [-77.3, 39.8], z: 5, tilt: 12}, {t: 82, at: [-77.3, 39.8], z: 4.6, tilt: 12},
  {t: 84.2, at: [-89.6, 36.8], z: 2.3}, {t: 86.0, at: [-90.3, 34.2], z: 3.0}, {t: 87.8, at: [-90.88, 32.4], z: 4.8}, {t: 90.6, at: [-90.88, 32.4], z: 4.4},
  {t: 92.2, at: [-91, 33.2], z: 2.4}, {t: 94, at: [-92, 34], z: 1.4},
  {t: 95, at: [-77.8, 38.4], z: 3.0}, {t: 97.8, at: [-77.4, 37.3], z: 3.8}, {t: 99, at: [-84.39, 33.75], z: 3.2, tilt: 42, ext: 16}, {t: 101.5, at: [-83.9, 33.5], z: 4.4, tilt: 56, ext: 16},
  {t: 104, at: [-83.0, 33.2], z: 3.0, tilt: 38, ext: 16}, {t: 106.5, at: [-82.3, 32.9], z: 4.6, tilt: 58, ext: 16},
  {t: 109, at: [-81.8, 32.5], z: 3.2, tilt: 44, ext: 16}, {t: 111.5, at: [-81.1, 32.08], z: 4.8, tilt: 52, ext: 16}, {t: 113.5, at: [-82.5, 32.5], z: 2.2, tilt: 30, ext: 12},
  {t: 115, at: [-84, 34], z: 1.4, tilt: 0, ext: 0},
  {t: 116, at: [-78, 37.5], z: 3.2}, {t: 121, at: [-78.8, 37.4], z: 5}, {t: 126, at: [-82, 37], z: 1.4}, {t: 131, at: [-96, 38], z: 1.0},
  {t: 135, at: [-96, 38], z: 0.95, tilt: 32, ext: 22}, {t: 150, at: [-94, 38], z: 1.0, tilt: 32, ext: 22},
];

export const PILLS: {from: number; to: number; main: string; year: string; sub: string}[] = [
  {from: 12, to: 24.8, main: 'НОЯБРЬ', year: '1860', sub: 'ВЫБОРЫ'}, {from: 24.8, to: 30.3, main: '12 АПРЕЛЯ', year: '1861', sub: 'ФОРТ САМТЕР'},
  {from: 30.3, to: 37, main: 'ЛЕТО', year: '1861', sub: 'БЛОКАДА'}, {from: 37, to: 45, main: '21 ИЮЛЯ', year: '1861', sub: 'БУЛЛ-РАН'},
  {from: 45, to: 51, main: 'АПРЕЛЬ', year: '1862', sub: 'ШАЙЛО'}, {from: 51, to: 59, main: '17 СЕНТЯБРЯ', year: '1862', sub: 'ЭНТИТЕМ'},
  {from: 59, to: 65, main: '1 ЯНВАРЯ', year: '1863', sub: 'ПРОКЛАМАЦИЯ'}, {from: 65, to: 82, main: '1–3 ИЮЛЯ', year: '1863', sub: 'ГЕТТИСБЕРГ'},
  {from: 82, to: 95, main: '4 ИЮЛЯ', year: '1863', sub: 'ВИКСБЕРГ'}, {from: 95, to: 99, main: 'ВЕСНА', year: '1864', sub: 'ГРАНТ'},
  {from: 99, to: 115, main: 'НОЯБРЬ', year: '1864', sub: 'ПОХОД К МОРЮ'}, {from: 115, to: 120.3, main: '2 АПРЕЛЯ', year: '1865', sub: 'РИЧМОНД'},
  {from: 120.3, to: 127, main: '9 АПРЕЛЯ', year: '1865', sub: 'АППОМАТТОКС'}, {from: 127, to: 135, main: '14 АПРЕЛЯ', year: '1865', sub: 'ТЕАТР ФОРДА'},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
export const CALLS: Call[] = [
  {k: 'counter', from: 0.2, to: 10, n: 620000, text: 'ПОГИБШИХ', y: 540},
  {k: 'card', from: 13, to: 19.5, name: 'ЛИНКОЛЬН · 1858', text: '«ДОМ, РАЗДЕЛЁННЫЙ В СЕБЕ, НЕ УСТОИТ»', portrait: 'lincoln', who: 'Л'},
  {k: 'stamp', from: 17.5, to: 22.5, text: 'СЕЦЕССИЯ', y: 1050, rot: -6},
  {k: 'stamp', from: 25.2, to: 28.6, text: 'ОГОНЬ ПО ФОРТУ', y: 1070, rot: 4},
  {k: 'stamp', from: 28.6, to: 30.3, text: 'ВОЙНА', y: 640, rot: -4},
  {k: 'card', from: 30.6, to: 33.1, name: 'СЕВЕР ПРОТИВ ЮГА', text: '×2 ЛЮДЕЙ · ×9 ЗАВОДОВ', y: 560, who: '⚖'},
  {k: 'stamp', from: 33.5, to: 37, text: 'АНАКОНДА', y: 1070, rot: -5, color: '#7FB6FF'},
  {k: 'stamp', from: 40.6, to: 44.5, text: 'БЕГСТВО', y: 1070, rot: -7},
  {k: 'stamp', from: 46.5, to: 50.5, text: 'ШАЙЛО: ТЫСЯЧИ ПОГИБШИХ', y: 640, rot: 3},
  {k: 'counter', from: 53, to: 59, n: 22000, text: 'ПОТЕРЬ ЗА ОДИН ДЕНЬ', y: 1030, plus: true},
  {k: 'card', from: 58.2, to: 61.1, name: 'РОБЕРТ ЛИ', text: 'ЛУЧШИЙ ГЕНЕРАЛ ЮГА ОТСТУПАЕТ', portrait: 'lee', who: 'Л'},
  {k: 'card', from: 61, to: 65, name: '1 ЯНВАРЯ 1863', text: 'РАБЫ В МЯТЕЖНЫХ ШТАТАХ СВОБОДНЫ', y: 1040, who: '★'},
  {k: 'counter', from: 74.5, to: 82, n: 51000, text: 'ПОТЕРЬ ЗА ТРИ ДНЯ', y: 1030, plus: true},
  {k: 'stamp', from: 80.5, to: 84.5, text: 'АТАКА ПИКЕТТА РАЗБИТА', y: 700, rot: -4},
  {k: 'stamp', from: 87, to: 91, text: 'ВИКСБЕРГ СДАЛСЯ', y: 640, rot: 4, color: '#7FB6FF'},
  {k: 'card', from: 91, to: 95, name: 'ГРАНТ', text: 'КОНФЕДЕРАЦИЯ РАЗРЕЗАНА ПОПОЛАМ', portrait: 'grant', who: 'Г'},
  {k: 'counter', from: 100, to: 105.5, n: 300, text: 'МИЛЬ ДО ОКЕАНА', y: 560, plus: true},
  {k: 'card', from: 106, to: 112.5, name: 'ШЕРМАН', text: 'ЖЖЁТ СКЛАДЫ, МОСТЫ И ЖЕЛЕЗНЫЕ ДОРОГИ', portrait: 'sherman', who: 'Ш', y: 1040},
  {k: 'stamp', from: 116.2, to: 120.2, text: 'РИЧМОНД ПАЛ', y: 1070, rot: -5},
  {k: 'card', from: 121.2, to: 126.5, name: 'АППОМАТТОКС', text: 'ЛИ СДАЁТСЯ ГРАНТУ', portrait: 'lee', who: 'Л', y: 1040},
  {k: 'card', from: 127.2, to: 131, name: 'ТЕАТР ФОРДА · 1865', text: 'ДЖОН БУТ СТРЕЛЯЕТ В ЛИНКОЛЬНА', portrait: 'lincoln', who: 'Л', y: 640},
  {k: 'counter', from: 131, to: 135, n: 620000, text: 'ПОГИБШИХ', y: 540},
];
export type Path = {fire?: boolean; from: number; to: number; pts: [number, number][]; color: string; dur: number; arrow?: boolean; w?: number};
export const PATHS: Path[] = [
  {from: 31, to: 38, pts: BLOCKADE, color: '#FFC531', dur: 4.5, w: 5},
  {from: 40, to: 45, pts: RETREAT, color: '#2F63C4', dur: 1.2, arrow: true, w: 5},
  {from: 66, to: 82, pts: LEE_NORTH, color: '#C8372D', dur: 5, arrow: true, w: 6},
  {from: 84, to: 95, pts: MISSISSIPPI, color: '#6FC3FF', dur: 4, w: 6},
  {from: 95.2, to: 99.4, pts: GRANT, color: '#6FC3FF', dur: 3.2, arrow: true, w: 6},
  {from: 99, to: 116, pts: MARCH, color: '#FFC531', dur: 11, arrow: true, w: 6, fire: true},
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string};
export const MARKERS: Marker[] = [
  {from: 25, to: 30.3, at: CITY.sumter, label: 'ФОРТ САМТЕР', color: C.accent}, {from: 38, to: 44.5, at: CITY.bullrun, label: 'БУЛЛ-РАН'},
  {from: 46, to: 50.5, at: CITY.shiloh, label: 'ШАЙЛО'}, {from: 52.5, to: 59, at: CITY.antietam, label: 'ЭНТИТЕМ'},
  {from: 71, to: 85, at: CITY.gettysburg, label: 'ГЕТТИСБЕРГ', color: C.accent}, {from: 86, to: 95, at: CITY.vicksburg, label: 'ВИКСБЕРГ', color: C.accent},
  {from: 95.3, to: 97.2, at: [-77.7, 38.3], label: 'ВИЛДЕРНЕСС'}, {from: 97.3, to: 99.3, at: [-77.4, 37.2], label: 'ПИТЕРСБЕРГ'},
  {from: 99, to: 116, at: CITY.atlanta, label: 'АТЛАНТА'}, {from: 111, to: 116, at: CITY.savannah, label: 'САВАННА'},
  {from: 115.5, to: 121, at: CITY.richmond, label: 'РИЧМОНД'}, {from: 120.5, to: 127, at: CITY.appomattox, label: 'АППОМАТТОКС', color: C.accent},
  {from: 135, to: 150, at: CITY.gettysburg, label: 'ГЕТТИСБЕРГ', color: C.accent}, {from: 135, to: 150, at: CITY.vicksburg, label: 'ВИКСБЕРГ', color: C.accent},
];

export type Plate = {pos?: string; from: number; to: number; img: string; cap: string; rot: number};
export const PLATES: Plate[] = [
  {from: 33.3, to: 37.0, img: 'anaconda', cap: 'ПЛАН «АНАКОНДА» · КАРИКАТУРА 1861', rot: 1.3, pos: '50% 0%'},
  {from: 39.0, to: 42.8, img: 'bullrun', cap: 'БУЛЛ-РАН · ИЮЛЬ 1861 · ЛИТОГРАФИЯ', rot: -1.5},
  {from: 61.2, to: 64.9, img: 'proclamation', cap: 'ЧТЕНИЕ ПРОКЛАМАЦИИ · ГРАВЮРА', rot: 1.2},
  {from: 24.8, to: 28.4, img: 'sumter', cap: 'ФОРТ САМТЕР · 12 АПРЕЛЯ 1861 · ИЛЛЮСТРАЦИЯ', rot: -1.6},
  {from: 53.4, to: 58.0, img: 'antietam', cap: 'ЭНТИТЕМ · СЕНТЯБРЬ 1862', rot: 1.4},
  {from: 75.4, to: 80.6, img: 'gettysburg', cap: 'ГЕТТИСБЕРГ · ИЮЛЬ 1863', rot: -1.3},
  {from: 106.4, to: 110.9, img: 'atlanta', cap: 'РАЗРУШЕННАЯ ЖЕЛЕЗНАЯ ДОРОГА · 1864', rot: 1.5},
  {from: 116.4, to: 120.1, img: 'richmond', cap: 'РИЧМОНД В РУИНАХ · 1865', rot: -1.4},
  {from: 121.6, to: 126.2, img: 'appomattox', cap: 'ДОМ МАКЛИНА · АППОМАТТОКС · 1865', rot: 1.2},
];
