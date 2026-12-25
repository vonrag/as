import {C} from './theme';
import {CITY, INVADE_N, INVADE_W, PANJ, AID_1, AID_2, REFUGEE_PK, REFUGEE_IR, WITHDRAW_N, project} from './geo';

export type Cam = {t: number; at: [number, number]; z: number};
const CAM_RAW: Cam[] = [
  {t: 0, at: [67, 34], z: 1.05}, {t: 12, at: [67.5, 35], z: 1.35}, {t: 15.5, at: [67.3, 36.6], z: 2.2},
  {t: 26, at: [68.2, 35.5], z: 2.4}, {t: 33, at: [66.5, 33.5], z: 1.5}, {t: 40, at: [65.5, 33], z: 1.8},
  {t: 55, at: [66.5, 33.5], z: 1.5}, {t: 59, at: [69.8, 35.2], z: 3.2}, {t: 73, at: [69.6, 35], z: 3.2},
  {t: 78, at: [68.5, 33], z: 1.4}, {t: 90, at: [68.5, 32.8], z: 1.35}, {t: 94, at: [70.3, 33.8], z: 2.6},
  {t: 110, at: [70, 33.5], z: 2.4}, {t: 114, at: [67, 34], z: 1.4}, {t: 125, at: [67, 34], z: 1.4},
  {t: 128, at: [68, 36], z: 1.8}, {t: 141, at: [67.5, 36.8], z: 2.2}, {t: 144, at: [67, 34], z: 1.2}, {t: 156, at: [67, 34], z: 1.2},
];


// Ограничение скорости камеры: плавные, длинные приближения и отдаления (как в референсе).
// Момент ПРИБЫТИЯ в точку не меняется (он привязан к событию), а старт движения сдвигается раньше.
const ZOOM_RATE = 0.085;  // ln(z)/с
const PAN_RATE = 105;    // пикселей экрана/с
const MIN_GAP = 0.15;
function retime(src: Cam[]): Cam[] {
  const out: Cam[] = src.map(c => ({...c}));
  for (let i = out.length - 1; i >= 1; i--) {
    const a = out[i - 1], b = out[i];
    const pa = project(a.at[0], a.at[1]), pb = project(b.at[0], b.at[1]);
    const dz = Math.abs(Math.log(b.z / a.z));
    const pan = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) * 1.108 * Math.sqrt(a.z * b.z);
    const need = Math.max(dz / ZOOM_RATE, pan / PAN_RATE);
    if (b.t - a.t < need) {
      a.t = Math.max(0, b.t - need);
      // сдвигаем предыдущие точки (обычно «удержание» плана) раньше, чтобы не пересекаться
      for (let j = i - 2; j >= 0; j--) { if (out[j].t > out[j + 1].t - MIN_GAP) out[j].t = Math.max(0, out[j + 1].t - MIN_GAP); else break; }
    }
  }
  return out;
}
export const CAM: Cam[] = retime(CAM_RAW);

