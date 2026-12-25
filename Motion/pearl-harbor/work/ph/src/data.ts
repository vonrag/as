import {C} from './theme';
import {project, pxLL, CITY, PH_PLACES, ARIZONA_LL, OIL_US, OIL_SEA, VOYAGE, HOME, AIR_N, AIR_NE, AIR_E, MIDWAY_JP, MIDWAY_US} from './geo';

export type Cam = {t: number; at: [number, number]; z: number};
const PHC: [number, number] = pxLL(930, 1250);
const MIDV: [number, number] = [-177.4, 29.8];
const WEST: [number, number] = [142, 28], EAST: [number, number] = [178, 28], WIDE: [number, number] = [160, 28];
// ключи: момент ПРИХОДА камеры в точку; retime() сдвигает предыдущие ключи раньше, если не хватает времени
const CAM_RAW: Cam[] = [
  {t: 0, at: PHC, z: 1100}, {t: 9, at: PHC, z: 2400}, {t: 14, at: PHC, z: 2500},
  {t: 18.3, at: [-177.4, 28.8], z: 9}, {t: 19.4, at: [-177.4, 28.8], z: 9},
  {t: 22.9, at: [172, 28], z: 1.4},
  {t: 24.2, at: WEST, z: 1.4}, {t: 28.2, at: WEST, z: 1.4},
  {t: 31.4, at: EAST, z: 1.4}, {t: 33.8, at: WIDE, z: 1.4},
  {t: 35.5, at: WEST, z: 1.4}, {t: 38.0, at: WEST, z: 1.4},
  {t: 40.6, at: [191, 24], z: 2.0}, {t: 44.6, at: [191, 24], z: 2.0},
  {t: 47.0, at: [152, 44], z: 4.0},
  {t: 51.6, at: [176, 42], z: 2.6},
  {t: 55.6, at: [-160, 32], z: 3.0},
  {t: 60.6, at: PHC, z: 1800},
  {t: 71.5, at: PHC, z: 2400},
  {t: 75.8, at: [-159.3, 22.3], z: 26}, {t: 78.2, at: [-159.3, 22.3], z: 26},
  {t: 81.1, at: [-157.96, 21.36], z: 1000}, {t: 83.8, at: [-157.96, 21.36], z: 1000},
  {t: 88.3, at: [-170, 31], z: 3.0},
  {t: 90.4, at: EAST, z: 1.4}, {t: 97.6, at: EAST, z: 1.4},
  {t: 99.6, at: WEST, z: 1.4}, {t: 105.0, at: WEST, z: 1.4},
  {t: 107.6, at: EAST, z: 1.4}, {t: 110.0, at: EAST, z: 1.4},
  {t: 112.8, at: MIDV, z: 7}, {t: 129.4, at: MIDV, z: 7},
  {t: 132.8, at: WIDE, z: 1.4}, {t: 175, at: WIDE, z: 1.4},
];
const ZOOM_RATE = 1.3, PAN_RATE = 240, MIN_GAP = 0.15;
function retime(src: Cam[]): Cam[] {
  const out: Cam[] = src.map(c => ({...c}));
  for (let i = out.length - 1; i >= 1; i--) {
    const a = out[i - 1], b = out[i];
    const pa = project(a.at[0], a.at[1]), pb = project(b.at[0], b.at[1]);
    const dz = Math.abs(Math.log(b.z / a.z));
    const pan = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) * 1.108 * Math.min(a.z, b.z);
    const need = Math.max(dz / ZOOM_RATE, Math.min(pan, 900) / PAN_RATE);
    if (b.t - a.t < need) {
      a.t = Math.max(0, b.t - need);
      for (let j = i - 2; j >= 0; j--) { if (out[j].t > out[j + 1].t - MIN_GAP) out[j].t = Math.max(0, out[j + 1].t - MIN_GAP); else break; }
    }
  }
  return out;
}
export const CAM: Cam[] = retime(CAM_RAW);

