import {C} from './theme';
import {
  project, CITY, MAP_W, LL,
  SCOTT, KEARNY1, KEARNY2, TAYLOR, TAYLOR2, TAYLOR3, LANDING,
  ARW_CIVIL1, ARW_CIVIL2, ARW_CIVIL3, ARW_SLAVE, ARW_ENVOY, ARW_WAR, MX_CAV,
} from './geo';

export type Cam = {t: number; at: [number, number]; z: number};
const BASE_S = 1080 / MAP_W;
// ── камера ──
const HOOK: LL = [-103.0, 31.5];      // Мексика + Запад
const ALL: LL = [-96.0, 36.0];        // вся страна
const TXS: LL = [-98.6, 29.4];        // Техас
const STR: LL = [-99.0, 28.0];        // полоса Нуэсес — Рио-Гранде
const POLK: LL = [-111.0, 35.0];      // Запад: что хочет Полк
const STR2: LL = [-98.3, 27.2];       // армия входит в полосу
const THO: LL = [-97.95, 26.15];      // Торнтон
const EAST: LL = [-91.0, 33.5];       // восток: Вашингтон ↔ Техас
const NOR: LL = [-99.6, 26.3];        // Монтеррей, Буэна-Виста
const WES: LL = [-111.0, 35.0];       // Санта-Фе → Калифорния
const MID: LL = [-102.5, 26.0];       // проезд на юг
const VER: LL = [-97.4, 19.9];        // Веракрус → Мехико
const CHA: LL = [-99.1, 19.45];       // Мехико
const MXC: LL = [-99.0, 20.2];        // Мехико и окрестности
const TRE: LL = [-105.0, 28.0];       // граница 1848
const GLD: LL = [-120.0, 38.2];       // золото, Калифорния
const SLV: LL = [-92.0, 34.0];        // рабовладельческие штаты
const SLV2: LL = [-98.0, 34.0];       // и стрелка на запад
const CIV: LL = [-87.0, 34.5];        // Гражданская война
// ключи: момент ПРИХОДА камеры в точку; retime() сдвигает предыдущие ключи раньше, если не хватает времени
const CAM_RAW: Cam[] = [
  {t: 0, at: HOOK, z: 1.5}, {t: 14.8, at: HOOK, z: 1.66},
  {t: 16.2, at: ALL, z: 1.1}, {t: 19.6, at: ALL, z: 1.12},
  {t: 21.2, at: HOOK, z: 1.5}, {t: 23.2, at: HOOK, z: 1.52},
  {t: 24.7, at: TXS, z: 3.4}, {t: 25.6, at: TXS, z: 3.5},
  {t: 26.4, at: STR, z: 4.6}, {t: 31.0, at: STR, z: 4.7},
  {t: 33.8, at: POLK, z: 2.6}, {t: 39.0, at: POLK, z: 2.7},
  {t: 40.9, at: STR2, z: 6.0}, {t: 42.9, at: STR2, z: 6.2},
  {t: 43.9, at: THO, z: 9.5}, {t: 52.2, at: THO, z: 10.2},
  {t: 53.4, at: EAST, z: 1.6}, {t: 59.0, at: EAST, z: 1.7},
  {t: 60.6, at: NOR, z: 4.8}, {t: 66.0, at: NOR, z: 4.7},
  {t: 68.5, at: WES, z: 2.3}, {t: 73.4, at: WES, z: 2.4},
  {t: 77.6, at: VER, z: 6.6}, {t: 84.0, at: VER, z: 7.2},
  {t: 87.4, at: CHA, z: 13}, {t: 92.8, at: CHA, z: 14},
  {t: 94.0, at: MXC, z: 8}, {t: 97.4, at: MXC, z: 7.4},
  {t: 98.8, at: TRE, z: 2.6}, {t: 106.9, at: TRE, z: 2.3},
  {t: 110.0, at: GLD, z: 5.4}, {t: 113.8, at: GLD, z: 5.6},
  {t: 117.4, at: SLV, z: 2.4}, {t: 123.8, at: SLV, z: 2.4}, {t: 125.6, at: SLV2, z: 2.0}, {t: 129.4, at: SLV2, z: 2.0},
  {t: 131.6, at: CHA, z: 7.0}, {t: 138.4, at: CHA, z: 6.4},
  {t: 141.2, at: CIV, z: 2.4}, {t: 154.6, at: CIV, z: 2.3},
  {t: 156.6, at: ALL, z: 1.12}, {t: 175, at: ALL, z: 1.14},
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

// ── календарь: время ролика → дата (DAY 1 = 25 апреля 1846) ──
const D = (m: number, d: number, y: number) => Date.UTC(y, m - 1, d) / 86400000;
const START = D(4, 25, 1846);
const TREATY = D(2, 2, 1848);
const ANCH: [number, number][] = [
  [0, D(2, 2, 1848)], [15.4, D(2, 2, 1848)], [15.9, D(4, 12, 1861)], [19.8, D(4, 12, 1861)], [20.3, D(2, 2, 1848)], [23.3, D(2, 2, 1848)],
  [23.7, D(12, 1, 1845)], [39.3, D(12, 29, 1845)], [39.7, D(3, 10, 1846)], [42.9, D(3, 24, 1846)], [43.2, D(4, 25, 1846)], [52.3, D(4, 25, 1846)],
  [52.7, D(5, 11, 1846)], [56.6, D(5, 11, 1846)], [57.4, D(5, 13, 1846)], [60.0, D(5, 13, 1846)],
  [60.5, D(5, 20, 1846)], [62.5, D(9, 21, 1846)], [63.5, D(9, 24, 1846)], [65.2, D(2, 22, 1847)], [66.4, D(2, 23, 1847)], [67.6, D(2, 23, 1847)],
  [68.0, D(8, 1, 1846)], [70.2, D(8, 18, 1846)], [72.6, D(1, 13, 1847)], [75.6, D(1, 13, 1847)],
  [76.3, D(2, 20, 1847)], [78.8, D(3, 9, 1847)], [82.2, D(3, 9, 1847)], [85.8, D(3, 29, 1847)],
  [87.3, D(8, 20, 1847)], [88.2, D(9, 12, 1847)], [92.4, D(9, 13, 1847)], [93.4, D(9, 14, 1847)], [97.6, D(9, 14, 1847)],
  [98.1, D(2, 2, 1848)], [108.2, D(2, 2, 1848)],
  [108.6, D(1, 24, 1848)], [114.9, D(1, 24, 1848)], [115.4, D(2, 2, 1848)], [117.2, D(2, 2, 1848)],
  [117.8, D(8, 8, 1846)], [130.3, D(8, 8, 1846)],
  [130.9, D(9, 14, 1847)], [139.5, D(9, 14, 1847)],
  [140.0, D(4, 12, 1861)], [400, D(4, 12, 1861)],
];
const MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
export function dateAt(t: number) {
  let v = ANCH[ANCH.length - 1][1];
  for (let i = 0; i < ANCH.length - 1; i++) {
    const [t0, d0] = ANCH[i], [t1, d1] = ANCH[i + 1];
    if (t >= t0 && t < t1) { v = d0 + (d1 - d0) * (t - t0) / (t1 - t0); break; }
    if (t < ANCH[0][0]) v = ANCH[0][1];
  }
  const day = Math.floor(v + 1e-6), dt = new Date(day * 86400000);
  const n = day - START + 1;
  const year = String(dt.getUTCFullYear());
  if (day >= D(4, 12, 1861)) return {text: `${MONTHS[dt.getUTCMonth()]} ${dt.getUTCDate()}`, year, n, tag: 'CIVIL WAR'};
  if (n < 1) return {text: MONTHS[dt.getUTCMonth()], year, n: 0, tag: ''};
  return {text: `${MONTHS[dt.getUTCMonth()]} ${dt.getUTCDate()}`, year, n, tag: ''};
}

// ── фронт Тейлора: фазы 0..2 (Рио-Гранде · Монтеррей · Сальтильо/Буэна-Виста) ──
export const FRONT_TL: {t: number; f: number}[] = [
  {t: 0, f: 0}, {t: 61.4, f: 0}, {t: 62.8, f: 1}, {t: 63.6, f: 1}, {t: 65.4, f: 2}, {t: 400, f: 2},
];
// ключевые моменты сюжета
export const FIN_T = 155.7;     // финал: вопрос
export const REWIND_T = 23.2;   // конец «хука»: карта откатывается к 1845 году
export const TREATY_T = 100.9;  // подписание договора: уступка закрашивается
export const FLASH_FWD = {from: 15.7, to: 19.9};   // хук: «Thirteen years later…» — флешфорвард в 1861

// подписи на карте: z — диапазон масштабов камеры, где подпись видна; from/to — окно по времени (необязательно)
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number; from?: number; to?: number; rot?: number; fill?: string}[] = [
  {t: 'UNITED STATES', at: [-98.5, 39.4], z: [0.8, 2.4], sz: 34}, {t: 'MEXICO', at: [-102.0, 23.8], z: [0.8, 3.0], sz: 34},
  {t: 'CANADA', at: [-100.0, 50.4], z: [0.8, 1.5]}, {t: 'GULF OF MEXICO', at: [-90.2, 25.8], z: [0.8, 3.0]},
  {t: 'PACIFIC OCEAN', at: [-123.0, 27.5], z: [0.8, 2.4]}, {t: 'ATLANTIC OCEAN', at: [-68.5, 31.0], z: [0.8, 1.7]},
  {t: 'TEXAS', at: [-99.4, 31.4], z: [1.6, 3.9], sz: 28},
  {t: 'NUECES R.', at: [-98.9, 28.95], z: [2.5, 14], sz: 20, from: 26.0, to: 52.0, rot: -12, fill: '#E9ECF2'},
  {t: 'RIO GRANDE', at: [-100.3, 27.2], z: [2.5, 14], sz: 20, from: 28.9, to: 52.0, rot: -55, fill: '#FF8A4C'},
  {t: 'DISPUTED', at: [-98.55, 27.55], z: [2.5, 14], sz: 22, from: 28.2, to: 44.6, fill: '#FFC531'},
  {t: 'SLAVE STATES', at: [-87.6, 33.4], z: [1.2, 3.5], sz: 30, from: 118.4, to: 130.5, fill: '#FF9C8A'},
  {t: 'FREE STATES', at: [-87.0, 41.4], z: [1.2, 3.5], sz: 30, from: 118.4, to: 130.5, fill: '#E9ECF2'},
  {t: 'CONFEDERACY', at: [-86.8, 33.0], z: [1.2, 3.5], sz: 30, from: 144.0, to: 156.0, fill: '#E9ECF2'},
  {t: 'UNION', at: [-86.0, 41.0], z: [1.2, 3.5], sz: 30, from: 144.0, to: 156.0, fill: '#FF9C8A'},
];

