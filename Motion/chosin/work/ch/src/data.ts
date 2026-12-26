import {C} from './theme';
import words from './audio-words.json';
import {project, CITY, MAP_W, LL, MSR, EAST, U, UE, Way, onWay, llOn, wayLL, milesAt, AR_NORTH, AR_SLIP, AR_HIT, AR_FAITH, AR_FOX, AIR_IN, AIR_OUT, SHIP_WAY, STRIP} from './geo';

// ── привязка ко времени слов диктора: tw('слово слово', n) — начало n-го вхождения фразы; tw(..., 'e') — конец ──
type Wd = {w: string; s: number; e: number};
const WORDS = words as Wd[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const NW = WORDS.map(w => norm(w.w));
export function tw(phrase: string, nth = 0, edge: 's' | 'e' = 's'): number {
  const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
  let seen = 0;
  for (let i = 0; i + toks.length <= NW.length; i++) {
    if (toks.every((t, k) => NW[i + k] === t)) { if (seen === nth) return edge === 's' ? WORDS[i].s : WORDS[i + toks.length - 1].e; seen++; }
  }
  throw new Error('нет фразы в озвучке: ' + phrase + ' #' + nth);
}
export const LAST_E = WORDS[WORDS.length - 1].e;
const END = LAST_E + 6;

export type Cam = {t: number; at: [number, number]; z: number};
const BASE_S = 1080 / MAP_W;
// ── опорные моменты ──
export const T_120 = tw('And 120,000'), T_Q = tw('How did'), T_NOV = tw('November 1950'), T_UN = tw('United Nations'), T_XM = tw('and many hope'), T_DIV = tw('The First Marine'), T_ONE = tw('on a single'), T_78 = tw('78 miles'), T_SM = tw('Its commander'), T_SLOW = tw('He slows'), T_STO = tw('stores supplies'), T_ORD = tw('and orders'), T_RIGHT = tw('He is right');
export const T_12 = tw('Twelve'), T_SLIP = tw('have slipped'), T27 = tw('On the night'), T_STR = tw('they strike'), T_MOR = tw('By morning'), T_TRAP = tw('and the troops'), T_4 = tw('in four'), T_20 = tw('It is 20'), T_JAM = tw('Rifles jam'), T_PL = tw('and blood'), T_E = tw('East of'), T_COL = tw('Then their column'), T_1000 = tw('Only about'), T_ICE = tw('many of them');
export const T_W = tw('To the west'), T_TOK = tw('Toktong'), T_FOX = tw('There 240'), T_HOLD = tw('hold one hill'), T_14 = tw('14 miles'), T_79 = tw('79 hours'), T_HAG = tw('At Hagaru-ri the'), T_CARGO = tw('Cargo planes'), T_FLY = tw('and fly'), T_4000 = tw('4,000 wounded'), T_REF = tw('Smith refuses'), T_ATT = tw('He calls it'), T_BUT = tw('But one trap'), T_FUN = tw('At Funchilin'), T_BLOWN = tw('have blown');
export const T_NOB = tw('No bridge'), T_NTR = tw('no trucks'), T_NTA = tw('no tanks'), T_NWAY = tw('no way'), T_7 = tw('So on December'), T_8 = tw('eight cargo'), T_DROP = tw('drop a new'), T_PARA = tw('on giant'), T_2D = tw('Two days'), T_PLACE = tw('it is in place'), T_TRAC = tw('Then a tractor'), T_BRK = tw('breaks right'), T_ENG = tw('Engineers push'), T_APART = tw('apart'), T_NOWT = tw('Now the'), T_2IN = tw('two inches'), T_JEEP = tw('and the jeeps'), T_HALF = tw('half an'), T_ALL = tw('All night'), T_ROLL = tw('rolls across');
export const T_11 = tw('On December 11th'), T_COAST = tw('reach the coast'), T_EVE = tw('By Christmas Eve'), T_SHIPS = tw('ships have'), T_105 = tw('105,000'), T_98 = tw('and 98,000'), T_LOSS = tw('The Chinese army'), T_50 = tw('about 50,000'), T_HALFC = tw('more than half'), T_WON = tw('China won'), T_BUTD = tw('But the division'), T_OUT = tw('walked out'), T_BR = tw('and brought');
export const FIN_T = T_WON - 0.05, FIN2_T = T_BUTD - 0.05, FIN3_T = T_OUT - 0.05;
// сцена у взорванного моста — отдельный рисунок поверх карты
export const BR_IN = T_NOB - 0.15, BR_SKY = T_7 - 0.1, BR_DECK = T_2D - 0.12, BR_TOP = T_ENG - 0.1, BR_FRONT = T_NOWT - 0.1, BR_NIGHT = T_ALL - 0.12, BR_OUT = T_11 - 0.35;

const c_ = (t: number, at: LL, z: number): Cam => ({t, at, z});
const e_ = (p: string, n = 0) => tw(p, n, 'e');
const CAM_RAW: Cam[] = [
  c_(0, [127.235, 40.42], 15.5), c_(T_Q - 0.4, [127.235, 40.42], 17.5), c_(T_Q + 1.8, [127.215, 40.445], 27), c_(e_('Chosin Reservoir') + 0.3, [127.215, 40.447], 29),
  c_(T_NOV + 1.3, [127.2, 39.5], 1.55), c_(T_XM - 0.2, [127.25, 39.7], 1.65), c_(T_DIV - 0.2, [127.25, 39.8], 1.8), c_(T_DIV + 1.4, [127.38, 40.24], 5.0), c_(T_SM - 0.2, [127.38, 40.24], 5.1),
  c_(T_SLOW - 0.2, [127.3, 40.3], 9.5), c_(T_STO + 0.3, [127.28, 40.335], 16), c_(T_ORD, [127.275, 40.34], 17), c_(tw('airstrip at') + 0.4, [127.243, 40.383], 48), c_(T_RIGHT + 0.5, [127.243, 40.383], 50),
  c_(T_12 + 1.3, [126.95, 40.95], 4.3), c_(e_('unseen'), [126.98, 40.9], 4.7), c_(T27 + 1.5, [127.215, 40.41], 17), c_(T_STR, [127.215, 40.405], 18), c_(T_TRAP + 0.6, [127.215, 40.385], 15.5), c_(e_('pockets'), [127.215, 40.385], 16),
  c_(T_20 + 1.4, [127.12, 40.46], 30), c_(T_E - 0.2, [127.12, 40.46], 32), c_(T_E + 1.4, [127.262, 40.488], 32), c_(T_COL - 0.1, [127.262, 40.485], 34), c_(T_COL + 1.4, [127.266, 40.462], 40), c_(T_1000 + 1.6, [127.25, 40.458], 20), c_(T_W - 0.2, [127.25, 40.456], 21),
  c_(T_W + 1.6, [127.18, 40.437], 23), c_(T_TOK - 0.2, [127.17, 40.43], 25), c_(T_FOX + 0.2, [127.166, 40.404], 84), c_(T_14 - 0.15, [127.166, 40.403], 90), c_(T_14 + 1.4, [127.18, 40.43], 22), c_(e_('79 hours'), [127.19, 40.425], 23),
  c_(T_HAG + 1.4, [127.243, 40.383], 78), c_(T_CARGO - 0.2, [127.243, 40.383], 80), c_(T_CARGO + 1.3, [127.255, 40.375], 38), c_(T_REF - 0.2, [127.255, 40.375], 40), c_(T_REF + 1.6, [127.27, 40.335], 20), c_(T_BUT - 0.2, [127.275, 40.33], 21),
  c_(T_BUT + 1.6, [127.3, 40.257], 46), c_(T_FUN + 0.2, [127.295, 40.248], 60), c_(T_BLOWN + 0.6, [127.2895, 40.2328], 115), c_(BR_IN + 0.6, [127.2895, 40.2328], 150),
  c_(BR_OUT - 0.4, [127.42, 40.04], 8.0), c_(e_('the coast'), [127.5, 39.93], 9.4), c_(T_SHIPS + 0.2, [128.0, 38.0], 1.9), c_(T_LOSS - 0.2, [128.0, 37.9], 1.95), c_(T_LOSS + 1.6, [127.2, 40.5], 6.6), c_(T_WON - 0.3, [127.2, 40.48], 6.9), c_(T_WON + 1.8, [127.38, 40.215], 5.0), c_(END, [127.38, 40.215], 5.25),
];
const ZOOM_RATE = 1.45, PAN_RATE = 340, MIN_GAP = 0.15;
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

// ── плашка даты ──
const PILL: [number, string, string][] = [
  [-1, 'DECEMBER', 'NORTH KOREA'], [T_NOV - 0.2, 'NOVEMBER', 'THE ADVANCE'], [T_RIGHT - 0.1, 'NOVEMBER', 'THE TRAP'], [T27 - 0.05, 'NOVEMBER 27', 'NIGHT'], [T_MOR - 0.05, 'NOVEMBER 28', 'MORNING'], [T_E - 0.1, 'NOV 28 – DEC 1', 'EAST SHORE'], [T_COL - 0.05, 'DECEMBER 1', 'EAST SHORE'],
  [T_W - 0.1, 'DECEMBER 1 – 4', 'BREAKOUT'], [T_FOX - 0.3, 'NOV 28 – DEC 2', 'FOX HILL'], [T_14 - 0.1, 'DECEMBER 1 – 4', 'BREAKOUT'], [T_HAG - 0.1, 'DECEMBER 1 – 5', 'AIRLIFT'], [T_REF - 0.1, 'DECEMBER 6', 'HEADING SOUTH'], [T_BUT - 0.1, 'DECEMBER', 'THE LAST TRAP'],
  [T_7 - 0.05, 'DECEMBER 7', 'THE AIRDROP'], [T_2D - 0.05, 'DECEMBER 9', 'THE BRIDGE'], [T_ALL - 0.1, 'DECEMBER 9 – 10', 'NIGHT'], [T_11 - 0.05, 'DECEMBER 11', 'THE COAST'], [T_EVE - 0.05, 'DECEMBER 24', 'HUNGNAM'], [T_LOSS - 0.1, 'NOV – DEC', 'THE COST'],
];
export function dateAt(t: number) { let v = PILL[0]; for (const p of PILL) if (t >= p[0]) v = p; return {text: v[1], year: '1950', tag: v[2]}; }

const ph = (t: number, f: number) => ({t, f});
export type TLs = {t: number; f: number}[];
export const lin = (tl: TLs, t: number) => { let i = 0; while (i < tl.length - 1 && tl[i + 1].t <= t) i++; const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)]; return b.t === a.t ? a.f : a.f + (b.f - a.f) * Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))); };
export const smo = (tl: TLs, t: number) => { let i = 0; while (i < tl.length - 1 && tl[i + 1].t <= t) i++; const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)], u = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))); return a.f + (b.f - a.f) * u * u * (3 - 2 * u); };
// ── линия войск ООН (фазы — см. geo.ts) и плацдарм у Хыннама ──
export const UN_TL: TLs = [ph(0, 2), ph(T_NOV - 0.5, 2), ph(T_NOV + 0.5, 0), ph(T_UN + 0.3, 0), ph(e_('North Korea') + 0.6, 1), ph(T_STR + 0.2, 1), ph(T_MOR + 1.3, 2), ph(T_11 - 0.2, 2), ph(T_COAST + 0.4, 3), ph(9999, 3)];
export const HUNG_TL: TLs = [ph(0, 1), ph(T_EVE - 0.1, 1), ph(T_98 + 1.0, 0.02), ph(9999, 0.02)];
export const HUNG_ON: [number, number] = [T_STR, T_98 + 1.0];

