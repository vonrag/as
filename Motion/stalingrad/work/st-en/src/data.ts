import {C} from './theme';
import {project, URAN_N, URAN_S, BLITZ_N, BLITZ_S, MANSTEIN, SQUEEZE} from './geo';

export type Cam = {t: number; at: [number, number]; z: number};
const CAM_RAW: Cam[] = [
  {t: 0, at: [44.4, 48.72], z: 5}, {t: 12.8, at: [43.5, 48.6], z: 1.4},
  {t: 15, at: [41.5, 48.4], z: 1.45}, {t: 18.2, at: [41.5, 46.8], z: 1.8}, {t: 21.5, at: [43.5, 48.7], z: 2.4}, {t: 26.5, at: [41.5, 50], z: 1.8},
  {t: 30, at: [43.0, 49.0], z: 2.3}, {t: 35, at: [44.3, 48.9], z: 3.6}, {t: 39.5, at: [44.5, 48.74], z: 12}, {t: 55.5, at: [44.5, 48.74], z: 9},
  {t: 59, at: [42.6, 49.3], z: 2.1}, {t: 66, at: [42.8, 49.3], z: 2.1}, {t: 74, at: [43.4, 49.0], z: 2.7}, {t: 82, at: [43.6, 48.6], z: 2.5},
  {t: 88, at: [43.3, 48.4], z: 2.1}, {t: 93.5, at: [43.5, 48.3], z: 2.5}, {t: 97, at: [43.6, 48.8], z: 2.7}, {t: 108, at: [43.6, 48.7], z: 2.7},
  {t: 113, at: [42.5, 48.9], z: 1.7}, {t: 126, at: [42.5, 48.7], z: 1.4}, {t: 135, at: [42.5, 48.7], z: 1.4},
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

// ── календарь: время ролика → дата мира ──
const D = (m: number, d: number, y = 1942) => Date.UTC(y, m - 1, d) / 86400000;
const ANCH: [number, number][] = [
  [0, D(11, 15)], [12.4, D(11, 15)], [13.4, D(6, 28)], [26.6, D(7, 16)], [26.9, D(7, 17)], [28.9, D(7, 17)], [29.0, D(8, 23)], [38, D(9, 1)],
  [56, D(10, 18)], [66, D(11, 12)], [67.6, D(11, 19)], [74.2, D(11, 23)], [82, D(11, 30)], [87.2, D(12, 3)], [89, D(12, 12)],
  [92.5, D(12, 23)], [95.7, D(12, 31)], [96.0, D(1, 31, 1943)], [106.8, D(1, 31, 1943)], [107.0, D(2, 2, 1943)], [140, D(2, 2, 1943)],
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
  const start = D(7, 17), n = day - start + 1;
  return {text: `${MONTHS[dt.getUTCMonth()]} ${dt.getUTCDate()}`, year: String(dt.getUTCFullYear()), n: n >= 1 ? n : 0};
}

// ── линия фронта: порядок и время смены ──
export const FRONT_TL: {t: number; f: 'F0' | 'F1' | 'F2' | 'F3' | 'F4' | 'F5'}[] = [
  {t: 0, f: 'F3'}, {t: 11.8, f: 'F3'}, {t: 13.4, f: 'F0'}, {t: 26.8, f: 'F0'}, {t: 28.8, f: 'F1'}, {t: 29.0, f: 'F1'}, {t: 35.5, f: 'F2'},
  {t: 56, f: 'F2'}, {t: 66, f: 'F3'}, {t: 74.2, f: 'F3'}, {t: 84, f: 'F4'}, {t: 95.6, f: 'F4'}, {t: 107, f: 'F5'},
];
// доля города, занятая немцами
export const CITY_TL: [number, number][] = [[0, 0.9], [11.8, 0.9], [13.4, 0], [36, 0], [46, 0.5], [55, 0.9], [95.9, 0.9], [107, 0], [140, 0]];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
export const CALLS: Call[] = [
  {k: 'counter', from: 3.2, to: 6.0, n: 90, text: '% OF THE CITY IN GERMAN HANDS', y: 560, plus: true},
  {k: 'stamp', from: 8.7, to: 12.4, text: 'SURRENDER', y: 640, rot: -5},
  {k: 'stamp', from: 19.4, to: 22.6, text: 'JUST A FLANK GUARD', y: 1050, rot: -4, color: '#FFFFFF'},
  {k: 'stamp', from: 26.9, to: 29.6, text: 'THE BATTLE BEGINS', y: 640, rot: -4, color: C.accent},
  {k: 'stamp', from: 33.9, to: 37.5, text: 'GERMANS AT THE VOLGA', y: 1050, rot: 4},
  {k: 'card', from: 40.2, to: 47.5, name: '62ND ARMY · CHUIKOV', text: 'HOLDING A NARROW STRIP ON THE VOLGA', y: 1040, who: '62'},
  {k: 'stamp', from: 47.6, to: 51.0, text: 'FOR EVERY HOUSE', y: 1050, rot: 4},
  {k: 'card', from: 58.4, to: 64.5, name: 'GERMAN FLANKS', text: 'ROMANIANS · ITALIANS · HUNGARIANS', y: 1040, who: '?'},
  {k: 'stamp', from: 66.9, to: 70.5, text: 'OPERATION URANUS', y: 640, rot: -4},
  {k: 'stamp', from: 76.8, to: 78.8, text: 'ENCIRCLED', y: 640, rot: 4},
  {k: 'counter', from: 79.2, to: 82.4, n: 250000, text: 'MEN TRAPPED', y: 560, plus: true},
  {k: 'counter', from: 91.5, to: 95.2, n: 50, text: 'KM SHORT OF THE POCKET', y: 560},
  {k: 'stamp', from: 101.4, to: 105.4, text: 'FIELD MARSHAL', y: 640, rot: -4, color: C.accent},
  {k: 'stamp', from: 107.9, to: 110.6, text: 'SURRENDER', y: 640, rot: 4},
  {k: 'counter', from: 111.2, to: 114.0, n: 90000, text: 'TAKEN PRISONER', y: 560, plus: true},
  {k: 'counter', from: 114.2, to: 117.9, n: 2000000, text: 'CASUALTIES ON BOTH SIDES', y: 560, plus: true},
];
export type Path = {fire?: boolean; from: number; to: number; pts: [number, number][]; color: string; dur: number; arrow?: boolean; w?: number};
const GR = '#9AA3B5';
export const PATHS: Path[] = [
  {from: 30, to: 37, pts: BLITZ_N, color: GR, dur: 3.5, arrow: true, w: 8},
  {from: 31, to: 37, pts: BLITZ_S, color: GR, dur: 3.5, arrow: true, w: 8},
  {from: 67.8, to: 77, pts: URAN_N, color: C.south, dur: 4.5, arrow: true, w: 9},
  {from: 68.2, to: 77, pts: URAN_S, color: C.south, dur: 4.5, arrow: true, w: 9},
  {from: 88.4, to: 94.5, pts: MANSTEIN, color: GR, dur: 3, arrow: true, w: 8},
  ...SQUEEZE.map((p, i): Path => ({from: 96.5 + i * 0.5, to: 106, pts: p, color: C.south, dur: 4, arrow: true, w: 8})),
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string};
import {CITY} from './geo';
export const MARKERS: Marker[] = [
  {from: 2.4, to: 12, at: CITY.stalingrad, label: 'STALINGRAD', color: '#FFFFFF'},
  {from: 17.2, to: 22, at: CITY.oil, label: 'CAUCASUS OIL', color: C.accent},
  {from: 19.2, to: 28, at: CITY.stalingrad, label: 'STALINGRAD', color: '#FFFFFF'},
  {from: 49.6, to: 55, at: [44.537, 48.742], label: 'MAMAYEV KURGAN', color: C.accent},
  {from: 74.4, to: 82, at: CITY.kalach, label: 'KALACH', color: '#FFFFFF'},
  {from: 58.6, to: 64.5, at: [39.6, 51.0], label: 'HUNGARIANS', color: '#9AA3B5'},
  {from: 59.4, to: 65, at: [40.9, 50.4], label: 'ITALIANS', color: '#9AA3B5'},
  {from: 60.0, to: 66, at: [42.8, 49.75], label: 'ROMANIANS', color: '#9AA3B5'},
  {from: 87.6, to: 95, at: CITY.kotelnikovo, label: 'KOTELNIKOVO', color: GR},
];
export type Plate = {pos?: string; from: number; to: number; img: string; cap: string; rot: number};
export const PLATES: Plate[] = [
  {from: 0.9, to: 3.1, img: 'ruins', cap: 'STALINGRAD IN RUINS · 1942', rot: -1.3},
  {from: 14.2, to: 19.3, img: 'tanks', cap: 'SUMMER 1942 · THE DRIVE SOUTH', rot: 1.3},
  {from: 29.7, to: 35.3, img: 'bombing', cap: 'STALINGRAD BOMBED · AUGUST 1942', rot: -1.2, pos: '50% 35%'},
  {from: 35.6, to: 40.1, img: 'paulus', cap: 'PAULUS · 6TH ARMY', rot: 1.2, pos: '50% 30%'},
  {from: 40.3, to: 44.0, img: 'chuikov', cap: 'CHUIKOV · 62ND ARMY', rot: -1.2, pos: '50% 25%'},
  {from: 44.1, to: 50.9, img: 'factory', cap: 'FIGHTING IN THE FACTORIES', rot: 1.3, pos: '50% 50%'},
  {from: 51.2, to: 54.8, img: 'crossing', cap: 'CROSSING THE VOLGA', rot: -1.2, pos: '50% 45%'},
  {from: 62.0, to: 66.8, img: 'artillery', cap: 'ARTILLERY BEFORE URANUS', rot: 1.2, pos: '50% 45%'},
  {from: 71.0, to: 76.6, img: 'prisoners', cap: 'PRISONERS AFTER URANUS', rot: -1.3, pos: '50% 35%'},
  {from: 97.2, to: 101.3, img: 'paulus', cap: 'PAULUS · FIELD MARSHAL', rot: 1.2, pos: '50% 30%'},
  {from: 118.2, to: 123.8, img: 'column', cap: 'COLUMN OF PRISONERS · 1943', rot: -1.2, pos: '50% 50%'},
];
