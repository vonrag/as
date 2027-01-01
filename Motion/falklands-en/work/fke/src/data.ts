import {C} from './theme';
import {project} from './geo';

export type Cam = {t: number; at: [number, number]; z: number};
const CAM_RAW: Cam[] = [
  {t: 0, at: [-58.4, -51.5], z: 3.4}, {t: 13.0, at: [-55, -47], z: 1.1},
  {t: 30, at: [-56, -46], z: 1.15}, {t: 35.5, at: [-58.9, -51.6], z: 5.6}, {t: 48, at: [-58.9, -51.6], z: 5.6},
  {t: 54, at: [-46, -41], z: 1.1}, {t: 62, at: [-40, -50], z: 1.9},
  {t: 67, at: [-60, -53.5], z: 2.4}, {t: 74, at: [-58.5, -52.4], z: 3.2}, {t: 82, at: [-58.5, -52.2], z: 3.2},
  {t: 86, at: [-58.9, -51.6], z: 8}, {t: 96, at: [-58.4, -51.7], z: 8.5}, {t: 101, at: [-58.1, -51.7], z: 8.5},
  {t: 113, at: [-57.5, -50.8], z: 2.6}, {t: 150, at: [-57.5, -50.8], z: 2.6},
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
const D = (m: number, dd: number, y = 1982) => Date.UTC(y, m - 1, dd) / 86400000;
const ANCH: [number, number][] = [
  [0, D(4, 2)], [17.0, D(4, 2)], [17.2, D(3, 1)], [35.2, D(3, 1)], [35.4, D(4, 2)], [50.0, D(4, 2)], [54.5, D(4, 5)], [59.0, D(4, 5)], [59.1, D(4, 25)], [62.4, D(4, 25)],
  [62.6, D(5, 2)], [73.3, D(5, 2)], [73.5, D(5, 4)], [84.0, D(5, 4)], [84.4, D(5, 21)], [88.0, D(5, 21)], [93.5, D(5, 28)], [96.0, D(6, 11)], [97.2, D(6, 14)], [109.6, D(6, 14)], [111.0, D(6, 17)], [200, D(6, 17)],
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
  const n = day - D(4, 2) + 1;
  return {text: `${MONTHS[dt.getUTCMonth()]} ${dt.getUTCDate()}`, year: String(dt.getUTCFullYear()), n: n >= 1 && n <= 74 ? n : 0, after: n > 74};
}

// кто держит острова: 0 — британцы, 1 — аргентинцы
export const ISL_TL: [number, number][] = [[0, 0], [3.6, 0], [5.0, 1], [100.0, 1], [101.2, 0], [200, 0]];
export const GS_TL: [number, number][] = [[0, 0], [5.0, 1], [61.4, 1], [62.4, 0], [200, 0]];
export const HELD_TL: [number, number][] = [[0, -70], [85.0, -70], [86.0, -59.4], [91, -59.2], [94, -58.6], [96, -58.2], [99.5, -57.2], [101.2, -56.0], [200, -56.0]];
export const LABELS: {t: string; at: [number, number]; size?: number; maxZ?: number}[] = [
  {t: 'ARGENTINA', at: [-67, -41], size: 26}, {t: 'CHILE', at: [-72.8, -44.5], size: 16, maxZ: 1.6}, {t: 'URUGUAY', at: [-55.6, -32.9], size: 16, maxZ: 1.6},
  {t: 'SOUTH ATLANTIC', at: [-44, -45], size: 22, maxZ: 1.6}, {t: 'FALKLANDS · MALVINAS', at: [-59.4, -50.1], size: 20, maxZ: 3},
  {t: 'EAST FALKLAND', at: [-58.2, -52.35], size: 14, maxZ: 5},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
export const CALLS: Call[] = [
  {k: 'stamp', from: 3.3, to: 6.3, text: 'INVASION', y: 1050, rot: -5, color: '#5AB1E8'},
  {k: 'stamp', from: 6.6, to: 8.2, text: 'IN ONE DAY', y: 640, rot: 4},
  {k: 'counter', from: 8.4, to: 11.2, n: 8000, text: 'MILES FROM BRITAIN', y: 560},
  {k: 'counter', from: 11.4, to: 14.2, n: 74, text: 'DAYS TO SURRENDER', y: 560},
  {k: 'stamp', from: 26.2, to: 28.0, text: 'SINCE 1833', y: 640, rot: -4},
  {k: 'counter', from: 28.2, to: 30.4, n: 1800, text: 'ISLANDERS', y: 560, plus: true},
  {k: 'card', from: 30.6, to: 35.2, name: 'GALTIERI · JUNTA', text: 'ECONOMIC CRISIS AT HOME', y: 1040, who: 'G'},
  {k: 'counter', from: 35.8, to: 39.4, n: 80, text: 'BRITISH ROYAL MARINES', y: 560},
  {k: 'stamp', from: 43.9, to: 45.9, text: 'MARINES SURRENDER', y: 1050, rot: 4, color: '#5AB1E8'},
  {k: 'stamp', from: 46.0, to: 48.4, text: 'JUNTA IS SURE', y: 640, rot: -4, color: '#FFFFFF'},
  {k: 'card', from: 48.6, to: 52.2, name: 'THATCHER · PRIME MINISTER', text: 'SENDS THE FLEET', y: 1040, who: 'T'},
  {k: 'counter', from: 52.3, to: 55.6, n: 100, text: 'SHIPS PUT TO SEA', y: 560, plus: true},
  {k: 'stamp', from: 59.4, to: 62.4, text: 'SOUTH GEORGIA RETAKEN', y: 640, rot: -4},
  {k: 'stamp', from: 64.8, to: 67.0, text: 'CRUISER SUNK', y: 1050, rot: 4},
  {k: 'counter', from: 67.1, to: 70.0, n: 323, text: 'MEN DEAD', y: 1050},
  {k: 'stamp', from: 74.4, to: 77.4, text: 'EXOCET MISSILE', y: 1050, rot: -4},
  {k: 'stamp', from: 80.9, to: 83.9, text: 'BOMBS DON\'T EXPLODE', y: 640, rot: 4, color: '#FFFFFF'},
  {k: 'stamp', from: 84.8, to: 88.6, text: 'LANDING · MAY 21', y: 1050, rot: -4},
  {k: 'stamp', from: 100.4, to: 103.4, text: 'SURRENDER', y: 1050, rot: 4, color: '#5AB1E8'},
  {k: 'counter', from: 103.7, to: 105.8, n: 649, text: 'ARGENTINES DEAD', y: 560},
  {k: 'counter', from: 105.9, to: 107.6, n: 255, text: 'BRITONS', y: 560},
  {k: 'counter', from: 107.7, to: 109.3, n: 3, text: 'ISLANDERS', y: 560},
  {k: 'stamp', from: 110.4, to: 112.4, text: 'GALTIERI RESIGNS', y: 640, rot: -4},
  {k: 'stamp', from: 112.6, to: 115.8, text: 'DEMOCRACY · 1983', y: 1050, rot: 4, color: '#FFFFFF'},
  {k: 'stamp', from: 120.5, to: 124.0, text: 'REFERENDUM · 2013', y: 640, rot: -4},
];
export type Path = {fire?: boolean; from: number; to: number; pts: [number, number][]; color: string; dur: number; arrow?: boolean; w?: number};
import {ARG_LANDING, TASK_FORCE, TF_SG, BELGRANO_P, TF_LANDING, MARCH_1, MARCH_2, MARCH_N, PL} from './geo';
const BR = '#E0453A', AR = '#5AB1E8';
export const PATHS: Path[] = [
  {from: 2.4, to: 6.8, pts: ARG_LANDING, color: AR, dur: 3.4, arrow: true, w: 7},
  {from: 50.8, to: 60.5, pts: TASK_FORCE, color: BR, dur: 8, arrow: true, w: 6},
  {from: 59.6, to: 63.0, pts: TF_SG, color: BR, dur: 3.4, arrow: true, w: 6},
  {from: 63.6, to: 69.0, pts: BELGRANO_P, color: AR, dur: 3.2, arrow: true, w: 6},
  {from: 74.6, to: 82.0, pts: [PL.sheffield, [PL.sheffield[0] + 0.1, PL.sheffield[1] - 0.02]], color: BR, dur: 3, fire: true, w: 3},
  {from: 85.0, to: 88.6, pts: TF_LANDING, color: BR, dur: 2.5, arrow: true, w: 4},
  {from: 88.4, to: 94.0, pts: MARCH_N, color: BR, dur: 4, arrow: true, w: 4},
  {from: 88.7, to: 94.5, pts: MARCH_1, color: BR, dur: 1.8, arrow: true, w: 4},
  {from: 93.8, to: 100.4, pts: MARCH_2, color: BR, dur: 3.4, arrow: true, w: 4},
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string};
export const MARKERS: Marker[] = [
  {from: 0.8, to: 7.5, at: PL.stanley, label: 'PORT STANLEY', color: '#FFFFFF'},
  {from: 30.8, to: 35.2, at: PL.buenosAires, label: 'BUENOS AIRES', color: AR},
  {from: 35.4, to: 50, at: PL.stanley, label: 'PORT STANLEY', color: '#FFFFFF'},
  {from: 59.6, to: 68, at: PL.southGeorgia, label: 'SOUTH GEORGIA', color: BR},
  {from: 63.8, to: 70, at: PL.belgrano, label: '«BELGRANO»', color: AR},
  {from: 74.4, to: 82, at: PL.sheffield, label: '«SHEFFIELD»', color: BR},
  {from: 85.0, to: 92, at: PL.sanCarlos, label: 'SAN CARLOS', color: BR},
  {from: 93.4, to: 99, at: PL.gooseGreen, label: 'GOOSE GREEN', color: BR},
  {from: 96.0, to: 110, at: PL.stanley, label: 'PORT STANLEY', color: '#FFFFFF'},
];
export type Plate = {pos?: string; from: number; to: number; img: string; cap: string; rot: number};
export const PLATES: Plate[] = [
  {from: 0.9, to: 6.2, img: 'landing', cap: 'ARGENTINES IN PORT STANLEY · 1982', rot: -1.3},
  {from: 21.8, to: 26.0, img: 'islands', cap: 'THE FALKLAND ISLANDS', rot: 1.2, pos: '50% 60%'},
  {from: 30.6, to: 35.2, img: 'galtieri', cap: 'GALTIERI · JUNTA LEADER', rot: -1.2, pos: '50% 18%'},
  {from: 40.0, to: 44.8, img: 'marines', cap: 'BRITISH ROYAL MARINES', rot: 1.3, pos: '50% 40%'},
  {from: 48.6, to: 52.2, img: 'thatcher', cap: 'MARGARET THATCHER', rot: -1.2, pos: '50% 35%'},
  {from: 64.8, to: 70.0, img: 'belgrano', cap: 'CRUISER «GENERAL BELGRANO» SINKING', rot: 1.2, pos: '50% 45%'},
  {from: 75.0, to: 79.6, img: 'sheffield', cap: 'DESTROYER «SHEFFIELD» ON FIRE', rot: -1.3, pos: '50% 45%'},
  {from: 85.6, to: 89.4, img: 'sancarlos', cap: 'LANDING AT SAN CARLOS', rot: 1.2, pos: '50% 50%'},
  {from: 100.5, to: 103.6, img: 'surrender', cap: 'ARGENTINES SURRENDER · JUNE 1982', rot: -1.2, pos: '50% 45%'},
];