// ── «котлы» на дороге: участок пути [хвост … голова] и радиус (единицы карты, 1 ≈ 0,76 км) ──
export const HEAD_TL: TLs = [ph(0, 0.975), ph(T_W + 0.6, 0.975), ph(T_TOK + 0.2, 0.955), ph(T_14 - 0.1, 0.955), ph(e_('79 hours') - 0.2, U.hagaru), ph(T_REF + 0.8, U.hagaru), ph(T_BUT + 0.2, U.koto), ph(T_BUT + 1.0, U.koto), ph(T_BLOWN + 0.2, U.bridge + 0.004), ph(T_11 - 0.3, U.bridge + 0.004), ph(T_COAST + 0.3, 0.02), ph(9999, 0.02)];
export const TAIL_TL: TLs = [ph(0, 1), ph(T_14 - 0.4, 1), ph(T_79 + 0.7, U.hagaru + 0.008), ph(T_REF + 1.4, U.hagaru + 0.008), ph(T_BUT + 0.8, U.koto + 0.02), ph(T_11 - 0.3, U.koto), ph(T_COAST + 0.6, 0.05), ph(9999, 0.05)];
export const headAt = (t: number) => smo(HEAD_TL, t), tailAt = (t: number) => smo(TAIL_TL, t);
export const milesLeft = (t: number) => milesAt(t < T_COAST + 0.3 ? Math.max(0, headAt(t)) : 0);
export type Pocket = {w: Way; a: (t: number) => number; b: (t: number) => number; r: TLs; on: [number, number][]};
const K = (v: number) => () => v;
const HOOK: [number, number] = [-1, T_NOV - 0.1];
export const POCKETS: Pocket[] = [
  {w: MSR, a: headAt, b: tailAt, r: [ph(0, 3.1), ph(T_W, 3.1), ph(T_14, 3.0), ph(T_14 + 0.8, 2.2), ph(T_79, 2.0), ph(T_11, 1.9), ph(T_COAST, 2.6), ph(9999, 2.6)], on: [HOOK, [T_STR, T_EVE]]},
  {w: MSR, a: K(U.hagaru - 0.012), b: K(U.hagaru + 0.014), r: [ph(0, 2.5), ph(T_ATT, 2.5), ph(T_BUT + 0.8, 0.01), ph(9999, 0.01)], on: [HOOK, [T_STR, T_BUT + 0.8]]},
  {w: MSR, a: K(U.koto - 0.012), b: K(U.koto + 0.01), r: [ph(0, 2.1), ph(9999, 2.1)], on: [HOOK, [T_STR, T_11 - 0.2]]},
  {w: EAST, a: t => smo([ph(0, UE.inlet - 0.03), ph(T_COL, UE.inlet - 0.03), ph(T_COL + 1.3, UE.hill + 0.02)], t), b: t => smo([ph(0, 0.9), ph(T_E + 1.6, 0.9), ph(T_COL - 0.2, UE.inlet + 0.03), ph(T_COL + 1.4, UE.hill + 0.06)], t), r: [ph(0, 1.9), ph(T_COL, 1.7), ph(T_COL + 1.2, 1.1), ph(e_('on the road'), 0.01), ph(9999, 0.01)], on: [HOOK, [T_STR, e_('on the road')]]},
  {w: MSR, a: K(U.toktong - 0.004), b: K(U.toktong + 0.006), r: [ph(0, 0.75), ph(9999, 0.75)], on: [[T_FOX - 0.8, T_79]]},
];

