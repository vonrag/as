import {C} from './theme';
import {project} from './geo';

export type Cam = {t: number; at: [number, number]; z: number};
const CAM_RAW: Cam[] = [
  {t: 0, at: [-79.9, 33.0], z: 4}, {t: 12.5, at: [-92, 38], z: 1.15},
  {t: 26, at: [-92, 38], z: 1.15}, {t: 31, at: [-81.5, 31.5], z: 2.0}, {t: 35.5, at: [-86, 32], z: 1.8},
  {t: 37, at: [-78.2, 38.2], z: 3.2}, {t: 43, at: [-78.2, 38.2], z: 3.2},
  {t: 45, at: [-87.5, 35.5], z: 2.4}, {t: 52, at: [-87.5, 35.5], z: 2.0},
  {t: 55, at: [-92, 38], z: 1.2}, {t: 59, at: [-83.5, 36.2], z: 1.7}, {t: 66, at: [-83.5, 36.2], z: 1.7},
  {t: 68, at: [-78.2, 38.0], z: 3.0}, {t: 71, at: [-78.2, 38.0], z: 3.0},
  {t: 73, at: [-82.4, 33.5], z: 3.0}, {t: 76, at: [-82.4, 33.5], z: 3.0},
  {t: 78, at: [-78.4, 37.6], z: 3.4}, {t: 83, at: [-78.4, 37.6], z: 3.4},
  {t: 88, at: [-92, 38], z: 1.15}, {t: 110, at: [-92, 38], z: 1.15},
];
const ZOOM_RATE = 0.14, PAN_RATE = 140, MIN_GAP = 0.15;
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
const D = (m: number, dd: number, y: number) => Date.UTC(y, m - 1, dd) / 86400000;
const ANCH: [number, number][] = [
  [0, D(4, 12, 1861)], [30.7, D(4, 12, 1861)], [31.0, D(4, 19, 1861)], [36.3, D(4, 19, 1861)], [36.6, D(6, 25, 1862)], [42.8, D(12, 13, 1862)],
  [43.0, D(2, 6, 1862)], [49.5, D(4, 6, 1862)], [52.7, D(12, 31, 1862)], [53.0, D(1, 1, 1863)], [59.8, D(1, 1, 1863)], [60.0, D(7, 1, 1863)], [62.9, D(7, 3, 1863)], [63.1, D(7, 4, 1863)], [65.6, D(7, 4, 1863)],
  [65.9, D(3, 9, 1864)], [71.8, D(9, 1, 1864)], [72.2, D(9, 2, 1864)], [74.3, D(9, 2, 1864)], [77.0, D(12, 21, 1864)], [75.6, D(12, 21, 1864)], [75.9, D(4, 3, 1865)], [78.6, D(4, 9, 1865)], [100, D(4, 9, 1865)],
];
const MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
export function dateAt(t: number) {
  if (t >= 90.0) { const dt = new Date(D(12, 6, 1865) * 86400000); return {text: `${MONTHS[dt.getUTCMonth()]} ${dt.getUTCDate()}`, year: '1865', n: 0, after: true}; }
  const asc = [...ANCH].sort((a, b) => a[0] - b[0]);
  let v = asc[asc.length - 1][1];
  for (let i = 0; i < asc.length - 1; i++) {
    const [t0, d0] = asc[i], [t1, d1] = asc[i + 1];
    if (t >= t0 && t < t1) { v = d0 + (d1 - d0) * (t - t0) / (t1 - t0); break; }
    if (t < asc[0][0]) v = asc[0][1];
  }
  const day = Math.floor(v + 1e-6), dt = new Date(day * 86400000);
  const n = day - D(4, 12, 1861) + 1;
  return {text: `${MONTHS[dt.getUTCMonth()]} ${dt.getUTCDate()}`, year: String(dt.getUTCFullYear()), n: Math.max(1, n), after: false};
}
// штаты Конфедерации: когда окрашиваются в цвет «под контролем Союза» (id → t)
export const FLIP: Record<string, number> = {'47': 47.6, '05': 63.4, '28': 63.4, '22': 63.4, '13': 74.2, '45': 77.2, '37': 77.2, '51': 77.4, '01': 81.0, '12': 81.0, '48': 81.4};
export const BLOCK_T: [number, number] = [31.0, 36.2];
export const LABELS: {t: string; at: [number, number]; size?: number; maxZ?: number}[] = [
  {t: 'UNION', at: [-88.5, 42.3], size: 34, maxZ: 2.2}, {t: 'CONFEDERACY', at: [-88.5, 33.0], size: 28, maxZ: 2.2},
  {t: 'WASHINGTON', at: [-77.6, 39.3], size: 14, maxZ: 6}, {t: 'RICHMOND', at: [-77.6, 37.2], size: 14, maxZ: 6},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
export const CALLS: Call[] = [
  {k: 'stamp', from: 8.4, to: 11.3, text: 'SOUTH WINS BATTLES', y: 640, rot: -4, color: '#FF8A7A'},
  {k: 'stamp', from: 11.4, to: 14.4, text: 'SURRENDER · 1865', y: 640, rot: 4},
  {k: 'counter', from: 14.8, to: 18.2, n: 23, text: 'STATES STAY IN THE UNION', y: 560},
  {k: 'counter', from: 18.3, to: 20.8, n: 11, text: 'STATES LEAVE', y: 560},
  {k: 'card', from: 20.9, to: 25.0, name: 'NORTH vs SOUTH', text: '22 MILLION vs 9 MILLION PEOPLE', y: 1040, who: '22'},
  {k: 'counter', from: 25.1, to: 27.6, n: 40, text: '% OF SOUTHERNERS ENSLAVED', y: 560, plus: true},
  {k: 'stamp', from: 27.8, to: 30.7, text: 'NORTH: FACTORIES', y: 640, rot: -4, color: '#7FB6FF'},
  {k: 'stamp', from: 31.0, to: 34.4, text: 'BLOCKADE', y: 1050, rot: 4, color: '#7FB6FF'},
  {k: 'stamp', from: 40.4, to: 43.0, text: 'COSTLY VICTORIES', y: 1050, rot: -4, color: '#FF8A7A'},
  {k: 'stamp', from: 43.3, to: 46.0, text: 'THE WESTERN FRONT', y: 640, rot: 4, color: '#7FB6FF'},
  {k: 'stamp', from: 63.1, to: 65.7, text: 'CONFEDERACY CUT IN TWO', y: 640, rot: -4, color: '#7FB6FF'},
  {k: 'card', from: 66.0, to: 70.8, name: 'GRANT · GENERAL-IN-CHIEF', text: 'ALL UNION ARMIES', y: 1040, who: 'G'},
  {k: 'stamp', from: 72.6, to: 75.3, text: 'ATLANTA FALLS', y: 1050, rot: 4, color: '#7FB6FF'},
  {k: 'stamp', from: 76.0, to: 78.5, text: 'RICHMOND FALLS', y: 1050, rot: -4, color: '#7FB6FF'},
  {k: 'stamp', from: 79.4, to: 83.0, text: 'LEE SURRENDERS', y: 1050, rot: 4},
  {k: 'counter', from: 83.3, to: 87.0, n: 600000, text: 'SOLDIERS DIED', y: 560, plus: true},
  {k: 'stamp', from: 87.3, to: 90.0, text: 'DEADLIEST U.S. WAR', y: 640, rot: -4, color: '#FF8A7A'},
  {k: 'stamp', from: 93.3, to: 96.9, text: 'SLAVERY ABOLISHED', y: 640, rot: 4, color: '#7FB6FF'},
];
export type Path = {fire?: boolean; from: number; to: number; pts: [number, number][]; color: string; dur: number; arrow?: boolean; w?: number};
import {LEE_NORTH, LEE_WINS, GRANT_W, GRANT_V, GRANT_VA, MARCH, APPOMATTOX, CITY} from './geo';
const UN = '#4C8DF0', CF = '#E0453A';
export const PATHS: Path[] = [
  {from: 37.4, to: 42.5, pts: LEE_WINS, color: CF, dur: 3.5, arrow: true, w: 6},
  {from: 46.2, to: 48.6, pts: GRANT_W, color: UN, dur: 2.0, arrow: true, w: 6},
  {from: 49.6, to: 53.0, pts: GRANT_V, color: UN, dur: 2.6, arrow: true, w: 6},
  {from: 60.0, to: 62.8, pts: LEE_NORTH, color: CF, dur: 2.4, arrow: true, w: 6},
  {from: 66.4, to: 72.0, pts: GRANT_VA, color: UN, dur: 4.5, arrow: true, w: 6},
  {from: 74.4, to: 78.0, pts: MARCH, color: UN, dur: 3.2, arrow: true, w: 6},
  {from: 79.2, to: 83.0, pts: APPOMATTOX, color: UN, dur: 2.8, arrow: true, w: 6},
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string};
export const MARKERS: Marker[] = [
  {from: 1.0, to: 7, at: CITY.sumter, label: 'FORT SUMTER', color: '#FFFFFF'},
  {from: 36.6, to: 43, at: CITY.richmond, label: 'RICHMOND', color: CF},
  {from: 36.9, to: 43, at: CITY.washington, label: 'WASHINGTON', color: UN},
  {from: 46.0, to: 52, at: CITY.donelson, label: 'FORTS HENRY & DONELSON', color: UN},
  {from: 60.2, to: 65.5, at: CITY.gettysburg, label: 'GETTYSBURG', color: '#FFFFFF'},
  {from: 62.0, to: 67, at: CITY.vicksburg, label: 'VICKSBURG', color: '#FFFFFF'},
  {from: 72.2, to: 76.5, at: CITY.atlanta, label: 'ATLANTA', color: '#FFFFFF'},
  {from: 76.0, to: 79, at: CITY.savannah, label: 'SAVANNAH', color: UN},
  {from: 75.8, to: 83.5, at: CITY.richmond, label: 'RICHMOND', color: CF},
  {from: 79.4, to: 84, at: CITY.appomattox, label: 'APPOMATTOX', color: '#FFFFFF'},
];
export type Plate = {pos?: string; from: number; to: number; img: string; cap: string; rot: number};
export const PLATES: Plate[] = [
  {from: 0.9, to: 5.0, img: 'sumter', cap: 'FORT SUMTER · APRIL 1861', rot: -1.3},
  {from: 31.0, to: 36.2, img: 'anaconda', cap: 'THE BLOCKADE OF SOUTHERN PORTS', rot: 1.2},
  {from: 37.0, to: 41.8, img: 'lee', cap: 'ROBERT E. LEE', rot: -1.2, pos: '50% 20%'},
  {from: 46.3, to: 49.4, img: 'grant', cap: 'ULYSSES S. GRANT', rot: 1.2, pos: '50% 20%'},
  {from: 53.2, to: 56.8, img: 'proclamation', cap: 'EMANCIPATION PROCLAMATION · 1863', rot: -1.3},
  {from: 60.0, to: 62.9, img: 'gettysburg', cap: 'GETTYSBURG · JULY 1863', rot: 1.2},
  {from: 72.4, to: 75.5, img: 'sherman', cap: 'WILLIAM T. SHERMAN', rot: -1.2, pos: '50% 20%'},
  {from: 75.7, to: 78.6, img: 'richmond', cap: 'RICHMOND IN RUINS · 1865', rot: 1.3},
  {from: 78.8, to: 83.0, img: 'appomattox', cap: 'APPOMATTOX · APRIL 9, 1865', rot: -1.2},
];
