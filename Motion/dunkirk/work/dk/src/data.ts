import {C} from './theme';
import words from './audio-words.json';
import {project, CITY, MAP_W, LL, AR_INVADE, AR_ALLIES, AR_ARD1, AR_ARD2, AR_COAST, AR_BELG, ROUTE_X, ROUTE_Y, ROUTE_Z, AA_CANAL, PERIM} from './geo';

// ── привязка ко времени слов диктора: tw('слово слово', n) — начало n-го вхождения фразы; tw(..., 'e') — конец ──
type Wd = {w: string; s: number; e: number};
const WORDS = words as Wd[];
const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/[^а-яa-z0-9]/g, '');
const NW = WORDS.map(w => norm(w.w));
export function tw(phrase: string, nth = 0, edge: 's' | 'e' = 's'): number {
  const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
  let seen = 0;
  for (let i = 0; i + toks.length <= NW.length; i++) {
    if (toks.every((t, k) => NW[i + k] === t)) {
      if (seen === nth) return edge === 's' ? WORDS[i].s : WORDS[i + toks.length - 1].e;
      seen++;
    }
  }
  throw new Error('нет фразы в озвучке: ' + phrase + ' #' + nth);
}
export const LAST_E = WORDS[WORDS.length - 1].e;

export type Cam = {t: number; at: [number, number]; z: number};
const BASE_S = 1080 / MAP_W;
// ── камера ──
const POCKET: LL = [2.55, 51.0];
const WEST: LL = [3.8, 50.45];
const ARD: LL = [4.4, 50.0];
const RUN: LL = [3.1, 50.25];
const CUT: LL = [2.8, 50.7];
const HALT: LL = [2.3, 50.92];
const CH: LL = [1.85, 51.12];
const HARB: LL = [2.37, 51.06];
const MOLE_C: LL = [2.357, 51.064];
const BEACHES: LL = [2.5, 51.08];
const BELG: LL = [2.85, 50.9];
const FIN_C: LL = [1.95, 51.05];

