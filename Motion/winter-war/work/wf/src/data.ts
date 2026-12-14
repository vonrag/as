import {C} from './theme';
import {
  project, CITY, MAP_W, LL,
  ARW_PET, ARW_SAL, ARW_SUO, ARW_KUH, ARW_LAD, ARW_LAD2, ARW_ISTH, ARW_ISTH2, SHIFT, SHIFT2, DEMAND_LINE, EXCHANGE,
  RAATE_ROAD, SKI1, SKI2, SKI3, ASLT1, ASLT2, ASLT3, ASLT4, TO_VYBORG, EVAC1, EVAC2, EVAC3, BARBAROSSA1, BARBAROSSA2, BARBAROSSA3, MANN,
} from './geo';

export type Cam = {t: number; at: [number, number]; z: number};
const BASE_S = 1080 / MAP_W;
// ── камера ──
const OVN: LL = [29.2, 64.4];     // обзор: вся граница, Ленинград, Петсамо
const LEN: LL = [30.15, 60.12];   // Ленинград и граница, 32 км
const DEM: LL = [29.7, 60.55];    // требование: граница на Перешейке
const KAR: LL = [30.8, 62.3];     // Перешеек + Восточная Карелия
const TER: LL = [29.75, 60.25];   // Терийоки
const FIN: LL = [27.9, 64.4];     // вся Финляндия
const RAA: LL = [29.5, 65.08];    // Раатская дорога
const ISH: LL = [29.2, 60.55];    // Перешеек
const SUM: LL = [28.95, 60.5];    // Summa
const VYB: LL = [28.9, 60.7];     // Выборг
const HAN: LL = [26.4, 60.75];    // Перешеек + Ханко
const EUR: LL = [22.0, 58.0];     // Европа (Германия, Польша, Прибалтика)
// ключи: момент ПРИХОДА камеры в точку; retime() сдвигает предыдущие ключи раньше, если не хватает времени
const CAM_RAW: Cam[] = [
  {t: 0, at: OVN, z: 1.5}, {t: 21.0, at: OVN, z: 1.62},
  {t: 23.9, at: LEN, z: 17}, {t: 27.0, at: LEN, z: 17},
  {t: 29.4, at: DEM, z: 8.5}, {t: 30.4, at: DEM, z: 8.5},
  {t: 32.2, at: KAR, z: 3.3}, {t: 34.6, at: KAR, z: 3.3},
  {t: 36.2, at: OVN, z: 1.5}, {t: 40.0, at: OVN, z: 1.58},
  {t: 41.9, at: TER, z: 14}, {t: 47.2, at: TER, z: 14.8},
  {t: 49.9, at: FIN, z: 1.9}, {t: 51.0, at: FIN, z: 1.9},
  {t: 54.6, at: RAA, z: 22}, {t: 62.5, at: RAA, z: 23.0}, {t: 71.0, at: RAA, z: 22.4},
  {t: 73.4, at: FIN, z: 1.6}, {t: 85.0, at: FIN, z: 1.7},
  {t: 88.0, at: ISH, z: 9}, {t: 89.6, at: SUM, z: 13}, {t: 94.6, at: SUM, z: 13.7},
  {t: 96.4, at: ISH, z: 8.5}, {t: 103.9, at: ISH, z: 9.2},
  {t: 107.0, at: VYB, z: 12.5}, {t: 112.0, at: VYB, z: 13.1},
  {t: 114.2, at: ISH, z: 9}, {t: 116.4, at: ISH, z: 9},
  {t: 118.6, at: HAN, z: 4.2}, {t: 124.4, at: HAN, z: 4.2},
  {t: 126.2, at: FIN, z: 1.85}, {t: 139.0, at: FIN, z: 1.96}, {t: 151.6, at: FIN, z: 1.88},
  {t: 154.6, at: EUR, z: 1.5}, {t: 175, at: EUR, z: 1.58},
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

// ── календарь: время ролика → дата (ДЕНЬ 1 = 30 ноября 1939) ──
const D = (m: number, d: number, y = 1939) => Date.UTC(y, m - 1, d) / 86400000;
const START = D(11, 30);
const ANCH: [number, number][] = [
  [0, D(11, 30)], [14.3, D(11, 30)], [14.9, D(3, 13, 1940)], [18.9, D(3, 13, 1940)], [19.4, D(11, 30)], [22.3, D(11, 30)],
  [22.4, D(10, 15)], [34.4, D(10, 15)], [34.8, D(11, 30)], [39.9, D(11, 30)], [40.3, D(12, 1)], [48.4, D(12, 1)],
  [48.6, D(12, 5)], [58.0, D(12, 27)], [64.0, D(1, 3, 1940)], [70.8, D(1, 8, 1940)],
  [72.4, D(1, 8, 1940)], [72.9, D(12, 14)], [77.2, D(12, 14)], [84.2, D(1, 7, 1940)], [88.9, D(1, 7, 1940)],
  [89.3, D(2, 1, 1940)], [94.9, D(2, 1, 1940)], [95.4, D(2, 11, 1940)], [104.0, D(2, 13, 1940)], [105.2, D(3, 5, 1940)], [112.5, D(3, 5, 1940)],
  [112.9, D(3, 12, 1940)], [116.4, D(3, 12, 1940)], [116.9, D(3, 13, 1940)], [156.0, D(3, 13, 1940)], [158.4, D(6, 22, 1941)], [300, D(6, 22, 1941)],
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
  if (n < 1) return {text: 'ОСЕНЬ', year: '1939', n: 0};
  return {text: `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`, year: String(dt.getUTCFullYear()), n};
}

// ── фронт: фазы 0..3 (граница 1939 · максимум декабря · после мотти · мирный рубеж); на время «возврата в осень 1939» (22–35 с) — снова граница ──
export const FRONT_TL: {t: number; f: number}[] = [
  {t: 0, f: 0}, {t: 4.7, f: 0}, {t: 10.6, f: 1}, {t: 21.4, f: 1}, {t: 22.6, f: 0}, {t: 36.0, f: 0}, {t: 54.0, f: 1}, {t: 63.0, f: 1},
  {t: 69.5, f: 2}, {t: 103.9, f: 2}, {t: 109.8, f: 3}, {t: 400, f: 3},
];
// всплеск «получит больше земли» в хуке и заполнение уступленных земель после мира
export const CEDED_FLASH = {from: 16.5, to: 19.3};
export const PEACE_T = 116.8;
export const FIN_T = 160.3;   // финал: вопрос
export const GER_T = 153.3;   // Германия, Польша → графит
export const BALT_T = 156.2;  // Прибалтика → СССР (1940)

// подписи на карте; z = диапазон масштабов камеры, где подпись видна
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number}[] = [
  {t: 'ФИНЛЯНДИЯ', at: [25.6, 63.7], z: [1, 2.6], sz: 30}, {t: 'СССР', at: [37.2, 62.6], z: [1, 2.6], sz: 30},
  {t: 'ШВЕЦИЯ', at: [16.3, 63.0], z: [1, 2.6]}, {t: 'НОРВЕГИЯ', at: [11.5, 66.0], z: [1, 2.6]},
  {t: 'ЭСТОНИЯ', at: [25.6, 58.7], z: [1.2, 6]}, {t: 'ЛАТВИЯ', at: [24.5, 56.9], z: [1, 3]}, {t: 'ЛИТВА', at: [23.8, 55.3], z: [1, 3]},
  {t: 'ГЕРМАНИЯ', at: [10.4, 52.3], z: [0.8, 2]}, {t: 'ПОЛЬША', at: [19.5, 52.0], z: [0.8, 2]},
  {t: 'БАЛТИЙСКОЕ МОРЕ', at: [19.0, 57.2], z: [0.8, 3]}, {t: 'БАРЕНЦЕВО МОРЕ', at: [34.5, 70.5], z: [1, 3.2]},
  {t: 'ФИНСКИЙ ЗАЛИВ', at: [25.8, 59.72], z: [2.2, 9]}, {t: 'ЛАДОЖСКОЕ ОЗЕРО', at: [31.7, 60.95], z: [2.4, 14]},
  {t: 'ЛАПЛАНДИЯ', at: [26.5, 67.9], z: [1.4, 3]}, {t: 'КАРЕЛИЯ', at: [33.3, 64.5], z: [1.4, 3.2]},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
const RED = '#FF5A4D';
export const CALLS: Call[] = [
  // ── крючок ──
  {k: 'stamp', from: 4.5, to: 6.6, text: 'ВТОРЖЕНИЕ', y: 1050, rot: -4, color: RED},
  {k: 'stamp', from: 7.7, to: 10.2, text: 'В 40+ РАЗ МЕНЬШЕ ЛЮДЕЙ', y: 1050, rot: 3, color: '#FFFFFF'},
  {k: 'counter', from: 11.5, to: 14.1, n: 14, text: 'ДНЕЙ — ОБЕЩАЛ КОМАНДУЮЩИЙ', y: 560},
  {k: 'counter', from: 14.7, to: 18.9, n: 105, text: 'ДНЕЙ ДО МИРА', y: 560},
  {k: 'stamp', from: 16.8, to: 19.2, text: 'БОЛЬШЕ ЗЕМЛИ, ЧЕМ ТРЕБОВАЛ', y: 1050, rot: -3, color: C.accent},
  {k: 'stamp', from: 19.5, to: 22.4, text: 'ПОБЕДИТЬ — И ПРОИГРАТЬ?', y: 640, rot: 3, color: '#FFFFFF'},
  // ── Ленинград ──
  {k: 'counter', from: 24.8, to: 27.4, n: 32, text: 'КМ ДО ГРАНИЦЫ', y: 560},
  {k: 'stamp', from: 28.2, to: 30.8, text: 'ОТОДВИНУТЬ ГРАНИЦУ', y: 1050, rot: -4, color: RED},
  {k: 'stamp', from: 30.9, to: 32.5, text: 'ВЗАМЕН — ЗЕМЛЯ В КАРЕЛИИ', y: 1050, rot: 3, color: C.accent},
  {k: 'stamp', from: 32.8, to: 34.9, text: 'ФИНЛЯНДИЯ: ОТКАЗ', y: 640, rot: -4, color: '#FFFFFF'},
  // ── соотношение сил ──
  {k: 'counter', from: 35.3, to: 37.9, n: 32, text: 'ТАНКА У ФИНЛЯНДИИ', y: 1030},
  {k: 'counter', from: 37.9, to: 40.1, n: 2500, text: 'СОВЕТСКИХ ТАНКОВ', y: 1030},
  {k: 'card', from: 43.0, to: 46.6, who: 'К', name: 'ТЕРИЙОКИ · 1 ДЕКАБРЯ', text: '«ПРАВИТЕЛЬСТВО» КУУСИНЕНА', y: 1040},
  {k: 'stamp', from: 46.9, to: 48.4, text: 'ИСХОД ЯСЕН', y: 640, rot: -4, color: C.accent},
  {k: 'stamp', from: 48.6, to: 50.5, text: 'НО НАСТУПАЕТ ЗИМА', y: 640, rot: 4, color: '#FFFFFF'},
  // ── мороз и мотти ──
  {k: 'counter', from: 50.8, to: 53.2, n: -40, text: 'ГРАДУСОВ · МОРОЗ', y: 560, suf: '°'},
  {k: 'stamp', from: 54.4, to: 58.0, text: 'КОЛОННЫ — НА ДЕСЯТКИ КМ', y: 640, rot: -3, color: RED},
  {k: 'stamp', from: 59.0, to: 62.7, text: 'ЛЫЖНИКИ В БЕЛОМ', y: 1050, rot: 3, color: '#FFFFFF'},
  {k: 'stamp', from: 65.2, to: 67.1, text: '«МОТТИ»', y: 640, rot: -4, color: C.accent},
  {k: 'counter', from: 67.7, to: 70.8, n: 2, text: 'ДИВИЗИИ РАЗГРОМЛЕНЫ', y: 1030},
  // ── мир на стороне Финляндии ──
  {k: 'stamp', from: 71.0, to: 72.6, text: 'МИР — НА СТОРОНЕ ФИНЛЯНДИИ', y: 640, rot: 3, color: '#FFFFFF'},
  {k: 'stamp', from: 74.3, to: 77.1, text: 'ЛИГА НАЦИЙ: СССР ИСКЛЮЧЁН', y: 1050, rot: -3, color: C.accent},
  {k: 'counter', from: 79.5, to: 82.6, n: 3, text: 'ИЗ 5 МАРШАЛОВ РЕПРЕССИРОВАНЫ', y: 560},
  {k: 'stamp', from: 82.7, to: 84.2, text: 'АРМИЯ НЕ СПРАВЛЯЕТСЯ', y: 1050, rot: 4, color: RED},
  {k: 'card', from: 84.3, to: 87.2, who: 'Т', name: 'С. ТИМОШЕНКО', text: 'НОВОЕ КОМАНДОВАНИЕ · 7 ЯНВАРЯ', y: 1040},
  // ── февральский штурм ──
  {k: 'stamp', from: 86.4, to: 88.9, text: 'БОЛЬШЕ ЛЮДЕЙ И МЕТАЛЛА', y: 640, rot: -3, color: '#FFFFFF'},
  {k: 'counter', from: 91.7, to: 95.0, n: 300000, text: 'СНАРЯДОВ ЗА СУТКИ', y: 1030},
  {k: 'counter', from: 97.8, to: 100.0, n: 460000, text: 'СОЛДАТ НА ПЕРЕШЕЙКЕ', y: 560, plus: true},
  {k: 'counter', from: 100.1, to: 101.5, n: 3000, text: 'ТАНКОВ', y: 560},
  {k: 'stamp', from: 101.6, to: 104.0, text: 'ВЫДЕРЖИТ ЛИ ОБОРОНА?', y: 640, rot: 3, color: C.accent},
  // ── прорыв и мир ──
  {k: 'stamp', from: 104.2, to: 105.9, text: 'ОБОРОНА ПРОРВАНА', y: 640, rot: -4, color: RED},
  {k: 'stamp', from: 109.8, to: 112.4, text: 'ЛЮДИ И СНАРЯДЫ — НА ИСХОДЕ', y: 640, rot: 3, color: '#FFFFFF'},
  {k: 'stamp', from: 114.3, to: 116.7, text: 'МИР · 12 МАРТА 1940', y: 1050, rot: -4, color: C.accent},
  // ── условия мира ──
  {k: 'stamp', from: 117.0, to: 119.7, text: 'БОЛЬШЕ, ЧЕМ ТРЕБОВАЛ', y: 640, rot: 3, color: RED},
  {k: 'counter', from: 125.2, to: 127.8, n: 10, text: 'ТЕРРИТОРИИ ФИНЛЯНДИИ', y: 560, plus: true, suf: '%'},
  {k: 'counter', from: 128.0, to: 131.5, n: 422000, text: 'ЧЕЛОВЕК — БЕЗ ДОМА', y: 1030},
  {k: 'stamp', from: 132.7, to: 135.6, text: 'ФИНЛЯНДИЯ — НЕЗАВИСИМА', y: 640, rot: -3, color: '#FFFFFF'},
  {k: 'stamp', from: 134.7, to: 137.7, text: '«ПРАВИТЕЛЬСТВО» ЗАБЫТО', y: 1050, rot: 3, color: C.accent},
  // ── цена ──
  {k: 'stamp', from: 138.0, to: 140.6, text: 'ЗАПЛАЧЕНО ЛЮДЬМИ', y: 640, rot: -3, color: RED},
  {k: 'counter', from: 141.4, to: 145.9, n: 126000, text: 'СОВЕТСКИХ ПОТЕРЬ', y: 560, pre: '≥'},
  {k: 'counter', from: 146.2, to: 148.8, n: 26000, text: 'ФИНСКИХ ПОТЕРЬ', y: 560, plus: true},
  {k: 'stamp', from: 149.0, to: 151.1, text: '5 : 1', y: 640, rot: -4, color: C.accent, size: 150},
  // ── выводы ──
  {k: 'stamp', from: 151.3, to: 153.0, text: 'МИР ДЕЛАЕТ ВЫВОДЫ', y: 640, rot: 3, color: '#FFFFFF'},
  {k: 'stamp', from: 153.4, to: 155.7, text: 'ВИДЯТ СЛАБУЮ АРМИЮ', y: 1050, rot: -3, color: C.accent},
  {k: 'counter', from: 156.1, to: 160.2, n: 15, text: 'МЕСЯЦЕВ ДО НАПАДЕНИЯ', y: 1030},
];

// ── стрелки, маршруты, зоны ──
export type Path = {fire?: boolean; from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string};
const AMB = '#FFC531', WHT = '#E9ECF2', GRY = '#9AA3B5', NONE = 'rgba(0,0,0,0)';
const INV = [ARW_PET, ARW_SAL, ARW_SUO, ARW_KUH, ARW_LAD, ARW_LAD2, ARW_ISTH, ARW_ISTH2];
export const PATHS: Path[] = [
  // вторжение 30 ноября
  ...INV.map((pts, i): Path => ({from: 4.6 + i * 0.16, to: 14.0, pts, color: RED, dur: 2.6, arrow: true, w: 8})),
  // 32 км: линейка от Ленинграда до границы
  {from: 24.9, to: 29.3, pts: [CITY.leningrad, CITY.beloostrov], color: AMB, dur: 1.3, w: 5},
  // требование Сталина: границу — на север
  {from: 28.4, to: 31.8, pts: DEMAND_LINE, color: AMB, dur: 1.4, w: 5, dash: '14 10'},
  {from: 28.6, to: 31.8, pts: SHIFT, color: RED, dur: 1.2, arrow: true, w: 8},
  {from: 28.9, to: 31.8, pts: SHIFT2, color: RED, dur: 1.2, arrow: true, w: 8},
  // соотношение сил: массированный удар по всем направлениям
  ...INV.map((pts, i): Path => ({from: 36.4 + i * 0.12, to: 40.4, pts, color: RED, dur: 2.4, arrow: true, w: 7})),
  // Раатская дорога: колонна растягивается на десятки километров
  {from: 53.3, to: 67.6, pts: RAATE_ROAD, color: RED, dur: 4.2, w: 12, dash: '22 12'},
  // лыжники режут колонну
  {from: 59.6, to: 64.6, pts: SKI1, color: WHT, dur: 1.1, arrow: true, w: 6},
  {from: 60.6, to: 64.6, pts: SKI2, color: WHT, dur: 1.1, arrow: true, w: 6},
  {from: 61.6, to: 64.6, pts: SKI3, color: WHT, dur: 1.1, arrow: true, w: 6},
  // артподготовка у Суммы
  {from: 89.4, to: 95.2, pts: MANN, color: NONE, dur: 4.2, fire: true, w: 3},
  // штурм линии Маннергейма
  {from: 95.9, to: 104.0, pts: ASLT1, color: RED, dur: 2.4, arrow: true, w: 9},
  {from: 96.3, to: 104.0, pts: ASLT2, color: RED, dur: 2.4, arrow: true, w: 9},
  {from: 96.7, to: 104.0, pts: ASLT3, color: RED, dur: 2.4, arrow: true, w: 9},
  {from: 97.1, to: 104.0, pts: ASLT4, color: RED, dur: 2.4, arrow: true, w: 9},
  {from: 105.1, to: 112.0, pts: TO_VYBORG, color: RED, dur: 3.0, arrow: true, w: 10},
  // 422 000 человек уходят на запад
  {from: 128.3, to: 133.0, pts: EVAC1, color: AMB, dur: 3.0, arrow: true, w: 8},
  {from: 128.5, to: 133.0, pts: EVAC2, color: AMB, dur: 3.0, arrow: true, w: 8},
  {from: 128.7, to: 133.0, pts: EVAC3, color: AMB, dur: 3.0, arrow: true, w: 8},
  // 22 июня 1941
  {from: 156.4, to: 161.0, pts: BARBAROSSA1, color: GRY, dur: 2.6, arrow: true, w: 8},
  {from: 156.7, to: 161.0, pts: BARBAROSSA2, color: GRY, dur: 2.6, arrow: true, w: 8},
  {from: 157.0, to: 161.0, pts: BARBAROSSA3, color: GRY, dur: 2.6, arrow: true, w: 8},
];
// кольца «мотти» вокруг отрезанных колонн; радиус в км
export const RINGS: {from: number; to: number; at: LL; km: number; color: string}[] = [
  {from: 62.9, to: 70.8, at: [29.88, 65.19], km: 5.2, color: WHT},
  {from: 63.6, to: 70.8, at: [29.55, 65.07], km: 6.0, color: WHT},
  {from: 64.3, to: 70.8, at: [29.2, 65.04], km: 5.6, color: WHT},
];
// закрашенные зоны с пунктирной рамкой (обмен: земля в Карелии)
export const POLYS: {from: number; to: number; pts: LL[]; color: string}[] = [
  {from: 31.0, to: 34.8, pts: EXCHANGE, color: AMB},
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'};
const WH = '#FFFFFF';
export const MARKERS: Marker[] = [
  {from: 23.3, to: 28.9, at: CITY.leningrad, label: 'ЛЕНИНГРАД', color: RED},
  {from: 25.9, to: 29.0, at: CITY.beloostrov, label: 'ГРАНИЦА', color: AMB, side: 'left'},
  {from: 41.7, to: 47.4, at: CITY.terijoki, label: 'ТЕРИЙОКИ', color: AMB},
  {from: 55.0, to: 71.0, at: CITY.suomussalmi, label: 'СУОМУССАЛМИ', color: WH},
  {from: 57.0, to: 67.0, at: [29.75, 65.12], label: 'РААТСКАЯ ДОРОГА', color: RED},
  {from: 89.4, to: 104.2, at: [29.35, 60.57], label: 'ЛИНИЯ МАННЕРГЕЙМА', color: AMB},
  {from: 91.7, to: 95.2, at: CITY.summa, label: 'СУММА', color: WH},
  {from: 106.9, to: 113.6, at: CITY.vyborg, label: 'ВЫБОРГ', color: WH},
  {from: 120.4, to: 124.0, at: CITY.vyborg, label: 'ВЫБОРГ', color: WH},
  {from: 123.4, to: 125.8, at: CITY.hanko, label: 'ХАНКО · АРЕНДА', color: RED},
  {from: 153.3, to: 160.0, at: CITY.berlin, label: 'БЕРЛИН', color: GRY},
];
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
export const PLATES: Plate[] = [
  {from: 4.4, to: 7.4, img: 'cross', cap: 'КРАСНАЯ АРМИЯ ПЕРЕХОДИТ ГРАНИЦУ · 1939', rot: -1.3, pos: '50% 50%'},
  {from: 27.5, to: 31.7, img: 'stalin', cap: 'И. В. СТАЛИН · 1939', rot: 1.2, fit: 'contain'},
  {from: 35.0, to: 39.7, img: 'tanks', cap: 'КОЛОННА СОВЕТСКИХ ТАНКОВ Т-26 · 1939', rot: -1.2, pos: '50% 50%'},
  {from: 58.8, to: 62.8, img: 'skiers', cap: 'ФИНСКИЕ ЛЫЖНИКИ В МАСКХАЛАТАХ', rot: 1.3, pos: '50% 50%'},
  {from: 67.2, to: 70.8, img: 'raate', cap: 'РАЗБИТАЯ КОЛОННА · РААТСКАЯ ДОРОГА · 1940', rot: -1.3, pos: '50% 50%'},
  {from: 72.8, to: 76.7, img: 'league', cap: 'ЛИГА НАЦИЙ · ЖЕНЕВА · ДЕКАБРЬ 1939', rot: 1.2, pos: '50% 50%'},
  {from: 89.4, to: 94.2, img: 'guns', cap: 'СОВЕТСКАЯ АРТИЛЛЕРИЯ · ФЕВРАЛЬ 1940', rot: -1.2, pos: '50% 50%'},
  {from: 112.7, to: 116.7, img: 'treaty', cap: 'ПОДПИСАНИЕ МОСКОВСКОГО ДОГОВОРА · 12 МАРТА 1940', rot: 1.3, pos: '50% 50%'},
  {from: 127.8, to: 131.5, img: 'refugees', cap: 'БЕЖЕНЦЫ ИЗ ФИНСКОЙ КАРЕЛИИ · 1940', rot: -1.2, pos: '50% 50%', shift: 800},
  {from: 156.0, to: 159.9, img: 'german', cap: 'ГЕРМАНСКИЕ ВОЙСКА У ГРАНИЦЫ СССР · 22 ИЮНЯ 1941', rot: 1.2, pos: '50% 50%'},
];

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