// ── календарь: время ролика → дата ──
const D = (m: number, d: number, y = 1941) => Date.UTC(y, m - 1, d) / 86400000;
const ANCH: [number, number][] = [
  [0, D(12, 7)], [14.1, D(12, 7)], [14.3, D(6, 4, 1942)], [22.9, D(6, 4, 1942)],
  [23.4, D(7, 24)], [30.6, D(7, 26)], [31.6, D(8, 1)], [44.5, D(11, 25)],
  [45.3, D(11, 26)], [57.7, D(12, 6)],
  [58.8, D(12, 7)], [88.6, D(12, 7)],
  [89.0, D(12, 8)], [98.6, D(12, 8)],
  [99.0, D(12, 9)], [101.7, D(1, 2, 1942)], [102.9, D(2, 15, 1942)], [104.6, D(3, 9, 1942)], [105.8, D(4, 9, 1942)], [110.0, D(5, 30, 1942)], [111.0, D(6, 1, 1942)],
  [111.8, D(6, 1, 1942)], [119.6, D(6, 3, 1942)], [119.8, D(6, 4, 1942)], [125.7, D(6, 4, 1942)], [126.0, D(6, 5, 1942)], [131.6, D(6, 5, 1942)],
  [134.2, D(1, 1, 1944)], [141.6, D(12, 31, 1944)], [142.3, D(9, 1, 1945)], [143.1, D(9, 2, 1945)], [300, D(9, 2, 1945)],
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
  const start = D(12, 7), n = day - start + 1;
  return {text: `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`, year: String(dt.getUTCFullYear()), n: n >= 1 ? n : 0};
}