const CAM_RAW: Cam[] = [
  {t: 0, at: POCKET, z: 5.2}, {t: tw('How') - 0.2, at: POCKET, z: 4.6}, {t: tw('May') - 0.3, at: POCKET, z: 4.4},
  {t: tw('May') + 1.2, at: WEST, z: 2.45}, {t: tw('German tanks') - 0.2, at: WEST, z: 2.5},
  {t: tw('German tanks') + 1.0, at: ARD, z: 3.2}, {t: tw('In ten') - 0.2, at: ARD, z: 3.3},
  {t: tw('In ten') + 0.9, at: RUN, z: 2.45}, {t: tw('The British') - 0.2, at: RUN, z: 2.5},
  {t: tw('The British') + 1.0, at: CUT, z: 2.8}, {t: tw('Then something') - 0.2, at: CUT, z: 2.9},
  {t: tw('Then something') + 1.2, at: [2.0, 50.75], z: 3.6}, {t: tw('24th') - 0.1, at: [2.0, 50.8], z: 3.8},
  {t: tw('stop') + 0.2, at: HALT, z: 5.8}, {t: tw('Hitler') - 0.2, at: HALT, z: 6.0},
  {t: tw('Göring') + 0.8, at: HALT, z: 4.6}, {t: tw('defence line') - 0.3, at: HALT, z: 4.4},
  {t: tw('defence line') + 0.6, at: [2.5, 51.0], z: 7}, {t: tw('In Dover') - 0.2, at: [2.5, 51.0], z: 7.2},
  {t: tw('In Dover') + 1.2, at: CH, z: 4.4}, {t: tw('The problem') - 0.2, at: CH, z: 4.6},
  {t: tw('The problem') + 1.0, at: HARB, z: 13}, {t: tw('So the navy') - 0.2, at: HARB, z: 14},
  {t: tw('East Mole') + 0.3, at: MOLE_C, z: 36}, {t: tw('From the beaches') - 0.3, at: MOLE_C, z: 38},
  {t: tw('From the beaches') + 0.9, at: BEACHES, z: 16}, {t: tw('Hundreds') - 0.3, at: BEACHES, z: 17},
  {t: tw('Hundreds') + 1.2, at: CH, z: 4.2}, {t: tw('28th') - 0.3, at: CH, z: 4.3},
  {t: tw('28th') + 1.0, at: BELG, z: 3.2}, {t: tw('On the 31st') - 0.3, at: BELG, z: 3.3},
  {t: tw('On the 31st') + 1.0, at: CH, z: 4.0}, {t: tw('On the 4th') - 0.3, at: CH, z: 4.2},
  {t: tw('On the 4th') + 1.0, at: HARB, z: 9}, {t: tw('In nine') - 0.3, at: HARB, z: 9.5},
  {t: tw('In nine') + 1.2, at: FIN_C, z: 3.2}, {t: tw('But Britain') - 0.2, at: FIN_C, z: 3.0},
  {t: LAST_E + 6, at: FIN_C, z: 2.7},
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

// ── календарь: время ролика → дата; DAY N — день кампании (10 мая = 1) ──
const D = (m: number, d: number, y = 1940) => Date.UTC(y, m - 1, d) / 86400000;
const START = D(5, 10);
export const T_RW = tw('May');
const ANCH: [number, number][] = [
  [0, D(5, 31)], [T_RW - 0.3, D(5, 31)], [T_RW + 0.3, D(5, 10)], [tw('German tanks'), D(5, 12)], [tw('pass'), D(5, 14)], [tw('In ten'), D(5, 15)],
  [tw('Channel', 0, 'e'), D(5, 20)], [tw('Then something'), D(5, 22)], [tw('24th') + 0.3, D(5, 24)], [tw('The pause'), D(5, 24)], [tw('In Dover'), D(5, 26)],
  [tw('On the first'), D(5, 27)], [tw('The problem'), D(5, 27)], [tw('From the beaches'), D(5, 28)], [tw('28th') + 0.3, D(5, 28)], [tw('Near Lille') + 0.5, D(5, 28)],
  [tw('On the 31st') + 0.4, D(5, 31)], [tw('On the 4th') - 0.3, D(5, 31.5)], [tw('On the 4th') + 0.5, D(6, 4)], [999, D(6, 4)],
];
const MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
export function dateAt(t: number) {
  let v = ANCH[ANCH.length - 1][1];
  for (let i = 0; i < ANCH.length - 1; i++) {
    const [t0, d0] = ANCH[i], [t1, d1] = ANCH[i + 1];
    if (t >= t0 && t < t1) { v = d0 + (d1 - d0) * (t - t0) / (t1 - t0); break; }
  }
  const day = Math.floor(v + 1e-6), dt = new Date(day * 86400000);
  return {text: `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`, year: String(dt.getUTCFullYear()), tag: `DAY ${day - START + 1}`, day, v};
}
// эвакуация по дням (27 мая – 4 июня), официальные данные Адмиралтейства
export const EVAC: [number, number][] = [[D(5, 27), 7669], [D(5, 28), 17804], [D(5, 29), 47310], [D(5, 30), 53823], [D(5, 31), 68014], [D(6, 1), 64429], [D(6, 2), 26256], [D(6, 3), 26746], [D(6, 4), 26175]];
export const evacBy = (t: number) => { const v = dateAt(t).v; let s = 0; for (const [d, n] of EVAC) { if (v >= d + 1) s += n; else if (v > d) s += n * (v - d); } return Math.round(s); };

const ph = (t: number, f: number) => ({t, f});
// фазы союзной территории (geo.ts)
export const FRONT_TL: {t: number; f: number}[] = [
  ph(0, 4), ph(T_RW - 0.3, 4), ph(T_RW + 0.7, 0), ph(tw('German tanks'), 0), ph(tw('pass', 0, 'e') + 0.2, 1), ph(tw('In ten'), 1), ph(tw('Channel', 0, 'e') + 0.3, 2),
  ph(tw('Then something'), 2), ph(tw('stop') + 0.2, 3), ph(tw('28th'), 3), ph(tw('Near Lille'), 4), ph(tw('the last ship'), 4), ph(tw('In nine'), 5), ph(9999, 5),
];
export const LILLE_TL = [ph(0, 0), ph(tw('Near Lille') - 0.3, 0), ph(tw('Near Lille') + 0.3, 1), ph(tw('days', 2, 'e') + 0.3, 1), ph(tw('On the 31st') + 0.6, 0), ph(9999, 0)];
export const ARMY_TL = [ph(0, 0), ph(tw('The British') - 0.2, 0), ph(tw('The British') + 0.6, 1), ph(tw('Then something') - 0.3, 1), ph(tw('Then something') + 0.3, 0), ph(9999, 0)];
export const CANAL_TL = [ph(0, 0), ph(tw('stop') - 0.2, 0), ph(tw('stop') + 0.4, 1), ph(tw('In Dover') - 0.4, 1), ph(tw('In Dover') + 0.4, 0), ph(9999, 0)];
export const PERIM_TL = [ph(0, 1), ph(T_RW - 0.3, 1), ph(T_RW + 0.3, 0), ph(tw('defence line') - 0.2, 0), ph(tw('canals', 0, 'e') + 0.3, 1), ph(tw('the last ship'), 1), ph(tw('In nine'), 0), ph(9999, 0)];
export const ROUTES_TL = [ph(0, 0), ph(tw('Ramsay'), 0), ph(tw('Operation') + 0.4, 1), ph(tw('In nine') + 0.5, 1), ph(tw('In nine') + 1.5, 0), ph(9999, 0)];
// кораблей на маршрутах одновременно
export const SHIPS_TL = [ph(0, 3), ph(T_RW - 0.3, 3), ph(T_RW + 0.3, 0), ph(tw('Operation'), 0), ph(tw('Operation') + 0.5, 3), ph(tw('Hundreds'), 4), ph(tw('Hundreds') + 2, 14), ph(tw('the last ship'), 14), ph(tw('In nine') + 0.6, 0), ph(9999, 0)];
export const MOLE_TL = [ph(0, 0), ph(tw('the East') - 0.3, 0), ph(tw('the East') + 0.3, 1), ph(tw('From the beaches') + 0.5, 1), ph(tw('Hundreds'), 0), ph(9999, 0)];
export const WADE_TL = [ph(0, 0), ph(tw('From the beaches') - 0.3, 0), ph(tw('From the beaches') + 0.4, 1), ph(tw('Hundreds') + 1.2, 1), ph(tw('Hundreds') + 2.2, 0), ph(9999, 0)];
export const FIRE_TL: {t: number; f: number}[] = [
  ph(0, 5), ph(T_RW - 0.3, 5), ph(T_RW + 0.3, 0), ph(tw('Germany') - 0.1, 0), ph(tw('Germany'), 6), ph(tw('While'), 2), ph(tw('slip'), 6), ph(tw('pass', 0, 'e'), 6), ph(tw('In ten'), 4),
  ph(tw('Channel', 0, 'e'), 3), ph(tw('The British') + 1, 0), ph(tw('Then something') + 0.5, 0), ph(tw('Then something') + 0.8, 5), ph(tw('stop'), 0),
  ph(tw('Bombers') - 0.2, 0), ph(tw('Bombers'), 9), ph(tw('the bombs', 0, 'e') + 0.8, 9), ph(tw('From the beaches'), 6), ph(tw('Hundreds'), 3), ph(tw('28th'), 3), ph(tw('Near Lille'), 6),
  ph(tw('On the 31st'), 3), ph(tw('Above'), 6), ph(tw('aircraft', 0, 'e') + 0.6, 6), ph(tw('On the 4th'), 0), ph(9999, 0),
];
export const PLANES_TL = [ph(0, 0), ph(tw('Bombers') - 0.6, 0), ph(tw('Bombers'), 1), ph(tw('the bombs', 0, 'e') + 1, 1), ph(tw('From the beaches') + 0.6, 0), ph(tw('Above') - 0.3, 0), ph(tw('Above'), 1), ph(tw('aircraft', 0, 'e') + 0.6, 1), ph(tw('On the 4th'), 0), ph(9999, 0)];
export const FIN_T = tw('But Britain');
export const FIN2_T = tw('still has');
export const FIN3_T = tw('Everything');

export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number}[] = [
  {t: 'ENGLISH CHANNEL', at: [1.0, 50.55], z: [0, 9], sz: 22}, {t: 'NORTH SEA', at: [2.6, 51.75], z: [0, 9], sz: 22}, {t: 'ENGLAND', at: [0.6, 51.3], z: [0, 9], sz: 24},
  {t: 'FRANCE', at: [2.6, 49.6], z: [0, 6], sz: 26}, {t: 'BELGIUM', at: [4.3, 50.55], z: [0, 6], sz: 24}, {t: 'ARDENNES', at: [5.35, 50.05], z: [0, 6], sz: 20},
  {t: 'NETHERLANDS', at: [5.0, 51.75], z: [0, 6], sz: 20}, {t: 'GERMANY', at: [6.5, 50.6], z: [0, 6], sz: 22}, {t: 'AA CANAL', at: [2.02, 50.83], z: [4, 9], sz: 18},
];
export type Ruler = {from: number; to: number; a: LL; b: LL; label?: string; dyn?: boolean};
export const RULERS: Ruler[] = [
  {from: tw('barely') - 0.1, to: tw('Hitler') - 0.2, a: CITY.watten, b: CITY.dunkirk, label: '15 MILES'},
  {from: tw('In Dover') + 0.8, to: tw('London') + 1.5, a: CITY.dunkirk, b: CITY.dover, label: '≈ 40 MILES'},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string}
  | {k: 'title'; from: number; to: number; a: string; b: string; y?: number}
  | {k: 'clock'; from: number; to: number; run?: number; m0: number; m1: number; label: string; y?: number}
  | {k: 'live'; from: number; to: number; text: string; y?: number}
  | {k: 'dots'; from: number; to: number; n: number; n2?: number; head: string; note: string; y?: number}
  | {k: 'chart'; from: number; to: number; head: string; y?: number}
  | {k: 'tele'; from: number; to: number; head: string; text: string; sign: string; y?: number};