// ── состояние мира ──
export const ICE_TL: TLs = [ph(0, 1), ph(T_NOV - 0.4, 1), ph(T_NOV + 0.4, 0), ph(T27 - 0.6, 0), ph(T27 + 0.8, 1), ph(9999, 1)];
export const SNOW_TL: TLs = [ph(0, 0.75), ph(T_NOV - 0.4, 0.75), ph(T_NOV + 0.4, 0), ph(T27 - 0.3, 0), ph(T27 + 1.0, 1), ph(T_E, 0.95), ph(T_HAG, 0.55), ph(T_BUT, 0.5), ph(T_11 - 0.3, 0.8), ph(T_11 + 0.8, 0.25), ph(T_EVE, 0.1), ph(T_LOSS, 0.2), ph(T_LOSS + 1.0, 0.8), ph(T_WON + 1, 0.4), ph(9999, 0.4)];
export const NIGHT_TL: TLs = [ph(0, 0.55), ph(T_Q - 0.4, 0.5), ph(T_Q + 0.6, 0.15), ph(T_NOV, 0), ph(T27 - 0.3, 0), ph(T27 + 0.8, 0.95), ph(T_MOR, 0.8), ph(T_TRAP, 0.05), ph(T_COL, 0), ph(T_1000, 0.35), ph(T_W, 0), ph(T_FOX - 0.4, 0), ph(T_FOX + 0.5, 0.75), ph(T_14 - 0.3, 0.7), ph(T_14 + 0.6, 0.15), ph(T_HAG, 0), ph(T_BUT, 0), ph(T_BUT + 0.8, 0.3), ph(BR_IN, 0.3), ph(T_11, 0), ph(T_LOSS, 0), ph(T_LOSS + 1, 0.35), ph(T_WON + 1, 0.1), ph(9999, 0.1)];
export const CUT_TL: TLs = [ph(0, 1), ph(T_NOV - 0.4, 1), ph(T_NOV - 0.3, 0), ph(T_MOR + 0.5, 0), ph(tw('is cut') + 0.2, 1), ph(T_11 - 0.3, 1), ph(T_COAST, 0), ph(9999, 0)];
export const ROAD_TL: TLs = [ph(0, 1), ph(T_NOV - 0.1, 1), ph(T_NOV, 0), ph(T_DIV + 0.7, 0), ph(tw('from the sea') + 0.1, 1), ph(9999, 1)];   // доля прочерченной дороги