export const FRONT_TL: {t: number; f: 'F0' | 'F1' | 'F2'}[] = [
  {t: 0, f: 'F0'}, {t: 98.9, f: 'F0'}, {t: 105.4, f: 'F1'}, {t: 131.6, f: 'F1'}, {t: 142.0, f: 'F2'},
];
// подписи на карте; z = диапазон масштабов камеры, где подпись видна
export const LABELS: {t: string; at: [number, number]; z: [number, number]}[] = [
  {t: 'JAPAN', at: [138.5, 37.0], z: [1, 7]}, {t: 'CHINA', at: [108, 34.5], z: [1, 7]}, {t: 'PACIFIC OCEAN', at: [176, 11], z: [1, 4]},
  {t: 'AUSTRALIA', at: [134, -25], z: [1, 4]}, {t: 'HAWAII', at: [-155.2, 19.0], z: [2, 14]},
  {t: 'OAHU', at: [-157.95, 21.62], z: [14, 170]},
  {t: 'FORD ISLAND', at: PH_PLACES.ford, z: [420, 5000]}, {t: 'NAVY YARD', at: PH_PLACES.yard, z: [420, 5000]}, {t: 'HICKAM FIELD', at: PH_PLACES.hickam, z: [420, 5000]},
  {t: 'PEARL HARBOR', at: PH_PLACES.pearl, z: [300, 1100]},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
export const CALLS: Call[] = [
  // ── крючок ──
  {k: 'counter', from: 6.9, to: 9.5, n: 8, text: 'BATTLESHIPS HIT', y: 560},
  {k: 'counter', from: 10.9, to: 14.0, n: 2403, text: 'AMERICANS KILLED', y: 1030},
  {k: 'stamp', from: 14.4, to: 16.2, text: '6 MONTHS LATER', y: 640, rot: -4, color: C.accent},
  {k: 'counter', from: 16.4, to: 19.6, n: 4, text: 'CARRIERS ON THE SEABED', y: 560},
  {k: 'stamp', from: 20.0, to: 22.9, text: 'WIN THE BATTLE, LOSE THE WAR', y: 640, rot: -3, color: '#FFFFFF'},
  // ── нефть ──
  {k: 'stamp', from: 26.5, to: 28.8, text: 'RUNS ON AMERICAN OIL', y: 640, rot: 4, color: C.accent},
  {k: 'stamp', from: 30.8, to: 33.0, text: 'OIL EMBARGO', y: 640, rot: -4},
  {k: 'counter', from: 33.2, to: 35.5, n: 18, text: 'MONTHS OF RESERVES', y: 560},
  {k: 'stamp', from: 35.7, to: 38.2, text: 'OIL OF SOUTHEAST ASIA', y: 640, rot: 4, color: C.accent},
  {k: 'stamp', from: 38.5, to: 41.3, text: 'THE US FLEET IN HAWAII', y: 640, rot: -4, color: '#FFFFFF'},
  {k: 'card', from: 41.7, to: 44.8, who: 'Y', name: 'ADM. YAMAMOTO', text: 'DESTROY IT FIRST', y: 1040},
  // ── переход ──
  {k: 'counter', from: 46.8, to: 49.2, n: 6, text: 'CARRIERS', y: 1030},
  {k: 'stamp', from: 49.3, to: 51.0, text: 'RADIO SILENCE', y: 1050, rot: -4, color: C.accent},
  {k: 'counter', from: 51.2, to: 54.0, n: 11, text: 'DAYS AT SEA', y: 560},
  {k: 'stamp', from: 56.4, to: 58.7, text: 'NOBODY SEES THEM', y: 640, rot: 4},
  // ── атака ──
  {k: 'stamp', from: 59.0, to: 61.5, text: '7:55 A.M.', y: 640, rot: -4, color: C.accent},
  {k: 'stamp', from: 62.0, to: 64.6, text: 'BATTLESHIP ROW', y: 1050, rot: 4},
  {k: 'counter', from: 66.0, to: 69.4, n: 1177, text: 'MEN LOST ON THE ARIZONA', y: 560},
  {k: 'stamp', from: 69.7, to: 72.2, text: '9:45 A.M. · OVER', y: 640, rot: -4, color: '#FFFFFF'},
  // ── что не тронули ──
  {k: 'stamp', from: 72.6, to: 75.0, text: 'WHAT THEY MISSED', y: 640, rot: 4, color: C.accent},
  {k: 'stamp', from: 75.8, to: 78.6, text: 'CARRIERS AT SEA', y: 1160, rot: -4},
  {k: 'stamp', from: 78.9, to: 81.5, text: 'MILLIONS OF BARRELS', y: 640, rot: 4},
  {k: 'stamp', from: 81.7, to: 83.3, text: 'UNTOUCHED', y: 640, rot: -4, color: C.accent},
  {k: 'stamp', from: 83.4, to: 85.0, text: 'REPAIR YARDS', y: 640, rot: 4, color: '#FFFFFF'},
  {k: 'stamp', from: 85.2, to: 87.3, text: 'NO THIRD WAVE', y: 640, rot: -4},
  {k: 'stamp', from: 87.5, to: 89.0, text: 'SAILING HOME', y: 640, rot: 4, color: '#FFFFFF'},
  // ── следующий день ──
  {k: 'card', from: 90.2, to: 93.2, who: 'R', name: 'PRESIDENT ROOSEVELT', text: 'A DATE WHICH WILL LIVE IN INFAMY', y: 1040},
  {k: 'stamp', from: 93.4, to: 95.6, text: 'AMERICA AT WAR', y: 640, rot: -4, color: C.accent},
  {k: 'counter', from: 95.8, to: 98.6, n: 6, text: 'OF 8 BATTLESHIPS SAIL AGAIN', y: 560},
  // ── шесть месяцев ──
  {k: 'stamp', from: 99.0, to: 101.6, text: 'JAPAN WINS EVERYWHERE', y: 640, rot: -4},
  {k: 'stamp', from: 105.9, to: 108.4, text: 'CARRIERS STILL AFLOAT', y: 640, rot: 4, color: '#FFFFFF'},
  {k: 'stamp', from: 108.7, to: 111.7, text: 'CODE BROKEN', y: 640, rot: -4, color: C.accent},
  // ── Мидуэй ──
  {k: 'stamp', from: 112.6, to: 115.4, text: "YAMAMOTO'S TRAP", y: 640, rot: 4},
  {k: 'card', from: 116.2, to: 119.6, who: 'N', name: 'ADM. NIMITZ', text: 'HE ALREADY KNOWS', y: 1040},
  {k: 'counter', from: 121.0, to: 123.6, n: 4, text: 'JAPANESE CARRIERS HIT', y: 430},
  {k: 'stamp', from: 123.8, to: 125.7, text: 'WORST POSSIBLE MOMENT', y: 470, rot: -4, color: C.accent},
  {k: 'stamp', from: 126.0, to: 128.5, text: 'ALL FOUR SINKING', y: 1050, rot: 4},
  {k: 'stamp', from: 128.6, to: 131.2, text: 'THE SAME CARRIERS', y: 1050, rot: -4, color: '#FFFFFF'},
  // ── итог ──
  {k: 'stamp', from: 131.6, to: 134.1, text: 'NO MORE INITIATIVE', y: 640, rot: 4},
  {k: 'counter', from: 137.1, to: 139.9, n: 96000, text: 'US AIRCRAFT · 1944', y: 560, plus: true},
  {k: 'counter', from: 140.0, to: 142.3, n: 28000, text: 'JAPAN · 1944', y: 560},
  {k: 'stamp', from: 143.2, to: 145.7, text: 'JAPAN SURRENDERS', y: 1050, rot: -4, color: C.accent},
];
export type Path = {fire?: boolean; from: number; to: number; pts: [number, number][]; color: string; dur: number; arrow?: boolean; w?: number};
const GR = '#9AA3B5', AMB = '#FFC531', NONE = 'rgba(0,0,0,0)';
export const PATHS: Path[] = [
  {from: 27.6, to: 31.0, pts: OIL_US, color: AMB, dur: 2.8, arrow: true, w: 8},
  {from: 36.0, to: 41.0, pts: OIL_SEA, color: AMB, dur: 3.0, arrow: true, w: 8},
  {from: 46.9, to: 58.2, pts: VOYAGE, color: GR, dur: 10.4, arrow: true, w: 8},
  {from: 61.0, to: 70.8, pts: AIR_N, color: GR, dur: 3.4, arrow: true, w: 6},
  {from: 61.4, to: 70.8, pts: AIR_NE, color: GR, dur: 3.4, arrow: true, w: 6},
  {from: 61.8, to: 70.8, pts: AIR_E, color: GR, dur: 3.4, arrow: true, w: 6},
  {from: 64.6, to: 72.0, pts: [[ARIZONA_LL[0] - 0.0002, ARIZONA_LL[1] + 0.0010], [ARIZONA_LL[0] + 0.0001, ARIZONA_LL[1] - 0.0012]], color: NONE, dur: 1.2, fire: true, w: 3},
  {from: 85.6, to: 89.2, pts: HOME, color: GR, dur: 3.4, arrow: true, w: 8},
  {from: 112.0, to: 121.4, pts: MIDWAY_JP, color: GR, dur: 5.0, arrow: true, w: 8},
  {from: 120.9, to: 124.4, pts: MIDWAY_US, color: C.south, dur: 2.4, arrow: true, w: 9},
  {from: 122.2, to: 131.2, pts: [[179.7, 31.5], [178.9, 30.7]], color: NONE, dur: 2.0, fire: true, w: 3},
];
// 4 японских авианосца (Акаги, Kaга, Сорю, Хирю): окна показа и режим
export const FLEET: {lon: number; lat: number; ang: number; k: number}[] = [
  {lon: 179.05, lat: 31.2, ang: 20, k: 0}, {lon: 179.5, lat: 31.2, ang: 20, k: 1}, {lon: 179.05, lat: 30.8, ang: 20, k: 2}, {lon: 179.5, lat: 30.8, ang: 20, k: 3},
];
export function fleetState(k: number, t: number): 'off' | 'ok' | 'hit' | 'wreck' {
  if (t >= 15.6 && t < 20.2) return 'wreck';
  if (t >= 113.4 && t < 131.4) { const T = 122.0 + k * 0.5; return t < T ? 'ok' : t < T + 1.5 ? 'hit' : 'wreck'; }
  return 'off';
}
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right'};
const WH = '#FFFFFF';
export const MARKERS: Marker[] = [
  {from: 0.8, to: 14.2, at: PH_PLACES.row, label: 'BATTLESHIP ROW', color: C.accent},
  {from: 16.0, to: 20.0, at: CITY.midway, label: 'MIDWAY', color: WH},
  {from: 16.4, to: 20.0, at: [179.3, 31.0], label: 'JAPANESE CARRIERS', color: GR},
  {from: 31.4, to: 34.4, at: [-178, 35.2], label: 'EMBARGO', color: '#FF4B3E'},
  {from: 38.8, to: 45.0, at: CITY.pearl, label: 'US PACIFIC FLEET', color: C.accent},
  {from: 45.6, to: 50.0, at: CITY.kuril, label: 'KURIL ISLANDS', color: WH},
  {from: 57.0, to: 59.2, at: CITY.pearl, label: 'PEARL HARBOR', color: C.accent},
  {from: 64.8, to: 72.2, at: ARIZONA_LL, label: 'ARIZONA', color: C.accent},
  {from: 75.8, to: 78.9, at: [-160.7, 21.55], label: 'ENTERPRISE · AT SEA', color: WH},
  {from: 80.0, to: 83.6, at: PH_PLACES.tanks, label: 'FUEL TANKS', color: C.accent},
  {from: 83.0, to: 87.0, at: PH_PLACES.yard, label: 'REPAIR YARDS', color: WH},
  {from: 101.7, to: 106.0, at: CITY.manila, label: 'PHILIPPINES', color: WH},
  {from: 102.7, to: 106.4, at: CITY.singapore, label: 'SINGAPORE', color: WH, side: 'right'},
  {from: 103.6, to: 107.0, at: CITY.java, label: 'EAST INDIES', color: WH},
  {from: 112.6, to: 131.0, at: CITY.midway, label: 'MIDWAY', color: WH},
  {from: 113.4, to: 124.0, at: [179.3, 31.0], label: 'JAPANESE FLEET', color: GR},
  {from: 118.9, to: 128.0, at: [-173.0, 32.0], label: 'US CARRIERS', color: C.south},
];
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number};
export const PLATES: Plate[] = [
  {from: 9.6, to: 14.1, img: 'arizona', cap: 'USS ARIZONA · DECEMBER 7, 1941', rot: -1.3, pos: '50% 45%'},
  {from: 41.6, to: 44.8, img: 'yamamoto', cap: 'ADMIRAL ISOROKU YAMAMOTO', rot: 1.2, fit: 'contain'},
  {from: 46.9, to: 51.1, img: 'carrier', cap: 'JAPANESE AIRCRAFT CARRIER', rot: -1.2, fit: 'contain'},
  {from: 61.9, to: 64.7, img: 'row', cap: 'BATTLESHIP ROW UNDER ATTACK', rot: 1.3, pos: '50% 50%'},
  {from: 75.2, to: 78.7, img: 'enterprise', cap: 'AMERICAN CARRIER AT SEA, 1941', rot: -1.2, fit: 'contain'},
  {from: 90.0, to: 93.3, img: 'roosevelt', cap: 'ROOSEVELT · DECEMBER 8, 1941', rot: 1.2, fit: 'contain'},
  {from: 115.9, to: 119.7, img: 'nimitz', cap: 'ADMIRAL CHESTER NIMITZ', rot: -1.3, fit: 'contain'},
  {from: 125.8, to: 129.9, img: 'midway', cap: 'JAPANESE CARRIER BURNING · MIDWAY', rot: 1.3, pos: '50% 50%'},
  {from: 134.5, to: 137.0, img: 'factory', cap: 'AMERICAN AIRCRAFT FACTORY · WWII', rot: -1.2, pos: '50% 50%'},
  {from: 142.4, to: 145.7, img: 'surrender', cap: 'JAPAN SURRENDERS · 2 SEP 1945', rot: 1.2, pos: '50% 55%'},
];