const RED = '#FF5A4D';
const W_ = '#FFFFFF';
const GR = '#C9CED8';
const CALLS_RAW: Call[] = [
  {k: 'counter', from: tw('Four') - 0.1, to: tw('and a port') - 0.1, n: 400000, text: 'MEN · BACKS TO THE SEA', y: 560},
  {k: 'stamp', from: tw('and a port') - 0.05, to: tw('How') - 0.1, text: 'PORT IN RUINS', y: 600, rot: -3, color: RED},
  {k: 'stamp', from: tw('How') - 0.05, to: T_RW - 0.2, text: 'NO HARBOUR', y: 600, rot: 3, color: C.accent, size: 76},
  {k: 'title', from: T_RW - 0.05, to: tw('While') - 0.1, a: 'MAY 1940', b: 'BLITZKRIEG IN THE WEST'},
  {k: 'stamp', from: tw('a place') - 0.1, to: tw('In ten') - 0.1, text: '“NO TANKS CAN PASS”', y: 600, rot: -3, color: W_, size: 62},
  {k: 'counter', from: tw('In ten') - 0.05, to: tw('The British') - 0.1, n: 10, text: 'DAYS TO THE SEA', y: 560},
  {k: 'stamp', from: tw('cut off') - 0.1, to: tw('Then something') - 0.1, text: 'CUT OFF', y: 600, rot: 3, color: RED, size: 84},
  {k: 'title', from: tw('On the 24th') - 0.05, to: tw('barely') - 0.1, a: '24 MAY 1940', b: 'THE HALT ORDER'},
  {k: 'card', from: tw('Hitler') - 0.1, to: tw('Göring') - 0.1, who: 'H', name: 'ADOLF HITLER', text: 'Confirms the order: tanks stop'},
  {k: 'card', from: tw('Göring') - 0.1, to: tw('The pause') - 0.1, who: 'G', name: 'HERMANN GÖRING · LUFTWAFFE', text: '“My air force alone will finish them”', portrait: 'goering'},
  {k: 'counter', from: tw('The pause') - 0.1, to: tw('use every') - 0.1, n: 3, text: 'DAYS OF PAUSE', y: 560},
  {k: 'stamp', from: tw('use every') - 0.1, to: tw('In Dover') - 0.1, text: 'CANAL DEFENCE LINE', y: 600, rot: -3, color: C.accent, size: 62},
  {k: 'card', from: tw('Admiral') - 0.1, to: tw('London') - 0.1, who: 'R', name: 'ADMIRAL BERTRAM RAMSAY · DOVER', text: 'Launches Operation Dynamo', portrait: 'ramsay'},
  {k: 'counter', from: tw('London') - 0.05, to: tw('On the first') - 0.1, n: 45000, pre: '≤ ', text: 'MEN LONDON HOPED TO SAVE', y: 560},
  {k: 'counter', from: tw('On the first') - 0.05, to: tw('The problem') - 0.1, n: 7669, text: 'SAVED ON DAY ONE', y: 560},
  {k: 'stamp', from: tw('Bombers') - 0.1, to: tw('and the beaches') - 0.1, text: 'DOCKS WRECKED', y: 600, rot: -3, color: RED},
  {k: 'stamp', from: tw('and the beaches') - 0.05, to: tw('So the navy') - 0.1, text: 'BEACHES TOO SHALLOW', y: 600, rot: 3, color: W_, size: 64},
  {k: 'stamp', from: tw('It was') - 0.1, to: tw('but destroyers') - 0.1, text: 'NOT BUILT FOR SHIPS', y: 600, rot: -3, color: C.accent, size: 62},
  {k: 'stamp', from: tw('to their') - 0.1, to: tw('Hundreds') - 0.1, text: 'SHOULDER-DEEP', y: 600, rot: 3, color: W_},
  {k: 'stamp', from: tw('fishing') - 0.1, to: tw('They ferry') - 0.1, text: 'THE LITTLE SHIPS', y: 600, rot: -3, color: C.accent},
  {k: 'stamp', from: tw('Belgium surrenders') - 0.1, to: tw('Near Lille') - 0.1, text: 'BELGIUM SURRENDERS', y: 600, rot: 3, color: RED, size: 66},
  {k: 'counter', from: tw('holding') - 0.1, to: tw('On the 31st') - 0.1, n: 7, text: 'GERMAN DIVISIONS HELD AT LILLE', y: 560},
  {k: 'chart', from: tw('On the 31st') - 0.05, to: tw('Above') - 0.1, head: 'MEN LIFTED OFF · BY DAY'},
  {k: 'counter', from: tw('Above') - 0.05, to: tw('On the 4th') - 0.1, n: 100, plus: false, suf: '+', text: 'RAF AIRCRAFT LOST', y: 560},
  {k: 'title', from: tw('On the 4th') - 0.05, to: tw('In nine') - 0.1, a: '4 JUNE 1940', b: 'THE LAST SHIP'},
  {k: 'counter', from: tw('In nine') - 0.05, to: tw('among') - 0.1, n: 338226, text: 'MEN SAVED IN 9 DAYS', y: 560},
  {k: 'dots', from: tw('among') - 0.1, to: tw('Six') - 0.1, n: 34, n2: 12, head: 'OVER 100,000 FRENCH', note: '1 DOT = 10,000 MEN · BRITISH · FRENCH'},
  {k: 'counter', from: tw('Six') - 0.05, to: tw('The army') - 0.1, n: 6, text: 'BRITISH DESTROYERS SUNK', y: 560},
  {k: 'tele', from: tw('Churchill') - 0.1, to: FIN_T - 0.1, head: 'HOUSE OF COMMONS · 4 JUNE 1940', text: '“WARS ARE NOT WON BY EVACUATIONS”', sign: 'WINSTON CHURCHILL'},
];