export const PILLS: {from: number; to: number; main: string; year: string; sub: string}[] = [
  {from: 0, to: 15, main: 'ДЕКАБРЬ', year: '1979', sub: 'АФГАНИСТАН'}, {from: 15, to: 33, main: '25 ДЕКАБРЯ', year: '1979', sub: 'ВВОД ВОЙСК'},
  {from: 33, to: 58, main: '1980', year: '', sub: 'ГОРОДА И ГОРЫ'}, {from: 58, to: 75, main: '1980–1985', year: '', sub: 'ПАНДЖШЕР'},
  {from: 75, to: 92, main: 'ПОМОЩЬ', year: '', sub: 'ИЗ-ЗА ГРАНИЦЫ'}, {from: 92, to: 112, main: '1986', year: '', sub: '«СТИНГЕРЫ»'},
  {from: 112, to: 125, main: 'ЦЕНА', year: '', sub: 'ВОЙНЫ'}, {from: 125, to: 142, main: '15 ФЕВРАЛЯ', year: '1989', sub: 'ВЫВОД ВОЙСК'},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
export const CALLS: Call[] = [
  {k: 'stamp', from: 5, to: 9.5, text: 'НА НЕСКОЛЬКО МЕСЯЦЕВ', y: 600, rot: -3, color: '#FFFFFF'},
  {k: 'stamp', from: 10, to: 14.5, text: '10 ЛЕТ', y: 640, rot: -5},
  {k: 'stamp', from: 25, to: 29, text: 'ДВОРЕЦ АМИНА', y: 1050, rot: -4},
  {k: 'card', from: 44, to: 52, name: 'ГОРНЫЕ ДОРОГИ', text: 'ДНЁМ КОЛОННА ПРОХОДИТ, НОЧЬЮ ДОРОГА СНОВА ЧУЖАЯ', y: 1040, who: '?'},
  {k: 'counter', from: 62, to: 70, n: 9, text: 'ШТУРМОВ ДОЛИНЫ ЗА 5 ЛЕТ', y: 560},
  {k: 'counter', from: 82, to: 86.2, n: 5000000, text: 'БЕЖЕНЦЕВ В ПАКИСТАН И ИРАН', y: 1010, plus: true},
  {k: 'counter', from: 113, to: 117, n: 100000, text: 'СОВЕТСКИХ ВОЕННЫХ', y: 560, plus: true},
  {k: 'counter', from: 117, to: 121, n: 15000, text: 'ПОГИБЛО', y: 560, plus: true},
  {k: 'card', from: 121, to: 125, name: 'ПОТЕРИ АФГАНЦЕВ', text: 'СОТНИ ТЫСЯЧ', y: 1040, who: '?'},
  {k: 'stamp', from: 143.2, to: 148, text: '1992 · РЕЖИМ ПАЛ', y: 1050, rot: -4},
  {k: 'stamp', from: 127, to: 131, text: 'ЖЕНЕВА · АПРЕЛЬ 1988', y: 1050, rot: -4, color: C.accent},
];
export type Path = {fire?: boolean; from: number; to: number; pts: [number, number][]; color: string; dur: number; arrow?: boolean; w?: number};
const PANJ_RUNS: Path[] = Array.from({length: 9}).map((_, i) => ({from: 60 + i * 1.4, to: 60 + i * 1.4 + 1.3, pts: PANJ, color: C.south, dur: 0.9, arrow: true, w: 6}));
export const PATHS: Path[] = [
  {from: 16, to: 24, pts: INVADE_N, color: C.south, dur: 5, arrow: true, w: 8},
  {from: 19, to: 27, pts: INVADE_W, color: C.south, dur: 5, arrow: true, w: 8},
  ...PANJ_RUNS,
  {from: 76, to: 90, pts: AID_1, color: C.accent, dur: 5, arrow: true, w: 7},
  {from: 77, to: 90, pts: AID_2, color: C.accent, dur: 5, arrow: true, w: 7},
  {from: 83, to: 91, pts: REFUGEE_PK, color: '#AAB4C8', dur: 4, arrow: true, w: 6},
  {from: 84, to: 91, pts: REFUGEE_IR, color: '#AAB4C8', dur: 4, arrow: true, w: 6},
  {from: 98, to: 106, pts: [[69.9, 33.4], [70.4, 34.4]], color: C.fire, dur: 4, w: 5, fire: true},
  {from: 127, to: 137, pts: WITHDRAW_N, color: '#FFFFFF', dur: 6, arrow: true, w: 8},
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string};
export const MARKERS: Marker[] = [
  {from: 15.5, to: 25, at: CITY.termez, label: 'ТЕРМЕЗ', color: '#FFFFFF'},
  {from: 21, to: 33, at: CITY.kabul, label: 'КАБУЛ', color: C.accent},
  {from: 38, to: 50, at: CITY.herat, label: 'ГЕРАТ', color: '#FFFFFF'}, {from: 40, to: 52, at: CITY.kandahar, label: 'КАНДАГАР', color: '#FFFFFF'},
  {from: 59, to: 73, at: CITY.panjshir, label: 'ПАНДЖШЕР', color: '#5FD08F'},
  {from: 77, to: 88, at: CITY.peshawar, label: 'ПЕШАВАР', color: C.accent},
  {from: 94, to: 106, at: CITY.khost, label: 'ХОСТ', color: C.fire},
  {from: 129, to: 141, at: CITY.termez, label: 'МОСТ У ТЕРМЕЗА', color: C.accent},
];

export type Plate = {pos?: string; from: number; to: number; img: string; cap: string; rot: number};
export const PLATES: Plate[] = [
  {from: 17.1, to: 23.4, img: 'convoy', cap: 'КОЛОННЫ ВХОДЯТ В АФГАНИСТАН · 1979', rot: -1.4},
  {from: 86.4, to: 95.4, img: 'refugees', cap: 'АФГАНСКИЕ БЕЖЕНЦЫ', rot: 1.3, pos: '50% 50%'},
  {from: 96.8, to: 100.3, img: 'stinger', cap: '«СТИНГЕР»', rot: -1.2, pos: '50% 25%'},
  {from: 100.3, to: 104.2, img: 'heli', cap: 'СОВЕТСКИЙ ВЕРТОЛЁТ В ГОРАХ', rot: 1.2, pos: '50% 45%'},
  {from: 104.2, to: 109.7, img: 'downed', cap: 'СБИТЫЙ ВЕРТОЛЁТ', rot: -1.3, pos: '50% 55%'},
  {from: 133.4, to: 137.8, img: 'leaving', cap: 'ВЫВОД ВОЙСК · 1989', rot: 1.2},
  {from: 138.0, to: 142.2, img: 'gromov', cap: 'ГРОМОВ НА МОСТУ · 15 ФЕВРАЛЯ 1989', rot: -1.3},
];