export type Ring = {from: number; to: number; pts: LL[]; dur: number; color: string; fill?: boolean; dash?: boolean};
const circ = (c: LL, r: number, n = 48): LL[] => Array.from({length: n + 1}, (_, i) => [c[0] + r * 1.31 * Math.cos(-1.57 + i * 2 * Math.PI / n), c[1] - r * Math.sin(-1.57 + i * 2 * Math.PI / n)] as LL);
const YDC = llOn(MSR, 0.987), INL = llOn(EAST, 0.75);
export const RINGS: Ring[] = [
  ...[YDC, INL, CITY.hagaru, CITY.koto].flatMap((c, i): Ring[] => [{from: T_TRAP + 0.25 + i * 0.32, to: T_20 + 0.4, pts: circ(c, [0.034, 0.042, 0.026, 0.024][i]), dur: 0.5, color: '#FFC531', dash: true}, {from: T_Q + 0.1 + i * 0.25, to: T_NOV - 0.5, pts: circ(c, [0.034, 0.042, 0.026, 0.024][i]), dur: 0.6, color: '#FFC531', dash: true}]),
  {from: T_HOLD - 0.05, to: T_14 - 0.1, pts: circ([CITY.toktong[0] + 0.004, CITY.toktong[1] + 0.004], 0.0075), dur: 0.7, color: '#FFC531', fill: true},
  {from: T_BUT + 0.9, to: BR_IN + 0.5, pts: circ(CITY.bridge, 0.0085), dur: 0.7, color: '#FF5A4D', fill: true},
];