// ── стрелки ──
export type Path = {fire?: boolean; from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string};
const GRY = '#B8BFCC';
const END = LAST_E + 6;
export const PATHS: Path[] = [
  {from: tw('Germany') - 0.1, to: tw('In ten'), pts: AR_INVADE, color: GRY, dur: 1.0, arrow: true, w: 14},
  {from: tw('While') - 0.1, to: tw('German tanks') + 1, pts: AR_ALLIES, color: RED, dur: 1.0, arrow: true, w: 12},
  {from: tw('German tanks') - 0.1, to: tw('The British'), pts: AR_ARD1, color: GRY, dur: 1.6, arrow: true, w: 15},
  {from: tw('In ten') - 0.1, to: tw('Then something'), pts: AR_ARD2, color: GRY, dur: 2.2, arrow: true, w: 15},
  {from: tw('Then something') + 0.3, to: tw('Hitler'), pts: AR_COAST, color: GRY, dur: 2.0, arrow: true, w: 14},
  {from: tw('Belgium surrenders') - 0.1, to: tw('On the 31st'), pts: AR_BELG, color: GRY, dur: 1.2, arrow: true, w: 12},
];
export const LINES: {tl: {t: number; f: number}[]; pts: LL[]; color: string; w: number; dash?: string}[] = [];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'};
const WH = '#FFFFFF', AMB = '#FFC531';
export const MARKERS: Marker[] = [
  {from: 0.2, to: T_RW - 0.2, at: CITY.dunkirk, label: 'DUNKIRK', color: AMB, side: 'right'},
  {from: tw('Belgium') - 0.1, to: tw('German tanks') + 0.5, at: CITY.brussels, label: 'BRUSSELS', color: WH, side: 'right'},
  {from: tw('German tanks') + 0.6, to: tw('The British'), at: CITY.sedan, label: 'SEDAN', color: WH, side: 'left'},
  {from: tw('Channel') - 0.2, to: tw('Then something'), at: CITY.abbeville, label: 'ABBEVILLE', color: WH, side: 'left'},
  {from: tw('Dunkirk') - 0.1, to: tw('In Dover') + 1, at: CITY.dunkirk, label: 'DUNKIRK', color: AMB, side: 'right'},
  {from: tw('Then something') + 0.8, to: tw('barely'), at: CITY.boulogne, label: 'BOULOGNE', color: WH, side: 'left'},
  {from: tw('Then something') + 1.4, to: tw('barely'), at: CITY.calais, label: 'CALAIS', color: WH, side: 'left'},
  {from: tw('In Dover') - 0.1, to: tw('The problem'), at: CITY.dover, label: 'DOVER', color: WH, side: 'left'},
  {from: tw('the East') - 0.1, to: tw('From the beaches'), at: [2.352, 51.072], label: 'EAST MOLE', color: AMB, side: 'left'},
  {from: tw('From the beaches') + 0.6, to: tw('Hundreds') + 0.5, at: CITY.bray, label: 'BRAY-DUNES', color: WH, side: 'right'},
  {from: tw('From the beaches') + 0.9, to: tw('Hundreds') + 0.5, at: CITY.lapanne, label: 'LA PANNE', color: WH, side: 'right'},
  {from: tw('Hundreds') + 1.0, to: tw('28th'), at: CITY.dover, label: 'DOVER', color: WH, side: 'left'},
  {from: tw('Hundreds') + 1.0, to: tw('28th'), at: CITY.dunkirk, label: 'DUNKIRK', color: AMB, side: 'right'},
  {from: tw('Near Lille') - 0.1, to: tw('On the 31st') + 0.5, at: CITY.lille, label: 'LILLE', color: AMB, side: 'right'},
  {from: tw('On the 4th') + 0.5, to: tw('In nine') + 1, at: CITY.dunkirk, label: 'DUNKIRK', color: AMB, side: 'right'},
  {from: tw('In nine') + 1.2, to: END, at: CITY.dover, label: 'DOVER', color: WH, side: 'left'},
];
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: tw('German tanks') + 0.9, to: tw('a place') - 0.15, img: 'tanks', cap: 'GERMAN PANZERS · MAY 1940', rot: -1.2},
  {from: tw('From the beaches') - 0.05, to: tw('Hundreds') - 0.15, img: 'beach', cap: 'QUEUING FOR THE SHIPS · DUNKIRK 1940', rot: -1.2},
  {from: tw('They ferry') - 0.05, to: tw('28th') - 0.15, img: 'boats', cap: 'LITTLE SHIPS ON THE THAMES · 1940', rot: 1.2, fit: 'contain'},
  {from: tw('Six') - 0.05, to: tw('The army') - 0.15, img: 'shipwreck', cap: 'WRECKS OFF THE BEACHES · 1940', rot: 1.2},
  {from: tw('The army') - 0.05, to: tw('Churchill') - 0.15, img: 'wreck', cap: 'LEFT BEHIND · DUNKIRK, JUNE 1940', rot: -1.2},
];
export const PLATES: Plate[] = PLATES_RAW.map((p, i, a) => (i < a.length - 1 ? {...p, to: Math.min(p.to, a[i + 1].from - 0.15)} : p));

