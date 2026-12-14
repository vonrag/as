import {C} from './theme';
import {project, CITY, PLAN_N, PLAN_S, ATK_N, ATK_S, ATK_S2, SOV_ORL, SOV_BEL, SOV_KHA, BLAST_N, BLAST_S} from './geo';

export type Cam = {t: number; at: [number, number]; z: number};
const CAM_RAW: Cam[] = [
  {t: 0, at: [35.8, 51.6], z: 1.6}, {t: 14, at: [35.8, 51.6], z: 1.6},
  {t: 17.5, at: [37.0, 51.6], z: 1.15}, {t: 22, at: [35.8, 51.6], z: 1.6}, {t: 29.5, at: [35.8, 51.6], z: 1.7},
  {t: 32, at: [36.5, 52.7], z: 2.6}, {t: 37.5, at: [36.4, 52.3], z: 2.2},
  {t: 40, at: [36.1, 51.7], z: 1.9}, {t: 48, at: [36.3, 51.8], z: 2.4},
  {t: 55, at: [36.4, 52.4], z: 4.6}, {t: 64, at: [36.35, 52.3], z: 4.6},
  {t: 66, at: [36.45, 50.95], z: 4.0}, {t: 75.5, at: [36.5, 51.0], z: 4.4},
  {t: 77, at: [36.74, 51.04], z: 5}, {t: 88.5, at: [36.74, 51.04], z: 5},
  {t: 98, at: [36.0, 51.7], z: 1.6}, {t: 106, at: [36.0, 51.7], z: 1.6},
  {t: 108.5, at: [36.5, 52.4], z: 3.0}, {t: 114, at: [36.5, 51.2], z: 1.9},
  {t: 121.4, at: [36.1, 50.6], z: 2.4}, {t: 128, at: [36.0, 51.4], z: 1.6}, {t: 135, at: [36.6, 51.4], z: 1.2}, {t: 160, at: [36.6, 51.4], z: 1.2},
];
const ZOOM_RATE = 0.11, PAN_RATE = 105, MIN_GAP = 0.15;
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
      for (let j = i - 2; j >= 0; j--) { if (out[j].t > out[j + 1].t - MIN_GAP) out[j].t = Math.max(0, out[j + 1].t - MIN_GAP); else break; }
    }
  }
  return out;
}
export const CAM: Cam[] = retime(CAM_RAW);

// ── календарь: время ролика → дата ──
const D = (m: number, d: number, y = 1943) => Date.UTC(y, m - 1, d) / 86400000;
const ANCH: [number, number][] = [
  [0, D(7, 5)], [16.8, D(7, 5)], [17.0, D(2, 5)], [20.2, D(3, 15)], [29, D(4, 20)], [36.5, D(6, 1)], [52.6, D(7, 4)], [52.9, D(7, 5)], [55.0, D(7, 5)], [64.5, D(7, 12)],
  [64.9, D(7, 5)], [75.0, D(7, 11)], [76.7, D(7, 12)], [88.5, D(7, 12)], [89.7, D(7, 13)], [106.5, D(7, 13)], [106.9, D(7, 12)], [111.0, D(7, 12)], [112.0, D(8, 3)], [114.8, D(8, 3)], [115.0, D(8, 5)], [121.3, D(8, 5)], [121.5, D(8, 23)], [200, D(8, 23)],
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
  const start = D(7, 5), n = day - start + 1;
  return {text: `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`, year: String(dt.getUTCFullYear()), n: n >= 1 ? n : 0};
}