// ── разрывы: сколько в секунду и где ──
export type Fire = {from: number; to: number; r: number; c: LL; d: [number, number]; water?: boolean; k?: number};
const around = (from: number, to: number, r: number, k = 1): Fire[] => ([[YDC, 0.035], [INL, 0.035], [CITY.hagaru, 0.025], [CITY.koto, 0.022]] as [LL, number][]).map(([c, d]) => ({from, to, r, c, d: [d * 1.3, d] as [number, number], k}));
export const FIRES: Fire[] = [
  ...around(1.0, T_NOV - 0.7, 2.6), {from: T_UN + 0.4, to: T_XM + 0.3, r: 8, c: [126.6, 39.7], d: [1.4, 0.35], k: 0.8},
  ...around(T_STR - 0.1, T_TRAP + 0.4, 4.5, 1.1), ...around(T_TRAP + 0.4, T_20 + 0.6, 1.6),
  {from: T_E + 0.6, to: T_COL + 0.6, r: 7, c: [127.27, 40.515], d: [0.035, 0.03]}, {from: T_COL + 0.1, to: T_1000 + 0.6, r: 11, c: [127.268, 40.455], d: [0.02, 0.012], k: 1.15}, {from: T_W + 0.6, to: T_FOX - 0.6, r: 5, c: [127.14, 40.44], d: [0.035, 0.03]},
  {from: T_FOX - 0.2, to: T_14 + 0.3, r: 8, c: [127.166, 40.4], d: [0.02, 0.011]}, {from: T_14 + 0.5, to: T_79 + 0.6, r: 5, c: [127.18, 40.415], d: [0.05, 0.02]}, {from: T_HAG + 0.6, to: T_CARGO + 0.6, r: 2.5, c: [127.262, 40.386], d: [0.006, 0.006], k: 0.8},
  {from: T_REF + 0.4, to: T_BUT + 0.4, r: 5, c: [127.28, 40.33], d: [0.03, 0.035]}, {from: T_BUT + 0.8, to: T_BLOWN + 0.5, r: 5, c: [127.305, 40.243], d: [0.018, 0.012]}, {from: T_98, to: T_LOSS - 0.3, r: 7, c: [127.62, 39.84], d: [0.12, 0.05], k: 0.9},
];
export type Arc = {from: number; to: number; a: LL; da: [number, number]; b: LL; db: [number, number]; n: number; ours: boolean};
export const ARCS: Arc[] = [
  {from: T_STR, to: T_TRAP, a: [127.03, 40.5], da: [0.02, 0.03], b: [127.115, 40.478], db: [0.02, 0.015], n: 3, ours: false}, {from: T_STR, to: T_TRAP, a: [127.36, 40.53], da: [0.02, 0.03], b: [127.27, 40.52], db: [0.02, 0.02], n: 3, ours: false},
  {from: T_E + 0.5, to: T_COL + 1.6, a: [127.34, 40.5], da: [0.01, 0.04], b: [127.267, 40.49], db: [0.01, 0.02], n: 5, ours: false},
  {from: T_FOX + 0.2, to: T_14, a: [127.166, 40.4], da: [0.004, 0.003], b: [127.14, 40.41], db: [0.012, 0.006], n: 3, ours: true}, {from: T_FOX + 0.1, to: T_14, a: [127.195, 40.413], da: [0.006, 0.004], b: [127.167, 40.4], db: [0.004, 0.003], n: 4, ours: false},
];
// ── движущиеся объекты ──
export type Mover = {kind: 'truck' | 'tank' | 'plane' | 'foot' | 'ship'; pts: LL[]; from: number; to: number; n: number; v: number; once?: boolean; k?: number; load?: boolean; gap?: number; enemy?: boolean};
const seg = (a: number, b: number) => wayLL(MSR, a, b);
export const MOVERS: Mover[] = [
  {kind: 'truck', pts: seg(0.60, 1), from: -0.4, to: T_Q + 0.4, n: 7, v: 0.045, load: true, k: 1.15}, {kind: 'truck', pts: seg(0.98, U.hagaru), from: T_Q + 0.4, to: T_NOV - 0.4, n: 4, v: 0.09, load: true, k: 1.1},
  {kind: 'truck', pts: seg(0.02, 1), from: T_DIV + 1.4, to: T_SLOW + 0.4, n: 9, v: 0.05, load: true, k: 1.0}, {kind: 'truck', pts: seg(0.55, 0.82), from: T_SLOW + 0.3, to: T_ORD + 0.8, n: 6, v: 0.05, load: true, k: 1.25},
  {kind: 'foot', pts: wayLL(EAST, UE.sinhung, UE.hill), from: T_COL - 0.4, to: T_1000 - 0.2, n: 5, v: 0.13, once: true, gap: 0.1, k: 1.25}, {kind: 'truck', pts: wayLL(EAST, 0.8, UE.hill), from: T_COL - 0.2, to: T_1000, n: 4, v: 0.3, once: true, gap: 0.16, k: 1.2},
  {kind: 'foot', pts: seg(1, 0.88), from: T_W + 0.6, to: T_FOX - 0.5, n: 5, v: 0.13, k: 1.3}, {kind: 'foot', pts: seg(1, U.hagaru), from: T_14 + 0.3, to: T_HAG, n: 7, v: 0.1, k: 1.25}, {kind: 'truck', pts: seg(1, U.hagaru), from: T_14 + 0.5, to: T_HAG, n: 5, v: 0.1, load: true, k: 1.15},
  {kind: 'plane', pts: AIR_IN, from: T_CARGO - 0.4, to: T_REF, n: 3, v: 0.3, k: 1.7}, {kind: 'plane', pts: AIR_OUT, from: T_FLY - 0.3, to: T_REF + 0.4, n: 3, v: 0.27, k: 1.7},
  {kind: 'foot', pts: seg(U.hagaru, U.koto), from: T_REF + 0.8, to: T_BUT + 0.8, n: 5, v: 0.14, k: 1.25}, {kind: 'tank', pts: seg(U.hagaru, U.koto), from: T_REF + 1.0, to: T_BUT + 0.8, n: 3, v: 0.14, k: 1.1},
  {kind: 'truck', pts: seg(U.koto, U.bridge + 0.002), from: T_BUT + 0.8, to: BR_IN + 0.5, n: 6, v: 0.2, once: true, gap: 0.12, load: true, k: 1.25},
  {kind: 'truck', pts: seg(0.62, 0.03), from: BR_OUT, to: T_EVE + 0.3, n: 8, v: 0.13, load: true, k: 1.1}, {kind: 'foot', pts: seg(0.6, 0.03), from: BR_OUT, to: T_EVE + 0.3, n: 5, v: 0.12, k: 1.15},
  ...SHIP_WAY.map((p, i): Mover => ({kind: 'ship', pts: p, from: T_EVE + 0.4, to: T_LOSS + 0.6, n: 6, v: 0.11 + i * 0.012, k: 1.15})),
  {kind: 'foot', pts: seg(1, 0.01), from: T_WON + 0.5, to: END, n: 9, v: 0.045, k: 1.2}, {kind: 'truck', pts: seg(1, 0.01), from: T_WON + 0.5, to: END, n: 8, v: 0.045, load: true, k: 1.05},
];
// перечёркнутые места на дороге
export const XS: {at: LL; from: number; to: number}[] = [
  ...[(U.toktong + 0.955) / 2, (U.hagaru + U.koto) / 2, (U.koto + U.sudong) / 2].map((u, i) => ({at: llOn(MSR, u), from: tw('road is cut') + 0.1 + i * 0.22, to: T_20 + 0.2})), {at: llOn(EAST, 0.28), from: tw('road is cut') + 0.75, to: T_20 + 0.2},
  {at: llOn(EAST, UE.hill), from: tw('destroyed on'), to: T_W + 0.3}, {at: CITY.bridge, from: T_BLOWN + 0.1, to: BR_IN + 0.6},
];
export const ICE_T: [number, number] = [T_ICE - 1.3, T_W + 0.2];