// выноски, которые по времени и месту пересекаются с фото-плашкой (y 440–980), уезжают под плашку
const CALL_H = (c: Call) => (c.k === 'counter' ? 260 : c.k === 'stamp' ? 180 : c.k === 'dots' ? 420 : 170);
export const CALLS: Call[] = CALLS_RAW.map(c => {
  const y0 = (c as any).y ?? (c.k === 'card' ? 560 : c.k === 'stamp' ? 640 : 560);
  const hit = PLATES.some(p => Math.min(p.to, c.to) - Math.max(p.from, c.from) > 0.05 && y0 < 915 && y0 + CALL_H(c) > 440);
  return hit && (c.k === 'counter' || c.k === 'stamp') ? ({...c, y: c.k === 'counter' ? 920 : 940} as Call) : c;
});

// пока на экране фото-плашка, камера сдвигается: действие карты уходит в свободную полосу под субтитрами (px, плавная огибающая).
// Плашки ближе 5.5 с друг к другу сливаются в один интервал — карта не «качается» вверх-вниз между ними.
const SHIFT_IV: {from: number; to: number; k: number}[] = (() => {
  const iv: {from: number; to: number; k: number}[] = [];
  [...PLATES].sort((a, b) => a.from - b.from).forEach(p => {
    const k = p.shift ?? 260, last = iv[iv.length - 1];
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