// вспышки штатов (хук и золото): подсветка + подпись по центру штата
export const FLASHES: {st: string[]; from: number; to: number; label: string; at?: LL}[] = [
  {st: ['CA'], from: 6.95, to: 8.25, label: 'CALIFORNIA'}, {st: ['NV'], from: 7.9, to: 9.2, label: 'NEVADA'},
  {st: ['UT'], from: 8.8, to: 10.2, label: 'UTAH'}, {st: ['NM'], from: 9.7, to: 11.3, label: 'NEW MEXICO'},
  {st: ['AZ'], from: 11.2, to: 12.5, label: 'ARIZONA'},
  {st: ['TX'], from: 24.0, to: 25.6, label: 'TEXAS'},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string; size?: number}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
const RED = '#FF5A4D';
export const CALLS: Call[] = [
  // ── хук ──
  {k: 'stamp', from: 0.25, to: 2.9, text: 'THE WAR IS WON', y: 640, rot: -3, color: C.accent},
  {k: 'counter', from: 3.6, to: 6.6, n: 525000, text: 'SQUARE MILES TAKEN', y: 560},
  {k: 'stamp', from: 12.7, to: 15.2, text: 'NEVER LOST A MAJOR BATTLE', y: 1050, rot: -3, color: '#FFFFFF'},
  {k: 'stamp', from: 15.8, to: 17.6, text: '13 YEARS LATER', y: 640, rot: 3, color: C.accent},
  {k: 'stamp', from: 17.7, to: 20.1, text: 'THE COUNTRY SPLIT IN TWO', y: 1050, rot: -3, color: RED},
  {k: 'stamp', from: 20.4, to: 23.4, text: 'WIN A WAR — START THE NEXT?', y: 640, rot: 3, color: '#FFFFFF'},
  // ── техасская полоса ──
  {k: 'stamp', from: 23.8, to: 25.6, text: 'IT BEGINS WITH TEXAS', y: 1050, rot: -3, color: C.accent},
  {k: 'stamp', from: 26.0, to: 28.5, text: 'MEXICO: THE NUECES', y: 1050, rot: 3, color: '#FFFFFF'},
  {k: 'stamp', from: 28.9, to: 31.7, text: 'TEXAS: THE RIO GRANDE', y: 1050, rot: -3, color: RED},
  {k: 'stamp', from: 32.6, to: 34.6, text: 'POLK WANTS CALIFORNIA', y: 1050, rot: -3, color: C.accent},
  {k: 'stamp', from: 35.0, to: 36.4, text: 'OFFER TO BUY', y: 1050, rot: 3, color: '#FFFFFF'},
  {k: 'stamp', from: 36.8, to: 39.3, text: 'ENVOY REFUSED', y: 1050, rot: -4, color: RED},
  {k: 'stamp', from: 39.9, to: 42.3, text: 'ARMY ORDERED SOUTH', y: 640, rot: 3, color: RED},
  // ── искра ──
  {k: 'stamp', from: 43.4, to: 46.0, text: 'THE SPARK', y: 640, rot: -4, color: C.accent},
  {k: 'stamp', from: 46.4, to: 49.9, text: 'CAVALRY HITS A PATROL', y: 640, rot: 3, color: '#FFFFFF'},
  {k: 'counter', from: 50.2, to: 52.4, n: 16, text: 'KILLED OR WOUNDED', y: 560},
  {k: 'stamp', from: 53.4, to: 56.9, text: '“AMERICAN BLOOD ON AMERICAN SOIL”', y: 640, rot: -3, color: '#FFFFFF', size: 62},
  {k: 'stamp', from: 57.4, to: 59.5, text: 'WAR · MAY 13', y: 640, rot: 3, color: RED},
  {k: 'stamp', from: 59.6, to: 61.5, text: 'AND THE ARMY WINS', y: 640, rot: -3, color: C.accent},
  // ── два фронта ──
  {k: 'stamp', from: 62.0, to: 64.0, text: 'MONTERREY FALLS', y: 1050, rot: 3, color: RED},
  {k: 'counter', from: 64.8, to: 66.2, n: 5000, text: 'AMERICANS', y: 1030},
  {k: 'counter', from: 66.3, to: 67.6, n: 15000, text: 'MEXICANS', y: 1030},
  {k: 'stamp', from: 69.8, to: 71.5, text: 'NOT A SHOT FIRED', y: 640, rot: -3, color: '#FFFFFF'},
  {k: 'stamp', from: 71.9, to: 73.7, text: 'CALIFORNIA FALLS', y: 640, rot: 3, color: RED},
  // ── но Мексика не подписывает ──
  {k: 'stamp', from: 73.9, to: 76.1, text: 'BUT MEXICO WILL NOT SIGN', y: 640, rot: -3, color: RED},
  {k: 'counter', from: 80.0, to: 82.4, n: 10000, text: 'MEN LANDED', y: 1030, suf: '+'},
  {k: 'stamp', from: 82.6, to: 85.6, text: 'LARGEST LANDING UNTIL WWII', y: 640, rot: 3, color: C.accent, size: 68},
  {k: 'stamp', from: 86.0, to: 87.7, text: 'MARCH INLAND', y: 640, rot: -3, color: RED},
  {k: 'stamp', from: 89.0, to: 92.4, text: 'CADETS FIGHT BESIDE THE ARMY', y: 1050, rot: 3, color: '#FFFFFF', size: 62},
  {k: 'stamp', from: 94.4, to: 97.6, text: 'THE FLAG OVER MEXICO CITY', y: 640, rot: -3, color: RED, size: 66},
  // ── договор ──
  {k: 'stamp', from: 99.0, to: 102.0, text: 'TREATY OF GUADALUPE HIDALGO', y: 1050, rot: 3, color: C.accent, size: 56},
  {k: 'counter', from: 103.0, to: 105.3, n: 55, text: 'OF MEXICO’S LAND TAKEN', y: 560, suf: '%'},
  {k: 'counter', from: 105.6, to: 108.3, n: 15, text: 'MILLION DOLLARS PAID', y: 560, pre: '$'},
  // ── золото ──
  {k: 'counter', from: 108.6, to: 112.0, n: 9, text: 'DAYS EARLIER: GOLD', y: 1030},
  {k: 'stamp', from: 113.2, to: 114.9, text: 'NOBODY KNOWS YET', y: 640, rot: -3, color: '#FFFFFF'},
  // ── цена ──
  {k: 'stamp', from: 115.3, to: 117.3, text: 'BUT THE VICTORY HAS A PRICE', y: 640, rot: 3, color: RED, size: 66},
  {k: 'stamp', from: 119.4, to: 121.5, text: 'THE WILMOT PROVISO', y: 1050, rot: -3, color: '#FFFFFF'},
  {k: 'stamp', from: 121.7, to: 124.4, text: 'NO SLAVERY IN NEW LANDS', y: 1050, rot: 3, color: C.accent},
  {k: 'stamp', from: 124.7, to: 127.4, text: 'SENATE: KILLED', y: 640, rot: -4, color: RED},
  {k: 'stamp', from: 127.7, to: 130.4, text: 'WOULD SLAVERY FOLLOW THE FLAG WEST?', y: 640, rot: 3, color: C.accent, size: 62},
  // ── школа ──
  {k: 'stamp', from: 130.7, to: 132.5, text: 'THE WAR IS A SCHOOL', y: 1050, rot: -3, color: '#FFFFFF'},
  {k: 'card', from: 132.6, to: 135.0, who: 'L', name: 'ROBERT E. LEE', text: 'ON SCOTT’S STAFF', y: 1040},
  {k: 'card', from: 135.1, to: 136.8, who: 'G', name: 'ULYSSES S. GRANT', text: 'A YOUNG LIEUTENANT', y: 1040},
  {k: 'card', from: 136.9, to: 139.7, who: 'J', name: 'JACKSON · MCCLELLAN · MEADE', text: 'ALSO THERE', y: 1040},
  {k: 'stamp', from: 140.0, to: 142.6, text: 'THEY FIGHT EACH OTHER', y: 640, rot: 3, color: RED},
  // ── Гражданская война ──
  {k: 'stamp', from: 143.2, to: 146.0, text: 'THE CIVIL WAR BEGINS', y: 1050, rot: -3, color: '#FFFFFF'},
  {k: 'counter', from: 146.6, to: 149.6, n: 620000, text: 'SOLDIERS DIE', y: 560, plus: true},
  {k: 'card', from: 149.8, to: 155.5, who: 'G', name: 'U. S. GRANT · MEMOIRS', text: '“THE SOUTHERN REBELLION WAS LARGELY THE OUTGROWTH OF THE MEXICAN WAR.”', y: 960},
];