export const FRONT_TL: {t: number; f: 'F0' | 'F1' | 'F2' | 'F3'}[] = [
  {t: 0, f: 'F0'}, {t: 55.0, f: 'F0'}, {t: 74.5, f: 'F1'}, {t: 113.5, f: 'F1'}, {t: 116.0, f: 'F2'}, {t: 121.0, f: 'F2'}, {t: 124.5, f: 'F3'},
];
export const LABELS: {t: string; at: [number, number]}[] = [
  {t: 'УКРАИНА', at: [35.0, 49.45]}, {t: 'РОССИЯ', at: [38.9, 52.3]}, {t: 'СЕЙМ', at: [35.55, 51.62]},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
export const CALLS: Call[] = [
  {k: 'counter', from: 7.4, to: 10.0, n: 2, text: 'МЕСЯЦА ОТКЛАДЫВАЛИ УДАР', y: 560},
  {k: 'stamp', from: 10.3, to: 13.2, text: 'ДЕНЬ И ЧАС ИЗВЕСТНЫ', y: 640, rot: -4, color: C.accent},
  {k: 'stamp', from: 20.4, to: 23.8, text: 'КУРСКИЙ ВЫСТУП', y: 640, rot: -4, color: '#FFFFFF'},
  {k: 'stamp', from: 27.0, to: 29.8, text: 'ОКРУЖИТЬ АРМИИ', y: 640, rot: 4},
  {k: 'stamp', from: 33.0, to: 36.3, text: '«ТИГРЫ» И «ПАНТЕРЫ»', y: 1050, rot: -4, color: '#FFFFFF'},
  {k: 'stamp', from: 36.6, to: 39.5, text: 'КАЖДЫЙ МЕСЯЦ ПРОТИВ НИХ', y: 640, rot: 4},
  {k: 'counter', from: 43.9, to: 46.6, n: 8, text: 'РУБЕЖЕЙ ОБОРОНЫ', y: 560},
  {k: 'stamp', from: 48.3, to: 51.7, text: 'БЬЁМ ПЕРВЫМИ', y: 1050, rot: 4},
  {k: 'stamp', from: 53.0, to: 55.2, text: '5 ИЮЛЯ · УДАР', y: 640, rot: -4, color: '#FFFFFF'},
  {k: 'card', from: 55.3, to: 59.0, name: 'МОДЕЛЬ · 9-Я АРМИЯ', text: 'СЕВЕРНЫЙ УДАР ОТ ОРЛА', y: 1040, who: 'М'},
  {k: 'counter', from: 59.6, to: 62.9, n: 12, text: 'КМ ЗА НЕДЕЛЮ БОЁВ', y: 560},
  {k: 'stamp', from: 63.0, to: 65.3, text: 'ПОНЫРИ · СТОП', y: 640, rot: -4},
  {k: 'counter', from: 69.4, to: 72.4, n: 35, text: 'КМ ВГЛУБЬ ОБОРОНЫ', y: 560},
  {k: 'stamp', from: 72.6, to: 75.3, text: 'КУРСК ЕЩЁ ДАЛЕКО', y: 640, rot: 4, color: C.accent},
  {k: 'stamp', from: 79.6, to: 82.6, text: 'ВСТРЕЧНЫЙ БОЙ', y: 1050, rot: -4},
  {k: 'stamp', from: 82.8, to: 85.4, text: 'СОТНИ ТАНКОВ', y: 640, rot: 4, color: '#FFFFFF'},
  {k: 'stamp', from: 85.9, to: 88.9, text: 'НЕ ПРОРВАЛИСЬ', y: 640, rot: -4},
  {k: 'card', from: 89.8, to: 92.4, name: 'ГИТЛЕР · СОВЕЩАНИЕ', text: 'ВЫЗЫВАЕТ КОМАНДУЮЩИХ', y: 1040, who: 'Г'},
  {k: 'stamp', from: 92.6, to: 96.6, text: 'СИЦИЛИЯ · 10 ИЮЛЯ', y: 640, rot: 4, color: C.accent},
  {k: 'stamp', from: 99.0, to: 102.6, text: 'ОПЕРАЦИЯ ОСТАНОВЛЕНА', y: 640, rot: -4},
  {k: 'stamp', from: 103.4, to: 106.6, text: 'ТАНКИ НИЧЕГО НЕ РЕШИЛИ', y: 640, rot: 4, color: '#FFFFFF'},
  {k: 'stamp', from: 106.9, to: 109.3, text: 'КОНТРНАСТУПЛЕНИЕ', y: 640, rot: -4},
  {k: 'stamp', from: 110.0, to: 113.0, text: 'УДАР ПОД ОРЛОМ', y: 1050, rot: 4},
  {k: 'stamp', from: 115.5, to: 118.8, text: 'ОРЁЛ И БЕЛГОРОД', y: 1050, rot: -4},
  {k: 'stamp', from: 119.1, to: 122.0, text: 'ПЕРВЫЙ САЛЮТ ВОЙНЫ', y: 640, rot: 4, color: C.accent},
  {k: 'stamp', from: 122.3, to: 124.7, text: 'ХАРЬКОВ · 23 АВГУСТА', y: 1050, rot: -4},
  {k: 'counter', from: 124.8, to: 127.2, n: 50, text: 'ДНЕЙ БИТВЫ', y: 560},
  {k: 'stamp', from: 127.4, to: 129.8, text: 'СОТНИ ТЫСЯЧ ПОТЕРЬ', y: 640, rot: -4},
  {k: 'stamp', from: 130.0, to: 135.4, text: 'НЕМЦЫ ТОЛЬКО ОТХОДЯТ', y: 640, rot: 4, color: C.accent},
];
export type Path = {fire?: boolean; from: number; to: number; pts: [number, number][]; color: string; dur: number; arrow?: boolean; w?: number};
const GR = '#9AA3B5';
export const PATHS: Path[] = [
  {from: 24.4, to: 30.5, pts: PLAN_N, color: GR, dur: 3.2, arrow: true, w: 8},
  {from: 25.0, to: 30.5, pts: PLAN_S, color: GR, dur: 3.2, arrow: true, w: 8},
  {from: 47.8, to: 53.6, pts: BLAST_N, color: C.south, dur: 2.5, fire: true, w: 3},
  {from: 48.2, to: 53.6, pts: BLAST_S, color: C.south, dur: 2.5, fire: true, w: 3},
  {from: 55.2, to: 64.8, pts: ATK_N, color: GR, dur: 7.5, arrow: true, w: 8},
  {from: 65.8, to: 75.6, pts: ATK_S, color: GR, dur: 8, arrow: true, w: 8},
  {from: 66.4, to: 75.6, pts: ATK_S2, color: GR, dur: 8, arrow: true, w: 8},
  {from: 109.4, to: 116.2, pts: SOV_ORL, color: C.south, dur: 5, arrow: true, w: 9},
  {from: 112.4, to: 118.4, pts: SOV_BEL, color: C.south, dur: 3.5, arrow: true, w: 9},
  {from: 118.8, to: 124.2, pts: SOV_KHA, color: C.south, dur: 3.5, arrow: true, w: 9},
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string};
export const MARKERS: Marker[] = [
  {from: 0.8, to: 13.5, at: CITY.kursk, label: 'КУРСК', color: '#FFFFFF'},
  {from: 21.8, to: 31, at: CITY.kursk, label: 'КУРСК', color: '#FFFFFF'},
  {from: 31.2, to: 38, at: CITY.orel, label: 'ОРЁЛ', color: GR},
  {from: 53.5, to: 66, at: CITY.ponyri, label: 'ПОНЫРИ', color: C.accent},
  {from: 55.5, to: 62, at: CITY.orel, label: 'ОРЁЛ', color: GR},
  {from: 65.8, to: 76, at: CITY.belgorod, label: 'БЕЛГОРОД', color: GR},
  {from: 77.0, to: 89, at: CITY.prokhorovka, label: 'ПРОХОРОВКА', color: C.accent},
  {from: 110.0, to: 119, at: CITY.orel, label: 'ОРЁЛ', color: '#FFFFFF'},
  {from: 113.0, to: 121, at: CITY.belgorod, label: 'БЕЛГОРОД', color: '#FFFFFF'},
  {from: 122.2, to: 130, at: CITY.kharkov, label: 'ХАРЬКОВ', color: '#FFFFFF'},
];
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number};
export const PLATES: Plate[] = [
  {from: 0.9, to: 3.6, img: 'prep', cap: 'ПЕРЕД ШТУРМОМ · ИЮЛЬ 1943', rot: -1.3},
  {from: 17.3, to: 20.2, img: 'hitler', cap: 'ГИТЛЕР · 1943', rot: 1.2, pos: '50% 25%'},
  {from: 31.2, to: 36.4, img: 'tiger', cap: 'ТАНК «ТИГР»', rot: -1.2, pos: '50% 50%'},
  {from: 39.9, to: 43.8, img: 'trench', cap: 'ОБОРОНА · ТРАНШЕИ И МИНЫ', rot: 1.3},
  {from: 47.6, to: 52.2, img: 'artillery', cap: 'АРТИЛЛЕРИЯ БЬЁТ ПЕРВОЙ', rot: -1.2, pos: '50% 45%'},
  {from: 55.3, to: 58.9, img: 'model', cap: 'ВАЛЬТЕР МОДЕЛЬ', rot: 1.2, fit: 'contain'},
  {from: 66.0, to: 69.3, img: 'tanks', cap: 'ТАНКИ ВЕРМАХТА · ЮЖНЫЙ УЧАСТОК', rot: -1.3, pos: '50% 50%'},
  {from: 77.0, to: 82.5, img: 'prokhorovka', cap: 'ПРОХОРОВКА · 12 ИЮЛЯ', rot: 1.3, pos: '50% 50%'},
  {from: 89.8, to: 92.4, img: 'hitler', cap: 'ГИТЛЕР ОСТАНАВЛИВАЕТ ОПЕРАЦИЮ', rot: -1.2, pos: '50% 25%'},
  {from: 115.2, to: 118.9, img: 'orel', cap: 'ОРЁЛ ОСВОБОЖДЁН · АВГУСТ 1943', rot: 1.2, pos: '50% 50%'},
  {from: 122.4, to: 124.7, img: 'kharkov', cap: 'ХАРЬКОВ · 23 АВГУСТА', rot: -1.3, pos: '50% 100%'},
];