// подписи на карте (постоянного размера)
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number; hide?: [number, number][]; col?: string}[] = [
  {t: 'CHINA', at: [127.3, 42.45], z: [1, 2.6], sz: 34}, {t: 'CHINA', at: [126.9, 41.95], z: [3.6, 5.6], sz: 34}, {t: 'NORTH KOREA', at: [126.75, 40.2], z: [1.3, 2.6], sz: 28}, {t: 'SOUTH KOREA', at: [127.9, 36.6], z: [1.3, 2.6], sz: 28}, {t: 'YALU RIVER', at: [126.0, 41.35], z: [3.6, 5.6], sz: 24, col: '#A9D0FF'},
  {t: 'CHOSIN RESERVOIR', at: [127.18, 40.432], z: [14, 60], sz: 26, col: '#D9ECFF', hide: [[-1, T_Q - 0.1], [T_SLOW - 1, T_12 + 1], [T_20 + 0.2, T_E + 0.8], [T_FLY - 0.6, T_BUT + 2]]},
];
export type Ruler = {from: number; to: number; a: LL; b: LL; label: string};
export const RULERS: Ruler[] = [];
export type Chip = {n: string; at: LL | ((t: number) => LL); from: number; to: number; ours: boolean};
const off = (f: (t: number) => LL, dx: number, dy: number) => (t: number): LL => { const p = f(t); return [p[0] + dx, p[1] + dy]; };
const headLL = (t: number) => llOn(MSR, headAt(t));
export const CHIPS: Chip[] = [
  {n: '8TH ARMY', at: [126.0, 39.35], from: T_UN + 0.5, to: T_DIV - 0.1, ours: true}, {n: 'X CORPS', at: [127.9, 39.95], from: T_UN + 0.9, to: T_DIV - 0.1, ours: true}, {n: '1ST MARINE DIVISION', at: [127.72, 40.13], from: T_DIV + 0.9, to: T_SM - 0.1, ours: true},
  {n: '12 CHINESE DIVISIONS', at: [126.85, 40.72], from: T_SLIP - 0.2, to: T27 - 0.3, ours: false},
  {n: '2,500 US SOLDIERS', at: [127.285, 40.532], from: T_E + 0.7, to: T_COL - 0.1, ours: true}, {n: 'HILL 1221', at: [127.292, 40.4455], from: T_COL + 0.5, to: T_1000 + 0.4, ours: false},
  {n: '5TH + 7TH MARINES', at: [127.09, 40.443], from: T_W + 0.8, to: T_TOK - 0.3, ours: true}, {n: 'FOX COMPANY', at: [127.166, 40.3935], from: T_FOX + 0.1, to: T_14 - 0.1, ours: true},
  {n: 'REAR GUARD', at: off(t => llOn(MSR, tailAt(t)), -0.012, 0.022), from: T_14 + 0.5, to: T_HAG - 0.1, ours: true}, {n: '1ST MARINE DIVISION', at: off(headLL, -0.05, 0.012), from: T_REF + 1.4, to: T_BUT + 0.3, ours: true}, {n: 'BLOWN BRIDGE', at: [127.2895, 40.2262], from: T_BLOWN + 0.2, to: BR_IN + 0.5, ours: false},
];

export type WK = 'odds' | 'xmas' | 'climb' | 'plan' | 'divs' | 'cold' | 'faith' | 'fox' | 'hours' | 'strip' | 'quote' | 'evac' | 'losses';
export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string}
  | {k: 'title'; from: number; to: number; a: string; b: string; y?: number}
  | {k: WK; from: number; to: number; y: number};