// ── стрелки, маршруты, зоны ──
export type Path = {fire?: boolean; from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string};
const AMB = '#FFC531', WHT = '#E9ECF2', GRY = '#9AA3B5', NONE = 'rgba(0,0,0,0)';
export const PATHS: Path[] = [
  // Полк: покупка Калифорнии и отказ принять посланника
  {from: 34.9, to: 39.4, pts: ARW_ENVOY, color: AMB, dur: 2.6, w: 7, dash: '16 11'},
  // армия идёт на юг, к Рио-Гранде
  {from: 40.0, to: 43.4, pts: TAYLOR, color: RED, dur: 1.8, arrow: true, w: 9},
  // мексиканская кавалерия бьёт по патрулю
  {from: 46.4, to: 52.2, pts: MX_CAV, color: WHT, dur: 1.4, arrow: true, w: 8},
  // Полк → Конгресс → война
  {from: 53.4, to: 59.3, pts: ARW_WAR, color: RED, dur: 3.2, arrow: true, w: 8},
  // Тейлор: Матаморос → Монтеррей → Буэна-Виста
  {from: 60.8, to: 64.6, pts: TAYLOR2, color: RED, dur: 2.2, arrow: true, w: 8},
  {from: 63.3, to: 67.5, pts: TAYLOR3, color: RED, dur: 1.6, arrow: true, w: 8},
  // Керни: Форт-Ливенворт → Санта-Фе → Калифорния
  {from: 68.6, to: 73.6, pts: KEARNY1, color: RED, dur: 1.9, arrow: true, w: 8},
  {from: 70.6, to: 73.6, pts: KEARNY2, color: RED, dur: 2.2, arrow: true, w: 8},
  // Скотт: высадка с моря
  {from: 78.5, to: 84.8, pts: LANDING, color: RED, dur: 1.8, arrow: true, w: 9},
  // рабство «следует за флагом»
  {from: 127.7, to: 131.0, pts: ARW_SLAVE, color: RED, dur: 2.2, arrow: true, w: 10},
  // 1861: Союз наступает на Юг
  {from: 144.6, to: 149.0, pts: ARW_CIVIL1, color: RED, dur: 2.4, arrow: true, w: 8},
  {from: 144.9, to: 149.0, pts: ARW_CIVIL2, color: RED, dur: 2.4, arrow: true, w: 8},
  {from: 145.2, to: 149.0, pts: ARW_CIVIL3, color: RED, dur: 2.4, arrow: true, w: 8},
];
// «зона контроля» вдоль маршрута: тонкий светящийся шлейф (в единицах карты), идёт до подписания договора
export const TRAILS: {from: number; to: number; dur: number; pts: LL[]; w: number}[] = [
  {from: 83.8, to: 94.0, dur: 8.6, pts: SCOTT, w: 3.8},
];
// кольцо вокруг захваченной столицы; радиус в км
export const RINGS: {from: number; to: number; at: LL; km: number; color: string}[] = [
  {from: 94.8, to: 102.0, at: CITY.mexcity, km: 40, color: '#FF5A4D'},
];
// закрашенные зоны с пунктирной рамкой
export const POLYS: {from: number; to: number; pts: LL[]; color: string}[] = [];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'};
const WH = '#FFFFFF';
export const MARKERS: Marker[] = [
  {from: 33.0, to: 39.3, at: [-119.0, 36.3], label: 'CALIFORNIA', color: AMB},
  {from: 40.2, to: 44.0, at: CITY.corpus, label: 'CORPUS CHRISTI', color: RED, side: 'right'},
  {from: 43.6, to: 52.4, at: CITY.thornton, label: 'THORNTON AFFAIR', color: WH, side: 'left'},
  {from: 52.8, to: 59.3, at: CITY.washington, label: 'WASHINGTON', color: WH, side: 'left'},
  {from: 61.8, to: 68.3, at: CITY.monterrey, label: 'MONTERREY', color: WH, side: 'left'},
  {from: 63.8, to: 68.3, at: CITY.buenavista, label: 'BUENA VISTA', color: AMB, side: 'left'},
  {from: 69.8, to: 74.8, at: CITY.santafe, label: 'SANTA FE', color: WH},
  {from: 72.0, to: 74.8, at: [-119.6, 36.2], label: 'CALIFORNIA', color: RED},
  {from: 78.6, to: 88.0, at: CITY.veracruz, label: 'VERACRUZ', color: WH, side: 'right'},
  {from: 88.0, to: 93.4, at: CITY.chapultepec, label: 'CHAPULTEPEC', color: AMB, side: 'left'},
  {from: 93.3, to: 102.4, at: CITY.mexcity, label: 'MEXICO CITY', color: RED, side: 'right'},
  {from: 109.6, to: 115.0, at: CITY.sutter, label: 'SUTTER’S MILL · GOLD', color: AMB, side: 'right'},
  {from: 143.2, to: 150.0, at: [-79.9, 32.75], label: 'FORT SUMTER', color: WH, side: 'right'},
];
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
export const PLATES: Plate[] = [
  {from: 32.6, to: 36.6, img: 'polk', cap: 'PRESIDENT JAMES K. POLK · 1840s', rot: -1.3, fit: 'contain'},
  {from: 61.8, to: 65.8, img: 'taylor', cap: 'GEN. ZACHARY TAYLOR · 1840s', rot: 1.2, fit: 'contain'},
  {from: 77.0, to: 81.6, img: 'veracruz', cap: 'VERACRUZ · MARCH 1847 · LITHOGRAPH', rot: -1.2, pos: '50% 50%'},
  {from: 87.9, to: 92.0, img: 'chapultepec', cap: 'CHAPULTEPEC · SEPTEMBER 1847 · LITHOGRAPH', rot: 1.3, pos: '50% 50%'},
  {from: 98.3, to: 101.9, img: 'treaty', cap: 'TREATY OF GUADALUPE HIDALGO · FEB 2, 1848', rot: -1.3, fit: 'contain'},
  {from: 108.6, to: 112.7, img: 'gold', cap: 'SUTTER’S MILL · COLOMA, CALIFORNIA', rot: 1.2, fit: 'contain'},
  {from: 117.7, to: 122.0, img: 'wilmot', cap: 'CONGRESSMAN DAVID WILMOT', rot: -1.2, fit: 'contain'},
  {from: 131.4, to: 134.9, img: 'lee', cap: 'ROBERT E. LEE · AS A YOUNG OFFICER', rot: 1.3, fit: 'contain'},
  {from: 135.2, to: 139.2, img: 'grant', cap: 'ULYSSES S. GRANT · LATER PORTRAIT', rot: -1.2, fit: 'contain'},
  {from: 143.3, to: 146.6, img: 'sumter', cap: 'FORT SUMTER · APRIL 1861', rot: 1.2, pos: '50% 50%'},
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
