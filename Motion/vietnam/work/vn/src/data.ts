import {C} from './theme';
import {CITY, TRAIL, DANANG_LAND, WITHDRAW, FINAL_PUSH, project} from './geo';

export type Cam = {t: number; at: [number, number]; z: number};
const CAM_RAW: Cam[] = [
  {t: 0, at: [107, 15], z: 1.35}, {t: 3, at: [106.8, 15.5], z: 1.45}, {t: 10, at: [106.5, 15.5], z: 1.6},
  {t: 12, at: [106.5, 15.5], z: 1.6}, {t: 13.5, at: [103.5, 21], z: 3.0}, {t: 18, at: [104.2, 20.8], z: 3.2},
  {t: 20, at: [107.5, 15], z: 1.7}, {t: 24, at: [107, 17], z: 2.3}, {t: 28, at: [107, 17], z: 2.6},
  {t: 30, at: [107.5, 19.5], z: 2.4}, {t: 36, at: [107.8, 19.6], z: 3.0}, {t: 38.5, at: [106, 19.2], z: 2.2},
  {t: 45, at: [106.2, 18.4], z: 2.3}, {t: 47, at: [109, 16.2], z: 3.6}, {t: 52, at: [109, 16.2], z: 3.9},
  {t: 54, at: [107, 15], z: 1.7}, {t: 56, at: [105.6, 18], z: 2.6}, {t: 64, at: [106.2, 15.2], z: 2.5},
  {t: 72, at: [106.6, 12.8], z: 2.5}, {t: 80, at: [107, 14], z: 1.7},
  {t: 83, at: [107.2, 12.5], z: 2.0}, {t: 88, at: [106.7, 10.9], z: 3.4}, {t: 92, at: [107.6, 16.4], z: 3.3},
  {t: 98, at: [107, 13.5], z: 1.9}, {t: 105, at: [108, 14], z: 1.5}, {t: 125, at: [109, 14], z: 1.4},
  {t: 127, at: [107.5, 12.5], z: 2.0}, {t: 134, at: [107.3, 12], z: 1.9}, {t: 140, at: [106.9, 10.9], z: 3.2},
  {t: 145, at: [107, 14.5], z: 1.6}, {t: 155, at: [107, 14.5], z: 1.5},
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
  {from: 12, to: 20, main: 'МАЙ', year: '1954', sub: 'ДЬЕНБЬЕНФУ'}, {from: 20, to: 30, main: 'ИЮЛЬ', year: '1954', sub: 'ЖЕНЕВА'},
  {from: 30, to: 40, main: 'АВГУСТ', year: '1964', sub: 'ТОНКИНСКИЙ ЗАЛИВ'}, {from: 40, to: 46, main: 'МАРТ', year: '1965', sub: 'БОМБЁЖКИ'},
  {from: 46, to: 55, main: 'МАРТ', year: '1965', sub: 'ДАНАНГ'}, {from: 55, to: 80, main: '1965–1972', year: '', sub: 'ВОЙНА БЕЗ ФРОНТА'},
  {from: 80, to: 105, main: '30 ЯНВАРЯ', year: '1968', sub: 'ТЕТ'}, {from: 105, to: 113, main: 'ФЕВРАЛЬ', year: '1968', sub: 'КРОНКАЙТ'},
  {from: 113, to: 125, main: '1969', year: '', sub: 'ВЬЕТНАМИЗАЦИЯ'}, {from: 125, to: 132, main: '27 ЯНВАРЯ', year: '1973', sub: 'ПАРИЖ'},
  {from: 132, to: 145, main: '30 АПРЕЛЯ', year: '1975', sub: 'САЙГОН'},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
export const CALLS: Call[] = [
  {k: 'counter', from: 0.3, to: 5.5, n: 58000, text: 'ПОГИБШИХ АМЕРИКАНЦЕВ', y: 540},
  {k: 'counter', from: 5.6, to: 9.0, n: 7000000, text: 'ТОНН БОМБ', y: 540, plus: true},
  {k: 'stamp', from: 9.2, to: 12.0, text: 'ПОРАЖЕНИЕ', y: 640, rot: -5},
  {k: 'stamp', from: 24, to: 28, text: 'РАЗДЕЛ', y: 1050, rot: -5},
  {k: 'card', from: 36, to: 42, name: 'ДЖОНСОН · 1964', text: 'КОНГРЕСС РАЗВЯЗЫВАЕТ ПРЕЗИДЕНТУ РУКИ', portrait: 'johnson', who: 'Д', y: 1040},
  {k: 'counter', from: 52, to: 56.5, n: 543000, text: 'АМЕРИКАНЦЕВ ВО ВЬЕТНАМЕ', y: 560, plus: true},
  {k: 'card', from: 59, to: 65.5, name: 'ВОЙНА БЕЗ ФРОНТА', text: 'ДНЁМ ДЕРЕВНЯ, НОЧЬЮ ОБСТРЕЛ', y: 1040, who: '?'},
  {k: 'card', from: 69, to: 75, name: 'ХО ШИ МИН', text: 'СЕВЕР ГОТОВ К ЛЮБЫМ ПОТЕРЯМ', portrait: 'ho', who: 'Х', y: 1040},
  {k: 'stamp', from: 76, to: 80, text: 'ТРОПА ЖИВЁТ', y: 640, rot: 4, color: C.accent},
  {k: 'counter', from: 82, to: 88, n: 100000, text: 'БОЙЦОВ · 100 ГОРОДОВ', y: 540},
  {k: 'stamp', from: 90, to: 94, text: 'ПОСОЛЬСТВО США', y: 1060, rot: -4},
  {k: 'stamp', from: 100, to: 105, text: 'ДОВЕРИЕ РУШИТСЯ', y: 640, rot: 4},
  {k: 'card', from: 105.5, to: 111.5, name: 'КРОНКАЙТ · CBS', text: 'ВОЙНА ЗАШЛА В ТУПИК', portrait: 'cronkite', who: 'К', y: 560},
  {k: 'stamp', from: 117, to: 120, text: 'ДЖОНСОН УХОДИТ', y: 1050, rot: -4},
  {k: 'card', from: 120, to: 125, name: 'НИКСОН', text: 'ПОЧЁТНЫЙ МИР И ВЫВОД ВОЙСК', portrait: 'nixon', who: 'Н', y: 1040},
  {k: 'stamp', from: 125, to: 129, text: 'МИР', y: 640, rot: -5, color: '#7FB6FF'},
  {k: 'counter', from: 139.5, to: 145, n: 2000000, text: 'ВЬЕТНАМЦЕВ ПОГИБЛО · 2–3 МЛН', y: 1010, plus: true},
];
export type Path = {fire?: boolean; from: number; to: number; pts: [number, number][]; color: string; dur: number; arrow?: boolean; w?: number};
const off = (p: [number, number][], dlat: number): [number, number][] => p.map(q => [q[0], q[1] + dlat]);
export const PATHS: Path[] = [
  {from: 38.5, to: 46, pts: [[103.5, 21.4], [105.0, 21.0], [106.0, 20.2], [106.1, 19.0], [106.2, 17.9]], color: C.fire, dur: 6, w: 5, fire: true},
  {from: 46.5, to: 52, pts: DANANG_LAND, color: '#FFFFFF', dur: 2.2, arrow: true, w: 7},
  {from: 56, to: 80, pts: TRAIL, color: C.accent, dur: 14, arrow: true, w: 7},
  {from: 70, to: 76, pts: TRAIL, color: C.fire, dur: 5, w: 5, fire: true},
  {from: 118, to: 127, pts: WITHDRAW, color: '#FFFFFF', dur: 4, arrow: true, w: 7},
  {from: 118.6, to: 127, pts: off(WITHDRAW, -1.6), color: '#FFFFFF', dur: 4, arrow: true, w: 7},
  {from: 119.2, to: 127, pts: off(WITHDRAW, 1.6), color: '#FFFFFF', dur: 4, arrow: true, w: 7},
  {from: 130, to: 140, pts: FINAL_PUSH, color: C.south, dur: 8, arrow: true, w: 9},
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string};
export const MARKERS: Marker[] = [
  {from: 18.6, to: 23, at: CITY.dienbienphu, label: 'ДЬЕНБЬЕНФУ', color: C.accent},
  {from: 20, to: 29, at: CITY.dmz, label: '17-Я ПАРАЛЛЕЛЬ', color: '#FFFFFF'},
  {from: 30.5, to: 40, at: CITY.tonkin, label: 'ТОНКИНСКИЙ ЗАЛИВ', color: C.accent},
  {from: 47, to: 55, at: CITY.danang, label: 'ДАНАНГ', color: '#FFFFFF'},
  {from: 84, to: 99, at: CITY.hue, label: 'ХЮЭ', color: C.south}, {from: 86, to: 104, at: CITY.saigon, label: 'САЙГОН', color: C.south},
  {from: 132, to: 145, at: CITY.saigon, label: 'САЙГОН', color: C.accent},
];
export const TET_START = 84.2, TET_END = 98;

export type Plate = {pos?: string; from: number; to: number; img: string; cap: string; rot: number};
export const PLATES: Plate[] = [
  {from: 13, to: 18.5, img: 'dienbienphu', cap: 'ДЬЕНБЬЕНФУ · 1954', rot: -1.4},
  {from: 47, to: 52, img: 'danang', cap: 'МОРПЕХИ В ДАНАНГЕ · МАРТ 1965', rot: 1.3},
  {from: 61, to: 67, img: 'huey', cap: 'ВЕРТОЛЁТЫ «ХЬЮИ» НАД ДЖУНГЛЯМИ', rot: -1.2},
  {from: 74, to: 79, img: 'trail', cap: 'ТРОПА ХО ШИ МИНА · НОСИЛЬЩИКИ', rot: 1.4},
  {from: 88, to: 94, img: 'hue', cap: 'БОЙ ЗА ХЮЭ · 1968', rot: -1.3},
  {from: 112, to: 117, img: 'antiwar', cap: 'АНТИВОЕННЫЙ МАРШ · США', rot: 1.2},
  {from: 132, to: 137.5, img: 'roof', cap: 'САЙГОН · 29 АПРЕЛЯ 1975', rot: -1.4},
  {from: 138, to: 143, img: 'tank', cap: 'ТАНК У ДВОРЦА · 30 АПРЕЛЯ 1975', rot: 1.3},
];