const RED = '#FF5A4D', W_ = '#FFFFFF', GR = '#C9CED8';
const Y = 470;
const st = (from: number, to: number, text: string, color: string, o: {rot?: number; size?: number; y?: number} = {}): Call => ({k: 'stamp', from, to, text, color, y: Y, rot: -3, size: 70, ...o});
const ti = (from: number, to: number, a: string, b: string): Call => ({k: 'title', from, to, a, b, y: 430});
const wg = (k: WK, from: number, to: number, y = 430): Call => ({k, from, to, y});
const CALLS_RAW: Call[] = [
  wg('odds', -0.6, T_Q - 0.05, 420), st(tw('One frozen') - 0.05, T_120 - 0.1, 'ONE FROZEN ROAD', '#D9ECFF', {y: 1030, size: 62}), ti(T_Q, T_NOV - 0.3, 'HOW DID THEY', 'BREAK OUT?'),
  ti(T_NOV - 0.02, T_XM - 0.12, 'THE UN PUSHES', 'DEEP INTO NORTH KOREA'), wg('xmas', T_XM - 0.05, T_DIV - 0.1), wg('climb', T_DIV + 0.1, T_SM - 0.12),
  {k: 'card', from: T_SM - 0.05, to: T_SLOW - 0.12, who: 'S', name: 'GEN. OLIVER P. SMITH', text: 'Fears a trap', portrait: 'smith', y: 470}, wg('plan', T_SLOW - 0.05, T_RIGHT - 0.1), st(T_RIGHT - 0.02, T_12 - 0.1, 'HE IS RIGHT', RED, {rot: 3, size: 84}),
  wg('divs', T_12 - 0.05, T_SLIP + 0.12), ti(T27, T_MOR - 0.12, 'NOVEMBER 27', 'THEY STRIKE'), st(T_MOR + 0.2, T_TRAP - 0.1, 'THE ROAD IS CUT', RED, {rot: 3}), ti(T_TRAP - 0.02, T_20 - 0.1, 'TRAPPED IN', 'FOUR SEPARATE POCKETS'),
  wg('cold', T_20 - 0.05, T_E - 0.15), wg('faith', T_E - 0.05, T_W - 0.12), st(T_TOK - 0.6, T_FOX - 0.55, 'THE ONLY WAY OUT: TOKTONG PASS', C.accent, {y: 948, size: 50, rot: 2}), wg('fox', T_FOX - 0.45, T_14 - 0.12), wg('hours', T_14 - 0.05, T_HAG - 0.12),
  wg('strip', T_HAG - 0.05, T_CARGO - 0.1), st(T_CARGO, T_FLY - 0.05, 'THEY LAND ANYWAY', C.accent, {rot: 3}), {k: 'counter', from: T_FLY + 0.35, to: T_REF - 0.12, n: 4000, pre: '', suf: '+', text: 'WOUNDED FLOWN OUT', y: 920}, wg('quote', T_REF - 0.05, T_BUT - 0.12),
  ti(T_BUT, T_BLOWN - 0.75, 'ONE MORE TRAP', 'FUNCHILIN PASS'),
  st(T_11 - 0.05, T_EVE - 0.12, 'THEY REACH THE SEA', C.accent, {rot: -3, size: 76}), wg('evac', T_SHIPS - 0.1, T_LOSS - 0.12, 925), wg('losses', T_LOSS - 0.05, T_WON - 0.12),
];

// ── стрелки ──
export type Path = {from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string; x?: boolean; tl?: TLs; f?: (t: number) => number};
const ENM = '#FF6A5A', OUR = '#7DB2FF', YEL = '#FFC531';
const P = (from: number, to: number, pts: LL[], color: string, dur: number, w = 15, o: Partial<Path> = {}): Path => ({from, to, pts, color, dur, arrow: true, w, ...o});
export const PATHS: Path[] = [
  ...AR_HIT.map((p, i) => P(-0.6 + i * 0.1, T_Q + 1.2, p, ENM, 1.2, 14)), ...AR_NORTH.map((p, i) => P(T_UN + i * 0.18, T_DIV - 0.1, p, OUR, 2.2, 16)),
  ...AR_SLIP.map((p, i) => P(T_12 + 0.6 + i * 0.25, T27 + 0.1, p, ENM, 2.4, 15, {dash: '20 13'})), ...AR_HIT.map((p, i) => P(T_STR - 0.15 + i * 0.07, T_TRAP + 0.5, p, ENM, 0.8, 17)),
  ...AR_FAITH.map((p, i) => P(T_E + 0.8 + i * 0.3, T_1000 - 0.1, p, ENM, 1.4, 16)), ...AR_FOX.map((p, i) => P(T_FOX + 0.1 + i * 0.25, T_14 - 0.1, p, ENM, 1.3, 15, {x: true})),
  P(T_ATT - 0.1, T_BUT + 0.2, seg(U.hagaru, U.koto - 0.02), YEL, 1.6, 13, {dash: '18 11'}), P(T_WON + 0.3, END, seg(1, 0.01), YEL, 3.6, 12),
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'; below?: boolean; z?: [number, number]};
const AMB = '#FFC531';
export const MARKERS: Marker[] = [
  {from: T_Q + 0.2, to: T_NOV - 0.4, at: CITY.yudam, label: 'YUDAM-NI', color: W_, side: 'left'}, {from: T_Q + 0.2, to: T_NOV - 0.4, at: CITY.hagaru, label: 'HAGARU-RI', color: AMB, side: 'right'},
  {from: T_UN, to: T_DIV + 0.2, at: CITY.pyongyang, label: 'PYONGYANG', color: GR, side: 'left'}, {from: T_NOV + 0.8, to: T_DIV + 0.2, at: CITY.seoul, label: 'SEOUL', color: W_, side: 'left'}, {from: T_NOV + 0.8, to: T_DIV + 0.2, at: CITY.pusan, label: 'PUSAN', color: W_, side: 'right'},
  {from: T_DIV + 0.6, to: T_SM + 0.1, at: CITY.hungnam, label: 'HUNGNAM', color: AMB, side: 'right'}, {from: T_DIV + 0.8, to: T_SLOW + 1.0, at: CITY.yudam, label: 'YUDAM-NI', color: W_, side: 'left'},
  {from: T_STO, to: T_12, at: CITY.hagaru, label: 'HAGARU-RI', color: AMB, side: 'right'}, {from: T_STO, to: T_ORD + 1.0, at: CITY.koto, label: 'KOTO-RI', color: W_, side: 'right'},
  {from: T27 + 0.6, to: T_E + 0.2, at: CITY.yudam, label: 'YUDAM-NI', color: W_, side: 'left'}, {from: T27 + 0.8, to: T_20 + 0.3, at: CITY.sinhung, label: 'SINHUNG-NI', color: W_, side: 'right'}, {from: T27 + 1.0, to: T_20 + 0.3, at: CITY.hagaru, label: 'HAGARU-RI', color: W_, side: 'right'}, {from: T27 + 1.2, to: T_20 + 0.3, at: CITY.koto, label: 'KOTO-RI', color: W_, side: 'right'},
  {from: T_1000 + 0.3, to: T_FOX - 0.6, at: CITY.hagaru, label: 'HAGARU-RI', color: AMB, side: 'right'}, {from: T_W + 0.6, to: T_FOX - 0.6, at: CITY.yudam, label: 'YUDAM-NI', color: W_, side: 'left'}, {from: T_TOK - 0.2, to: T_FOX - 0.5, at: CITY.toktong, label: 'TOKTONG PASS', color: AMB, side: 'left'},
  {from: T_14 + 0.4, to: T_HAG + 0.1, at: CITY.yudam, label: 'YUDAM-NI', color: W_, side: 'left', below: true}, {from: T_14 + 0.4, to: T_FLY + 0.1, at: CITY.hagaru, label: 'HAGARU-RI', color: AMB, side: 'right'}, {from: T_REF, to: T_BUT + 0.5, at: CITY.hagaru, label: 'HAGARU-RI', color: AMB, side: 'right'}, {from: T_REF + 0.8, to: T_BUT + 1.8, at: CITY.koto, label: 'KOTO-RI', color: W_, side: 'right'}, {from: T_BUT + 0.7, to: T_BLOWN + 0.1, at: CITY.bridge, label: 'FUNCHILIN PASS', color: AMB, side: 'right'},
  {from: BR_OUT + 0.2, to: T_SHIPS, at: CITY.hungnam, label: 'HUNGNAM', color: AMB, side: 'right'}, {from: T_SHIPS, to: T_LOSS + 0.2, at: CITY.pusan, label: 'PUSAN', color: W_, side: 'left'},
  {from: T_WON + 0.8, to: END, at: CITY.hungnam, label: 'HUNGNAM', color: AMB, side: 'right'}, {from: T_WON + 0.6, to: END, at: CITY.yudam, label: 'YUDAM-NI', color: W_, side: 'left'}, {from: T_WON + 0.7, to: END, at: CITY.koto, label: 'KOTO-RI', color: W_, side: 'right'},
];
export const STRIP_T: [number, number] = [tw('airstrip at') - 0.1, T_12], STRIP2_T: [number, number] = [T_HAG + 0.2, T_REF + 0.6];
export {STRIP};

// ── фото-плашки ──
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: T_SLIP + 0.18, to: T27 - 0.1, img: 'chinese', cap: 'CHINESE TROOPS IN KOREA', rot: 1.2},
  {from: T_W - 0.02, to: T_TOK + 0.35, img: 'column', cap: '1ST MARINE DIVISION · THE BREAKOUT, 1950', rot: -1.2},
  {from: T_FLY - 0.05, to: T_REF - 0.12, img: 'airlift', cap: 'LOADING THE WOUNDED · US AIR FORCE', rot: 1.2},
  {from: T_BLOWN - 0.65, to: BR_IN - 0.02, img: 'blown', cap: 'THE BLOWN BRIDGE · FUNCHILIN PASS', rot: -1.2},
  {from: T_2D - 0.05, to: T_TRAC - 0.12, img: 'treadway', cap: 'MARINES PAST THE NEW BRIDGE · DEC 9, 1950', rot: 1.2},
  {from: T_SHIPS + 0.1, to: T_LOSS - 0.12, img: 'refugees', cap: 'REFUGEES · SS MEREDITH VICTORY, DEC 1950', rot: -1.2},
];
export const PLATES: Plate[] = PLATES_RAW.map((p, i, a) => (i < a.length - 1 ? {...p, to: Math.min(p.to, a[i + 1].from - 0.15)} : p));

const HGT: Record<string, number> = {counter: 260, stamp: 130, card: 190, title: 190, odds: 620, xmas: 330, climb: 380, plan: 330, divs: 330, cold: 400, faith: 440, fox: 400, hours: 380, strip: 270, quote: 420, evac: 380, losses: 470};
export const CALL_H = (c: Call) => HGT[c.k];
export const CALLS: Call[] = CALLS_RAW;
// пока на экране фото-плашка, карта уходит чуть ниже (px, плавная огибающая)
const SHIFT_IV = (() => { const iv: {from: number; to: number; k: number}[] = []; [...PLATES].sort((a, b) => a.from - b.from).forEach(p => { const k = p.shift ?? 150, l = iv[iv.length - 1]; if (l && p.from - l.to < 3) { l.to = Math.max(l.to, p.to); l.k = Math.max(l.k, k); } else iv.push({from: p.from, to: p.to, k}); }); return iv; })();
export function plateShift(t: number): number { let m = 0; for (const p of SHIFT_IV) { const u = Math.min(1, Math.max(0, (t - (p.from - 1.0)) / 1.4), Math.max(0, (p.to + 0.3 - t) / 1.4)); m = Math.max(m, p.k * u * u * (3 - 2 * u)); } return m; }
export const SCENE = {from: BR_IN, to: BR_OUT};
export const onWayP = onWay;
